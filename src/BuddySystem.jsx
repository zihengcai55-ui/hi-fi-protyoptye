import Header from "./Header";
import "./Settings.css";
import "./Buddy.css";

const FRIEND = "Maya"; // demo contact

export default function BuddySystem({ buddy, update, go }) {
  const { invited, share } = buddy;

  return (
    <>
      <Header onBack={() => go("home")} />
      <h1>Buddy System</h1>
      <p className="wd-intro">Work towards your goals with one friend.</p>

      <section className="pc-card buddy-card">
        <h2>Bring a friend along</h2>
        <p>Encourage each other and optionally share days you met your goal. Sharing starts off.</p>
      </section>

      <h3 className="sec-label">Invite a buddy</h3>
      <p className="sec-help">Choose a friend and review what they can see.</p>

      <button className="contact" onClick={() => go("buddyhome")}>
        <b>{FRIEND}</b>
        <span>Demo contact <i aria-hidden="true">›</i></span>
      </button>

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
      <p className="hint">You can change this later. Your app-level activity stays private.</p>

      {invited ? (
        <div className="sent" role="status">
          <b>Invite sent to {FRIEND}</b>
          <p>Waiting for {FRIEND} to accept. {share ? `${FRIEND} will see the days you met your goal.` : "Sharing is off."}</p>
          <button className="cancel" onClick={() => update({ invited: false })}>Cancel invite</button>
        </div>
      ) : (
        <button className="dashed" onClick={() => update({ invited: true })}>
          <span>Send demo invite (tester)</span>
          <span aria-hidden="true">›</span>
        </button>
      )}
    </>
  );
}