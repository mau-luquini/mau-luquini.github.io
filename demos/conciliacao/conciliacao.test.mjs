// Rode com: node demos/conciliacao/conciliacao.test.mjs
// Todos os documentos abaixo são fictícios (sequências inventadas, sem dígito verificador válido).
import assert from 'node:assert/strict';
import { conciliar, normalizaDocumento, travaDuplicidade } from './conciliacao.js';

// Normalização
assert.equal(normalizaDocumento('12.345.678/0001-00'), '12345678000100');
assert.equal(normalizaDocumento(345678000100, 'PJ'), '00345678000100'); // perdeu zeros na base numérica
assert.equal(normalizaDocumento('123.456.789-00'), '12345678900');
assert.equal(normalizaDocumento('AB1C2D3E000100'), 'AB1C2D3E000100'); // alfanumérico

const receita = [
  { documento: 345678000100, tipo: 'PJ', unidade: 'U1', valor: 100.0 },
  { documento: 345678000100, tipo: 'PJ', unidade: 'U1', valor: 50.0 },  // soma 150
  { documento: '11111111000111', unidade: 'U1', valor: 99.9 },          // falta emitir
  { documento: '22222222000122', unidade: 'U2', valor: 33.33 },         // arredondamento
  { documento: '33333333000133', unidade: 'U1', valor: 200.0 },         // divergente
];
const notas = [
  { documento: '00.345.678/0001-00', unidade: 'U1', valor: 150.0, status: 'ativa' },
  { documento: '22.222.222/0001-22', unidade: 'U2', valor: 33.34, status: 'ativa' },
  { documento: '33.333.333/0001-33', unidade: 'U1', valor: 180.0, status: 'ativa' },
  { documento: '44.444.444/0001-44', unidade: 'U1', valor: 75.0, status: 'ativa' },     // a mais
  { documento: '11.111.111/0001-11', unidade: 'U1', valor: 99.9, status: 'cancelada' }, // não conta
];

const r = conciliar(receita, notas);
assert.equal(r.conciliado.length, 1);
assert.equal(r.faltaEmitir.length, 1);
assert.equal(r.faltaEmitir[0].documento, '11111111000111');
assert.equal(r.arredondamento.length, 1);
assert.equal(r.divergente.length, 1);
assert.equal(r.divergente[0].diferenca, 20);
assert.equal(r.emitidaAMais.length, 1);
assert.equal(r.totais.receita, 483.23);

// Trava: a nota já existe ATIVA no emissor (a base de conciliação estava atrasada)
const emissor = [{ documento: '11.111.111/0001-11', valor: 99.9, status: 'ativa' }];
const t = travaDuplicidade(r.faltaEmitir, emissor);
assert.equal(t.emitir.length, 0);
assert.equal(t.bloqueadas.length, 1);

console.log('ok: todos os testes passaram');
