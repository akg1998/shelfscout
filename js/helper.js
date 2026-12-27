// The search helper: for words the app has no entry for ("coconut powder",
// "besan"), an AI model at the ShelfScout service works out which product
// is meant, its German name and its store section (see "where" in
// backend/worker.js). Its answer is a suggestion and is shown as one.

import { SERVICE_API } from "./service.js";
import { country } from "./country.js";

// The helper needs the service, so it works where the service answers.
export const canHelp = Boolean(SERVICE_API);

// What the helper makes of the words: { de, en, section, sold }, or null
// when it has no answer (unknown words, no connection, the day's share used up).
// "heard" says the words came from the voice search and may be misheard.
export async function askHelper(words, heard = false) {
  try {
    const response = await fetch(`${SERVICE_API}/where`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: words, country: country(), heard }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return null;
    const answer = await response.json();
    return answer.de || answer.en ? answer : null;
  } catch {
    return null;
  }
}
