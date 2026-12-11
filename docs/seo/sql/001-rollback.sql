-- Rollback for 001-restore-wordpress-modified-dates.sql
-- Before the change every row carried the import timestamp (2026-12-03T12:04–12:11 UTC,
-- one value per row, ~1.5 s apart). Those exact values have no meaning beyond "imported";
-- rolling back to a single import time restores the previous behaviour.
UPDATE ec_posts   SET updated_at = '2026-12-03T12:05:00.000Z' WHERE updated_at < '2026-12-03';
UPDATE ec_pages   SET updated_at = '2026-12-03T12:09:00.000Z' WHERE updated_at < '2026-12-03';
UPDATE ec_listing SET updated_at = '2026-12-03T12:11:00.000Z' WHERE updated_at < '2026-12-03';
