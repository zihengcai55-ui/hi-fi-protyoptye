import { useState, useEffect } from "react";

const pad = (n) => String(n).padStart(2, "0");

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(id);
  }, []);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return {
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    date: `${days[now.getDay()]} ${now.getDate()} ${months[now.getMonth()]}`,
  };
}

export default function Header({ onBack, action }) {
  const { time, date } = useClock();
  return (
    <div className="status">
      {action ?? (
        <button className="back" aria-label="Back" onClick={onBack}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </button>
      )}
      <div className="clock">
        <b>{time}</b>
        <span>{date}</span>
      </div>
    </div>
  );
}
