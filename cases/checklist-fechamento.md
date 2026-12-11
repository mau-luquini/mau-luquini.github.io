---
title: Checklist do fechamento mensal com prazo em dia útil
categoria: Produto interno · Gestão de processo
resumo: A planilha de controle do fechamento virou app. São 85 tarefas que nascem com prazo calculado sobre feriados, situação sempre derivada, histórico migrado e gestão do time pela tela.
papel: Produto e código
periodo: 2026
ganho: "~1.000 tarefas históricas migradas"
stack: React · Node · SQLite · Apps Script (notificações)
demo: /demos/dias-uteis/dias-uteis.js
outro_idioma: /en/cases/month-end-checklist.html
---

## O problema

O fechamento mensal tinha 85 tarefas, controladas numa planilha. Os prazos eram digitados à mão ("3º dia útil", "último dia útil"), e o status "atrasada" ficava gravado e desatualizava. Fora isso, não havia histórico confiável de quem fez o quê.

## O que eu construí

**Modelo → Ciclo → Histórico.** O *Modelo* guarda as tarefas-mãe, cada uma com sua regra de prazo. Abrir o mês instancia o *Ciclo*: as tarefas nascem com a data já calculada sobre os feriados nacionais, estaduais e municipais, incluindo os móveis, derivados da Páscoa. As pendências do mês anterior vêm junto. Fechar o mês manda tudo para o *Histórico*.

## Decisões que fizeram diferença

- **Prazo é campo, situação é derivada.** "Atrasada", "vence hoje" e "no prazo" são sempre calculadas contra a data de hoje no fuso de São Paulo, nunca gravadas.
- **Toda aritmética de data em UTC.** Em UTC−3, `new Date('2026-08-05').getDate()` devolve **4**. Esse bug custa um dia de prazo e é invisível em teste local à tarde.
- **Migração honesta.** A planilha tinha ~1.100 linhas de histórico. Descartei 147 pares-fantasma (a mesma tarefa duas vezes, uma aberta e outra concluída), e a sujeira que não dava para corrigir ficou documentada em vez de escondida.
- **A carga do seed é re-sincronização, não "pula se já tem".** Assim dá para corrigir um mês que entrou errado sem apagar o que o time já fez pela tela.
- **Gestão do time pela tela.** Tem organograma editável e "substituir pessoa": tarefas abertas, modelo e posição na árvore passam para quem entra, e o histórico concluído fica com quem fez.

## Experimente

O [cálculo de dias úteis](../demos/dias-uteis/dias-uteis.js) foi reescrito para o portfólio, com Páscoa pelo algoritmo de Meeus e [testes](../demos/dias-uteis/dias-uteis.test.mjs) que cobrem Carnaval, Sexta-feira Santa e feriado em fim de semana.
