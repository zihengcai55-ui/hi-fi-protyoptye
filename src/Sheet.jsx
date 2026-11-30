import { useEffect, useLayoutEffect, useRef } from "react";
import "./WindDown.css"; // sheet styles live here

// A bottom pop-up. Tap the dark background, press Escape, or press the button to close.
// Optional: pass actionLabel + onAction for a confirm button (with a "Not now" link).
export default function Sheet({
  title, onClose, children, actionLabel, onAction, actionDisabled = false, cancelLabel, secondaryAction,
}) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const previous = document.activeElement;
    dialog.focus();
    return () => {
      if (dialog.contains(document.activeElement)) previous?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function keepFocus(event) {
    if (event.key !== "Tab") return;
    const dialog = dialogRef.current;
    const controls = dialog.querySelectorAll("button:not(:disabled), input:not(:disabled), [tabindex='0']");
    const first = controls[0];
    const last = controls[controls.length - 1];
    const boundary = event.shiftKey ? first : last;
    if (event.target !== boundary && Array.from(controls).includes(event.target)) return;
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" ref={dialogRef} role="dialog" aria-modal="true" aria-label={title}
           tabIndex={-1} onKeyDown={keepFocus} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-heading">
          <h2>{title}</h2>
          {cancelLabel && <button className="sheet-header-cancel" onClick={onClose}>{cancelLabel}</button>}
        </div>
        {children}
        {actionLabel ? (
          <>
            <button className="wd-save" disabled={actionDisabled} onClick={() => { onAction(); onClose(); }}>{actionLabel}</button>
            {secondaryAction && (
              <button className="sheet-cancel" onClick={() => { secondaryAction.onAction(); onClose(); }}>
                {secondaryAction.label}
              </button>
            )}
            {!cancelLabel && <button className="sheet-cancel" onClick={onClose}>Not now</button>}
          </>
        ) : (
          <button className="wd-save" onClick={onClose}>Done</button>
        )}
      </div>
    </div>
  );
}