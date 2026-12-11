// Builds the progress report: reports/progress.json (written by the coach) + intervals.icu data → reports/progress.html
// Usage: npm run report            (fetches watch data if INTERVALS_API_KEY is set)
//        npm run report -- --offline   (only what is in progress.json)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const offline = process.argv.includes('--offline');
const dataPath = join(root, 'reports', 'progress.json');
if (!existsSync(dataPath)) fail('reports/progress.json not found: run /report so the coach writes it');
const R = readJSON(dataPath);
const tpl = readFileSync(join(root, 'reports', 'template.html'), 'utf8');

const errors = [];
for (const f of ['generated', 'title', 'weeks']) if (R[f] == null) errors.push(`progress.json has no "${f}" field`);
if (!Array.isArray(R.weeks) || !R.weeks.length) errors.push('"weeks" must be a non-empty array');
for (const w of R.weeks || []) if (!/^\d{4}-\d{2}-\d{2}$/.test(w.start || '')) errors.push(`week without a valid "start" (Monday, YYYY-MM-DD): ${JSON.stringify(w)}`);
if (errors.length) fail('Errors:\n- ' + errors.join('\n- '));

const weeks = [...R.weeks].sort((a, b) => a.start.localeCompare(b.start));
const first = weeks[0].start;
const daysSince = (iso) => Math.ceil((Date.now() - Date.parse(iso + 'T00:00:00Z')) / 864e5) + 1;

// Watch data via the intervals.icu client (same key handling, no duplicated API code)
let watch = null;
if (!offline) {
  const run = (...args) => JSON.parse(execFileSync(process.execPath, [join(root, 'scripts', 'intervals.js'), ...args], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  try {
    watch = {
      activities: run('activities', String(Math.max(daysSince(first), 7))),
      wellness: run('wellness', String(Math.max(daysSince(first), 56))),
    };
  } catch (e) {
    console.error('intervals.icu not available, using progress.json only: ' + String(e.stderr || e.message).trim().split('\n')[0]);
  }
}

const monday = (iso) => {
  const d = new Date(iso.slice(0, 10) + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
};
if (watch) {
  const km = {};
  for (const a of watch.activities) {
    if (!/run/i.test(a.type || '') || !a.distance) continue;
    const m = monday(a.start_date_local);
    km[m] = (km[m] || 0) + a.distance / 1000;
  }
  for (const w of weeks) if (w.start in km || w.actual_km == null) w.actual_km = Math.round((km[w.start] || 0) * 10) / 10;
}
const wellness = (watch?.wellness || R.wellness || [])
  .map((w) => ({ d: w.id || w.date, hrv: w.hrv ?? null, rhr: w.restingHR ?? w.rhr ?? null, sleep: w.sleepSecs != null ? Math.round(w.sleepSecs / 360) / 10 : (w.sleep ?? null) }))
  .filter((w) => w.d)
  .sort((a, b) => a.d.localeCompare(b.d));

const out = {
  generated: R.generated,
  race: R.race || null,
  tiles: R.tiles || [],
  notes: R.notes || [],
  weeks: weeks.map((w) => ({ start: w.start, n: w.n ?? null, phase: w.phase || '', plan_km: w.plan_km ?? null, actual_km: w.actual_km ?? null, a_planned: w.a_planned ?? null, a_done: w.a_done ?? null })),
  wellness,
  gaps: R.gaps || [],
  benchmarks: R.benchmarks || [],
  source: watch ? 'intervals.icu + coach files' : 'coach files only',
};

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
const search = 'Hyrox training progress report: weekly running volume against the plan, HRV, resting heart rate and sleep trends against the personal baseline, key-session adherence, time lost per race segment and benchmarks. Stat tiles, column and line charts, light and dark. Like a training dashboard or fitness progress report.';
const html = tpl
  .replaceAll('{{TITLE}}', () => esc(R.title))
  .replace('{{SEARCH}}', () => esc(search))
  .replace('{{SUB}}', () => esc(R.sub || ''))
  .replace('/*REPORT*/null', () => js(out));
if (/\{\{[A-Z]+\}\}|\/\*REPORT\*\/null/.test(html)) fail('The template still has unfilled placeholders');

writeFileSync(join(root, 'reports', 'progress.html'), html);
console.log(`Done: reports/progress.html (${(html.length / 1024).toFixed(1)} KB, weeks: ${out.weeks.length}, wellness days: ${wellness.length}, source: ${out.source})`);
console.log(`Title for publishing: ${R.title}`);

function readJSON(p) {
  try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { fail(`Cannot read ${p}: ${e.message}`); }
}
function fail(msg) { console.error(msg); process.exit(1); }
