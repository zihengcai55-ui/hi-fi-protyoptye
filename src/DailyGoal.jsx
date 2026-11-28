import { useState } from "react";
import Sheet from "./Sheet";
import { BackLink } from "./AttentionMap";
import { DurationSheet } from "./TimeSheet";
import { APPS } from "./constants";
import "./Settings.css";
import "./Details.css";

const SUGGESTED = 30;

function limitLabel(m) {
  if (m < 60) return `${m} minutes`;
  if (m === 60) return "1 hour";
  if (m % 60 === 0) return `${m / 60} hours`;
  return `${Math.floor(m / 60)} hour ${m % 60} minutes`;
}

// A drop-down that opens as a pop-up list
function ChoiceSheet({ title, options, value, onPick, onClose }) {
  return (
    <Sheet title={title} onClose={onClose}>
      <div className="opts" role="radiogroup" aria-label={title}>
        {options.map((o) => (
          <button key={o.value} role="radio" aria-checked={o.value === value}
                  className={"opt" + (o.value === value ? " on" : "")}
                  onClick={() => { onPick(o.value); onClose(); }}>
            <span className="radio" aria-hidden="true" />
            <span><b>{o.label}</b></span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

function SelectField({ id, value, onClick }) {
  return (
    <button className="select" aria-labelledby={id} aria-haspopup="dialog" onClick={onClick}>
      <span>{value}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  );
}

export default function DailyGoal({ goals, onSave, go, back = "details" }) {
  const [app, setApp] = useState(APPS[0]);
  const [limit, setLimit] = useState(goals[APPS[0]] ?? SUGGESTED);
  const [open, setOpen] = useState(null); // "app" | "limit" | null
  const [saved, setSaved] = useState(false);

  function chooseApp(a) {
    setApp(a);
    setLimit(goals[a] ?? SUGGESTED); // show that app's saved goal, if it has one
    setSaved(false);
  }

  return (
    <>
      <BackLink label="Back" onClick={() => go(back)} />
      <h1 className="goal-title">Set a daily goal</h1>

      <span className="fld-label" id="goal-app">App</span>
      <SelectField id="goal-app" value={app} onClick={() => setOpen("app")} />

      <span className="fld-label" id="goal-limit">Daily limit</span>
      <SelectField id="goal-limit" value={limitLabel(limit)} onClick={() => setOpen("limit")} />
      <p className="hint">{limit === 0 ? "Choose at least 5 minutes." : limit === SUGGESTED ? "Suggested starting point" : `Suggested starting point: ${limitLabel(SUGGESTED)}`}</p>

      <button className="cta-save" disabled={limit === 0} onClick={() => { onSave(app, limit); setSaved(true); }}>Save goal</button>
      {saved && <p className="wd-note" role="status">Goal saved: {app}, {limitLabel(limit)} a day.</p>}

      <button className="link-center" onClick={() => go("schedule")}>Set a focus schedule →</button>

      {open === "app" && (
        <ChoiceSheet title="App" value={app} onClose={() => setOpen(null)} onPick={chooseApp}
                     options={APPS.map((a) => ({ value: a, label: a }))} />
      )}
      {open === "limit" && (
        <DurationSheet title="Daily limit" value={limit} onClose={() => setOpen(null)}
                       onChange={(m) => { setLimit(m); setSaved(false); }} />
      )}
    </>
  );
}