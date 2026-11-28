import { useState } from "react";
import Header from "./Header";
import Sheet from "./Sheet";
import { APPS, LEVELS } from "./constants";
import "./Settings.css";

export default function PurposeCheck({ settings, update, go }) {
  const [levelOpen, setLevelOpen] = useState(false);
  const { on, apps, level } = settings;
  const current = LEVELS.find((l) => l.id === level);

  function toggleApp(app) {
    update({ apps: apps.includes(app) ? apps.filter((a) => a !== app) : [...apps, app] });
  }

  return (
    <>
      <Header onBack={() => go("home")} />
      <h1>Purpose Check</h1>

      <section className="pc-card">
        <h2>Check before opening</h2>
        <p>{on ? "You’ll be asked why before the apps below open." : "Apps open as normal."}</p>
      </section>

      <div className="seg" role="radiogroup" aria-label="Check before opening">
        <button role="radio" aria-checked={on} className={on ? "on" : ""} onClick={() => update({ on: true })}>On</button>
        <button role="radio" aria-checked={!on} className={!on ? "on" : ""} onClick={() => update({ on: false })}>Off</button>
      </div>

      <div className={on ? "" : "dim"}>
        <h3 className="sec-label">Apps</h3>
        <p className="sec-help">Choose which apps get a Purpose Check.</p>
        <div className="chips">
          {APPS.map((app) => (
            <button key={app} disabled={!on} aria-pressed={apps.includes(app)}
                    className={"chip" + (apps.includes(app) ? " on" : "")} onClick={() => toggleApp(app)}>
              {app}
            </button>
          ))}
        </div>

        <button className="pc-row" disabled={!on} aria-haspopup="dialog" onClick={() => setLevelOpen(true)}>
          <div><h4>Intervention level</h4><p>Currently {current.name}.</p></div>
          <span className="chev">›</span>
        </button>

        <button className="pc-row" disabled={!on} onClick={() => go("workmode")}>
          <div><h4>Work Mode</h4><p>Optional · Set hours and interval.</p></div>
          <span className="chev">›</span>
        </button>
      </div>

      {levelOpen && (
        <Sheet title="Intervention level" onClose={() => setLevelOpen(false)}>
          <div className="opts" role="radiogroup" aria-label="Intervention level">
            {LEVELS.map((l) => (
              <button key={l.id} role="radio" aria-checked={l.id === level}
                      className={"opt" + (l.id === level ? " on" : "")} onClick={() => update({ level: l.id })}>
                <span className="radio" aria-hidden="true" />
                <span><b>{l.name}</b><small>{l.desc}</small></span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </>
  );
}
