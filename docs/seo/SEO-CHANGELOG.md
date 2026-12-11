# Changelog

## seo-v1（分支，尚未上線）— 2026-12-11
新增
- `src/lib/seo.ts`：Metadata 與 JSON-LD 引擎
- `src/lib/sitemap.ts`、`src/pages/[type]-sitemap.xml.ts`：分類型 sitemap（Rank Math 檔名）、lastmod、圖片
- `src/pages/llms.txt.ts`
- `scripts/seo-check.mjs`、`npm run seo:check`
- `docs/seo/*`、`docs/seo/sql/*`

修改
- `src/layouts/Site.astro`：移除重複的 description/canonical/robots/icon；index 頁加 robots 指令；JSON-LD 插槽；預設描述
- `src/pages/index.astro`：首頁 title、Organization/WebPage schema、頁首圖 preload
- `src/pages/[...path].astro`：各頁型 title/description 範本、麵包屑與 JSON-LD、頁首圖 preload
- `src/components/wa/Prose.astro`：移除匯入 HTML 的 H1、補 alt
- `src/lib/site.ts`：純文字摘要忽略 H1
- `src/pages/robots.txt.ts`：三組爬蟲政策（行為不變）
- `src/pages/sitemap.xml.ts`、`sitemap_index.xml.ts`：改用 sitemap 產生器
- `src/lib/redirects.ts`：移除會蓋掉新 sitemap 的 4 條轉址

資料庫（待執行）
- `sql/001-restore-wordpress-modified-dates.sql`（140 筆日期）
- `sql/002-distinct-title-visa-form.sql`（1 筆 SEO title）

網址變更：**無**。刪除頁面：**無**。
