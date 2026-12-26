// Online service for ShelfScout: anonymous usage counts and photo search.
// Runs on Cloudflare Workers (free plan), keeps its data in a D1 database and
// uses Cloudflare's own AI (Workers AI) to read photos.
//
//   POST /count     { kind, label }   -> add 1 to today's total for that kind and label
//   POST /identify  { image }         -> what product a photo shows: { de, en, brand }
//   POST /where     { q, country }    -> what product some words mean and its section: { de, en, section, sold }
//
// A count carries no id at all. No names, no accounts, no IP addresses and
// no photos are stored.

// Web addresses that may use this service.
const ALLOWED_ORIGINS = ["https://akg1998.github.io", "http://localhost:5173"];

// The counts the app may send (see js/count.js) and what their label looks like.
const COUNTS = {
  open: /^(de|en)$/,                        // app opened, by language
  country: /^(de|at|ch)$/,                  // app opened, by the country it is set to
  page: /^(de|en)\/[a-z0-9-]{1,60}$/,       // a page made for Google was opened
  product: /^[a-z0-9-]{1,60}$/,             // product looked at in the app
  search: /^(found|missed)$/,               // a search gave results or none
  miss: /^[\p{L}\p{N} &'.,\/-]{2,40}$/u,    // the words a search could not find
  store: /^[\p{L}\p{N} .-]{1,20}$/u,        // chain of a store that was added
  share: /^(app|product)$/,                 // a Share button was tapped
  install: /^done$/,                        // the app was installed
  use: /^(photos|staff|check|photo|barcode)$/, // a help feature was used
};
const NEW_LABELS_PER_DAY = 3000;            // against filling the database with junk

// Photo search. One photo costs about 16 of the AI's 10,000 free units a day,
// so the daily share below stays well inside the free allowance.
const PHOTO_MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct";
const PHOTOS_PER_DAY = 300;
const PHOTO_PROMPT = `This is a photo of one product from a supermarket in Germany, Austria or Switzerland. What kind of product is it?
Answer with JSON only: {"de": "<the German word for this kind of product, 1-3 words, as on a shelf label>", "en": "<the English word for it, 1-3 words>", "brand": "<brand name or empty>"}
Name the kind of product, not the brand: for a jar of Nutella answer "Nuss-Nougat-Creme" and "chocolate spread".
If you cannot tell what it is, answer {"de": "", "en": "", "brand": ""}.`;

// Search helper. One question costs about 17 of the AI's free units; answers
// are kept, so only new questions count.
const HELPER_MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct";
const QUESTIONS_PER_DAY = 250;
// The store sections the app knows (the ids of SECTIONS in js/data.js) and what is in each.
const SECTION_HINTS = {
  entrance: "bottle return machine, trolleys, flowers, newspapers",
  produce: "fresh fruit, vegetables, fresh herbs",
  bakery: "bread, rolls, packaged cake",
  breakfast: "cereal, muesli, jam, honey, sweet spreads",
  coffee: "coffee, tea, cocoa",
  baking: "flour, sugar, baking ingredients, ground nuts, dried fruit for baking",
  pasta: "pasta, rice, grains, lentils, dried beans",
  canned: "cans, jars, pickles, ready meals, soups",
  sauces: "oil, vinegar, sauces, spices, salt",
  world: "Asian, Indian, Mexican, Turkish and other world foods",
  special: "organic, vegan, gluten-free and lactose-free products",
  nonfood: "weekly special offers and non-food bargains",
  dairy: "milk, cheese, yoghurt, butter, cream, eggs",
  meat: "meat, sausage, fish",
  deli: "chilled ready food, fresh pasta, dips, tofu, meat alternatives",
  frozen: "frozen food, ice cream",
  sweets: "chocolate, sweets, biscuits",
  snacks: "crisps, nuts, crackers",
  drinks: "water, juice, soft drinks",
  alcohol: "beer, wine, spirits",
  household: "cleaning products, paper goods, foil, bin bags, kitchen things, candles",
  care: "body care, cosmetics, hygiene, plasters",
  baby: "baby food, nappies",
  pet: "pet food, cat litter",
  checkout: "chewing gum, batteries, tobacco, gift cards at the tills",
};
const SECTION_IDS = Object.keys(SECTION_HINTS);
// The countries the app covers, and how the helper is told about each.
const HELPER_COUNTRIES = {
  de: "supermarkets in Germany such as Edeka, Rewe, Lidl and Aldi",
  at: "supermarkets in Austria such as Billa, Spar, Hofer and Lidl. Use the Austrian words (Topfen, Schlagobers, Erdäpfel, Faschiertes)",
  ch: "supermarkets in German-speaking Switzerland such as Migros, Coop, Denner and Aldi. Use the Swiss words (Rahm, Poulet, Rüebli, Glace)",
};
const HELPER_PROMPT = `You help shoppers in {country}.
A shopper typed these words into a product search: "{words}"
Say which product they mean and in which section of such a supermarket it stands.
The sections (id: what is there):
${SECTION_IDS.map((id) => `${id}: ${SECTION_HINTS[id]}`).join("\n")}
Answer with JSON only:
{"de": "<the real German word for it as printed on packs or shelf labels, 1-3 words>", "en": "<plain English name, 1-4 words>", "section": "<one id from the list>", "sold": true, "sure": true}
Rules:
- "de" must be a German word that is really used there for this product. Never make up a German word. If you only know the English or foreign name, repeat that name.
- Set "sure": false when you are guessing what the product is, or when the words could mean several things.
- If supermarkets there normally do not sell it (for example medicine, tools, hardware), answer with "sold": false and "section": "".
- If the words are not a product at all, answer {"de": "", "en": "", "section": "", "sold": false, "sure": false}.`;

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request.headers.get("Origin"));
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    const url = new URL(request.url);
    try {
      if (url.pathname === "/count" && request.method === "POST") {
        return json(await addCount(env.DB, request.headers.get("Origin"), await readBody(request)), 200, cors);
      }
      if (url.pathname === "/identify" && request.method === "POST") {
        return json(await identify(env, request.headers.get("Origin"), await readBody(request, 420000)), 200, cors);
      }
      if (url.pathname === "/where" && request.method === "POST") {
        return json(await where(env, request.headers.get("Origin"), await readBody(request)), 200, cors);
      }
      return json({ error: "Not found" }, 404, cors);
    } catch (error) {
      // Errors we raise ourselves carry a status; anything else is a bug.
      if (!error.status) console.error(error);
      return json({ error: error.status ? error.message : "Server error" }, error.status || 500, cors);
    }
  },
};

// ---- Counting ---------------------------------------------------------------

// Adds 1 to today's total. Only the day, the kind and the label are stored:
// no time, no id, nothing about who sent it.
async function addCount(db, origin, { kind, label }) {
  if (!ALLOWED_ORIGINS.includes(origin)) throw fail(403, "Not allowed");
  if (!COUNTS[kind] || typeof label !== "string" || !COUNTS[kind].test(label)) throw fail(400, "Unknown count");

  // A label that is new today is only added while the day has room for it.
  const day = new Date().toISOString().slice(0, 10);
  await db
    .prepare(
      "INSERT INTO counts (day, kind, label, n) SELECT ?1, ?2, ?3, 1 " +
      "WHERE (SELECT COUNT(*) FROM counts WHERE day = ?1) < ?4 " +
      "OR EXISTS (SELECT 1 FROM counts WHERE day = ?1 AND kind = ?2 AND label = ?3) " +
      "ON CONFLICT (day, kind, label) DO UPDATE SET n = n + 1"
    )
    .bind(day, kind, label, NEW_LABELS_PER_DAY)
    .run();
  return { ok: true };
}

// ---- Photos -----------------------------------------------------------------

// Names the product in a photo. The photo is passed to the AI model and
// then forgotten: this service stores nothing but the day's photo count.
async function identify(env, origin, { image }) {
  if (!ALLOWED_ORIGINS.includes(origin)) throw fail(403, "Not allowed");
  if (typeof image !== "string" || !/^[A-Za-z0-9+/=]{1000,400000}$/.test(image)) throw fail(400, "Photo not readable");

  // Count the photo first, so a flood cannot use more than the day's share.
  const day = new Date().toISOString().slice(0, 10);
  const used = await env.DB.prepare("SELECT n FROM counts WHERE day = ?1 AND kind = 'ai' AND label = 'photo'").bind(day).first();
  if (used && used.n >= PHOTOS_PER_DAY) throw fail(429, "Used up for today");
  await env.DB
    .prepare("INSERT INTO counts (day, kind, label, n) VALUES (?1, 'ai', 'photo', 1) ON CONFLICT (day, kind, label) DO UPDATE SET n = n + 1")
    .bind(day)
    .run();

  let answer;
  try {
    const result = await env.AI.run(PHOTO_MODEL, {
      messages: [{
        role: "user",
        content: [{ type: "text", text: PHOTO_PROMPT }, { type: "image_url", image_url: { url: "data:image/jpeg;base64," + image } }],
      }],
      max_tokens: 80,
    });
    answer = result.response;
  } catch (error) {
    console.error(error);
    throw fail(503, "Photo service not available"); // also when the AI's free daily allowance is used up
  }

  const seen = readJson(answer);
  return { de: tidy(seen?.de), en: tidy(seen?.en), brand: tidy(seen?.brand) };
}

// ---- Search helper ----------------------------------------------------------

// Works out what product a shopper means by words the app has no entry for
// ("coconut powder", "besan") and which store section it is in. Answers are
// kept, so the same words cost nothing the next time. Only the words and
// the answer are stored, never who asked.
async function where(env, origin, { q, country }) {
  if (!ALLOWED_ORIGINS.includes(origin)) throw fail(403, "Not allowed");
  const words = typeof q === "string" ? q.trim().toLowerCase().replace(/\s+/g, " ") : "";
  if (!/^[\p{L}\p{N} &'.,\/-]{3,40}$/u.test(words)) throw fail(400, "Search not readable");
  const land = HELPER_COUNTRIES[country] ? country : "de";
  // Answers are kept per country: the same words can mean another label there.
  const key = land === "de" ? words : `${land}:${words}`;

  const kept = await env.DB.prepare("SELECT de, en, section, sold FROM answers WHERE q = ?1").bind(key).first();
  if (kept) return { de: kept.de, en: kept.en, section: kept.section, sold: Boolean(kept.sold) };

  // A new question: count it first, so a flood cannot use more than the day's share.
  const day = new Date().toISOString().slice(0, 10);
  const used = await env.DB.prepare("SELECT n FROM counts WHERE day = ?1 AND kind = 'ai' AND label = 'where'").bind(day).first();
  if (used && used.n >= QUESTIONS_PER_DAY) throw fail(429, "Used up for today");
  await env.DB
    .prepare("INSERT INTO counts (day, kind, label, n) VALUES (?1, 'ai', 'where', 1) ON CONFLICT (day, kind, label) DO UPDATE SET n = n + 1")
    .bind(day)
    .run();

  let answer;
  try {
    const result = await env.AI.run(HELPER_MODEL, {
      messages: [{ role: "user", content: HELPER_PROMPT.replace("{country}", HELPER_COUNTRIES[land]).replace("{words}", words) }],
      max_tokens: 90,
      temperature: 0,
    });
    answer = result.response;
  } catch (error) {
    console.error(error);
    throw fail(503, "Helper not available");
  }

  const seen = readJson(answer);
  // A guess is not passed on as an answer: the app then shows its closest results only.
  const section = seen?.sure !== false && SECTION_IDS.includes(seen?.section) ? seen.section : "";
  const found = { de: tidy(seen?.de), en: tidy(seen?.en), section, sold: seen?.sold !== false && Boolean(section) };
  await env.DB
    .prepare("INSERT OR REPLACE INTO answers (q, de, en, section, sold, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
    .bind(key, found.de, found.en, found.section, found.sold ? 1 : 0, Date.now())
    .run();
  return found;
}


// ---- Helpers ----------------------------------------------------------------

// The models answer with JSON, as text or already read.
function readJson(answer) {
  if (typeof answer !== "string") return answer || {};
  try {
    return JSON.parse(answer.match(/\{[\s\S]*\}/)?.[0] || "{}");
  } catch {
    return {};
  }
}

// A short, harmless piece of text from a model's answer.
const tidy = (value) => (typeof value === "string" ? value.replace(/[<>]/g, "").trim().slice(0, 40) : "");

async function readBody(request, limit = 500) {
  const text = await request.text();
  if (text.length > limit) throw fail(413, "Request too large");
  try {
    const body = JSON.parse(text);
    if (body && typeof body === "object") return body;
  } catch {
    // handled below
  }
  throw fail(400, "Request not readable");
}

function fail(status, message) {
  return Object.assign(new Error(message), { status });
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

// Browsers only accept the answer when the app's own address is named here.
function corsHeaders(origin) {
  if (!ALLOWED_ORIGINS.includes(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}
