---
title: Daily payment reconciliation across three sources
categoria: Data · Accounts receivable
resumo: Every day, what the payment gateway says it received has to match what landed in the bank and what the billing system confirmed. I built the dashboard with the process owner, one gateway at a time.
papel: Discovery, rules and code (with the process owner)
periodo: 2026
ganho: "~4 h/day expected (rolling out)"
stack: BigQuery · React · Node · custom .xls reader
demo:
outro_idioma: /cases/conciliacao-pagamentos.html
---

## The problem

Reconciliation was done every day (D−1) with three files downloaded from different portals, plus Power Query, formulas and a lot of eyeballing. One gateway requires login with an e-mailed token, the bank sends its statement as a spreadsheet, and the billing base refreshes at a different time from the others.

## How I got to the design

I started from a recorded discovery session with the person doing the work and wrote down every step and every exception: day rollover across time zones, bank slips that settle D+1, refunds, another team's test showing up as a payment. Halfway through, we got lost: the dashboard was turning into a pile of special cases. I stopped and redesigned it around one idea:

> **For each gateway, three sources: Payments × Bank statement × Billing.**

That made the dashboard explainable, and the special cases became rules on one of the three sides.

## Technical decisions

- **A custom reader for `.xls` (the old binary format) and `.xlsx`.** The environment didn't allow new libraries, so I wrote the reader. Validated against a reference library: **0 differences across 8,120 cells**.
- **Freshness on demand.** Each source shows "data up to DD/MM". The dashboard checks hourly **only while** a source hasn't arrived for the day, and reloads once when it does. That kept it smooth and cheap.
- **Excel-style filters** on every column, export per tab or all tabs, and notes saved per row.
- **Usage metrics from day one** (access and export), to measure adoption and not just delivery.

## Status

It's rolling out with the team. The expected gain (~4 h/day) is still an **estimate**, and I treat it that way until it's measured.
