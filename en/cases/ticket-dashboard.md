---
title: A ticket dashboard and the metric that lied
categoria: Data · Observability
resumo: A dashboard for volume, SLA and who-resolved-what across the finance queues. The most interesting part was finding out that the "obvious" way to count what the robot resolved inflated the number.
papel: Data, rules and code
periodo: 2026
ganho: Visibility on SLA and robot × human
stack: Jira API · React · Node · bucket cache
demo:
outro_idioma: /cases/painel-chamados.html
---

## The problem

The service view lived in a spreadsheet fed by a Jira extension. SLA was calculated in `hh:mm`, a format that dropped the days, and the average showed up as `#NUM!` because it was summing text. The Jira copy in the data warehouse had stopped updating years earlier.

## What I built

- **Direct load from the API, with a cache.** The initial load runs over creation-date windows, and **any window that comes back full is split in half** until it fits under the page cap. After that, loads are incremental by update date.
- **Explicit rules in one file:** what "done" means (including tickets with no resolution date), SLA in calendar hours with median and P90 in days + hours, and queue owners **with effective dates**, so replacing a person doesn't rewrite the past.

## The metric that lied

To count what the robot resolved, the first rule was a heuristic: "queue with the robot on + done after the robot went live + no assignee". It looked perfect. Then I found the **field the system itself writes** at resolution time and compared the two:

| Queue | Heuristic vs. real field |
|---|---:|
| Queue A | **+112%** (more than double) |
| Queue B | +6% |

In queue A, the heuristic **more than doubled** the number. Someone had bulk-closed duplicate tickets without filling in the assignee, and the robot's "go-live date" was off by 18 days. I replaced the heuristic with the real field and documented the risk that remained.

## What I learned

Before showing an automation number to leadership, look for the evidence **the system** records, not the evidence you infer. An inflated robot number is the kind of error that destroys trust in every other number.
