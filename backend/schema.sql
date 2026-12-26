-- Shared aisles: one row per shopper (device), store and product.
--   store  = OpenStreetMap id of the shop, e.g. "osm:node/123456"
--   item   = "p:<product id>" for a product or "s:<section id>" for a whole area
--   device = random id that is different for every store (not a person, not a phone number)
--   aisle  = what the shopper reported; empty text means "not here any more"
--   at     = time of the report in milliseconds
CREATE TABLE IF NOT EXISTS votes (
  store  TEXT    NOT NULL,
  item   TEXT    NOT NULL,
  device TEXT    NOT NULL,
  aisle  TEXT    NOT NULL,
  at     INTEGER NOT NULL,
  PRIMARY KEY (store, item, device)
);

-- Speeds up the "too many changes" check.
CREATE INDEX IF NOT EXISTS votes_by_device ON votes (device, at);

-- Anonymous usage counts: one total per day, kind and label (see js/count.js).
--   day   = "2026-12-26" (UTC)
--   kind  = what happened, e.g. "open", "product", "miss"
--   label = the detail, e.g. "de", "fresh-yeast", or the words a search missed
--   n     = how often it happened that day
CREATE TABLE IF NOT EXISTS counts (
  day   TEXT    NOT NULL,
  kind  TEXT    NOT NULL,
  label TEXT    NOT NULL,
  n     INTEGER NOT NULL,
  PRIMARY KEY (day, kind, label)
);
