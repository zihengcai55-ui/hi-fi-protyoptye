import "./Details.css";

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

export default function AttentionMap({ night, go }) {
  return (
    <>
      <BackLink label="Home" onClick={() => go("home")} />
      <h1 className="am-title">Attention Map</h1>

      <section className="map am-card">
        <p className="am-kicker">{night.nightLabel}</p>
        <div className="big">{night.min > 0 ? `+${night.min} min` : "On time"}</div>
        <p className="sub">Last phone use past planned bedtime</p>

        <dl className="am-list ruled">
          <div><dt>Planned bedtime</dt><dd>{night.planned}</dd></div>
          <div><dt>Last phone use</dt><dd>{night.lastUse ?? "—"}</dd></div>
        </dl>

        <p className="am-kicker spaced">App activity after planned bedtime</p>
        <dl className="am-list">
          {night.apps.map((a) => (
            <div key={a.name}><dt>{a.name}</dt><dd>{a.min} min</dd></div>
          ))}
        </dl>
      </section>

      <button className="cta dark" onClick={() => go("pattern")}>
        View weekly app activity <span aria-hidden="true">›</span>
      </button>
      <button className="cta outline" onClick={() => go("goal")}>
        Set Focus Goal <span aria-hidden="true">›</span>
      </button>
    </>
  );
}
