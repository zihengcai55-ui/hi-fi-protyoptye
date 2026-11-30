import { useEffect, useState } from "react";
import AppIcon from "./AppIcon";
import { DEMO_INSTALLED_APPS } from "./constants";
import { advanceClock, currentClock, effectiveWorkForApp, workMinutesLeft } from "./workHours";
import "./PhoneSimulator.css";

const demoSeconds = (minutes) => Math.min(minutes * 4, 20);
const workDemoSeconds = (minutes) => Math.min(minutes, 5);
const USAGE_KEY = "screen-wellbeing:simulated-usage";
const localDay = () => new Date().toDateString();

function loadUsage() {
  try {
    const saved = JSON.parse(localStorage.getItem(USAGE_KEY));
    if (saved?.day === localDay()) {
      const apps = Object.fromEntries(Object.entries(saved.apps ?? {}).filter(([app, minutes]) =>
        DEMO_INSTALLED_APPS.includes(app) && Number.isSafeInteger(minutes) && minutes > 0));
      return { day: saved.day, apps };
    }
  } catch {
    // The simulator can track usage in memory when storage is unavailable.
  }
  return { day: localDay(), apps: {} };
}

const secondsUntil = (deadline) => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

function CountdownSeconds({ deadline }) {
  const [seconds, setSeconds] = useState(() => secondsUntil(deadline));
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds(secondsUntil(deadline));
    }, 200);
    return () => window.clearInterval(timer);
  }, [deadline]);
  return <span role="timer">{seconds}s</span>;
}

function WorkCountdown({ seconds, minutes, reminderFirst }) {
  const [deadline] = useState(() => Date.now() + seconds * 1000);

  return (
    <>
      <strong>Work Mode is active</strong>
      <small>Reminder every {minutes} min</small>
      {reminderFirst && <small><CountdownSeconds deadline={deadline} /> until the next simulated reminder</small>}
    </>
  );
}

function AppPrompt({ session, minutes, usedMinutes, work, setPhase, openBreak, goHome, planWithBuddy }) {
  const { app, phase, cooldown } = session;

  if (phase === "focus") {
    const { start, end } = session.focusHours;
    return (
      <>
        <p className="simulator-eyebrow">Focus schedule</p>
        <h3>You’re in your focus hours</h3>
        <p>{app} has a focus schedule from {start} to {end}</p>
        <button className="simulator-primary" onClick={goHome}>Return to phone home</button>
        <button className="simulator-cancel" onClick={() => setPhase("open")}>Open anyway</button>
      </>
    );
  }

  if (phase === "intent") {
    return (
      <>
        <h3>What’s {app} for?</h3>
        <p>Pick a reason to help you spot your habits</p>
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
        <p>Each takes less time than one scroll</p>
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
        {ready ? <p role="status">Open {app} when you’re ready</p>
          : <p>Prototype preview · <CountdownSeconds deadline={session.cooldownUntil} /> remaining</p>}
        <button className="simulator-primary" disabled={!ready} onClick={() => setPhase("open")}>
          Continue to {app}
        </button>
        <button className="simulator-cancel" onClick={goHome}>Return to phone home</button>
      </>
    );
  }

  const reminder = {
    title: "Daily limit reached",
    text: `You’ve used ${usedMinutes} of ${minutes} minutes on ${app} today`,
    keep: `Keep using ${app}`,
    close: "Return to phone home",
  };
  if (phase === "work") {
    reminder.title = "Are you still working?";
    reminder.text = `You’ve been on ${app} for ${session.workInterval} minutes · Work hours ${work.start}–${work.end}`;
    reminder.keep = `Yes, keep using ${app}`;
    reminder.close = "No, back to my work";
  }
  if (phase === "break-ended") {
    reminder.title = "Your 5-minute break is over";
    reminder.text = "Your break time was simulated";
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

export default function PhoneSimulator({ settings, goals, schedules, showClock, openBuddy, showWindDownPreview, windDownReminder }) {
  const [session, setSession] = useState(null);
  const [clockOverride, setClockOverride] = useState("");
  const [realTime, setRealTime] = useState(currentClock);
  const [day, setDay] = useState(localDay);
  const [usage, setUsage] = useState(loadUsage);
  const [windDownPreview, setWindDownPreview] = useState(null);
  const previewOpen = !!windDownPreview && windDownPreview === windDownReminder && showWindDownPreview;
  if (windDownPreview && !previewOpen) setWindDownPreview(null);
  const simulatorTime = session?.time ?? (clockOverride || realTime);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDay(localDay());
      if (!clockOverride) setRealTime(currentClock());
    }, 10000);
    return () => window.clearInterval(timer);
  }, [clockOverride]);

  useEffect(() => {
    try {
      localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
    } catch {
      // Usage remains available for the current session.
    }
  }, [usage]);

  function recordUsage(app, minutes) {
    const today = localDay();
    setDay(today);
    setUsage((previous) => {
      const apps = previous.day === today ? { ...previous.apps } : {};
      if (minutes > 0) apps[app] = minutes;
      else delete apps[app];
      return { day: today, apps };
    });
  }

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
  const workRemindersOn = settings.on && settings.work.enabled;
  const showWorkBadges = showClock && workRemindersOn;
  const work = effectiveWorkForApp(settings.work, session?.app);
  const hasWorkReminder = (app) =>
    workRemindersOn && (globalWork ? willCheck(app) : effectiveWorkForApp(settings.work, app).enabled);
  const workEnabled = !!session && hasWorkReminder(session.app);
  const timeLeft = session ? workMinutesLeft(session.time, work) : 0;
  const workDue = workEnabled && work.every < timeLeft ? work.every : Infinity;
  const breakDue = session?.breakRemaining ?? Infinity;
  const minutes = session ? goals[session.app] : null;
  const usedMinutes = session && usage.day === day ? (usage.apps[session.app] ?? 0) : 0;
  const remainingMinutes = minutes ? Math.max(0, minutes - usedMinutes) : 0;
  const phase = session?.phase;
  if ((phase === "work" && (!workEnabled || session.workSettings !== work))
      || (phase === "limit" && (!minutes || remainingMinutes > 0))) {
    setSession({ ...session, phase: "open" });
  }

  // Each timed event advances the preview clock by its configured duration.
  useEffect(() => {
    if (!session) return;
    let delay;
    let next;

    if (phase === "cooldown") {
      delay = Math.max(0, session.cooldownUntil - Date.now());
      next = { ...session, phase: "ready" };
    } else if (phase === "open") {
      const elapsed = Math.min(workDue, breakDue);
      if (elapsed === Infinity) return;
      const breakEnds = breakDue <= workDue;
      delay = workDemoSeconds(elapsed) * 1000;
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

    const timer = window.setTimeout(() => setSession((current) => current === session ? next : current), delay);
    return () => window.clearTimeout(timer);
  }, [session, phase, workDue, breakDue, work]);

  function launch(app) {
    const time = clockOverride || currentClock();
    const focusHours = schedules[app];
    const duringFocus = focusHours && workMinutesLeft(time, focusHours) > 0;
    const level = !duringFocus && willCheck(app) ? settings.level : null;
    const phase = duringFocus ? "focus" : level === "firm" ? "cooldown" : level === "standard" ? "intent" : "open";
    const cooldown = settings.cooldownMinutes;
    const cooldownUntil = phase === "cooldown" ? Date.now() + demoSeconds(cooldown) * 1000 : null;
    setSession({ app, phase, time, focusHours, cooldown, cooldownUntil, gentle: level === "gentle" });
  }

  function goHome() {
    setSession(null);
  }

  const showPrompt = !!session && phase !== "open";
  const reachedLimit = !!minutes && remainingMinutes === 0;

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
      {showWindDownPreview && (
        <div className="simulator-clock">
          {windDownReminder ? (
            <button onClick={() => setWindDownPreview(windDownReminder)}>
              Preview Wind Down reminder · {windDownReminder}
            </button>
          ) : <span>No Wind Down reminder set</span>}
        </div>
      )}
      <div className="simulator-screen">
        {session ? (
          <div className="simulator-app" inert={showPrompt || previewOpen}>
            <button className="simulator-back" onClick={goHome}>← Phone home</button>
            <h3>{session.app}</h3>
            <p className="simulator-app-note">Simulated app{showClock || workEnabled ? ` · ${session.time}` : ""}</p>
            {(showClock || workEnabled) && (
              <div className="simulator-allowance">
                {phase === "open" && Number.isFinite(workDue) ? (
                  <WorkCountdown key={`${settings.work.mode}-${session.time}-${work.start}-${work.end}-${work.every}`}
                                 seconds={workDemoSeconds(workDue)} minutes={work.every} reminderFirst={workDue < breakDue} />
                ) : (
                  <small>{!settings.work.enabled ? "Work Mode is off"
                    : !settings.on ? "Work reminders are paused while Purpose Check is off"
                    : !workEnabled ? `Work Mode is off for ${session.app}`
                    : timeLeft === 0 ? "Outside work hours · no Work Mode reminder"
                    : workDue === Infinity ? "Work hours end before the next reminder"
                    : "Work Mode is active"}</small>
                )}
              </div>
            )}

            {session.gentle && (
              <div className="simulator-allowance">
                <strong>Purpose Check</strong>
                <small>Take a moment to check why you’re opening {session.app}</small>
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
                <strong>{remainingMinutes} min left today</strong>
                <small>{minutes} min daily goal · simulated</small>
              </div>
            )}

            <div className="simulator-mock-content" aria-hidden="true">
              <div /><span /><span /><div /><span />
            </div>

            {minutes && (
              <button className="simulator-secondary" onClick={() => {
                recordUsage(session.app, reachedLimit ? 0 : minutes);
                if (!reachedLimit) setSession({ ...session, phase: "limit" });
              }}>
                {reachedLimit ? "Reset simulated usage" : "Simulate reaching daily limit"}
              </button>
            )}
          </div>
        ) : (
          <div className="simulator-home" inert={previewOpen}>
            <h3>Phone home</h3>
            <p role="status">{showWorkBadges && DEMO_INSTALLED_APPS.some(hasWorkReminder)
              ? (globalWork ? "Open an app selected in Purpose Check to try the global schedule"
                : "Open an app with Work Mode on to try its reminders")
              : !settings.on ? "Purpose Check is off" : checkedApps.length
              ? "Tap an app with a checkmark to try Purpose Check"
              : "Choose apps in Purpose Check to test a reminder"}</p>
            <div className="simulator-app-grid">
              {DEMO_INSTALLED_APPS.map((app, index) => {
                const checked = willCheck(app);
                const workOn = showWorkBadges && hasWorkReminder(app);
                const indicator = `simulator-app-check-${index}`;
                return (
                  <button key={app} aria-label={app} aria-describedby={checked || workOn ? indicator : undefined}
                          onClick={() => launch(app)}>
                    <AppIcon app={app}>
                      {checked && <span className="simulator-icon-check">✓</span>}
                    </AppIcon>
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

        {previewOpen && (
          <div className="simulator-scrim">
            <section className="simulator-prompt" aria-label="Simulated Wind Down reminder">
              <p className="simulator-eyebrow">Wind Down · {windDownPreview}</p>
              <h3>Time to wind down</h3>
              <p>Get ready for bed and put your phone away when you’re ready</p>
              <button className="simulator-primary" onClick={() => setWindDownPreview(null)}>Dismiss</button>
            </section>
          </div>
        )}

        {showPrompt && !previewOpen && (
          <div className="simulator-scrim">
            <section className="simulator-prompt" aria-label="Simulated reminder">
              <AppPrompt session={session} minutes={minutes} usedMinutes={usedMinutes} work={work} goHome={goHome}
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
