/*
 * conciliacao.js — v1.0
 * Motor puro de conciliação: base de RECEITA × base de NOTAS FISCAIS emitidas.
 * Sem DOM, sem rede: roda no navegador (Web Worker) e no Node para teste.
 *
 * Lições que viraram regra:
 *  1. A chave é DOCUMENTO × UNIDADE EMISSORA, não o código interno do cliente.
 *     O mesmo cliente pode ter dois códigos em sistemas diferentes e gerar
 *     pares-espelho falsos ("falta emitir" de um lado, "a mais" do outro).
 *  2. Documento precisa ser normalizado: a base de receita guarda como número
 *     e perde zeros à esquerda; a fiscal guarda com máscara.
 *  3. Diferença de ±R$ 0,01 é arredondamento de rateio, não erro: vai para
 *     uma aba própria, para não poluir a fila de quem trata.
 *  4. Nota cancelada não conta.
 *
 * Changelog
 *  v1.0 — versão pública com dados fictícios.
 */

/**
 * Só dígitos e letras (documento alfanumérico existe), com zeros à esquerda restaurados.
 * `tipo` ('PF' = 11 posições, 'PJ' = 14) resolve a ambiguidade: um documento de
 * empresa que perdeu três zeros fica com 11 dígitos e se passa por pessoa física.
 * Sem `tipo`, a heurística é: até 11 dígitos → PF, acima → PJ.
 */
export function normalizaDocumento(doc, tipo) {
  const limpo = String(doc ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (!limpo) return '';
  const tamanho = tipo === 'PF' ? 11 : tipo === 'PJ' ? 14 : limpo.length <= 11 && /^\d+$/.test(limpo) ? 11 : 14;
  return limpo.padStart(tamanho, '0');
}

const centavos = (v) => Math.round(Number(v) * 100);

function agrupa(linhas, chaveFn) {
  const m = new Map();
  for (const l of linhas) {
    const k = chaveFn(l);
    const atual = m.get(k) ?? { centavos: 0, linhas: [] };
    atual.centavos += centavos(l.valor);
    atual.linhas.push(l);
    m.set(k, atual);
  }
  return m;
}

/**
 * receita: [{ documento, unidade, valor }]
 * notas:   [{ documento, unidade, valor, status }]   status 'cancelada' é ignorado
 * Devolve { faltaEmitir, emitidaAMais, divergente, arredondamento, conciliado, totais }
 */
export function conciliar(receita, notas, { toleranciaCentavos = 1 } = {}) {
  const chave = (l) => `${normalizaDocumento(l.documento, l.tipo)}|${l.unidade}`;
  const r = agrupa(receita, chave);
  const n = agrupa(notas.filter((x) => x.status !== 'cancelada'), chave);

  const out = { faltaEmitir: [], emitidaAMais: [], divergente: [], arredondamento: [], conciliado: [] };
  for (const k of new Set([...r.keys(), ...n.keys()])) {
    const [documento, unidade] = k.split('|');
    const vr = r.get(k)?.centavos ?? 0;
    const vn = n.get(k)?.centavos ?? 0;
    const item = { documento, unidade, receita: vr / 100, notas: vn / 100, diferenca: (vr - vn) / 100 };
    if (vr !== 0 && vn === 0) out.faltaEmitir.push(item);
    else if (vr === 0 && vn !== 0) out.emitidaAMais.push(item);
    else if (vr === vn) out.conciliado.push(item);
    else if (Math.abs(vr - vn) <= toleranciaCentavos) out.arredondamento.push(item);
    else out.divergente.push(item);
  }
  const soma = (m) => [...m.values()].reduce((s, x) => s + x.centavos, 0) / 100;
  out.totais = { receita: soma(r), notas: soma(n) };
  return out;
}

/**
 * Trava antiduplicidade: antes de emitir em lote o que "falta emitir",
 * confere se já existe nota ATIVA no órgão emissor com o mesmo documento e valor.
 * A base de conciliação pode estar atrasada em relação ao emissor.
 */
export function travaDuplicidade(faltaEmitir, notasNoEmissor) {
  const ativas = new Set(
    notasNoEmissor.filter((x) => x.status !== 'cancelada')
      .map((x) => `${normalizaDocumento(x.documento, x.tipo)}|${centavos(x.valor)}`),
  );
  const emitir = [], bloqueadas = [];
  for (const f of faltaEmitir) {
    (ativas.has(`${f.documento}|${centavos(f.receita)}`) ? bloqueadas : emitir).push(f);
  }
  return { emitir, bloqueadas };
}
