-- 001: add categories.color (used by GET /expenses and the category badges).
-- Safe to run on a database that already has the column: it does nothing then.
-- Existing rows keep their current color; rows without one get 'gray'.
-- Run manually against the target database (e.g. Neon SQL editor) after review.

BEGIN;

ALTER TABLE categories ADD COLUMN IF NOT EXISTS color VARCHAR(20) DEFAULT 'gray';

UPDATE categories SET color = 'gray' WHERE color IS NULL;

COMMIT;
