// Simulated weekly app-usage data for the prototype.
// The grid has 8 blocks per day, each 2 hours long, from 08:00 to 24:00.
export const BLOCKS = 8;
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SIM_APPS = ["Instagram", "YouTube", "TikTok", "Snapchat"];

const pad = (n) => String(n).padStart(2, "0");
// minutes since midnight -> "20:03" (24:00 shows as 00:00)
export const fmt = (min) => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;
export const blockStart = (b) => 8 * 60 + b * 120;

// Small seeded random generator: same date + block always gives the same numbers
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// week 0 = this week, -1 = last week, and so on. day 0 = Monday.
export function dayDate(week, day) {
  const d = new Date();
  const dow = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow + week * 7 + day);
}

export function isFuture(week, day, block) {
  const d = dayDate(week, day);
  d.setMinutes(blockStart(block));
  return d.getTime() > Date.now();
}

const CHANCE = [0.3, 0.35, 0.4, 0.4, 0.45, 0.6, 0.85, 0.8]; // evenings are busier

// The app sessions inside one 2-hour block: [{ app, start, end }] in minutes since midnight
export function sessions(week, day, block) {
  const d = dayDate(week, day);
  const r = mulberry32((d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()) * 10 + block);
  if (r() > CHANCE[block] + (day >= 5 ? 0.08 : 0)) return [];

  const evening = block >= 5;
  const count = 1 + Math.floor(r() * (evening ? 3 : 2));
  const end0 = blockStart(block) + 120;
  let cursor = blockStart(block) + Math.floor(r() * 25);
  const out = [];
  for (let i = 0; i < count; i++) {
    const dur = 4 + Math.floor(r() * (evening ? 30 : 18));
    if (cursor + dur > end0) break;
    out.push({ app: SIM_APPS[Math.floor(r() * SIM_APPS.length)], start: cursor, end: cursor + dur });
    cursor += dur + 6 + Math.floor(r() * 25);
  }
  return out;
}

export const minutes = (list) => list.reduce((t, s) => t + (s.end - s.start), 0);
// 0 none, 1 low, 2 medium, 3 high
export const level = (m) => (m === 0 ? 0 : m < 15 ? 1 : m < 30 ? 2 : 3);
