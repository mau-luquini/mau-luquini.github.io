---
title: Conciliação diária de pagamentos em três bases
categoria: Dados · Contas a receber
resumo: Todo dia, o que o gateway diz que recebeu precisa bater com o que caiu no banco e com o que o sistema de faturamento confirmou. Construí o painel com a dona do processo, gateway por gateway.
papel: Discovery, regras e código (em dupla com a dona do processo)
periodo: 2026
ganho: "Previsão de ~4 h/dia (em implantação)"
stack: BigQuery · React · Node · leitor próprio de .xls
demo:
outro_idioma: /en/cases/payment-reconciliation.html
---

## O problema

A conciliação era feita todos os dias (D−1), com três arquivos baixados de portais diferentes, Power Query, fórmulas e muito olho. Um gateway exige login com token por e-mail, o banco manda o extrato por planilha, e a base de faturamento atualiza num horário diferente das outras.

## Como cheguei no desenho

Comecei pelo discovery gravado com quem opera e anotei cada passo e cada exceção (virada de dia por fuso, boleto que cai D+1, reembolso, teste de outro time que aparece como pagamento). No meio do caminho, a gente se perdeu: o painel estava virando uma coleção de casos especiais. Parei e redesenhei em torno de uma ideia só:

> **Para cada gateway, três bases: Pagamentos × Extrato bancário × Faturamento.**

Com isso o painel ficou explicável, e os casos especiais viraram regras de uma das três pontas.

## Decisões técnicas

- **Leitor próprio de `.xls` (formato binário antigo) e `.xlsx`.** O ambiente não permitia biblioteca nova, então escrevi o leitor. A validação contra uma biblioteca de referência deu **0 diferença em 8.120 células**.
- **Frescor sob demanda.** Cada base mostra "dados até DD/MM". O painel confere de hora em hora **só enquanto** alguma base ainda não chegou no dia, e recarrega uma vez quando chega. Ficou fluido e barato.
- **Filtros estilo Excel** em cada coluna, export por aba ou de todas as abas, e observações gravadas por linha.
- **Métricas de uso desde o dia 1** (acesso e export), para medir a adoção e não só a entrega.

## Status

Está em implantação com a área. A previsão de ganho (~4 h/dia) ainda é uma **estimativa**, e eu trato assim até haver medição.
