# SEO Architecture

## 技術架構（掃描結果）
| 項目 | 現況 |
|---|---|
| 框架 | Astro 6 + EmDash CMS 1.7（`@astrojs/cloudflare`），`output: "server"` 全站 SSR |
| 執行環境 | Cloudflare Worker `walkasean`（Workers Paid），網域 walkasean.com（Custom Domain）＋ www 路由 |
| 資料 | D1 `walkasean-db`（內容、分類、SEO 欄位 `_emdash_seo`），R2 `my-emdash-media`（圖片） |
| 路由 | `src/pages/[...path].astro` 一支處理所有舊 WordPress 網址；`index.astro` 首頁；XML/文字路由見下 |
| 部署 | GitHub `jovi-0524/walkasean` main → Workers Builds 自動部署 |
| 驗證 | Google Search Console meta 驗證、GA4 `G-P0DFYKB0HT`（只在正式網域載入） |
| 預覽網域 | `*.workers.dev`：robots.txt 全擋、不載入 GA |

## SEO 模組
| 檔案 | 責任 |
|---|---|
| `src/lib/seo.ts` | Metadata 規則（首頁 title、預設描述、描述生成 `entryDescription`）與 JSON-LD 產生器 |
| `src/layouts/Site.astro` | 唯一的 `<head>`：title、robots（index 頁面加 `max-image-preview:large`）、JSON-LD、驗證、GA；description/canonical/OG/Twitter 交給 `<EmDashHead>` 輸出一次 |
| `src/pages/[...path].astro` | 依頁面類型套用 title/description 範本、麵包屑與 JSON-LD |
| `src/lib/sitemap.ts` | 單一來源產生所有 sitemap |
| `src/pages/robots.txt.ts` | 爬蟲政策（三組） |
| `src/pages/llms.txt.ts` | 選用的 AI 說明檔 |
| `src/components/wa/Prose.astro` | 清理匯入的 WordPress HTML：移除重複 H1、補 alt |
| `scripts/seo-check.mjs` | 回歸測試（部署守門） |

## Sitemap
- `/sitemap_index.xml`（Search Console 已登記）→ `post-` `page-` `listing-` `category-` `listing-category-` `listing-tag-` `listing-locations-sitemap.xml`（沿用 Rank Math 檔名）
- `/sitemap.xml`：全部 URL 一份（相容）
- 只收錄：已發布、未設 noindex、不是轉址、有內容的分類/標籤/地區
- `lastmod`：內容的實際更新時間；分類＝最新成員；首頁/遊記＝最新文章
- `<image:image>`：特色圖片
- 新增、修改、刪除內容後即時反映（每次請求從 D1 產生，快取 1 小時）

## robots.txt
| 群組 | 爬蟲 | 政策 |
|---|---|---|
| 搜尋引擎 | Googlebot、Googlebot-Image、Bingbot、DuckDuckBot、Slurp、Yandex、Baiduspider、Applebot | 允許（後台 `/_emdash/` 除外，媒體檔允許） |
| AI 搜尋 | OAI-SearchBot、ChatGPT-User、PerplexityBot、Perplexity-User、Claude-SearchBot、Claude-User | 允許 |
| AI 訓練 | GPTBot、ClaudeBot、Google-Extended、Applebot-Extended、CCBot、meta-externalagent、Bytespider | `ALLOW_AI_TRAINING`（目前 `true`，維持原本行為，待站長決定） |

robots.txt 不是存取控制：後台靠登入保護。若 Cloudflare「AI Crawl Control / Managed robots.txt」有開，Cloudflare 會在前面加自己的規則，以實際輸出為準。

## Canonical
- 一律自我參照、絕對網址、小寫百分比編碼（與 WordPress 時代相同）
- 查詢參數（utm、fbclid）不進 canonical
- 分頁頁面各自 canonical（`/blog/page/2/`），並保留 rel prev/next
- www、無斜線一律 301；大小寫不同的路徑（例如 `/BLOG/`）可開啟但 canonical 指回小寫

## Meta robots
| 頁面 | robots |
|---|---|
| 一般內容、分類、店家、地區 | `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1` |
| 404、0 家店家的地區/標籤、CMS 勾選 noindex 的內容 | `noindex, follow` |
| 預覽網域 | robots.txt 全擋 |
