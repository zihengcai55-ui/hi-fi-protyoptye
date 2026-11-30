import { useState } from "react";
import Header from "./Header";
import Sheet from "./Sheet";
import "./Settings.css";
import "./Details.css";
import "./Buddy.css";

const FRIEND = "Maya";
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MET = ["Mon", "Tue", "Wed"]; // simulated: days you both met your goal
const MESSAGES = ["You’ve got this", "Proud of you today", "Keep it going"];
const FROM_MAYA = [
  { when: "Yesterday", text: "Proud of you for putting your phone down — same tomorrow?" },
  { when: "Tuesday", text: "Nice streak, keep it going!" },
];

export default function BuddyHome({ buddy, update, go, onBack, backLabel }) {
  const { share, left } = buddy;
  const [sheet, setSheet] = useState(null); // "send" | "inbox" | null
  const [msg, setMsg] = useState(MESSAGES[0]);
  const [note, setNote] = useState("");

  return (
    <>
      <Header backLabel={backLabel} onBack={onBack} />
      <h1>Buddy System</h1>
      <p className="wd-intro">Work towards your goals with one friend</p>

      <section className="pc-card buddy-card">
        <h2>You and {FRIEND} · 1 streak freeze left</h2>
        <p>3-day shared streak · You both met your goals Monday to Wednesday</p>
        <div className="days">
          {WEEK.map((d) => (
            <span key={d} className={"day" + (MET.includes(d) ? " met" : "")}
                  aria-label={`${d}, ${MET.includes(d) ? "goal met" : "not yet"}`}>
              {d}<small aria-hidden="true">{MET.includes(d) ? "✓" : "·"}</small>
            </span>
          ))}
        </div>
      </section>

      <section className="pc-card buddy-card spaced-card">
        <h2>Weekly progress</h2>
        <p>{FRIEND} · Goal met 3 of 3 days so far</p>
        <p>You · Goal met 3 of 3 days so far · {share ? `Visible to ${FRIEND}` : `Not shared with ${FRIEND}`}</p>
      </section>

      <button className="check-row" role="checkbox" aria-checked={share}
              onClick={() => update({ share: !share })}>
        <span>Share days I met my goal</span>
        <span className={"box" + (share ? " on" : "")} aria-hidden="true">
          {share && (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
        </span>
      </button>

      <button className="cta dark" disabled={left === 0} onClick={() => setSheet("send")}>
        Send encouragement ({left} left today) <span aria-hidden="true">›</span>
      </button>
      {note && <p className="wd-note" role="status">{note}</p>}

      <button className="pc-row plan" onClick={() => setSheet("inbox")}>
        <h4>See encouragement from {FRIEND}</h4><span className="chev">›</span>
      </button>
      <button className="pc-row plan" onClick={() => go("together")}>
        <h4>Do something together</h4><span className="chev">›</span>
      </button>

      <p className="hint">Share goal outcomes and streaks while keeping your app activity and usage times private</p>

      {sheet === "send" && (
        <Sheet title={`Encourage ${FRIEND}`} onClose={() => setSheet(null)}
               actionLabel={`Send to ${FRIEND}`}
               onAction={() => { update({ left: left - 1 }); setNote(`Sent to ${FRIEND}: “${msg}”`); }}>
          <div className="opts" role="radiogroup" aria-label="Message">
            {MESSAGES.map((m) => (
              <button key={m} role="radio" aria-checked={m === msg}
                      className={"opt" + (m === msg ? " on" : "")} onClick={() => setMsg(m)}>
                <span className="radio" aria-hidden="true" />
                <span><b>{m}</b></span>
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {sheet === "inbox" && (
        <Sheet title={`From ${FRIEND}`} onClose={() => setSheet(null)}>
          {FROM_MAYA.map((m) => (
            <div className="notice" key={m.when}>
              <small>{m.when}</small>
              <p>{m.text}</p>
            </div>
          ))}
        </Sheet>
      )}
    </>
  );
}
