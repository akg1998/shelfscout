// Anonymous usage counts: they show whether ShelfScout is used and what
// people cannot find. A count is one kind and one label, for example
// "product" + "fresh-yeast". The service only adds 1 to that day's total
// (see backend/worker.js). No cookie and no id is sent, so nothing tells one
// visitor from another.
//
//   open     de | en                the app was opened, and in which language
//   page     en/dates               a page made for Google was opened
//   product  fresh-yeast            a product was looked at in the app
//   search   found | missed         a search gave results or none
//   miss     the words typed        what the search could not find
//   store    Edeka                  the chain of a store that was added
//   aisle    saved | confirmed      an aisle was saved or confirmed

import { SERVICE_API } from "./service.js";

// The user's choice is kept on its own, like the language (see lang.js).
const KEY = "shelfscout.count";

// Browsers can tell sites that their user does not want to be tracked.
// These counts follow nobody, but we respect the wish anyway.
export const browserSaysNo = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";

function switchedOff() {
  try {
    return localStorage.getItem(KEY) === "off";
  } catch {
    return false; // storage is blocked: the default applies
  }
}

export const countingOn = () => Boolean(SERVICE_API) && !browserSaysNo && !switchedOff();

// The switch on the About screen.
export function setCounting(on) {
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
  } catch {
    // Storage is blocked: the choice cannot be kept.
  }
}

// Each kind and label counts once per visit, however often it happens.
const sent = new Set();

export function count(kind, label) {
  const key = kind + " " + label;
  if (!countingOn() || sent.has(key)) return;
  sent.add(key);
  // "keepalive" lets the count finish even when the user leaves the page.
  fetch(`${SERVICE_API}/count`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, label }),
    keepalive: true,
  }).catch(() => {}); // offline or service down: this count is simply lost
}
