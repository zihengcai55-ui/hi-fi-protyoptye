import { useState } from "react";
import Header from "./Header";
import MinutesField from "./MinutesField";
import TimeSheet from "./TimeSheet";
import "./Settings.css";

export default function WorkMode({ settings, setWork, go }) {
  const [picking, setPicking] = useState(null);

  const { apps, work } = settings;

  return (
    <>
      <Header onBack={() => go("purpose")} />
      <h1>Work Mode</h1>
      <p className="wd-intro">Use one schedule for the apps selected in Purpose Check.</p>

      <label className="work-toggle">
        <span>Enable Work Mode</span>
        <input type="checkbox" role="switch" checked={work.enabled}
               onChange={(event) => setWork({ enabled: event.target.checked })} />
      </label>
      <p className="sec-help">{apps.length
        ? `Applies to ${apps.slice(0, 3).join(", ")}${apps.length > 3 ? ` +${apps.length - 3} more` : ""}.`
        : "Choose apps in Purpose Check to use this schedule."}</p>

      <h3 className="sec-label">Work hours</h3>
      <div className="hours">
        <button className="time-card" onClick={() => setPicking("start")}>
          <small>Start</small><b>{work.start}</b>
        </button>
        <button className="time-card" onClick={() => setPicking("end")}>
          <small>End</small><b>{work.end}</b>
        </button>
      </div>
      {work.start === work.end && <p className="warn" role="status">Choose different start and end times.</p>}

      <MinutesField label="Remind me every (minutes)" minutes={work.every} max={1439}
                    onSave={(every) => setWork({ every })} />

      {picking && (
        <TimeSheet title={picking === "start" ? "Work starts at" : "Work ends at"}
                   value={work[picking]} onChange={(time) => setWork({ [picking]: time })}
                   onClose={() => setPicking(null)} />
      )}
    </>
  );
}
