// "Use my current location": asks the phone where it is and looks up the
// supermarkets around that point in OpenStreetMap (free, no account).
// The position is only read when the user taps the button.

import { COUNTRIES, countryInfo } from "./country.js";
import { normalize } from "./search.js";

const OVERPASS = "https://overpass-api.de/api/interpreter";
const SEARCH_RADIUS = 600; // metres

// Location needs https (or localhost) and must be allowed where the app runs.
export const canLocate =
  "geolocation" in navigator &&
  window.isSecureContext &&
  (document.featurePolicy?.allowsFeature?.("geolocation") ?? true);

export function getPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lon: position.coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

// Distance between two points in metres.
export function distance(a, b) {
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

// "EDEKA Center" -> "Edeka", "Netto Marken-Discount" -> "Netto", using the
// chains of the country the shop is in.
function chainName(tags, chains) {
  const raw = tags.brand || tags.name || "Grocery store";
  const plain = normalize(raw);
  // The longest name that fits wins: "Billa Plus" before "Billa".
  const fits = chains.filter((chain) => chain !== "Other" && plain.includes(normalize(chain)));
  return fits.sort((a, b) => b.length - a.length)[0] || raw;
}

// Supermarkets near `here`, closest first, and the country the position is
// in: { shops: [{ chain, name, osm, lat, lon, distance }], country: "at" }.
// country is "" when the position is in none of the app's countries.
export async function nearbyStores(here) {
  const point = `${here.lat.toFixed(5)},${here.lon.toFixed(5)}`;
  // Two questions in one request: the shops around, and the country around.
  const query = `[out:json][timeout:10];nwr(around:${SEARCH_RADIUS},${point})[shop=supermarket];out center tags 30;` +
    `is_in(${point})->.a;area.a["ISO3166-1"][admin_level=2];out tags;`;

  const response = await fetch(OVERPASS, {
    method: "POST",
    body: new URLSearchParams({ data: query }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Store lookup failed");
  const { elements = [] } = await response.json();

  const code = (elements.find((element) => element.type === "area")?.tags?.["ISO3166-1"] || "").toLowerCase();
  const country = COUNTRIES[code] ? code : "";
  const chains = (COUNTRIES[country] || countryInfo()).chains;

  const shops = elements
    .filter((element) => element.type !== "area")
    .map((element) => {
      const tags = element.tags || {};
      const lat = element.lat ?? element.center?.lat;
      const lon = element.lon ?? element.center?.lon;
      const street = [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(" ");
      return {
        chain: chainName(tags, chains),
        name: street || tags["addr:postcode"] || "",
        osm: `osm:${element.type}/${element.id}`, // tells two shops of the same chain apart
        lat,
        lon,
        distance: Math.round(distance(here, { lat, lon })),
      };
    })
    .filter((shop) => Number.isFinite(shop.distance))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 6);
  return { shops, country };
}
