---
description: Delete the athlete's personal data (all of it, or only the plan or the log)
---

What to reset: $ARGUMENTS

## 1. Scope
Read the scope from the arguments; if there is none, ask which one:

| Scope | Deletes | Keeps |
|---|---|---|
| `plan` | `plan/macrocycle.md`, `plan/current-week.md`, `plan/gaps.md`, `plan/race-plan.md`, `plan/sim-*.md`, `plan/archive/*`, `plan/push/*` | profile, benchmarks, log |
| `log` | `log/YYYY-MM.md`, `workouts/YYYY-MM-DD.json`, `workouts/YYYY-MM-DD.html` | profile, plan, benchmarks |
| `all` | everything above, plus `athlete/`, `benchmarks.md`, `documents/*`, `reports/progress.*`, `coach.json` | the engine |

Never delete the engine: `CLAUDE.md`, `.claude/`, `scripts/`, `templates/`, `library/`, `workouts/template.html`, `workouts/README.md`, `reports/template.html`, `log/README.md`, `documents/README.md`, the `.gitkeep` files, `.env`.

## 2. Confirm
List the exact files that will be deleted (count + paths), and say:
- they stay in git history, so they can be restored with `git checkout <commit> -- <path>`;
- to remove them from history too, the athlete has to rewrite history themselves or create a new repository from the template;
- `all` also forgets the workout-page and report artifact links (`coach.json`); the artifacts themselves stay in Claude and can be deleted there.

Wait for an explicit yes. Anything else means stop.

## 3. Delete and finish
1. Delete only the listed files.
2. Commit: `git add -A && git commit -m "Reset: <scope>" && git push`.
3. One line: what was removed, and what to run next (`/setup` after `all` or `plan`).
