// Builds a workout page: workouts/<date>.json + library/exercises.json + workouts/template.html → workouts/<date>.html
// Usage: npm run page -- 2026-12-11
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const date = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) fail('Give a date: npm run page -- YYYY-MM-DD');

const dayPath = join(root, 'workouts', `${date}.json`);
if (!existsSync(dayPath)) fail(`File not found: ${dayPath}`);
const day = readJSON(dayPath);
const lib = readJSON(join(root, 'library', 'exercises.json'));
const tpl = readFileSync(join(root, 'workouts', 'template.html'), 'utf8');

const PROPS = ['floor', 'goblet', 'carry', 'kbrow', 'row', 'bar', 'bench', 'cable', 'none'];
const errors = [];
for (const f of ['date', 'title', 'sub', 'h1', 'lead', 'log', 'sections']) if (!day[f]) errors.push(`the day has no "${f}" field`);
if (day.date && day.date !== date) errors.push(`date in the JSON (${day.date}) does not match ${date}`);

// Exercises the page needs
const used = new Set();
const sections = (day.sections || []).map((s, i) => {
  if (s.list) return { h: s.h, m: s.m || '', l: s.list };
  if (!Array.isArray(s.ex)) { errors.push(`section ${i + 1} has neither list nor ex`); return { h: s.h, m: s.m || '', l: [] }; }
  return {
    h: s.h, m: s.m || '',
    x: s.ex.map(e => {
      const L = lib[e.k];
      if (!L) { errors.push(`exercise "${e.k}" is not in library/exercises.json`); return [e.k, e.name || e.k, e.dose || '']; }
      used.add(e.k);
      return [e.k, e.name || L.name, e.dose || ''];
    }),
  };
});

const EX = {};
for (const k of used) {
  const L = lib[k];
  const pose = p => Array.isArray(p) && p.length === 10 && p.every(q => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite));
  if (!pose(L.A) || !pose(L.B)) errors.push(`${k}: poses A and B must be 10 points [x,y]`);
  if (!PROPS.includes(L.prop)) errors.push(`${k}: unknown prop "${L.prop}" (${PROPS.join(', ')})`);
  if (!Array.isArray(L.cues) || !L.cues.length) errors.push(`${k}: no cues`);
  EX[k] = { p: L.prop, ...(L.hx ? { hx: L.hx } : {}), A: L.A, B: L.B, c: L.cues || [], e: L.err || '', q: L.q || (L.name + ' technique') };
}
if (errors.length) fail('Errors:\n- ' + errors.join('\n- '));

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// JSON inside <script>: escape "<" so text cannot close the tag
const js = v => JSON.stringify(v).replace(/</g, '\\u003c');
const search = 'Interactive gym workout card: a stopwatch with round laps, a rest timer and animated technique diagrams for every exercise. Warm-up and cool-down checklists, exercise cards with cues, and a result block for the training log. Dark timer band, light cards with orange equipment. Like a workout card or a workout tracker.';

const dayOut = { date, rounds: day.rounds || 0, log: day.log, result: day.result || {}, sections };
const html = tpl
  .replace('{{TITLE}}', () => esc(day.title))
  .replace('{{SEARCH}}', () => esc(search))
  .replace('{{SUB}}', () => esc(day.sub))
  .replace('{{H1}}', () => esc(day.h1))
  .replace('{{LEAD}}', () => esc(day.lead))
  .replace('{{LAP}}', () => esc(day.lap || (day.rounds ? 'Round done' : 'Split')))
  .replace('{{RPE}}', () => esc(day.result?.rpe || 'RPE'))
  .replace('/*DAY*/null', () => js(dayOut))
  .replace('/*EX*/null', () => js(EX));
if (/\{\{[A-Z]+\}\}|\/\*(DAY|EX)\*\/null/.test(html)) fail('The template still has unfilled placeholders');

const outPath = join(root, 'workouts', `${date}.html`);
writeFileSync(outPath, html);
console.log(`Done: workouts/${date}.html (${(html.length / 1024).toFixed(1)} KB, exercises: ${used.size})`);
console.log(`Title for publishing: ${day.title}`);

function readJSON(p) {
  try { return JSON.parse(readFileSync(p, 'utf8')); }
  catch (e) { fail(`Cannot read ${p}: ${e.message}`); }
}
function fail(msg) { console.error(msg); process.exit(1); }
