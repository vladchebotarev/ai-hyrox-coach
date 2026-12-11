# AI Hyrox Coach

A personal Hyrox coach that runs inside [Claude Code](https://claude.com/claude-code). It keeps your training plan in plain Markdown files, adapts it to your readiness, missed sessions and progress, reads your Garmin data through [intervals.icu](https://intervals.icu), and turns each workout into a phone-friendly page with a stopwatch and animated exercise diagrams.

> [!NOTE]
> This is an independent open-source project. It is not affiliated with, endorsed by, or sponsored by HYROX, Anthropic, Garmin or intervals.icu. "HYROX" is a trademark of its owner and is used here only to describe the race this project helps you train for.

There is no app and no server: the "coach" is the set of rules in `CLAUDE.md`, a few slash commands, and your own files in a Git repository.

## What it does

- **Adaptive plan.** A macrocycle back from race day (base → build → specific → taper) and a weekly plan with A/B/C priorities. Missed a key session? It gets moved without stacking two hard days.
- **Readiness.** Compares HRV, sleep and resting HR with your own baseline, plus a quick 1–5 check-in, and lightens or swaps sessions.
- **Health restrictions.** Injuries, problem shoes and pain are taken into account in every workout. The coach does not diagnose; it tells you to see a professional when pain is sharp or persistent.
- **Variety.** Workout content comes from a library and rotates, so the purpose stays the same and the sessions do not.
- **Training log.** Station weights, splits, RPE and how it felt: what the watch does not record.
- **Workout pages.** A stopwatch with round laps, rest timer, technique cues, a movement diagram per exercise, and a result block to copy into the log.
- **Progress report.** A dashboard page with running volume against the plan, recovery trends against your baseline, key-session adherence, time lost per race segment and benchmarks.
- **Race preparation.** Gap analysis against your goal time, a race plan with target splits and station strategies, and recalibration after every simulation.
- **Calendar push.** Structured workouts can be sent to intervals.icu and from there to your watch.

## Requirements

- [Claude Code](https://claude.com/claude-code) (terminal, desktop, web or mobile)
- Node.js 20.12+ (no npm dependencies)
- Optional: a Garmin or other watch synced to intervals.icu
- Optional: Playwright with Chromium, only for `npm run shot` (checking new exercise diagrams)
- Optional: Claude's artifacts tools, for publishing workout pages to a stable link. Without them, open the generated HTML file directly.

## Quick start

1. Click **Use this template** on GitHub and create your own repository. Make it **private**: it will hold your health and training data.
2. Clone it and open it in Claude Code (or start a Claude Code session on it from the web or the mobile app).
3. Optional, connect intervals.icu:
   - In intervals.icu, connect Garmin (Settings → Connections) and enable syncing of activities, wellness and "Upload planned workouts".
   - Locally: `cp .env.example .env` and paste the API key from Settings → Developer Settings.
   - In Claude Code on the web: add `INTERVALS_API_KEY` to the cloud environment's settings instead of the repository.
   - Check: `npm run summary -- 30`
4. Optional: put old training plans, race results, watch screenshots or physio notes into `documents/`.
5. Run `/setup`. The coach reads your intervals.icu history and `documents/`, asks only about what is missing (race, schedule, equipment, stations, injuries, preferences), then writes your profile, macrocycle and first week. A separate reviewer agent checks the week before you see it. Re-run `/setup` any time to update the profile.

## Commands

| Command | When |
|---|---|
| `/setup` | At the start, or again later to update: profile, macrocycle, first week |
| `/checkin` | Before training: readiness → today's workout |
| `/log` | After training: record what you did |
| `/adjust` | Missed, moved, got sick, plans changed |
| `/weekly-review` | End of the week: summary + next week |
| `/page` | Build and publish the page for a workout |
| `/report` | Progress dashboard: running volume vs plan, HRV / resting HR / sleep vs baseline, key sessions, time lost, benchmarks |
| `/gaps` | Where you lose the most time against your goal, and the top 3 training priorities |
| `/race-prep` | Race or simulation plan: target splits, station strategies, race week, race day, kit |
| `/race-result` | Record a race or simulation and recalibrate the plan |
| `/reset` | Delete personal data: `plan`, `log` or `all` |

## Project layout

| Path | Contents |
|---|---|
| `CLAUDE.md` | The coach: rules for planning, readiness, pain, progression, variety |
| `.claude/commands/` | Slash commands |
| `.claude/agents/` | `plan-reviewer`: checks each drafted week against the rules |
| `.claude/settings.json` | Permissions: coach scripts run without prompts; `.env` cannot be read, data-upload commands are blocked |
| `documents/` | Optional material for `/setup` |
| `templates/` | Blank personal files used by `/setup` |
| `athlete/profile.md` | Your profile (created by `/setup`) |
| `plan/` | Macrocycle, current week, archive, workouts to push |
| `log/` | Training log, one file per month |
| `benchmarks.md` | Tests and records (created by `/setup`) |
| `library/` | Workout and exercise libraries |
| `workouts/` | Page template, the day's data and built pages |
| `reports/` | Progress report template and the built report |
| `scripts/` | intervals.icu client, page and report builders, screenshot check |

## Getting updates

Your personal files (`athlete/`, `plan/`, `log/`, `benchmarks.md`, `coach.json`, `reports/progress.*`, your files in `documents/`) do not exist in this template, so pulling updates does not touch them:

```bash
git remote add upstream https://github.com/vladchebotarev/ai-hyrox-coach.git
```

```bash
git pull upstream main --allow-unrelated-histories
```

The libraries in `library/` grow in your copy as the coach adds variants, so they may need a merge.

## Disclaimer

- **Not medical advice.** The coach is a language model following written rules; it can be wrong. Check with a doctor before starting a new training program, especially with an injury or a health condition, and see a doctor or physiotherapist about pain. Listen to your body.
- **Train at your own risk.** You are responsible for how you use the plans and workouts, and for using equipment safely.
- **Not official.** Not affiliated with, endorsed by, or sponsored by HYROX, Anthropic, Garmin or intervals.icu. All trademarks belong to their owners. Race formats and standards change: check the official rules for your event.
- **Your data.** Your profile, log and health data stay in your own repository. Keep it private.

## License

[MIT](LICENSE)
