---
description: Find where the athlete loses the most time against the goal, and set training priorities
---

Focus (optional): $ARGUMENTS

1. **Read:** `athlete/profile.md` (goal time, division, station self-ratings), `benchmarks.md`, `library/race-format.md`, `plan/macrocycle.md`, the last 4–6 weeks of `log/`, and `plan/race-plan.md` if it exists. Pull `npm run summary -- 60` for recent running.
2. **Target splits.** Break the goal time into 8 runs, 8 stations and Roxzone. If `plan/race-plan.md` has target splits, use them; otherwise estimate them from the goal and the rough structure in `library/race-format.md`, adjusted for the athlete's strengths.
3. **Current estimate per segment.** From the most recent data, in this order of trust: race or simulation splits → tests in `benchmarks.md` → station work in the log → watch data → the athlete's self-rating. Adjust fresh results for fatigue (compromised running, stations late in the race). Mark each estimate with its source and confidence (high / medium / low).
4. **Gap table.** For each segment: target, current estimate, time lost (current − target, in min:ss), confidence. Sort by time lost. Add a total and compare it with the goal.
5. **Priorities.** Pick the top 3 by time lost × how trainable it is in the weeks left (technique and pacing improve faster than engine; Roxzone and wall ball strategy are cheap wins). For each: why, what to train, how often, and how to measure progress. Mark segments with low confidence as "test first" and suggest when to test them.
6. **Write `plan/gaps.md`:** date, the gap table, priorities, and the tests to run. Keep earlier analyses below the new one, so progress is visible.
7. **Plan.** If the priorities differ from the "Station focus" in `plan/macrocycle.md`, propose the change. Write it only after the athlete confirms, with a note in the macrocycle and in `plan/current-week.md` if this week changes.
8. **Reply:** the top 3 and the estimated finish time versus the goal, in a few lines. Commit: `git add -A && git commit -m "Gap analysis YYYY-MM-DD" && git push`.
