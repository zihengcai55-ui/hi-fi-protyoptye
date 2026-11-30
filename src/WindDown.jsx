import { useRef, useState } from "react";
import Header from "./Header";
import TimeSheet from "./TimeSheet";
import "./WindDown.css";

export default function WindDown({ reminder, defaultTime, onSave, onCancel, onBack }) {
  const [time, setTime] = useState(reminder ?? defaultTime);
  const [open, setOpen] = useState(false);
  const [canceled, setCanceled] = useState(false);
  const saveButton = useRef(null);

  function cancelReminder() {
    onCancel();
    setCanceled(true);
    saveButton.current?.focus();
  }

  return (
    <>
      <Header onBack={onBack} />
      <h1>Wind Down</h1>
      <p className="wd-intro">Choose when to get a reminder to start getting ready for bed.</p>

      <span className="wd-label" id="wd-label">Remind me at</span>
      <button className="wd-field" aria-labelledby="wd-label wd-time" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span id="wd-time">{time}</span>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
        </svg>
      </button>

      <button className="wd-save" ref={saveButton}
              onClick={() => { onSave(time); setCanceled(false); }}>Save reminder</button>
      <p className={reminder ? "wd-note" : "wd-note wd-note-inactive"} role="status">
        {reminder ? `Bedtime reminder set for ${reminder}.`
          : canceled ? "Bedtime reminder canceled." : "No bedtime reminder set."}
      </p>
      {reminder && <button className="wd-cancel" onClick={cancelReminder}>Cancel reminder</button>}

      {open && (
        <TimeSheet title="Remind me at" value={time}
                   onChange={setTime}
                   onClose={() => setOpen(false)} />
      )}
    </>
  );
}