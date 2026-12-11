# Portfólio · Maurício Luquini

🌐 **Site:** https://mau-luquini.github.io · 🇺🇸 [English version](README.en.md)

Cases de automação financeira, dados e IA aplicada, com demos que rodam no navegador.

## O que tem aqui

| Pasta | O que é |
|---|---|
| [`cases/`](cases) | 8 estudos de caso em português (renderizados no site) |
| [`en/cases/`](en/cases) | Os mesmos cases em inglês |
| [`demos/classificador-cascata/`](demos/classificador-cascata) | O "cérebro" de um robô de fila: cascata de regras, protocolo dry-run → lista branca → produção e a correção de um bug de ponto flutuante |
| [`demos/csv-para-xlsx/`](demos/csv-para-xlsx) | Escritor de XLSX em streaming, sem biblioteca: ZIP montado à mão e `CompressionStream` |
| [`demos/conciliacao/`](demos/conciliacao) | Motor puro de conciliação receita × notas fiscais, com trava antiduplicidade |
| [`demos/dias-uteis/`](demos/dias-uteis) | Prazo em dia útil com feriados móveis (Páscoa) e datas em UTC |

## Rodar os testes

Precisa de Node 18+ e nenhuma dependência.

```bash
node demos/classificador-cascata/classificador.test.mjs
node demos/conciliacao/conciliacao.test.mjs
node demos/dias-uteis/dias-uteis.test.mjs
node demos/csv-para-xlsx/xlsx-stream.test.mjs
```

## Sobre os dados

Todos os cases vêm de trabalho real. Nomes de empresa, pessoas, clientes e parceiros foram removidos, e números que pudessem identificar alguém foram arredondados ou trocados por percentuais. O código deste repositório foi **reescrito do zero** para o portfólio e usa só **dados fictícios**. Nenhum trecho foi copiado de sistema interno.

## Licença

Código sob [MIT](LICENSE). Os textos dos cases são © Maurício Luquini.
