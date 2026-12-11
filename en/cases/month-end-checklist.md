---
title: Month-end checklist with business-day deadlines
categoria: Internal product · Process management
resumo: The month-end control spreadsheet became an app. It has 85 tasks born with deadlines computed over holidays, always-derived status, migrated history and team management from the UI.
papel: Product and code
periodo: 2026
ganho: "~1,000 historical tasks migrated"
stack: React · Node · SQLite · Apps Script (notifications)
demo: /demos/dias-uteis/dias-uteis.js
outro_idioma: /cases/checklist-fechamento.html
---

## The problem

The month-end close had 85 tasks, tracked in a spreadsheet. Deadlines were typed by hand ("3rd business day", "last business day"), and the "late" status was stored, so it went stale. There was also no reliable history of who did what.

## What I built

**Template → Cycle → History.** The *Template* holds the parent tasks, each with its deadline rule. Opening a month creates the *Cycle*: tasks are born with the date already computed over national, state and city holidays, including moving holidays derived from Easter. Open items from the previous month carry over. Closing the month moves everything to *History*.

## Decisions that mattered

- **The deadline is stored; the status is derived.** "Late", "due today" and "on time" are always computed against today's date in the São Paulo time zone, never stored.
- **All date math in UTC.** In UTC−3, `new Date('2026-08-05').getDate()` returns **4**. That bug costs a day of deadline and is invisible when you test locally in the afternoon.
- **Honest migration.** The spreadsheet had ~1,100 history rows. I dropped 147 ghost pairs (the same task twice, one open and one done), and documented the mess that couldn't be fixed instead of hiding it.
- **The seed load re-syncs instead of "skip if present".** That way a month that came in wrong can be fixed without erasing what the team already did in the app.
- **Team management in the UI.** There's an editable org chart and "replace person": open tasks, template ownership and tree position move to the newcomer, while completed history stays with whoever did the work.

## Try it

The [business-day engine](../../demos/dias-uteis/dias-uteis.js) was rewritten for this portfolio, with Easter computed by the Meeus algorithm and [tests](../../demos/dias-uteis/dias-uteis.test.mjs) that cover Carnival, Good Friday and a holiday falling on a weekend.
