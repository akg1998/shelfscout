// Read access to zones, sections and products (built-in ones plus the user's
// own), with their names and tips in the app's language and for the user's
// country (see country.js and data-local.js).

import { SECTIONS, PRODUCTS, ZONES, germanSlug } from "./data.js";
import { SECTION_TIPS, ZONE_TEXTS, PRODUCT_TIPS, NOT_SOLD } from "./data-de.js";
import { LOCAL_NAMES, LOCAL_WORDS, LOCAL_TIPS, PHRASES } from "./data-local.js";
import { german, lang } from "./lang.js";
import { country } from "./country.js";
import { state } from "./store.js";
import { createSearch } from "./search.js";

// A tip for the user's country: its own version if there is one, otherwise
// the general tip with phrases that name Germany swapped.
function localTip(key, general) {
  if (country() === "de") return general;
  const own = LOCAL_TIPS[country()]?.[lang]?.[key];
  if (own) return own;
  return PHRASES[lang].reduce((text, [from, to]) => text.replace(from, to), general || "");
}

// Sections with their stop number (the order most stores use) and their
// usual place added.
//   name = what the app calls the section: the German sign word in German,
//          the English description in English
function buildSections() {
  return SECTIONS.map((section, i) => {
    const zone = ZONES.find((entry) => entry.ids.includes(section.id));
    return {
      ...section,
      stop: i + 1,
      usualPlace: german ? ZONE_TEXTS[zone.id] : zone.text,
      name: german ? section.de : section.en,
      tip: localTip("s:" + section.id, german ? SECTION_TIPS[section.id] : section.tip),
    };
  });
}

// A product with its name and tip in the app's language and for the user's
// country.
//   de   = the word on the shelf label there (Quark, or Topfen in Austria)
//   page = name of its German page for Google, which always uses the German word
// In German a product without a German tip shows the tip of its section,
// never an English one.
function localize(product) {
  const label = LOCAL_NAMES[country()]?.[product.id] || product.de;
  // Every local word finds the product, wherever the user is.
  const words = [product.aka, product.de, LOCAL_NAMES.at[product.id], LOCAL_NAMES.ch[product.id], LOCAL_WORDS[product.id]];
  const tip = localTip(product.id, german ? PRODUCT_TIPS[product.id] || "" : product.tip);
  return {
    ...product,
    de: label,
    name: german ? label || product.en : product.en,
    aka: words.filter(Boolean).join(", "),
    page: product.de ? germanSlug(product.de) : "",
    tip,
    notSold: product.notSold ? localTip(product.id, german ? NOT_SOLD[product.id] || product.notSold : product.notSold) : undefined,
  };
}

// All products, with the user's own corrections applied: a product they
// moved to another area carries that area and the mark "moved".
function buildProducts() {
  return [...PRODUCTS, ...state.custom].map((product) => {
    const movedTo = state.moved[product.id];
    const isMoved = movedTo && movedTo !== product.sec && sectionMap.has(movedTo);
    return localize(isMoved ? { ...product, sec: movedTo, moved: true } : product);
  });
}

// "sections" is re-made when the country changes; the screens always read
// the current one.
export let sections = buildSections();
let sectionMap = new Map(sections.map((section) => [section.id, section]));
let products = buildProducts();
let finder = createSearch(products);

// Call after the user adds, deletes or moves a product, or the country changes.
export function refreshCatalog() {
  sections = buildSections();
  sectionMap = new Map(sections.map((section) => [section.id, section]));
  products = buildProducts();
  finder = createSearch(products);
}

export const sectionById = (id) => sectionMap.get(id) || null;
export const sectionOf = (product) => sectionMap.get(product.sec) || sectionMap.get("nonfood");

export const allProducts = () => products;
export const productById = (id) => products.find((product) => product.id === id) || null;
export const productsIn = (sectionId) => products.filter((product) => product.sec === sectionId);
export const search = (query) => finder.search(query);
export const bestMatch = (query) => finder.bestMatch(query);
