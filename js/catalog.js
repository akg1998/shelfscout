// Read access to sections and products (built-in ones plus the user's own).

import { SECTIONS, PRODUCTS, ZONES } from "./data.js";
import { state } from "./store.js";
import { createSearch } from "./search.js";

// Sections with their stop number (walking order) and map zone added.
export const sections = SECTIONS.map((section, i) => {
  const zone = ZONES.find((entry) => entry.ids.includes(section.id));
  return { ...section, stop: i + 1, zoneId: zone.id, zone: zone.text };
});

const sectionMap = new Map(sections.map((section) => [section.id, section]));

export const sectionById = (id) => sectionMap.get(id) || null;
export const sectionOf = (product) => sectionMap.get(product.sec) || sectionMap.get("nonfood");

// All products, with the user's own corrections applied: a product they
// moved to another area carries that area and the mark "moved".
function buildProducts() {
  return [...PRODUCTS, ...state.custom].map((product) => {
    const movedTo = state.moved[product.id];
    const isMoved = movedTo && movedTo !== product.sec && sectionMap.has(movedTo);
    return isMoved ? { ...product, sec: movedTo, moved: true } : product;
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
