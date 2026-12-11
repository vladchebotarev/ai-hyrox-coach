---
description: Build a workout page (stopwatch + exercise diagrams) and publish it
---

Page for the workout: $ARGUMENTS

The logic and formats are described in `workouts/README.md`; read it if you have not in this session.

1. **Which workout.** Take the date from the arguments (default: today). Take the workout from the last one given in this conversation; if there is none, from `plan/current-week.md` (the "Workout details" section). If there is no workout on that day, say so and stop.
2. **The day's data.** Write `workouts/YYYY-MM-DD.json`:
   - `title`: "Workout, <day> <month>"; `sub`: weekday, date, week and phase from `plan/current-week.md`; `h1`: workout name; `lead`: format, RPE and duration in 1–2 sentences.
   - `rounds`: number of circuit rounds; `0` for intervals and runs.
   - Warm-up, cool-down and stretching go in `list`; main exercises go in `ex` with the exact dose: reps, weight, distance, pace or RPE, rest.
   - `result.sets`: fields for what should be recorded in the log (pull-ups, reps, weights).
   - Write the page text in the language set in the profile.
3. **New exercises.** For every `k` that is not in `library/exercises.json`, add an entry: poses A and B following the rules in the README (10 points, constant limb lengths), `prop`, 3 technique cues that take the profile's restrictions into account, the main mistake and a YouTube search query. If the equipment is missing, add it to `props()` in the template and to `PROPS` in the script.
4. **Build:** `npm run page -- YYYY-MM-DD`. Fix any errors and build again.
5. **Check** (only if there are new exercises or the template changed): `npm run shot -- YYYY-MM-DD <scratch folder>/shots`. Look at the screenshots of the new diagrams: the pose is recognizable, limbs are not broken, equipment is in place, no console errors. Fix at most once.
6. **Publish** (needs Claude's artifacts tools; without them, skip to step 7 and tell the athlete to open the HTML file):
   - Read `coach.json`. If it has `pageArtifact.slug`: `get_artifact` with that slug → `publish_files` with `workouts/YYYY-MM-DD.html` as `index.html`, `base_version` from the response, the new `title`, and if the page is shared, the matching `shared_live` (plus `artifact_title` with the current title when it is public). Do not create a new artifact.
   - If `coach.json` has no artifact yet (first run): create one with `publish_files`, then save its slug and URL to `coach.json` as `{ "pageArtifact": { "slug": "...", "url": "..." } }`. Every later page goes to this same artifact, so the link on the phone stays the same.
7. **Commit:** `git add -A && git commit -m "Workout page YYYY-MM-DD" && git push`.
8. **Reply:** one line on what is on the page, plus the link from `coach.json`.
