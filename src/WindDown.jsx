import { useState } from "react";
import Header from "./Header";
import TimeSheet from "./TimeSheet";
import "./WindDown.css";

export default function WindDown({ reminder, onSave, onBack }) {
  const [time, setTime] = useState(reminder); // "23:20"
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <>
      <Header onBack={onBack} />
      <h1>Wind Down</h1>
      <p className="wd-intro">Get a gentle reminder if you’re still on a social app at the time you choose.</p>

      <span className="wd-label" id="wd-label">Remind me at</span>
      <button className="wd-field" aria-labelledby="wd-label" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span>{time}</span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
        </svg>
      </button>

      <button className="wd-save" onClick={() => { onSave(time); setSaved(true); }}>Save reminder</button>
      {saved && <p className="wd-note" role="status">Reminder set for {time}.</p>}

      {open && (
        <TimeSheet title="Remind me at" value={time}
                   onChange={(t) => { setTime(t); setSaved(false); }}
                   onClose={() => setOpen(false)} />
      )}
    </>
  );
}