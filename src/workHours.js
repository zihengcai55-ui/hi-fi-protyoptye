import { DEFAULT_WORK } from "./constants.js";

const DAY = 24 * 60;
const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export function workForApp(work, app) {
  return work.byApp[app] ?? DEFAULT_WORK;
}

export function effectiveWorkForApp(work, app) {
  return work.mode === "global" ? work.global : workForApp(work, app);
}

export function workMinutesLeft(time, { start, end }) {
  const windowLength = (toMinutes(end) - toMinutes(start) + DAY) % DAY;
  const elapsed = (toMinutes(time) - toMinutes(start) + DAY) % DAY;
  return Math.max(0, windowLength - elapsed);
}

export function advanceClock(time, minutes) {
  const next = (toMinutes(time) + minutes) % DAY;
  return [Math.floor(next / 60), next % 60].map((part) => String(part).padStart(2, "0")).join(":");
}

export function currentClock() {
  const now = new Date();
  return [now.getHours(), now.getMinutes()].map((part) => String(part).padStart(2, "0")).join(":");
}
