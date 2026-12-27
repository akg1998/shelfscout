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

-- Answers of the search helper: what product some typed words mean and which
-- store section it is in (see "where" in worker.js). Kept so the same words
-- are answered at once the next time, and to see what the built-in list lacks.
--   q       = the words as typed, in lower case; for Austria and Switzerland with "at:" or "ch:" in front, and "~" first for spoken words
--   section = id of a section in js/data.js, or empty
--   sold    = 1 when supermarkets sell it
--   at      = when the answer was made, in milliseconds
CREATE TABLE IF NOT EXISTS answers (
  q       TEXT    PRIMARY KEY,
  de      TEXT    NOT NULL,
  en      TEXT    NOT NULL,
  section TEXT    NOT NULL,
  sold    INTEGER NOT NULL,
  at      INTEGER NOT NULL
);
