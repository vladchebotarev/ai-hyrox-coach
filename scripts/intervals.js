#!/usr/bin/env node
// Minimal intervals.icu client (no dependencies, Node 20.12+).
// Reads INTERVALS_API_KEY / INTERVALS_ATHLETE_ID from the environment;
// locally they can live in .env (optional; in cloud sessions use env vars).
// Usage:
//   node scripts/intervals.js activities [days=7]
//   node scripts/intervals.js wellness [days=14]
//   node scripts/intervals.js events [daysAhead=7]
//   node scripts/intervals.js push <file.json>
//   node scripts/intervals.js summary [days=90]   (compact history for /setup)
//
// push file: a single event or an array of events, e.g.
// { "category": "WORKOUT", "type": "Run", "start_date_local": "2026-11-28T00:00:00",
//   "name": "Threshold 5x1km", "description": "- 15m Z2\n5x\n- 1km Z4\n- 90s Z1\n- 10m Z1" }

import { readFile } from "node:fs/promises";

try {
  process.loadEnvFile?.(".env");
} catch {
  // no .env file: rely on environment variables
}

const BASE = "https://intervals.icu/api/v1";
const { INTERVALS_API_KEY, INTERVALS_ATHLETE_ID = "0" } = process.env;

if (!INTERVALS_API_KEY) {
  console.error("INTERVALS_API_KEY is not set. Locally: copy .env.example to .env. In Claude Code cloud: add it to the environment variables.");
  process.exit(1);
}

const auth = "Basic " + Buffer.from(`API_KEY:${INTERVALS_API_KEY}`).toString("base64");
const athlete = `${BASE}/athlete/${INTERVALS_ATHLETE_ID}`;

const day = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

async function api(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { Authorization: auth, "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}: ${await res.text()}`);
  }
  return res.status === 204 ? null : res.json();
}

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] != null).map((k) => [k, obj[k]]));

const commands = {
  async activities(days = 7) {
    const list = await api(`${athlete}/activities?oldest=${day(-days)}&newest=${day(0)}`);
    return list.map((a) =>
      pick(a, [
        "id", "start_date_local", "type", "name", "moving_time", "distance",
        "average_heartrate", "max_heartrate", "icu_training_load", "icu_rpe", "description",
      ])
    );
  },

  async wellness(days = 14) {
    const list = await api(`${athlete}/wellness?oldest=${day(-days)}&newest=${day(0)}`);
    return list.map((w) =>
      pick(w, ["id", "hrv", "hrvSDNN", "restingHR", "sleepSecs", "sleepScore", "readiness", "weight", "ctl", "atl"])
    );
  },

  async events(daysAhead = 7) {
    const list = await api(`${athlete}/events?oldest=${day(0)}&newest=${day(Number(daysAhead))}`);
    return list.map((e) => pick(e, ["id", "start_date_local", "category", "type", "name", "description"]));
  },

  // Compact history: weekly running volume, longest and fastest runs, wellness baseline.
  async summary(days = 90) {
    const [acts, well] = await Promise.all([
      api(`${athlete}/activities?oldest=${day(-days)}&newest=${day(0)}`),
      api(`${athlete}/wellness?oldest=${day(-28)}&newest=${day(0)}`),
    ]);
    const runs = acts.filter((a) => /run/i.test(a.type || "") && a.distance > 0 && a.moving_time > 0);
    const pace = (a) => a.moving_time / (a.distance / 1000);
    const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
    const km = (m) => Math.round(m / 100) / 10;
    const run = (a) => ({ date: a.start_date_local?.slice(0, 10), km: km(a.distance), pace: mmss(pace(a)) + "/km", hr: a.average_heartrate });
    const monday = (iso) => {
      const d = new Date(iso.slice(0, 10) + "T00:00:00Z");
      d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
      return d.toISOString().slice(0, 10);
    };
    const weeks = {};
    for (const a of runs) {
      const w = (weeks[monday(a.start_date_local)] ??= { runs: 0, km: 0 });
      w.runs++;
      w.km = Math.round((w.km + a.distance / 1000) * 10) / 10;
    }
    const fastest = (minKm) => {
      const r = runs.filter((a) => a.distance >= minKm * 1000).sort((x, y) => pace(x) - pace(y))[0];
      return r ? run(r) : null;
    };
    const avg = (key, f = (v) => v) => {
      const v = well.map((w) => w[key]).filter((x) => x != null);
      return v.length ? Math.round(f(v.reduce((s, x) => s + x, 0) / v.length) * 10) / 10 : null;
    };
    const types = {};
    for (const a of acts) types[a.type] = (types[a.type] || 0) + 1;
    return {
      period_days: Number(days),
      activities_by_type: types,
      running: {
        runs: runs.length,
        weekly_km: weeks,
        longest: runs.length ? run(runs.reduce((x, y) => (y.distance > x.distance ? y : x))) : null,
        fastest_avg_pace: { "1km+": fastest(1), "5km+": fastest(5), "10km+": fastest(10) },
        note: "Fastest = best average pace of a whole run, not a best effort within a run.",
      },
      wellness_28d_avg: { hrv: avg("hrv"), restingHR: avg("restingHR"), sleep_h: avg("sleepSecs", (s) => s / 3600) },
    };
  },

  async push(file) {
    if (!file) throw new Error("Usage: push <file.json>");
    const data = JSON.parse(await readFile(file, "utf8"));
    const events = Array.isArray(data) ? data : [data];
    const created = [];
    for (const ev of events) {
      created.push(await api(`${athlete}/events`, { method: "POST", body: JSON.stringify(ev) }));
    }
    return created.map((e) => pick(e, ["id", "start_date_local", "name"]));
  },
};

const [cmd, arg] = process.argv.slice(2);
if (!commands[cmd]) {
  console.error(`Unknown command "${cmd ?? ""}". Use: ${Object.keys(commands).join(", ")}`);
  process.exit(1);
}

try {
  const result = await commands[cmd](arg);
  console.log(JSON.stringify(result, null, 2));
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
