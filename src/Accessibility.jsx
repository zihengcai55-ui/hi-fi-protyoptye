import { useEffect, useRef, useState } from "react";
import Header from "./Header";
import { TEXT_SIZES, THEMES } from "./accessibilityPreferences";

function Options({ label, options, value, onChange }) {
  return (
    <fieldset className="access-options">
      <legend>{label}</legend>
      {Object.entries(options).map(([id, name]) => (
        <label key={id}>
          <input type="radio" name={label} checked={value === id} onChange={() => onChange(id)} />
          <span>{name}</span>
        </label>
      ))}
    </fieldset>
  );
}

export default function Accessibility({ preferences, onChange, onBack }) {
  return (
    <>
      <Header onBack={onBack} />
      <h1>Accessibility</h1>
      <section className="pc-card access-reading">
        <h2>Reading assistance</h2>
        <p>Read the current screen aloud and make keyboard focus easier to see.</p>
        <label className="work-toggle">
          <span>Enable reading assistance</span>
          <input type="checkbox" role="switch" checked={preferences.readingAssistance}
                 onChange={(event) => onChange({ readingAssistance: event.target.checked })} />
          <span className="work-switch" aria-hidden="true" />
        </label>
      </section>
      <Options label="Text size" options={TEXT_SIZES} value={preferences.textSize}
               onChange={(textSize) => onChange({ textSize })} />
      <Options label="Appearance" options={THEMES} value={preferences.theme}
               onChange={(theme) => onChange({ theme })} />
    </>
  );
}

export function ReadAloud({ contentRef }) {
  const speech = useRef(null);
  const [status, setStatus] = useState("idle");

  useEffect(() => () => {
    if (speech.current) {
      speech.current = null;
      window.speechSynthesis.cancel();
    }
  }, []);

  function speak() {
    const synthesis = window.speechSynthesis;
    if (!synthesis || typeof SpeechSynthesisUtterance !== "function") {
      setStatus("unavailable");
      return;
    }
    if (speech.current) {
      speech.current = null;
      synthesis.cancel();
      setStatus("idle");
      return;
    }
    const content = contentRef.current;
    const surface = content?.querySelector('[role="dialog"]') ?? content;
    const message = surface?.innerText.trim();
    if (!message) return;

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = document.documentElement.lang || "en";
    utterance.onend = () => {
      if (speech.current !== utterance) return;
      speech.current = null;
      setStatus("idle");
    };
    utterance.onerror = () => {
      if (speech.current !== utterance) return;
      speech.current = null;
      setStatus("unavailable");
    };
    speech.current = utterance;
    setStatus("reading");
    synthesis.speak(utterance);
  }

  return (
    <div className="access-speech">
      <button onClick={speak}>{status === "reading" ? "Stop reading" : "Read aloud"}</button>
      {status === "unavailable" && <p role="status">Read aloud is unavailable in this browser.</p>}
    </div>
  );
}
