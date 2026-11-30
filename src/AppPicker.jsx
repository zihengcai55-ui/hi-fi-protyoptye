import { useEffect, useRef, useState } from "react";
import Sheet from "./Sheet";
import { DEMO_INSTALLED_APPS } from "./constants";
import "./Settings.css";

export default function AppPicker({
  selected, multiple = false, onPick, onClose, title, introText, actionLabel, onApply, cancelLabel, secondaryAction,
}) {
  const [query, setQuery] = useState("");
  const intro = useRef(null);
  const search = query.trim().toLowerCase();
  const matches = DEMO_INSTALLED_APPS.filter((app) => app.toLowerCase().includes(search));

  useEffect(() => {
    intro.current?.focus();
  }, []);

  function choose(app) {
    onPick(app);
    if (!multiple) onClose();
  }

  return (
    <Sheet title={title ?? (multiple ? "Choose apps" : "Choose an app")} onClose={onClose}
           actionLabel={actionLabel} onAction={onApply} actionDisabled={selected.length === 0}
           cancelLabel={cancelLabel} secondaryAction={secondaryAction}>
      <p ref={intro} tabIndex={-1} className="app-picker-note">
        {introText ?? (multiple ? "Selections apply immediately to the phone simulator" : "Apps on the simulated phone")}
      </p>
      <input className="app-picker-search" type="search" aria-label="Search apps"
             placeholder="Search apps" value={query} onChange={(event) => setQuery(event.target.value)} />
      {multiple && <p className="app-picker-count" role="status">{selected.length} selected</p>}
      <div className="app-picker-list" role="group" aria-label="Installed apps">
        {matches.map((app) => multiple ? (
          <label key={app} className="app-picker-option">
            <span>{app}</span>
            <input type="checkbox" checked={selected.includes(app)} onChange={() => choose(app)} />
          </label>
        ) : (
          <button key={app} className="app-picker-option" aria-pressed={selected.includes(app)}
                  onClick={() => choose(app)}>
            <span>{app}</span>
            {selected.includes(app) && <span aria-hidden="true">✓</span>}
          </button>
        ))}
        {matches.length === 0 && <p className="app-picker-note" role="status">No apps match your search</p>}
      </div>
    </Sheet>
  );
}
