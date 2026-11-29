import { useRef, useState } from "react";
import AppPicker from "./AppPicker";
import { BackLink } from "./AttentionMap";
import "./Details.css";
import "./Settings.css";

const DEFAULT_HOURS = { start: "22:00", end: "23:30" };

export default function FocusSchedule({ initialApp = "Instagram", schedules, onSave, onRemove, onBack }) {
  const [app, setApp] = useState(initialApp);
  const [hours, setHours] = useState(schedules[initialApp] ?? DEFAULT_HOURS);
  const [chooseApp, setChooseApp] = useState(false);
  const [feedback, setFeedback] = useState("");
  const appButton = useRef(null);
  const valid = hours.start && hours.end && hours.start !== hours.end;

  function pickApp(name) {
    setApp(name);
    setHours(schedules[name] ?? DEFAULT_HOURS);
    setFeedback("");
  }

  function closeApps() {
    setChooseApp(false);
    appButton.current?.focus();
  }

  return (
    <>
      <BackLink label="Back" onClick={onBack} />
      <h1 className="goal-title">Set a focus schedule</h1>
      <p className="hint">Get a reminder when you open this app during your focus hours.</p>

      <form onSubmit={(event) => {
        event.preventDefault();
        if (valid) {
          onSave(app, hours);
          setFeedback(`Schedule saved: ${app} · ${hours.start}–${hours.end}`);
        }
      }}>
        <span className="fld-label" id="schedule-app">App</span>
        <button type="button" className="select" ref={appButton} aria-haspopup="dialog"
                aria-expanded={chooseApp} aria-labelledby="schedule-app schedule-app-value"
                onClick={() => setChooseApp(true)}>
          <span id="schedule-app-value">{app}</span><span aria-hidden="true">⌄</span>
        </button>

        <div className="hours schedule-hours">
          {Object.entries({ start: "Start time", end: "End time" }).map(([field, label]) => (
            <label className="time-card" key={field}>
              <span>{label}</span>
              <input type="time" value={hours[field]} required
                     onInput={(event) => {
                       const value = event.currentTarget.value;
                       setHours((previous) => ({ ...previous, [field]: value }));
                       setFeedback("");
                     }} />
            </label>
          ))}
        </div>
        {!valid && <p className="warn">Choose different start and end times.</p>}
        {valid && hours.end < hours.start && <p className="hint">Ends the next day.</p>}

        <button className="cta-save" disabled={!valid}>Save schedule</button>
        {feedback && <p className="wd-note" role="status">{feedback}</p>}
      </form>

      {schedules[app] && (
        <button className="link-center" onClick={() => {
          onRemove(app);
          setFeedback(`Schedule removed for ${app}.`);
        }}>Remove schedule</button>
      )}

      {chooseApp && <AppPicker selected={[app]} onPick={pickApp} onClose={closeApps} />}
    </>
  );
}
