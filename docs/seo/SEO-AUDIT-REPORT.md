# SEO Audit Report — walkasean.com（漫步越南）

- 稽核日期：2026-12-11
- 範圍：正式站 https://walkasean.com 全部 sitemap URL（168 個）＋ 狀態碼、轉址、robots.txt、sitemap 實測
- 方法：在正式網域上逐頁抓取 HTML（`scripts/seo-check.mjs` 的同一套規則）＋ 讀取原始碼與 D1 資料庫
- **未驗證**：Google Search Console（索引數、曝光、點擊、排名）、GA4 流量、CrUX 真實使用者 Core Web Vitals —— 本次沒有這些 API 憑證，以下不含任何這類數字。

## 修改前基準（Baseline）

| 項目 | 結果 |
|---|---|
| Sitemap URL | 168，全部 200，無轉址、無 noindex |
| 平均回應時間（HTML，台灣/越南外的抓取點） | 420 ms；最慢約 1.26 s |
| 404 處理 | 不存在的頁面、店家、分類、超出範圍的分頁都回 404（無 soft 404） |
| 轉址 | 無斜線 → 301 加斜線；www → 301 根網域；舊 WordPress 路徑有 48 條規則 |
| Canonical | 每頁都有、指向自己 —— 但**每頁輸出兩次** |
| JSON-LD | 只有 `WebSite`（全站）與 `BlogPosting`（文章） |

## 問題清單

| ID | 等級 | 問題 | 受影響 | 證據 / 位置 | 修復 | 難度 / 風險 | 狀態 |
|---|---|---|---|---|---|---|---|
| SEO-001 | P1 | canonical、description、robots、icon 每頁重複輸出兩次 | 168 頁 | `Site.astro` 自己輸出一次，`<EmDashHead>` 又輸出一次 | 改由 EmDashHead 統一輸出 | 低 / 低 | 已修（seo-v1） |
| SEO-002 | P1 | 文章／頁面／店家的 `updated_at` 全是匯入時間 2026-12-03，sitemap `lastmod` 與 `BlogPosting.dateModified` 宣稱 140 篇同一天更新 | 140 筆 | D1 `ec_posts/ec_pages/ec_listing.updated_at` | 用 WordPress 匯出檔的 `post_modified_gmt` 還原 | 低 / 低（只改日期） | **SQL 已備妥，待確認後執行**（`sql/001-*.sql`） |
| SEO-003 | P2 | 重複 H1：匯入的 Stackable 標題又出一個 H1（用 CSS 藏起來＝隱藏文字） | 10 頁（旅遊必備 8 頁、越南旅遊服務、聯絡我們） | `ec_pages.content` 的 htmlBlock 內 `<h1>` | 渲染時移除匯入 HTML 的 H1（文字與頁首 H1 相同） | 低 / 低 | 已修 |
| SEO-004 | P2 | Title 重複 | 4 組 | 「越南簽證2023…」兩篇文章同標題；「越南住宿」兩個分類同名；文章分類與店家標籤同名（越南美食、越南常用） | 分類頁、店家分類/標籤頁改用不同 title 範本；簽證表格文章加獨立 SEO title | 低 / 低 | 範本已修；簽證文章 **SQL 待確認**（`sql/002-*.sql`） |
| SEO-005 | P2 | `/term-of-service/` 沒有 meta description | 1 頁 | 內容為空 | 加入頁面類型預設描述 | 低 / 低 | 已修 |
| SEO-006 | P2 | 分類／標籤／地區頁描述是同一句模板，只換名稱 | 55 頁 | `[...path].astro` | 改為依實際內容產生：文章或店家數量＋前 3 個名稱 | 低 / 低 | 已修 |
| SEO-007 | P2 | 缺少 BreadcrumbList、Organization、LocalBusiness、CollectionPage/ItemList 結構化資料 | 全站 | 只有 WebSite/BlogPosting | 新增 `src/lib/seo.ts` JSON-LD 引擎，與頁面上看得到的麵包屑、地址、座標一致 | 中 / 低 | 已修 |
| SEO-008 | P2 | 舊 Rank Math 子 sitemap（post-sitemap.xml 等）會轉址到單一 sitemap | 7 個 URL | `redirects.ts` | 恢復同名的分類型 sitemap，sitemap_index 指向它們；`/sitemap.xml` 保留完整清單 | 低 / 低 | 已修 |
| SEO-009 | P2 | 分類／標籤 sitemap 沒有 lastmod；sitemap 沒有圖片 | 55 URL | `sitemap.xml.ts` | 分類 lastmod＝最新一篇成員；加 `<image:image>` 特色圖 | 低 / 低 | 已修 |
| SEO-010 | P3 | 44 張匯入內文圖片沒有 alt 屬性 | 約 40 頁 | Stackable `stk-img` | 沒有 alt 的圖片以頁面標題作為 alt | 低 / 低 | 已修 |
| SEO-011 | P3 | 首頁 title 只有「首頁 - 漫步越南」 | 1 頁 | `index.astro` | 改為「漫步越南｜越南旅遊攻略、美食與在地店家推薦」 | 低 / 中（首頁 title 變更，搜尋結果會更新） | 已修 |
| SEO-012 | P3 | 首頁與頁首大圖是 CSS 背景，瀏覽器較晚才發現（影響 LCP） | 全部有頁首圖的頁面 | `.hero` / `.page-hero` | `<link rel="preload" as="image" fetchpriority="high">` | 低 / 低 | 已修 |
| SEO-013 | P3 | robots.txt 沒有分開管理搜尋、AI 搜尋、AI 訓練爬蟲 | 1 | `robots.txt.ts` | 分三組；目前行為不變（全部允許），AI 訓練是否封鎖待站長決定 | 低 / 低 | 已修；站長決定 AI 訓練爬蟲維持允許 |
| SEO-014 | P3 | 退役的會員/購物頁（/cart/、/my-account/ 等 23 條）301 到首頁，Google 可能視為 soft 404 | 23 URL | `redirects.ts` | 建議改回 410 Gone；原本是站長決定的 301，未更動 | 低 / 低 | **待決定** |
| SEO-015 | P3 | 「越南住宿」有兩個分類（頂層與「越南旅遊」底下），內容重疊 | 2 頁 | `taxonomies` | Title 已區分；長期建議合併並 301 其中一個 | 中 / 中（網址變更） | 站長同意合併：保留 /post-category/越南住宿/，舊網址 301（`sql/003`） |
| SEO-016 | P2 | 15 個文章分類沒有任何已發布文章（下龍市、富國島、uncategorized…），舊 sitemap 卻列出、頁面可被索引（空白頁） | 15 頁 | 這些分類只掛著未發布的草稿 | 從 sitemap 移除；空分類自動 noindex，有文章後自動恢復 | 低 / 低 | 已修（上線） |
| SEO-017 | P3 | HTML 沒有 Cache-Control，每次請求都查 D1（TTFB 300–1,000 ms） | 全站 | Worker | 建議加入邊緣快取（需處理留言與預覽）；本次未動 | 中 / 中 | 未做（P3） |
| SEO-018 | P4 | 沒有作者頁、編輯政策、關於我們頁（E-E-A-T） | — | — | 需要站長提供真實資料，不可虛構 | — | 待內容 |
| SEO-019 | P4 | 只有 1 個店家地區（胡志明）有店家，其餘 11 個地區頁為 noindex（0 家） | 11 頁 | — | 正確行為；新增店家後會自動進 sitemap | — | 無需修改 |

## 不適用 / 已確認沒問題
- HTTP→HTTPS、www→根網域、尾斜線：正常且無轉址鏈（各一次 301）
- Soft 404、Redirect loop：未發現
- 多語系：網站只有繁體中文，無 hreflang 需求（見 SEO-MULTILINGUAL.md）
- 新聞 sitemap：沒有新聞內容，不適用
- JavaScript SEO：全站 SSR，標題、描述、H1、內文、內部連結都在初始 HTML
