// Screens. Every function here returns HTML text; app.js puts it on the page
// and handles the taps (buttons carry a data-action, forms a data-form).
//
// Each screen answers one question first and tucks the extras into
// fold-out panels, so there is little to read while standing in an aisle.
//
// Every text is written in both languages, side by side: t("English", "Deutsch").

import { CHAINS, TRICKY_IDS, IMPRINT, OFFERS } from "./data.js";
import { state, activeStore, knownSpot, sharedSpot, isOnList, storeLabel } from "./store.js";
import { zones, sections, sectionById, sectionOf, productById, productsIn, search } from "./catalog.js";
import { storeMap } from "./map.js";
import { canLocate } from "./locate.js";
import { SHARED_API, sharingOn } from "./shared.js";
import { t, german, lang } from "./lang.js";

// Make user-typed text safe to place inside HTML.
export const esc = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const canSpeak = "speechSynthesis" in window;
const aisleText = (aisle) => t(`Aisle ${esc(aisle)}`, `Gang ${esc(aisle)}`);
const spotLabel = (spot) => (spot.aisle ? aisleText(spot.aisle) : t("Saved spot", "Gemerkter Platz"));
const chip = (product) => `<a class="chip" href="#p-${product.id}">${esc(product.name)}</a>`;
const backLink = (href) => `<a class="back" href="${href}">‹ ${t("Back", "Zurück")}</a>`;
const aboutLink = `<a class="more" href="#about">${t("About, privacy and imprint", "Über die App, Datenschutz und Impressum")} ›</a>`;

// A section in a drop-down list. English users also see the German sign word.
const sectionOption = (section) => (german ? esc(section.de) : `${esc(section.en)} (${esc(section.de)})`);
// The chain "Other" is the only chain name that needs translating.
const chainName = (chain) => (chain === "Other" ? t("Other", "Anderer Markt") : chain);

const DAY = 24 * 60 * 60 * 1000;
const dateText = (time) =>
  new Date(time).toLocaleDateString(german ? "de-DE" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

// True on an iPhone or iPad when the app runs in a browser tab instead of from
// the Home Screen. (An iPad calls itself a Mac, so touch tells them apart.)
const inIphoneBrowser = () =>
  (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) &&
  !navigator.standalone;

// ---- Shared pieces ----------------------------------------------------------

// An aisle reported by other shoppers of this store, with how sure it is.
function sharedCard(spot, store) {
  const trust = spot.votes >= 2
    ? t(`Confirmed by ${spot.votes} shoppers`, `Von ${spot.votes} Personen bestätigt`)
    : t("Reported by 1 shopper, not confirmed yet", "Von 1 Person gemeldet, noch nicht bestätigt");
  return `
    <div class="card shared">
      <p class="eyebrow">${t("From other shoppers", "Von anderen gemeldet")} · ${esc(storeLabel(store))}</p>
      <p class="own-aisle">${aisleText(spot.aisle)}</p>
      <p class="muted">${trust} · ${t("checked", "geprüft am")} ${dateText(spot.at)}</p>
      <div class="actions">
        <button class="btn btn-primary" data-action="agree-shared" data-item="${spot.item}" data-aisle="${esc(spot.aisle)}">${t("Correct", "Stimmt")}</button>
        <button class="btn btn-quiet" data-action="disagree-shared" data-item="${spot.item}">${t("Wrong", "Stimmt nicht")}</button>
      </div>
    </div>`;
}

// One line under the aisle buttons: who will see what is saved here.
function shareNote(store) {
  if (!SHARED_API) return "";
  if (!state.share) {
    return `<p class="muted">${t("Stays on this phone. Sharing is switched off.", "Bleibt auf diesem Handy. Teilen ist ausgeschaltet.")}</p>`;
  }
  return store.osm
    ? `<p class="muted">${t("Other shoppers of this store will see the aisle. No name, no note is shared.", "Andere, die hier einkaufen, sehen den Gang. Name und Notiz werden nicht geteilt.")}</p>`
    : `<p class="muted">${t("Stays on this phone: this store was added without location.", "Bleibt auf diesem Handy: Dieser Markt wurde ohne Standort hinzugefügt.")}</p>`;
}

// Link to the chain's own page for this week's offers, which change weekly.
function offersLink(store) {
  const url = store && OFFERS[store.chain];
  if (!url) return "";
  const text = t(`This week's offers at ${esc(store.chain)}`, `Angebote der Woche bei ${esc(store.chain)}`);
  return `<a class="more" href="${url}" target="_blank" rel="noopener">${text} ↗</a>`;
}

// Brand products from the online database (see online.js).
function onlineBlock(ui, text) {
  if (text.length < 3) return "";
  const online = ui.online;
  if (!online || online.query !== text) {
    return `<button class="btn" data-action="search-online">${t("Search brand products online", "Markenprodukte online suchen")}</button>`;
  }
  if (online.loading) return `<p class="muted" role="status">${t("Searching brand products…", "Suche Markenprodukte …")}</p>`;
  if (online.error) return `<p class="notice" role="status">${esc(online.error)}</p>`;
  if (!online.items.length) {
    return `<p class="muted" role="status">${t("No brand product found that can be placed reliably.", "Kein Markenprodukt gefunden, das sich sicher zuordnen lässt.")}</p>`;
  }
  return `
    <h2>${t("Brand products", "Markenprodukte")}</h2>
    <ul class="rows">
      ${online.items.map((item, i) => `
        <li class="row">
          <a class="row-main" href="#s-${item.sec}">
            <span class="row-text">
              <span class="row-name">${esc(item.name)}</span>
              ${item.brand ? `<span class="row-sub">${esc(item.brand)}</span>` : ""}
              <span class="row-where"><span class="row-sec" lang="de">${esc(sectionById(item.sec).de)}</span></span>
            </span>
          </a>
          <button class="add" data-action="add-online" data-index="${i}" aria-label="${t("Add to shopping list", "Auf die Einkaufsliste")}: ${esc(item.name)}">+</button>
        </li>`).join("")}
    </ul>
    <p class="muted">${t("Product data from Open Food Facts. The area is worked out from the food category.", "Produktdaten von Open Food Facts. Der Bereich ergibt sich aus der Produktkategorie.")}</p>`;
}

// The overhead aisle sign: the one thing to look for in the store.
function signBoard(section) {
  return `
    <p class="eyebrow">${t("Look up for this sign", "Achte auf dieses Schild")}</p>
    <div class="sign" lang="de">
      <strong class="sign-main">${esc(section.de)}</strong>
      <span class="sign-also">${section.signs.map(esc).join(" · ")}</span>
    </div>`;
}

// The floor plan with this area highlighted.
function mapCard(section) {
  return `
    <div class="map-card">
      ${storeMap(section.zoneId)}
      <p><strong>${esc(section.zone)}</strong> <span class="muted">${t("Typical layout; your store may differ.", "Typischer Aufbau; dein Markt kann abweichen.")}</span></p>
    </div>`;
}

// A fold-out panel. It stays open across re-draws while its id is in ui.open.
function panel(ui, id, title, body) {
  return `
    <details class="card" id="${id}" ${ui.open.has(id) ? "open" : ""}>
      <summary>${title}</summary>
      ${body}
    </details>`;
}

// A ready-made German sentence to show or play to a member of staff.
// Only offered in English: German speakers do not need it.
function askPanel(ui, name, englishName = name) {
  if (german) return "";
  const sentence = `Entschuldigung, wo finde ich ${name}?`;
  return panel(ui, "ask-panel", "Ask staff in German", `
    <p class="ask-de" lang="de">${esc(sentence)}</p>
    <p class="muted">Excuse me, where can I find ${esc(englishName.toLowerCase())}?</p>
    <div class="actions">
      <button class="btn" data-action="show-big" data-text="${esc(sentence)}">Show it large</button>
      ${canSpeak ? `<button class="btn" data-action="speak" data-text="${esc(sentence)}">Hear it</button>` : ""}
    </div>`);
}

// Number buttons 1 to 12 for saving an aisle with one tap.
function aisleButtons(action, id, current) {
  const numbers = Array.from({ length: 12 }, (_, i) => String(i + 1));
  return `
    <div class="chips">
      ${numbers.map((n) => `
        <button type="button" class="chip num ${n === current ? "is-on" : ""}" data-action="${action}"
          data-id="${id}" data-aisle="${n}" aria-pressed="${n === current}">${n}</button>`).join("")}
    </div>`;
}

// Ways to tell the app which store you are in: by location or by chain.
function storePicker(ui, withChains = true) {
  const nearby = ui.nearby || [];
  return `
    ${canLocate ? `
      <button class="btn btn-primary" data-action="locate" ${ui.locating ? "disabled" : ""}>
        ${ui.locating ? t("Looking for shops near you…", "Suche Märkte in deiner Nähe …") : t("Use my current location", "Meinen Standort verwenden")}
      </button>
      <p class="muted">${t("Sends your position once to OpenStreetMap to list the shops around you.", "Sendet deinen Standort einmal an OpenStreetMap, um die Märkte in der Nähe aufzulisten.")}</p>` : ""}
    ${ui.locateMessage ? `<p class="notice" role="status">${esc(ui.locateMessage)}</p>` : ""}
    ${nearby.length ? `
      <ul class="rows">
        ${nearby.map((shop, i) => `
          <li class="row">
            <button class="row-main" data-action="add-nearby" data-index="${i}">
              <span class="row-text">
                <span class="row-name">${esc(shop.chain)}</span>
                <span class="row-sub">${shop.name ? `${esc(shop.name)} · ` : ""}${shop.distance} m ${t("away", "entfernt")}</span>
              </span>
              <span class="row-arrow" aria-hidden="true">›</span>
            </button>
          </li>`).join("")}
      </ul>` : ""}
    ${withChains ? `
      <p class="muted">${canLocate ? t("Or pick the chain:", "Oder wähl die Kette:") : t("Pick the chain:", "Wähl die Kette:")}</p>
      <div class="chips">
        ${CHAINS.slice(0, 8).map((chain) => `<button class="chip" data-action="quick-store" data-chain="${esc(chain)}">${esc(chain)}</button>`).join("")}
      </div>` : ""}`;
}

// One product line in a list.
function productRow(product) {
  const section = sectionOf(product);
  const spot = knownSpot(product);
  const on = isOnList(product.id);
  // Second line: English users see the German shelf label. German users
  // already read it as the name, so only "own product" is worth a line.
  const ownText = t("Your own product", "Eigenes Produkt");
  const sub = german ? (product.custom ? ownText : "") : product.de || ownText;
  const where = product.notSold
    ? `<span class="pill pill-warn">${t("Not in supermarkets", "Nicht im Supermarkt")}</span>`
    : `${spot ? `<span class="pill ${spot.shared ? "pill-shared" : "pill-own"}">${spotLabel(spot)}</span>` : ""}<span class="row-sec" lang="de">${esc(section.de)}</span>`;
  const listLabel = on
    ? t("Remove from shopping list", "Von der Einkaufsliste entfernen")
    : t("Add to shopping list", "Auf die Einkaufsliste");
  return `
    <li class="row">
      <a class="row-main" href="#p-${product.id}">
        <span class="row-text">
          <span class="row-name">${esc(product.name)}</span>
          ${sub ? `<span class="row-sub" lang="de">${esc(sub)}</span>` : ""}
          <span class="row-where">${where}</span>
        </span>
      </a>
      <button class="add ${on ? "is-on" : ""}" data-action="toggle-list" data-id="${product.id}"
        aria-pressed="${on}" aria-label="${listLabel}: ${esc(product.name)}">${on ? "✓" : "+"}</button>
    </li>`;
}

const productList = (products) => `<ul class="rows">${products.map(productRow).join("")}</ul>`;

// ---- Find -------------------------------------------------------------------

export function viewFind(ui) {
  return `
    <div class="sign sign-hero">
      <label class="sign-main" for="q" lang="de">Wo finde ich …?</label>
      ${german ? "" : `<span class="sign-also">Where do I find …?</span>`}
      <form class="search" role="search" data-form="search">
        <input id="q" type="search" value="${esc(ui.query)}" placeholder="${t("pizza, Hefe, bin bags", "Pizza, Hefe, Müllbeutel")}"
          autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        <button type="button" class="search-clear" data-action="clear-search" aria-label="${t("Clear search", "Suche leeren")}">×</button>
      </form>
    </div>
    <div id="results">${findResults(ui)}</div>`;
}

// The part below the search box. Re-drawn on every keystroke.
export function findResults(ui) {
  const text = ui.query.trim();
  if (!text) return findStart(ui);

  const hits = search(text);
  if (hits.length) return `${productList(hits)}${onlineBlock(ui, text)}`;

  return `
    <div class="card">
      <h2>${t(`No match for “${esc(text)}”`, `Kein Treffer für „${esc(text)}“`)}</h2>
      <p class="muted">${t("Check the spelling, or type the German word printed on the package.", "Prüf die Schreibweise oder tipp das Wort ein, das auf der Packung steht.")}</p>
      <div class="actions">
        <button class="btn" data-action="add-text" data-text="${esc(text)}">${t("Add to my list anyway", "Trotzdem auf die Liste")}</button>
      </div>
    </div>
    ${onlineBlock(ui, text)}
    ${askPanel(ui, text)}
    ${panel(ui, "custom-panel", t("Found it in the store? Save it", "Im Markt gefunden? Merk es dir"), `
      <form data-form="custom">
        <label for="custom-sec">${t(`Which area was “${esc(text)}” in?`, `In welchem Bereich stand „${esc(text)}“?`)}</label>
        <select id="custom-sec">
          ${sections.map((s) => `<option value="${s.id}">${sectionOption(s)}</option>`).join("")}
        </select>
        <button class="btn btn-primary">${t("Save as my product", "Als eigenes Produkt speichern")}</button>
      </form>`)}`;
}

function findStart(ui) {
  const recent = state.recent.map(productById).filter(Boolean).slice(0, 4);
  const tricky = TRICKY_IDS.map(productById).filter(Boolean);
  return `
    ${recent.length ? `<h2>${t("Looked up recently", "Zuletzt gesucht")}</h2><div class="chips">${recent.map(chip).join("")}</div>` : ""}
    <h2>${t("Often hard to find", "Oft schwer zu finden")}</h2>
    <div class="chips">${tricky.map(chip).join("")}</div>
    ${state.stores.length ? "" : `
      <div class="card">
        <h2>${t("Which store are you in?", "In welchem Markt bist du?")}</h2>
        <p class="muted">${t("Optional. Then you can save aisles for this store.", "Freiwillig. Dann kannst du dir Gänge für diesen Markt merken.")}</p>
        ${storePicker(ui)}
      </div>`}
    ${aboutLink}`;
}

// ---- Product ----------------------------------------------------------------

export function viewProduct(product, ui) {
  const backHref = "#" + ui.lastTab;
  if (!product) return viewMissing(backHref);

  const section = sectionOf(product);
  const store = activeStore();
  const spot = knownSpot(product);
  const own = store?.spots[product.id];
  const on = isOnList(product.id);

  // English users learn the word printed on the shelf label. In German the
  // name already is that word.
  const ownLead = `<p class="lead">${t("Your own product", "Eigenes Produkt")}</p>`;
  const labelLead = german ? "" : `<p class="lead">On the shelf label: <strong lang="de">${esc(product.de)}</strong></p>`;
  const head = `
    ${backLink(backHref)}
    <h1>${esc(product.name)}</h1>
    ${product.de ? labelLead : ownLead}`;

  const listButton = `
    <button class="btn btn-primary btn-wide ${on ? "is-on" : ""}" data-action="toggle-list" data-id="${product.id}" aria-pressed="${on}">
      ${on ? t("On your list ✓ · tap to remove", "Auf deiner Liste ✓ · tippen zum Entfernen") : t("Add to shopping list", "Auf die Einkaufsliste")}
    </button>`;

  if (product.notSold) {
    return `${head}
      <div class="card warn">
        <p class="eyebrow">${t("Not in supermarkets", "Nicht im Supermarkt")}</p>
        <p>${esc(product.notSold)}</p>
      </div>
      ${listButton}`;
  }

  // Regular visitors only need the aisle number, so it comes first.
  // Shelves get rearranged, so a saved aisle shows its date and can be
  // confirmed or dropped. After three months the app asks to check it.
  const isOld = spot?.at && Date.now() - spot.at > 90 * DAY;
  const ownCard = !spot ? "" : spot.shared ? sharedCard(spot, store) : `
    <div class="card own">
      <p class="eyebrow">${spot.exact ? t("Your saved spot", "Dein gemerkter Platz") : t("Your aisle for this area", "Dein Gang für diesen Bereich")} · ${esc(storeLabel(store))}</p>
      <p class="own-aisle">${spotLabel(spot)}</p>
      ${spot.note ? `<p>${esc(spot.note)}</p>` : ""}
      <p class="muted">${spot.at ? t(`Checked ${dateText(spot.at)}.`, `Geprüft am ${dateText(spot.at)}.`) : ""}${isOld ? t(" Stores rearrange shelves. Is it still there?", " Märkte räumen um. Steht es noch dort?") : ""}</p>
      <div class="actions">
        ${isOld ? `<button class="btn" data-action="confirm-spot" data-id="${product.id}">${t("Still right", "Stimmt noch")}</button>` : ""}
        <button class="btn btn-quiet" data-action="spot-gone" data-id="${product.id}">${t("Not here any more", "Steht nicht mehr hier")}</button>
      </div>
    </div>`;

  // Lets the user fix a product that sits in another area in their store.
  const mailSubject = t("ShelfScout correction: ", "ShelfScout Korrektur: ") + product.name;
  const reportMail = IMPRINT.email ? `mailto:${IMPRINT.email}?subject=${encodeURIComponent(mailSubject)}` : "";
  const wrongBody = `
    <form data-form="move" data-id="${product.id}">
      <label for="move-sec">${t("In my store this is in a different area", "In meinem Markt steht das in einem anderen Bereich")}</label>
      <select id="move-sec">
        ${sections.map((s) => `<option value="${s.id}" ${s.id === section.id ? "selected" : ""}>${sectionOption(s)}</option>`).join("")}
      </select>
      <div class="actions">
        <button class="btn btn-primary">${t("Move it", "Verschieben")}</button>
        ${product.moved ? `<button type="button" class="btn" data-action="undo-move" data-id="${product.id}">${t("Undo my change", "Meine Änderung zurücknehmen")}</button>` : ""}
      </div>
    </form>
    ${reportMail ? `<p class="muted">${t("Tell us, so it gets fixed for everyone:", "Sag uns Bescheid, dann wird es für alle korrigiert:")} <a href="${reportMail}">${esc(IMPRINT.email)}</a></p>` : ""}`;

  const saveBody = store ? `
    <p class="muted">${t(`Which aisle in ${esc(storeLabel(store))}?`, `Welcher Gang bei ${esc(storeLabel(store))}?`)}</p>
    ${aisleButtons("pick-aisle", product.id, own?.aisle)}
    ${shareNote(store)}
    <form data-form="spot" data-id="${product.id}">
      <label for="spot-aisle">${t("Other aisle", "Anderer Gang")}</label>
      <input id="spot-aisle" value="${esc(own?.aisle)}" placeholder="${t("e.g. 14 or B", "z. B. 14 oder B")}" maxlength="12" autocomplete="off">
      <label for="spot-note">${t("Note (optional)", "Notiz (freiwillig)")}</label>
      <input id="spot-note" value="${esc(own?.note)}" placeholder="${t("e.g. left side, bottom shelf", "z. B. linke Seite, unterstes Fach")}" maxlength="80" autocomplete="off">
      <div class="actions">
        <button class="btn btn-primary">${t("Save", "Speichern")}</button>
        ${own ? `<button type="button" class="btn" data-action="clear-spot" data-id="${product.id}">${t("Forget it", "Vergessen")}</button>` : ""}
      </div>
    </form>` : `
    <p class="muted">${t("First tell the app which store you are in.", "Sag der App zuerst, in welchem Markt du bist.")}</p>
    ${storePicker(ui)}`;

  // Neighbours: the products listed around it in the same area.
  const shelf = productsIn(section.id);
  const at = shelf.findIndex((item) => item.id === product.id);
  const from = Math.max(0, Math.min(at - 4, shelf.length - 9));
  const neighbours = shelf.slice(from, from + 9).filter((item) => item.id !== product.id);

  return `${head}
    ${ownCard}
    ${signBoard(section)}
    ${product.moved ? `<p class="muted">${t("You moved this product to this area.", "Du hast dieses Produkt in diesen Bereich verschoben.")}</p>` : ""}
    ${mapCard(section)}
    <div class="card tip"><p>${esc(product.moved ? section.tip : product.tip || section.tip)}</p></div>
    ${listButton}
    ${panel(ui, "spot-panel", own ? t("Change your saved aisle", "Gemerkten Gang ändern") : t("Found it? Save the aisle", "Gefunden? Gang merken"), saveBody)}
    ${askPanel(ui, product.de || product.en, product.en)}
    ${neighbours.length ? panel(ui, "also-panel", t("Also in this area", "Auch in diesem Bereich"), `
      <div class="chips">${neighbours.map(chip).join("")}</div>
      <a class="more" href="#s-${section.id}">${t("Everything in", "Alles in")} <span lang="de">${esc(section.de)}</span> ›</a>`) : ""}
    ${product.custom ? "" : panel(ui, "wrong-panel", t("Something wrong?", "Stimmt etwas nicht?"), wrongBody)}
    ${product.custom ? `<button class="btn btn-quiet" data-action="delete-custom" data-id="${product.id}">${t("Delete my product", "Mein Produkt löschen")}</button>` : ""}`;
}

function viewMissing(backHref) {
  return `
    ${backLink(backHref)}
    <div class="card">
      <h2>${t("This page no longer exists", "Diese Seite gibt es nicht mehr")}</h2>
      <p class="muted">${t("The product or area may have been deleted.", "Das Produkt oder der Bereich wurde vielleicht gelöscht.")}</p>
    </div>`;
}

// ---- Map --------------------------------------------------------------------

export function viewMap(ui) {
  const store = activeStore();
  const zone = zones.find((entry) => entry.id === ui.zone);
  const shown = zone ? sections.filter((section) => section.zoneId === zone.id) : sections;

  return `
    <h1>${t("Store map", "Marktplan")}</h1>
    <p class="lead">${t("A typical German grocery store. Tap an area to see what is there.", "Ein typischer deutscher Supermarkt. Tipp auf einen Bereich, um zu sehen, was dort steht.")}</p>
    ${storeMap(ui.zone, true)}
    <div class="group-head">
      <h2>${zone ? esc(zone.text) : t("All areas in walking order", "Alle Bereiche in Laufrichtung")}</h2>
      ${zone ? `<button class="btn btn-quiet" data-action="pick-zone" data-id="">${t("Show all", "Alle zeigen")}</button>` : ""}
    </div>
    <ul class="rows">
      ${shown.map((section) => `
        <li class="row">
          <a class="row-main" href="#s-${section.id}">
            <span class="stop">${section.stop}</span>
            <span class="row-text">
              <span class="row-sign" lang="de">${esc(section.de)}</span>
              <span class="row-sub">${german ? section.signs.map(esc).join(" · ") : esc(section.en)}</span>
            </span>
            ${store?.aisles[section.id] ? `<span class="pill pill-own">${aisleText(store.aisles[section.id])}</span>` : ""}
            <span class="row-arrow" aria-hidden="true">›</span>
          </a>
        </li>`).join("")}
    </ul>`;
}

export function viewSection(section, ui) {
  const backHref = "#" + ui.lastTab;
  if (!section) return viewMissing(backHref);
  const store = activeStore();
  const aisle = store?.aisles[section.id];
  const shared = aisle ? null : sharedSpot(store, "s:" + section.id);

  return `
    ${backLink(backHref)}
    <h1>${esc(section.name)}</h1>
    ${aisle ? `
      <div class="card own">
        <p class="eyebrow">${t("Your aisle", "Dein Gang")} · ${esc(storeLabel(store))}</p>
        <p class="own-aisle">${aisleText(aisle)}</p>
      </div>` : ""}
    ${shared ? sharedCard(shared, store) : ""}
    ${signBoard(section)}
    ${mapCard(section)}
    <div class="card tip"><p>${esc(section.tip)}</p></div>
    ${section.id === "nonfood" ? offersLink(store) : ""}
    ${store ? panel(ui, "spot-panel", aisle ? t("Change the aisle of this area", "Gang dieses Bereichs ändern") : t("Save the aisle of this area", "Gang dieses Bereichs merken"), `
      <p class="muted">${t(`Which aisle in ${esc(storeLabel(store))}? Every product here will then show it.`, `Welcher Gang bei ${esc(storeLabel(store))}? Alle Produkte hier zeigen ihn dann an.`)}</p>
      ${aisleButtons("pick-section-aisle", section.id, aisle)}
      ${shareNote(store)}
      <form class="inline" data-form="aisle" data-id="${section.id}">
        <label class="visually-hidden" for="aisle-input">${t("Other aisle", "Anderer Gang")}</label>
        <input id="aisle-input" value="${esc(aisle)}" placeholder="${t("Other, e.g. 14 or B", "Anderer, z. B. 14 oder B")}" maxlength="12" autocomplete="off">
        <button class="btn btn-primary">${t("Save", "Speichern")}</button>
      </form>`) : ""}
    <h2>${t("What you find here", "Das findest du hier")}</h2>
    ${productList(productsIn(section.id))}`;
}

// ---- Shopping list ----------------------------------------------------------

export function viewList() {
  const store = activeStore();

  // Group the items by store area, in walking order. Free text goes last.
  const groups = new Map();
  for (const item of state.list) {
    const product = item.productId ? productById(item.productId) : null;
    const section = product ? (product.notSold ? null : sectionOf(product)) : sectionById(item.sec);
    const key = section ? section.stop : 999;
    if (!groups.has(key)) groups.set(key, { section, entries: [] });
    groups.get(key).entries.push({ item, product });
  }
  const ordered = [...groups.entries()].sort((a, b) => a[0] - b[0]).map(([, group]) => group);
  const doneCount = state.list.filter((item) => item.done).length;

  // Second line of a row: the German shelf label, unless the row already says it.
  const shelfLabel = (item, product) => {
    const label = product.de || product.en;
    return label === item.text ? "" : `<span class="row-sub" lang="de">${esc(label)}</span>`;
  };

  const row = ({ item, product }) => `
    <li class="row ${item.done ? "is-done" : ""}">
      <label class="check">
        <input type="checkbox" data-action="toggle-done" data-id="${item.id}" ${item.done ? "checked" : ""}>
        <span class="row-text">
          <span class="row-name">${esc(item.text)}</span>
          ${product ? shelfLabel(item, product) : ""}
        </span>
      </label>
      ${product ? `<a class="row-go" href="#p-${product.id}" aria-label="${t(`Where is ${esc(product.name)}?`, `Wo ist ${esc(product.name)}?`)}">${t("Where?", "Wo?")}</a>` : ""}
    </li>`;

  const removeTicked = t(
    `Remove ${doneCount} ticked ${doneCount === 1 ? "item" : "items"}`,
    `${doneCount} ${doneCount === 1 ? "abgehakten" : "abgehakte"} Artikel entfernen`
  );

  return `
    <h1>${t("Shopping list", "Einkaufsliste")}</h1>
    <form class="inline" data-form="list-add">
      <label class="visually-hidden" for="list-input">${t("Add an item", "Artikel hinzufügen")}</label>
      <input id="list-input" placeholder="${t("Add milk, Brot, bin bags", "Milch, Brot, Müllbeutel")}" autocomplete="off" autocapitalize="off" enterkeyhint="done" maxlength="60">
      <button class="btn btn-primary">${t("Add", "Hinzufügen")}</button>
    </form>
    ${state.list.length ? `
      <p class="muted">${t("Sorted in walking order: start at the top, finish at the checkout.", "In Laufrichtung sortiert: oben anfangen, an der Kasse aufhören.")}</p>
      ${ordered.map((group) => `
        <section class="group">
          <div class="group-head">
            <h2 class="row-sign" ${group.section ? `lang="de"` : ""}>${group.section ? esc(group.section.de) : t("Other items", "Sonstiges")}</h2>
            ${group.section && store?.aisles[group.section.id] ? `<span class="pill pill-own">${aisleText(store.aisles[group.section.id])}</span>` : ""}
          </div>
          <ul class="rows">${group.entries.map(row).join("")}</ul>
        </section>`).join("")}
      ${doneCount ? `<button class="btn btn-quiet" data-action="clear-done">${removeTicked}</button>` : ""}`
    : `
      <div class="card">
        <h2>${t("Nothing on the list yet", "Noch nichts auf der Liste")}</h2>
        <p class="muted">${t("Type an item above, or tap + next to any product. The list sorts itself so you walk through the store once.", "Tipp oben einen Artikel ein oder tipp bei einem Produkt auf +. Die Liste sortiert sich so, dass du nur einmal durch den Markt gehst.")}</p>
      </div>`}`;
}

// ---- My stores --------------------------------------------------------------

export function viewStores(ui) {
  const active = activeStore();

  const storeCard = (store) => {
    const saved = Object.keys(store.aisles).length + Object.keys(store.spots).length;
    const fromOthers = sharingOn() ? Object.keys(store.shared?.items || {}).length : 0;
    const isActive = active?.id === store.id;
    return `
      <li class="card store ${isActive ? "is-active" : ""}">
        <h2>${esc(storeLabel(store))}</h2>
        <p class="muted">${t(`${saved} saved by you`, `${saved} von dir gemerkt`)}${fromOthers ? ` · ${t(`${fromOthers} from other shoppers`, `${fromOthers} von anderen`)}` : ""}</p>
        ${offersLink(store)}
        <div class="actions">
          ${isActive
            ? `<span class="pill pill-own">${t("Shopping here", "Hier kaufst du ein")}</span>`
            : `<button class="btn btn-primary" data-action="select-store" data-id="${store.id}">${t("Shop here", "Hier einkaufen")}</button>`}
          <button class="btn btn-quiet" data-action="delete-store" data-id="${store.id}">
            ${ui.confirmDelete === store.id ? t("Tap again to delete", "Zum Löschen noch mal tippen") : t("Delete", "Löschen")}
          </button>
        </div>
      </li>`;
  };

  return `
    ${backLink("#" + ui.lastTab)}
    <h1>${t("My stores", "Meine Märkte")}</h1>
    <p class="lead">${t("Save an aisle once and the app shows it first on your next visit.", "Merk dir einen Gang einmal, und die App zeigt ihn beim nächsten Besuch zuerst.")}</p>
    ${state.stores.length ? `
      <ul class="stores">${state.stores.map(storeCard).join("")}</ul>
      ${active ? `<button class="btn" data-action="select-store" data-id="">${t("I am in a different store", "Ich bin in einem anderen Markt")}</button>` : ""}` : ""}
    ${SHARED_API ? `
      <label class="card check-card">
        <input type="checkbox" data-action="toggle-share" ${state.share ? "checked" : ""}>
        <span><strong>${t("Share the aisles I save", "Gemerkte Gänge teilen")}</strong>
        <span class="muted">${t("Other shoppers of the same store see them. No name, no account. Works for stores added with your location.", "Andere, die im selben Markt einkaufen, sehen sie. Kein Name, kein Konto. Funktioniert bei Märkten, die du per Standort hinzugefügt hast.")}</span></span>
      </label>` : ""}
    <div class="card">
      <h2>${t("Add a store", "Markt hinzufügen")}</h2>
      ${storePicker(ui, false)}
      <form data-form="store-add">
        <label for="store-chain">${canLocate ? t("Or choose the chain", "Oder wähl die Kette") : t("Chain", "Kette")}</label>
        <select id="store-chain">${CHAINS.map((chain) => `<option value="${esc(chain)}">${esc(chainName(chain))}</option>`).join("")}</select>
        <label for="store-name">${t("Postcode or street (optional)", "Postleitzahl oder Straße (freiwillig)")}</label>
        <input id="store-name" placeholder="${t("e.g. 60314 or Hanauer Landstraße", "z. B. 60314 oder Hanauer Landstraße")}" maxlength="40" autocomplete="off">
        <button class="btn btn-primary">${t("Add store", "Markt hinzufügen")}</button>
      </form>
    </div>
    ${aboutLink}`;
}

// ---- About ------------------------------------------------------------------

export function viewAbout(ui) {
  const imprint = [IMPRINT.name, IMPRINT.address, IMPRINT.email].filter(Boolean);
  const languageButton = (code, name) => `
    <button class="chip ${lang === code ? "is-on" : ""}" data-action="set-language" data-lang="${code}" aria-pressed="${lang === code}" lang="${code}">${name}</button>`;

  return `
    ${backLink("#" + ui.lastTab)}
    <h1>${t("About ShelfScout", "Über ShelfScout")}</h1>
    <div class="card">
      <h2>${t("How accurate is it?", "Wie genau ist die App?")}</h2>
      <p>${t(
        "<strong>Which area a product is in:</strong> reliable. Pizza is in the frozen area in every store.",
        "<strong>In welchem Bereich ein Produkt steht:</strong> zuverlässig. Pizza liegt in jedem Markt in der Tiefkühlung."
      )}</p>
      <p>${t(
        "<strong>Where that area is in your branch:</strong> a typical layout. No German chain publishes shelf positions or live stock, so no app can show them.",
        "<strong>Wo dieser Bereich in deinem Markt ist:</strong> ein typischer Aufbau. Keine deutsche Kette veröffentlicht Regalplätze oder aktuelle Bestände, deshalb kann keine App sie zeigen."
      )}</p>
      <p>${t(
        "<strong>The aisles you save:</strong> exact for your store. They show their date, because stores rearrange shelves.",
        "<strong>Die Gänge, die du dir merkst:</strong> genau für deinen Markt. Sie zeigen ihr Datum, weil Märkte umräumen."
      )}</p>
      <p>${t(
        "<strong>Brand products:</strong> looked up in Open Food Facts, an open product database. Products that cannot be placed clearly are left out.",
        "<strong>Markenprodukte:</strong> aus Open Food Facts, einer offenen Produktdatenbank. Produkte, die sich nicht klar zuordnen lassen, werden weggelassen."
      )}</p>
    </div>
    <div class="card">
      <h2>${t("Privacy", "Datenschutz")}</h2>
      <p>${t(
        "No account, no tracking, no adverts. Your stores, saved aisles and shopping list stay on this device.",
        "Kein Konto, kein Tracking, keine Werbung. Deine Märkte, gemerkten Gänge und deine Einkaufsliste bleiben auf diesem Gerät."
      )}</p>
      ${inIphoneBrowser() ? `<p>${t(
        "On an iPhone, a browser tab can lose this data after a week without a visit. To keep it, tap Share in your browser, then “Add to Home Screen”.",
        "Auf dem iPhone kann ein Browser-Tab diese Daten nach einer Woche ohne Besuch verlieren. Damit sie bleiben, tipp im Browser auf Teilen und dann auf „Zum Home-Bildschirm“."
      )}</p>` : ""}
      <p>${t(
        "Your position is read when you tap “Use my current location”. It is sent once to the OpenStreetMap Overpass service (overpass-api.de) to list nearby shops, and is saved with the store on this device. If you have allowed location, the app also reads it when it opens, to select the saved store you are standing in; that position is not sent anywhere.",
        "Dein Standort wird gelesen, wenn du auf „Meinen Standort verwenden“ tippst. Er wird einmal an den Overpass-Dienst von OpenStreetMap (overpass-api.de) gesendet, um Märkte in der Nähe aufzulisten, und mit dem Markt auf diesem Gerät gespeichert. Hast du den Standort erlaubt, liest die App ihn auch beim Öffnen, um den gespeicherten Markt auszuwählen, in dem du stehst; dieser Standort wird nirgendwohin gesendet."
      )}</p>
      ${SHARED_API ? `<p>${t(
        "If “Share the aisles I save” is on, an aisle you save in a store added by location is sent to the ShelfScout sharing service together with the shop’s OpenStreetMap number and a random id that is different for every store. No name, no note and no position is sent. You can switch it off under My stores.",
        "Ist „Gemerkte Gänge teilen“ eingeschaltet, wird ein Gang, den du dir in einem per Standort hinzugefügten Markt merkst, an den ShelfScout-Dienst gesendet, zusammen mit der OpenStreetMap-Nummer des Marktes und einer zufälligen Kennung, die für jeden Markt anders ist. Name, Notiz und Standort werden nicht gesendet. Du kannst das unter „Meine Märkte“ ausschalten."
      )}</p>` : ""}
      <p>${t(
        "When you tap “Search brand products online”, the words you typed are sent to Open Food Facts (openfoodfacts.org).",
        "Wenn du auf „Markenprodukte online suchen“ tippst, wird dein Suchtext an Open Food Facts (openfoodfacts.org) gesendet."
      )}</p>
      <p>${t(
        "Store data © OpenStreetMap contributors. Product data © Open Food Facts contributors.",
        "Marktdaten © OpenStreetMap-Mitwirkende. Produktdaten © Open-Food-Facts-Mitwirkende."
      )}</p>
    </div>
    <div class="card">
      <h2>${t("Language", "Sprache")}</h2>
      <div class="chips">${languageButton("de", "Deutsch")}${languageButton("en", "English")}</div>
      <p class="muted">${t(
        "The app follows the language of your phone until you choose one here.",
        "Die App folgt der Sprache deines Handys, bis du hier eine wählst."
      )}</p>
    </div>
    <button class="btn" data-action="intro-open">${t("Show the tutorial again", "Anleitung noch einmal zeigen")}</button>
    ${imprint.length ? `
      <div class="card">
        <h2>${t("Imprint (Impressum)", "Impressum")}</h2>
        ${imprint.map((line) => `<p>${esc(line)}</p>`).join("")}
      </div>` : ""}`;
}

// ---- Tutorial ---------------------------------------------------------------
// Shown once on the first visit: a few cards to swipe through. The pictures
// are built from the app's own pieces, so they always look like the real thing.

// The two icons of the iPhone's own "Share" and "Add to Home Screen" buttons.
const ICON_SHARE = `<svg viewBox="0 0 24 24"><path d="M12 15V3m0 0L8 7m4-4 4 4"/><path d="M8 10H6v11h12V10h-2"/></svg>`;
const ICON_ADD = `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>`;

export function viewIntro() {
  const cards = [
    {
      title: t("Type what you need", "Tipp ein, was du suchst"),
      text: t(
        "English or German, typos are fine. Try pizza, Hefe or bin bags.",
        "Deutsch oder Englisch, Tippfehler sind kein Problem. Probier Pizza, Hefe oder Müllbeutel."
      ),
      art: `
        <div class="sign">
          <strong class="sign-main" lang="de">Wo finde ich …?</strong>
          <span class="fake-input">pizza<span class="caret"></span></span>
        </div>`,
    },
    {
      title: t("Look up for the sign", "Achte auf das Schild"),
      text: t(
        "You get the German sign above the aisle and a map with the way from the entrance.",
        "Du siehst das Schild über dem Gang und einen Plan mit dem Weg vom Eingang."
      ),
      art: `
        <div class="sign" lang="de">
          <strong class="sign-main">Tiefkühlkost</strong>
          <span class="sign-also">TK · Pizza · Eis</span>
        </div>
        ${storeMap("frozen")}`,
    },
    {
      title: t("Found it? Tap the aisle", "Gefunden? Tipp auf den Gang"),
      text: sharingOn()
        ? t(
          "One tap saves the aisle number. Next time it shows first, and other shoppers of that store see it too.",
          "Ein Tipp speichert die Gangnummer. Beim nächsten Mal steht sie ganz oben, und andere, die dort einkaufen, sehen sie auch."
        )
        : t(
          "One tap saves the aisle number. Next time the app shows it first.",
          "Ein Tipp speichert die Gangnummer. Beim nächsten Mal zeigt die App sie zuerst."
        ),
      art: `
        <div class="card own">
          <p class="eyebrow">${t("Your saved spot", "Dein gemerkter Platz")}</p>
          <p class="own-aisle">${aisleText("4")}</p>
        </div>
        <div class="chips">
          ${[1, 2, 3, 4, 5, 6].map((n) => `<span class="chip num ${n === 4 ? "is-on" : ""}">${n}</span>`).join("")}
        </div>`,
    },
    {
      title: t("Shop in walking order", "Einkaufen in Laufrichtung"),
      text: t(
        "Your list sorts itself from the entrance to the checkout, so you walk through the store once.",
        "Deine Liste sortiert sich vom Eingang bis zur Kasse. So gehst du nur einmal durch den Markt."
      ),
      art: `
        <ul class="rows">
          ${[
            ["Obst & Gemüse", t("Apples", "Äpfel"), true],
            ["Molkereiprodukte", t("Milk", "Milch"), false],
            ["Tiefkühlkost", t("Frozen pizza", "Tiefkühlpizza"), false],
          ].map(([area, item, done]) => `
            <li class="row ${done ? "is-done" : ""}">
              <span class="check">
                <span class="fake-box ${done ? "is-on" : ""}"></span>
                <span class="row-text"><span class="row-name">${item}</span><span class="row-sub" lang="de">${area}</span></span>
              </span>
            </li>`).join("")}
        </ul>`,
    },
  ];

  // Safari may delete a website's saved data after a week without a visit.
  // An app on the Home Screen is spared, so iPhone users get one more card.
  if (inIphoneBrowser()) {
    cards.push({
      title: t("Keep it on your Home Screen", "Leg die App auf den Home-Bildschirm"),
      text: t(
        "Tap Share in your browser, then “Add to Home Screen”. The app then keeps your saved aisles; in a browser tab an iPhone can delete them after a week without a visit.",
        "Tipp im Browser auf Teilen und dann auf „Zum Home-Bildschirm“. So bleiben deine gemerkten Gänge erhalten; in einem Browser-Tab kann das iPhone sie nach einer Woche ohne Besuch löschen."
      ),
      art: `
        <ol class="steps">
          <li class="step"><span class="chip num is-on">1</span><span>${t("Share", "Teilen")}</span>${ICON_SHARE}</li>
          <li class="step"><span class="chip num is-on">2</span><span>${t("Add to Home Screen", "Zum Home-Bildschirm")}</span>${ICON_ADD}</li>
        </ol>`,
    });
  }

  return `
    <div class="intro-top">
      <span class="eyebrow">${t("How it works", "So funktioniert's")}</span>
      <button class="btn btn-quiet" data-action="intro-close">${t("Skip", "Überspringen")}</button>
    </div>
    <div class="intro-track" tabindex="0" aria-label="${t(`Tutorial, ${cards.length} steps. Swipe or use the Next button.`, `Anleitung, ${cards.length} Schritte. Wische oder nutze die Taste Weiter.`)}">
      ${cards.map((card, i) => `
        <section class="intro-card" aria-label="${t(`Step ${i + 1} of ${cards.length}`, `Schritt ${i + 1} von ${cards.length}`)}">
          <div class="intro-art" aria-hidden="true">${card.art}</div>
          <h1>${card.title}</h1>
          <p class="lead">${card.text}</p>
        </section>`).join("")}
    </div>
    <div class="intro-bottom">
      <div class="dots" aria-hidden="true">${cards.map(() => `<span class="dot"></span>`).join("")}</div>
      <button class="btn btn-primary btn-wide" id="intro-next" data-action="intro-next">${t("Next", "Weiter")}</button>
    </div>`;
}
