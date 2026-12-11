# Structured Data（JSON-LD）

每頁一個 `@graph`（`src/lib/seo.ts`），另有 EmDash 自動輸出的 `WebSite`（非文章頁）與 `BlogPosting`（文章頁）。

| 頁面 | 節點 |
|---|---|
| 首頁 | Organization（`/#organization`，logo、Facebook 社團）、WebPage、WebSite（EmDash） |
| 文章 | BlogPosting（EmDash，publisher＝Organization）、BreadcrumbList |
| 頁面 | WebPage（聯絡我們＝ContactPage）、BreadcrumbList |
| 店家 | WebPage、BreadcrumbList、LocalBusiness 子類型（美食→Restaurant；咖啡/奶茶標籤→CafeOrCoffeeShop；夜生活→BarOrPub；旅館→LodgingBusiness），含頁面上顯示的地址與座標、圖片 |
| 遊記、分類、地區、標籤 | CollectionPage、BreadcrumbList、ItemList（頁面上列出的文章/店家） |
| 探索、熱門分類、旅遊必備、部落客 | CollectionPage、BreadcrumbList |

規則
- 穩定 `@id`：`{url}#webpage`、`#breadcrumb`、`#itemlist`、`#business`、`/#organization`、`/#website`
- 只標記頁面上看得到的資料；**不輸出評分、價格、營業時間**（資料庫沒有可驗證的值）
- 麵包屑與畫面上的麵包屑同一條路徑
- noindex 頁不輸出
- `<` 轉義，避免內容中斷 script

Rich Results 資格：BreadcrumbList 有；LocalBusiness 的「店家資訊面板」需 Google 自行判斷；BlogPosting 可用於 Article 結果。Schema.org 標記不等於一定出現 Rich Results。
驗證：`npm run seo:check`（JSON 可解析）＋ Google Rich Results Test 抽樣。
