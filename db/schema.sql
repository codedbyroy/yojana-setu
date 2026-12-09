-- YojanaSetu D1 (SQLite) schema.
--
-- Apply with:
--   wrangler d1 execute yojana-setu-db --local  --file=db/schema.sql
--   wrangler d1 execute yojana-setu-db --remote --file=db/schema.sql
--
-- Column names are snake_case; the Worker maps them to the camelCase
-- interfaces in shared/types.ts.

-- Apply-link invariant: every scheme has either a deep apply_url, or an
-- official scheme_url for office-based schemes marked offline/CSC. If a
-- helpline is published, it is returned separately; never invent one just
-- to satisfy a link requirement. The seed audit enforces this invariant.
CREATE TABLE IF NOT EXISTS schemes (
  id                    TEXT PRIMARY KEY,
  name                  TEXT NOT NULL,
  name_hi               TEXT,
  description           TEXT NOT NULL,
  description_hi        TEXT,
  benefit_hi            TEXT,
  eligibility_hi        TEXT NOT NULL DEFAULT '[]',
  documents_hi          TEXT NOT NULL DEFAULT '[]',
  how_to_apply_hi       TEXT,
  apply_steps_hi        TEXT NOT NULL DEFAULT '[]',
  requires_graduate     INTEGER NOT NULL DEFAULT 0 CHECK (requires_graduate IN (0, 1)),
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

CREATE TABLE IF NOT EXISTS govt_rules (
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

CREATE INDEX IF NOT EXISTS idx_schemes_state_code   ON schemes (state_code);
CREATE INDEX IF NOT EXISTS idx_schemes_target_group ON schemes (target_group);
CREATE INDEX IF NOT EXISTS idx_schemes_updated_at   ON schemes (updated_at);

CREATE INDEX IF NOT EXISTS idx_govt_rules_state_code   ON govt_rules (state_code);
CREATE INDEX IF NOT EXISTS idx_govt_rules_category     ON govt_rules (category);
CREATE INDEX IF NOT EXISTS idx_govt_rules_updated_at   ON govt_rules (updated_at);
