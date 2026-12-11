# Rollback Plan

| 變更 | 回復方式 | 時間 |
|---|---|---|
| 程式（seo-v1 全部） | `git revert -m 1 <merge sha>`（或 `git revert <sha>..`）推到 main，自動重新部署；或在 Cloudflare 後台 Worker → Deployments 回到上一版 | 2–3 分鐘 |
| 001 日期還原 | 執行 `sql/001-rollback.sql` | 即時 |
| 002 SEO title | `sql/002-…sql` 檔尾的 rollback 語句，或在 EmDash 後台清空該文章 SEO 標題 | 即時 |
| robots.txt 政策 | 改 `ALLOW_AI_TRAINING` 後部署 | 2–3 分鐘 |

修改前基準：`SEO-TEST-REPORT.md` 第 1 節、`SEO-URL-INVENTORY.csv`（修改前 title 與 H1 數）。
觸發回復的條件：正式站任何頁面 5xx、sitemap 失效、出現誤設 noindex、canonical 錯誤（`npm run seo:check` 出現 P0/P1）。
