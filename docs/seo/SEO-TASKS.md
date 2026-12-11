# SEO Tasks（交接用；下個 session 從這裡繼續，不需重新掃描）

最後更新：2026-12-11　分支：`seo-v1`（尚未合併 main）

## 已完成
- [x] Phase 1：基準抓取（168 URL）、Audit、URL Inventory、Redirect Mapping
- [x] SEO-001 重複 head 標籤
- [x] SEO-003 重複 H1、SEO-010 alt
- [x] SEO-004 分類/標籤 title 範本
- [x] SEO-005/006 描述
- [x] SEO-007 JSON-LD 引擎（Organization、WebPage/CollectionPage/ContactPage、BreadcrumbList、ItemList、LocalBusiness 子類型）
- [x] SEO-008/009 分類型 sitemap、lastmod、圖片
- [x] SEO-011 首頁 title、SEO-012 頁首圖 preload
- [x] SEO-013 robots.txt 三組政策
- [x] llms.txt
- [x] 回歸測試腳本 `scripts/seo-check.mjs`
- [x] 本機 Worker 測試通過
- [x] 文件 15 份

修改的檔案：見 SEO-CHANGELOG.md

## 等站長確認（高風險／正式環境）
- [ ] 合併 `seo-v1` → main 並部署
- [ ] 執行 `sql/001`（還原 140 筆真實修改日期）
- [ ] 執行 `sql/002`（簽證表格文章 SEO title）
- [x] AI 訓練爬蟲：站長決定允許
- [ ] SEO-014：退役會員頁 301→首頁 改 410？
- [x] SEO-015：站長同意合併兩個「越南住宿」分類（`sql/003` + RETIRED_CATEGORIES 301）
- [ ] SEO-016：uncategorized 分類 noindex 或重新分類

## 待辦（低風險，可直接做）
- [ ] 上線後跑 `npm run seo:check` 並更新 SEO-TEST-REPORT
- [ ] 文章底部「相關文章」（同分類）
- [ ] 店家地區頁 ↔ 對應文章分類互連
- [ ] 內部連結統計（inbound/outbound、孤立頁）加進 seo-check
- [ ] HTML 邊緣快取（排除後台、預覽、留言送出）
- [ ] 回應式圖片（srcset）— 需確認 EmDash 媒體是否支援 Cloudflare Images 轉換

## 受阻（需外部資源）
- [ ] `/admin/seo/` 儀表板：需 Search Console API、GA4 Data API、PageSpeed/CrUX API 憑證；EmDash 內建每篇 SEO 欄位已可用
- [ ] Core Web Vitals 真實資料：需 CrUX 或 Search Console
- [ ] Cloudflare 預覽分支建置失敗：需在 Cloudflare 後台看 build log（帳號登入）
- [ ] E-E-A-T 頁面（關於我們、作者、編輯政策）：需站長提供真實資料
