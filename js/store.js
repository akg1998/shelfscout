// Everything the user saves (their stores, the spots they found, the shopping
// list) is kept on the device in localStorage. No account, no server.

const KEY = "shelfscout.v1";

const EMPTY = {
  stores: [],          // [{ id, chain, name, lat, lon, aisles: {sectionId: "7"}, aisleAt: {sectionId: time},
                       //    spots: {productId: {aisle, note, at: time}} }]
  activeStoreId: null, // the store you are shopping in right now
  list: [],            // [{ id, productId, sec, text, done }]  (sec = area of an online product)
  custom: [],          // products the user added: [{ id, en, de, sec, aka }]
  moved: {},           // corrections: { productId: sectionId } "in my store this is in another area"
  recent: [],          // last opened product ids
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
  state.stores.push(store);
  state.activeStoreId = store.id;
  save();
  return store;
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
  return store.name ? `${store.chain} ${store.name}` : store.chain;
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
  return aisle ? { aisle, note: "", exact: false, at: store.aisleAt?.[product.sec] } : null;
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
