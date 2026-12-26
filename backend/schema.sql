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

-- The online database also still holds an unused table "votes" from the time
-- the app let shoppers share aisle numbers. Nothing reads or writes it.
