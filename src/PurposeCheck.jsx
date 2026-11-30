import { useRef, useState } from "react";
import AppPicker from "./AppPicker";
import Header from "./Header";
import MinutesField from "./MinutesField";
import Sheet from "./Sheet";
import { LEVELS } from "./constants";
import "./Settings.css";

export default function PurposeCheck({ settings, update, go }) {
  const [levelOpen, setLevelOpen] = useState(false);
  const [appsOpen, setAppsOpen] = useState(false);
  const chooseApps = useRef(null);
  const { on, apps, level } = settings;
  const current = LEVELS.find((l) => l.id === level);

  const selectedSummary = apps.slice(0, 3).join(", ");
  const extraApps = apps.length - 3;

  function toggleApp(app) {
    update({ apps: apps.includes(app) ? apps.filter((item) => item !== app) : [...apps, app] });
  }

  function closeAppPicker() {
    setAppsOpen(false);
    chooseApps.current?.focus();
  }

  return (
    <>
      <Header onBack={() => go("home")} />
      <h1>Purpose Check</h1>

      <section className="pc-card">
        <h2>Check before opening</h2>
        <p>{on ? "You’ll be asked why before opening the apps you choose." : "Apps open as normal."}</p>
      </section>

      <div className="seg" role="radiogroup" aria-label="Check before opening">
        <button role="radio" aria-checked={on} className={on ? "on" : ""} onClick={() => update({ on: true })}>On</button>
        <button role="radio" aria-checked={!on} className={!on ? "on" : ""} onClick={() => update({ on: false })}>Off</button>
      </div>

      <div className={on ? "" : "dim"}>
        <h3 className="sec-label">Apps</h3>
        <button className="pc-row pc-apps" ref={chooseApps} disabled={!on} aria-haspopup="dialog"
                aria-expanded={appsOpen} onClick={() => setAppsOpen(true)}>
          <span>
            <strong>Choose apps</strong>
            <span className="pc-app-summary">
              {selectedSummary || "No apps selected"}
              {extraApps > 0 && ` +${extraApps} more`}
            </span>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </button>

        <button className="pc-row" disabled={!on} aria-haspopup="dialog" onClick={() => setLevelOpen(true)}>
          <div><h4>Intervention level</h4><p>Currently {current.name}.</p></div>
          <span className="chev">›</span>
        </button>

        {on && level === "firm" && (
          <MinutesField label="Cooldown duration (minutes)" minutes={settings.cooldownMinutes}
                        help="The simulator uses a shorter wait."
                        onSave={(cooldownMinutes) => update({ cooldownMinutes })} />
        )}
      </div>
      <button className="pc-advanced" onClick={() => go("workmode")}>
        <strong>Advanced settings</strong>
        <span className="pc-advanced-description">Schedule work reminders</span>
        <span className="pc-advanced-arrow" aria-hidden="true">›</span>
      </button>

      {appsOpen && (
        <AppPicker selected={apps} multiple onPick={toggleApp} onClose={closeAppPicker} />
      )}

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
