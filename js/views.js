// Screens. Every function here returns HTML text; app.js puts it on the page
// and handles the taps (buttons carry a data-action, forms a data-form).
//
// Each screen answers one question first and tucks the extras into
// fold-out panels, so there is little to read while standing in a store.
//
// Every text is written in both languages, side by side: t("English", "Deutsch").

import { TRICKY_IDS, IMPRINT, OFFERS } from "./data.js";
import { state, isOnList } from "./store.js";
import { sections, sectionById, sectionOf, productById, productsIn, search } from "./catalog.js";
import { t, german, lang } from "./lang.js";
import { SERVICE_API } from "./service.js";
import { countingOn } from "./count.js";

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
              <span class="row-where"><span class="row-sec" lang="de">${esc(sectionById(item.sec).de)}</span></span>
            </span>
          </a>
          <button class="add" data-action="add-online" data-index="${i}" aria-label="${t("Add to shopping list", "Auf die Einkaufsliste")}: ${esc(item.name)}">+</button>
        </li>`).join("")}
    </ul>
    <p class="muted">${t("Product data from Open Food Facts. The area is worked out from the food category.", "Produktdaten von Open Food Facts. Der Bereich ergibt sich aus der Produktkategorie.")}</p>`;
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
    <div class="card hint">
      <p class="eyebrow">${t("Usual place", "Üblicher Platz")}</p>
      <p><strong>${esc(section.usualPlace)}</strong></p>
      <p class="muted">${t("Every store is laid out a little differently. The sign is what to look for.", "Jeder Markt ist etwas anders aufgebaut. Verlass dich auf das Schild.")}</p>
    </div>`;
}

// Links to each chain's own page for this week's offers, which change weekly.
function offersCard() {
  return `
    <div class="card">
      <h2>${t("This week's offers", "Angebote der Woche")}</h2>
      <p class="muted">${t("Offers change every week, so these links go to each chain's own page.", "Angebote wechseln jede Woche, deshalb führen diese Links zur Seite der jeweiligen Kette.")}</p>
      <div class="chips">
        ${Object.entries(OFFERS).map(([chain, url]) => `<a class="chip" href="${url}" target="_blank" rel="noopener">${esc(chain)} ↗</a>`).join("")}
      </div>
    </div>`;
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
  // Loose results fit only part of the search, and the screen says so.
  const looseNote = hits[0]?.loose
    ? `<p class="muted">${t(`Nothing matches “${esc(text)}” exactly. These come closest:`, `Nichts passt genau zu „${esc(text)}“. Am nächsten kommt:`)}</p>`
    : "";
  if (hits.length) return `${looseNote}${productList(hits)}${onlineBlock(ui, text)}`;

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
    ${ui.canInstall ? `
      <div class="card">
        <h2>${t("Install ShelfScout", "ShelfScout installieren")}</h2>
        <p class="muted">${t("It then opens like an app, straight from your home screen.", "Dann öffnet es sich wie eine App, direkt vom Startbildschirm.")}</p>
        <button class="btn btn-primary" data-action="install">${t("Install", "Installieren")}</button>
      </div>` : ""}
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
    ${usualPlaceCard(section)}
    <div class="card tip"><p>${esc(product.moved ? section.tip : product.tip || section.tip)}</p></div>
    ${listButton}
    <button class="btn btn-quiet" data-action="share-product" data-id="${product.id}">${t("Share where this is", "Teilen, wo das steht")}</button>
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
    <p class="lead">${t(
      "In the order you usually walk through a German supermarket, from the entrance to the checkout. Tap an area for its sign and what you find there.",
      "In der Reihenfolge, in der du meist durch einen Supermarkt gehst, vom Eingang bis zur Kasse. Tipp auf einen Bereich für sein Schild und was es dort gibt."
    )}</p>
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
    <p class="muted">${t("Every store is laid out a little differently, so take the order as a guide and follow the signs.", "Jeder Markt ist etwas anders aufgebaut. Nimm die Reihenfolge als Orientierung und achte auf die Schilder.")}</p>
    ${offersCard()}`;
}

export function viewSection(section, ui) {
  const backHref = "#" + ui.lastTab;
  if (!section) return viewMissing(backHref);

  return `
    ${backLink(backHref)}
    <h1>${esc(section.name)}</h1>
    ${signBoard(section)}
    ${usualPlaceCard(section)}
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
      <p class="muted">${t("Grouped by store area, in the order you usually walk through a store.", "Nach Bereichen geordnet, in der Reihenfolge, in der du meist durch den Markt gehst.")}</p>
      ${ordered.map((group) => `
        <section class="group">
          <h2 class="row-sign" ${group.section ? `lang="de"` : ""}>${group.section ? esc(group.section.de) : t("Other items", "Sonstiges")}</h2>
          <ul class="rows">${group.entries.map(row).join("")}</ul>
        </section>`).join("")}
      ${doneCount ? `<button class="btn btn-quiet" data-action="clear-done">${removeTicked}</button>` : ""}`
    : `
      <div class="card">
        <h2>${t("Nothing on the list yet", "Noch nichts auf der Liste")}</h2>
        <p class="muted">${t("Type an item above, or tap + next to any product. The list groups your items by store area.", "Tipp oben einen Artikel ein oder tipp bei einem Produkt auf +. Die Liste ordnet deine Artikel nach Bereichen.")}</p>
      </div>`}`;
}

// ---- About ------------------------------------------------------------------

// What the anonymous counts are, and the switch to turn them off (see count.js).
function countingNote() {
  const state = `<button class="btn" data-action="toggle-counting" aria-pressed="${countingOn()}">
        ${countingOn() ? t("Counting is on · switch off", "Zählung ist an · ausschalten") : t("Counting is off · switch on", "Zählung ist aus · einschalten")}
      </button>`;
  return `
      <p>${t(
        "To see whether ShelfScout is used and what is missing, the app sends anonymous counts to the ShelfScout service: that the app or a product page was opened and in which language, whether a search found something, the words of a search that found nothing, and that the app was shared or installed. The service only adds 1 to a daily total. No cookie, no id and no IP address is stored, so nobody can tell which counts came from you.",
        "Um zu sehen, ob ShelfScout genutzt wird und was fehlt, sendet die App anonyme Zählungen an den ShelfScout-Dienst: dass die App oder eine Produktseite geöffnet wurde und in welcher Sprache, ob eine Suche etwas gefunden hat, die Wörter einer Suche ohne Treffer und dass die App geteilt oder installiert wurde. Der Dienst zählt nur eine Tagessumme um 1 hoch. Es wird kein Cookie, keine Kennung und keine IP-Adresse gespeichert, also kann niemand erkennen, welche Zählungen von dir stammen."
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
        "<strong>Where that area is in the store:</strong> the usual place is typical for German supermarkets. Every store is laid out a little differently, and no German chain publishes shelf positions or live stock, so the sign is what to rely on.",
        "<strong>Wo dieser Bereich im Markt ist:</strong> Der übliche Platz ist typisch für deutsche Supermärkte. Jeder Markt ist etwas anders aufgebaut, und keine deutsche Kette veröffentlicht Regalplätze oder aktuelle Bestände. Verlass dich deshalb auf das Schild."
      )}</p>
      <p>${t(
        "<strong>Brand products:</strong> looked up in Open Food Facts, an open product database. Products that cannot be placed clearly are left out.",
        "<strong>Markenprodukte:</strong> aus Open Food Facts, einer offenen Produktdatenbank. Produkte, die sich nicht klar zuordnen lassen, werden weggelassen."
      )}</p>
    </div>
    <div class="card">
      <h2>${t("Privacy", "Datenschutz")}</h2>
      <p>${t(
        "No account, no adverts, no user profiles. Your shopping list and your own products stay on this device. The app never asks for your location.",
        "Kein Konto, keine Werbung, keine Nutzerprofile. Deine Einkaufsliste und deine eigenen Produkte bleiben auf diesem Gerät. Die App fragt nie nach deinem Standort."
      )}</p>
      ${inIphoneBrowser() ? `<p>${t(
        "On an iPhone, a browser tab can lose this data after a week without a visit. To keep it, tap Share in your browser, then “Add to Home Screen”.",
        "Auf dem iPhone kann ein Browser-Tab diese Daten nach einer Woche ohne Besuch verlieren. Damit sie bleiben, tipp im Browser auf Teilen und dann auf „Zum Home-Bildschirm“."
      )}</p>` : ""}
      ${SERVICE_API ? countingNote() : ""}
      <p>${t(
        "When you tap “Search brand products online”, the words you typed are sent to Open Food Facts (openfoodfacts.org).",
        "Wenn du auf „Markenprodukte online suchen“ tippst, wird dein Suchtext an Open Food Facts (openfoodfacts.org) gesendet."
      )}</p>
      <p>${t(
        "Product data © Open Food Facts contributors.",
        "Produktdaten © Open-Food-Facts-Mitwirkende."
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
