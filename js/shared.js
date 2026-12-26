// Shared aisles: the aisle one shopper saves becomes visible to everyone who
// shops in the same store. The data lives in a small online service
// (see the backend folder). Only the aisle is sent: no name, no note.

import { state, save } from "./store.js";

// Address of the sharing service. The service only answers the live app and
// this laptop (see ALLOWED_ORIGINS in backend/worker.js), so anywhere else
// SHARED_API is empty: nothing is shared and the app works as before.
const LIVE_HOST = "akg1998.github.io";
const LIVE_API = "https://shelfscout-aisles.akshayghavale17.workers.dev";
const LOCAL_API = "http://localhost:8787"; // test service: "npm run dev" in the backend folder

const host = location.hostname;
export const SHARED_API = host === LIVE_HOST ? LIVE_API : host === "localhost" ? LOCAL_API : "";

// Sharing needs the service, the user's "share" switch and a store that is
// linked to OpenStreetMap (added with "Use my current location").
export const sharingOn = () => Boolean(SHARED_API && state.share);
export const canShare = (store) => Boolean(sharingOn() && store?.osm);

// The id this phone votes with in one store. It is a scrambled mix of a
// random secret and the store, so it differs from store to store and cannot
// be used to follow a shopper around.
async function deviceFor(storeKey) {
  if (!state.deviceSecret) {
    state.deviceSecret = toHex(crypto.getRandomValues(new Uint8Array(16)));
    save();
  }
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(state.deviceSecret + storeKey));
  return toHex(new Uint8Array(hash).slice(0, 8));
}

const toHex = (bytes) => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

// Fetch what other shoppers reported for this store and keep a copy on the
// phone, so it is there without signal. Returns true when new data arrived.
export async function loadShared(store) {
  if (!canShare(store)) return false;
  try {
    const response = await fetch(`${SHARED_API}/aisles?store=${encodeURIComponent(store.osm)}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return false;
    const { items = {} } = await response.json();
    store.shared = { items, loadedAt: Date.now() };
    save();
    return true;
  } catch {
    return false; // offline or service down: keep the copy we have
  }
}

// Report an aisle. aisle "" means "not here any more", null takes the report back.
// Reports wait in an outbox, because there is often no signal inside a store.
export function shareAisle(store, item, aisle) {
  if (!canShare(store)) return;
  state.outbox.push({ store: store.osm, item, aisle });
  save();
  sendOutbox();
}

let sending = false;

// Send the waiting reports, oldest first. Called at start and after each save.
export async function sendOutbox() {
  if (sending || !SHARED_API) return;
  sending = true;
  try {
    while (state.outbox.length) {
      const report = state.outbox[0];
      const response = await fetch(`${SHARED_API}/aisles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...report, device: await deviceFor(report.store) }),
        signal: AbortSignal.timeout(8000),
      });
      if (response.status >= 500 || response.status === 429) break; // service busy: try again later
      state.outbox.shift(); // delivered, or refused as invalid: do not send again
      save();
    }
  } catch {
    // No connection: the reports stay in the outbox.
  } finally {
    sending = false;
  }
}

// The "share" switch in My stores.
export function setSharing(on) {
  state.share = on;
  if (!on) state.outbox = [];
  save();
}
