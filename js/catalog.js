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

export const allProducts = () => [...PRODUCTS, ...state.custom];
export const productById = (id) => allProducts().find((product) => product.id === id) || null;
export const productsIn = (sectionId) => allProducts().filter((product) => product.sec === sectionId);

// The search index is rebuilt whenever the user adds or removes a product.
let finder = createSearch(allProducts());
export function rebuildSearch() {
  finder = createSearch(allProducts());
}
export const search = (query) => finder.search(query);
export const bestMatch = (query) => finder.bestMatch(query);
