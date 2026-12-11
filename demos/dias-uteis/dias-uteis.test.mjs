// Rode com: node demos/dias-uteis/dias-uteis.test.mjs
import assert from 'node:assert/strict';
import { pascoa, iso, prazo, situacao, diasUteisDoMes, utc, hojeEmSaoPaulo } from './dias-uteis.js';

// Páscoa: datas conhecidas
assert.equal(iso(pascoa(2024)), '2024-03-31');
assert.equal(iso(pascoa(2025)), '2025-04-20');
assert.equal(iso(pascoa(2026)), '2026-04-05');
assert.equal(iso(pascoa(2027)), '2027-03-28');

// Fevereiro/2026: Carnaval 16 e 17 não são úteis
const fev = diasUteisDoMes(2026, 2).map(iso);
assert.ok(!fev.includes('2026-02-16') && !fev.includes('2026-02-17'));
assert.equal(fev.length, 18);

// Abril/2026: 01 e 02 úteis, 03 é Sexta-feira Santa → 3º útil = segunda, 06/04
assert.equal(iso(prazo({ tipo: 'nUtil', n: 3 }, 2026, 4)), '2026-04-06');
assert.ok(!diasUteisDoMes(2026, 4).map(iso).includes('2026-04-21')); // Tiradentes

// Setembro/2026: 07/09 é segunda-feira e feriado
assert.equal(iso(prazo({ tipo: 'nUtil', n: 5 }, 2026, 9)), '2026-09-08');

// Último útil de dezembro/2026 (25 é sexta; 31 é quinta)
assert.equal(iso(prazo({ tipo: 'ultimoUtil' }, 2026, 12)), '2026-12-31');
assert.equal(iso(prazo({ tipo: 'antesDoFim', n: 2 }, 2026, 12)), '2026-12-29');

// Dia fixo que cai em fim de semana anda para o próximo útil (10/10/2026 é sábado; 12/10 feriado)
assert.equal(iso(prazo({ tipo: 'diaFixoOuProximo', dia: 10 }, 2026, 10)), '2026-10-13');

// Feriado extra (estadual/municipal)
assert.equal(iso(prazo({ tipo: 'nUtil', n: 1 }, 2026, 7, ['07-01'])), '2026-07-02');

// Situação derivada
const p = utc(2026, 8, 5);
assert.equal(situacao(p, false, '2026-08-06'), 'atrasada');
assert.equal(situacao(p, false, '2026-08-05'), 'vence hoje');
assert.equal(situacao(p, false, '2026-08-04'), 'no prazo');
assert.equal(situacao(p, true, '2026-08-30'), 'concluída');

// "Hoje" em São Paulo: 02h UTC ainda é o dia anterior em SP
assert.equal(hojeEmSaoPaulo(new Date('2026-08-05T02:00:00Z')), '2026-08-04');

console.log('ok: todos os testes passaram');
