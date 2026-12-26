// Online product search: looks up real branded products sold in Germany in
// Open Food Facts (a free, open product database) and works out which store
// area each one belongs to from its food category.
//
// Accuracy rule: a product is only shown when its category clearly maps to
// one area. Anything unclear is left out instead of guessed.

import { normalize } from "./search.js";

const SEARCH_URL = "https://search.openfoodfacts.org/search";

// Open Food Facts category -> store area. Checked from top to bottom, first
// hit wins, so the specific rules (frozen, canned) stand above general ones.
// A rule with null means "too unclear, do not show". The rules were checked
// against about 370 real products; see the notes next to the tricky ones.
const RULES = [
  ["frozen", ["frozen-foods", "frozen-desserts", "ice-creams-and-sorbets", "ice-creams", "frozen-pizzas", "frozen-vegetables"]],
  ["baby", ["baby-foods", "baby-milks", "infant-formulas"]],
  ["alcohol", ["alcoholic-beverages", "beers", "wines", "sparkling-wines", "spirits", "liqueurs", "ciders", "non-alcoholic-beers"]],
  // Coconut milk is filed under milk alternatives too, but stands on the Asia shelf.
  ["world", ["soy-sauces", "coconut-milks", "coconut-milks-and-creams", "tortillas", "asian-noodles", "rice-noodles", "curry-pastes", "nori", "sushi-rices"]],
  ["canned", ["canned-foods", "canned-vegetables", "canned-fishes", "canned-tunas", "canned-fruits", "canned-legumes", "canned-meals", "soups", "instant-noodles", "broths", "bouillon-cubes", "pickles", "olives", "fruits-in-syrup", "compotes", "sauerkrauts", "fermented-vegetables", "dried-tomatoes"]],
  ["deli", ["meat-alternatives", "meat-analogues", "tofu", "hummus", "fresh-pasta", "prepared-salads", "sandwiches", "dips", "refrigerated-meals", "gnocchi", "falafels"]],
  // Other ready meals can be chilled, canned or dry: not clear enough.
  [null, ["meals"]],
  ["dairy", ["plant-based-milk-alternatives", "milk-substitutes", "dairies", "eggs", "margarines", "spreadable-fats", "fresh-yeasts", "puddings", "rice-puddings"]],
  ["coffee", ["coffees", "teas", "herbal-teas", "tea-bags", "instant-coffees", "cocoa-and-chocolate-powders", "chocolate-powders", "coffee-capsules"]],
  // The bare tag "beverages" is not used: wine and oat drinks carry it too.
  ["drinks", ["waters", "mineral-waters", "spring-waters", "sodas", "soft-drinks", "carbonated-drinks", "fruit-juices", "juices-and-nectars", "energy-drinks", "iced-teas", "syrups", "sweetened-beverages"]],
  ["meat", ["meats-and-their-products", "meats", "prepared-meats", "sausages", "hams", "poultries", "smoked-fishes", "salmons", "smoked-salmons"]],
  // Ketchup is also tagged as tomato sauce, so it must stand above pasta sauces.
  ["sauces", ["ketchup", "mustards", "mayonnaises", "barbecue-sauces", "hot-sauces", "salad-dressings", "vegetable-oils", "olive-oils", "vinegars", "spices", "salts"]],
  ["breakfast", ["breakfast-cereals", "mueslis", "jams", "honeys", "sweet-spreads", "hazelnut-spreads", "chocolate-spreads", "peanut-butters", "cereal-bars", "porridge", "rolled-oats", "rolled-flakes", "cereal-flakes"]],
  ["sweets", ["chocolates", "candies", "confectioneries", "biscuits", "biscuits-and-cakes", "cakes", "chocolate-candies", "gummi-candies", "wafers", "bonbons", "marzipan"]],
  ["checkout", ["chewing-gum"]],
  // Dates are tagged as dried fruit, but stores sell them in the fruit section
  // (same place as the built-in "Dates"), so they stand above the snacks rule.
  ["produce", ["dates", "medjool-dates", "deglet-nour-dates", "pitted-dates"]],
  // Peanuts are tagged as legumes, so snacks must stand above pasta and pulses.
  ["snacks", ["salty-snacks", "crisps", "chips-and-fries", "nuts", "peanuts", "dried-fruits", "crackers", "appetizers", "popcorn", "rice-cakes", "puffed-rice-cakes", "puffed-cereal-cakes", "nuts-and-their-products"]],
  ["bakery", ["breads", "viennoiseries", "pastries", "crispbreads", "toasts", "buns", "pretzels"]],
  ["pasta", ["pastas", "rices", "precooked-rices", "pasta-sauces", "pestos", "tomato-sauces", "dried-legumes", "lentils", "chickpeas", "pulses", "cereal-grains", "couscous", "quinoa", "bulgur", "dumplings", "mashed-potatoes", "instant-mashed-potatoes"]],
  ["sauces", ["condiments", "sauces", "culinary-plants", "aromatic-herbs"]],
  ["baking", ["flours", "sugars", "sweeteners", "baking-powders", "baking-powder-or-raising-agent", "baking-mixes", "pastry-helpers", "baking-decorations", "dessert-mixes", "yeasts", "vanilla-sugars", "starches", "gelling-agents", "breadcrumbs", "cooking-helpers"]],
  ["produce", ["fresh-fruits", "fresh-vegetables", "fresh-plant-based-foods", "mushrooms", "fresh-herbs"]],
];

// Brands whose whole range stands in the baby aisle, whatever the category.
const BABY_BRANDS = /\b(hipp|bebivita|alete)\b/i;

// "en:frozen-pizzas" -> "frozen-pizzas"
const bare = (tag) => String(tag).replace(/^[a-z]{2}:/, "");

// Which store area a list of category tags points to, or null if unclear.
export function areaFor(categories) {
  const tags = new Set((categories || []).map(bare));
  for (const [sectionId, names] of RULES) {
    if (names.some((name) => tags.has(name))) return sectionId;
  }
  return null;
}

// One request to the database: products sold in Germany that match `text`,
// with the named fields.
async function askDatabase(text, fields) {
  const params = new URLSearchParams({ q: `${text} countries:"en:germany"`, page_size: "24", fields, langs: "de,en" });
  const response = await fetch(`${SEARCH_URL}?${params}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("Online search failed");
  const { hits = [] } = await response.json();
  return hits;
}

// First brand only, tidied: "xx:dr-oetker" -> "Dr Oetker"
const tidyBrand = (brands) =>
  bare((brands || [])[0] || "")
    .replace(/-/g, " ")
    .replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());

// Real products that match `text`, each with the store area it belongs to.
async function fetchProducts(text) {
  const hits = await askDatabase(text, "code,product_name,brands,categories");

  const seen = new Set();
  const products = [];
  for (const hit of hits) {
    const name = (hit.product_name || "").trim();
    const brand = tidyBrand(hit.brands);
    const area = areaFor(hit.categories);
    const sec = area && BABY_BRANDS.test(`${brand} ${name}`) ? "baby" : area;
    const key = `${name}|${brand}`.toLowerCase();
    if (!name || !sec || seen.has(key)) continue;
    seen.add(key);
    products.push({ id: hit.code, name, brand, sec });
  }
  return products;
}

// Real products matching `query`: [{ id, name, brand, sec }].
export async function searchOnline(query) {
  return (await fetchProducts(query)).slice(0, 10);
}

// Photos of a product as sold in Germany: [{ name, brand, image }], one per
// brand, at most six. Only products whose name contains the word that names
// the thing are shown (in German the last word: "Frische Hefe" -> "hefe"):
// a wrong picture is worse than none.
export async function fetchPhotos(germanName) {
  // "Pfirsiche & Nektarinen" -> "Pfirsiche", "Blätterteig (TK)" -> "Blätterteig"
  const text = germanName.split(/[&(,]/)[0].trim();
  const key = normalize(text).split(" ").filter((word) => word.length >= 4).pop() || normalize(text);
  const hits = await askDatabase(text, "code,product_name,brands,image_front_small_url");

  const brands = new Set();
  const photos = [];
  for (const hit of hits) {
    const name = (hit.product_name || "").trim();
    const brand = tidyBrand(hit.brands);
    if (!name || !hit.image_front_small_url || !normalize(name).includes(key) || brands.has(brand.toLowerCase())) continue;
    brands.add(brand.toLowerCase());
    photos.push({ name: name.length > 44 ? name.slice(0, 42) + "…" : name, brand, image: hit.image_front_small_url });
    if (photos.length === 6) break;
  }
  return photos;
}
