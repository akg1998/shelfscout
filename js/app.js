// App start: decides which screen to show and reacts to taps and typing.

import * as store from "./store.js";
import * as catalog from "./catalog.js";
import * as views from "./views.js";
import { getPosition, nearbyStores, distance } from "./locate.js";
import { searchOnline } from "./online.js";

const view = document.getElementById("view");
const overlay = document.getElementById("overlay");
const toastBox = document.getElementById("toast");

// Screen state that is not worth saving.
const ui = {
  query: "",            // text in the search box
  lastTab: "find",      // where "Back" leads
  zone: null,           // zone picked on the map
  open: new Set(),      // ids of fold-out panels that are open
  confirmDelete: null,  // store id waiting for a second tap on Delete
  locating: false,      // true while looking up the position
  locateMessage: "",    // what went wrong with the lookup, if anything
  here: null,           // last known position { lat, lon }
  nearby: null,         // shops found around `here`
  online: null,         // brand-product search: { query, loading, error, items }
};

const TABS = ["find", "map", "list"];

// ---- Routing ----------------------------------------------------------------
// The address after # picks the screen: #find, #map, #list, #stores, #about,
// #p-<product id> or #s-<section id>.

function currentRoute() {
  const hash = location.hash.slice(1);
  if (hash.startsWith("p-")) return { name: "product", id: hash.slice(2), tab: "find" };
  if (hash.startsWith("s-")) return { name: "section", id: hash.slice(2), tab: "map" };
  if (hash === "stores" || hash === "about") return { name: hash, tab: null };
  const name = TABS.includes(hash) ? hash : "find";
  return { name, tab: name };
}

function render() {
  const route = currentRoute();

  if (route.name === "find") view.innerHTML = views.viewFind(ui);
  if (route.name === "map") view.innerHTML = views.viewMap(ui);
  if (route.name === "list") view.innerHTML = views.viewList();
  if (route.name === "stores") view.innerHTML = views.viewStores(ui);
  if (route.name === "about") view.innerHTML = views.viewAbout(ui);
  if (route.name === "product") view.innerHTML = views.viewProduct(catalog.productById(route.id), ui);
  if (route.name === "section") view.innerHTML = views.viewSection(catalog.sectionById(route.id), ui);

  renderFrame(route);
}

// Header chip, tab highlight and list counter.
function renderFrame(route = currentRoute()) {
  const active = store.activeStore();
  document.getElementById("store-chip").textContent = active ? store.storeLabel(active) : "Choose store";

  const open = store.state.list.filter((item) => !item.done).length;
  const badge = document.getElementById("list-count");
  badge.textContent = open;
  badge.hidden = open === 0;

  document.querySelectorAll(".tabs a").forEach((link) => {
    const isCurrent = link.dataset.tab === route.tab;
    link.classList.toggle("is-current", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

// On the Find screen only the results are re-drawn, so the keyboard stays open.
function refresh() {
  const results = document.getElementById("results");
  if (currentRoute().name === "find" && results) {
    results.innerHTML = views.findResults(ui);
    renderFrame();
  } else {
    render();
  }
}

function onNavigate() {
  const route = currentRoute();
  if (TABS.includes(route.name)) ui.lastTab = route.name;
  if (route.name === "product" && catalog.productById(route.id)) store.rememberRecent(route.id);
  ui.confirmDelete = null;
  ui.locateMessage = "";
  ui.open.clear();
  render();
  view.scrollTop = 0;
}

// ---- Small helpers ----------------------------------------------------------

let toastTimer;
function toast(message) {
  toastBox.textContent = message;
  toastBox.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove("is-visible"), 2000);
}

function speak(text) {
  try {
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = "de-DE";
    voice.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(voice);
  } catch {
    toast("This browser cannot read text aloud");
  }
}

function showLarge(text) {
  document.getElementById("overlay-text").textContent = text;
  overlay.hidden = false;
  overlay.querySelector("button").focus();
}

// A store was just added: tidy up and show the result.
function storeAdded(newStore) {
  ui.nearby = null;
  ui.locateMessage = "";
  toast(`You are shopping at ${store.storeLabel(newStore)}`);
  render();
}

// Ask the phone for its position, then look up the shops around it.
async function locate() {
  ui.locating = true;
  ui.locateMessage = "";
  ui.nearby = null;
  refresh();

  try {
    ui.here = await getPosition();
  } catch (error) {
    ui.locateMessage = error.code === 1
      ? "Location is switched off for this app. Choose the chain instead."
      : "Could not get your location. Choose the chain instead.";
  }

  if (ui.here && !ui.locateMessage) {
    try {
      ui.nearby = await nearbyStores(ui.here);
      if (!ui.nearby.length) ui.locateMessage = "No supermarket found within 600 m. Choose the chain instead.";
    } catch {
      // Weak signal inside the store is common: keep the position anyway.
      ui.locateMessage = "Could not load the shop list (no signal?). Choose the chain; your position is saved with it.";
    }
  }

  ui.locating = false;
  refresh();
}

// Look up real brand products for the text in the search box.
async function searchBrands() {
  const query = ui.query.trim();
  if (!navigator.onLine) {
    ui.online = { query, error: "You are offline. Brand search needs a connection.", items: [] };
    return refresh();
  }
  ui.online = { query, loading: true, items: [] };
  refresh();
  let result;
  try {
    result = { query, items: await searchOnline(query) };
  } catch {
    result = { query, error: "Brand search did not answer. Try again in a moment.", items: [] };
  }
  // Ignore the answer if the user has typed something else in the meantime.
  if (ui.online?.query === query) {
    ui.online = result;
    refresh();
  }
}

// If location is already allowed and you stand in a saved store, select it.
async function selectStoreByPosition() {
  try {
    if (!store.state.stores.some((entry) => entry.lat)) return;
    const permission = await navigator.permissions.query({ name: "geolocation" });
    if (permission.state !== "granted") return;
    const here = await getPosition();
    const close = store.state.stores.find((entry) => entry.lat && distance(here, entry) < 200);
    if (close && close.id !== store.state.activeStoreId) {
      store.selectStore(close.id);
      toast(`You are at ${store.storeLabel(close)}`);
      refresh();
    }
  } catch {
    // No permission or no position: nothing to do.
  }
}

// ---- Taps -------------------------------------------------------------------

const actions = {
  "toggle-list"({ id }) {
    const product = catalog.productById(id);
    if (!product) return;
    if (store.isOnList(id)) {
      store.removeFromList(id);
      toast("Removed from your list");
    } else {
      store.addToList(id, product.en);
      toast("Added to your list");
    }
    refresh();
  },
  "add-text"({ text }) {
    store.addToList(null, text);
    toast("Added to your list");
    refresh();
  },
  "toggle-done"({ id }) {
    store.toggleListItem(id);
    render();
  },
  "clear-done"() {
    store.clearDone();
    render();
  },
  "clear-search"() {
    ui.query = "";
    const input = document.getElementById("q");
    input.value = "";
    input.focus();
    refresh();
  },
  "show-big": ({ text }) => showLarge(text),
  "close-overlay"() {
    overlay.hidden = true;
  },
  speak: ({ text }) => speak(text),

  // Brand products from the online database
  "search-online": searchBrands,
  "add-online"({ index }) {
    const item = ui.online?.items[index];
    if (!item) return;
    store.addToList(null, item.brand ? `${item.name} (${item.brand})` : item.name, item.sec);
    toast("Added to your list");
    renderFrame();
  },

  // Map: tapping the highlighted zone again (or "Show all") clears it.
  "pick-zone"({ id }) {
    ui.zone = id && id !== ui.zone ? id : null;
    render();
  },

  // Stores
  locate,
  "quick-store"({ chain }) {
    storeAdded(store.addStore(chain, "", ui.here));
  },
  "add-nearby"({ index }) {
    const shop = ui.nearby?.[index];
    if (shop) storeAdded(store.addStore(shop.chain, shop.name, shop));
  },
  "select-store"({ id }) {
    store.selectStore(id);
    render();
  },
  "delete-store"({ id }) {
    // First tap asks, second tap deletes.
    if (ui.confirmDelete === id) {
      store.deleteStore(id);
      ui.confirmDelete = null;
      toast("Store deleted");
    } else {
      ui.confirmDelete = id;
    }
    render();
  },

  // Saved aisles
  "pick-aisle"({ id, aisle }) {
    const note = store.activeStore()?.spots[id]?.note || "";
    store.setSpot(id, aisle, note);
    aisleSaved(aisle);
  },
  "pick-section-aisle"({ id, aisle }) {
    store.setSectionAisle(id, aisle);
    aisleSaved(aisle);
  },
  "confirm-spot"({ id }) {
    const product = catalog.productById(id);
    if (product) store.confirmSpot(product);
    toast("Thanks, marked as checked today");
    render();
  },
  // The product is no longer where it was saved.
  "spot-gone"({ id }) {
    if (store.activeStore()?.spots[id]) {
      store.setSpot(id, "", "");
      toast("Old aisle removed");
    } else {
      // Only the whole area has an aisle: offer to save this product's own.
      toast("Save where this product is now");
    }
    ui.open.add("spot-panel");
    render();
  },
  "undo-move"({ id }) {
    store.moveProduct(id, null);
    catalog.refreshCatalog();
    toast("Back in its usual area");
    render();
  },
  "clear-spot"({ id }) {
    store.setSpot(id, "", "");
    ui.open.delete("spot-panel");
    toast("Aisle forgotten");
    render();
  },
  "delete-custom"({ id }) {
    store.deleteCustomProduct(id);
    catalog.refreshCatalog();
    toast("Product deleted");
    location.hash = "#find";
  },
};

function aisleSaved(aisle) {
  ui.open.delete("spot-panel");
  toast(aisle.trim() ? `Aisle ${aisle.trim()} saved` : "Saved");
  render();
  view.scrollTop = 0;
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (target && actions[target.dataset.action]) actions[target.dataset.action](target.dataset);
});

// Map zones are drawn shapes, not real buttons: make Enter and Space work.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") overlay.hidden = true;
  const zone = event.target.closest?.("[role='button'][data-action]");
  if (zone && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    zone.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
});

// Remember which fold-out panels are open, so a re-draw does not close them.
document.addEventListener("toggle", (event) => {
  const panel = event.target;
  if (!panel.id) return;
  if (panel.open) ui.open.add(panel.id);
  else ui.open.delete(panel.id);
}, true);

// ---- Forms ------------------------------------------------------------------

const value = (id) => document.getElementById(id).value;

const forms = {
  search() {
    document.getElementById("q").blur(); // closes the phone keyboard
  },
  "list-add"() {
    const text = value("list-input").trim();
    if (!text) return;
    const match = catalog.bestMatch(text);
    const added = store.addToList(match?.id, text);
    if (!added) toast(`${match.en} is already on your list`);
    render();
    document.getElementById("list-input").focus();
  },
  spot({ id }) {
    store.setSpot(id, value("spot-aisle"), value("spot-note"));
    aisleSaved(value("spot-aisle"));
  },
  aisle({ id }) {
    store.setSectionAisle(id, value("aisle-input"));
    aisleSaved(value("aisle-input"));
  },
  "store-add"() {
    storeAdded(store.addStore(value("store-chain"), value("store-name"), ui.here));
    view.scrollTop = 0;
  },
  move({ id }) {
    store.moveProduct(id, value("move-sec"));
    catalog.refreshCatalog();
    ui.open.delete("wrong-panel");
    toast("Moved. The app remembers this for you.");
    render();
    view.scrollTop = 0;
  },
  custom() {
    const name = ui.query.trim();
    if (!name) return;
    const product = store.addCustomProduct(name, value("custom-sec"));
    catalog.refreshCatalog();
    ui.query = "";
    location.hash = "#p-" + product.id;
  },
};

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-form]");
  if (!form) return;
  event.preventDefault();
  forms[form.dataset.form]?.(form.dataset);
});

document.addEventListener("input", (event) => {
  if (event.target.id !== "q") return;
  ui.query = event.target.value;
  refresh();
});

// ---- Start ------------------------------------------------------------------

window.addEventListener("hashchange", onNavigate);
onNavigate();
selectStoreByPosition();

// Offline support. Only works on https or localhost; anywhere else the app
// simply runs without it.
try {
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
} catch {
  // Service workers are not allowed here.
}
