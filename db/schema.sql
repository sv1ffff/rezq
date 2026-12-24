-- رِزق — D1 schema
CREATE TABLE IF NOT EXISTS skills (
  slug      TEXT PRIMARY KEY,
  name_ar   TEXT NOT NULL,
  name_en   TEXT NOT NULL,
  weight    INTEGER NOT NULL DEFAULT 5,
  kind      TEXT NOT NULL DEFAULT 'tech'
);

CREATE TABLE IF NOT EXISTS jobs (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  slug           TEXT NOT NULL UNIQUE,
  title          TEXT NOT NULL,
  client         TEXT,
  client_kind    TEXT,
  category       TEXT NOT NULL,
  summary        TEXT NOT NULL,
  body           TEXT NOT NULL,
  budget_min     INTEGER,
  budget_max     INTEGER,
  currency       TEXT NOT NULL DEFAULT 'EGP',
  duration_days  INTEGER,
  posted_at      TEXT NOT NULL,
  location       TEXT,
  source         TEXT NOT NULL DEFAULT 'manual',
  source_label   TEXT,
  source_url     TEXT,
  tech_json      TEXT NOT NULL DEFAULT '[]',
  required_json  TEXT NOT NULL DEFAULT '[]',
  status         TEXT NOT NULL DEFAULT 'open',
  created_at     TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_jobs_posted ON jobs(posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_source ON jobs(source);

CREATE TABLE IF NOT EXISTS proposals (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id     INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  variant    TEXT NOT NULL,
  body       TEXT NOT NULL,
  edited     INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_proposals_job ON proposals(job_id);

CREATE TABLE IF NOT EXISTS applications (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id      INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  proposal_id INTEGER,
  applied_at  TEXT NOT NULL,
  channel     TEXT,
  note        TEXT
);

CREATE INDEX IF NOT EXISTS idx_applications_job ON applications(job_id);

CREATE TABLE IF NOT EXISTS sync_runs (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  source    TEXT NOT NULL,
  ran_at    TEXT NOT NULL,
  fetched   INTEGER NOT NULL DEFAULT 0,
  inserted  INTEGER NOT NULL DEFAULT 0,
  note      TEXT
);
