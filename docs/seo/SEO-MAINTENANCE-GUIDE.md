# Maintenance Guide

日常（CMS 後台 `/_emdash/admin`）
- 新文章/店家：填標題、摘要（≥60 字最好）、特色圖；SEO 面板可覆寫 title、描述、分享圖，或勾選 noindex
- 發布後自動進 sitemap（快取最多 1 小時）
- 改網址（slug）前先想清楚：舊網址要加 301（`src/lib/redirects.ts`）

定期
| 頻率 | 工作 |
|---|---|
| 每次部署後 | `npm run seo:check`（P0 會以 exit code 1 結束，可接 CI 擋部署） |
| 每週 | Search Console：涵蓋範圍錯誤、Sitemap 狀態、Breadcrumb 增強功能 |
| 每月 | `npm run seo:check` 全站；檢查重複 title/描述；Search Console 成效（季節性與延遲要一起看） |

規則位置
- Title/描述範本：`src/lib/seo.ts`、`src/pages/[...path].astro`
- JSON-LD：`src/lib/seo.ts`
- Sitemap：`src/lib/sitemap.ts`
- 爬蟲政策：`src/pages/robots.txt.ts`
- 轉址：`src/lib/redirects.ts`
