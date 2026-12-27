// Screens. Every function here returns HTML text; app.js puts it on the page
// and handles the taps (buttons carry a data-action, forms a data-form).
//
// Each screen answers one question first and tucks the extras into
// fold-out panels, so there is little to read while standing in a store.
//
// Every text is written in both languages, side by side: t("English", "Deutsch").

import { TRICKY_IDS, IMPRINT } from "./data.js";
import { country, countryInfo, COUNTRIES } from "./country.js";
import { SHOPS } from "./shops.js";
import { findRoute, frontSlots } from "./route.js";
import { state, isOnList, activeStore, storeLabel } from "./store.js";
import { canLocate } from "./locate.js";
import { sections, sectionById, sectionOf, productById, productsIn, search } from "./catalog.js";
import { t, german, lang } from "./lang.js";
import { SERVICE_API } from "./service.js";
import { countingOn } from "./count.js";
import { canUsePhotos } from "./photo.js";
import { canUseVoice } from "./voice.js";
import { canHelp } from "./helper.js";

// Make user-typed text safe to place inside HTML.
export const esc = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const canSpeak = "speechSynthesis" in window;
const chip = (product) => `<a class="chip" href="#p-${product.id}">${esc(product.name)}</a>`;
const backLink = (href) => `<a class="back" href="${href}">‹ ${t("Back", "Zurück")}</a>`;
const aboutLink = `<a class="more" href="#about">${t("About, privacy and imprint", "Über die App, Datenschutz und Impressum")} ›</a>`;

// A section in a drop-down list. English users also see the German sign word.
const sectionOption = (section) => (german ? esc(section.de) : `${esc(section.en)} (${esc(section.de)})`);

// True on an iPhone or iPad when the app runs in a browser tab instead of from
// the Home Screen. (An iPad calls itself a Mac, so touch tells them apart.)
const inIphoneBrowser = () =>
  (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) &&
  !navigator.standalone;

// ---- Shared pieces ----------------------------------------------------------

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
              <span class="row-where">
                ${item.listed ? `<span class="pill pill-seen">${t(`Seen at ${esc(myChain())}`, `Bei ${esc(myChain())} gesehen`)}</span>` : ""}
                <span class="row-sec" lang="de">${esc(sectionById(item.sec).de)}</span>
              </span>
            </span>
          </a>
          <button class="add" data-action="add-online" data-index="${i}" aria-label="${t("Add to shopping list", "Auf die Einkaufsliste")}: ${esc(item.name)}">+</button>
        </li>`).join("")}
    </ul>
    <p class="muted">${t("Data: Open Food Facts.", "Daten: Open Food Facts.")}${myChain() ? " " + t(`“Seen at ${esc(myChain())}” means recorded there by volunteers.`, `„Bei ${esc(myChain())} gesehen“ heißt: von Freiwilligen dort eingetragen.`) : ""}</p>`;
}

// The overhead sign: the one thing to look for in the store.
function signBoard(section) {
  return `
    <p class="eyebrow">${t("Look up for this sign", "Achte auf dieses Schild")}</p>
    <div class="sign" lang="de">
      <strong class="sign-main">${esc(section.de)}</strong>
      <span class="sign-also">${section.signs.map(esc).join(" · ")}</span>
    </div>`;
}

// Where the area usually is, in words. Every store is laid out a little
// differently, so this is a hint and the sign is what to rely on.
function usualPlaceCard(section) {
  return `
    <p class="where"><span class="eyebrow">${t("Usually", "Meist")}</span><strong>${esc(section.usualPlace)}</strong></p>`;
}

// Links to each chain's own page for this week's offers, which change weekly.
function offersCard() {
  return `
    <div class="card">
      <h2>${t("This week's offers", "Angebote der Woche")}</h2>
      <div class="chips">
        ${Object.entries(countryInfo().offers)
          .sort(([a], [b]) => (b === myChain()) - (a === myChain())) // the user's own chain first
          .map(([chain, url]) => `<a class="chip ${chain === myChain() ? "is-on" : ""}" href="${url}" target="_blank" rel="noopener">${esc(chain)} ↗</a>`).join("")}
      </div>
    </div>`;
}

// ---- Shop maps ---------------------------------------------------------------
// A few shops have a map: their layout was written down by someone who
// walked through them (see shops.js). Everything is seen from the front of
// the shop, looking towards the back. The way from the entrance to an area
// is worked out and drawn by route.js.

export const shopById = (id) => SHOPS.find((shop) => shop.id === id) || null;
// The shop the user picked as theirs, if it (still) has a map.
const myShop = () => shopById(state.shop);

const rowName = (i, count) => t(`Shelf row ${i + 1} of ${count}, counted from the left`, `Regalreihe ${i + 1} von ${count}, von links gezählt`);

// The parts of a shop in a fixed order, each with its name and its areas.
function shopZones(shop) {
  return [
    { name: t("Left wall, from the front to the back", "Linke Wand, von vorn nach hinten"), ids: shop.left },
    { name: t("Back wall, from left to right", "Rückwand, von links nach rechts"), ids: shop.back },
    { name: t("Right wall, from the front to the back", "Rechte Wand, von vorn nach hinten"), ids: shop.right },
    ...shop.aisles.map((ids, i) => ({ name: rowName(i, shop.aisles.length) + t(", from the front to the back", ", von vorn nach hinten"), ids })),
    { name: t("At the front, from left to right", "Vorn, von links nach rechts"), ids: shop.front },
  ].filter((zone) => zone.ids.length);
}

// Where the end of a route is, in words: "Back wall, on the left".
function placeName(shop, route) {
  const [, a, b] = route.key.split("-").map(Number);
  // Which third of a wall or row: 0 start, 1 middle, 2 end.
  const third = (index, count) => (count === 1 ? -1 : Math.round((index / (count - 1)) * 2));
  const deep = t([", near the front", ", halfway along", ", at the back"], [", vorn", ", in der Mitte", ", hinten"]);
  const wide = t([", on the left", ", in the middle", ", on the right"], [", links", ", in der Mitte", ", rechts"]);
  if (route.zone === "left") return t("Left wall", "Linke Wand") + (deep[third(a, shop.left.length)] || "");
  if (route.zone === "right") return t("Right wall", "Rechte Wand") + (deep[third(a, shop.right.length)] || "");
  if (route.zone === "back") return t("Back wall", "Rückwand") + (wide[third(a, shop.back.length)] || "");
  if (route.zone === "row") return rowName(a, shop.aisles.length) + (deep[third(b, shop.aisles[a].length)] || "");
  return t("At the front", "Vorn") + (wide[third(a, frontSlots(shop).length)] || "");
}

// The way from the entrance, as two or three short steps.
function routeSteps(shop, route) {
  const rows = shop.aisles.length;
  const side = (which) => (which === "left" ? t("left", "links") : t("right", "rechts"));

  if (route.zone === "front") {
    return [route.first === "straight"
      ? t("Come in. It is right at the front, ahead of you.", "Geh hinein. Es ist gleich vorn, direkt vor dir.")
      : t(`Come in and turn ${side(route.first)}. It is at the front.`, `Geh hinein und nach ${side(route.first)}. Es ist gleich vorn.`)];
  }

  // The walkway to walk up: along a wall or between two shelf rows.
  const k = route.walkway - 0.5;
  const walkway = k === 0 ? t("the walkway along the left wall", "den Gang an der linken Wand")
    : k === rows ? t("the walkway along the right wall", "den Gang an der rechten Wand")
    : t(`the walkway between shelf rows ${k} and ${k + 1}`, `den Gang zwischen Regalreihe ${k} und ${k + 1}`);

  // Walking along the front to the left, you turn right into a walkway, and the other way round.
  const steps = route.first === "straight"
    ? [t(`Come in and walk straight ahead into ${walkway}.`, `Geh hinein und geradeaus in ${walkway}.`)]
    : [
      t(`Come in and turn ${side(route.first)} along the front.`, `Geh hinein und vorn nach ${side(route.first)}.`),
      t(`Turn ${side(route.first === "left" ? "right" : "left")} into ${walkway}.`, `Bieg ${side(route.first === "left" ? "right" : "left")} in ${walkway} ein.`),
    ];

  if (route.zone === "back") {
    steps.push(route.turn === "ahead"
      ? t("Walk to the back wall. It is straight ahead of you.", "Geh bis zur Rückwand. Es ist direkt vor dir.")
      // Walking left along the back wall, the wall is on your right, and the other way round.
      : t(`Walk to the back wall and turn ${side(route.turn)}. It is on your ${side(route.turn === "left" ? "right" : "left")}.`,
        `Geh bis zur Rückwand und bieg ${side(route.turn)} ab. Es steht ${side(route.turn === "left" ? "right" : "left")}.`));
  } else {
    const deep = t(["near the front", "halfway along", "at the back"], ["gleich vorn", "auf halber Strecke", "hinten"])[route.depth];
    steps.push(t(`It is on your ${side(route.side)}, ${deep}.`, `Es steht ${side(route.side)}, ${deep}.`));
  }
  return steps;
}

// The map: the shop from above, with the back wall at the top and the
// entrance at the bottom. With a route, its end is highlighted and route.js
// draws the dotted way to it.
function shopPlan(shop, route = null) {
  const cell = (id, key) => {
    const section = sectionById(id);
    return section ? `<a class="plan-cell ${key === route?.key ? "is-here" : ""}" data-key="${key}" href="#s-${id}" lang="de">${esc(section.de)}</a>` : "";
  };
  // Side walls and shelf rows are written down from the front to the back,
  // and the front is at the bottom of the map, so they are drawn upside down.
  const column = (ids, name) => ids.map((id, j) => cell(id, `${name}-${j}`)).reverse().join("");
  const way = route ? `data-route="${esc(JSON.stringify({ key: route.key, zone: route.zone, walkway: route.walkway }))}"` : "";

  return `
    <div class="plan" ${way}>
      <div class="plan-row plan-back">${shop.back.map((id, j) => cell(id, `back-${j}`)).join("")}</div>
      <div class="plan-mid">
        <div class="plan-wall">${column(shop.left, "left")}</div>
        ${shop.aisles.map((ids, i) => `<div class="plan-aisle"><span class="plan-no">${i + 1}</span>${column(ids, `row-${i}`)}</div>`).join("")}
        <div class="plan-wall">${column(shop.right, "right")}</div>
      </div>
      <div class="plan-row plan-front">
        ${frontSlots(shop).map((id, s) => (id === "door" ? `<span class="plan-door">${t("Entrance", "Eingang")}</span>` : cell(id, `front-${s}`))).join("")}
      </div>
    </div>`;
}

// On a product or area page: where the area is. In the user's own shop when
// its map shows the area, otherwise the usual place in words.
function placeCard(section) {
  const shop = myShop();
  if (!shop) return usualPlaceCard(section);
  const route = findRoute(shop, section.id);
  return `
    <div class="card">
      <p class="eyebrow">${t("In your shop", "In deinem Markt")} · ${esc(shop.name)}</p>
      ${route ? `
        <p><strong>${esc(placeName(shop, route))}</strong></p>
        ${shopPlan(shop, route)}
        <ol class="route-steps">${routeSteps(shop, route).map((step) => `<li>${esc(step)}</li>`).join("")}</ol>`
      : `<p class="muted">${t("The map of this shop does not show this area.", "Die Karte dieses Marktes zeigt diesen Bereich nicht.")}</p>`}
      <a class="more" href="#m-${shop.id}">${t("The whole map", "Die ganze Karte")} ›</a>
    </div>
    ${route ? "" : usualPlaceCard(section)}`;
}

// One shop's map with everything in it listed in words.
export function viewShop(shop, ui) {
  const backHref = "#" + ui.lastTab;
  if (!shop) return viewMissing(backHref);
  const mine = state.shop === shop.id;
  const checked = new Date(shop.checked).toLocaleDateString(german ? "de-DE" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return `
    ${backLink(backHref)}
    <h1>${esc(shop.name)}</h1>
    <p class="lead">${t("Seen from the front of the shop, looking towards the back. Tap an area to see what you find there.", "Vom Eingangsbereich aus gesehen, mit Blick nach hinten. Tipp auf einen Bereich, um zu sehen, was es dort gibt.")}</p>
    ${shopPlan(shop)}
    <p class="muted">${t(`Checked in the shop on ${checked}. Not to scale. Shops rearrange their shelves from time to time.`, `Im Markt geprüft am ${checked}. Nicht maßstabsgetreu. Märkte räumen ihre Regale von Zeit zu Zeit um.`)}</p>
    <button class="btn ${mine ? "" : "btn-primary"}" data-action="set-shop" data-id="${mine ? "" : shop.id}">
      ${mine ? t("This is no longer my shop", "Das ist nicht mehr mein Markt") : t("This is my shop", "Das ist mein Markt")}
    </button>
    <p class="muted">${mine
      ? t("Product pages show the way from the entrance in this shop.", "Die Produktseiten zeigen den Weg vom Eingang in diesem Markt.")
      : t("Then every product page shows the way from the entrance in this shop.", "Dann zeigt jede Produktseite den Weg vom Eingang in diesem Markt.")}</p>
    <h2>${t("What is where", "Was steht wo")}</h2>
    ${shopZones(shop).map((zone) => `
      <div class="card">
        <p class="eyebrow">${esc(zone.name)}</p>
        <div class="chips">${zone.ids.map(sectionById).filter(Boolean).map((section) => `<a class="chip" href="#s-${section.id}" lang="de">${esc(section.de)}</a>`).join("")}</div>
      </div>`).join("")}`;
}

// The second line under an area's sign word.
const areaSub = (section) => (german ? section.signs.map(esc).join(" · ") : esc(section.en));

// A fold-out panel. It stays open across re-draws while its id is in ui.open.
function panel(ui, id, title, body) {
  return `
    <details class="card" id="${id}" ${ui.open.has(id) ? "open" : ""}>
      <summary>${title}</summary>
      ${body}
    </details>`;
}

// ---- Help at the shelf --------------------------------------------------------
// Three things that work in every shop, because they do not depend on how a
// shop is laid out: what the product looks like, a card to show to staff,
// and a check against the sign the user is standing under.

// Real photos of the product as sold in Germany, from Open Food Facts (see
// online.js). They load on a tap; after the first tap they load by
// themselves until the user switches that off on the About screen. With a
// store selected they are the photos recorded for that store's chain only;
// without one, examples from any shop.
function photosBlock(product, ui) {
  if (product.custom) return "";
  const photos = ui.photos?.id === product.id ? ui.photos : null;
  if (!photos) {
    return `
      <button class="btn btn-wide" data-action="show-photos" data-id="${product.id}">${t("Show photos (from Open Food Facts)", "Fotos zeigen (von Open Food Facts)")}</button>`;
  }
  if (photos.loading) return `<p class="muted" role="status">${t("Loading photos…", "Lade Fotos …")}</p>`;
  if (photos.error) return `<p class="notice" role="status">${esc(photos.error)}</p>`;

  // With a store selected, the photos are those recorded for its chain only.
  const chain = photos.chain ? esc(photos.chain) : "";
  if (!photos.items.length) {
    return chain ? `
      <p class="muted" role="status">${t(`No photo recorded for ${chain} yet. ${chain} may still sell it.`, `Für ${chain} ist noch kein Foto eingetragen. ${chain} kann es trotzdem führen.`)}</p>
      <button class="btn" data-action="show-other-photos" data-id="${product.id}">${t("Show photos from other shops", "Fotos aus anderen Märkten zeigen")}</button>`
      : `<p class="muted" role="status">${t("No photos found for this product.", "Keine Fotos zu diesem Produkt gefunden.")}</p>`;
  }
  return `
    <h2>${chain ? t(`What it looks like at ${chain}`, `So sieht es bei ${chain} aus`) : t("What it looks like", "So sieht es aus")}</h2>
    <div class="photos">
      ${photos.items.map((item) => `
        <figure class="photo">
          <img src="${esc(item.image)}" alt="${esc(item.name)}" loading="lazy" width="120" height="120">
          <figcaption>${esc(item.name)}${item.brand ? `<span>${esc(item.brand)}</span>` : ""}</figcaption>
        </figure>`).join("")}
    </div>
    <p class="muted">${chain
      ? t(`Recorded for ${chain} by volunteers. Photos © Open Food Facts, CC BY-SA.`, `Von Freiwilligen für ${chain} eingetragen. Fotos © Open Food Facts, CC BY-SA.`)
      : t("Examples. Photos © Open Food Facts, CC BY-SA.", "Beispiele. Fotos © Open Food Facts, CC BY-SA.")}</p>`;
}

// A card to hold up to a member of staff: asking is exact in every shop.
// Only offered in English; German speakers can simply ask.
function staffButton(product) {
  if (german) return "";
  const sentence = `Entschuldigung, wo finde ich ${product.de || product.en}?`;
  return `
    <button class="btn btn-wide" data-action="show-staff" data-text="${esc(sentence)}">Show this to staff</button>`;
}

// "Am I in the right place?": the user taps the sign they are standing
// under and learns whether the product is in that area. The answer rests on
// the real signs of the shop, so it holds in every shop.
function checkPanel(ui, product, section) {
  const here = sectionById(ui.checked);
  let answer = "";
  if (here && here.id === section.id) {
    answer = `
      <div class="card yes" role="status">
        <p class="eyebrow">${t("Yes, right here", "Ja, hier bist du richtig")}</p>
        <p>${t(`${esc(product.name)} is in this area.`, `${esc(product.name)} steht in diesem Bereich.`)} ${esc(product.tip || "")}</p>
      </div>`;
  } else if (here) {
    const examples = productsIn(here.id).slice(0, 3).map((item) => esc(item.name)).join(", ");
    // The areas are listed in the order most shops use (see data.js).
    const later = here.stop < section.stop;
    answer = `
      <div class="card warn" role="status">
        <p class="eyebrow">${t("Not here", "Hier nicht")}</p>
        <p>${t(`Under <strong lang="de">${esc(here.de)}</strong> you find things like ${examples}.`, `Unter <strong>${esc(here.de)}</strong> findest du zum Beispiel ${examples}.`)}</p>
        <p>${t(`Look for the sign <strong lang="de">${esc(section.de)}</strong>.`, `Achte auf das Schild <strong>${esc(section.de)}</strong>.`)}
          ${later
            ? t("In most shops it comes later on the way to the tills.", "In den meisten Märkten kommt es später auf dem Weg zur Kasse.")
            : t("In most shops it comes earlier, nearer the entrance.", "In den meisten Märkten kommt es früher, näher am Eingang.")}</p>
      </div>`;
  }
  return panel(ui, "check-panel", t("Am I in the right place?", "Bin ich hier richtig?"), `
    <p class="muted">${t("Tap the sign you are standing under.", "Tipp auf das Schild, unter dem du stehst.")}</p>
    ${answer}
    <div class="chips">
      ${sections.map((s) => `<button class="chip sign-chip ${s.id === ui.checked ? "is-on" : ""}" data-action="check-sign" data-sec="${s.id}" aria-pressed="${s.id === ui.checked}" lang="de">${esc(s.de)}</button>`).join("")}
    </div>`);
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

// One product line in a list.
function productRow(product) {
  const section = sectionOf(product);
  const on = isOnList(product.id);
  // Second line: English users see the German shelf label. German users
  // already read it as the name, so only "own product" is worth a line.
  const ownText = t("Your own product", "Eigenes Produkt");
  const sub = german ? (product.custom ? ownText : "") : product.de || ownText;
  const where = product.notSold
    ? `<span class="pill pill-warn">${t("Not in supermarkets", "Nicht im Supermarkt")}</span>`
    : `<span class="row-sec" lang="de">${esc(section.de)}</span>`;
  const listLabel = on
    ? t("Remove from shopping list", "Von der Einkaufsliste entfernen")
    : t("Add to shopping list", "Auf die Einkaufsliste");
  return `
    <li class="row">
      <a class="row-main" href="#p-${product.id}">
        <span class="row-text">
          <span class="row-name">${esc(product.name)}</span>
          ${sub ? `<span class="row-sub" lang="de">${esc(sub)}</span>` : ""}
          ${product.via ? `<span class="row-sub">${t("Includes", "Dazu gehört")}: ${esc(product.via)}</span>` : ""}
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
      <form class="search ${canUseVoice ? "has-voice" : ""}" role="search" data-form="search">
        <input id="q" type="search" value="${esc(ui.query)}" placeholder="${t("pizza, Hefe, bin bags", "Pizza, Hefe, Müllbeutel")}"
          autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        ${canUseVoice ? `<button type="button" class="search-voice ${ui.voice ? "is-on" : ""}" data-action="voice" aria-pressed="${Boolean(ui.voice)}"
          aria-label="${ui.voice ? t("Stop listening", "Aufnahme beenden") : t("Search by voice", "Per Sprache suchen")}">${ICON_MIC}</button>` : ""}
        <button type="button" class="search-clear" data-action="clear-search" aria-label="${t("Clear search", "Suche leeren")}">×</button>
      </form>
    </div>
    ${canUsePhotos ? `
      <div class="photo-row">
        <label class="btn photo-find">
          <input type="file" accept="image/*" capture="environment" class="visually-hidden photo-input">
          ${ICON_CAMERA}${t("Take a photo", "Foto aufnehmen")}
        </label>
        <label class="btn photo-find">
          <input type="file" accept="image/*" class="visually-hidden photo-input">
          ${ICON_UPLOAD}${t("Upload a photo", "Foto hochladen")}
        </label>
      </div>` : ""}
    <div id="results">${findResults(ui)}</div>`;
}

// What the search helper worked out for words the app has no entry for
// (see helper.js). It can be wrong, so it is marked as a suggestion.
function helperBlock(ui, text) {
  const helper = ui.helper;
  if (!helper || helper.query !== text) return "";
  if (helper.loading) return `<p class="muted" role="status">${t("Working out what that is…", "Finde heraus, was das ist …")}</p>`;
  const answer = helper.answer;
  if (!answer) return "";

  // The app has an entry for what the helper understood: show that entry.
  if (answer.product) {
    return `
      <p class="eyebrow">${t("You probably mean", "Du meinst wahrscheinlich")}</p>
      ${productList([answer.product])}`;
  }

  const label = t("AI helper · can be wrong", "KI-Helfer · kann falsch liegen");
  const name = `<strong>${esc(answer.en || text)}</strong>${answer.de && answer.de.toLowerCase() !== (answer.en || "").toLowerCase() ? ` · ${t("in German probably", "auf Deutsch wohl")} <strong lang="de">${esc(answer.de)}</strong>` : ""}`;
  const section = sectionById(answer.section);
  if (!answer.sold || !section) {
    return `
      <div class="card warn" role="status">
        <p class="eyebrow">${label}</p>
        <p>${name}</p>
        <p>${t("Supermarkets do not usually sell this.", "Das gibt es im Supermarkt normalerweise nicht.")}</p>
      </div>`;
  }
  return `
    <div class="card" role="status">
      <p class="eyebrow">${label}</p>
      <p>${name}</p>
      <p>${t("Look for the sign", "Achte auf das Schild")} <a class="chip sign-chip" href="#s-${section.id}" lang="de">${esc(section.de)}</a></p>
      <p class="muted">${t("Usual place:", "Üblicher Platz:")} ${esc(section.usualPlace)}</p>
      <div class="actions">
        <button class="btn" data-action="add-helper">${t("Add to my list", "Auf die Liste")}</button>
      </div>
    </div>`;
}

// The icons of the two photo buttons: a camera, and a picture going up.
const ICON_MIC = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>`;
const ICON_CAMERA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>`;
const ICON_UPLOAD = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5m0 0-4 4m4-4 4 4"/><path d="M5 15v4h14v-4"/></svg>`;

// What a search by photo is doing or has understood (see findByPhoto in app.js).
function photoLine(ui) {
  if (ui.voice) return `<p class="muted" role="status">${ui.voice === "listening" ? t("Listening… say the product.", "Ich höre zu … sag das Produkt.") : t("Working out what you said…", "Finde heraus, was du gesagt hast …")}</p>`;
  const photo = ui.photoFind;
  if (!photo) {
    if (!canUsePhotos || ui.query) return "";
    return `<p class="muted">${canUseVoice
      ? t("Photos and voice go to an AI service and are not stored.", "Fotos und Sprache gehen an einen KI-Dienst und werden nicht gespeichert.")
      : t("Photos go to an AI service to be recognised and are not stored.", "Fotos gehen zum Erkennen an einen KI-Dienst und werden nicht gespeichert.")}</p>`;
  }
  if (photo.loading) return `<p class="muted" role="status">${t("Looking at your photo…", "Sehe mir dein Foto an …")}</p>`;
  if (photo.error) return `<p class="notice" role="status">${esc(photo.error)}</p>`;
  return `<p class="notice notice-ok" role="status">${esc(photo.note)}. ${t("If that is wrong, type the name instead.", "Falls das nicht stimmt, tipp den Namen ein.")}</p>`;
}

// The part below the search box. Re-drawn on every keystroke.
export function findResults(ui) {
  const text = ui.query.trim();
  if (!text) return photoLine(ui) + findStart(ui);

  const hits = search(text);
  // Loose results fit only part of the search, and the screen says so.
  const looseNote = hits[0]?.loose
    ? `<p class="muted">${t(`Nothing matches “${esc(text)}” exactly. These come closest:`, `Nichts passt genau zu „${esc(text)}“. Am nächsten kommt:`)}</p>`
    : "";
  if (hits.length) return `${photoLine(ui)}${helperBlock(ui, text)}${looseNote}${productList(hits)}${onlineBlock(ui, text)}`;

  // When the search helper has an answer, "No match" would contradict it.
  const helped = ui.helper?.query === text && ui.helper.answer;
  return `
    ${photoLine(ui)}
    ${helperBlock(ui, text)}
    ${helped ? "" : `
      <div class="card">
        <h2>${t(`No match for “${esc(text)}”`, `Kein Treffer für „${esc(text)}“`)}</h2>
        <p class="muted">${t("Check the spelling, or try the German word.", "Prüf die Schreibweise oder probier das deutsche Wort.")}</p>
        <div class="actions">
          <button class="btn" data-action="add-text" data-text="${esc(text)}">${t("Add to my list anyway", "Trotzdem auf die Liste")}</button>
        </div>
      </div>`}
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
    ${ui.canInstall ? `
      <div class="card">
        <h2>${t("Install ShelfScout", "ShelfScout installieren")}</h2>
        <button class="btn btn-primary" data-action="install">${t("Install", "Installieren")}</button>
      </div>` : ""}
    ${state.stores.length ? "" : `
      <div class="card">
        <h2>${t("Which store are you in?", "In welchem Markt bist du?")}</h2>
        <p class="muted">${t("Optional. Your chain's products and offers then come first.", "Freiwillig. Produkte und Angebote deiner Kette stehen dann oben.")}</p>
        ${storePicker(ui)}
      </div>`}
    <a class="more" href="${lang}/">${t("All products on one page", "Alle Produkte auf einer Seite")} ›</a>
    <button class="btn btn-quiet" data-action="share-app">${t("Share ShelfScout", "ShelfScout teilen")}</button>
    ${aboutLink}`;
}

// ---- Product ----------------------------------------------------------------

export function viewProduct(product, ui) {
  const backHref = "#" + ui.lastTab;
  if (!product) return viewMissing(backHref);

  const section = sectionOf(product);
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

  // Neighbours: the products listed around it in the same area.
  const shelf = productsIn(section.id);
  const at = shelf.findIndex((item) => item.id === product.id);
  const from = Math.max(0, Math.min(at - 4, shelf.length - 9));
  const neighbours = shelf.slice(from, from + 9).filter((item) => item.id !== product.id);

  return `${head}
    ${signBoard(section)}
    ${product.moved ? `<p class="muted">${t("You moved this product to this area.", "Du hast dieses Produkt in diesen Bereich verschoben.")}</p>` : ""}
    ${placeCard(section)}
    <div class="card tip"><p>${esc(product.moved ? section.tip : product.tip || section.tip)}</p></div>
    ${photosBlock(product, ui)}
    ${listButton}
    ${staffButton(product)}
    ${checkPanel(ui, product, section)}
    <button class="btn btn-quiet" data-action="share-product" data-id="${product.id}">${t("Share where this is", "Teilen, wo das steht")}</button>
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

// ---- Areas ------------------------------------------------------------------
// All store areas to browse, in the order you usually walk through a German
// supermarket, grouped by where in the store they usually are.

export function viewAreas() {
  // Neighbouring areas with the same usual place form one group.
  const groups = [];
  for (const section of sections) {
    const last = groups[groups.length - 1];
    if (last && last.place === section.usualPlace) last.areas.push(section);
    else groups.push({ place: section.usualPlace, areas: [section] });
  }

  return `
    <h1>${t("Store areas", "Bereiche im Markt")}</h1>
    <p class="lead">${t("From the entrance to the checkout, in the usual order.", "Vom Eingang bis zur Kasse, in der üblichen Reihenfolge.")}</p>
    ${SHOPS.length ? `
      <div class="card">
        <h2>${t("Shops with a map", "Märkte mit Karte")}</h2>
        <p class="muted">${t("For these shops someone walked through and wrote down where everything is.", "Für diese Märkte ist jemand durchgegangen und hat aufgeschrieben, wo alles steht.")}</p>
        <div class="chips">${SHOPS.map((shop) => `<a class="chip ${state.shop === shop.id ? "is-on" : ""}" href="#m-${shop.id}">${esc(shop.name)}</a>`).join("")}</div>
      </div>` : ""}
    ${groups.map((group) => `
      <section class="group">
        <h2>${esc(group.place)}</h2>
        <ul class="rows">
          ${group.areas.map((section) => `
            <li class="row">
              <a class="row-main" href="#s-${section.id}">
                <span class="row-text">
                  <span class="row-sign" lang="de">${esc(section.de)}</span>
                  <span class="row-sub">${areaSub(section)}</span>
                </span>
                <span class="row-arrow" aria-hidden="true">›</span>
              </a>
            </li>`).join("")}
        </ul>
      </section>`).join("")}
    ${offersCard()}`;
}

export function viewSection(section, ui) {
  const backHref = "#" + ui.lastTab;
  if (!section) return viewMissing(backHref);

  return `
    ${backLink(backHref)}
    <h1>${esc(section.name)}</h1>
    ${signBoard(section)}
    ${placeCard(section)}
    <div class="card tip"><p>${esc(section.tip)}</p></div>
    ${section.id === "nonfood" ? offersCard() : ""}
    <h2>${t("What you find here", "Das findest du hier")}</h2>
    ${productList(productsIn(section.id))}`;
}

// ---- Shopping list ----------------------------------------------------------

export function viewList() {
  // Group the items by store area, in the order most stores use. Free text goes last.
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
      ${ordered.map((group) => `
        <section class="group">
          <h2 class="row-sign" ${group.section ? `lang="de"` : ""}>${group.section ? esc(group.section.de) : t("Other items", "Sonstiges")}</h2>
          <ul class="rows">${group.entries.map(row).join("")}</ul>
        </section>`).join("")}
      ${doneCount ? `<button class="btn btn-quiet" data-action="clear-done">${removeTicked}</button>` : ""}`
    : `
      <div class="card">
        <h2>${t("Nothing on the list yet", "Noch nichts auf der Liste")}</h2>
        <p class="muted">${t("Type an item above, or tap + next to a product.", "Tipp oben einen Artikel ein oder tipp bei einem Produkt auf +.")}</p>
      </div>`}`;
}

// ---- Stores -------------------------------------------------------------------

// The chain "Other" is the only chain name that needs translating.
const chainName = (chain) => (chain === "Other" ? t("Other", "Anderer Markt") : chain);
// The chain of the user's store, when brand products can be marked for it.
const myChain = () => (activeStore() && countryInfo().shopWords[activeStore().chain] ? activeStore().chain : "");

// Ways to tell the app which store you are in: by location or by chain.
function storePicker(ui, withChains = true) {
  const nearby = ui.nearby || [];
  return `
    ${canLocate ? `
      <button class="btn btn-primary" data-action="locate" ${ui.locating ? "disabled" : ""}>
        ${ui.locating ? t("Looking for shops near you…", "Suche Märkte in deiner Nähe …") : t("Use my current location", "Meinen Standort verwenden")}
      </button>
      <p class="muted">${t("Your position goes once to OpenStreetMap.", "Dein Standort geht einmal an OpenStreetMap.")}</p>` : ""}
    ${ui.locateMessage ? `<p class="notice" role="status">${esc(ui.locateMessage)}</p>` : ""}
    ${nearby.length ? `
      <ul class="rows">
        ${nearby.map((shop, i) => `
          <li class="row">
            <button class="row-main" data-action="add-nearby" data-index="${i}">
              <span class="row-text">
                <span class="row-name">${esc(shop.chain)}</span>
                <span class="row-sub">${shop.name ? `${esc(shop.name)} · ` : ""}${shop.distance} m ${t("away", "entfernt")}${state.stores.some((store) => store.osm === shop.osm) ? ` · ${t("already saved", "schon gespeichert")}` : ""}</span>
              </span>
              <span class="row-arrow" aria-hidden="true">›</span>
            </button>
          </li>`).join("")}
      </ul>` : ""}
    ${withChains ? `
      <p class="muted">${canLocate ? t("Or pick the chain:", "Oder wähl die Kette:") : t("Pick the chain:", "Wähl die Kette:")}</p>
      <div class="chips">
        ${countryInfo().chains.slice(0, 8).map((chain) => `<button class="chip" data-action="quick-store" data-chain="${esc(chain)}">${esc(chain)}</button>`).join("")}
      </div>` : ""}`;
}

// "My stores": the list of saved stores, and adding one.
export function viewStores(ui) {
  const active = activeStore();

  const storeCard = (store) => {
    const isActive = active?.id === store.id;
    const offers = countryInfo().offers[store.chain];
    return `
      <li class="card store ${isActive ? "is-active" : ""}">
        <h2>${esc(storeLabel(store))}</h2>
        ${offers ? `<a class="more" href="${offers}" target="_blank" rel="noopener">${t(`This week's offers at ${esc(store.chain)}`, `Angebote der Woche bei ${esc(store.chain)}`)} ↗</a>` : ""}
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
    <p class="lead">${t("Your chain's products, photos and offers then come first.", "Produkte, Fotos und Angebote deiner Kette stehen dann oben.")}</p>
    ${state.stores.length ? `
      <ul class="stores">${state.stores.map(storeCard).join("")}</ul>
      ${active ? `<button class="btn" data-action="select-store" data-id="">${t("I am in a different store", "Ich bin in einem anderen Markt")}</button>` : ""}` : ""}
    <div class="card">
      <h2>${t("Add a store", "Markt hinzufügen")}</h2>
      ${storePicker(ui, false)}
      <form data-form="store-add">
        <label for="store-chain">${canLocate ? t("Or choose the chain", "Oder wähl die Kette") : t("Chain", "Kette")}</label>
        <select id="store-chain">${countryInfo().chains.map((chain) => `<option value="${esc(chain)}">${esc(chainName(chain))}</option>`).join("")}</select>
        <label for="store-name">${t("Postcode or street (optional)", "Postleitzahl oder Straße (freiwillig)")}</label>
        <input id="store-name" placeholder="${t("e.g. 60314 or Hanauer Landstraße", "z. B. 60314 oder Hanauer Landstraße")}" maxlength="40" autocomplete="off">
        <button class="btn btn-primary">${t("Add store", "Markt hinzufügen")}</button>
      </form>
    </div>
    <p class="muted">${t("The app cannot know what a single store has in stock. “Seen at …” means recorded for the chain by volunteers.", "Die App kann nicht wissen, was ein einzelner Markt vorrätig hat. „Bei … gesehen“ heißt: von Freiwilligen für die Kette eingetragen.")}</p>
    ${aboutLink}`;
}

// ---- About ------------------------------------------------------------------

// What the anonymous counts are, and the switch to turn them off (see count.js).
function countingNote() {
  const state = `<button class="btn" data-action="toggle-counting" aria-pressed="${countingOn()}">
        ${countingOn() ? t("Counting is on · switch off", "Zählung ist an · ausschalten") : t("Counting is off · switch on", "Zählung ist aus · einschalten")}
      </button>`;
  return `
      <p>${t(
        "To see whether ShelfScout is used and what is missing, the app sends anonymous counts to the ShelfScout service: that the app or a product page was opened and in which language, whether a search found something, the words of a search that found nothing, the chain of a store you add, that the app was shared or installed, and that photos, the staff card, the right-place check or the search by photo were used. The service only adds 1 to a daily total. No cookie, no id and no IP address is stored, so nobody can tell which counts came from you.",
        "Um zu sehen, ob ShelfScout genutzt wird und was fehlt, sendet die App anonyme Zählungen an den ShelfScout-Dienst: dass die App oder eine Produktseite geöffnet wurde und in welcher Sprache, ob eine Suche etwas gefunden hat, die Wörter einer Suche ohne Treffer, die Kette eines Marktes, den du hinzufügst, dass die App geteilt oder installiert wurde und dass Fotos, die Karte fürs Personal, die Prüfung „Bin ich hier richtig?“ oder die Suche per Foto genutzt wurden. Der Dienst zählt nur eine Tagessumme um 1 hoch. Es wird kein Cookie, keine Kennung und keine IP-Adresse gespeichert, also kann niemand erkennen, welche Zählungen von dir stammen."
      )}</p>
      <p>${state}</p>`;
}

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
        "<strong>Where that area is in the store:</strong> the usual place is typical for supermarkets in Germany, Austria and Switzerland. Every store is laid out a little differently, and no chain publishes shelf positions or live stock, so the sign is what to rely on.",
        "<strong>Wo dieser Bereich im Markt ist:</strong> Der übliche Platz ist typisch für Supermärkte in Deutschland, Österreich und der Schweiz. Jeder Markt ist etwas anders aufgebaut, und keine Kette veröffentlicht Regalplätze oder aktuelle Bestände. Verlass dich deshalb auf das Schild."
      )}</p>
      <p>${t(
        "<strong>Words the app has no entry for:</strong> an AI helper works out which product you mean, its German name and its area. It is marked “AI helper · can be wrong”; the area is usually right, the German name less reliably so.",
        "<strong>Wörter, die die App nicht kennt:</strong> Ein KI-Helfer findet heraus, welches Produkt du meinst, wie es auf Deutsch heißt und in welchem Bereich es steht. Er ist als „KI-Helfer · kann falsch liegen“ gekennzeichnet; der Bereich stimmt meistens, der deutsche Name weniger zuverlässig."
      )}</p>
      <p>${t(
        "<strong>Search by photo:</strong> an AI model names the product in your photo. It is usually right for a clear photo of one product, but it can be wrong, so the app always shows what it understood. <strong>Search by voice:</strong> an AI speech model writes down what you say. It can mishear, above all in a noisy store, so the words appear in the search box for you to correct.",
        "<strong>Suche per Foto:</strong> Ein KI-Modell benennt das Produkt auf deinem Foto. Bei einem klaren Foto von einem Produkt stimmt das meistens, es kann aber falsch sein. Deshalb zeigt die App immer, was sie verstanden hat. <strong>Suche per Sprache:</strong> Ein KI-Sprachmodell schreibt auf, was du sagst. Es kann sich verhören, vor allem in einem lauten Markt. Deshalb stehen die Wörter im Suchfeld, und du kannst sie korrigieren."
      )}</p>
      <p>${t(
        "<strong>Brand products:</strong> looked up in Open Food Facts, an open product database. Products that cannot be placed clearly are left out.",
        "<strong>Markenprodukte:</strong> aus Open Food Facts, einer offenen Produktdatenbank. Produkte, die sich nicht klar zuordnen lassen, werden weggelassen."
      )}</p>
    </div>
    <div class="card">
      <h2>${t("Privacy", "Datenschutz")}</h2>
      <p>${t(
        "No account, no adverts, no user profiles. Your stores, your shopping list and your own products stay on this device.",
        "Kein Konto, keine Werbung, keine Nutzerprofile. Deine Märkte, deine Einkaufsliste und deine eigenen Produkte bleiben auf diesem Gerät."
      )}</p>
      <p>${t(
        "Your position is read when you tap “Use my current location”. It is sent once to the OpenStreetMap Overpass service (overpass-api.de) to list nearby shops, and is saved with the store on this device. If you have allowed location, the app also reads it when it opens, to select the saved store you are standing in; that position is not sent anywhere.",
        "Dein Standort wird gelesen, wenn du auf „Meinen Standort verwenden“ tippst. Er wird einmal an den Overpass-Dienst von OpenStreetMap (overpass-api.de) gesendet, um Märkte in der Nähe aufzulisten, und mit dem Markt auf diesem Gerät gespeichert. Hast du den Standort erlaubt, liest die App ihn auch beim Öffnen, um den gespeicherten Markt auszuwählen, in dem du stehst; dieser Standort wird nirgendwohin gesendet."
      )}</p>
      ${inIphoneBrowser() ? `<p>${t(
        "On an iPhone, a browser tab can lose this data after a week without a visit. To keep it, tap Share in your browser, then “Add to Home Screen”.",
        "Auf dem iPhone kann ein Browser-Tab diese Daten nach einer Woche ohne Besuch verlieren. Damit sie bleiben, tipp im Browser auf Teilen und dann auf „Zum Home-Bildschirm“."
      )}</p>` : ""}
      ${SERVICE_API ? countingNote() : ""}
      ${canHelp ? `<p>${t(
        "When a search finds no exact match, the words you typed are sent to the ShelfScout service and on to an AI model at Cloudflare, which works out what product you mean. The service keeps the words and the answer, not who asked, so the next person gets the answer at once.",
        "Findet eine Suche keinen genauen Treffer, werden deine Suchwörter an den ShelfScout-Dienst und von dort an ein KI-Modell bei Cloudflare gesendet, das herausfindet, welches Produkt du meinst. Der Dienst speichert die Wörter und die Antwort, nicht wer gefragt hat, damit die nächste Person die Antwort sofort bekommt."
      )}</p>` : ""}
      ${canUsePhotos ? `<p>${t(
        "When you use the photo search, a barcode is read on your phone and only its number is sent to Open Food Facts. Without a barcode, a small copy of your photo is sent to the ShelfScout service and on to an AI model at Cloudflare, which names the product. The service does not store the photo. Do not photograph people. When you use the voice search, a recording of a few seconds is sent to the ShelfScout service and on to an AI speech model at Cloudflare, which writes down what you said. The service does not store the recording.",
        "Wenn du die Fotosuche nutzt, wird ein Barcode auf deinem Handy gelesen, und nur seine Nummer wird an Open Food Facts gesendet. Ohne Barcode wird eine kleine Kopie deines Fotos an den ShelfScout-Dienst und von dort an ein KI-Modell bei Cloudflare gesendet, das das Produkt benennt. Der Dienst speichert das Foto nicht. Fotografier keine Personen. Wenn du die Sprachsuche nutzt, wird eine Aufnahme von wenigen Sekunden an den ShelfScout-Dienst und von dort an ein KI-Sprachmodell bei Cloudflare gesendet, das aufschreibt, was du gesagt hast. Der Dienst speichert die Aufnahme nicht."
      )}</p>` : ""}
      <p>${t(
        "When you tap “Show photos of this product”, the name of that product is sent to Open Food Facts (openfoodfacts.org) and the photos load from there. After the first tap, photos load on every product page you open.",
        "Wenn du auf „Fotos von diesem Produkt zeigen“ tippst, wird der Name dieses Produkts an Open Food Facts (openfoodfacts.org) gesendet, und die Fotos werden von dort geladen. Nach dem ersten Tipp laden die Fotos auf jeder Produktseite, die du öffnest."
      )}</p>
      ${state.photos ? `<p><button class="btn" data-action="photos-off">${t("Photos load by themselves · switch off", "Fotos laden von selbst · ausschalten")}</button></p>` : ""}
      <p>${t(
        "When you tap “Search brand products online”, the words you typed are sent to Open Food Facts (openfoodfacts.org).",
        "Wenn du auf „Markenprodukte online suchen“ tippst, wird dein Suchtext an Open Food Facts (openfoodfacts.org) gesendet."
      )}</p>
      <p>${t(
        "Store data © OpenStreetMap contributors. Product data and photos © Open Food Facts contributors.",
        "Marktdaten © OpenStreetMap-Mitwirkende. Produktdaten und Fotos © Open-Food-Facts-Mitwirkende."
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
    <div class="card">
      <h2>${t("Country", "Land")}</h2>
      <div class="chips">
        ${Object.entries(COUNTRIES).map(([code, land]) => `<button class="chip ${country() === code ? "is-on" : ""}" data-action="set-country" data-country="${code}" aria-pressed="${country() === code}">${t(land.en, land.de)}</button>`).join("")}
      </div>
      <p class="muted">${t(
        "Decides the chains, the words on shelf labels and the product photos. The app takes it from your phone's time zone and language until you choose one here.",
        "Bestimmt die Ketten, die Wörter auf den Regaletiketten und die Produktfotos. Die App nimmt es aus der Zeitzone und der Sprache deines Handys, bis du hier eins wählst."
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
        "You get the German sign to look for, where that area usually is, and a tip on what the product stands next to.",
        "Du siehst das passende Schild, wo der Bereich meist ist, und einen Tipp, woneben das Produkt steht."
      ),
      art: `
        <div class="sign" lang="de">
          <strong class="sign-main">Tiefkühlkost</strong>
          <span class="sign-also">TK · Pizza · Eis</span>
        </div>
        <div class="card tip"><p>${esc(productById("frozen-pizza")?.tip)}</p></div>`,
    },
    {
      title: t("One list, sorted by area", "Eine Liste, nach Bereichen sortiert"),
      text: t(
        "Your list groups what you need by store area, in the order you usually walk through a store.",
        "Deine Liste ordnet alles nach Bereichen, in der Reihenfolge, in der du meist durch den Markt gehst."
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
        "Tap Share in your browser, then “Add to Home Screen”. The app then keeps your shopping list; in a browser tab an iPhone can delete it after a week without a visit.",
        "Tipp im Browser auf Teilen und dann auf „Zum Home-Bildschirm“. So bleibt deine Einkaufsliste erhalten; in einem Browser-Tab kann das iPhone sie nach einer Woche ohne Besuch löschen."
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
