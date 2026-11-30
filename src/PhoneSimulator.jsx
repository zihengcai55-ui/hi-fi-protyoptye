import { useEffect, useState } from "react";
import { DEMO_INSTALLED_APPS } from "./constants";
import { advanceClock, currentClock, effectiveWorkForApp, workMinutesLeft } from "./workHours";
import "./PhoneSimulator.css";

const demoSeconds = (minutes) => Math.min(minutes * 4, 20);
const workDemoSeconds = (minutes) => Math.min(minutes, 5);

function WorkCountdown({ seconds, minutes, reminderFirst }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const endsAt = Date.now() + seconds * 1000;
    const timer = window.setInterval(() => {
      setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
    }, 200);
    return () => window.clearInterval(timer);
  }, [seconds]);

  return (
    <>
      <strong>Work Mode is active</strong>
      <small>Reminder every {minutes} min</small>
      {reminderFirst && <small><span role="timer">{left}s</span> until the next simulated reminder</small>}
    </>
  );
}

function AppPrompt({ session, minutes, work, setPhase, openBreak, goHome, planWithBuddy }) {
  const { app, phase, cooldown } = session;

  if (phase === "focus") {
    const { start, end } = session.focusHours;
    return (
      <>
        <p className="simulator-eyebrow">Focus schedule</p>
        <h3>You’re in your focus hours</h3>
        <p>{app} has a focus schedule from {start} to {end}.</p>
        <button className="simulator-primary" onClick={goHome}>Return to phone home</button>
        <button className="simulator-cancel" onClick={() => setPhase("open")}>Open anyway</button>
      </>
    );
  }

  if (phase === "intent") {
    return (
      <>
        <h3>What’s {app} for?</h3>
        <p>Pick one. It takes a second and helps you spot habits.</p>
        <button className="simulator-secondary" onClick={() => setPhase("open")}>Reply to a message</button>
        <button className="simulator-secondary" onClick={() => setPhase("open")}>Look something up</button>
        <button className="simulator-secondary" onClick={() => setPhase("alternatives")}>I’m bored</button>
        <button className="simulator-secondary" onClick={() => setPhase("open")}>Just a short break</button>
        <button className="simulator-primary" onClick={goHome}>Close {app}</button>
      </>
    );
  }

  if (phase === "alternatives") {
    return (
      <>
        <h3>Bored? Try one of these first</h3>
        <p>Each takes less time than one scroll.</p>
        <button className="simulator-secondary" onClick={goHome}>Stretch or walk around · 2 min</button>
        <button className="simulator-secondary" onClick={planWithBuddy}>Plan something with your buddy · 1 min</button>
        <button className="simulator-secondary" onClick={goHome}>Make a drink · 5 min</button>
        <button className="simulator-primary" onClick={goHome}>Close {app}</button>
        <button className="simulator-secondary" onClick={openBreak}>Open {app} for 5 minutes only</button>
      </>
    );
  }

  if (phase === "cooldown" || phase === "ready") {
    const ready = phase === "ready";
    return (
      <>
        <p className="simulator-eyebrow">Purpose Check · Firm</p>
        <h3>{ready ? "Ready to continue?" : `${cooldown}-minute cooldown`}</h3>
        <p role="status">{ready ? `Open ${app} when you’re ready.` : `Prototype preview · ${demoSeconds(cooldown)} seconds`}</p>
        <button className="simulator-primary" disabled={!ready} onClick={() => setPhase("open")}>
          Continue to {app}
        </button>
        <button className="simulator-cancel" onClick={goHome}>Go back</button>
      </>
    );
  }

  const reminder = {
    title: "Daily limit reached",
    text: `You’ve used ${minutes} of ${minutes} minutes on ${app} today.`,
    keep: `Keep using ${app}`,
    close: "Return to phone home",
  };
  if (phase === "work") {
    reminder.title = "Are you still working?";
    reminder.text = `You’ve been on ${app} for ${session.workInterval} minutes. Your work hours are ${work.start}–${work.end}.`;
    reminder.keep = `Yes, keep using ${app}`;
    reminder.close = "No, back to my work";
  }
  if (phase === "break-ended") {
    reminder.title = "Your 5-minute break is over";
    reminder.text = "Your break time was simulated.";
  }

  return (
    <>
      {phase === "work" && <p className="simulator-eyebrow">Work Mode</p>}
      <h3>{reminder.title}</h3>
      <p>{reminder.text}</p>
      <button className="simulator-primary" onClick={() => setPhase("open")}>{reminder.keep}</button>
      <button className="simulator-cancel" onClick={goHome}>{reminder.close}</button>
    </>
  );
}

export default function PhoneSimulator({ settings, goals, schedules, showClock, openBuddy }) {
  const [session, setSession] = useState(null);
  const [clockOverride, setClockOverride] = useState("");
  const [realTime, setRealTime] = useState(currentClock);
  const simulatorTime = session?.time ?? (clockOverride || realTime);

  useEffect(() => {
    if (clockOverride) return;
    const timer = window.setInterval(() => setRealTime(currentClock()), 10000);
    return () => window.clearInterval(timer);
  }, [clockOverride]);

  function setSimulatorTime(value) {
    const time = value || currentClock();
    setClockOverride(value);
    if (!value) setRealTime(time);
    setSession((current) => current && {
      ...current,
      time,
      phase: current.phase === "work" ? "open"
        : current.phase === "focus" && workMinutesLeft(time, current.focusHours) === 0
          ? "open" : current.phase,
    });
  }

  const checkedApps = settings.on ? settings.apps : [];
  const willCheck = (app) => checkedApps.includes(app);
  const globalWork = settings.work.mode === "global";
  const showWorkBadges = showClock && settings.work.enabled;
  const work = effectiveWorkForApp(settings.work, session?.app);
  const hasWorkReminder = (app) =>
    settings.work.enabled && (globalWork ? willCheck(app) : effectiveWorkForApp(settings.work, app).enabled);
  const workEnabled = !!session && hasWorkReminder(session.app);
  const timeLeft = session ? workMinutesLeft(session.time, work) : 0;
  const workDue = workEnabled && work.every < timeLeft ? work.every : Infinity;
  const breakDue = session?.breakRemaining ?? Infinity;
  const phase = session?.phase;
  if (phase === "work" && (!workEnabled || session.workSettings !== work)) {
    setSession({ ...session, phase: "open" });
  }

  // Each timed event advances the preview clock by its configured duration.
  useEffect(() => {
    if (!session) return;
    let delay;
    let next;

    if (phase === "cooldown") {
      delay = demoSeconds(session.cooldown);
      next = { ...session, phase: "ready" };
    } else if (phase === "open") {
      const elapsed = Math.min(workDue, breakDue);
      if (elapsed === Infinity) return;
      const breakEnds = breakDue <= workDue;
      delay = workDemoSeconds(elapsed);
      next = {
        ...session,
        time: advanceClock(session.time, elapsed),
        phase: breakEnds ? "break-ended" : "work",
        workInterval: breakEnds ? undefined : work.every,
        workSettings: breakEnds ? undefined : work,
        breakRemaining: !breakEnds && session.breakRemaining != null ? breakDue - elapsed : undefined,
      };
    } else {
      return;
    }

    const timer = window.setTimeout(() => setSession((current) => current === session ? next : current), delay * 1000);
    return () => window.clearTimeout(timer);
  }, [session, phase, workDue, breakDue, work]);

  function launch(app) {
    const time = clockOverride || currentClock();
    const focusHours = schedules[app];
    const duringFocus = focusHours && workMinutesLeft(time, focusHours) > 0;
    const level = !duringFocus && willCheck(app) ? settings.level : null;
    const phase = duringFocus ? "focus" : level === "firm" ? "cooldown" : level === "standard" ? "intent" : "open";
    setSession({ app, phase, time, focusHours,
                 cooldown: settings.cooldownMinutes, gentle: level === "gentle" });
  }

  function goHome() {
    setSession(null);
  }

  const minutes = session ? goals[session.app] : null;
  const showPrompt = !!session && phase !== "open";
  const reachedLimit = session?.limitReached;

  return (
    <aside className="simulator" aria-labelledby="simulator-title">
      <h2 id="simulator-title">Phone simulator</h2>
      {showClock && (
        <div className="simulator-clock">
          <label>Simulator time
            <input type="time" value={simulatorTime}
                   onInput={(event) => {
                     const value = event.currentTarget.value;
                     if (value && value !== simulatorTime) setSimulatorTime(value);
                   }} />
          </label>
          {clockOverride && <button onClick={() => setSimulatorTime("")}>Use current time</button>}
        </div>
      )}
      <div className="simulator-screen">
        {session ? (
          <div className="simulator-app" inert={showPrompt}>
            <button className="simulator-back" onClick={goHome}>← Phone home</button>
            <h3>{session.app}</h3>
            <p className="simulator-app-note">Simulated app{showClock || workEnabled ? ` · ${session.time}` : ""}</p>
            {(showClock || workEnabled) && (
              <div className="simulator-allowance">
                {phase === "open" && Number.isFinite(workDue) ? (
                  <WorkCountdown key={`${settings.work.mode}-${session.time}-${work.start}-${work.end}-${work.every}`}
                                 seconds={workDemoSeconds(workDue)} minutes={work.every} reminderFirst={workDue < breakDue} />
                ) : (
                  <small>{!settings.work.enabled ? "Work Mode is off."
                    : !workEnabled ? (globalWork && !settings.on ? "Global Work Mode is paused while Purpose Check is off."
                      : `Work Mode is off for ${session.app}.`)
                    : timeLeft === 0 ? "Outside work hours · no Work Mode reminder"
                    : workDue === Infinity ? "Work hours end before the next reminder."
                    : "Work Mode is active"}</small>
                )}
              </div>
            )}

            {session.gentle && (
              <div className="simulator-allowance">
                <strong>Purpose Check</strong>
                <small>Take a moment to check why you’re opening {session.app}.</small>
                <button className="simulator-inline" onClick={() => setSession({ ...session, gentle: false })}>Dismiss</button>
              </div>
            )}

            {(willCheck(session.app) || schedules[session.app]) && (
              <button className="simulator-secondary simulator-reopen" onClick={() => launch(session.app)}>
                Reopen {session.app} to try {schedules[session.app] ? "the focus schedule" : "Purpose Check"}
              </button>
            )}

            {minutes && (
              <div className="simulator-allowance">
                <strong>{reachedLimit ? 0 : minutes} min left today</strong>
                <small>{minutes} min daily goal · simulated</small>
              </div>
            )}

            <div className="simulator-mock-content" aria-hidden="true">
              <div /><span /><span /><div /><span />
            </div>

            {minutes && !reachedLimit && (
              <button className="simulator-secondary"
                      onClick={() => setSession({ ...session, phase: "limit", limitReached: true })}>
                Simulate reaching daily limit
              </button>
            )}
          </div>
        ) : (
          <div className="simulator-home">
            <h3>Phone home</h3>
            <p role="status">{showWorkBadges && DEMO_INSTALLED_APPS.some(hasWorkReminder)
              ? (globalWork ? "Open an app selected in Purpose Check to try the global schedule."
                : "Open an app with Work Mode on to try its reminders.")
              : !settings.on ? "Purpose Check is off." : checkedApps.length
              ? "Tap an app with a checkmark to try Purpose Check."
              : "Choose apps in Purpose Check to test a reminder."}</p>
            <div className="simulator-app-grid">
              {DEMO_INSTALLED_APPS.map((app, index) => {
                const checked = willCheck(app);
                const workOn = showWorkBadges && hasWorkReminder(app);
                const indicator = `simulator-app-check-${index}`;
                return (
                  <button key={app} aria-label={app} aria-describedby={checked || workOn ? indicator : undefined}
                          onClick={() => launch(app)}>
                    <span className="simulator-icon" data-color={index % 4} aria-hidden="true">
                      {app[0]}
                      {checked && <span className="simulator-icon-check">✓</span>}
                    </span>
                    {app}
                    {(checked || workOn) && (
                      <span id={indicator} className="simulator-app-flag">
                        {checked && "Purpose Check on"}{checked && workOn && " · "}{workOn && "Work Mode on"}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {showPrompt && (
          <div className="simulator-scrim">
            <section className="simulator-prompt" aria-label="Simulated reminder">
              <AppPrompt session={session} minutes={minutes} work={work} goHome={goHome}
                         setPhase={(next) => setSession({ ...session, phase: next })}
                         openBreak={() => setSession({ ...session, phase: "open", breakRemaining: 5 })}
                         planWithBuddy={() => { goHome(); openBuddy(); }} />
            </section>
          </div>
        )}
        <div className="simulator-home-bar" aria-hidden="true" />
      </div>
    </aside>
  );
}
