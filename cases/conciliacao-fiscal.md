---
title: Conciliação fiscal que acha a nota que faltou e trava a nota duplicada
categoria: Dados · Garantia de receita
resumo: Um painel que cruza receita, ERP e notas fiscais emitidas na prefeitura. Ele mostra o que falta emitir, o que foi emitido a mais e o que diverge, e monta o arquivo de emissão em lote, com trava contra duplicidade.
papel: Regras de negócio, SQL e app (em dupla com a área fiscal)
periodo: 2026
ganho: "+8 h/mês e notas duplicadas evitadas"
stack: BigQuery (SQL) · React · Node · ERP (SAP) · NFS-e
demo:
outro_idioma: /en/cases/tax-reconciliation.html
---

## O problema

Todo mês, a receita faturada precisa bater com as notas fiscais: o que foi registrado no ERP e o que foi de fato emitido na prefeitura. A ferramenta de BI da época só contava linhas por coluna. Não dava para ver "todos os casos sem nota de todas as unidades de uma vez", nem exportar sem limite de linhas. Era preciso baixar cada condição de cada empresa separadamente.

## O que eu construí

Um painel com três eixos combináveis: **visão** (ERP × prefeitura), **base** (prévia × fechada) e **seção** (resumo × base analítica). Ele também tem conferências que antes não existiam:

- **Falta emitir:** receita sem nota.
- **Emitida a mais:** nota na prefeitura sem lastro na receita. É um *anti-join* com três armadilhas de falso positivo, cada uma documentada.
- **Registro a mais no ERP:** movimento fiscal sem receita correspondente.
- **Emitida manualmente:** nota feita à mão no portal, fora do ERP, reconhecida e tirada da fila.
- **Geração do arquivo de emissão em lote**, com preview antes do download. Validei byte a byte contra 6 arquivos montados à mão pelo time.

## Decisões que fizeram diferença

- **Os dados são largos, o app trabalha em longo.** As tabelas guardam uma coluna por unidade emissora. O resumo usa `UNPIVOT` e o detalhe usa `UNION ALL` por unidade.
- **Paginação por cursor, não por OFFSET.** Verifiquei no banco que (valor, documento, código do cliente) é único dentro do mês. O OFFSET reordenaria a partição a cada página.
- **Frescor sem custo.** As datas de atualização vêm do `INFORMATION_SCHEMA.PARTITIONS`. É metadado, zero byte de cota, e a mesma consulta já entrega os meses disponíveis.
- **A chave é documento × unidade, não o código do cliente.** O mesmo cliente pode ter códigos diferentes em sistemas diferentes, e isso gera pares-espelho falsos.

## A trava que se pagou

A conciliação compara receita com ERP, e o ERP pode estar atrasado em relação à prefeitura. Por isso, antes de montar o arquivo de emissão, o painel confere se **já existe nota ativa** com o mesmo documento e valor. Num mês, isso evitou **15 notas duplicadas** de uma vez: a trava olhava só documento de empresa, e os casos eram de pessoa física. Ampliei a trava para os dois tipos de documento.

## Reuso

Cerca de 80% do app veio de outro painel que eu já tinha feito: o escritor de XLSX em streaming, a formatação, o kit de interface e o padrão da camada de dados.

## Experimente

Não dá para publicar o painel. Ele roda sobre dado real. A [demo de conciliação](../demos/conciliacao/conciliacao.js) tem o **motor puro** reescrito com dados fictícios: normalização de documento, agrupamento por chave, aba de arredondamento e a trava antiduplicidade, com [testes](../demos/conciliacao/conciliacao.test.mjs).
