import { useState, useEffect } from "react";
import BackLink from "./BackLink";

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

export default function Header({ onBack, backLabel = "Home", action }) {
  const { time, date } = useClock();
  return (
    <div className="status">
      {action ?? (onBack && <BackLink label={backLabel} onClick={onBack} />)}
      <div className="clock">
        <b>{time}</b>
        <span>{date}</span>
      </div>
    </div>
  );
}
