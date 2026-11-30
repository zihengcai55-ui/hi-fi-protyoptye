import { useState } from "react";
import AppIcon from "./AppIcon";
import AppPicker from "./AppPicker";
import BackLink from "./BackLink";
import { DurationSheet } from "./TimeSheet";
import "./Settings.css";
import "./Details.css";

const SUGGESTED = 30;

function limitLabel(minutes) {
  if (minutes < 60) return `${minutes} minutes`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  const hoursLabel = `${hours} ${hours === 1 ? "hour" : "hours"}`;
  return remaining ? `${hoursLabel} ${remaining} minutes` : hoursLabel;
}

function Chevron() {
  return (
    <svg className="goal-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function DailyGoal({ goals, onSave, onRemove, go, back = "details", backLabel = "Attention Map", initialDraft, initialExpandedApp, onSchedule }) {
  const [draft, setDraft] = useState(() => {
    if (initialDraft) return initialDraft;
    return { apps: Object.keys(goals), limits: goals };
  });
  const [open, setOpen] = useState(null);
  const [expandedApp, setExpandedApp] = useState(initialExpandedApp);
  const [feedback, setFeedback] = useState("");
  const { apps, limits } = draft;
  const limitFor = (app) => limits[app] ?? SUGGESTED;
  const valid = apps.length > 0 && apps.every((app) => limitFor(app) >= 5);

  function toggleApp(app) {
    if (app === expandedApp) setExpandedApp(null);
    setDraft((current) => ({
      ...current,
      apps: current.apps.includes(app)
        ? current.apps.filter((name) => name !== app)
        : [...current.apps, app],
    }));
    setFeedback("");
  }

  function changeLimit(app, minutes) {
    setDraft((current) => ({ ...current, limits: { ...current.limits, [app]: minutes } }));
    setFeedback("");
  }

  function save() {
    onSave(Object.fromEntries(apps.map((app) => [app, limitFor(app)])));
    setFeedback(apps.length === 1 ? `Goal saved for ${apps[0]}` : `Goals saved for ${apps.length} apps`);
  }

  function remove(app) {
    onRemove(app);
    setDraft((current) => ({
      apps: current.apps.filter((name) => name !== app),
      limits: Object.fromEntries(Object.entries(current.limits).filter(([name]) => name !== app)),
    }));
    setExpandedApp(null);
    setFeedback(`Goal removed for ${app}`);
  }

  return (
    <>
      <BackLink label={backLabel} onClick={() => go(back)} />
      <h1 className="goal-title">Set daily goals</h1>
      <p className="hint">Choose apps and set a daily limit for each</p>

      <button className="select goal-picker" aria-haspopup="dialog" aria-expanded={open === "apps"}
              onClick={() => setOpen("apps")}>
        <strong>Choose apps</strong>
        <span className="goal-summary">{apps.length} selected</span>
        <Chevron />
      </button>

      {apps.length > 0 && (
        <ul className="goal-app-list" aria-label="Daily goals by app">
          {apps.map((app) => {
            const expanded = expandedApp === app;
            const minutes = limitFor(app);
            const actionsId = `goal-actions-${app}`;
            return (
              <li key={app}>
                <button className="goal-app-row" aria-expanded={expanded} aria-controls={actionsId}
                        onClick={() => setExpandedApp(expanded ? null : app)}>
                  <AppIcon app={app} />
                  <strong>{app}</strong>
                  <span className="goal-summary">{minutes >= 5 ? `${minutes} min/day` : "Set limit"}</span>
                  <Chevron />
                </button>
                <div id={actionsId} className="goal-actions" hidden={!expanded}>
                  <button aria-label={`Edit daily limit for ${app}, ${limitLabel(minutes)}`}
                          aria-haspopup="dialog" onClick={() => setOpen(app)}>Edit daily limit</button>
                  <button aria-label={`Set a focus schedule for ${app}`}
                          onClick={() => onSchedule(app, draft)}>Set focus schedule →</button>
                  {goals[app] !== undefined && (
                    <button aria-label={`Remove goal for ${app}`} onClick={() => remove(app)}>Remove goal</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <button className="cta-save goal-save" disabled={!valid} onClick={save}>
        {apps.length === 1 ? "Save goal" : "Save goals"}
      </button>
      {feedback && <p className="wd-note" role="status">{feedback}</p>}

      {open === "apps" && (
        <AppPicker multiple selected={apps} introText="Choose apps to edit, or use Remove goal on a saved app’s row to delete its goal"
                   onPick={toggleApp} onClose={() => setOpen(null)} />
      )}
      {open && open !== "apps" && (
        <DurationSheet title={`Daily limit for ${open}`} value={limitFor(open)} onClose={() => setOpen(null)}
                       onChange={(minutes) => changeLimit(open, minutes)} />
      )}
    </>
  );
}
