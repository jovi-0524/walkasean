# Test Report — 2026-12-11

## 1. 正式站基準（修改前，walkasean.com）
`runSeoCheck` 在正式網域執行：168 URL、1 個 sitemap、平均 420 ms
| 問題 | 數量 |
|---|---|
| P1 CANONICAL-COUNT（每頁 2 個 canonical） | 168 |
| P2 H1-COUNT | 10 |
| P2 TITLE-DUPLICATE | 4 組 |
| P2 DESC-MISSING | 1 |
| P3 DESC-DUPLICATE-TAG（每頁 2 個 description） | 167 |
| P3 DESC-DUPLICATE | 1 |
| P0 | 0 |

## 2. Build
`astro build`：成功（本機）。Cloudflare 預覽分支建置失敗兩次（Workers Builds 未提供日誌；非 main 分支走 `versions upload`，推測與 Durable Object 設定有關；main 分支建置不受影響）。

## 3. 本機 Worker 測試（wrangler dev，本機 D1＋測試資料）
測試資料涵蓋：上下層文章分類、2 篇文章（其中 1 篇 htmlBlock 含 H1 與無 alt 圖片）、旅遊必備父/子頁、空白頁、1 家店家（地址＋座標＋分類＋地區＋標籤）。

| URL 類型 | 狀態 | 檢查結果 |
|---|---|---|
| 首頁、遊記、文章分類（上/下層）、文章×2、旅遊必備子頁、空白頁、店家、店家分類/地區/標籤、探索 | 全部 200 | 1 title / 1 description / 1 canonical / 1 robots / 1 H1；JSON-LD 正確 |
| robots.txt（正式網域 Host） | 200 | 三組政策、Sitemap 行 |
| robots.txt（預覽網域） | 200 | `Disallow: /` |
| sitemap_index + 7 個子 sitemap、sitemap.xml、llms.txt | 200 | lastmod、image 正確 |
| 不存在頁面、`/foo-sitemap.xml` | 404 | — |
| 匯入 H1 | — | 已移除，頁首 H1 保留 |
| 無 alt 圖片 | — | `alt="{頁面標題}"` |
| `node scripts/seo-check.mjs http://localhost:8787` | — | 16 URL，**0 問題** |

## 4. 尚未完成的驗證
- 正式站上線後的完整回歸（需部署）
- Rich Results Test 抽樣（上線後）
- Core Web Vitals 真實資料（需 CrUX/PageSpeed API 或 Search Console）
- 手機/平板版面：本次未改 UI；前一輪已在 375/768px 驗證

## 5. 上線後正式站回歸（2026-12-11，main cfe7edb＋空分類 noindex）
| 項目 | 結果 |
|---|---|
| Sitemap | 7 個子 sitemap、152 URL、92 張圖片、無重複 |
| 每頁 | 1 title / 1 description / 1 canonical（自我參照）/ 1 robots / 1 H1 |
| 問題數 | **P0 0、P1 0、P2 0、P3 0**（修改前：P1 168、P2 15、P3 168） |
| JSON-LD | BreadcrumbList 151、BlogPosting 51、WebPage 56、CollectionPage 44、ItemList 40、Restaurant 25、CafeOrCoffeeShop 13、LocalBusiness 3、ContactPage 1、Organization 1；全部可解析 |
| 圖片 alt | DOM 檢查：沒有缺少 alt 屬性的圖片（修改前 44） |
| 404 | 不存在頁面、店家、超出分頁皆 404 |
| 合併分類 | `/post-category/越南旅遊/越南住宿-越南旅遊/` → 301 → `/post-category/越南住宿/`（25 篇） |
| URL 數變化 | 168 → 152：合併分類 1、沒有已發布文章的空分類 15（現為 noindex） |
| 平均回應 | 491 ms |
