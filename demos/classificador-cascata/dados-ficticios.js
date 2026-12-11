// Dados 100% fictícios para a demonstração. Nenhum cliente, preço ou serviço real.

export const precos = {
  'Emissão de guia avulsa': { tipo: 'multiplo', valor: 68.9 },
  'Segunda via de documento': { tipo: 'multiplo', valor: 24.9 },
  'Declaração anual': { tipo: 'fixo', valor: 249.0 },
  'Alteração cadastral': { tipo: 'fixo', valor: 120.9 },
  'Consultoria por hora': { tipo: 'multiplo', valor: 103.4 },
};

export const clientes = {
  'CLI-001': { nome: 'Padaria Aurora', ativo: true, inclusos: ['Segunda via de documento'] },
  'CLI-002': { nome: 'Estúdio Pixel', ativo: true, inclusos: [] },
  'CLI-003': { nome: 'Clínica Ipê', ativo: false, inclusos: [] },
  'CLI-004': { nome: 'Oficina Rota 9', ativo: true, inclusos: ['Declaração anual'] },
  'CLI-005': { nome: 'Café Bússola', ativo: true, inclusos: [] },
};

export const jaResolvidos = new Set(['CLI-005|Alteração cadastral|2026-03']);

export const chamados = [
  { id: 'CH-101', cliente: 'CLI-002', servico: 'Emissão de guia avulsa', valor: 206.7, competencia: '2026-03' },
  { id: 'CH-102', cliente: 'CLI-001', servico: 'Segunda via de documento', valor: 24.9, competencia: '2026-03' },
  { id: 'CH-103', cliente: 'CLI-003', servico: 'Declaração anual', valor: 249.0, competencia: '2026-03' },
  { id: 'CH-104', cliente: null, servico: 'Consultoria por hora', valor: 103.4, competencia: '2026-03' },
  { id: 'CH-105', cliente: 'CLI-002', servico: 'Consultoria por hora', valor: 310.2, competencia: '2026-03' },
  { id: 'CH-106', cliente: 'CLI-004', servico: 'Declaração anual', valor: 249.0, competencia: '2026-03' },
  { id: 'CH-107', cliente: 'CLI-005', servico: 'Alteração cadastral', valor: 120.9, competencia: '2026-03' },
  { id: 'CH-108', cliente: 'CLI-002', servico: 'Mentoria', valor: 500.0, competencia: '2026-03' },
  { id: 'CH-109', cliente: 'CLI-005', servico: 'Emissão de guia avulsa', valor: 207.7, competencia: '2026-03' },
  { id: 'CH-110', cliente: 'CLI-002', servico: 'Declaração anual', valor: 498.0, competencia: '2026-03' },
  { id: 'CH-111', cliente: 'CLI-005', servico: 'Segunda via de documento', valor: 74.7, competencia: '2026-03' },
  { id: 'CH-112', cliente: 'CLI-002', servico: 'Alteração cadastral', valor: 120.9, competencia: '2026-03' },
];
