import { useRef, useState } from "react";
import AppPicker from "./AppPicker";
import Header from "./Header";
import MinutesField from "./MinutesField";
import TimeSheet from "./TimeSheet";
import { DEMO_INSTALLED_APPS } from "./constants";
import { workForApp } from "./workHours";
import "./Settings.css";

function ScheduleFields({ schedule, onChange }) {
  const [picking, setPicking] = useState(null);

  return (
    <>
      <h3 className="sec-label">Work hours</h3>
      <div className="hours">
        <button className="time-card" onClick={() => setPicking("start")}>
          <small>Start</small><b>{schedule.start}</b>
        </button>
        <button className="time-card" onClick={() => setPicking("end")}>
          <small>End</small><b>{schedule.end}</b>
        </button>
      </div>
      {schedule.start === schedule.end && <p className="warn" role="status">Choose different start and end times</p>}

      <MinutesField label="Remind me every (minutes)" minutes={schedule.every} max={1439}
                    onSave={(every) => onChange({ every })} />

      {picking && (
        <TimeSheet title={picking === "start" ? "Work starts at" : "Work ends at"}
                   value={schedule[picking]} onChange={(time) => onChange({ [picking]: time })}
                   onClose={() => setPicking(null)} />
      )}
    </>
  );
}

export default function WorkMode({ work, purposeApps, purposeOn, updateWork, updateSchedule, go }) {
  const [editingApp, setEditingApp] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const chooseApps = useRef(null);
  const isGlobal = work.mode === "global";
  const selectedApps = DEMO_INSTALLED_APPS.filter((app) => workForApp(work, app).enabled);

  function closeAppPicker() {
    setPickerOpen(false);
    chooseApps.current?.focus();
  }

  function toggleApp(app) {
    const enabled = !workForApp(work, app).enabled;
    updateSchedule(app, { enabled });
    if (!enabled && app === editingApp) setEditingApp(null);
  }

  return (
    <>
      <Header backLabel="Purpose Check" onBack={() => go("purpose")} />
      <h1>Work Mode</h1>

      <label className="work-toggle">
        <span>Enable Work Mode</span>
        <input type="checkbox" role="switch" checked={work.enabled}
               onChange={(event) => updateWork({ enabled: event.target.checked })} />
        <span className="work-switch" aria-hidden="true" />
      </label>
      {!purposeOn && (
        <p className="sec-help" role="status">Work reminders are paused while Purpose Check is off</p>
      )}

      <fieldset className="work-scope">
        <legend>Schedule</legend>
        <div className="seg">
          <label>
            <input type="radio" name="work-scope" checked={isGlobal}
                   onChange={() => updateWork({ mode: "global" })} />
            <span>Global</span>
          </label>
          <label>
            <input type="radio" name="work-scope" checked={!isGlobal}
                   onChange={() => updateWork({ mode: "perApp" })} />
            <span>Per app</span>
          </label>
        </div>
      </fieldset>

      {isGlobal ? (
        <>
          <p className="sec-help">One schedule for the apps selected in Purpose Check</p>
          <button className="pc-row pc-apps" onClick={() => go("purpose")}>
            <span>
              <strong>Purpose Check apps</strong>
              <span className="pc-app-summary">{purposeApps.join(", ") || "No apps selected"}</span>
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </button>
          <ScheduleFields schedule={work.global} onChange={(patch) => updateSchedule(null, patch)} />
        </>
      ) : (
        <>
          <p className="sec-help">Select multiple apps, then set a schedule for each</p>
          <button className="pc-row pc-apps" ref={chooseApps} aria-haspopup="dialog"
                  aria-expanded={pickerOpen} onClick={() => setPickerOpen(true)}>
            <span>
              <strong>Choose apps</strong>
              <span className="pc-app-summary">{selectedApps.length} selected</span>
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </button>

          {selectedApps.map((app) => {
            const schedule = workForApp(work, app);
            const expanded = editingApp === app;
            return (
              <section key={app}>
                <button className="pc-row pc-apps work-app-schedule" aria-expanded={expanded}
                        onClick={() => setEditingApp(expanded ? null : app)}>
                  <span>
                    <strong>{app}</strong>
                    <span className="pc-app-summary">{schedule.start}–{schedule.end} · Every {schedule.every} min</span>
                  </span>
                  <span className="chev" aria-hidden="true">{expanded ? "⌃" : "⌄"}</span>
                </button>
                {expanded && <ScheduleFields schedule={schedule} onChange={(patch) => updateSchedule(app, patch)} />}
              </section>
            );
          })}

          {pickerOpen && <AppPicker multiple selected={selectedApps} onPick={toggleApp} onClose={closeAppPicker} />}
        </>
      )}
    </>
  );
}
