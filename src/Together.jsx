import { useState } from "react";
import Header from "./Header";
import Sheet from "./Sheet";
import "./Settings.css";
import "./Buddy.css";

const FRIEND = "Maya";
const PLANS = [
  "Walk to campus together · 20 min",
  "Study together, phones away · 50 min",
  "Grab food or a coffee · 45 min",
  "Play football or hit the gym · 1 hr",
];

export default function Together({ buddy, update, go, back = "buddyhome" }) {
  const [pick, setPick] = useState(null); // the plan whose confirm pop-up is open

  return (
    <>
      <Header onBack={() => go(back)} />
      <h1>Do something together</h1>
      <p className="wd-intro">Swap some scrolling for real time with {FRIEND}.</p>

      {PLANS.map((p) => (
        <button key={p} className="pc-row plan" onClick={() => setPick(p)}>
          <h4>{p}</h4><span className="chev">›</span>
        </button>
      ))}

      {buddy.plan && (
        <div className="sent" role="status">
          <b>Plan sent to {FRIEND}</b>
          <p>{buddy.plan}. Waiting for {FRIEND} to accept.</p>
          <button className="cancel" onClick={() => update({ plan: null })}>Cancel plan</button>
        </div>
      )}

      <p className="hint">Plans you both finish count as a streak day. Only the plan is shared, never your app activity.</p>

      {pick && (
        <Sheet title={`Suggest to ${FRIEND}`} onClose={() => setPick(null)}
               actionLabel={`Send plan to ${FRIEND}`} onAction={() => update({ plan: pick })}>
          <div className="notice">
            <b>{pick}</b>
            <p>If you both finish it, it counts as a streak day.</p>
          </div>
        </Sheet>
      )}
    </>
  );
}
