# Multilingual SEO

- 網站只有一個語言：繁體中文，`<html lang="zh-Hant-TW">`、`og:locale zh_TW`、JSON-LD `inLanguage: zh-Hant-TW`
- 沒有其他語言版本 → **不輸出 hreflang**（未翻譯的頁面不得產生假的語言版本）
- 若未來新增語言：保留現有網址為預設語言，新語言用 `/zh-hans/`、`/en/`、`/vi/` 前綴；EmDash 內容表已有 `locale` 與 `translation_group` 欄位可做對照；hreflang 需雙向、含自身與 x-default，並加入 sitemap 驗證
- 不依 IP 自動跳轉語言
