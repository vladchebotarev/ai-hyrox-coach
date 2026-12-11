// Page check: screenshots of the exercise cards (poses A and B overlaid) + console errors.
// Usage: npm run shot -- 2026-12-11 [folder]   (needs Playwright with Chromium)
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [date, dir = join(tmpdir(), 'hyrox-shots')] = process.argv.slice(2);
if (!date) { console.error('Give a date: npm run shot -- YYYY-MM-DD [folder]'); process.exit(1); }
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Playwright not found, skipping the check'); process.exit(0); }
mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1100, height: 900 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.emulateMedia({ reducedMotion: 'reduce' });
await p.goto(pathToFileURL(join(root, 'workouts', `${date}.html`)).href);
await p.waitForTimeout(800);
await p.screenshot({ path: join(dir, 'top.png') });
const cards = p.locator('.card');
const n = await cards.count();
for (let i = 0; i < n; i++) await cards.nth(i).locator('.fg').screenshot({ path: join(dir, `ex-${i + 1}.png`) });
await b.close();
console.log(`Screenshots: ${dir} (top.png, ex-1..${n}.png)`);
console.log(errs.length ? 'Errors:\n' + errs.join('\n') : 'No console errors');
