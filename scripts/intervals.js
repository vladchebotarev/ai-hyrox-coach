#!/usr/bin/env node
// Minimal intervals.icu client (no dependencies, Node 20.12+).
// Reads INTERVALS_API_KEY / INTERVALS_ATHLETE_ID from the environment;
// locally they can live in .env (optional; in cloud sessions use env vars).
// Usage:
//   node scripts/intervals.js activities [days=7]
//   node scripts/intervals.js wellness [days=14]
//   node scripts/intervals.js events [daysAhead=7]
//   node scripts/intervals.js push <file.json>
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
