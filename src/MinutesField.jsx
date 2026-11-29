import { useState } from "react";

export default function MinutesField({ label, minutes, onSave, max = Number.MAX_SAFE_INTEGER, help }) {
  const [draft, setDraft] = useState(String(minutes));
  const value = Number(draft);
  const valid = Number.isSafeInteger(value) && value >= 1 && value <= max;

  return (
    <form className="minutes-setting" onSubmit={(event) => { event.preventDefault(); if (valid) onSave(value); }}>
      <label>
        <span>{label}</span>
        <input type="number" min="1" max={max} step="1" inputMode="numeric" required
               value={draft} onChange={(event) => setDraft(event.target.value)} />
      </label>
      <button type="submit" disabled={!valid || value === minutes}>Save</button>
      {help && <p>{help}</p>}
    </form>
  );
}
