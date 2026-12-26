// Everything the user saves (their stores, the spots they found, the shopping
// list) is kept on the device in localStorage. No account, no server.

import { t } from "./lang.js";

const KEY = "shelfscout.v1";

const EMPTY = {
  stores: [],          // [{ id, chain, name, lat, lon, osm, aisles: {sectionId: "7"}, aisleAt: {sectionId: time},
                       //    spots: {productId: {aisle, note, at: time}},
                       //    shared: { items: {"p:eggs": {aisle, votes, at}}, loadedAt } }]
                       //    osm = OpenStreetMap id of the shop; only such stores can share aisles
  activeStoreId: null, // the store you are shopping in right now
  list: [],            // [{ id, productId, sec, text, done }]  (sec = area of an online product)
  custom: [],          // products the user added: [{ id, en, de, sec, aka }]
  moved: {},           // corrections: { productId: sectionId } "in my store this is in another area"
  recent: [],          // last opened product ids
  seenIntro: false,    // the first-visit tutorial was shown
  share: true,         // share saved aisles with other shoppers (see shared.js)
  deviceSecret: "",    // random secret behind the anonymous voting ids
  outbox: [],          // aisle reports waiting for a connection
};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === "object") return { ...structuredClone(EMPTY), ...saved };
  } catch {
    // Storage blocked or data unreadable: start fresh, keep the app working.
  }
  return structuredClone(EMPTY);
}

export const state = load();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked. The app still works for this visit.
  }
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ---- Stores ---------------------------------------------------------------

export function activeStore() {
  return state.stores.find((store) => store.id === state.activeStoreId) || null;
}

// position is optional: { lat, lon } when the store was added by location.
export function addStore(chain, name, position) {
  const store = { id: newId(), chain, name: name.trim(), aisles: {}, spots: {} };
  if (position) Object.assign(store, { lat: position.lat, lon: position.lon });
  if (position?.osm) store.osm = position.osm;
  state.stores.push(store);
  state.activeStoreId = store.id;
  save();
  return store;
}

// Select a store, adding it first if the user does not have it yet.
// Returns { store, isNew }. The same store is never saved twice: "the same"
// means the same shop in OpenStreetMap, or the same chain and name. (Two
// shops that OpenStreetMap knows as different stay two stores.)
export function chooseStore(chain, name, position) {
  const clean = (text) => text.trim().toLowerCase();
  const known =
    state.stores.find((entry) => position?.osm && entry.osm === position.osm) ||
    state.stores.find((entry) => entry.chain === chain && clean(entry.name) === clean(name) && !(entry.osm && position?.osm));
  if (!known) return { store: addStore(chain, name, position), isNew: true };

  // A store typed in by hand that turns out to be this shop gets its
  // position, so its aisles can be shared.
  if (position?.osm && !known.osm) Object.assign(known, { lat: position.lat, lon: position.lon, osm: position.osm });
  state.activeStoreId = known.id;
  save();
  return { store: known, isNew: false };
}

export function selectStore(id) {
  state.activeStoreId = id || null;
  save();
}

export function deleteStore(id) {
  state.stores = state.stores.filter((store) => store.id !== id);
  if (state.activeStoreId === id) state.activeStoreId = null;
  save();
}

export function storeLabel(store) {
  const chain = store.chain === "Other" ? t("Other", "Anderer Markt") : store.chain;
  return store.name ? `${chain} ${store.name}` : chain;
}

// Aisle number of a whole section in the active store ("Frozen is aisle 9").
export function setSectionAisle(sectionId, aisle) {
  const store = activeStore();
  if (!store) return;
  store.aisleAt = store.aisleAt || {};
  if (aisle.trim()) {
    store.aisles[sectionId] = aisle.trim();
    store.aisleAt[sectionId] = Date.now();
  } else {
    delete store.aisles[sectionId];
    delete store.aisleAt[sectionId];
  }
  save();
}

// Exact spot of one product in the active store.
export function setSpot(productId, aisle, note) {
  const store = activeStore();
  if (!store) return;
  if (aisle.trim() || note.trim()) store.spots[productId] = { aisle: aisle.trim(), note: note.trim(), at: Date.now() };
  else delete store.spots[productId];
  save();
}

// What we know about a product in the active store: its own saved spot,
// or failing that the aisle saved for its section.
export function knownSpot(product) {
  const store = activeStore();
  if (!store) return null;
  const spot = store.spots[product.id];
  if (spot) return { ...spot, exact: true };
  const aisle = store.aisles[product.sec];
  if (aisle) return { aisle, note: "", exact: false, at: store.aisleAt?.[product.sec] };
  return sharedSpot(store, "p:" + product.id) || sharedSpot(store, "s:" + product.sec);
}

// The aisle of a whole area in a store: saved by the user or, failing that,
// reported by other shoppers. null while nobody has confirmed it there.
export function sectionAisle(store, sectionId) {
  if (!store) return null;
  const own = store.aisles[sectionId];
  if (own) return { aisle: own, at: store.aisleAt?.[sectionId] };
  return sharedSpot(store, "s:" + sectionId);
}

// What other shoppers reported for a product ("p:eggs") or area ("s:dairy").
export function sharedSpot(store, item) {
  if (!state.share) return null;
  const hit = store?.shared?.items?.[item];
  return hit ? { ...hit, note: "", shared: true, item } : null;
}

export function forgetShared(store, item) {
  if (store?.shared?.items) delete store.shared.items[item];
  save();
}

export function markIntroSeen() {
  state.seenIntro = true;
  save();
}

// "Still right": the saved place was checked again today.
export function confirmSpot(product) {
  const store = activeStore();
  if (!store) return;
  if (store.spots[product.id]) store.spots[product.id].at = Date.now();
  else if (store.aisles[product.sec]) (store.aisleAt = store.aisleAt || {})[product.sec] = Date.now();
  save();
}

// Corrections: the user says a product is in a different area in their store.
export function moveProduct(productId, sectionId) {
  if (sectionId) state.moved[productId] = sectionId;
  else delete state.moved[productId];
  save();
}

// ---- Shopping list --------------------------------------------------------

// Returns false when the product is already on the list.
export function addToList(productId, text, sec) {
  if (productId && isOnList(productId)) return false;
  state.list.push({ id: newId(), productId: productId || null, sec: sec || null, text, done: false });
  save();
  return true;
}

export function removeFromList(productId) {
  state.list = state.list.filter((item) => item.productId !== productId);
  save();
}

export function isOnList(productId) {
  return state.list.some((item) => item.productId === productId);
}

export function toggleListItem(id) {
  const item = state.list.find((entry) => entry.id === id);
  if (item) item.done = !item.done;
  save();
}

export function clearDone() {
  state.list = state.list.filter((item) => !item.done);
  save();
}

// ---- Own products and history ---------------------------------------------

export function addCustomProduct(en, sec) {
  const product = { id: "my-" + newId(), en: en.trim(), de: "", sec, aka: "", custom: true };
  state.custom.push(product);
  save();
  return product;
}

export function deleteCustomProduct(id) {
  state.custom = state.custom.filter((product) => product.id !== id);
  // Keep it on the shopping list as plain text.
  state.list.forEach((item) => {
    if (item.productId === id) item.productId = null;
  });
  state.recent = state.recent.filter((recentId) => recentId !== id);
  save();
}

export function rememberRecent(productId) {
  state.recent = [productId, ...state.recent.filter((id) => id !== productId)].slice(0, 8);
  save();
}
