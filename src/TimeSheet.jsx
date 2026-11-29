import { useRef, useEffect } from "react";
import Sheet from "./Sheet";

const ITEM = 44; // row height, must match .wheel-item in the CSS
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

// One scrolling column of numbers. Scroll or tap to choose; it snaps into place.
export function Wheel({ values, value, onChange, label }) {
  const ref = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    ref.current.scrollTop = values.indexOf(value) * ITEM;
    return () => clearTimeout(timer.current);
  }, []);

  function handleScroll() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const i = Math.round(ref.current.scrollTop / ITEM);
      onChange(values[Math.min(Math.max(i, 0), values.length - 1)]);
    }, 80);
  }

  function pick(v) {
    ref.current.scrollTo({ top: values.indexOf(v) * ITEM, behavior: "smooth" });
    onChange(v);
  }

  return (
    <div className="wheel" ref={ref} onScroll={handleScroll} role="listbox" aria-label={label}>
      {values.map((v) => (
        <button key={v} role="option" aria-selected={v === value}
                className={"wheel-item" + (v === value ? " on" : "")} onClick={() => pick(v)}>
          {v}
        </button>
      ))}
    </div>
  );
}

// Reusable clock pop-up. value and onChange use "HH:MM" text, e.g. "09:00".
export default function TimeSheet({ title, value, onChange, onClose }) {
  const latest = useRef(value);
  latest.current = value; // always the newest time, even inside delayed callbacks
  const [hh, mm] = value.split(":");

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="wheels">
        <div className="band" />
        <Wheel values={HOURS} value={hh} label="Hour"
               onChange={(h) => onChange(`${h}:${latest.current.split(":")[1]}`)} />
        <span className="colon">:</span>
        <Wheel values={MINUTES} value={mm} label="Minute"
               onChange={(m) => onChange(`${latest.current.split(":")[0]}:${m}`)} />
      </div>
    </Sheet>
  );
}

// ---- Duration pop-up: hours + minutes wheels. value and onChange use total minutes ----
const DUR_HOURS = Array.from({ length: 13 }, (_, i) => String(i));                    // 0-12
const DUR_MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0")); // 00, 05 ... 55

export function DurationSheet({ title, value, onChange, onClose }) {
  const latest = useRef(value);
  latest.current = value;
  const h = String(Math.floor(value / 60));
  const m = String(value % 60).padStart(2, "0");

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="wheels">
        <div className="band" />
        <Wheel values={DUR_HOURS} value={h} label="Hours"
               onChange={(x) => onChange(Number(x) * 60 + (latest.current % 60))} />
        <span className="unit">hr</span>
        <Wheel values={DUR_MINUTES} value={m} label="Minutes"
               onChange={(x) => onChange(Math.floor(latest.current / 60) * 60 + Number(x))} />
        <span className="unit">min</span>
      </div>
    </Sheet>
  );
}
