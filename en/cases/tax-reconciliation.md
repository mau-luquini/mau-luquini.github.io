---
title: Tax reconciliation that finds the missing invoice and blocks the duplicate
categoria: Data · Revenue assurance
resumo: A dashboard that joins revenue, the ERP and the service invoices issued at city hall. It shows what still needs an invoice, what was invoiced in excess and what diverges, and builds the bulk-issue file with a duplicate guard.
papel: Business rules, SQL and app (with the tax team)
periodo: 2026
ganho: "+8 h/month and duplicate invoices prevented"
stack: BigQuery (SQL) · React · Node · ERP (SAP) · Brazilian e-invoicing
demo:
outro_idioma: /cases/conciliacao-fiscal.html
---

## The problem

Every month, billed revenue has to match the tax invoices: both what was recorded in the ERP and what was actually issued at city hall (in Brazil, service invoices are issued through the municipality). The BI tool in use only counted rows per column. You couldn't see "every case without an invoice, across all issuing units, at once", or export without a row cap. Each condition for each company had to be downloaded separately.

## What I built

A dashboard with three combinable axes: **view** (ERP × city hall), **base** (preview × closed) and **section** (summary × detail). It also has checks that didn't exist before:

- **Missing invoice:** revenue with no invoice.
- **Excess invoice:** an invoice at city hall with no matching revenue. It's an *anti-join* with three false-positive traps, each one documented.
- **Extra ERP record:** tax movement with no matching revenue.
- **Manually issued:** an invoice issued by hand on the city portal, outside the ERP, recognized and taken out of the queue.
- **Bulk-issue file generation**, with a preview before download. I validated it byte for byte against 6 files the team had built by hand.

## Decisions that mattered

- **Data is wide, the app works long.** The tables store one column per issuing unit. The summary uses `UNPIVOT` and the detail uses `UNION ALL` per unit.
- **Cursor pagination, not OFFSET.** I verified in the warehouse that (amount, tax ID, customer code) is unique within a month. OFFSET would reshuffle the partition on every page.
- **Free freshness check.** Update times come from `INFORMATION_SCHEMA.PARTITIONS`. It's metadata, costs zero bytes of quota, and the same query also returns the available months.
- **The key is tax ID × unit, not customer code.** The same customer can have different codes in different systems, which creates false mirror pairs.

## The guard that paid for itself

The reconciliation compares revenue to the ERP, and the ERP can lag behind city hall. So before building the issue file, the dashboard checks whether an **active invoice** with the same tax ID and amount already exists. One month this blocked **15 duplicate invoices** at once: the guard only looked at company IDs, and these cases were individuals. I extended it to both ID types.

## Reuse

About 80% of the app came from another dashboard I had built: the streaming XLSX writer, the formatting, the UI kit and the data-layer pattern.

## Try it

The dashboard itself can't be published, because it runs on real data. The [reconciliation engine](../../demos/conciliacao/conciliacao.js) is the **pure core**, rewritten with fictional data: ID normalization, key grouping, a rounding bucket and the duplicate guard, with [tests](../../demos/conciliacao/conciliacao.test.mjs).
