// Product search: works with English or German words, ignores umlauts and
// spelling variants (käse / kaese / kase) and forgives small typos.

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
  const aka = (product.aka || "").split(",").map(normalize).filter(Boolean);
  const phrases = [...names, ...aka];
  return {
    product,
    nameCount: names.length,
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

export function createSearch(products) {
  const index = products.map(indexProduct);

  // All matching products with a score, best first.
  function rank(rawQuery) {
    const query = normalize(rawQuery);
    if (!query) return [];

    const hits = [];
    for (const entry of index) {
      let best = 0;
      entry.phrases.forEach((phrase, i) => {
        best = Math.max(best, scorePhrase(phrase, query, i < entry.nameCount));
      });
      // Several words typed ("frozen spinach"): every word must appear.
      if (!best && query.includes(" ")) {
        const all = entry.phrases.join(" ");
        if (query.split(" ").every((word) => all.includes(word))) best = 50;
      }
      if (best) hits.push({ product: entry.product, score: best });
    }

    // Nothing found: allow one typo (two in longer words).
    if (!hits.length && query.length >= 4) {
      const max = query.length >= 7 ? 2 : 1;
      for (const entry of index) {
        if (entry.words.some((word) => editDistance(word, query, max) <= max)) {
          hits.push({ product: entry.product, score: 20 });
        }
      }
    }

    return hits.sort((a, b) => b.score - a.score || a.product.en.localeCompare(b.product.en));
  }

  return {
    // Products for the result list.
    search: (query, limit = 30) => rank(query).slice(0, limit).map((hit) => hit.product),
    // The single product a typed word most likely means, or null if unsure.
    bestMatch: (query) => {
      const [top] = rank(query);
      return top && top.score >= 55 ? top.product : null;
    },
  };
}
