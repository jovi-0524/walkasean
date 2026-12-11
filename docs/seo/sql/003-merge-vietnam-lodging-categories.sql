-- Merge the duplicate "越南住宿" post category (approved by the site owner 2026-12-11).
-- Kept:    01M8XWNFG4CP4A5ZPB1VNNVGQ2  /post-category/越南住宿/                 (top level, 19 posts)
-- Retired: 01M8XWNF74786M7PP7M46ZWMPB  /post-category/越南旅遊/越南住宿-越南旅遊/  (child of 越南旅遊, 8 posts)
-- The retired URL 301s to the kept one (src/lib/redirects.ts → RETIRED_CATEGORIES).
INSERT OR IGNORE INTO content_taxonomies (collection, entry_id, taxonomy_id, status, locale, published_at, created_at)
SELECT collection, entry_id, '01M8XWNFG4CP4A5ZPB1VNNVGQ2', status, locale, published_at, created_at
FROM content_taxonomies WHERE taxonomy_id = '01M8XWNF74786M7PP7M46ZWMPB';
DELETE FROM content_taxonomies WHERE taxonomy_id = '01M8XWNF74786M7PP7M46ZWMPB';
DELETE FROM taxonomies WHERE id = '01M8XWNF74786M7PP7M46ZWMPB';
