import "./Details.css";

// Placeholder data for last night (replace with real data later)
const LAST_NIGHT = {
  day: "Sunday",
  planned: "23:00",
  late: 35, // minutes later than planned
  apps: [
    { name: "Instagram", min: 20 },
    { name: "YouTube", min: 15 },
  ],
};

const pad = (n) => String(n).padStart(2, "0");

// "23:00" + 35 minutes -> "23:35"
function addMinutes(time, mins) {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + mins;
  return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
}

export function BackLink({ label, onClick }) {
  return (
    <button className="textback" onClick={onClick}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
      {label}
    </button>
  );
}

export default function AttentionMap({ go }) {
  const n = LAST_NIGHT;
  return (
    <>
      <BackLink label="Home" onClick={() => go("home")} />
      <h1 className="am-title">Attention Map</h1>

      <section className="map am-card">
        <p className="am-kicker">Last night · {n.day}</p>
        <div className="big">+{n.late} min</div>
        <p className="sub">Later than planned</p>

        <dl className="am-list ruled">
          <div><dt>Planned bedtime</dt><dd>{n.planned}</dd></div>
          <div><dt>Last phone use</dt><dd>{addMinutes(n.planned, n.late)}</dd></div>
        </dl>

        <p className="am-kicker spaced">App activity after planned bedtime</p>
        <dl className="am-list">
          {n.apps.map((a) => (
            <div key={a.name}><dt>{a.name}</dt><dd>{a.min} min</dd></div>
          ))}
        </dl>
      </section>

      <button className="cta dark" onClick={() => go("pattern")}>
        View My Pattern <span aria-hidden="true">›</span>
      </button>
      <button className="cta outline" onClick={() => go("goal")}>
        Set Focus Goal <span aria-hidden="true">›</span>
      </button>
    </>
  );
}
