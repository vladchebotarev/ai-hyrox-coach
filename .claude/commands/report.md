---
description: Progress report: running volume vs plan, recovery trends, key sessions, time lost, benchmarks
---

Report period (optional): $ARGUMENTS (default: the current phase, at least the last 8 weeks)

1. **Read:** `athlete/profile.md` (race, goal), `plan/macrocycle.md` (week numbers, phases, planned km per week), `plan/current-week.md` and `plan/archive/` (which A sessions were planned and done), `benchmarks.md`, `plan/gaps.md` if it exists, and the log for the period.
2. **Write `reports/progress.json`:**
   ```json
   {
     "generated": "YYYY-MM-DD",
     "title": "Progress, week N",
     "sub": "Phase, dates of the period",
     "race": { "name": "...", "date": "YYYY-MM-DD", "goal": "1:59:59" },
     "weeks": [{ "start": "YYYY-MM-DD (Monday)", "n": 18, "phase": "Base", "plan_km": 12, "actual_km": null, "a_planned": 3, "a_done": 2 }],
     "gaps": [{ "segment": "Wall balls", "target": "6:30", "current": "8:00", "lost_s": 90, "confidence": "medium" }],
     "benchmarks": [{ "name": "1 km", "value": "4:58", "previous": "5:05", "date": "YYYY-MM-DD", "trend": "better" }],
     "tiles": [{ "label": "...", "value": "...", "detail": "..." }],
     "notes": ["3–5 short observations: what improved, what is behind, what changes next"]
   }
   ```
   - `weeks`: every week of the period, including upcoming weeks of the current phase (their plan shows where volume is heading). `actual_km` is filled from intervals.icu by the script; set it from the log only if the watch data is missing.
   - `gaps`: copy the latest table from `plan/gaps.md`; leave it empty if there is none (suggest `/gaps`).
   - `tiles`: optional extras; the script already adds this week's km, key-session adherence and the HRV / resting HR averages.
   - Write all text in the language set in the profile.
3. **Build:** `npm run report`. If intervals.icu is unavailable it says so and builds from `progress.json` only. Fix errors and build again.
4. **Check** (only if the template changed): open `reports/progress.html` with Playwright, screenshot it, and look for overlapping labels and console errors.
5. **Publish:** like step 6 of `/page`, but with `reports/progress.html` and the `reportArtifact` entry in `coach.json` (create the artifact on the first run, then always publish to the same one).
6. **Commit:** `git add -A && git commit -m "Progress report YYYY-MM-DD" && git push`.
7. **Reply:** the 3 main observations and the link.
