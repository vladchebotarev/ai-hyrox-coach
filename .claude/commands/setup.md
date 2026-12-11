---
description: First-time setup: interview the athlete and create the profile, macrocycle and first week
---

Setup notes from the athlete: $ARGUMENTS

1. If `athlete/profile.md` already exists, say so and ask whether to update it instead of starting over. Do not overwrite personal files without a clear yes.
2. Interview the athlete in short rounds (a few questions at a time), in their language:
   - Race: event, date, division (Open/Pro, singles/doubles/relay), goal time, previous Hyrox experience.
   - Schedule: sessions per week, preferred and unavailable days, session length.
   - Gyms and equipment: what is available on which days (sleds, SkiErg, rower, wall balls, sandbag, etc.).
   - Running: recent 1 km / 5 km / 10 km times, longest recent run, current weekly volume, heart-rate data if known.
   - Stations: which feel easy, OK, hard.
   - Health: injuries, pain, problem shoes, anything to avoid.
   - Preferences: what they enjoy, what they want more of.
   - Language for replies and workout pages.
3. Copy the files from `templates/` into place (`templates/profile.md` → `athlete/profile.md`, `templates/macrocycle.md` → `plan/macrocycle.md`, `templates/benchmarks.md` → `benchmarks.md`, `templates/current-week.md` → `plan/current-week.md`) and fill them in from the answers.
4. Build the macrocycle back from race day: phases, weekly running volume, deload weeks, test and simulation dates, taper. Show it as a short summary and ask for confirmation.
5. Write the first week in `plan/current-week.md` by the rules in `CLAUDE.md`.
6. Check the intervals.icu connection with `npm run wellness -- 7`. If there is no key, explain the setup steps from `README.md`; the coach also works without it.
7. Commit: `git add -A && git commit -m "Athlete setup" && git push`.
