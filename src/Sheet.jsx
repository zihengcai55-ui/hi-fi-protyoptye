import { useEffect } from "react";
import "./WindDown.css"; // sheet styles live here

// A bottom pop-up. Tap the dark background, press Escape, or press the button to close.
// Optional: pass actionLabel + onAction for a confirm button (with a "Not now" link).
export default function Sheet({ title, onClose, children, actionLabel, onAction }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        {children}
        {actionLabel ? (
          <>
            <button className="wd-save" onClick={() => { onAction(); onClose(); }}>{actionLabel}</button>
            <button className="sheet-cancel" onClick={onClose}>Not now</button>
          </>
        ) : (
          <button className="wd-save" onClick={onClose}>Done</button>
        )}
      </div>
    </div>
  );
}