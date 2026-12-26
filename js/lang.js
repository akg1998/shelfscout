// Language: the app speaks German on a phone that is set to German and
// English on every other phone. A choice made on the About screen is saved
// on the phone and wins over the phone setting.

const KEY = "shelfscout.lang";

function savedChoice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // storage blocked: follow the phone
  }
}

const phoneLanguage = (navigator.language || "en").toLowerCase().startsWith("de") ? "de" : "en";

export const lang = ["de", "en"].includes(savedChoice()) ? savedChoice() : phoneLanguage;
export const german = lang === "de";

// Pick the text for the current language: t("Save", "Speichern").
export const t = (english, germanText) => (german ? germanText : english);

// Save the user's choice and restart the app in that language.
export function setLanguage(choice) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // Storage blocked: the choice cannot be kept.
  }
  location.reload();
}
