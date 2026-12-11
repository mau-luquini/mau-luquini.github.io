// Rode com: node demos/classificador-cascata/classificador.test.mjs
import assert from 'node:assert/strict';
import { bateMultiplo, bateMultiploIngenuo, classificar, processarLote, SAIDA } from './classificador.js';
import * as dados from './dados-ficticios.js';

// 1) O bug: múltiplo legítimo reprovado pela versão ingênua
assert.equal(bateMultiploIngenuo(206.7, 68.9), false, 'a versão ingênua deveria falhar aqui');
assert.equal(bateMultiplo(206.7, 68.9), true);

// 2) A correção aceita todos os múltiplos de 1 a 12 de vários preços com centavos
const precos = [68.9, 71.9, 103.4, 98.9, 21.9, 120.9, 80.4, 107.9, 24.9, 29.9];
let falsosIngenuo = 0, total = 0;
for (const p of precos) {
  for (let n = 1; n <= 12; n++) {
    const v = Math.round(p * n * 100) / 100;
    total++;
    assert.equal(bateMultiplo(v, p), true, `${p} × ${n}`);
    if (!bateMultiploIngenuo(v, p)) falsosIngenuo++;
  }
}
console.log(`versão ingênua reprovou ${falsosIngenuo} de ${total} múltiplos legítimos; a corrigida, 0`);

// 3) ...e continua rejeitando valor adulterado
for (const p of precos) for (const d of [0.1, 1, 5]) {
  assert.equal(bateMultiplo(p * 3 + d, p), false, `${p} × 3 + ${d}`);
}

// 4) Cascata: cada chamado de exemplo cai onde deveria
const esperado = {
  'CH-101': SAIDA.RESOLVER, 'CH-102': SAIDA.AJUSTAR, 'CH-103': SAIDA.AJUSTAR, 'CH-104': SAIDA.VERIFICAR,
  'CH-105': SAIDA.RESOLVER, 'CH-106': SAIDA.AJUSTAR, 'CH-107': SAIDA.AJUSTAR, 'CH-108': SAIDA.VERIFICAR,
  'CH-109': SAIDA.AJUSTAR, 'CH-110': SAIDA.AJUSTAR, 'CH-111': SAIDA.RESOLVER, 'CH-112': SAIDA.RESOLVER,
};
for (const ch of dados.chamados) assert.equal(classificar(ch, dados).saida, esperado[ch.id], ch.id);

// 5) Modo teste nunca age; lista branca só age nos listados; erro num chamado não derruba o lote
let acoes = 0;
processarLote(dados.chamados, dados, { modo: 'teste', agir: () => acoes++ });
assert.equal(acoes, 0);
const log = processarLote(dados.chamados, dados, {
  modo: 'lista-branca', listaBranca: ['CH-101', 'CH-102'],
  agir: (ch) => { if (ch.id === 'CH-102') throw new Error('API fora'); acoes++; },
});
assert.equal(acoes, 1);
assert.match(log.find((l) => l.id === 'CH-102').acao, /falhou/);
assert.equal(log.length, dados.chamados.length);

console.log('ok: todos os testes passaram');
