# Workout pages

Every workout the coach gives becomes a phone-friendly page: a stopwatch board with round laps, a rest timer, exercise cards with an animated movement diagram and technique cues, and a "Result" block that is copied into the log.

## How it works

```
workouts/YYYY-MM-DD.json   ← the day's data (what to do)
library/exercises.json     ← exercise library (how to do it: diagram, cues)
workouts/template.html     ← page template (layout, timer, animation)
        │  npm run page -- YYYY-MM-DD
        ▼
workouts/YYYY-MM-DD.html   ← finished page → published to an artifact
```

- Edit the template only to change how the page looks or behaves. Then rebuild the latest page and check it.
- Pages are always published to the same artifact; only its title changes, so the link on the phone stays the same. Its slug and URL live in `coach.json` (created by `/page` on the first run). Publishing needs Claude's artifacts tools; without them, open the HTML file directly.
- Progress on the page (stopwatch, checkboxes, result) is stored in the browser under the key `hx-<date>`, so each day has its own.

## The day's data: `workouts/YYYY-MM-DD.json`

```json
{
  "date": "2026-12-11",
  "title": "Workout, 11 December",
  "sub": "Friday, 11 December. Week 18, Base phase",
  "h1": "Full Body Conditioning + upper body",
  "lead": "One or two sentences: format, RPE, duration",
  "rounds": 4,
  "lap": "Round done",
  "log": "Fri 11.12 · Full Body Conditioning",
  "result": { "rpe": "Circuit RPE", "sets": [{ "label": "Pull-ups", "n": 3 }] },
  "sections": [
    { "h": "Warm-up", "m": "10 min", "list": ["5 min easy rowing", "10 air squats"] },
    { "h": "Main set", "m": "4 rounds for time, RPE 6", "ex": [
      { "k": "row", "dose": "150 m" },
      { "k": "goblet", "name": "Goblet squat", "dose": "20 reps, 16 kg kettlebell" }
    ]}
  ]
}
```

- `rounds`: how many rounds the board tracks. `0` means free splits (intervals, running), with no round bar.
- `lap`: the lap button label ("Round done", "Split", "Rep done").
- `log`: the first line of the text the athlete copies and sends for `/log`.
- `result.sets`: fields for numbers per set (pull-ups, wall ball reps, weight). Optional.
- A section has either `list` (simple items with checkboxes: warm-up, cool-down, stretching) or `ex` (exercise cards with a diagram).
- In `ex`: `k` is the library key, `name` (optional) overrides the library name, `dose` sets the dose: reps, weight, distance, rest.

## Library: `library/exercises.json`

```json
"goblet": {
  "name": "Goblet squat",
  "prop": "goblet",
  "A": [[x,y], ... 10 points],
  "B": [[x,y], ... 10 points],
  "cues": ["3 short technique cues"],
  "err": "the main mistake, lowercase",
  "q": "YouTube video search query"
}
```

### Movement diagram
Canvas 200 × 160, side view, the figure faces right, floor at y = 151. Poses A (start) and B (end position) are 10 points in this order:

| # | Point | # | Point |
|---|---|---|---|
| 0 | neck / shoulder | 5 | foot (near leg) |
| 1 | hip | 6 | elbow (far arm) |
| 2 | knee (far leg) | 7 | hand (far arm) |
| 3 | foot (far leg) | 8 | elbow (near arm) |
| 4 | knee (near leg) | 9 | hand (near arm) |

- Keep segment lengths constant: torso (hip → neck) ≈ 44, thigh ≈ 30, shin ≈ 30, upper arm ≈ 20, forearm ≈ 18–20.
- The head is drawn automatically: the hip → neck line extended by 15. Shift it on x with the `hx` field (e.g. in pull-ups the head is in front of the arms).
- Far limbs are drawn paler. If both arms or both legs move the same way, duplicate the points.
- The animation eases A → B → A with pauses at the ends. With reduced motion, both poses are shown, A paler.

### Equipment (`prop`)
| prop | What is drawn |
|---|---|
| `floor` | floor only |
| `goblet` | floor + kettlebell at the chest (at hand 9) |
| `carry` | floor + kettlebells in both hands |
| `kbrow` | floor + bench on the right + kettlebell in the near hand |
| `row` | rowing machine: rail, seat under the hip, flywheel, handle in the hands |
| `bar` | pull-up bar at y = 14 |
| `bench` | bench with a backrest + dumbbell in the hand |
| `cable` | cable station on the right, cable to the hand |
| `none` | nothing |

New equipment (sled, wall ball, sandbag, SkiErg) is added to the `props()` function in `workouts/template.html` and to the `PROPS` list in `scripts/page.js`.

## Checking
`npm run shot -- YYYY-MM-DD [folder]` takes screenshots of the cards (both poses overlaid) and prints console errors. Use it when new exercises were added or the template changed: look at the images of the new diagrams.
