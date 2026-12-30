CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_combo INTEGER NOT NULL DEFAULT 0,
  char_id TEXT NOT NULL DEFAULT 'be_gao',
  mode TEXT NOT NULL CHECK (mode IN ('daily', 'alltime')),
  date_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_scores_mode_date_rank
  ON scores (mode, date_key, score DESC, max_combo DESC);

CREATE INDEX IF NOT EXISTS idx_scores_alltime_rank
  ON scores (score DESC, max_combo DESC);
