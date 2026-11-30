import { Fragment, useMemo } from "react";
import BackLink from "./BackLink";
import { BLOCKS, DAY_SHORT, DAY_NAMES, MONTHS, fmt, blockStart, dayDate, sessions, minutes, level, isFuture } from "./patternData";
import "./Settings.css";
import "./Details.css";
import "./Pattern.css";

const LEGEND = [["0 min", 0], ["1–14", 1], ["15–29", 2], ["30+", 3]];
const AXIS = ["8am", "10am", "12pm", "2pm", "4pm", "6pm", "8pm", "10pm"]; // when each 2-hour block starts

export default function PatternMap({ week, setWeek, selected, goals, selectedNight, open, go }) {
  const today = new Date().toDateString();
  const goalEntries = Object.entries(goals);

  // grid[day][block] = { future, list, min }
  const grid = useMemo(
    () => DAY_SHORT.map((_, day) =>
      Array.from({ length: BLOCKS }, (_, b) => {
        const future = isFuture(week, day, b);
        const list = future ? [] : sessions(week, day, b);
        return { future, list, min: minutes(list) };
      })),
    [week]
  );

  // Busiest block of the week, and the app used most in it
  let best = null;
  grid.forEach((row, day) => row.forEach((c, b) => {
    if (c.min > 0 && (!best || c.min > best.min)) {
      const byApp = {};
      c.list.forEach((s) => { byApp[s.app] = (byApp[s.app] || 0) + (s.end - s.start); });
      best = { day, b, min: c.min, app: Object.entries(byApp).sort((x, y) => y[1] - x[1])[0][0] };
    }
  }));

  const first = dayDate(week, 0), last = dayDate(week, 6);
  const range = first.getMonth() === last.getMonth()
    ? `${first.getDate()}–${last.getDate()} ${MONTHS[last.getMonth()]}`
    : `${first.getDate()} ${MONTHS[first.getMonth()]} – ${last.getDate()} ${MONTHS[last.getMonth()]}`;

  return (
    <>
      <BackLink label="Attention Map" onClick={() => go("details")} />
      <h1 className="pm-title">Weekly app activity</h1>
      <p className="pm-sub">Tap a day or time block to see which apps you used</p>

      <div className="weeknav">
        <button aria-label="Previous week" disabled={week <= -3} onClick={() => setWeek(week - 1)}>‹</button>
        <span>{week === 0 ? "This week · " : ""}{range}</span>
        <button aria-label="Next week" disabled={week >= 0} onClick={() => setWeek(week + 1)}>›</button>
      </div>

      <div className="cal" role="grid" aria-label="Phone activity by day and time">
        {DAY_SHORT.map((name, day) => {
          const date = dayDate(week, day);
          const noData = grid[day].every((c) => c.min === 0);
          return (
            <Fragment key={name}>
              <button className={"daylabel" + (date.toDateString() === today ? " today" : "") +
                        (date.getTime() === selectedNight.getTime() ? " night-selected" : "")}
                      disabled={noData}
                      aria-label={`${DAY_NAMES[day]} ${date.getDate()} ${MONTHS[date.getMonth()]}, whole day`}
                      onClick={() => open({ week, day, block: null })}>
                <span className="dl"><span>{name}</span><small>{date.getDate()}</small></span>
              </button>
              {grid[day].map((c, b) => {
                const isSel = selected && selected.week === week && selected.day === day && selected.block === b;
                return (
                  <button key={b}
                          className={"cell lv" + level(c.min) + (c.future ? " future" : "") + (isSel ? " sel" : "")}
                          disabled={c.future || c.min === 0}
                          aria-label={`${DAY_NAMES[day]} ${date.getDate()} ${MONTHS[date.getMonth()]}, ${fmt(blockStart(b))} to ${fmt(blockStart(b) + 120)}, ${c.min} minutes`}
                          onClick={() => open({ week, day, block: b })} />
                );
              })}
            </Fragment>
          );
        })}
      </div>

      <div className="cal axis" aria-hidden="true">
        <span />
        {AXIS.map((t) => <span key={t} className="ax">{t}</span>)}
      </div>
      <p className="axis-note">Each colour shows minutes of app use in a 2-hour block</p>

      <div className="legend" aria-label="Minutes of app use per 2-hour block">
        {LEGEND.map(([label, lv]) => (
          <span key={label}><i className={"cell lv" + lv} />{label}</span>
        ))}
      </div>

      <button className="pc-row" onClick={() => go("goal")}>
        <div>
          <h4>{goalEntries.length ? "Your Daily Goals" : "Set Daily Goals"}</h4>
          <p>{goalEntries.length === 1 ? `${goalEntries[0][0]} · ${goalEntries[0][1]} min/day`
            : goalEntries.length > 1 ? `${goalEntries.length} apps with daily goals`
            : "Choose apps and set daily limits"}</p>
        </div>
        <span className="chev">›</span>
      </button>

      <p className="insight">
        {best
          ? `${week === 0 ? "This week" : `Week of ${first.getDate()} ${MONTHS[first.getMonth()]}`}: busiest ${DAY_SHORT[best.day]} ${fmt(blockStart(best.b))}–${fmt(blockStart(best.b) + 120)} (${best.min} min, mostly ${best.app})`
          : "No activity recorded for this week yet"}
      </p>
      <p className="src">Source: phone app usage · Simulated data</p>
    </>
  );
}
