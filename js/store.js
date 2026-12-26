// Everything the user saves (the shopping list, their own products and
// corrections) is kept on the device in localStorage. No account, no server.

const KEY = "shelfscout.v1";

const EMPTY = {
  list: [],            // [{ id, productId, sec, text, done }]  (sec = area of an online product)
  custom: [],          // products the user added: [{ id, en, de, sec, aka }]
  moved: {},           // corrections: { productId: sectionId } "in my store this is in another area"
  recent: [],          // last opened product ids
  seenIntro: false,    // the first-visit tutorial was shown
  shop: "",            // id of the user's shop, if it has a map (see shops.js)
  photos: false,       // load product photos without asking (set by the first tap on "Show photos")
};

// Only the fields above are read. Anything else an older version of the
// app saved (stores, aisles) is left behind and disappears with the next save.
function load() {
  const state = structuredClone(EMPTY);
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    for (const field of Object.keys(EMPTY)) {
      if (saved && saved[field] !== undefined) state[field] = saved[field];
    }
  } catch {
    // Storage blocked or data unreadable: start fresh, keep the app working.
  }
  return state;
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

export function markIntroSeen() {
  state.seenIntro = true;
  save();
}

// Whether product photos load by themselves.
export function setPhotos(on) {
  state.photos = on;
  save();
}

// The shop whose map the product pages show. "" = none.
export function setShop(id) {
  state.shop = id || "";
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
