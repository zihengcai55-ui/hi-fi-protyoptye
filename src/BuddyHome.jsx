import { useState } from "react";
import Header from "./Header";
import Sheet from "./Sheet";
import "./Settings.css";
import "./Details.css";
import "./Buddy.css";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MET = ["Mon", "Tue", "Wed"]; // simulated: days you both met your goal
const MESSAGES = ["You’ve got this", "Proud of you today", "Keep it going"];
const FROM_MAYA = [
  { when: "Yesterday", text: "Proud of you for putting your phone down — same tomorrow?" },
  { when: "Tuesday", text: "Nice streak, keep it going!" },
];

export default function BuddyHome({ buddy, update, go, onSelectBuddy, onCancelInvite, onBack, backLabel }) {
  const { contact: friend, connections, pending, share, left } = buddy;
  const hasDemoHistory = buddy.demoHistory;
  const [sheet, setSheet] = useState(null); // "send" | "inbox" | null
  const [msg, setMsg] = useState(MESSAGES[0]);
  const [note, setNote] = useState("");

  if (!friend) {
    return (
      <>
        <Header backLabel={backLabel} onBack={onBack} />
        <h1>Buddy System</h1>
        <p className="wd-intro">Work towards your goals with one friend</p>
        {pending ? (
          <section className="sent">
            <b role="status">Invitation pending</b>
            <p>Waiting for {pending} to accept</p>
            <button className="buddy-change-link" onClick={() => go("changebuddy")}>View invitation</button>
            <button className="cancel" onClick={onCancelInvite}>
              Cancel invitation
            </button>
          </section>
        ) : (
          <section className="pc-card buddy-card">
            <h2>No buddy connected yet</h2>
            <p>Invite a friend to share progress and plan activities together</p>
            <button className="cta-save" onClick={() => go("changebuddy")}>Invite a buddy</button>
          </section>
        )}
      </>
    );
  }

  return (
    <>
      <Header backLabel={backLabel} onBack={onBack} />
      <h1>Buddy System</h1>
      <p className="wd-intro">Work towards your goals with one friend</p>

      <section className="pc-card buddy-card">
        <div className="buddy-connection">
          <span className="buddy-avatar" aria-hidden="true">{friend[0]}</span>
          <div>
            <h2>{friend}</h2>
            <p>Connected</p>
          </div>
        </div>
        {hasDemoHistory ? (
          <div className="buddy-history">
            <p>3-day shared streak · 1 streak freeze left</p>
            <div className="days">
              {WEEK.map((d) => (
                <span key={d} className={"day" + (MET.includes(d) ? " met" : "")}
                      aria-label={`${d}, ${MET.includes(d) ? "goal met" : "not yet"}`}>
                  {d}<small aria-hidden="true">{MET.includes(d) ? "✓" : "·"}</small>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="buddy-history buddy-streak-empty">
            <strong>No shared streak yet</strong>
            <p>Meet your goals on the same day to start a streak</p>
          </div>
        )}
      </section>

      <details className="pc-card buddy-card spaced-card buddy-roster">
        <summary>
          <span>Connected buddies</span>
          <span className="buddy-roster-count">{connections.length}</span>
          <span className="buddy-roster-chevron" aria-hidden="true" />
        </summary>
        <ul>
          {connections.map(({ name }) => (
            <li key={name}>
              <span className="buddy-avatar" aria-hidden="true">{name[0]}</span>
              <strong>{name}</strong>
              {name === friend ? <span className="buddy-active-label">Active buddy</span> : (
                <button className="buddy-change-link" aria-label={`Switch to ${name}`} onClick={() => onSelectBuddy(name)}>
                  Switch
                </button>
              )}
            </li>
          ))}
        </ul>
        {!pending && (
          <button className="buddy-roster-invite" onClick={() => go("changebuddy")}>
            Invite a friend <span className="chev" aria-hidden="true">›</span>
          </button>
        )}
      </details>

      {pending && (
        <button className="pc-row buddy-pending" onClick={() => go("changebuddy")}>
          <span>Invitation pending <small>{pending}</small></span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}

      <section className="pc-card buddy-card spaced-card">
        <h2>Weekly progress</h2>
        {hasDemoHistory && <p>{friend} · Goal met 3 of 3 days so far</p>}
        <p>{hasDemoHistory ? "You · Goal met 3 of 3 days so far · " : ""}
          {share ? (hasDemoHistory ? `Visible to ${friend}` : `You’re sharing goal progress with ${friend}`)
            : "Your progress is private"}
        </p>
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
        <h4>See encouragement from {friend}</h4><span className="chev">›</span>
      </button>
      <button className="pc-row plan" onClick={() => go("together")}>
        <h4>Do something together</h4><span className="chev">›</span>
      </button>

      <p className="hint">Share goal outcomes and streaks while keeping your app activity and usage times private</p>

      {sheet === "send" && (
        <Sheet title={`Encourage ${friend}`} onClose={() => setSheet(null)}
               actionLabel={`Send to ${friend}`}
               onAction={() => { update({ left: left - 1 }); setNote(`Sent to ${friend}: “${msg}”`); }}>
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
        <Sheet title={`From ${friend}`} onClose={() => setSheet(null)}>
          {hasDemoHistory ? FROM_MAYA.map((m) => (
            <div className="notice" key={m.when}>
              <small>{m.when}</small>
              <p>{m.text}</p>
            </div>
          )) : <p className="hint">No encouragement from {friend} yet</p>}
        </Sheet>
      )}
    </>
  );
}
