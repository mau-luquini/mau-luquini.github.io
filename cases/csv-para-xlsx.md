---
title: CSV de 300 MB para Excel em 71 segundos, sem servidor
categoria: Ferramenta web · Performance
resumo: Um conversor que roda inteiro no navegador. O arquivo financeiro nunca sai da máquina de quem usa, e a memória fica constante mesmo com quase 2 milhões de linhas.
papel: Concepção e código
periodo: 2026
ganho: "1 h de notebook → segundos"
stack: JavaScript · Web Workers · Streams API · OOXML
demo: /demos/csv-para-xlsx/
outro_idioma: /en/cases/csv-to-xlsx.html
---

## O problema

Extratos de auditoria chegavam em CSV de centenas de MB. A conversão para Excel era feita num notebook Python (`pandas.read_csv` + `to_excel`): lento, dependente de quem sabia rodar, e exigia subir dado financeiro para um ambiente de nuvem.

## O que eu construí

Um app web que converte **dentro do navegador**, sem upload:

- O XLSX é um ZIP de XMLs. Eu **monto o ZIP à mão**, com cabeçalho local, *data descriptor* e diretório central, e comprimo cada aba em fluxo com o `CompressionStream('deflate-raw')` nativo. Não usei nenhuma biblioteca.
- A leitura do CSV também é em fluxo, e o arquivo é gravado em disco enquanto é gerado. Resultado: **300 MB / 1,79 milhão de linhas em 71 s, com memória constante (~330 MB)**.
- Passou de 1.048.575 linhas, uma aba nova abre sozinha.

## Decisões que não estão óbvias no código

- **O tipo é decidido por coluna, não por célula.** Coluna com tipo misto quebra `SOMA`, ordenação e tabela dinâmica.
- **Inteiro com mais de 10 dígitos nunca vira número.** Descobri isso abrindo o arquivo no Excel de verdade: o documento de 14 dígitos virava `1,23E+13`. Com 10 dígitos ainda cabe qualquer valor monetário, e nenhum documento cabe.
- **Data fica como texto.** Assim o Excel não troca dia por mês em `01/02/2026`.
- **Privacidade por arquitetura.** Como nada sai da máquina, a ferramenta foi aceita para dado sensível sem discussão de classificação.

## Validação

Abri o `.xlsx` gerado no Excel real, por automação: 2 abas (1.048.576 + 742.624 linhas), **zero linha perdida**, e `SOMA` correta nas colunas numéricas.

## Experimente

A [demo](../demos/csv-para-xlsx/) é o mesmo motor, reescrito para o portfólio. Ela tem um botão que gera um CSV fictício de 50 mil linhas com documentos de 14 dígitos, para você ver a regra funcionando.
