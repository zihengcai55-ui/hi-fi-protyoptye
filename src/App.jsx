import { useEffect, useState } from "react";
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

function Home({ go, nights, selectedNight, setSelectedNight }) {
  const night = nights[selectedNight];
  const nightLabel = selectedNight === nights.length - 1 ? "Last night" : `${night.day} night`;

  return (
    <>
      <Header onBack={() => {}} />
      <h1>Screen Wellbeing</h1>

      <section className="purpose">
        <div>
          <h2>Purpose Check</h2>
          <p>Pause before opening apps.</p>
        </div>
        <button className="quick" onClick={() => go("purpose")}>
          Quick setup
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </section>

      <section className="map">
        <h3>Attention Map</h3>
        <div className="big">{night.min > 0 ? `+${night.min} min` : "On time"}</div>
        <p className="sub">{nightLabel} · last phone use past planned bedtime</p>
        <p className="last">Last 7 nights</p>
        <Chart nights={nights} selected={selectedNight} onSelect={setSelectedNight} />
        <hr className="divider" />
        <button className="details" onClick={() => go("details")}>View details →</button>
      </section>

      <button className="row purple" onClick={() => go("winddown")}>
        <div><h4>Wind Down</h4><p>A reminder to get ready for bed.</p></div>
        <span className="chev">›</span>
      </button>
      <button className="row green" onClick={() => go("buddy")}>
        <div><h4>Buddy System</h4><p>Share progress with a friend.</p></div>
        <span className="chev">›</span>
      </button>
    </>
  );
}

// ---- App: decides which screen to show, and holds the settings ----
const INITIAL_SETTINGS = {
  on: true,
  apps: [],
  level: "standard",
  cooldownMinutes: 1,
  work: DEFAULT_WORK,
};

const PURPOSE_SETTINGS_KEY = "screen-wellbeing:purpose-check";
const validClock = (value) => typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

const FOCUS_SCHEDULES_KEY = "screen-wellbeing:focus-schedules";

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
  if (validWork(saved)) return { ...saved, enabled: saved.enabled === true };

  // Older prototypes stored schedules per app. Prefer an enabled selected app,
  // then a selected app with customized hours or interval.
  const entries = Object.entries(saved ?? {}).filter(([app, work]) =>
    DEMO_INSTALLED_APPS.includes(app) && validWork(work)
  );
  const customized = ([, work]) => work.start !== DEFAULT_WORK.start
    || work.end !== DEFAULT_WORK.end || work.every !== DEFAULT_WORK.every;
  const selected = entries.filter(([app]) => apps.includes(app));
  const entry = selected.find(([, work]) => work.enabled)
    ?? selected.find(customized)
    ?? entries.find(([, work]) => work.enabled)
    ?? entries.find(customized);

  return entry ? { ...entry[1], enabled: entry[1].enabled === true } : DEFAULT_WORK;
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
  const [reminder, setReminder] = useState("23:20"); // saved Wind Down time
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

  const update = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const setWork = (patch) =>
    setSettings((s) => ({ ...s, work: { ...s.work, ...patch } }));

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
  if (screen === "home") content = <Home go={go} nights={nights} selectedNight={selectedNight} setSelectedNight={setSelectedNight} />;
  else if (screen === "purpose") content = <PurposeCheck settings={settings} update={update} go={go} />;
  else if (screen === "workmode") content = <WorkMode settings={settings} setWork={setWork} go={go} />;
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
    content = <WindDown reminder={reminder} onSave={setReminder} onBack={() => setScreen("home")} />;
  else content = <Home go={go} nights={nights} selectedNight={selectedNight} setSelectedNight={setSelectedNight} />;

  return (
    <div className="prototype-layout">
      <main className="phone">{content}</main>
      <PhoneSimulator settings={settings} goals={goals} schedules={focusSchedules}
                      showClock={screen === "workmode" || screen === "schedule"}
                      openBuddy={() => go("together")} />
    </div>
  );
}
