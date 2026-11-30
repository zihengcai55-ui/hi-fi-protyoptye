import Header from "./Header";
import "./Settings.css";
import "./Buddy.css";

const FRIEND = "Maya"; // demo contact

export default function BuddySystem({ buddy, update, onBack, backLabel }) {
  const { status, share } = buddy;

  return (
    <>
      <Header backLabel={backLabel} onBack={onBack} />
      <h1>Buddy System</h1>
      <p className="wd-intro">Work towards your goals with one friend</p>

      <section className="pc-card buddy-card">
        <h2>Bring a friend along</h2>
        <p>Encourage each other and decide whether to share the days you met your goal, with sharing off by default</p>
      </section>

      <h3 className="sec-label">Invite a buddy</h3>
      <p className="sec-help">Review what Maya can see before sending the demo invite</p>

      <div className="contact">
        <b>{FRIEND}</b>
        <span>Demo contact</span>
      </div>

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
      <p className="hint">You can change sharing later while keeping your app activity private</p>

      {status === "pending" ? (
        <>
          <div className="sent">
            <b role="status">Invite sent to {FRIEND}</b>
            <p>Waiting for {FRIEND} to accept · {share ? `${FRIEND} will see the days you met your goal` : "Sharing is off"}</p>
            <button className="cancel" onClick={() => update({ status: "idle" })}>Cancel invite</button>
          </div>
          <button className="dashed" onClick={() => update({ status: "connected" })}>
            Simulate {FRIEND} accepting (tester)
          </button>
        </>
      ) : (
        <button className="dashed" onClick={() => update({ status: "pending" })}>
          <span>Send demo invite (tester)</span>
          <span aria-hidden="true">›</span>
        </button>
      )}
    </>
  );
}