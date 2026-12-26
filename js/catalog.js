// Read access to zones, sections and products (built-in ones plus the user's
// own), with their names and tips in the app's language.

import { SECTIONS, PRODUCTS, ZONES } from "./data.js";
import { SECTION_TIPS, ZONE_TEXTS, PRODUCT_TIPS, NOT_SOLD } from "./data-de.js";
import { german } from "./lang.js";
import { state } from "./store.js";
import { createSearch } from "./search.js";

// Zones (the usual place of a group of sections) in the app's language.
const zones = ZONES.map((zone) => (german ? { ...zone, text: ZONE_TEXTS[zone.id] } : zone));

// Sections with their stop number (the order most stores use) and their
// usual place added.
//   name = what the app calls the section: the German sign word in German,
//          the English description in English
export const sections = SECTIONS.map((section, i) => {
  const zone = zones.find((entry) => entry.ids.includes(section.id));
  return {
    ...section,
    stop: i + 1,
    usualPlace: zone.text,
    name: german ? section.de : section.en,
    tip: german ? SECTION_TIPS[section.id] : section.tip,
  };
});

const sectionMap = new Map(sections.map((section) => [section.id, section]));

export const sectionById = (id) => sectionMap.get(id) || null;
export const sectionOf = (product) => sectionMap.get(product.sec) || sectionMap.get("nonfood");

// A product with its name and tip in the app's language. In German a product
// without a German tip shows the tip of its section, never an English one.
function localize(product) {
  if (!german) return { ...product, name: product.en };
  return {
    ...product,
    name: product.de || product.en,
    tip: PRODUCT_TIPS[product.id] || "",
    notSold: product.notSold ? NOT_SOLD[product.id] || product.notSold : undefined,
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

let products = buildProducts();
let finder = createSearch(products);

// Call after the user adds, deletes or moves a product.
export function refreshCatalog() {
  products = buildProducts();
  finder = createSearch(products);
}

export const allProducts = () => products;
export const productById = (id) => products.find((product) => product.id === id) || null;
export const productsIn = (sectionId) => products.filter((product) => product.sec === sectionId);
export const search = (query) => finder.search(query);
export const bestMatch = (query) => finder.bestMatch(query);
