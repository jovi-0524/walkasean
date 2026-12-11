# Implementation Plan

| Phase | 內容 | 狀態 |
|---|---|---|
| 1 分析與備份 | 原始碼掃描、168 URL 抓取基準、URL Inventory、Redirect Mapping、Audit | ✅ 完成 |
| 2 重大問題 | 重複 canonical/description/robots（SEO-001）、lastmod（SEO-002，SQL 待執行） | ✅ 程式完成，⏸ 資料待確認 |
| 3 架構 | Metadata 引擎、JSON-LD 引擎、麵包屑 schema、分類型 sitemap、robots 政策 | ✅ 完成（分支 `seo-v1`） |
| 4 內容/效能 | 重複 H1、alt、描述品質、頁首圖 preload、llms.txt | ✅ 完成；邊緣快取、相關文章、E-E-A-T 頁面 → 待辦 |
| 5 管理後台 | EmDash 內建每篇 SEO 欄位（title/description/image/canonical/noindex）已可用；獨立 `/admin/seo/` 儀表板 | ⏸ 未做（需 GSC/GA4 API 憑證才有真實數據，見 SEO-TASKS） |
| 6 測試 | 本機 Worker（wrangler dev＋測試資料）全頁型 200、回歸檢查 0 問題；正式站基準檢查 | ✅ |
| 7 部署 | 合併 `seo-v1` → main、執行 SQL、上線後立即跑檢查 | ⏸ 待站長確認 |
