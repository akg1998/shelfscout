// Makes the pages that Google can find: one page per product in English
// (folder en/) and in German (folder de/), an overview page per language and
// sitemap.xml. The app itself does not need them.
//
// Run it again whenever products or tips change:   node make-pages.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SECTIONS, ZONES, PRODUCTS, slugify } from "./js/data.js";
import { SECTION_TIPS, ZONE_TEXTS, PRODUCT_TIPS, NOT_SOLD } from "./js/data-de.js";

// The address the app is published at. Change it here if the app ever moves.
const SITE = "https://akg1998.github.io/shelfscout/";
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const CHAINS = "Edeka, Rewe, Lidl, Aldi, Penny, Netto";

const esc = (text) =>
  String(text ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// German page names keep their umlauts readable: "Äpfel" -> "aepfel".
const germanSlug = (text) => slugify(text.replace(/ä/gi, "ae").replace(/ö/gi, "oe").replace(/ü/gi, "ue"));

// ---- Texts in both languages ---------------------------------------------

const TEXTS = {
  en: {
    otherLanguage: "Deutsch",
    allProducts: "All products",
    title: (p) => `${p.name} (${p.de}): where in a German supermarket? | ShelfScout`,
    heading: (p) => `${esc(p.name)} in a German supermarket`,
    lead: (p) => `Where to look at ${CHAINS} or Kaufland. On the shelf label: <strong lang="de">${esc(p.de)}</strong>`,
    description: (p, s) => `Where to find ${p.name} (${p.de}) in a German supermarket: look for the sign "${s.de}". ${s.usualPlace}.`,
    notSoldDescription: (p) => `${p.name} (${p.de}): ${p.notSold}`,
    sign: "Look up for this sign",
    signMeans: (s) => `The sign means: ${esc(s.en)}.`,
    usualPlace: "Usual place · differs from store to store",
    usualAdvice: "Every store is laid out differently, so follow the sign. The app shows the aisle other shoppers confirmed in your own store.",
    notSold: "Not in supermarkets",
    open: "Open in the free ShelfScout app",
    openNote: "No account, no ads. Save the aisle in your own store and keep a shopping list.",
    alsoSearched: "People also search for:",
    alsoHere: "Also in this area",
    everythingIn: "Everything in",
    foot: "ShelfScout is a free web app and is not affiliated with any supermarket chain.",
    imprint: "Imprint & privacy",
    indexTitle: `Where is what in a German supermarket? ${PRODUCTS.length} products | ShelfScout`,
    indexHeading: "Where is what in a German supermarket?",
    indexLead: `${PRODUCTS.length} everyday products with the sign to look for, in the order you usually walk through ${CHAINS} or Kaufland.`,
    indexDescription: `Where to find ${PRODUCTS.length} everyday products in German supermarkets like ${CHAINS}: the sign to look for and the usual place in the store.`,
    indexOpen: "Search in the free ShelfScout app",
    sectionHeading: (s) => `${esc(s.en)} · <span lang="de">${esc(s.de)}</span>`,
  },
  de: {
    otherLanguage: "English",
    allProducts: "Alle Produkte",
    title: (p) => `${p.name} im Supermarkt: Wo steht das? | ShelfScout`,
    heading: (p) => `${esc(p.name)} im Supermarkt finden`,
    lead: () => `So findest du es bei ${CHAINS} oder Kaufland.`,
    description: (p, s) => `${p.name} im Supermarkt finden: Achte auf das Schild „${s.de}“. ${s.usualPlace}.`,
    notSoldDescription: (p) => `${p.name}: ${p.notSold}`,
    sign: "Achte auf dieses Schild",
    signMeans: () => "",
    usualPlace: "Üblicher Platz · in jedem Markt etwas anders",
    usualAdvice: "Jeder Markt ist anders aufgebaut, verlass dich deshalb auf das Schild. Die App zeigt dir den Gang, den andere in deinem Markt bestätigt haben.",
    notSold: "Nicht im Supermarkt",
    open: "In der kostenlosen ShelfScout-App öffnen",
    openNote: "Ohne Anmeldung, ohne Werbung. Merk dir den Gang in deinem Markt und führe eine Einkaufsliste.",
    alsoSearched: "Auch gesucht als:",
    alsoHere: "Auch in diesem Bereich",
    everythingIn: "Alles in",
    foot: "ShelfScout ist eine kostenlose Web-App und gehört zu keiner Supermarktkette.",
    imprint: "Impressum & Datenschutz",
    indexTitle: `Wo steht was im Supermarkt? ${PRODUCTS.length} Produkte | ShelfScout`,
    indexHeading: "Wo steht was im Supermarkt?",
    indexLead: `${PRODUCTS.length} Produkte für den Alltag mit dem passenden Schild, in der Reihenfolge, in der du meist durch ${CHAINS} oder Kaufland gehst.`,
    indexDescription: `Wo du ${PRODUCTS.length} Produkte im Supermarkt findest, z. B. bei ${CHAINS}: das passende Schild und der übliche Platz im Markt.`,
    indexOpen: "In der kostenlosen ShelfScout-App suchen",
    sectionHeading: (s) => esc(s.de),
  },
};

// ---- Sections and products in one language --------------------------------
// The same rules as js/catalog.js: in German a product without a German tip
// shows the tip of its section, never an English one.

function catalogue(lang) {
  const german = lang === "de";
  const sections = new Map(SECTIONS.map((section) => {
    const zone = ZONES.find((entry) => entry.ids.includes(section.id));
    return [section.id, {
      ...section,
      tip: german ? SECTION_TIPS[section.id] : section.tip,
      usualPlace: german ? ZONE_TEXTS[zone.id] : zone.text,
    }];
  }));
  const products = PRODUCTS.map((product) => ({
    ...product,
    name: german ? product.de : product.en,
    file: (german ? germanSlug(product.de) : product.id) + ".html",
    tip: german ? PRODUCT_TIPS[product.id] : product.tip,
    notSold: product.notSold && (german ? NOT_SOLD[product.id] || product.notSold : product.notSold),
  }));
  return { sections, products };
}

// ---- Page parts ------------------------------------------------------------

// The frame every page shares. "file" is the page's own file name and
// "otherFile" the same page in the other language.
function frame(lang, { file, otherFile, title, description, body }) {
  const text = TEXTS[lang];
  const other = lang === "en" ? "de" : "en";
  const address = (language, name) => `${SITE}${language}/${name === "index.html" ? "" : name}`;
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${address(lang, file)}">
  <link rel="alternate" hreflang="${lang}" href="${address(lang, file)}">
  <link rel="alternate" hreflang="${other}" href="${address(other, otherFile)}">
  <link rel="alternate" hreflang="x-default" href="${address("en", lang === "en" ? file : otherFile)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${address(lang, file)}">
  <meta property="og:image" content="${SITE}icons/icon-512.png">
  <meta name="theme-color" content="#173A6B">
  <link rel="icon" href="../icons/icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../css/app.css">
  <link rel="stylesheet" href="../css/pages.css">
</head>
<body>
  <div class="app">
    <header class="topbar">
      <a class="brand" href="../">Shelf<span>Scout</span></a>
      <a class="more" href="../${other}/${otherFile === "index.html" ? "" : otherFile}" lang="${other}">${text.otherLanguage}</a>
    </header>
    <main>
${body}
    </main>
    <footer class="foot muted">
      <p>${text.foot}</p>
      <p><a href="../#about">${esc(text.imprint)}</a></p>
    </footer>
  </div>
  <!-- One anonymous count per visit, see js/count.js. -->
  <script type="module">import { count } from "../js/count.js"; count("page", "${lang}/${file.replace(".html", "")}");</script>
</body>
</html>
`;
}

const chip = (product) => `<a class="chip" href="${product.file}">${esc(product.name)}</a>`;

function productPage(lang, product, otherFile, { sections, products }) {
  const text = TEXTS[lang];
  const section = sections.get(product.sec);

  // Neighbours: the products listed around it in the same area, as in the app.
  const shelf = products.filter((item) => item.sec === product.sec);
  const at = shelf.indexOf(product);
  const from = Math.max(0, Math.min(at - 4, shelf.length - 9));
  const neighbours = shelf.slice(from, from + 9).filter((item) => item !== product);

  const where = product.notSold ? `
      <div class="card warn">
        <p class="eyebrow">${text.notSold}</p>
        <p>${esc(product.notSold)}</p>
      </div>` : `
      <p class="eyebrow">${text.sign}</p>
      <div class="sign" lang="de">
        <strong class="sign-main">${esc(section.de)}</strong>
        <span class="sign-also">${section.signs.map(esc).join(" · ")}</span>
      </div>
      ${text.signMeans(section) ? `<p class="muted">${text.signMeans(section)}</p>` : ""}
      <div class="card hint">
        <p class="eyebrow">${text.usualPlace}</p>
        <p><strong>${esc(section.usualPlace)}</strong></p>
        <p class="muted">${text.usualAdvice}</p>
      </div>
      <div class="card tip"><p>${esc(product.tip || section.tip)}</p></div>`;

  // English readers also get the sentence to ask staff, as in the app.
  const ask = lang === "en" && !product.notSold ? `
      <div class="card">
        <p class="eyebrow">Ask staff in German</p>
        <p class="ask-de" lang="de">Entschuldigung, wo finde ich ${esc(product.de)}?</p>
        <p class="muted">Excuse me, where can I find ${esc(product.en.toLowerCase())}?</p>
      </div>` : "";

  const body = `      <a class="back" href="./">‹ ${text.allProducts}</a>
      <h1>${text.heading(product)}</h1>
      ${product.notSold ? "" : `<p class="lead">${text.lead(product)}</p>`}${where}${ask}
      <a class="btn btn-primary btn-wide" href="../#p-${product.id}">${text.open}</a>
      <p class="muted">${text.openNote}</p>
      ${product.aka ? `<p class="muted">${text.alsoSearched} ${esc(product.aka)}</p>` : ""}
      <h2>${text.alsoHere}</h2>
      <div class="chips">${neighbours.map(chip).join("")}</div>
      <a class="more" href="./#${section.id}">${text.everythingIn} <span lang="de">${esc(section.de)}</span> ›</a>`;

  return frame(lang, {
    file: product.file,
    otherFile,
    title: text.title(product),
    description: product.notSold ? text.notSoldDescription(product) : text.description(product, section),
    body,
  });
}

function indexPage(lang, { sections, products }) {
  const text = TEXTS[lang];
  const groups = [...sections.values()].map((section) => `
      <section class="group" id="${section.id}">
        <h2>${text.sectionHeading(section)}</h2>
        <div class="chips">${products.filter((product) => product.sec === section.id).map(chip).join("")}</div>
      </section>`).join("");

  const body = `      <h1>${text.indexHeading}</h1>
      <p class="lead">${text.indexLead}</p>
      <a class="btn btn-primary btn-wide" href="../">${text.indexOpen}</a>${groups}`;

  return frame(lang, {
    file: "index.html",
    otherFile: "index.html",
    title: text.indexTitle,
    description: text.indexDescription,
    body,
  });
}

// ---- Write everything -------------------------------------------------------

const catalogues = { en: catalogue("en"), de: catalogue("de") };
const addresses = [SITE];

for (const lang of ["en", "de"]) {
  const other = lang === "en" ? "de" : "en";
  const folder = path.join(ROOT, lang);

  // The folder holds nothing but generated pages, so start it empty. That
  // also removes the page of a product that was renamed or deleted.
  fs.rmSync(folder, { recursive: true, force: true });
  fs.mkdirSync(folder);

  fs.writeFileSync(path.join(folder, "index.html"), indexPage(lang, catalogues[lang]));
  addresses.push(`${SITE}${lang}/`);

  catalogues[lang].products.forEach((product, i) => {
    const otherFile = catalogues[other].products[i].file;
    fs.writeFileSync(path.join(folder, product.file), productPage(lang, product, otherFile, catalogues[lang]));
    addresses.push(`${SITE}${lang}/${product.file}`);
  });
}

// The list of all pages, which is handed to Google once in Search Console.
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${addresses.map((address) => `  <url><loc>${address}</loc></url>`).join("\n")}
</urlset>
`);

console.log(`Made ${addresses.length - 1} pages in en/ and de/, and sitemap.xml with ${addresses.length} addresses.`);
