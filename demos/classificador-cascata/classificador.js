/*
 * classificador.js — v1.0
 * O "cérebro" de um robô de fila de chamados, reescrito com dados fictícios.
 *
 * Ideia central: uma CASCATA ordenada de perguntas. A primeira que falha
 * define a saída. Só há três saídas possíveis:
 *   RESOLVER  — tudo confere, o robô fecha o chamado sozinho
 *   AJUSTAR   — algo não bate, vai para uma pessoa corrigir
 *   VERIFICAR — falta informação, vai para uma pessoa olhar
 *
 * Princípio: "deu certo, resolve; deu qualquer coisa errada, manda ajustar".
 * O robô nunca chuta. Na dúvida, vai para o humano.
 *
 * Regra fixa fica no código; tabela de valores (preços) fica fora, editável
 * pela área de negócio sem mexer em código.
 *
 * Changelog
 *  v1.0 — versão pública, com a correção do bug de ponto flutuante na
 *         checagem de múltiplo (ver bateMultiplo).
 */

export const SAIDA = Object.freeze({ RESOLVER: 'RESOLVER', AJUSTAR: 'AJUSTAR', VERIFICAR: 'VERIFICAR' });

/**
 * O valor cobrado é um múltiplo inteiro do preço de tabela?
 *
 * Versão ingênua (o bug):  (valor / preco) % 1 === 0
 *   206.70 / 68.90 = 2.9999999999999996 → "divergente", embora seja 3 × 68,90.
 *   Nos testes com preços reais, ~15% dos múltiplos legítimos caíam em AJUSTAR.
 *
 * Correção: comparar em CENTAVOS INTEIROS, com tolerância de 1 centavo.
 */
export function bateMultiplo(valor, preco) {
  if (!preco || preco <= 0) return false;
  const n = Math.round(valor / preco);
  return n >= 1 && Math.abs(Math.round(valor * 100) - n * Math.round(preco * 100)) <= 1;
}

/** Versão ingênua, mantida só para os testes mostrarem a diferença. */
export function bateMultiploIngenuo(valor, preco) {
  const razao = valor / preco;
  return valor === preco || (razao > 0 && razao % 1 === 0);
}

/**
 * Cascata de regras. Cada regra: { id, pergunta, falhaSe(ch, ctx), saida, motivo }.
 * A ordem importa: a regra-mãe vem primeiro.
 */
export const REGRAS = [
  {
    id: 1,
    pergunta: 'O chamado tem cliente identificado?',
    falhaSe: (ch) => !ch.cliente,
    saida: SAIDA.VERIFICAR,
    motivo: 'Chamado sem cliente identificado',
  },
  {
    id: 2,
    pergunta: 'O cliente está ativo?',
    falhaSe: (ch, ctx) => ctx.clientes[ch.cliente]?.ativo !== true,
    saida: SAIDA.AJUSTAR,
    motivo: 'Cliente inativo ou inexistente na base',
  },
  {
    id: 3,
    pergunta: 'O serviço existe na tabela de preços?',
    falhaSe: (ch, ctx) => !(ch.servico in ctx.precos),
    saida: SAIDA.VERIFICAR,
    motivo: 'Serviço fora da tabela de preços',
  },
  {
    id: 4,
    pergunta: 'O plano do cliente já inclui o serviço?',
    falhaSe: (ch, ctx) => (ctx.clientes[ch.cliente]?.inclusos ?? []).includes(ch.servico) && ch.valor > 0,
    saida: SAIDA.AJUSTAR,
    motivo: 'Cobrança de serviço já incluso no plano',
  },
  {
    id: 5,
    pergunta: 'O valor bate com o preço de tabela (ou múltiplo inteiro)?',
    falhaSe: (ch, ctx) => {
      const p = ctx.precos[ch.servico];
      if (p.tipo === 'fixo') return Math.abs(ch.valor - p.valor) > 0.01;
      return !bateMultiplo(ch.valor, p.valor);
    },
    saida: SAIDA.AJUSTAR,
    motivo: 'Valor divergente do preço de tabela',
  },
  {
    id: 6,
    pergunta: 'Já existe chamado igual resolvido no mês?',
    falhaSe: (ch, ctx) => ctx.jaResolvidos.has(`${ch.cliente}|${ch.servico}|${ch.competencia}`),
    saida: SAIDA.AJUSTAR,
    motivo: 'Possível cobrança em duplicidade',
  },
];

/** Classifica um chamado. Devolve { saida, regra, motivo }. */
export function classificar(chamado, ctx) {
  for (const r of REGRAS) {
    let falhou;
    try {
      falhou = r.falhaSe(chamado, ctx);
    } catch (e) {
      // erro inesperado também é "dúvida": vai para o humano, nunca derruba a fila
      return { saida: SAIDA.VERIFICAR, regra: r.id, motivo: `Erro ao avaliar a regra ${r.id}: ${e.message}` };
    }
    if (falhou) return { saida: r.saida, regra: r.id, motivo: r.motivo };
  }
  return { saida: SAIDA.RESOLVER, regra: null, motivo: 'Todas as regras conferem' };
}

/**
 * Executor com protocolo de segurança: dry-run → lista branca → produção.
 *  - modo 'teste': só classifica e registra, não age em nada
 *  - modo 'lista-branca': age apenas nos chamados listados
 *  - modo 'producao': age em todos
 * Cada chamado roda isolado (try/catch): um erro não derruba o lote.
 */
export function processarLote(chamados, ctx, { modo = 'teste', listaBranca = [], agir = () => {} } = {}) {
  const log = [];
  for (const ch of chamados) {
    const r = classificar(ch, ctx);
    const podeAgir = modo === 'producao' || (modo === 'lista-branca' && listaBranca.includes(ch.id));
    let acao = 'simulado';
    if (podeAgir) {
      try { agir(ch, r); acao = 'executado'; }
      catch (e) { acao = `falhou: ${e.message}`; }
    }
    log.push({ id: ch.id, ...r, acao });
  }
  return log;
}
