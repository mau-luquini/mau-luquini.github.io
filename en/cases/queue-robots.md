---
title: Robots that work ticket queues on their own
categoria: Automation · RPA
resumo: A family of robots that reads the finance team's ticket queue, joins it with the data warehouse, decides, and closes whatever checks out. Anything that doesn't goes to a person, with the reason written down.
papel: Design, rules and code (pair-built)
periodo: 2026
ganho: ~110 h/month given back to the team
stack: Apps Script · Jira API · BigQuery · Google Sheets
demo: /demos/classificador-cascata/
outro_idioma: /cases/robo-de-fila.html
---

## The problem

The finance team received **tens of thousands of tickets a month** in Jira queues. In the largest queue, a person opened each ticket, checked the customer, the plan, the service price and the payment status, made a decision and closed it. The work was repetitive and error-prone, and it kept people busy who could have been analyzing exceptions.

## What I built

A pipeline that runs every hour, with nobody clicking:

```
0. clear the working sheet
1. sync        → Jira API pulls open tickets
2. enrich      → BigQuery adds customer plan and payment status (batched query)
3. classify    → the "brain": a rule cascade writes the decision and the reason
4. format
5. execute     → acts on Jira, writes history and metrics, prevents duplicate actions
```

The brain is an **ordered cascade of questions**. The first one that fails sets the outcome, and there are only three: **RESOLVE**, **ADJUST** or **VERIFY**. The principle: *if everything checks out, resolve; if anything is off, send it to a person, with the reason written down. The robot never guesses.*

## Decisions that mattered

- **Core + Plugin.** About 80% of a new robot is reuse: the orchestrator, batch executor, trigger, metrics dashboard and BigQuery engine are the same for every queue. For a new queue I only write the "plugin": the JQL, the field map and the rules. New queues take days, not weeks.
- **Fixed rules in code, value tables in the spreadsheet.** Prices change, and the business changes them. The table stays open for them to edit without a deploy.
- **Three-step safety protocol: dry-run → allow-list → production.** First the robot only writes what it *would* do. Then it acts on a hand-picked list of tickets. Only after that does it go live for everything.
- **One error never stops the queue.** Each ticket runs isolated (`try/catch` per ticket), so an API failure on one item becomes a log line, not a lost run.
- **The same code is safe on click and on schedule.** Run by hand, it shows pop-ups. On the hourly trigger, it buffers everything into a single log and stays quiet.

## A bug worth the story

The price rule accepted an "integer multiple of the list price" (3 items = 3 × price). The code did `(value / price) % 1 === 0`. In floating point, `206.70 / 68.90 = 2.9999999999999996`. Tested against the real price list, **about 15% of legitimate multiples were sent to ADJUST** for no reason. That inflated manual work and hid part of the robot's gain.

The fix compares **integer cents with a 1-cent tolerance**. It removed every false positive and still rejected 100% of tampered values. It's in the [demo](../../demos/classificador-cascata/), with a toggle to turn the fix on and off.

## Results

- **3 robots in production**, each on a different queue, all on the same Core.
- **~110 hours/month** given back to the team, based on the monthly average measured by the robot's own metrics dashboard.
- The method became a **7-phase playbook**, from "phase 0" (sit with the operator and ask them to think out loud through 5 to 10 cases) to a documented handover.

## What I learned

A robot built without understanding the queue automates the mistake. The most important phase has no code: it's finding out **which decision the human makes**, and separating what is a rule from what is a table.
