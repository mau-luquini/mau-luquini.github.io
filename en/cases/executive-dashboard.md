---
title: The dashboard that retired the monthly deck
categoria: BI · Internal product
resumo: The team's monthly results used to be put together by hand in a slide deck. It became a dashboard that updates itself, shows what hasn't closed yet, and exports the presentation as .pptx in one click.
papel: Product, data and code
periodo: 2026
ganho: "8 h → 30 min per month"
stack: React · BigQuery · Google Sheets · OOXML (pptx)
demo:
outro_idioma: /cases/painel-executivo.html
---

## The problem

Every month someone pulled numbers from several spreadsheets, pasted them into a slide deck and checked everything by hand. It took **about 8 hours**, and the result was a static snapshot that was out of date the next day.

## What I built

- **Verified history + automatic load.** Closed months live in a *seed* verified line by line against the official source, and they are never overwritten. New months are read live and written **into the same structures** as the history, so every screen picks up the new month with no code change.
- **Close status.** A matrix of the last 6 months per block: ✓ ok, **!** drop above normal, **✕** missing, **…** pending. It also flags when the source arrives duplicated: one month came in with twice the rows, and the dashboard caught the jump before anyone presented the number.
- **Source trust order:** verified history > official spreadsheet > warehouse preview. The decision came from practice: the warehouse was unstable on ingestion, and the official spreadsheet is what leadership recognizes.
- **Export presentation.** The button generates a **real .pptx**, with the Office XML built by hand, because the PowerPoint library wasn't allowed in the environment. Charts are captured, and the slide text is generated **by rules, not AI**, and can be edited before export.

## A product lesson

I built an ambitious visual redesign, inspired by business-reporting best practices (solid actuals, outlined budget, variance rulers). **Leadership preferred the format they already knew**, so I reverted it the same day and kept only two small improvements that people liked. A good dashboard is the one people actually use.

## Results

- From **~8 hours to ~30 minutes** a month.
- The presentation now comes from the same place where the numbers are checked. No more "which version of the slide is right?".
