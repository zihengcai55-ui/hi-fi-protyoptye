import { useState } from "react";
import Header from "./Header";
import WindDown from "./WindDown";
import PurposeCheck from "./PurposeCheck";
import WorkMode from "./WorkMode";
import AttentionMap from "./AttentionMap";
import DailyGoal from "./DailyGoal";
import BuddySystem from "./BuddySystem";
import BuddyHome from "./BuddyHome";
import Together from "./Together";
import PatternMap from "./PatternMap";
import ActivityDetails from "./ActivityDetails";
import { APPS, DEFAULT_WORK } from "./constants";
import "./App.css";

// ---- Placeholder data (replace with real data later) ----
const NIGHTS = [
  { day: "Mon", min: 52 },
  { day: "Tue", min: 40 },
  { day: "Wed", min: 45 },
  { day: "Thu", min: 25 },
  { day: "Fri", min: 18 },
  { day: "Sat", min: 30 },
  { day: "Sun", min: 35 },
];

const STUBS = {
  schedule: { title: "Focus schedule", text: "Choose the hours you want to stay off your apps." },
};

// ---- Components ----
function Chart({ selected, onSelect }) {
  const W = 330, H = 118, left = 22, right = 22, top = 12, base = 74, max = 60;
  const step = (W - left - right) / (NIGHTS.length - 1);
  const pts = NIGHTS.map((n, i) => ({
    x: left + i * step,
    y: base - (n.min / max) * (base - top),
  }));

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img"
         aria-label="Minutes later than planned over the last 7 nights">
      <line x1="0" x2={W} y1={base + 12} y2={base + 12}
            stroke="currentColor" strokeOpacity=".5" strokeDasharray="3 4" />
      <text x="0" y={base + 6} fontSize="11" fill="currentColor" fillOpacity=".8">0 min</text>
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => {
        const on = i === selected;
        return (
          <g key={NIGHTS[i].day} className="pt" tabIndex={0} role="button"
             aria-label={`${NIGHTS[i].day}: ${NIGHTS[i].min} minutes later than planned`}
             onClick={() => onSelect(i)}
             onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(i))}>
            <circle cx={p.x} cy={p.y} r="18" fill="transparent" />
            <circle cx={p.x} cy={p.y} r={on ? 6 : 4.5}
                    fill={on ? "currentColor" : "var(--blue-bg)"}
                    stroke="currentColor" strokeWidth="2" />
            <text x={p.x} y={base + 34} textAnchor="middle" fontSize="12"
                  fontWeight={on ? 700 : 500} fill="currentColor" fillOpacity={on ? 1 : 0.8}>
              {NIGHTS[i].day}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Home({ go }) {
  const [selected, setSelected] = useState(NIGHTS.length - 1); // Sunday by default
  const n = NIGHTS[selected];
  const isLast = selected === NIGHTS.length - 1;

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
        <div className="big">{n.min >= 0 ? "+" : "−"}{Math.abs(n.min)} min</div>
        <p className="sub">
          {isLast ? "Later than planned last night" : `Later than planned on ${n.day} night`}
        </p>
        <p className="last">Last 7 nights</p>
        <Chart selected={selected} onSelect={setSelected} />
        <hr className="divider" />
        <button className="details" onClick={() => go("details")}>View details →</button>
      </section>

      <button className="row purple" onClick={() => go("winddown")}>
        <div><h4>Wind Down</h4><p>Set a bedtime reminder.</p></div>
        <span className="chev">›</span>
      </button>
      <button className="row green" onClick={() => go("buddy")}>
        <div><h4>Buddy System</h4><p>Share progress with a friend.</p></div>
        <span className="chev">›</span>
      </button>
    </>
  );
}

const STUB_BACK = { schedule: "goal" };

function Stub({ screen, go }) {
  const s = STUBS[screen];
  return (
    <>
      <Header onBack={() => go(STUB_BACK[screen] ?? "home")} />
      <div className="stub">
        <h2>{s.title}</h2>
        <p>{s.text}</p>
        <p>This screen is the next one to design.</p>
      </div>
    </>
  );
}

// ---- App: decides which screen to show, and holds the settings ----
const INITIAL_SETTINGS = {
  on: true,
  apps: ["Instagram"],
  level: "standard",
  work: Object.fromEntries(APPS.map((a) => [a, { ...DEFAULT_WORK }])), // hours + interval per app
};

export default function App() {
  const [screen, setScreen] = useState("home");
  const [reminder, setReminder] = useState("23:20"); // saved Wind Down time
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [goals, setGoals] = useState({}); // daily limit in minutes, per app
  const [week, setWeek] = useState(0);          // Weekly Pattern: 0 = this week
  const [activity, setActivity] = useState(null); // the cell or day that was tapped
  const [goalFrom, setGoalFrom] = useState("details"); // where the goal screen's Back button returns to
  const [buddy, setBuddy] = useState({ invited: false, share: false, left: 1, plan: null }); // sharing starts off

  const update = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const setWork = (app, patch) =>
    setSettings((s) => ({ ...s, work: { ...s.work, [app]: { ...s.work[app], ...patch } } }));

  const updateBuddy = (patch) => setBuddy((b) => ({ ...b, ...patch }));

  // Move to another screen (remembers where the goal screen was opened from)
  const go = (to) => {
    if (to === "goal") setGoalFrom(screen);
    setScreen(to);
  };

  let content;
  if (screen === "home") content = <Home go={go} />;
  else if (screen === "purpose") content = <PurposeCheck settings={settings} update={update} go={go} />;
  else if (screen === "workmode") content = <WorkMode settings={settings} setWork={setWork} go={go} />;
  else if (screen === "details") content = <AttentionMap go={go} />;
  else if (screen === "goal")
    content = <DailyGoal back={goalFrom} goals={goals} onSave={(app, m) => setGoals((g) => ({ ...g, [app]: m }))} go={go} />;
  else if (screen === "buddyhome") content = <BuddyHome buddy={buddy} update={updateBuddy} go={go} />;
  else if (screen === "together") content = <Together buddy={buddy} update={updateBuddy} go={go} />;
  else if (screen === "buddy")
    content = <BuddySystem buddy={buddy} update={updateBuddy} go={go} />;
  else if (screen === "pattern")
    content = <PatternMap week={week} setWeek={setWeek} selected={activity} goals={goals} go={go}
                          open={(sel) => { setActivity(sel); setScreen("activity"); }} />;
  else if (screen === "activity" && activity) content = <ActivityDetails sel={activity} go={go} />;
  else if (screen === "winddown")
    content = <WindDown reminder={reminder} onSave={setReminder} onBack={() => setScreen("home")} />;
  else content = <Stub screen={screen} go={go} />;

  return <main className="phone">{content}</main>;
}