---
title: Robôs que atendem filas de chamados sozinhos
categoria: Automação · RPA
resumo: Uma família de robôs que lê a fila de chamados do financeiro, cruza com o banco de dados, decide e fecha sozinha o que confere. O que não confere vai para uma pessoa, com o motivo escrito.
papel: Desenho, regras e código (em dupla)
periodo: 2026
ganho: ~110 h/mês devolvidas ao time
stack: Apps Script · Jira API · BigQuery · Google Sheets
demo: /demos/classificador-cascata/
outro_idioma: /en/cases/queue-robots.html
---

## O problema

O financeiro recebia **dezenas de milhares de chamados por mês** em filas do Jira. Na maior fila, uma pessoa abria cada chamado, conferia o cliente, o plano, o preço do serviço, o status do pagamento, decidia e fechava. Era trabalho repetitivo, sujeito a erro de digitação, e ocupava gente que poderia estar analisando exceções.

## O que eu construí

Um pipeline que roda de hora em hora, sem ninguém clicar:

```
0. limpar a base de trabalho
1. sincronizar     → API do Jira traz os chamados abertos
2. enriquecer      → BigQuery traz plano do cliente e status de pagamento (consulta em lote)
3. classificar     → o "cérebro": cascata de regras escreve a decisão e o motivo
4. formatar
5. executar        → age no Jira, grava histórico, métricas e evita ação duplicada
```

O cérebro é uma **cascata ordenada de perguntas**. A primeira que falha define a saída, e só existem três saídas: **RESOLVER**, **AJUSTAR** ou **VERIFICAR**. O princípio é simples: *deu certo, resolve; deu qualquer coisa errada, manda para uma pessoa, com o motivo escrito. O robô nunca chuta.*

## Decisões que fizeram diferença

- **Core + Plugin.** Cerca de 80% de um robô novo é reaproveitamento: orquestrador, executor em lote, gatilho, painel de métricas e o motor de consulta ao BigQuery são iguais para toda fila. Para uma fila nova eu escrevo só o "plugin": a consulta JQL, o mapa de campos e as regras. Assim a fila nova sai em dias, não em semanas.
- **Regra fixa no código, tabela de valores na planilha.** Preço muda, e quem muda é a área de negócio. A tabela fica aberta para ela editar sem pedir deploy.
- **Protocolo de segurança em três degraus: dry-run → lista branca → produção.** Primeiro o robô só escreve o que *faria*. Depois age em uma lista de chamados escolhidos a dedo. Só então ele é liberado para todos.
- **Um erro não derruba a fila.** Cada chamado roda isolado (`try/catch` por chamado). A API fora do ar em um item vira linha de log, não uma rodada perdida.
- **O mesmo código é seguro no clique e no gatilho.** Executado à mão, ele mostra pop-ups. No gatilho horário, junta tudo num log único e fica em silêncio.

## Um bug que vale a história

A regra de preço aceitava "múltiplo inteiro do valor de tabela" (3 guias = 3 × o preço). O código fazia `(valor / preço) % 1 === 0`. Em ponto flutuante, `206,70 / 68,90 = 2,9999999999999996`. Nos testes com a tabela de preços real, **cerca de 15% dos múltiplos legítimos caíam em AJUSTAR** sem motivo nenhum. Isso inflava o trabalho manual e escondia parte do ganho do robô.

A correção compara em **centavos inteiros, com tolerância de 1 centavo**. Ela eliminou todos os falsos positivos e continuou rejeitando 100% dos valores adulterados. Está na [demo](../demos/classificador-cascata/), com um botão para ligar e desligar a correção.

## Resultado

- **3 robôs em produção**, cada um em uma fila diferente, todos sobre o mesmo Core.
- **~110 horas/mês** devolvidas ao time, pela média mensal medida no painel de métricas do próprio robô.
- O método virou um **playbook de 7 fases**, da "fase 0" (sentar com quem opera e pedir para pensar em voz alta tratando 5 a 10 casos) até a entrega documentada.

## O que aprendi

Robô que nasce sem entender a fila automatiza o erro. A fase mais importante não tem código: é descobrir **qual decisão o humano toma** e separar o que é regra do que é tabela.
