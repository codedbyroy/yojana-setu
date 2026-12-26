-- Migration 0004: add Hindi scheme details and a graduate-only eligibility flag.
--
-- Existing D1 records are preserved. Re-run db/seed.sql after this migration to
-- populate the curated Hindi content and Yuvanidhi qualification metadata.

ALTER TABLE schemes ADD COLUMN name_hi TEXT;
ALTER TABLE schemes ADD COLUMN description_hi TEXT;
ALTER TABLE schemes ADD COLUMN benefit_hi TEXT;
ALTER TABLE schemes ADD COLUMN eligibility_hi TEXT NOT NULL DEFAULT '[]';
ALTER TABLE schemes ADD COLUMN documents_hi TEXT NOT NULL DEFAULT '[]';
ALTER TABLE schemes ADD COLUMN how_to_apply_hi TEXT;
ALTER TABLE schemes ADD COLUMN apply_steps_hi TEXT NOT NULL DEFAULT '[]';
ALTER TABLE schemes ADD COLUMN requires_graduate INTEGER NOT NULL DEFAULT 0
  CHECK (requires_graduate IN (0, 1));
