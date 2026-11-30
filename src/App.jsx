import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Accessibility, { ReadAloud } from "./Accessibility";
import { loadAccessibility, saveAccessibility } from "./accessibilityPreferences";
import AppPicker from "./AppPicker";
import Header from "./Header";
import WindDown from "./WindDown";
import PurposeCheck from "./PurposeCheck";
import WorkMode from "./WorkMode";
import AttentionMap from "./AttentionMap";
import DailyGoal from "./DailyGoal";
import FocusSchedule from "./FocusSchedule";
import BuddySystem from "./BuddySystem";
import BuddyHome from "./BuddyHome";
import Together from "./Together";
import PatternMap from "./PatternMap";
import ActivityDetails from "./ActivityDetails";
import PhoneSimulator from "./PhoneSimulator";
import { DEFAULT_WORK, DEMO_INSTALLED_APPS, LEVELS } from "./constants";
import { workForApp } from "./workHours";
import { dayDate, recentNights } from "./patternData";
import "./App.css";

// ---- Components ----
function Chart({ nights, selected, onSelect }) {
  const W = 330, H = 112, left = 37, right = 20, top = 12, base = 79;
  const max = Math.max(60, ...nights.map((night) => night.min));
  const step = (W - left - right) / (nights.length - 1);
  const pts = nights.map((n, i) => ({
    x: left + i * step,
    y: base - (n.min / max) * (base - top),
  }));

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="group"
         aria-label="Minutes past bedtime over the last seven nights">
      <line x1={left - 5} x2={W} y1={base} y2={base}
            stroke="currentColor" strokeOpacity=".5" strokeDasharray="3 4" />
      <text x="0" y={base + 4} fontSize="11" fill="currentColor" fillOpacity=".8">0 min</text>
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => {
        const on = i === selected;
        return (
          <g key={nights[i].label} className="pt" tabIndex={0} role="button" aria-pressed={on}
             aria-label={`${nights[i].label}: ${nights[i].min} minutes past bedtime`}
             onClick={() => onSelect(i)}
             onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(i))}>
            <circle cx={p.x} cy={p.y} r="18" fill="transparent" />
            <circle cx={p.x} cy={p.y} r={on ? 6 : 4.5}
                    fill={on ? "currentColor" : "var(--blue-bg)"}
                    stroke="currentColor" strokeWidth="2" />
            <text x={p.x} y={base + 23} textAnchor="middle" fontSize="12"
                  fontWeight={on ? 700 : 500} fill="currentColor" fillOpacity={on ? 1 : 0.8}>
              {nights[i].day}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function HomeIcon({ name }) {
  return (
    <svg className="home-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <use href={`${import.meta.env.BASE_URL}icons.svg#${name}-icon`} />
    </svg>
  );
}

function Home({ go, nights, selectedNight, setSelectedNight, purposeApps, saveQuickSetup }) {
  const [draftApps, setDraftApps] = useState(null);
  const quickSetupButton = useRef(null);
  const night = nights[selectedNight];
  const nightLabel = selectedNight === nights.length - 1 ? "Last night" : `${night.day} night`;

  function closeQuickSetup() {
    setDraftApps(null);
    quickSetupButton.current?.focus();
  }

  function toggleDraftApp(app) {
    setDraftApps((selected) => selected.includes(app)
      ? selected.filter((name) => name !== app)
      : [...selected, app]);
  }

  return (
    <>
      <Header action={(
        <button className="access-link" onClick={() => go("accessibility")}>
          <HomeIcon name="accessibility" />
          <span>Accessibility</span>
        </button>
      )} />
      <h1>Screen Wellbeing</h1>

      <section className="purpose home-card" aria-label="Purpose Check">
        <button className="purpose-primary" onClick={() => go("purpose")}>
          <span>
            <strong className="home-icon-label"><HomeIcon name="purpose-check" />Purpose Check</strong>
            <small>Pause before opening apps.</small>
          </span>
        </button>
        <button className="purpose-quick" ref={quickSetupButton} aria-haspopup="dialog"
                aria-expanded={draftApps !== null} onClick={() => setDraftApps(purposeApps)}>
          Quick setup
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </section>

      <section className="map home-card">
        <h3 className="home-icon-label"><HomeIcon name="attention-map" />Attention Map</h3>
        <div className="big">{night.min > 0 ? `+${night.min} min` : "On time"}</div>
        <p className="sub">{nightLabel} · last phone use past planned bedtime</p>
        <p className="last">Last 7 nights</p>
        <Chart nights={nights} selected={selectedNight} onSelect={setSelectedNight} />
        <hr className="divider" />
        <button className="details" onClick={() => go("details")}>View details →</button>
      </section>

      <button className="row purple home-card" onClick={() => go("winddown")}>
        <div>
          <h4 className="home-icon-label"><HomeIcon name="wind-down" />Wind Down</h4>
          <p>A reminder to get ready for bed.</p>
        </div>
        <span className="chev">›</span>
      </button>
      <button className="row green home-card" onClick={() => go("buddy")}>
        <div>
          <h4 className="home-icon-label"><HomeIcon name="buddy-system" />Buddy System</h4>
          <p>Share progress with a friend.</p>
        </div>
        <span className="chev">›</span>
      </button>

      {draftApps && (
        <AppPicker title="Quick setup" introText="Choose apps to enable Purpose Check at the default Standard level."
                   multiple selected={draftApps} onPick={toggleDraftApp} onClose={closeQuickSetup}
                   actionLabel="Enable Purpose Check" onApply={() => saveQuickSetup(draftApps)} />
      )}
    </>
  );
}

// ---- App: decides which screen to show, and holds the settings ----
const DEFAULT_GLOBAL_WORK = { ...DEFAULT_WORK, enabled: true };
const INITIAL_SETTINGS = {
  on: true,
  apps: [],
  level: "standard",
  cooldownMinutes: 1,
  work: { enabled: false, mode: "global", global: DEFAULT_GLOBAL_WORK, byApp: {} },
};

const PURPOSE_SETTINGS_KEY = "screen-wellbeing:purpose-check";
const validClock = (value) => typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

const FOCUS_SCHEDULES_KEY = "screen-wellbeing:focus-schedules";
const WIND_DOWN_KEY = "screen-wellbeing:wind-down";
const DEFAULT_WIND_DOWN = "23:20";

function loadWindDown() {
  try {
    const saved = localStorage.getItem(WIND_DOWN_KEY);
    if (saved === null) return DEFAULT_WIND_DOWN;
    const reminder = JSON.parse(saved);
    if (reminder === null || validClock(reminder)) return reminder;
  } catch {
    // Use the default if storage cannot be read.
  }
  return DEFAULT_WIND_DOWN;
}

function loadFocusSchedules() {
  try {
    const saved = JSON.parse(localStorage.getItem(FOCUS_SCHEDULES_KEY));
    return Object.fromEntries(Object.entries(saved ?? {}).filter(([app, hours]) =>
      DEMO_INSTALLED_APPS.includes(app) && validClock(hours?.start) && validClock(hours?.end)
      && hours.start !== hours.end
    ));
  } catch {
    return {};
  }
}

function validWork(work) {
  return work && validClock(work.start) && validClock(work.end)
    && Number.isInteger(work.every) && work.every >= 1 && work.every <= 1439;
}

function loadWork(saved, apps) {
  if (validWork(saved)) {
    // The shared schedule used the Purpose Check app list as its scope.
    const { start, end, every } = saved;
    return {
      enabled: saved.enabled === true,
      mode: saved.enabled === true || apps.length > 0 ? "perApp" : "global",
      global: { start, end, every, enabled: true },
      byApp: Object.fromEntries(apps.map((app) => [app, { start, end, every, enabled: true }])),
    };
  }

  // Preserve schedules saved by both versions that use per-app rules.
  const byApp = Object.fromEntries(Object.entries(saved?.byApp ?? saved ?? {})
    .filter(([app, work]) => DEMO_INSTALLED_APPS.includes(app) && validWork(work))
    .map(([app, { start, end, every, enabled }]) => [app, { start, end, every, enabled: enabled === true }]));
  const enabled = typeof saved?.enabled === "boolean" ? saved.enabled : Object.values(byApp).some((work) => work.enabled);
  const mode = saved?.mode ?? (enabled || Object.keys(byApp).length > 0 ? "perApp" : "global");
  const global = validWork(saved?.global)
    ? { ...saved.global, enabled: true }
    : DEFAULT_GLOBAL_WORK;
  return { enabled, mode: mode === "perApp" ? "perApp" : "global", global, byApp };
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(PURPOSE_SETTINGS_KEY));
    if (!saved) return INITIAL_SETTINGS;
    const apps = Array.isArray(saved.apps)
      ? DEMO_INSTALLED_APPS.filter((app) => saved.apps.includes(app)) : INITIAL_SETTINGS.apps;
    return {
      ...INITIAL_SETTINGS,
      on: typeof saved.on === "boolean" ? saved.on : INITIAL_SETTINGS.on,
      apps,
      level: LEVELS.some((level) => level.id === saved.level) ? saved.level : INITIAL_SETTINGS.level,
      cooldownMinutes: Number.isSafeInteger(saved.cooldownMinutes) && saved.cooldownMinutes > 0
        ? saved.cooldownMinutes : INITIAL_SETTINGS.cooldownMinutes,
      work: loadWork(saved.work, apps),
    };
  } catch {
    return INITIAL_SETTINGS;
  }
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [accessibility, setAccessibility] = useState(loadAccessibility);
  const screenContent = useRef(null);
  const previousScreen = useRef(screen);
  const [reminder, setReminder] = useState(loadWindDown);
  const [settings, setSettings] = useState(loadSettings);
  const [goals, setGoals] = useState({}); // daily limit in minutes, per app
  const [goalApp, setGoalApp] = useState(null);
  const [goalDraft, setGoalDraft] = useState(null);
  const [focusSchedules, setFocusSchedules] = useState(loadFocusSchedules);
  const [togetherFrom, setTogetherFrom] = useState("buddyhome");
  const [nights] = useState(recentNights);
  const [selectedNight, setSelectedNight] = useState(nights.length - 1);
  const night = nights[selectedNight];
  const [week, setWeek] = useState(0);          // Weekly Pattern: 0 = this week
  const [activity, setActivity] = useState(null); // the cell or day that was tapped
  const [goalFrom, setGoalFrom] = useState("details"); // where the goal screen's Back button returns to
  const [buddy, setBuddy] = useState({ invited: false, share: false, left: 1, plan: null }); // sharing starts off

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = accessibility.theme;
    root.dataset.textSize = accessibility.textSize;
    root.toggleAttribute("data-reading-assistance", accessibility.readingAssistance);
    saveAccessibility(accessibility);
  }, [accessibility]);

  useLayoutEffect(() => {
    const navigated = previousScreen.current !== screen;
    previousScreen.current = screen;
    if (!navigated || !accessibility.readingAssistance) return;
    const heading = screenContent.current?.querySelector("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }, [screen, accessibility.readingAssistance]);

  const { on, apps, level, cooldownMinutes, work } = settings;
  useEffect(() => {
    try {
      localStorage.setItem(PURPOSE_SETTINGS_KEY, JSON.stringify({ on, apps, level, cooldownMinutes, work }));
    } catch {
      // Settings still work for the current session when storage is unavailable.
    }
  }, [on, apps, level, cooldownMinutes, work]);

  useEffect(() => {
    try {
      localStorage.setItem(FOCUS_SCHEDULES_KEY, JSON.stringify(focusSchedules));
    } catch {
      // Schedules are still available in the current session.
    }
  }, [focusSchedules]);

  function updateWindDown(time) {
    setReminder(time);
    try {
      localStorage.setItem(WIND_DOWN_KEY, JSON.stringify(time));
    } catch {
      // The updated reminder is still available for the current session.
    }
  }

  const update = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const updateWork = (patch) =>
    setSettings((s) => ({ ...s, work: { ...s.work, ...patch } }));
  const updateWorkSchedule = (app, patch) =>
    setSettings((s) => {
      const work = s.work;
      return {
        ...s,
        work: app === null
          ? { ...work, global: { ...work.global, ...patch } }
          : { ...work, byApp: { ...work.byApp, [app]: { ...workForApp(work, app), ...patch } } },
      };
    });

  const updateBuddy = (patch) => setBuddy((b) => ({ ...b, ...patch }));

  const activeGoal = goalApp ? { app: goalApp, minutes: goals[goalApp] } : null;

  function saveGoal(app, minutes) {
    setGoals((previous) => ({ ...previous, [app]: minutes }));
    setGoalApp(app);
  }

  // Move to another screen (remembers where the goal screen was opened from)
  const go = (to) => {
    if (to === "goal" && screen !== "schedule") {
      setGoalFrom(screen);
      setGoalDraft(null);
    }
    if (to === "pattern" && screen === "details") setWeek(night.date < dayDate(0, 0) ? -1 : 0);
    if (to === "together") setTogetherFrom(screen);
    setScreen(to);
  };

  let content;
  if (screen === "accessibility")
    content = <Accessibility preferences={accessibility}
                             onChange={(patch) => setAccessibility((current) => ({ ...current, ...patch }))}
                             onBack={() => go("home")} />;
  else if (screen === "purpose") content = <PurposeCheck settings={settings} update={update} go={go} />;
  else if (screen === "workmode")
    content = <WorkMode work={work} purposeApps={apps} purposeOn={on}
                        updateWork={updateWork} updateSchedule={updateWorkSchedule} go={go} />;
  else if (screen === "details") content = <AttentionMap night={night} go={go} />;
  else if (screen === "goal")
    content = <DailyGoal back={goalFrom} goals={goals} initialApp={goalDraft?.app ?? goalApp ?? undefined}
                         initialLimit={goalDraft?.limit} onSave={saveGoal} go={go}
                         onSchedule={(app, limit) => { setGoalDraft({ app, limit }); go("schedule"); }} />;
  else if (screen === "schedule")
    content = <FocusSchedule initialApp={goalDraft?.app} schedules={focusSchedules} onBack={() => go("goal")}
                             onSave={(app, hours) => setFocusSchedules((previous) => ({ ...previous, [app]: hours }))}
                             onRemove={(app) => setFocusSchedules((previous) =>
                               Object.fromEntries(Object.entries(previous).filter(([name]) => name !== app))
                             )} />;
  else if (screen === "buddyhome") content = <BuddyHome buddy={buddy} update={updateBuddy} go={go} />;
  else if (screen === "together") content = <Together buddy={buddy} update={updateBuddy} go={go} back={togetherFrom} />;
  else if (screen === "buddy")
    content = <BuddySystem buddy={buddy} update={updateBuddy} go={go} />;
  else if (screen === "pattern")
    content = <PatternMap week={week} setWeek={setWeek} selected={activity} activeGoal={activeGoal} selectedNight={night.date} go={go}
                          open={(sel) => { setActivity(sel); setScreen("activity"); }} />;
  else if (screen === "activity" && activity) content = <ActivityDetails sel={activity} go={go} />;
  else if (screen === "winddown")
    content = <WindDown reminder={reminder} defaultTime={DEFAULT_WIND_DOWN} onSave={updateWindDown}
                        onCancel={() => updateWindDown(null)} onBack={() => setScreen("home")} />;
  else content = <Home go={go} nights={nights} selectedNight={selectedNight} setSelectedNight={setSelectedNight}
                       purposeApps={apps} saveQuickSetup={(selected) => update({ apps: selected, on: true, level: "standard" })} />;

  return (
    <div className="prototype-layout">
      <main className="phone">
        {accessibility.readingAssistance && <ReadAloud key={screen} contentRef={screenContent} />}
        <div ref={screenContent}>{content}</div>
      </main>
      <PhoneSimulator settings={settings} goals={goals} schedules={focusSchedules}
                      showClock={screen === "workmode" || screen === "schedule"}
                      openBuddy={() => go("together")} />
    </div>
  );
}
