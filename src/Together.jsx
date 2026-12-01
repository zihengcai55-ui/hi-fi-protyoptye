import { useState } from "react";
import Header from "./Header";
import Sheet from "./Sheet";
import "./Settings.css";
import "./Buddy.css";

const PLANS = [
  "Walk to campus together · 20 min",
  "Study together, phones away · 50 min",
  "Grab food or a coffee · 45 min",
  "Play football or hit the gym · 1 hr",
];

function CustomActivitySheet({ friend, onSend, onClose }) {
  const [name, setName] = useState("");
  const [duration, setDuration] = useState("");
  const activityName = name.trim();
  const durationText = duration.trim();
  const minutes = Number(durationText);
  const validDuration = durationText === "" || (/^\d+$/.test(durationText) && Number.isSafeInteger(minutes) && minutes > 0);

  return (
    <Sheet title="Create your own activity" onClose={onClose} cancelLabel="Cancel"
           actionLabel={`Send plan to ${friend}`} actionDisabled={!activityName || !validDuration}
           onAction={() => onSend(durationText ? `${activityName} · ${minutes} min` : activityName)}>
      <div className="custom-activity-fields">
        <label>
          Activity name
          <input type="text" placeholder="e.g. Revise together" value={name}
                 onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          Duration in minutes (optional)
          <input type="text" inputMode="numeric" value={duration} aria-invalid={!validDuration}
                 aria-describedby={!validDuration ? "custom-duration-error" : undefined}
                 onChange={(event) => setDuration(event.target.value)} />
        </label>
        {!validDuration && <p id="custom-duration-error" className="warn" role="status">Enter a whole number of minutes greater than zero</p>}
      </div>
    </Sheet>
  );
}

export default function Together({ buddy, update, onBack, backLabel }) {
  const [pick, setPick] = useState(null);
  const [showMore, setShowMore] = useState(false);
  const [firstPlan, ...morePlans] = PLANS;
  const friend = buddy.contact;

  return (
    <>
      <Header backLabel={backLabel} onBack={onBack} />
      <h1>Do something together</h1>
      <p className="wd-intro">Swap some scrolling for real time with {friend}</p>

      <button className="pc-row plan" aria-haspopup="dialog" onClick={() => setPick("custom")}>
        <h4>Create your own activity</h4><span className="chev" aria-hidden="true">＋</span>
      </button>

      <section className="activity-suggestions" aria-labelledby="suggested-activities">
        <h2 id="suggested-activities">Suggested activities</h2>
        <button className="pc-row plan" aria-haspopup="dialog" onClick={() => setPick(firstPlan)}>
          <h4>{firstPlan}</h4><span className="chev" aria-hidden="true">›</span>
        </button>
        <button className="activity-show-more" aria-expanded={showMore} aria-controls="more-activities"
                onClick={() => setShowMore(!showMore)}>
          {showMore ? "Show fewer" : `Show ${morePlans.length} more`}
          <span className="activity-show-chevron" aria-hidden="true" />
        </button>
        <div id="more-activities" hidden={!showMore}>
          {morePlans.map((plan) => (
            <button key={plan} className="pc-row plan" aria-haspopup="dialog" onClick={() => setPick(plan)}>
              <h4>{plan}</h4><span className="chev" aria-hidden="true">›</span>
            </button>
          ))}
        </div>
      </section>

      {buddy.plan && (
        <div className="sent activity-sent" role="status">
          <b>Plan sent to {friend}</b>
          <p>{buddy.plan} · Waiting for {friend} to accept</p>
          <button className="cancel" onClick={() => update({ plan: null })}>Cancel plan</button>
        </div>
      )}

      <p className="hint">Finish a plan together to add a streak day while keeping your app activity private</p>

      {pick === "custom" && <CustomActivitySheet friend={friend} onSend={(plan) => update({ plan })} onClose={() => setPick(null)} />}

      {pick && pick !== "custom" && (
        <Sheet title={`Suggest to ${friend}`} onClose={() => setPick(null)}
               actionLabel={`Send plan to ${friend}`} onAction={() => update({ plan: pick })}>
          <div className="notice">
            <b>{pick}</b>
            <p>If you both finish it, it counts as a streak day</p>
          </div>
        </Sheet>
      )}
    </>
  );
}
