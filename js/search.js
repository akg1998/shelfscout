// Product search: works with English or German words, ignores umlauts and
// spelling variants (käse / kaese / kase) and forgives small typos. When
// nothing fits the whole search, it falls back to the single words
// ("chocolate cake" -> cake) and marks those results as loose.

// Bring a word into one comparable form.
export function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // ä -> a, é -> e
    .replace(/ß/g, "ss")
    .replace(/ae/g, "a")
    .replace(/oe/g, "o")
    .replace(/ue/g, "u")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Words that say nothing about the product: "dates in Edeka" means "dates",
// and a spoken "where can I find the sour cream" means "sour cream".
const FILLER = new Set([
  "in", "at", "bei", "im", "near", "me", "where", "wo", "find", "finde", "ich", "buy", "kaufen",
  "the", "can", "i", "some", "need", "want", "looking", "please", "is", "are",
  "der", "die", "das", "den", "gibt", "es", "suche", "brauche", "bitte", "kann",
  "german", "germany", "deutsch", "deutsche", "deutschland",
  "edeka", "rewe", "lidl", "aldi", "sud", "nord", "penny", "netto", "kaufland", "norma", "tegut", "globus",
]);

// The query without filler words. If nothing else is left, the query stays as typed.
function productWords(query) {
  const kept = query.split(" ").filter((word) => !FILLER.has(word));
  return kept.length ? kept.join(" ") : query;
}

// Number of single-letter edits between two words, capped at `max` + 1.
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = row;
  }
  return prev[b.length];
}

// Pre-compute the searchable text of a product once.
function indexProduct(product) {
  const names = [normalize(product.en), normalize(product.de)].filter(Boolean);
  const others = (product.aka || "").split(",").map((word) => word.trim()).filter((word) => normalize(word));
  const phrases = [...names, ...others.map(normalize)];
  return {
    product,
    nameCount: names.length,
    others, // the other words as written, to show which one matched
    phrases,
    words: [...new Set(phrases.join(" ").split(" "))],
  };
}

// How well one phrase matches the query. Higher is better, 0 is no match.
function scorePhrase(phrase, query, isName) {
  const bonus = isName ? 10 : 0;
  if (phrase === query) return 100 + bonus;
  if (phrase.startsWith(query)) return 80 + bonus;
  if (phrase.split(" ").some((word) => word.startsWith(query))) return 70 + bonus;
  // German glues words together: "pizza" should find "tiefkühlpizza".
  if (query.length >= 3 && phrase.includes(query)) return 55 + bonus;
  return 0;
}

// Words too common to search for on their own.
const SMALL = new Set(["and", "und", "the", "for", "fur", "with", "mit", "von", "aus", "der", "die", "das"]);

// How well a product matches one single word. 0 is no match.
function scoreWord(entry, word) {
  let best = 0;
  entry.phrases.forEach((phrase, i) => {
    best = Math.max(best, scorePhrase(phrase, word, i < entry.nameCount));
  });
  // German glues words together and the last part names the thing:
  // "schokokuchen" ends with "kuchen".
  if (!best && word.length >= 6 && entry.words.some((known) => known.length >= 4 && word.endsWith(known))) best = 50;
  return best;
}

export function createSearch(products) {
  const index = products.map(indexProduct);

  // All matching products with a score, best first.
  function rank(rawQuery) {
    const query = productWords(normalize(rawQuery));
    if (!query) return [];

    const hits = [];
    for (const entry of index) {
      let best = 0;
      let bestAt = -1;
      entry.phrases.forEach((phrase, i) => {
        const score = scorePhrase(phrase, query, i < entry.nameCount);
        if (score > best) [best, bestAt] = [score, i];
      });
      // Several words typed ("frozen spinach"): every word must appear.
      if (!best && query.includes(" ")) {
        const all = entry.phrases.join(" ");
        if (query.split(" ").every((word) => all.includes(word))) best = 50;
      }
      // via = the other word that matched ("nutella" for Chocolate spread),
      // so the result can show why it is there. Empty when the name itself
      // already contains what was typed.
      const inName = entry.phrases.slice(0, entry.nameCount).some((name) => name.includes(query));
      const via = !inName && bestAt >= entry.nameCount ? entry.others[bestAt - entry.nameCount] : "";
      if (best) hits.push({ product: entry.product, score: best, via });
    }

    // Nothing fits the whole search: try its words one by one. A product
    // that fits more words comes first, and so does one that fits the last
    // word, which usually names the thing ("chocolate cake" is a cake).
    // These results are marked "loose" and score below every real match.
    if (!hits.length) {
      const words = query.split(" ").filter((word) => word.length >= 3 && !SMALL.has(word));
      const last = words[words.length - 1];
      for (const entry of index) {
        const scores = words.map((word) => scoreWord(entry, word));
        const fitting = scores.filter(Boolean).length;
        if (!fitting) continue;
        const fitsLast = scores[scores.length - 1] > 0 && words[words.length - 1] === last;
        hits.push({
          product: entry.product,
          score: 30 + Math.min(fitting, 3) * 5 + (fitsLast ? 4 : 0) + Math.max(...scores) / 100,
          loose: true,
        });
      }
    }

    // Nothing found: allow one typo (two in long words). The first letter
    // must fit, otherwise the guesses get wild ("Kirschen" is not "kitchen").
    if (!hits.length && query.length >= 4) {
      const max = query.length >= 9 ? 2 : 1;
      for (const entry of index) {
        if (entry.words.some((word) => word[0] === query[0] && editDistance(word, query, max) <= max)) {
          hits.push({ product: entry.product, score: 20, loose: true }); // a guess, shown as one
        }
      }
    }

    hits.sort((a, b) => b.score - a.score || a.product.en.localeCompare(b.product.en));
    return hits[0]?.loose ? hits.slice(0, 12) : hits; // loose results: only the closest
  }

  return {
    // Products for the result list. A product can carry "via" (the other
    // word that matched) or "loose" (it fits only part of the search).
    search: (query, limit = 30) =>
      rank(query).slice(0, limit).map((hit) => {
        if (hit.via) return { ...hit.product, via: hit.via };
        if (hit.loose) return { ...hit.product, loose: true };
        return hit.product;
      }),
    // The single product a typed word most likely means, or null if unsure.
    bestMatch: (query) => {
      const [top] = rank(query);
      return top && top.score >= 55 ? top.product : null;
    },
  };
}
