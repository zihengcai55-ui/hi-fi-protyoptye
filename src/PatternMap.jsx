import { Fragment, useMemo, useState } from "react";
import Sheet from "./Sheet";
import { BackLink } from "./AttentionMap";
import { BLOCKS, DAY_SHORT, DAY_NAMES, MONTHS, fmt, blockStart, dayDate, sessions, minutes, level, isFuture } from "./patternData";
import "./Settings.css";
import "./Details.css";
import "./Pattern.css";

const LEGEND = [["None", 0], ["Low", 1], ["Medium", 2], ["High", 3]];
const AXIS = ["8am", "10am", "12pm", "2pm", "4pm", "6pm", "8pm", "10pm"]; // when each 2-hour block starts

export default function PatternMap({ week, setWeek, selected, goals, open, go }) {
  const [preview, setPreview] = useState(false);
  const today = new Date().toDateString();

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

  const goalApp = Object.keys(goals)[0] ?? "Instagram";
  const goalMin = goals[goalApp] ?? 30;
  const used = Math.round(goalMin * 0.8); // simulated progress for the preview

  return (
    <>
      <BackLink label="Attention Map" onClick={() => go("details")} />
      <h1 className="pm-title">Your Attention Map</h1>
      <p className="pm-sub">Tap a cell to see app activity</p>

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
              <button className={"daylabel" + (date.toDateString() === today ? " today" : "")}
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
      <p className="axis-note">Each block is 2 hours. Labels show when a block starts.</p>

      <div className="legend">
        {LEGEND.map(([label, lv]) => (
          <span key={label}><i className={"cell lv" + lv} />{label}</span>
        ))}
      </div>

      <button className="pc-row" onClick={() => go("goal")}>
        <div><h4>Your Focus Goal</h4><p>Choose an app and a time goal</p></div>
        <span className="chev">›</span>
      </button>

      <p className="insight">
        {best
          ? `${week === 0 ? "This week" : `Week of ${first.getDate()} ${MONTHS[first.getMonth()]}`}: busiest ${DAY_SHORT[best.day]} ${fmt(blockStart(best.b))}–${fmt(blockStart(best.b) + 120)} (${best.min} min, mostly ${best.app}).`
          : "No activity recorded for this week yet."}
      </p>
      <p className="src">Source: phone app usage · Simulated data</p>

      <button className="row blue" onClick={() => setPreview(true)}>
        <div><h4>Preview Focus Goal</h4><p>Simulated time · {goalApp} · {goalMin} min/day</p></div>
        <span className="chev">›</span>
      </button>

      {preview && (
        <Sheet title="Focus goal preview" onClose={() => setPreview(false)}>
          <div className="notice">
            <b>{goalApp} · {goalMin} min/day</b>
            <p>Simulated: {used} of {goalMin} minutes used today. {goalMin - used} min left.</p>
            <div className="bar"><i style={{ width: "80%" }} /></div>
          </div>
        </Sheet>
      )}
    </>
  );
}