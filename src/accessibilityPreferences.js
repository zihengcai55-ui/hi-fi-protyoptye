export const THEMES = { system: "Follow system", light: "Light", dark: "Dark" };
export const TEXT_SIZES = { standard: "Standard", large: "Large", extraLarge: "Extra large" };
const PREFERENCES_KEY = "screen-wellbeing:accessibility";

export function loadAccessibility() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(PREFERENCES_KEY));
  } catch {
    // The default preferences also work without browser storage.
  }
  return {
    theme: Object.hasOwn(THEMES, saved?.theme) ? saved.theme : "system",
    textSize: Object.hasOwn(TEXT_SIZES, saved?.textSize) ? saved.textSize : "standard",
    readingAssistance: saved?.readingAssistance === true,
  };
}

export function saveAccessibility(preferences) {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  } catch {
    // Preferences still apply to the current session.
  }
}
