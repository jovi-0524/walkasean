# Deployment Checklist

上線前
- [ ] 站長確認上線（本文件 + SEO-AUDIT-REPORT）
- [ ] 決定 AI 訓練爬蟲政策（`robots.txt.ts` → `ALLOW_AI_TRAINING`）

上線
1. `git checkout main && git merge --ff-only seo-v1 && git push`（Workers Builds 自動部署，約 2–3 分鐘）
2. 確認建置成功：`gh api repos/jovi-0524/walkasean/commits/<sha>/check-runs`
3. 執行 `docs/seo/sql/001-restore-wordpress-modified-dates.sql`、`002-distinct-title-visa-form.sql`（D1 `walkasean-db`）

上線後立即
- [ ] `npm run seo:check` → P0 = 0、P1 = 0
- [ ] 抽查首頁、文章、店家、分類各 1 頁的 HTML head
- [ ] `https://walkasean.com/sitemap_index.xml` 列出 7 個子 sitemap
- [ ] `https://walkasean.com/robots.txt` 內容正確（Cloudflare Managed robots 若開啟會加前綴）
- [ ] Rich Results Test：首頁、1 篇文章、1 家店家
- [ ] Search Console：重新提交 `sitemap_index.xml`；以「網址檢查」抽查首頁

上線後 1–4 週
- [ ] Search Console「網頁」報表：已索引數不下降
- [ ] 「增強功能」出現 Breadcrumbs，無錯誤
- [ ] 曝光、點擊沒有異常下滑（考慮季節與資料延遲）
