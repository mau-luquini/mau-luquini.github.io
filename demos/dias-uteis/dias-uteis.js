/*
 * dias-uteis.js — v1.0
 * Prazo por dia útil para um checklist de fechamento mensal.
 *
 * Cada tarefa do fechamento tem uma regra ("3º dia útil", "último dia útil",
 * "2 dias úteis antes do fim") e a data nasce calculada quando o mês abre.
 * A situação (atrasada, vence hoje, no prazo) é DERIVADA contra a data de hoje,
 * nunca gravada.
 *
 * Armadilha que custou um dia: em UTC-3, new Date('2026-08-05').getDate()
 * devolve 4. Toda a aritmética aqui usa Date.UTC de propósito.
 *
 * Changelog
 *  v1.0 — feriados nacionais fixos + móveis (derivados da Páscoa) + lista extra
 *         opcional para feriados estaduais/municipais.
 */

const DIA = 86400000;

export const utc = (a, m, d) => new Date(Date.UTC(a, m - 1, d));
export const iso = (dt) => dt.toISOString().slice(0, 10);
const somaDias = (dt, n) => new Date(dt.getTime() + n * DIA);

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano). */
export function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return utc(ano, mes, dia);
}

/** Feriados nacionais do Brasil + extras (ex.: ['01-25', '07-09'] estaduais/municipais). */
export function feriados(ano, extrasMMDD = []) {
  const p = pascoa(ano);
  const fixos = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25', ...extrasMMDD]
    .map((md) => `${ano}-${md}`);
  const moveis = [
    somaDias(p, -48), // segunda de Carnaval
    somaDias(p, -47), // terça de Carnaval
    somaDias(p, -2),  // Sexta-feira Santa
    somaDias(p, 60),  // Corpus Christi
  ].map(iso);
  return new Set([...fixos, ...moveis]);
}

export function ehDiaUtil(dt, setFeriados) {
  const dow = dt.getUTCDay();
  return dow !== 0 && dow !== 6 && !setFeriados.has(iso(dt));
}

/** Lista os dias úteis de um mês (mes = 1..12). */
export function diasUteisDoMes(ano, mes, extras = []) {
  const f = feriados(ano, extras);
  const out = [];
  for (let dt = utc(ano, mes, 1); dt.getUTCMonth() === mes - 1; dt = somaDias(dt, 1)) {
    if (ehDiaUtil(dt, f)) out.push(dt);
  }
  return out;
}

/**
 * Resolve uma regra de prazo.
 *  { tipo: 'nUtil', n: 3 }              → 3º dia útil do mês
 *  { tipo: 'ultimoUtil' }               → último dia útil
 *  { tipo: 'antesDoFim', n: 2 }         → 2 dias úteis antes do último
 *  { tipo: 'diaFixoOuProximo', dia: 10 } → dia 10, ou o próximo útil
 */
export function prazo(regra, ano, mes, extras = []) {
  const uteis = diasUteisDoMes(ano, mes, extras);
  switch (regra.tipo) {
    case 'nUtil': return uteis[Math.min(regra.n, uteis.length) - 1];
    case 'ultimoUtil': return uteis[uteis.length - 1];
    case 'antesDoFim': return uteis[Math.max(0, uteis.length - 1 - regra.n)];
    case 'diaFixoOuProximo': {
      const f = feriados(ano, extras);
      let dt = utc(ano, mes, regra.dia);
      while (!ehDiaUtil(dt, f)) dt = somaDias(dt, 1);
      return dt;
    }
    default: throw new Error(`Regra de prazo desconhecida: ${regra.tipo}`);
  }
}

/** Situação derivada: nunca gravada, sempre calculada contra "hoje" (ISO yyyy-mm-dd). */
export function situacao(prazoDt, concluida, hojeIso) {
  if (concluida) return 'concluída';
  const p = iso(prazoDt);
  if (p < hojeIso) return 'atrasada';
  if (p === hojeIso) return 'vence hoje';
  return 'no prazo';
}

/** "Hoje" em America/Sao_Paulo, independente do fuso da máquina. */
export function hojeEmSaoPaulo(agora = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(agora);
}
