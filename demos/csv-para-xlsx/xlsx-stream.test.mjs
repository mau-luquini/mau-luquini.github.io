// Rode com: node demos/csv-para-xlsx/xlsx-stream.test.mjs [saida.xlsx]
// Gera um CSV fictício, converte com o mesmo motor da demo e confere o resultado.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { converterCsvParaXlsx, pareceNumero, tiparColunas, detectaSeparador } from './xlsx-stream.js';

// Regras de tipagem
assert.equal(pareceNumero('1234,56'), true);
assert.equal(pareceNumero('12345678000100'), false); // 14 dígitos: documento, fica texto
assert.equal(pareceNumero('0123'), false);           // zero à esquerda: código
assert.equal(pareceNumero('01/02/2026'), false);     // data: fica texto
assert.deepEqual(tiparColunas([['1', 'a'], ['2,5', '3']], 2), ['n', 's']);
assert.equal(detectaSeparador('a;b;c'), ';');

// Conversão ponta a ponta, com campo entre aspas contendo separador, aspas e quebra de linha
const linhas = ['id;cliente;documento;valor;obs'];
for (let i = 1; i <= 20000; i++) {
  linhas.push(`${i};Loja ${i % 7};${String(i).padStart(14, '0')};${(i * 1.1).toFixed(2).replace('.', ',')};${i === 5 ? '"tem ; e ""aspas""\ne quebra"' : 'ok'}`);
}
const arquivo = new File([linhas.join('\r\n')], 'teste.csv');
const pedacos = [];
const r = await converterCsvParaXlsx(arquivo, new WritableStream({ write: (c) => { pedacos.push(c); } }));
assert.equal(r.linhas, 20000);
assert.equal(r.abas, 1);
assert.deepEqual(r.tipos, ['n', 's', 's', 'n', 's']);

const bytes = Buffer.concat(pedacos.map((p) => Buffer.from(p)));
assert.equal(bytes.readUInt32LE(0), 0x04034b50, 'começa com cabeçalho ZIP');
if (process.argv[2]) writeFileSync(process.argv[2], bytes);
console.log(`ok: ${r.linhas} linhas, ${bytes.length} bytes`);
