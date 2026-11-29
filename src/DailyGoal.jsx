import { useRef, useState } from "react";
import AppPicker from "./AppPicker";
import { BackLink } from "./AttentionMap";
import { DurationSheet } from "./TimeSheet";
import "./Settings.css";
import "./Details.css";

const SUGGESTED = 30;

function limitLabel(m) {
  if (m < 60) return `${m} minutes`;
  if (m === 60) return "1 hour";
  if (m % 60 === 0) return `${m / 60} hours`;
  return `${Math.floor(m / 60)} hour ${m % 60} minutes`;
}

function SelectField({ id, value, onClick, buttonRef, expanded }) {
  return (
    <button className="select" ref={buttonRef} aria-labelledby={`${id} ${id}-value`}
            aria-haspopup="dialog" aria-expanded={expanded} onClick={onClick}>
      <span id={`${id}-value`}>{value}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  );
}

export default function DailyGoal({ goals, onSave, go, back = "details", initialApp = "Instagram", initialLimit, onSchedule }) {
  const [app, setApp] = useState(initialApp);
  const [limit, setLimit] = useState(initialLimit ?? goals[initialApp] ?? SUGGESTED);
  const [open, setOpen] = useState(null); // "app" | "limit" | null
  const [saved, setSaved] = useState(false);
  const appButton = useRef(null);

  function closeApps() {
    setOpen(null);
    appButton.current?.focus();
  }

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
      <SelectField id="goal-app" value={app} buttonRef={appButton} expanded={open === "app"}
                   onClick={() => setOpen("app")} />

      <span className="fld-label" id="goal-limit">Daily limit</span>
      <SelectField id="goal-limit" value={limitLabel(limit)} onClick={() => setOpen("limit")} />
      <p className="hint">{limit === 0 ? "Choose at least 5 minutes." : limit === SUGGESTED ? "Suggested starting point" : `Suggested starting point: ${limitLabel(SUGGESTED)}`}</p>

      <button className="cta-save" disabled={limit === 0} onClick={() => { onSave(app, limit); setSaved(true); }}>Save goal</button>
      {saved && <p className="wd-note" role="status">Goal saved: {app}, {limitLabel(limit)} a day.</p>}

      <button className="link-center" onClick={() => onSchedule(app, limit)}>Set a focus schedule →</button>

      {open === "app" && (
        <AppPicker selected={[app]} onPick={chooseApp} onClose={closeApps} />
      )}
      {open === "limit" && (
        <DurationSheet title="Daily limit" value={limit} onClose={() => setOpen(null)}
                       onChange={(m) => { setLimit(m); setSaved(false); }} />
      )}
    </>
  );
}
