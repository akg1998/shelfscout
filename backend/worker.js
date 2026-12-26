// Online service for ShelfScout: shared aisles and anonymous usage counts.
// Runs on Cloudflare Workers (free plan) and keeps its data in a D1 database.
//
//   GET  /aisles?store=osm:node/123        -> the aisles shoppers reported for that store
//   POST /aisles  { store, item, aisle, device }  -> save or change one shopper's report
//   POST /count   { kind, label }          -> add 1 to today's total for that kind and label
//
// One shopper (device) has one vote per product and store. No names, no
// accounts, no IP addresses are stored. A count carries no id at all.

// Web addresses that may use this service.
const ALLOWED_ORIGINS = ["https://akg1998.github.io", "http://localhost:5173"];

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MAX_AGE = 365 * DAY;      // older reports are ignored
const MOVED_AFTER = 30 * DAY;   // a report this much newer than the majority wins: the shelf moved
const WRITES_PER_HOUR = 120;    // per shopper and store, against flooding

// What valid input looks like. Anything else is refused.
const VALID = {
  store: /^osm:(node|way|relation)\/\d{1,12}$/,   // an OpenStreetMap shop
  item: /^[ps]:[a-z0-9-]{1,60}$/,                 // p:<product id> or s:<section id>
  aisle: /^[\p{L}\p{N} .\/-]{0,12}$/u,            // "4", "12b", "" = not here any more
  device: /^[a-f0-9]{16}$/,                       // random id, different for every store
};

// The counts the app may send (see js/count.js) and what their label looks like.
const COUNTS = {
  open: /^(de|en)$/,                        // app opened, by language
  page: /^(de|en)\/[a-z0-9-]{1,60}$/,       // a page made for Google was opened
  product: /^[a-z0-9-]{1,60}$/,             // product looked at in the app
  search: /^(found|missed)$/,               // a search gave results or none
  miss: /^[\p{L}\p{N} &'.,\/-]{2,40}$/u,    // the words a search could not find
  store: /^[\p{L}\p{N} .-]{1,20}$/u,        // chain of a store that was added
  aisle: /^(saved|confirmed)$/,             // an aisle was saved or confirmed
  share: /^(app|product|store)$/,           // a Share button was tapped
  install: /^done$/,                        // the app was installed
};
const NEW_LABELS_PER_DAY = 3000;            // against filling the database with junk

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request.headers.get("Origin"));
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    const url = new URL(request.url);
    try {
      if (url.pathname === "/aisles" && request.method === "GET") {
        return json(await readAisles(env.DB, url.searchParams.get("store")), 200, cors);
      }
      if (url.pathname === "/aisles" && request.method === "POST") {
        return json(await saveAisle(env.DB, await readBody(request)), 200, cors);
      }
      if (url.pathname === "/count" && request.method === "POST") {
        return json(await addCount(env.DB, request.headers.get("Origin"), await readBody(request)), 200, cors);
      }
      return json({ error: "Not found" }, 404, cors);
    } catch (error) {
      // Errors we raise ourselves carry a status; anything else is a bug.
      if (!error.status) console.error(error);
      return json({ error: error.status ? error.message : "Server error" }, error.status || 500, cors);
    }
  },
};

// ---- Reading ----------------------------------------------------------------

// Returns { items: { "p:eggs": { aisle: "4", votes: 3, at: 1766750000000 }, ... } }
async function readAisles(db, store) {
  if (!VALID.store.test(store || "")) throw fail(400, "Unknown store");

  const { results } = await db
    .prepare("SELECT item, aisle, COUNT(*) AS votes, MAX(at) AS at FROM votes WHERE store = ?1 AND at > ?2 GROUP BY item, aisle")
    .bind(store, Date.now() - MAX_AGE)
    .all();

  // Collect the competing answers per item, then pick one.
  const byItem = new Map();
  for (const row of results) {
    if (!byItem.has(row.item)) byItem.set(row.item, []);
    byItem.get(row.item).push(row);
  }

  const items = {};
  for (const [item, answers] of byItem) {
    const winner = pickAnswer(answers);
    if (winner.aisle) items[item] = { aisle: winner.aisle, votes: winner.votes, at: winner.at };
  }
  return { items };
}

// The answer most shoppers agree on wins, unless a clearly newer report says
// something else: then the shelf has probably been moved and the new one wins.
// An empty aisle means "not here any more".
function pickAnswer(answers) {
  const mostVotes = answers.reduce((a, b) => (b.votes > a.votes || (b.votes === a.votes && b.at > a.at) ? b : a));
  const newest = answers.reduce((a, b) => (b.at > a.at ? b : a));
  return newest.at - mostVotes.at > MOVED_AFTER ? newest : mostVotes;
}

// ---- Writing ----------------------------------------------------------------

async function saveAisle(db, { store, item, aisle, device }) {
  if (!VALID.store.test(store || "")) throw fail(400, "Unknown store");
  if (!VALID.item.test(item || "")) throw fail(400, "Unknown product");
  if (!VALID.device.test(device || "")) throw fail(400, "Missing device id");

  // aisle null = the shopper takes their report back.
  if (aisle === null) {
    await db.prepare("DELETE FROM votes WHERE store = ?1 AND item = ?2 AND device = ?3").bind(store, item, device).run();
    return { ok: true };
  }
  if (typeof aisle !== "string" || !VALID.aisle.test(aisle.trim())) throw fail(400, "Aisle not valid");

  const now = Date.now();
  const recent = await db
    .prepare("SELECT COUNT(*) AS n FROM votes WHERE device = ?1 AND at > ?2")
    .bind(device, now - HOUR)
    .first();
  if (recent.n >= WRITES_PER_HOUR) throw fail(429, "Too many changes, try again later");

  await db
    .prepare(
      "INSERT INTO votes (store, item, device, aisle, at) VALUES (?1, ?2, ?3, ?4, ?5) " +
      "ON CONFLICT (store, item, device) DO UPDATE SET aisle = excluded.aisle, at = excluded.at"
    )
    .bind(store, item, device, aisle.trim(), now)
    .run();
  return { ok: true };
}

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

// ---- Helpers ----------------------------------------------------------------

async function readBody(request) {
  const text = await request.text();
  if (text.length > 500) throw fail(413, "Request too large");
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
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}
