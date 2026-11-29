import { BackLink } from "./AttentionMap";
import { BLOCKS, DAY_NAMES, MONTHS, fmt, blockStart, dayDate, sessions, minutes, isFuture } from "./patternData";
import "./Pattern.css";

// sel = { week, day, block }   (block is null when a whole day was tapped)
export default function ActivityDetails({ sel, go }) {
  const { week, day, block } = sel;
  const date = dayDate(week, day);
  const wholeDay = block === null;
  const blocks = wholeDay ? Array.from({ length: BLOCKS }, (_, b) => b) : [block];

  const list = blocks
    .filter((b) => !isFuture(week, day, b))
    .flatMap((b) => sessions(week, day, b))
    .sort((a, b) => a.start - b.start);

  const range = wholeDay ? "08:00–00:00" : `${fmt(blockStart(block))}–${fmt(blockStart(block) + 120)}`;

  return (
    <>
      <BackLink label="Weekly activity" onClick={() => go("pattern")} />
      <h1 className="act-title">Activity details</h1>
      <p className="act-date">{DAY_NAMES[day]} {date.getDate()} {MONTHS[date.getMonth()]} · {range}</p>

      <p className="act-total">{minutes(list)} min total</p>
      <p className="act-sub">App activity {wholeDay ? "between 08:00 and midnight" : "in this time block"}</p>

      {list.map((s, i) => (
        <div className="act-card" key={i}>
          <div><b>{s.app}</b><small>{fmt(s.start)}–{fmt(s.end)}</small></div>
          <span className="act-min">{s.end - s.start} min</span>
        </div>
      ))}
      {list.length === 0 && <p className="act-sub">No activity recorded.</p>}

      <p className="src-foot">
        <b>Source: phone screen-time / app usage</b>
        <span>Simulated data for this prototype</span>
      </p>
    </>
  );
}
