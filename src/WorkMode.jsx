import { useState } from "react";
import Header from "./Header";
import Sheet from "./Sheet";
import TimeSheet from "./TimeSheet";
import { APPS, INTERVALS } from "./constants";
import "./Settings.css";

// ---- Work-hours maths ("09:00" -> minutes since midnight) ----
const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
function inside(t, start, end) {
  const x = toMin(t), a = toMin(start), b = toMin(end);
  if (a === b) return false;                       // no hours set
  return a < b ? x >= a && x < b : x >= a || x < b; // second case = overnight hours
}
// Pick an example time that is inside (or outside) the work hours for the preview
const SAMPLES = ["10:15", "23:15", "03:30", "15:45", "07:00", "12:00", "19:30"];
const sample = (start, end, want) => SAMPLES.find((t) => inside(t, start, end) === want) ?? null;

export default function WorkMode({ settings, setWork, go }) {
  const [app, setApp] = useState(settings.apps[0] ?? APPS[0]);
  const [picking, setPicking] = useState(null); // "start" | "end" | null
  const [preview, setPreview] = useState(null); // { kind, time } | null

  const w = settings.work[app];
  const idx = INTERVALS.indexOf(w.every);
  const during = sample(w.start, w.end, true);
  const outside = sample(w.start, w.end, false);

  return (
    <>
      <Header onBack={() => go("purpose")} />
      <h1>Work Mode</h1>
      <p className="wd-intro">Set reminders for your working hours.</p>

      <h3 className="sec-label">App</h3>
      <div className="chips">
        {APPS.map((a) => (
          <button key={a} aria-pressed={a === app} className={"chip" + (a === app ? " on" : "")}
                  onClick={() => setApp(a)}>{a}</button>
        ))}
      </div>

      <h3 className="sec-label">Work hours</h3>
      <div className="hours">
        <button className="time-card" onClick={() => setPicking("start")}>
          <small>Start</small><b>{w.start}</b>
        </button>
        <button className="time-card" onClick={() => setPicking("end")}>
          <small>End</small><b>{w.end}</b>
        </button>
      </div>
      {w.start === w.end && <p className="warn" role="status">Start and end are the same, so no work hours are set.</p>}

      <h3 className="sec-label">Remind me every</h3>
      <div className="stepper">
        <button aria-label="Shorter interval" disabled={idx === 0}
                onClick={() => setWork(app, { every: INTERVALS[idx - 1] })}>−</button>
        <div className="step-val" aria-live="polite">{w.every} min</div>
        <button aria-label="Longer interval" disabled={idx === INTERVALS.length - 1}
                onClick={() => setWork(app, { every: INTERVALS[idx + 1] })}>+</button>
      </div>

      <button className="pc-row" disabled={!during} onClick={() => setPreview({ kind: "during", time: during })}>
        <div>
          <h4>Preview during work hours</h4>
          <p>{during ? `${app} · ${during} · ${w.every}-minute reminder` : "Set work hours to see this"}</p>
        </div>
        <span className="chev">›</span>
      </button>
      <button className="pc-row" disabled={!outside} onClick={() => setPreview({ kind: "outside", time: outside })}>
        <div>
          <h4>Preview outside work hours</h4>
          <p>{outside ? `${app} · ${outside} · No work reminder` : "Your work hours cover the whole day"}</p>
        </div>
        <span className="chev">›</span>
      </button>

      {picking && (
        <TimeSheet title={picking === "start" ? "Work starts at" : "Work ends at"}
                   value={w[picking]} onChange={(t) => setWork(app, { [picking]: t })}
                   onClose={() => setPicking(null)} />
      )}

      {preview && (
        <Sheet title="Preview" onClose={() => setPreview(null)}>
          <div className="notice">
            {preview.kind === "during" ? (
              <>
                <b>Still on {app}?</b>
                <p>It’s {preview.time}, inside your work hours. You get this reminder every {w.every} minutes.</p>
              </>
            ) : (
              <>
                <b>No work reminder</b>
                <p>It’s {preview.time}, outside your work hours, so {app} opens as usual.</p>
              </>
            )}
          </div>
        </Sheet>
      )}
    </>
  );
}
