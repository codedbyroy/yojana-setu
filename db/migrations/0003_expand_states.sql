-- Migration 0003: expand state_code to all 37 jurisdictions.
--
-- SQLite/D1 cannot ALTER a CHECK constraint, so this migration
-- REBUILDS both tables with the 37-value CHECK, copies every row
-- across, and recreates the indexes. The new tables use the exact
-- column order of db/schema.sql (i.e. migration 0002 must already
-- be applied on existing databases). The copy uses explicit column
-- lists because ALTER-added columns sit at the end of existing
-- tables while schema.sql interleaves them; SELECT * would misalign.
--
-- Fresh databases get the 37-value CHECK directly from
-- db/schema.sql and do NOT need this file. Existing databases run:
--   wrangler d1 execute yojana-setu-db --local  --file=db/migrations/0003_expand_states.sql
--   wrangler d1 execute yojana-setu-db --remote --file=db/migrations/0003_expand_states.sql
-- then re-run db/seed.sql to load the new jurisdictions.
--
-- Idempotent-safe: leftover *_new tables are dropped first and the
-- rebuild preserves all rows, so re-running changes nothing.
-- No explicit BEGIN/COMMIT: D1 rejects transaction statements in
-- SQL files; statements run sequentially and a partial failure is
-- recovered by simply re-running this file.

PRAGMA foreign_keys=OFF;

DROP TABLE IF EXISTS schemes_new;
CREATE TABLE schemes_new (
  id                    TEXT PRIMARY KEY,
  name                  TEXT NOT NULL,
  description           TEXT NOT NULL,
  state_code            TEXT NOT NULL CHECK (
                          state_code IN ('national', 'up', 'bihar', 'mp', 'maharashtra',
    'rajasthan', 'andhra-pradesh', 'arunachal-pradesh', 'assam',
    'chhattisgarh', 'goa', 'gujarat', 'haryana',
    'himachal-pradesh', 'jharkhand', 'karnataka', 'kerala',
    'manipur', 'meghalaya', 'mizoram', 'nagaland', 'odisha',
    'punjab', 'sikkim', 'tamil-nadu', 'telangana', 'tripura',
    'uttarakhand', 'west-bengal', 'andaman-and-nicobar-islands',
    'chandigarh', 'dadra-and-nagar-haveli-and-daman-and-diu',
    'delhi', 'jammu-and-kashmir', 'ladakh', 'lakshadweep',
    'puducherry')
                        ),
  target_group          TEXT NOT NULL CHECK (
                          target_group IN ('farmers', 'families', 'students',
                                           'women', 'seniors')
                        ),
  benefit               TEXT NOT NULL,
  -- JSON arrays, e.g. '["Landholding farmer families"]'
  eligibility           TEXT NOT NULL DEFAULT '[]',
  documents             TEXT NOT NULL DEFAULT '[]',
  how_to_apply          TEXT NOT NULL,
  -- Deprecated alias kept for back-compat; scheme_url/apply_url are
  -- the canonical columns (see db/migrations/0002_scheme_links.sql).
  official_url          TEXT,
  scheme_url            TEXT,
  apply_url             TEXT,
  apply_mode            TEXT NOT NULL DEFAULT 'unknown' CHECK (
                          apply_mode IN ('online', 'csc', 'offline', 'unknown')
                        ),
  apply_steps           TEXT NOT NULL DEFAULT '[]',
  helpline              TEXT,
  link_checked_at       TEXT,
  link_status           TEXT NOT NULL DEFAULT 'unchecked' CHECK (
                          link_status IN ('ok', 'redirected', 'stale',
                                          'dead', 'unchecked')
                        ),
  min_age               INTEGER,
  max_age               INTEGER,
  max_annual_income_inr INTEGER,
  requires_farmer       INTEGER NOT NULL DEFAULT 0
                          CHECK (requires_farmer IN (0, 1)),
  gender                TEXT CHECK (
                          gender IS NULL
                          OR gender IN ('male', 'female', 'other')
                        ),
  created_at            TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at            TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO schemes_new (id, name, description, state_code, target_group, benefit, eligibility, documents, how_to_apply, official_url, scheme_url, apply_url, apply_mode, apply_steps, helpline, link_checked_at, link_status, min_age, max_age, max_annual_income_inr, requires_farmer, gender, created_at, updated_at) SELECT id, name, description, state_code, target_group, benefit, eligibility, documents, how_to_apply, official_url, scheme_url, apply_url, apply_mode, apply_steps, helpline, link_checked_at, link_status, min_age, max_age, max_annual_income_inr, requires_farmer, gender, created_at, updated_at FROM schemes;
DROP TABLE schemes;
ALTER TABLE schemes_new RENAME TO schemes;
CREATE INDEX IF NOT EXISTS idx_schemes_state_code   ON schemes (state_code);
CREATE INDEX IF NOT EXISTS idx_schemes_target_group ON schemes (target_group);
CREATE INDEX IF NOT EXISTS idx_schemes_updated_at   ON schemes (updated_at);

DROP TABLE IF EXISTS govt_rules_new;
CREATE TABLE govt_rules_new (
  id             TEXT PRIMARY KEY,
  title          TEXT NOT NULL,
  summary        TEXT NOT NULL,
  details        TEXT NOT NULL,
  state_code     TEXT NOT NULL CHECK (
                   state_code IN ('national', 'up', 'bihar', 'mp', 'maharashtra',
    'rajasthan', 'andhra-pradesh', 'arunachal-pradesh', 'assam',
    'chhattisgarh', 'goa', 'gujarat', 'haryana',
    'himachal-pradesh', 'jharkhand', 'karnataka', 'kerala',
    'manipur', 'meghalaya', 'mizoram', 'nagaland', 'odisha',
    'punjab', 'sikkim', 'tamil-nadu', 'telangana', 'tripura',
    'uttarakhand', 'west-bengal', 'andaman-and-nicobar-islands',
    'chandigarh', 'dadra-and-nagar-haveli-and-daman-and-diu',
    'delhi', 'jammu-and-kashmir', 'ladakh', 'lakshadweep',
    'puducherry')
                 ),
  category       TEXT NOT NULL,
  effective_date TEXT,
  source_url     TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO govt_rules_new (id, title, summary, details, state_code, category, effective_date, source_url, created_at, updated_at) SELECT id, title, summary, details, state_code, category, effective_date, source_url, created_at, updated_at FROM govt_rules;
DROP TABLE govt_rules;
ALTER TABLE govt_rules_new RENAME TO govt_rules;
CREATE INDEX IF NOT EXISTS idx_govt_rules_state_code   ON govt_rules (state_code);
CREATE INDEX IF NOT EXISTS idx_govt_rules_category     ON govt_rules (category);
CREATE INDEX IF NOT EXISTS idx_govt_rules_updated_at   ON govt_rules (updated_at);

PRAGMA foreign_keys=ON;
