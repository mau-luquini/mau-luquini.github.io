---
title: Painel de atendimento de chamados e a métrica que mentia
categoria: Dados · Observabilidade
resumo: Um painel de volumetria, SLA e quem-resolveu-o-quê das filas do financeiro. A parte mais interessante foi descobrir que a forma "óbvia" de contar o que o robô resolvia inflava o número.
papel: Dados, regras e código
periodo: 2026
ganho: Visibilidade de SLA e do robô × humano
stack: Jira API · React · Node · cache em bucket
demo:
outro_idioma: /en/cases/ticket-dashboard.html
---

## O problema

A visão de atendimento vivia numa planilha alimentada por uma extensão do Jira. O SLA era calculado em `hh:mm`, um formato que descartava os dias, e a média aparecia como `#NUM!` porque somava texto. A cópia do Jira no data warehouse estava parada havia anos.

## O que eu construí

- **Carga direto da API, com cache.** A carga inicial é feita por janelas de data de criação, e **cada janela que volta cheia se parte ao meio** até caber no teto de página. Depois disso, a carga é incremental pela data de atualização.
- **Regras explícitas num só arquivo:** o que é "concluído" (inclusive chamado sem data de resolução), SLA em horas corridas com mediana e P90 em dias + horas, e responsável por fila **com vigência**, para que trocar uma pessoa não reescreva o passado.

## A métrica que mentia

Para contar o que o robô resolvia, a primeira regra foi uma heurística: "fila com robô ligado + concluído depois que o robô nasceu + sem responsável". Parecia perfeita. Depois eu achei o **campo que o próprio sistema grava** na resolução e comparei os dois:

| Fila | Heurística × campo real |
|---|---:|
| Fila A | **+112%** (mais que o dobro) |
| Fila B | +6% |

Na fila A, a heurística **mais que dobrava** o número. Uma pessoa tinha fechado chamados duplicados em massa sem preencher o responsável, e a "data de nascimento" do robô estava errada por 18 dias. Troquei a heurística pela marca real e documentei o risco que sobrava.

## O que aprendi

Antes de mostrar um número de automação para a liderança, procure a evidência que **o sistema** grava, não a que você deduz. Número de robô inflado é o tipo de erro que destrói a credibilidade de todos os outros números.
