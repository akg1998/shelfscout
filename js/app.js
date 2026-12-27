// App start: decides which screen to show and reacts to taps and typing.

import * as store from "./store.js";
import * as catalog from "./catalog.js";
import * as views from "./views.js";
import { searchOnline, fetchPhotos, lookUpBarcode } from "./online.js";
import { readBarcode, recognise } from "./photo.js";
import { canHelp, askHelper } from "./helper.js";
import { listen, stopListening } from "./voice.js";
import { getPosition, nearbyStores, distance } from "./locate.js";
import { t, lang, setLanguage } from "./lang.js";
import { count, countingOn, setCounting } from "./count.js";
import { country, countryInfo, COUNTRIES, setCountry, userChoseCountry } from "./country.js";
import { drawRoutes } from "./route.js";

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
  photos: null,         // photos of one product: { id, loading, error, items }
  checked: "",          // area picked in "Am I in the right place?"
  photoFind: null,      // search by photo or voice: { loading } or { note } or { error }
  voice: "",            // voice search: "listening", "working" or ""
  heard: "",            // the search words that came from the voice search
  helper: null,         // the search helper: { query, loading } or { query, answer }
};

const TABS = ["find", "areas", "list"];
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
  document.querySelector(".store-chip")?.setAttribute("aria-label", t("Choose your store", "Markt wählen"));
  set("[data-tab='find'] .tab-text", t("Find", "Suchen"));
  set("[data-tab='areas'] .tab-text", t("Areas", "Bereiche"));
  set("[data-tab='list'] .tab-text", t("List", "Liste"));
  set("#overlay [data-action='close-overlay']", t("Close", "Schließen"));
  set("#overlay-speak", t("Hear it", "Anhören"));
  const speakButton = document.getElementById("overlay-speak");
  if (speakButton) speakButton.hidden = !("speechSynthesis" in window);
  document.querySelector(".tabs")?.setAttribute("aria-label", t("Main", "Hauptmenü"));
}

// ---- Routing ----------------------------------------------------------------
// The address after # picks the screen: #find, #areas, #list, #stores, #about,
// #p-<product id>, #s-<section id> or #m-<shop id> (a shop's map).

function currentRoute() {
  const hash = location.hash.slice(1);
  if (hash.startsWith("p-")) return { name: "product", id: hash.slice(2), tab: "find" };
  if (hash.startsWith("s-")) return { name: "section", id: hash.slice(2), tab: "areas" };
  if (hash.startsWith("m-")) return { name: "shop", id: hash.slice(2), tab: "areas" };
  if (hash === "stores" || hash === "about") return { name: hash, tab: null };
  const name = TABS.includes(hash) ? hash : "find";
  return { name, tab: name };
}

function render() {
  const route = currentRoute();

  if (route.name === "find") view.innerHTML = views.viewFind(ui);
  if (route.name === "areas") view.innerHTML = views.viewAreas();
  if (route.name === "list") view.innerHTML = views.viewList();
  if (route.name === "stores") view.innerHTML = views.viewStores(ui);
  if (route.name === "about") view.innerHTML = views.viewAbout(ui);
  if (route.name === "product") view.innerHTML = views.viewProduct(catalog.productById(route.id), ui);
  if (route.name === "section") view.innerHTML = views.viewSection(catalog.sectionById(route.id), ui);
  if (route.name === "shop") view.innerHTML = views.viewShop(views.shopById(route.id), ui);

  renderFrame(route);
  drawRoutes(); // the dotted way on a shop map, if the screen shows one
}

// Header chip, tab highlight and list counter.
function renderFrame(route = currentRoute()) {
  // The chip is skipped if an older index.html without it is still on the phone.
  const chip = document.getElementById("store-chip");
  const active = store.activeStore();
  if (chip) chip.textContent = active ? store.storeLabel(active) : t("Choose store", "Markt wählen");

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
  ui.open.clear();
  ui.checked = "";
  if (ui.photos?.id !== route.id) ui.photos = null;
  render();
  view.scrollTop = 0;
  // After the first tap on "Show photos" they load by themselves.
  if (product && !product.custom && !product.notSold && store.state.photos && !ui.photos) loadPhotos(product);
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
  overlay.querySelector("[data-action='close-overlay']").focus();
}

// ---- Stores ---------------------------------------------------------------------

// Change the country: the product names, tips, chains and photos follow.
function switchCountry(code, keep) {
  setCountry(code, keep);
  catalog.refreshCatalog();
  ui.photos = null;
  ui.helper = null;
  const land = COUNTRIES[code];
  toast(t(`Country: ${land.en}`, `Land: ${land.de}`));
}

// A store was picked in the store picker. It is added unless the user has
// it already, and then the app goes back to where the user came from.
function pickStore(chain, name, position) {
  const { store: chosen, isNew } = store.chooseStore(chain, name, position);
  const label = store.storeLabel(chosen);
  ui.nearby = null;
  ui.locateMessage = "";
  toast(isNew
    ? t(`You are shopping at ${label}`, `Du kaufst bei ${label} ein`)
    : t(`${label} was already saved. You are shopping there now.`, `${label} war schon gespeichert. Du kaufst jetzt dort ein.`));
  if (isNew) count("store", countryInfo().chains.includes(chosen.chain) ? chosen.chain : "Other");
  if (currentRoute().name === "stores") location.hash = "#" + ui.lastTab;
  else render();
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
      const found = await nearbyStores(ui.here);
      // The position shows which country this is. It corrects the app's guess,
      // unless the user chose the country themselves.
      if (found.country && found.country !== country() && !userChoseCountry()) switchCountry(found.country, false);
      ui.nearby = found.shops;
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

// ---- Help at the shelf -----------------------------------------------------------

// Fetch photos of a product and show them (see online.js). With a store
// selected they are the photos of its chain only, unless the user asked for
// other shops.
async function loadPhotos(product, otherShops = false) {
  const active = store.activeStore();
  // Only a chain the product database knows in this country can narrow the photos.
  const chain = !otherShops && active && countryInfo().shopWords[active.chain] ? active.chain : "";
  if (!navigator.onLine) {
    ui.photos = { id: product.id, error: t("You are offline. Photos need a connection.", "Du bist offline. Fotos brauchen eine Verbindung."), items: [] };
    return render();
  }
  ui.photos = { id: product.id, loading: true, items: [] };
  render();
  let result;
  try {
    result = { id: product.id, chain, items: await fetchPhotos(product.de || product.en, chain) };
  } catch {
    result = { id: product.id, error: t("The photos did not load. Try again in a moment.", "Die Fotos ließen sich nicht laden. Versuch es gleich noch einmal."), items: [] };
  }
  // Ignore the answer if the user has moved on to another product.
  if (ui.photos?.id === product.id && currentRoute().id === product.id) {
    ui.photos = result;
    render();
  }
}

// ---- Search helper ------------------------------------------------------------------

// When the app has no entry for what was typed, ask the helper (see
// helper.js). It waits until the user has stopped typing for two seconds,
// so a half-typed word is not sent; "now" skips the wait, for when the user
// presses the search key.
const HELPER_WAIT = 2000;
let helperTimer;
function helpSoon(now = false) {
  clearTimeout(helperTimer);
  const text = ui.query.trim();
  if (ui.helper?.query !== text) ui.helper = null;
  if (ui.helper || !canHelp || text.length < 3) return;
  const hits = catalog.search(text);
  if (hits.length && !hits[0].loose) return; // the app knows this one
  helperTimer = setTimeout(() => runHelper(text), now ? 0 : HELPER_WAIT);
}

async function runHelper(text) {
  if (ui.query.trim() !== text || !navigator.onLine) return;
  ui.helper = { query: text, loading: true };
  refresh();
  const answer = await askHelper(text, ui.heard === text);
  if (ui.query.trim() !== text) return; // the user has typed something else meanwhile

  // If the app has an entry for what the helper understood, that entry is
  // shown: it carries a checked tip.
  let product = null;
  for (const word of answer ? [answer.de, answer.en] : []) {
    const [top] = word ? catalog.search(word) : [];
    if (top && !top.loose) {
      product = top;
      break;
    }
  }
  ui.helper = { query: text, answer: answer ? { ...answer, product } : null };
  refresh();
}

// ---- Find by photo ----------------------------------------------------------------

// The user took a photo of a product or its barcode. Work out what it is
// and put that into the search, saying what was understood.
async function findByPhoto(file) {
  ui.query = "";
  ui.photoFind = { loading: true };
  render();

  try {
    let words = [];
    let label = "";
    const code = await readBarcode(file);
    if (code) {
      count("use", "barcode");
      const product = await lookUpBarcode(code);
      if (product) {
        words = [product.name];
        label = product.brand ? `${product.name} (${product.brand})` : product.name;
      }
    }
    if (!words.length) {
      count("use", "photo");
      const seen = await recognise(file);
      words = [seen.de, seen.en].filter(Boolean);
      label = words.join(" / ");
    }

    if (!words.length) {
      ui.photoFind = { error: t("Could not tell what this is. Try again closer to the product, or type the name on the pack.", "Das ließ sich nicht erkennen. Versuch es näher am Produkt oder tipp den Namen von der Packung ein.") };
    } else {
      // Search with the first word the app really knows; otherwise the closest results.
      const known = words.find((word) => {
        const hits = catalog.search(word);
        return hits.length && !hits[0].loose;
      });
      ui.query = known || words[0];
      ui.photoFind = { note: t(`Your photo looks like: ${label}`, `Dein Foto zeigt wohl: ${label}`) };
    }
  } catch (error) {
    ui.photoFind = {
      error: !navigator.onLine ? t("You are offline. Photo search needs a connection.", "Du bist offline. Die Fotosuche braucht eine Verbindung.")
        : error.status === 429 ? t("Photo search is used up for today. Please type the name instead.", "Die Fotosuche ist für heute aufgebraucht. Bitte tipp den Namen ein.")
        : t("Photo search did not answer. Try again in a moment, or type the name.", "Die Fotosuche antwortet nicht. Versuch es gleich noch einmal oder tipp den Namen ein."),
    };
  }
  render();
  helpSoon(); // the app may have no entry for what the photo shows
}

// ---- Find by voice ----------------------------------------------------------------

// The user tapped the microphone: record what they say, turn it into text
// and search for it (see voice.js). A second tap ends the recording early.
async function findByVoice() {
  if (ui.voice) return stopListening();
  ui.voice = "listening";
  ui.query = "";
  ui.photoFind = null;
  ui.helper = null;
  render();

  let said = "";
  let problem = "";
  try {
    said = await listen(() => {
      ui.voice = "working";
      render();
    });
    if (!said) problem = t("I did not hear anything. Tap the microphone and say the product.", "Ich habe nichts gehört. Tipp auf das Mikrofon und sag das Produkt.");
  } catch (error) {
    problem = ["NotAllowedError", "NotFoundError"].includes(error.name) ? t("Voice search needs the microphone. Allow it for this page, or type the name.", "Die Sprachsuche braucht das Mikrofon. Erlaube es für diese Seite oder tipp den Namen ein.")
      : !navigator.onLine ? t("You are offline. Voice search needs a connection.", "Du bist offline. Die Sprachsuche braucht eine Verbindung.")
      : error.status === 429 ? t("Voice search is used up for today. Please type the name instead.", "Die Sprachsuche ist für heute aufgebraucht. Bitte tipp den Namen ein.")
      : t("Voice search did not answer. Try again in a moment, or type the name.", "Die Sprachsuche antwortet nicht. Versuch es gleich noch einmal oder tipp den Namen ein.");
  }

  ui.voice = "";
  if (said) {
    ui.query = said;
    ui.heard = said; // tells the helper that these words may be misheard
    count("use", "voice");
  } else {
    ui.photoFind = { error: problem };
  }
  render();
  if (said) {
    countSearchSoon();
    helpSoon(true);
  }
}

// The two photo buttons are file fields; they report the photo with "change".
document.addEventListener("change", (event) => {
  if (!event.target.classList?.contains("photo-input")) return;
  const file = event.target.files[0];
  event.target.value = ""; // so the same photo can be chosen again
  if (file) findByPhoto(file);
});

// ---- Sharing and installing -----------------------------------------------------

// The address the app is served from, and a product's page for Google
// (made by make-pages.mjs). A shared link to that page shows a preview.
const SITE = new URL(".", location.href).href;
const productPage = (product) => `${SITE}${lang}/${lang === "de" ? product.page : product.id}.html`;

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
  // "Add to my list" under the search helper's answer.
  "add-helper"() {
    const answer = ui.helper?.answer;
    if (!answer) return;
    store.addToList(null, answer.de || answer.en || ui.helper.query, answer.section);
    toast(ADDED);
    renderFrame();
  },
  // The microphone in the search box.
  voice: findByVoice,
  "clear-search"() {
    ui.query = "";
    ui.photoFind = null;
    ui.helper = null;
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

  // Help at the shelf
  "show-photos"({ id }) {
    const product = catalog.productById(id);
    if (!product) return;
    store.setPhotos(true); // from now on photos load by themselves
    count("use", "photos");
    loadPhotos(product);
  },
  "show-other-photos"({ id }) {
    const product = catalog.productById(id);
    if (product) loadPhotos(product, true);
  },
  "photos-off"() {
    store.setPhotos(false);
    toast(t("Photos now load only when you tap", "Fotos laden jetzt nur noch auf Tipp"));
    render();
  },
  "show-staff"({ text }) {
    count("use", "staff");
    showLarge(text);
  },
  "speak-overlay": () => speak(document.getElementById("overlay-text").textContent),
  "check-sign"({ sec }) {
    ui.checked = sec;
    count("use", "check");
    render();
    document.getElementById("check-panel")?.scrollIntoView({ block: "nearest" });
  },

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
    ui.photos = null; // photos depend on the chain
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
      "Find anything in the supermarket: the section and the sign to look for. Free, no account.",
      "Finde alles im Supermarkt: die Abteilung und das passende Schild. Kostenlos, ohne Anmeldung."
    ), SITE);
  },
  "share-product"({ id }) {
    const product = catalog.productById(id);
    if (!product) return;
    const sign = catalog.sectionOf(product).de;
    shareLink("product", t(
      `${product.name} in the supermarket: look for the sign “${sign}”.`,
      `${product.name} im Supermarkt: Achte auf das Schild „${sign}“.`
    ), product.custom ? SITE : productPage(product)); // a user's own product has no page
  },
  async install() {
    if (!installOffer) return;
    installOffer.prompt();
    await installOffer.userChoice.catch(() => {});
    installOffer = null; // an offer can be used once
    ui.canInstall = false;
    refresh();
  },

  // Country buttons on the About screen.
  "set-country"({ country: code }) {
    if (code === country() && userChoseCountry()) return;
    switchCountry(code, true);
    render();
  },
  // The switch for anonymous counts on the About screen.
  "toggle-counting"() {
    setCounting(!countingOn());
    render();
  },

  // "This is my shop" on a shop's map; an empty id means "no longer my shop".
  "set-shop"({ id }) {
    store.setShop(id);
    toast(id ? t("Product pages now show this shop", "Die Produktseiten zeigen jetzt diesen Markt") : t("Shop removed", "Markt entfernt"));
    render();
  },

  // The user's own corrections and products
  "undo-move"({ id }) {
    store.moveProduct(id, null);
    catalog.refreshCatalog();
    toast(t("Back in its usual area", "Wieder im üblichen Bereich"));
    render();
  },
  "delete-custom"({ id }) {
    store.deleteCustomProduct(id);
    catalog.refreshCatalog();
    toast(t("Product deleted", "Produkt gelöscht"));
    location.hash = "#find";
  },
};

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
    helpSoon(true); // the user has finished typing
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
  "store-add"() {
    pickStore(value("store-chain"), value("store-name"), ui.here);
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
  ui.photoFind = null; // the user types now: the photo's answer is no longer the topic
  refresh();
  countSearchSoon();
  helpSoon();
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

// The way on a shop map is measured from the map as drawn, so it is drawn
// again when the window changes size or the fonts have arrived.
window.addEventListener("resize", drawRoutes);
document.fonts?.ready.then(drawRoutes);

// ---- Start ------------------------------------------------------------------

translateFrame();
window.addEventListener("hashchange", onNavigate);
onNavigate();
// The tutorial opens on the first visit to the start screen. A visitor who
// followed a link to one product gets that answer first, the tutorial later.
if (!store.state.seenIntro && currentRoute().name === "find") openIntro();
count("open", lang);
count("country", country());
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
