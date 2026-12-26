// App start: decides which screen to show and reacts to taps and typing.

import * as store from "./store.js";
import * as catalog from "./catalog.js";
import * as views from "./views.js";
import { getPosition, nearbyStores, distance } from "./locate.js";
import { searchOnline } from "./online.js";
import * as shared from "./shared.js";
import { t, lang, setLanguage } from "./lang.js";
import { count, countingOn, setCounting } from "./count.js";
import { CHAINS, germanSlug } from "./data.js";

const view = document.getElementById("view");
const overlay = document.getElementById("overlay");
const toastBox = document.getElementById("toast");
const intro = document.getElementById("intro");

// Screen state that is not worth saving.
const ui = {
  query: "",            // text in the search box
  lastTab: "find",      // where "Back" leads
  open: new Set(),      // ids of fold-out panels that are open
  confirmDelete: null,  // store id waiting for a second tap on Delete
  locating: false,      // true while looking up the position
  locateMessage: "",    // what went wrong with the lookup, if anything
  here: null,           // last known position { lat, lon }
  nearby: null,         // shops found around `here`
  online: null,         // brand-product search: { query, loading, error, items }
  canInstall: false,    // true while the browser offers to install the app
  fillAisle: "",        // aisle number waiting in "Add what is there" on the Aisles tab
};

const TABS = ["find", "aisles", "list"];
const ADDED = t("Added to your list", "Auf deiner Liste");

// The few texts that sit in index.html, outside the screens.
function translateFrame() {
  // A missing element is skipped: for a few minutes after an update a phone
  // can hold an older index.html than this file, and the app must still start.
  const set = (selector, text) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = text;
  };
  document.documentElement.lang = lang;
  set(".store-chip-label", t("Shopping at", "Du bist bei"));
  set("[data-tab='find'] .tab-text", t("Find", "Suchen"));
  set("[data-tab='aisles'] .tab-text", t("Aisles", "Gänge"));
  set("[data-tab='list'] .tab-text", t("List", "Liste"));
  set("#overlay button", t("Close", "Schließen"));
  document.querySelector(".store-chip")?.setAttribute("aria-label", t("Choose your store", "Markt wählen"));
  document.querySelector(".tabs")?.setAttribute("aria-label", t("Main", "Hauptmenü"));
}

// ---- Routing ----------------------------------------------------------------
// The address after # picks the screen: #find, #aisles, #list, #stores, #about,
// #p-<product id> or #s-<section id>.

function currentRoute() {
  const hash = location.hash.slice(1);
  if (hash.startsWith("p-")) return { name: "product", id: hash.slice(2), tab: "find" };
  if (hash.startsWith("s-")) return { name: "section", id: hash.slice(2), tab: "aisles" };
  if (hash === "stores" || hash === "about") return { name: hash, tab: null };
  const name = TABS.includes(hash) ? hash : "find";
  return { name, tab: name };
}

function render() {
  const route = currentRoute();

  if (route.name === "find") view.innerHTML = views.viewFind(ui);
  if (route.name === "aisles") view.innerHTML = views.viewAisles(ui);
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
  document.getElementById("store-chip").textContent = active ? store.storeLabel(active) : t("Choose store", "Markt wählen");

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
  const product = route.name === "product" && catalog.productById(route.id);
  if (product) store.rememberRecent(route.id);
  if (product && !product.custom) count("product", route.id); // never the name of a user's own product
  ui.confirmDelete = null;
  ui.locateMessage = "";
  ui.fillAisle = "";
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
    toast(t("This browser cannot read text aloud", "Dieser Browser kann nicht vorlesen"));
  }
}

function showLarge(text) {
  document.getElementById("overlay-text").textContent = text;
  overlay.hidden = false;
  overlay.querySelector("button").focus();
}

// A store was picked in the store picker. It is added unless the user has
// it already, and then the app goes on to that store's own screen.
function pickStore(chain, name, position) {
  const { store: chosen, isNew } = store.chooseStore(chain, name, position);
  const label = store.storeLabel(chosen);
  ui.nearby = null;
  ui.locateMessage = "";
  toast(isNew
    ? t(`You are shopping at ${label}`, `Du kaufst bei ${label} ein`)
    : t(`${label} was already saved. You are shopping there now.`, `${label} war schon gespeichert. Du kaufst jetzt dort ein.`));
  if (isNew) count("store", CHAINS.includes(chosen.chain) ? chosen.chain : "Other");

  // A product or area page stays open: there the user is about to save an aisle.
  const stay = ["product", "section", "aisles"].includes(currentRoute().name);
  if (stay) render();
  else location.hash = "#aisles";
  fetchShared();
}

// ---- Shared aisles ------------------------------------------------------------

// Tell other shoppers of the current store about an aisle (see shared.js).
// item is "p:<product id>" or "s:<section id>".
function share(item, aisle) {
  shared.shareAisle(store.activeStore(), item, aisle);
}

// Get what other shoppers reported for the current store, then re-draw.
async function fetchShared() {
  if (await shared.loadShared(store.activeStore())) refresh();
}

// ---- Sharing and installing -----------------------------------------------------

// The address the app is served from, and a product's page for Google
// (made by make-pages.mjs). A shared link to that page shows a preview.
const SITE = new URL(".", location.href).href;
const productPage = (product) => `${SITE}${lang}/${lang === "de" ? germanSlug(product.de) : product.id}.html`;

// Hand a text and a link to the phone's own share sheet. Where there is
// none (most laptops), copy them instead.
async function shareLink(what, text, url) {
  count("share", what);
  if (navigator.share) {
    try {
      await navigator.share({ text, url });
    } catch {
      // The user closed the share sheet.
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast(t("Copied. Paste it into a message.", "Kopiert. Füg es in eine Nachricht ein."));
  } catch {
    toast(url); // copying is not allowed here: at least show the link
  }
}

// Chrome and Edge announce when the app can be installed. We keep that
// offer and show our own Install button on the start screen. (iPhones have
// no such offer; they get the hint card in the tutorial.)
let installOffer = null;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault(); // no automatic banner
  installOffer = event;
  ui.canInstall = true;
  refresh();
});
window.addEventListener("appinstalled", () => {
  installOffer = null;
  ui.canInstall = false;
  count("install", "done");
  refresh();
});

// ---- Tutorial -----------------------------------------------------------------

function openIntro() {
  intro.firstElementChild.innerHTML = views.viewIntro();
  intro.hidden = false;
  introTrack().addEventListener("scroll", updateIntro);
  updateIntro();
  document.getElementById("intro-next").focus();
}

function closeIntro() {
  intro.hidden = true;
  store.markIntroSeen();
}

const introTrack = () => intro.querySelector(".intro-track");
const introStep = () => Math.round(introTrack().scrollLeft / introTrack().clientWidth);

// Dots and button text follow the card that is in view.
function updateIntro() {
  const dots = intro.querySelectorAll(".dot");
  const step = introStep();
  dots.forEach((dot, i) => dot.classList.toggle("is-on", i === step));
  document.getElementById("intro-next").textContent = step === dots.length - 1 ? t("Start shopping", "Los geht's") : t("Next", "Weiter");
}

// Slide one card forward (+1) or back (-1). Past the last card it closes.
function moveIntro(direction) {
  const track = introTrack();
  const next = introStep() + direction;
  if (next >= track.children.length) return closeIntro();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  track.scrollTo({ left: Math.max(0, next) * track.clientWidth, behavior: calm ? "auto" : "smooth" });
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
      ? t("Location is switched off for this app. Choose the chain instead.", "Der Standort ist für diese App ausgeschaltet. Wähl stattdessen die Kette.")
      : t("Could not get your location. Choose the chain instead.", "Dein Standort ließ sich nicht ermitteln. Wähl stattdessen die Kette.");
  }

  if (ui.here && !ui.locateMessage) {
    try {
      ui.nearby = await nearbyStores(ui.here);
      // Standing in a store: the nearest shop is right here and the next one
      // is clearly farther away. Then there is nothing to choose from.
      const [nearest, next] = ui.nearby;
      if (nearest && nearest.distance <= 80 && (!next || next.distance >= 200)) {
        ui.locating = false;
        return pickStore(nearest.chain, nearest.name, nearest);
      }
      if (!ui.nearby.length) ui.locateMessage = t("No supermarket found within 600 m. Choose the chain instead.", "Kein Supermarkt im Umkreis von 600 m gefunden. Wähl stattdessen die Kette.");
    } catch {
      // Weak signal inside the store is common: keep the position anyway.
      ui.locateMessage = t(
        "Could not load the shop list (no signal?). Choose the chain; your position is saved with it.",
        "Die Marktliste ließ sich nicht laden (kein Empfang?). Wähl die Kette; dein Standort wird mit gespeichert."
      );
    }
  }

  ui.locating = false;
  refresh();
}

// Look up real brand products for the text in the search box.
async function searchBrands() {
  const query = ui.query.trim();
  if (!navigator.onLine) {
    ui.online = { query, error: t("You are offline. Brand search needs a connection.", "Du bist offline. Die Markensuche braucht eine Verbindung."), items: [] };
    return refresh();
  }
  ui.online = { query, loading: true, items: [] };
  refresh();
  let result;
  try {
    result = { query, items: await searchOnline(query, store.activeStore()?.chain) };
  } catch {
    result = { query, error: t("Brand search did not answer. Try again in a moment.", "Die Markensuche antwortet nicht. Versuch es gleich noch einmal."), items: [] };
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
      toast(t(`You are at ${store.storeLabel(close)}`, `Du bist bei ${store.storeLabel(close)}`));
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
      toast(t("Removed from your list", "Von der Liste entfernt"));
    } else {
      store.addToList(id, product.name);
      toast(ADDED);
    }
    refresh();
  },
  "add-text"({ text }) {
    store.addToList(null, text);
    toast(ADDED);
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
    toast(ADDED);
    renderFrame();
  },

  // Stores
  locate,
  "quick-store"({ chain }) {
    pickStore(chain, "", ui.here);
  },
  "add-nearby"({ index }) {
    const shop = ui.nearby?.[index];
    if (shop) pickStore(shop.chain, shop.name, shop);
  },
  "select-store"({ id }) {
    store.selectStore(id);
    render();
    fetchShared();
  },
  "toggle-share"() {
    shared.setSharing(!store.state.share);
    toast(store.state.share ? t("Sharing is on", "Teilen ist an") : t("Sharing is off", "Teilen ist aus"));
    render();
    fetchShared();
  },

  // Tutorial
  "intro-open": openIntro,
  "intro-close": closeIntro,
  "intro-next": () => moveIntro(1),

  // Language buttons on the About screen. The app restarts in that language.
  "set-language"({ lang: choice }) {
    if (choice !== lang) setLanguage(choice);
  },
  // Sharing
  "share-app"() {
    shareLink("app", t(
      "Find anything in a German supermarket: the section, the sign and the aisle. Free, no account.",
      "Finde alles im Supermarkt: Abteilung, Schild und Gang. Kostenlos, ohne Anmeldung."
    ), SITE);
  },
  "share-product"({ id }) {
    const product = catalog.productById(id);
    if (!product) return;
    const sign = catalog.sectionOf(product).de;
    shareLink("product", t(
      `${product.name} in a German supermarket: look for the sign “${sign}”.`,
      `${product.name} im Supermarkt: Achte auf das Schild „${sign}“.`
    ), product.custom ? SITE : productPage(product)); // a user's own product has no page
  },
  "share-store"() {
    const active = store.activeStore();
    if (!active) return;
    const label = store.storeLabel(active);
    shareLink("store", t(
      `I am adding the aisles of ${label} to ShelfScout, so everyone finds things faster there. Add the ones you know:`,
      `Ich trage die Gänge von ${label} in ShelfScout ein, damit dort alle schneller finden. Trag ein, was du kennst:`
    ), SITE);
  },
  async install() {
    if (!installOffer) return;
    installOffer.prompt();
    await installOffer.userChoice.catch(() => {});
    installOffer = null; // an offer can be used once
    ui.canInstall = false;
    refresh();
  },
  // The switch for anonymous counts on the About screen.
  "toggle-counting"() {
    setCounting(!countingOn());
    render();
  },

  // An aisle reported by other shoppers: "Correct" saves it as yours and adds your vote.
  "agree-shared"({ item, aisle }) {
    const id = item.slice(2);
    if (item.startsWith("p:")) store.setSpot(id, aisle, "");
    else store.setSectionAisle(id, aisle);
    share(item, aisle);
    count("aisle", "confirmed");
    toast(t("Thanks, confirmed", "Danke, bestätigt"));
    render();
  },
  // "Wrong": votes against it and hides it on this phone.
  "disagree-shared"({ item }) {
    share(item, "");
    store.forgetShared(store.activeStore(), item);
    ui.open.add("spot-panel");
    toast(t("Thanks. Save the right aisle when you find it.", "Danke. Merk dir den richtigen Gang, wenn du ihn findest."));
    render();
  },
  "delete-store"({ id }) {
    // First tap asks, second tap deletes.
    if (ui.confirmDelete === id) {
      store.deleteStore(id);
      ui.confirmDelete = null;
      toast(t("Store deleted", "Markt gelöscht"));
    } else {
      ui.confirmDelete = id;
    }
    render();
  },

  // A dashed lane in the store picture was tapped: open "Add what is there"
  // with that aisle number filled in.
  "fill-aisle"({ aisle }) {
    ui.fillAisle = aisle;
    ui.open.add("fill-panel");
    render();
    document.getElementById("fill-panel")?.scrollIntoView({ block: "center" });
  },

  // Saved aisles
  "pick-aisle"({ id, aisle }) {
    const note = store.activeStore()?.spots[id]?.note || "";
    store.setSpot(id, aisle, note);
    share("p:" + id, aisle);
    aisleSaved(aisle);
  },
  "pick-section-aisle"({ id, aisle }) {
    store.setSectionAisle(id, aisle);
    share("s:" + id, aisle);
    aisleSaved(aisle);
  },
  "confirm-spot"({ id }) {
    const product = catalog.productById(id);
    if (!product) return;
    store.confirmSpot(product);
    // Sending the same aisle again renews its date for other shoppers too.
    const active = store.activeStore();
    if (active.spots[id]?.aisle) share("p:" + id, active.spots[id].aisle);
    else if (active.aisles[product.sec]) share("s:" + product.sec, active.aisles[product.sec]);
    toast(t("Thanks, marked as checked today", "Danke, als heute geprüft markiert"));
    render();
  },
  // The product is no longer where it was saved.
  "spot-gone"({ id }) {
    share("p:" + id, ""); // tells other shoppers it is no longer there
    if (store.activeStore()?.spots[id]) {
      store.setSpot(id, "", "");
      toast(t("Old aisle removed", "Alter Gang entfernt"));
    } else {
      // Only the whole area has an aisle: offer to save this product's own.
      toast(t("Save where this product is now", "Merk dir, wo das Produkt jetzt steht"));
    }
    ui.open.add("spot-panel");
    render();
  },
  "undo-move"({ id }) {
    store.moveProduct(id, null);
    catalog.refreshCatalog();
    toast(t("Back in its usual area", "Wieder im üblichen Bereich"));
    render();
  },
  "clear-spot"({ id }) {
    store.setSpot(id, "", "");
    share("p:" + id, null); // takes the report back
    ui.open.delete("spot-panel");
    toast(t("Aisle forgotten", "Gang vergessen"));
    render();
  },
  "delete-custom"({ id }) {
    store.deleteCustomProduct(id);
    catalog.refreshCatalog();
    toast(t("Product deleted", "Produkt gelöscht"));
    location.hash = "#find";
  },
};

function aisleSaved(aisle) {
  if (aisle.trim()) count("aisle", "saved");
  ui.open.delete("spot-panel");
  toast(aisle.trim() ? t(`Aisle ${aisle.trim()} saved`, `Gang ${aisle.trim()} gemerkt`) : t("Saved", "Gespeichert"));
  render();
  view.scrollTop = 0;
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (target && actions[target.dataset.action]) actions[target.dataset.action](target.dataset);
});

document.addEventListener("keydown", (event) => {
  if (!intro.hidden) {
    if (event.key === "ArrowRight") moveIntro(1);
    if (event.key === "ArrowLeft") moveIntro(-1);
    if (event.key === "Escape") closeIntro();
  }
  if (event.key === "Escape") overlay.hidden = true;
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
    if (!added) toast(t(`${match.name} is already on your list`, `${match.name} steht schon auf deiner Liste`));
    render();
    document.getElementById("list-input").focus();
  },
  spot({ id }) {
    store.setSpot(id, value("spot-aisle"), value("spot-note"));
    // Only the aisle is shared, never the note. An emptied aisle is taken back.
    share("p:" + id, value("spot-aisle").trim() || null);
    aisleSaved(value("spot-aisle"));
  },
  // "Standing in an aisle? Add what is there" on the Aisles tab.
  fill() {
    const aisle = value("fill-aisle").trim();
    if (!aisle) return toast(t("Type the aisle number first", "Gib zuerst die Gangnummer ein"));
    const id = value("fill-sec");
    store.setSectionAisle(id, aisle);
    share("s:" + id, aisle);
    count("aisle", "saved");
    ui.fillAisle = aisle; // stays, so the next area of the same aisle is quick to add
    toast(t(`Aisle ${aisle} saved`, `Gang ${aisle} gemerkt`));
    render();
  },
  aisle({ id }) {
    store.setSectionAisle(id, value("aisle-input"));
    share("s:" + id, value("aisle-input").trim() || null);
    aisleSaved(value("aisle-input"));
  },
  "store-add"() {
    pickStore(value("store-chain"), value("store-name"), ui.here);
    view.scrollTop = 0;
  },
  move({ id }) {
    store.moveProduct(id, value("move-sec"));
    catalog.refreshCatalog();
    ui.open.delete("wrong-panel");
    toast(t("Moved. The app remembers this for you.", "Verschoben. Die App merkt sich das für dich."));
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
  countSearchSoon();
});

// Count a search once the user has stopped typing for two seconds. Words
// that found nothing are sent as typed (shortened), so we learn what is
// missing; for a search that found something only "found" is counted.
let searchTimer;
function countSearchSoon() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    const text = ui.query.trim().toLowerCase();
    if (text.length < 2) return;
    // A loose result fits only part of the search, so it counts as missed:
    // the words are worth knowing.
    const hits = catalog.search(text);
    const found = hits.length > 0 && !hits[0].loose;
    count("search", found ? "found" : "missed");
    if (!found) count("miss", text.slice(0, 40));
  }, 2000);
}

// ---- Start ------------------------------------------------------------------

translateFrame();
window.addEventListener("hashchange", onNavigate);
onNavigate();
// The tutorial opens on the first visit to the start screen. A visitor who
// followed a link to one product gets that answer first, the tutorial later.
if (!store.state.seenIntro && currentRoute().name === "find") openIntro();
count("open", lang);
selectStoreByPosition().then(fetchShared);
shared.sendOutbox();

// Offline support. Only works on https or localhost; anywhere else the app
// simply runs without it.
try {
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
} catch {
  // Service workers are not allowed here.
}
