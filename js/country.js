// Which country the user shops in: Germany, Austria or Switzerland. The app
// uses it for the chains to choose from, the words on shelf labels (Quark is
// Topfen in Austria), the product photos and a few tips.
//
// How the country is found, in this order:
//   1. what the user chose on the About screen
//   2. where the phone is, read from its time zone (nothing is sent for that)
//   3. the region in the phone's language ("de-AT", "fr-CH")
//   4. otherwise Germany
// When the user looks up stores by location, the real position can correct
// the guess for this visit (see locate.js).

import { CHAINS, OFFERS } from "./data.js";

const KEY = "shelfscout.country";

// For each country: its names, its tag in the product database (Open Food
// Facts), the chains to choose from (the first eight show as buttons), their
// weekly-offer pages, and the word the database uses for each chain's shops.
export const COUNTRIES = {
  de: {
    en: "Germany", de: "Deutschland", database: "en:germany",
    chains: CHAINS,
    offers: OFFERS,
    shopWords: {
      "Edeka": "edeka", "Rewe": "rewe", "Lidl": "lidl", "Aldi Süd": "aldi", "Aldi Nord": "aldi", "Penny": "penny",
      "Netto": "netto", "Kaufland": "kaufland", "Norma": "norma", "tegut": "tegut", "Globus": "globus",
    },
  },
  at: {
    en: "Austria", de: "Österreich", database: "en:austria",
    chains: ["Billa", "Billa Plus", "Spar", "Hofer", "Lidl", "Penny", "MPreis", "Unimarkt", "Other"],
    offers: {
      "Billa": "https://www.billa.at/",
      "Billa Plus": "https://www.billa.at/",
      "Spar": "https://www.spar.at/",
      "Hofer": "https://www.hofer.at/",
      "Lidl": "https://www.lidl.at/",
      "Penny": "https://www.penny.at/",
      "MPreis": "https://www.mpreis.at/",
      "Unimarkt": "https://www.unimarkt.at/",
    },
    shopWords: { "Billa": "billa", "Billa Plus": "billa", "Spar": "spar", "Hofer": "hofer", "Lidl": "lidl", "Penny": "penny", "MPreis": "mpreis", "Unimarkt": "unimarkt" },
  },
  ch: {
    en: "Switzerland", de: "Schweiz", database: "en:switzerland",
    chains: ["Migros", "Coop", "Denner", "Aldi Suisse", "Lidl", "Volg", "Spar", "Other"],
    offers: {
      "Migros": "https://www.migros.ch/",
      "Coop": "https://www.coop.ch/",
      "Denner": "https://www.denner.ch/de/aktionen",
      "Aldi Suisse": "https://www.aldi-suisse.ch/",
      "Lidl": "https://www.lidl.ch/",
      "Volg": "https://www.volg.ch/",
      "Spar": "https://www.spar.ch/",
    },
    shopWords: { "Migros": "migros", "Coop": "coop", "Denner": "denner", "Aldi Suisse": "aldi", "Lidl": "lidl", "Volg": "volg", "Spar": "spar" },
  },
};

function savedChoice() {
  try {
    return localStorage.getItem(KEY) || "";
  } catch {
    return ""; // storage is blocked: guess instead
  }
}

function guess() {
  let zone = "";
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    // very old browser: no time zone
  }
  if (zone === "Europe/Vienna") return "at";
  if (zone === "Europe/Zurich") return "ch";
  const region = (navigator.language || "").toUpperCase().split("-")[1];
  if (region === "AT") return "at";
  if (region === "CH") return "ch";
  return "de";
}

let chosen = savedChoice();
let current = COUNTRIES[chosen] ? chosen : guess();

// The country code in use ("de", "at" or "ch") and everything known about it.
export const country = () => current;
export const countryInfo = () => COUNTRIES[current];
// True when the user picked the country by hand; then nothing overrides it.
export const userChoseCountry = () => Boolean(COUNTRIES[chosen]);

// Switch country. A choice by the user is remembered; a correction from the
// phone's position (keep = false) only lasts for this visit.
export function setCountry(code, keep = true) {
  if (!COUNTRIES[code]) return;
  current = code;
  if (!keep) return;
  chosen = code;
  try {
    localStorage.setItem(KEY, code);
  } catch {
    // Storage is blocked: the choice lasts for this visit only.
  }
}
