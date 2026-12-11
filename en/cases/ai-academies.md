---
title: Gamified academies that teach AI to people who never used it
categoria: Education · AI adoption
resumo: Three learning journeys (Gemini, Claude and Python), with tracks, hands-on challenges, XP, levels, badges and a leaderboard. They take colleagues from non-technical teams from "never used it" to "built my first agent".
papel: Content, instructional design and code
periodo: 2026
ganho: 3 academies, up to 16 tracks each
stack: React · Node · generative AI (challenge grading)
demo:
outro_idioma: /cases/academias-de-ia.html
---

## The problem

The company wanted everyone to use AI, but the available material started at "prompt engineering" and assumed an advanced license. For most people, the real beginning was missing.

## What I built

A gamified course platform, reused across three academies:

- **Tracks in modules**, from the basics ("what is this AI, where do I click, what are the tools") to advanced (delegating tasks and building no-code agents).
- **Hands-on challenges graded by AI**, with an escape hatch: every challenge can also be completed through a **self-assessment checklist**, for the same XP. That way, people without access to the grading AI aren't left out.
- **XP, 7 levels, ~20 badges and a leaderboard.** The leaderboard never exposes e-mails or the text of anyone's answers.
- **SVG diagrams instead of screenshots.** Screenshots of a UI go stale in weeks, and a fabricated screenshot would pass for a real one.

## The lesson: users rewrote the course

The first version started with prompts. The same day, the feedback was clear: the beginning was missing. I restructured the whole journey into 9 tracks, and a tenth one came from another piece of feedback: *"even with AI writing the code, I freeze when I have to paste the script"*. That track teaches **where to click**, what to do on the scary authorization screen, and how to hand the error back to the AI, with the golden rule of always testing on a copy.

## Product decisions

- **Levels only grow at the top.** When the course gained new modules, nobody lost a level or points they had already earned.
- **Content that ages well:** it teaches judgment, not button names.
- **Neutral across teams.** The examples work for HR, sales, legal, support and product, and an automated test blocks internal data in the text.
