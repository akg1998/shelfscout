// Screens. Every function here returns HTML text; app.js puts it on the page
// and handles the taps (buttons carry a data-action, forms a data-form).
//
// Each screen answers one question first and tucks the extras into
// fold-out panels, so there is little to read while standing in an aisle.

import { CHAINS, TRICKY_IDS, ZONES, IMPRINT, OFFERS } from "./data.js";
import { state, activeStore, knownSpot, sharedSpot, isOnList, storeLabel } from "./store.js";
import { sections, sectionById, sectionOf, productById, productsIn, search } from "./catalog.js";
import { storeMap } from "./map.js";
import { canLocate } from "./locate.js";
import { SHARED_API, sharingOn } from "./shared.js";

// Make user-typed text safe to place inside HTML.
export const esc = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const canSpeak = "speechSynthesis" in window;
const spotLabel = (spot) => (spot.aisle ? `Aisle ${esc(spot.aisle)}` : "Saved spot");
const chip = (product) => `<a class="chip" href="#p-${product.id}">${esc(product.en)}</a>`;

const DAY = 24 * 60 * 60 * 1000;
const dateText = (time) => new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// ---- Shared pieces ----------------------------------------------------------

// An aisle reported by other shoppers of this store, with how sure it is.
function sharedCard(spot, store) {
  const trust = spot.votes >= 2 ? `Confirmed by ${spot.votes} shoppers` : "Reported by 1 shopper, not confirmed yet";
  return `
    <div class="card shared">
      <p class="eyebrow">From other shoppers · ${esc(storeLabel(store))}</p>
      <p class="own-aisle">Aisle ${esc(spot.aisle)}</p>
      <p class="muted">${trust} · checked ${dateText(spot.at)}</p>
      <div class="actions">
        <button class="btn btn-primary" data-action="agree-shared" data-item="${spot.item}" data-aisle="${esc(spot.aisle)}">Correct</button>
        <button class="btn btn-quiet" data-action="disagree-shared" data-item="${spot.item}">Wrong</button>
      </div>
    </div>`;
}

// One line under the aisle buttons: who will see what is saved here.
function shareNote(store) {
  if (!SHARED_API) return "";
  if (!state.share) return `<p class="muted">Stays on this phone. Sharing is switched off.</p>`;
  return store.osm
    ? `<p class="muted">Other shoppers of this store will see the aisle. No name, no note is shared.</p>`
    : `<p class="muted">Stays on this phone: this store was added without location.</p>`;
}

// Link to the chain's own page for this week's offers, which change weekly.
function offersLink(store) {
  const url = store && OFFERS[store.chain];
  return url ? `<a class="more" href="${url}" target="_blank" rel="noopener">This week's offers at ${esc(store.chain)} ↗</a>` : "";
}

// Brand products from the online database (see online.js).
function onlineBlock(ui, text) {
  if (text.length < 3) return "";
  const online = ui.online;
  if (!online || online.query !== text) {
    return `<button class="btn" data-action="search-online">Search brand products online</button>`;
  }
  if (online.loading) return `<p class="muted" role="status">Searching brand products…</p>`;
  if (online.error) return `<p class="notice" role="status">${esc(online.error)}</p>`;
  if (!online.items.length) return `<p class="muted" role="status">No brand product found that can be placed reliably.</p>`;
  return `
    <h2>Brand products</h2>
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
          <button class="add" data-action="add-online" data-index="${i}" aria-label="Add to shopping list: ${esc(item.name)}">+</button>
        </li>`).join("")}
    </ul>
    <p class="muted">Product data from Open Food Facts. The area is worked out from the food category.</p>`;
}

// The overhead aisle sign: the one thing to look for in the store.
function signBoard(section) {
  return `
    <p class="eyebrow">Look up for this sign</p>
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
      <p><strong>${esc(section.zone)}</strong> <span class="muted">Typical layout; your store may differ.</span></p>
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
function askBody(name, englishName = name) {
  const sentence = `Entschuldigung, wo finde ich ${name}?`;
  return `
    <p class="ask-de" lang="de">${esc(sentence)}</p>
    <p class="muted">Excuse me, where can I find ${esc(englishName.toLowerCase())}?</p>
    <div class="actions">
      <button class="btn" data-action="show-big" data-text="${esc(sentence)}">Show it large</button>
      ${canSpeak ? `<button class="btn" data-action="speak" data-text="${esc(sentence)}">Hear it</button>` : ""}
    </div>`;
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
        ${ui.locating ? "Looking for shops near you…" : "Use my current location"}
      </button>
      <p class="muted">Sends your position once to OpenStreetMap to list the shops around you.</p>` : ""}
    ${ui.locateMessage ? `<p class="notice" role="status">${esc(ui.locateMessage)}</p>` : ""}
    ${nearby.length ? `
      <ul class="rows">
        ${nearby.map((shop, i) => `
          <li class="row">
            <button class="row-main" data-action="add-nearby" data-index="${i}">
              <span class="row-text">
                <span class="row-name">${esc(shop.chain)}</span>
                <span class="row-sub">${shop.name ? `${esc(shop.name)} · ` : ""}${shop.distance} m away</span>
              </span>
              <span class="row-arrow" aria-hidden="true">›</span>
            </button>
          </li>`).join("")}
      </ul>` : ""}
    ${withChains ? `
      <p class="muted">${canLocate ? "Or pick the chain:" : "Pick the chain:"}</p>
      <div class="chips">
        ${CHAINS.slice(0, 8).map((chain) => `<button class="chip" data-action="quick-store" data-chain="${esc(chain)}">${esc(chain)}</button>`).join("")}
      </div>` : ""}`;
}

// One product line in a list.
function productRow(product) {
  const section = sectionOf(product);
  const spot = knownSpot(product);
  const on = isOnList(product.id);
  const where = product.notSold
    ? `<span class="pill pill-warn">Not in supermarkets</span>`
    : `${spot ? `<span class="pill ${spot.shared ? "pill-shared" : "pill-own"}">${spotLabel(spot)}</span>` : ""}<span class="row-sec" lang="de">${esc(section.de)}</span>`;
  return `
    <li class="row">
      <a class="row-main" href="#p-${product.id}">
        <span class="row-text">
          <span class="row-name">${esc(product.en)}</span>
          <span class="row-sub" lang="de">${esc(product.de || "Your own product")}</span>
          <span class="row-where">${where}</span>
        </span>
      </a>
      <button class="add ${on ? "is-on" : ""}" data-action="toggle-list" data-id="${product.id}"
        aria-pressed="${on}" aria-label="${on ? "Remove from" : "Add to"} shopping list: ${esc(product.en)}">${on ? "✓" : "+"}</button>
    </li>`;
}

const productList = (products) => `<ul class="rows">${products.map(productRow).join("")}</ul>`;

// ---- Find -------------------------------------------------------------------

export function viewFind(ui) {
  return `
    <div class="sign sign-hero">
      <label class="sign-main" for="q" lang="de">Wo finde ich …?</label>
      <span class="sign-also">Where do I find …?</span>
      <form class="search" role="search" data-form="search">
        <input id="q" type="search" value="${esc(ui.query)}" placeholder="pizza, Hefe, bin bags"
          autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        <button type="button" class="search-clear" data-action="clear-search" aria-label="Clear search">×</button>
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
      <h2>No match for “${esc(text)}”</h2>
      <p class="muted">Check the spelling, or type the German word printed on the package.</p>
      <div class="actions">
        <button class="btn" data-action="add-text" data-text="${esc(text)}">Add to my list anyway</button>
      </div>
    </div>
    ${onlineBlock(ui, text)}
    ${panel(ui, "ask-panel", "Ask staff in German", askBody(text))}
    ${panel(ui, "custom-panel", "Found it in the store? Save it", `
      <form data-form="custom">
        <label for="custom-sec">Which area was “${esc(text)}” in?</label>
        <select id="custom-sec">
          ${sections.map((s) => `<option value="${s.id}">${esc(s.en)} (${esc(s.de)})</option>`).join("")}
        </select>
        <button class="btn btn-primary">Save as my product</button>
      </form>`)}`;
}

function findStart(ui) {
  const recent = state.recent.map(productById).filter(Boolean).slice(0, 4);
  const tricky = TRICKY_IDS.map(productById).filter(Boolean);
  return `
    ${recent.length ? `<h2>Looked up recently</h2><div class="chips">${recent.map(chip).join("")}</div>` : ""}
    <h2>Often hard to find</h2>
    <div class="chips">${tricky.map(chip).join("")}</div>
    ${state.stores.length ? "" : `
      <div class="card">
        <h2>Which store are you in?</h2>
        <p class="muted">Optional. Then you can save aisles for this store.</p>
        ${storePicker(ui)}
      </div>`}
    <a class="more" href="#about">About, privacy and imprint ›</a>`;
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

  const head = `
    <a class="back" href="${backHref}">‹ Back</a>
    <h1>${esc(product.en)}</h1>
    ${product.de ? `<p class="lead">On the shelf label: <strong lang="de">${esc(product.de)}</strong></p>` : `<p class="lead">Your own product</p>`}`;

  const listButton = `
    <button class="btn btn-primary btn-wide ${on ? "is-on" : ""}" data-action="toggle-list" data-id="${product.id}" aria-pressed="${on}">
      ${on ? "On your list ✓ · tap to remove" : "Add to shopping list"}
    </button>`;

  if (product.notSold) {
    return `${head}
      <div class="card warn">
        <p class="eyebrow">Not in supermarkets</p>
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
      <p class="eyebrow">${spot.exact ? "Your saved spot" : "Your aisle for this area"} · ${esc(storeLabel(store))}</p>
      <p class="own-aisle">${spotLabel(spot)}</p>
      ${spot.note ? `<p>${esc(spot.note)}</p>` : ""}
      <p class="muted">${spot.at ? `Checked ${dateText(spot.at)}.` : ""}${isOld ? " Stores rearrange shelves. Is it still there?" : ""}</p>
      <div class="actions">
        ${isOld ? `<button class="btn" data-action="confirm-spot" data-id="${product.id}">Still right</button>` : ""}
        <button class="btn btn-quiet" data-action="spot-gone" data-id="${product.id}">Not here any more</button>
      </div>
    </div>`;

  // Lets the user fix a product that sits in another area in their store.
  const reportMail = IMPRINT.email
    ? `mailto:${IMPRINT.email}?subject=${encodeURIComponent("ShelfScout correction: " + product.en)}`
    : "";
  const wrongBody = `
    <form data-form="move" data-id="${product.id}">
      <label for="move-sec">In my store this is in a different area</label>
      <select id="move-sec">
        ${sections.map((s) => `<option value="${s.id}" ${s.id === section.id ? "selected" : ""}>${esc(s.en)} (${esc(s.de)})</option>`).join("")}
      </select>
      <div class="actions">
        <button class="btn btn-primary">Move it</button>
        ${product.moved ? `<button type="button" class="btn" data-action="undo-move" data-id="${product.id}">Undo my change</button>` : ""}
      </div>
    </form>
    ${reportMail ? `<p class="muted">Tell us, so it gets fixed for everyone: <a href="${reportMail}">${esc(IMPRINT.email)}</a></p>` : ""}`;

  const saveBody = store ? `
    <p class="muted">Which aisle in ${esc(storeLabel(store))}?</p>
    ${aisleButtons("pick-aisle", product.id, own?.aisle)}
    ${shareNote(store)}
    <form data-form="spot" data-id="${product.id}">
      <label for="spot-aisle">Other aisle</label>
      <input id="spot-aisle" value="${esc(own?.aisle)}" placeholder="e.g. 14 or B" maxlength="12" autocomplete="off">
      <label for="spot-note">Note (optional)</label>
      <input id="spot-note" value="${esc(own?.note)}" placeholder="e.g. left side, bottom shelf" maxlength="80" autocomplete="off">
      <div class="actions">
        <button class="btn btn-primary">Save</button>
        ${own ? `<button type="button" class="btn" data-action="clear-spot" data-id="${product.id}">Forget it</button>` : ""}
      </div>
    </form>` : `
    <p class="muted">First tell the app which store you are in.</p>
    ${storePicker(ui)}`;

  // Neighbours: the products listed around it in the same area.
  const shelf = productsIn(section.id);
  const at = shelf.findIndex((item) => item.id === product.id);
  const from = Math.max(0, Math.min(at - 4, shelf.length - 9));
  const neighbours = shelf.slice(from, from + 9).filter((item) => item.id !== product.id);

  return `${head}
    ${ownCard}
    ${signBoard(section)}
    ${product.moved ? `<p class="muted">You moved this product to this area.</p>` : ""}
    ${mapCard(section)}
    <div class="card tip"><p>${esc(product.moved ? section.tip : product.tip || section.tip)}</p></div>
    ${listButton}
    ${panel(ui, "spot-panel", own ? "Change your saved aisle" : "Found it? Save the aisle", saveBody)}
    ${panel(ui, "ask-panel", "Ask staff in German", askBody(product.de || product.en, product.en))}
    ${neighbours.length ? panel(ui, "also-panel", "Also in this area", `
      <div class="chips">${neighbours.map(chip).join("")}</div>
      <a class="more" href="#s-${section.id}">Everything in <span lang="de">${esc(section.de)}</span> ›</a>`) : ""}
    ${product.custom ? "" : panel(ui, "wrong-panel", "Something wrong?", wrongBody)}
    ${product.custom ? `<button class="btn btn-quiet" data-action="delete-custom" data-id="${product.id}">Delete my product</button>` : ""}`;
}

function viewMissing(backHref) {
  return `
    <a class="back" href="${backHref}">‹ Back</a>
    <div class="card"><h2>This page no longer exists</h2><p class="muted">The product or area may have been deleted.</p></div>`;
}

// ---- Map --------------------------------------------------------------------

export function viewMap(ui) {
  const store = activeStore();
  const zone = ZONES.find((entry) => entry.id === ui.zone);
  const shown = zone ? sections.filter((section) => section.zoneId === zone.id) : sections;

  return `
    <h1>Store map</h1>
    <p class="lead">A typical German grocery store. Tap an area to see what is there.</p>
    ${storeMap(ui.zone, true)}
    <div class="group-head">
      <h2>${zone ? esc(zone.text) : "All areas in walking order"}</h2>
      ${zone ? `<button class="btn btn-quiet" data-action="pick-zone" data-id="">Show all</button>` : ""}
    </div>
    <ul class="rows">
      ${shown.map((section) => `
        <li class="row">
          <a class="row-main" href="#s-${section.id}">
            <span class="stop">${section.stop}</span>
            <span class="row-text">
              <span class="row-sign" lang="de">${esc(section.de)}</span>
              <span class="row-sub">${esc(section.en)}</span>
            </span>
            ${store?.aisles[section.id] ? `<span class="pill pill-own">Aisle ${esc(store.aisles[section.id])}</span>` : ""}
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
    <a class="back" href="${backHref}">‹ Back</a>
    <h1>${esc(section.en)}</h1>
    ${aisle ? `
      <div class="card own">
        <p class="eyebrow">Your aisle · ${esc(storeLabel(store))}</p>
        <p class="own-aisle">Aisle ${esc(aisle)}</p>
      </div>` : ""}
    ${shared ? sharedCard(shared, store) : ""}
    ${signBoard(section)}
    ${mapCard(section)}
    <div class="card tip"><p>${esc(section.tip)}</p></div>
    ${section.id === "nonfood" ? offersLink(store) : ""}
    ${store ? panel(ui, "spot-panel", aisle ? "Change the aisle of this area" : "Save the aisle of this area", `
      <p class="muted">Which aisle in ${esc(storeLabel(store))}? Every product here will then show it.</p>
      ${aisleButtons("pick-section-aisle", section.id, aisle)}
      ${shareNote(store)}
      <form class="inline" data-form="aisle" data-id="${section.id}">
        <label class="visually-hidden" for="aisle-input">Other aisle</label>
        <input id="aisle-input" value="${esc(aisle)}" placeholder="Other, e.g. 14 or B" maxlength="12" autocomplete="off">
        <button class="btn btn-primary">Save</button>
      </form>`) : ""}
    <h2>What you find here</h2>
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

  const row = ({ item, product }) => `
    <li class="row ${item.done ? "is-done" : ""}">
      <label class="check">
        <input type="checkbox" data-action="toggle-done" data-id="${item.id}" ${item.done ? "checked" : ""}>
        <span class="row-text">
          <span class="row-name">${esc(item.text)}</span>
          ${product ? `<span class="row-sub" lang="de">${esc(product.de || product.en)}</span>` : ""}
        </span>
      </label>
      ${product ? `<a class="row-go" href="#p-${product.id}" aria-label="Where is ${esc(product.en)}?">Where?</a>` : ""}
    </li>`;

  return `
    <h1>Shopping list</h1>
    <form class="inline" data-form="list-add">
      <label class="visually-hidden" for="list-input">Add an item</label>
      <input id="list-input" placeholder="Add milk, Brot, bin bags" autocomplete="off" autocapitalize="off" enterkeyhint="done" maxlength="60">
      <button class="btn btn-primary">Add</button>
    </form>
    ${state.list.length ? `
      <p class="muted">Sorted in walking order: start at the top, finish at the checkout.</p>
      ${ordered.map((group) => `
        <section class="group">
          <div class="group-head">
            <h2 class="row-sign" ${group.section ? `lang="de"` : ""}>${group.section ? esc(group.section.de) : "Other items"}</h2>
            ${group.section && store?.aisles[group.section.id] ? `<span class="pill pill-own">Aisle ${esc(store.aisles[group.section.id])}</span>` : ""}
          </div>
          <ul class="rows">${group.entries.map(row).join("")}</ul>
        </section>`).join("")}
      ${doneCount ? `<button class="btn btn-quiet" data-action="clear-done">Remove ${doneCount} ticked ${doneCount === 1 ? "item" : "items"}</button>` : ""}`
    : `
      <div class="card">
        <h2>Nothing on the list yet</h2>
        <p class="muted">Type an item above, or tap + next to any product. The list sorts itself so you walk through the store once.</p>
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
        <p class="muted">${saved} saved by you${fromOthers ? ` · ${fromOthers} from other shoppers` : ""}</p>
        ${offersLink(store)}
        <div class="actions">
          ${isActive
            ? `<span class="pill pill-own">Shopping here</span>`
            : `<button class="btn btn-primary" data-action="select-store" data-id="${store.id}">Shop here</button>`}
          <button class="btn btn-quiet" data-action="delete-store" data-id="${store.id}">
            ${ui.confirmDelete === store.id ? "Tap again to delete" : "Delete"}
          </button>
        </div>
      </li>`;
  };

  return `
    <a class="back" href="#${ui.lastTab}">‹ Back</a>
    <h1>My stores</h1>
    <p class="lead">Save an aisle once and the app shows it first on your next visit.</p>
    ${state.stores.length ? `
      <ul class="stores">${state.stores.map(storeCard).join("")}</ul>
      ${active ? `<button class="btn" data-action="select-store" data-id="">I am in a different store</button>` : ""}` : ""}
    ${SHARED_API ? `
      <label class="card check-card">
        <input type="checkbox" data-action="toggle-share" ${state.share ? "checked" : ""}>
        <span><strong>Share the aisles I save</strong>
        <span class="muted">Other shoppers of the same store see them. No name, no account. Works for stores added with your location.</span></span>
      </label>` : ""}
    <div class="card">
      <h2>Add a store</h2>
      ${storePicker(ui, false)}
      <form data-form="store-add">
        <label for="store-chain">${canLocate ? "Or choose the chain" : "Chain"}</label>
        <select id="store-chain">${CHAINS.map((chain) => `<option>${esc(chain)}</option>`).join("")}</select>
        <label for="store-name">Postcode or street (optional)</label>
        <input id="store-name" placeholder="e.g. 60314 or Hanauer Landstraße" maxlength="40" autocomplete="off">
        <button class="btn btn-primary">Add store</button>
      </form>
    </div>
    <a class="more" href="#about">About, privacy and imprint ›</a>`;
}

// ---- About ------------------------------------------------------------------

export function viewAbout(ui) {
  const imprint = [IMPRINT.name, IMPRINT.address, IMPRINT.email].filter(Boolean);
  return `
    <a class="back" href="#${ui.lastTab}">‹ Back</a>
    <h1>About ShelfScout</h1>
    <div class="card">
      <h2>How accurate is it?</h2>
      <p><strong>Which area a product is in:</strong> reliable. Pizza is in the frozen area in every store.</p>
      <p><strong>Where that area is in your branch:</strong> a typical layout. No German chain publishes shelf positions or live stock, so no app can show them.</p>
      <p><strong>The aisles you save:</strong> exact for your store. They show their date, because stores rearrange shelves.</p>
      <p><strong>Brand products:</strong> looked up in Open Food Facts, an open product database. Products that cannot be placed clearly are left out.</p>
    </div>
    <div class="card">
      <h2>Privacy</h2>
      <p>No account, no tracking, no adverts. Your stores, saved aisles and shopping list stay on this device.</p>
      <p>Your position is read only when you tap “Use my current location”. It is sent once to the OpenStreetMap Overpass service (overpass-api.de) to list nearby shops, and is saved with the store on this device.</p>
      ${SHARED_API ? `<p>If “Share the aisles I save” is on, an aisle you save in a store added by location is sent to the ShelfScout sharing service together with the shop’s OpenStreetMap number and a random id that is different for every store. No name, no note and no position is sent. You can switch it off under My stores.</p>` : ""}
      <p>When you tap “Search brand products online”, the words you typed are sent to Open Food Facts (openfoodfacts.org).</p>
      <p>Store data © OpenStreetMap contributors. Product data © Open Food Facts contributors.</p>
    </div>
    <button class="btn" data-action="intro-open">Show the tutorial again</button>
    ${imprint.length ? `
      <div class="card">
        <h2>Imprint (Impressum)</h2>
        ${imprint.map((line) => `<p>${esc(line)}</p>`).join("")}
      </div>` : ""}`;
}

// ---- Tutorial ---------------------------------------------------------------
// Shown once on the first visit: four cards to swipe through. The pictures
// are built from the app's own pieces, so they always look like the real thing.

export function viewIntro() {
  const cards = [
    {
      title: "Type what you need",
      text: "English or German, typos are fine. Try pizza, Hefe or bin bags.",
      art: `
        <div class="sign">
          <strong class="sign-main" lang="de">Wo finde ich …?</strong>
          <span class="fake-input">pizza<span class="caret"></span></span>
        </div>`,
    },
    {
      title: "Look up for the sign",
      text: "You get the German sign above the aisle and a map with the way from the entrance.",
      art: `
        <div class="sign" lang="de">
          <strong class="sign-main">Tiefkühlkost</strong>
          <span class="sign-also">TK · Pizza · Eis</span>
        </div>
        ${storeMap("frozen")}`,
    },
    {
      title: "Found it? Tap the aisle",
      text: sharingOn()
        ? "One tap saves the aisle number. Next time it shows first, and other shoppers of that store see it too."
        : "One tap saves the aisle number. Next time the app shows it first.",
      art: `
        <div class="card own">
          <p class="eyebrow">Your saved spot</p>
          <p class="own-aisle">Aisle 4</p>
        </div>
        <div class="chips">
          ${[1, 2, 3, 4, 5, 6].map((n) => `<span class="chip num ${n === 4 ? "is-on" : ""}">${n}</span>`).join("")}
        </div>`,
    },
    {
      title: "Shop in walking order",
      text: "Your list sorts itself from the entrance to the checkout, so you walk through the store once.",
      art: `
        <ul class="rows">
          ${[["Obst & Gemüse", "Apples", true], ["Molkereiprodukte", "Milk", false], ["Tiefkühlkost", "Frozen pizza", false]].map(([area, item, done]) => `
            <li class="row ${done ? "is-done" : ""}">
              <span class="check">
                <span class="fake-box ${done ? "is-on" : ""}"></span>
                <span class="row-text"><span class="row-name">${item}</span><span class="row-sub" lang="de">${area}</span></span>
              </span>
            </li>`).join("")}
        </ul>`,
    },
  ];

  return `
    <div class="intro-top">
      <span class="eyebrow">How it works</span>
      <button class="btn btn-quiet" data-action="intro-close">Skip</button>
    </div>
    <div class="intro-track" tabindex="0" aria-label="Tutorial, ${cards.length} steps. Swipe or use the Next button.">
      ${cards.map((card, i) => `
        <section class="intro-card" aria-label="Step ${i + 1} of ${cards.length}">
          <div class="intro-art" aria-hidden="true">${card.art}</div>
          <h1>${card.title}</h1>
          <p class="lead">${card.text}</p>
        </section>`).join("")}
    </div>
    <div class="intro-bottom">
      <div class="dots" aria-hidden="true">${cards.map(() => `<span class="dot"></span>`).join("")}</div>
      <button class="btn btn-primary btn-wide" id="intro-next" data-action="intro-next">Next</button>
    </div>`;
}
