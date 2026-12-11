# Portfolio · Maurício Luquini

🌐 **Site:** https://mau-luquini.github.io/en/ · 🇧🇷 [Versão em português](README.md)

Finance automation, data and applied AI cases, with demos that run in the browser.

## What's here

| Folder | What it is |
|---|---|
| [`cases/`](cases) | 8 case studies in Portuguese (rendered on the site) |
| [`en/cases/`](en/cases) | The same cases in English |
| [`demos/classificador-cascata/`](demos/classificador-cascata) | A queue robot's "brain": rule cascade, dry-run → allow-list → production protocol, and a floating-point bug fix |
| [`demos/csv-para-xlsx/`](demos/csv-para-xlsx) | Library-free streaming XLSX writer: hand-built ZIP + `CompressionStream` |
| [`demos/conciliacao/`](demos/conciliacao) | Pure revenue × invoice reconciliation engine with a duplicate guard |
| [`demos/dias-uteis/`](demos/dias-uteis) | Business-day deadlines with moving holidays (Easter) and UTC dates |

Demo code and comments are in Portuguese; each file opens with a summary of the design decisions.

## Run the tests

Requires Node 18+ and no dependencies.

```bash
node demos/classificador-cascata/classificador.test.mjs
node demos/conciliacao/conciliacao.test.mjs
node demos/dias-uteis/dias-uteis.test.mjs
node demos/csv-para-xlsx/xlsx-stream.test.mjs
```

## About the data

Every case comes from real work. Company, people, customer and partner names were removed, and numbers that could identify anyone were rounded or turned into percentages. The code in this repository was **rewritten from scratch** for the portfolio and uses **fictional data only**. Nothing was copied from internal systems.

## License

Code under [MIT](LICENSE). Case study text © Maurício Luquini.
