-- Migration 0002: scheme deep links (info page vs apply page).
--
-- Additive only — one ALTER per statement. Apply to an existing
-- database with:
--   wrangler d1 execute yojana-setu-db --local  --file=db/migrations/0002_scheme_links.sql
--   wrangler d1 execute yojana-setu-db --remote --file=db/migrations/0002_scheme_links.sql
--
-- Fresh databases get the same columns from db/schema.sql directly.
-- After migrating, re-running db/seed.sql backfills scheme_url from
-- official_url and sets the flagship deep apply URLs.

ALTER TABLE schemes ADD COLUMN scheme_url TEXT;
ALTER TABLE schemes ADD COLUMN apply_url TEXT;
ALTER TABLE schemes ADD COLUMN apply_mode TEXT NOT NULL DEFAULT 'unknown';
ALTER TABLE schemes ADD COLUMN apply_steps TEXT NOT NULL DEFAULT '[]';
ALTER TABLE schemes ADD COLUMN helpline TEXT;
ALTER TABLE schemes ADD COLUMN link_checked_at TEXT;
ALTER TABLE schemes ADD COLUMN link_status TEXT NOT NULL DEFAULT 'unchecked';

-- Backfill: the canonical info page starts as the existing official URL.
UPDATE schemes SET scheme_url = official_url WHERE scheme_url IS NULL;
