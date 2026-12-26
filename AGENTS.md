# regex-lab 專案規則

此為獨立的 GitHub Pages 靜態 Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文（台灣）溝通。

- 每次施工先依共用開工流程檢查規範更新，再按順序查 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（必先讀完第一、二層，絕不擅改真人原話與憲法）、`docs/RIGHTS.md` 與 Git 工作區；預設嚴格隔離不讀其他專案。
- 修改交付內容後，第一次預覽前執行 `node tools/prepare-preview.mjs`（維持預覽號並重建 `offline.html`），再跑 `node --test tools/verify.mjs`、`stability-lint`、`stability-smoke` 及必要的無頭瀏覽器驗證。
- 首發與改版遵循共用規範的「新 App 首發 GH 單線解耦」規範：未有遠端倉時完成本機驗收、`git commit`、`tools/directory-names.json`、`docs/HANDOFF.md`（標註待 GH 發布）、Local `catalog.mjs` 登記並釋放鎖，由常駐「GH 發布員」單線建倉、啟用 Pages 與投遞 `directory-queue`。

## 本專案特有需求與 Beta 範圍

- **產品定位**：Top 100 #020 正規表達式即時除錯器 `Regex Lab`（對標 Regex101 / RegExr）。
- **版本狀態**：`v001 · Beta`（`version.js` 維持嚴格格式 `const RELEASE = 'v001';`，頁首 `#version` 與問號 `#activeVersion` 顯示 `v001 · Beta`）。
- **雙語 UI（Beta 期）**：外殼（說明、安裝、更新、歷史版本）沿用範本全 18 語系（`locales.js`）；Regex Lab 互動 UI（`app.js` `UI` 物件與 `regex-engine.js` 拆解說明／範本／速查）在 Beta 期完整提供英文（`en`）與繁體中文（`zh-TW`），其他語系暫回退英文，待轉正前補齊並通過 Persona QA。公開目錄 `tools/directory-names.json` 已填妥全 18 語系名稱。
- **隱私與安全底線**：零後端、零外部 CDN、零上傳；分享連結僅使用 `#s=` base64url hash 片段，絕不送入伺服器或 GoatCounter；所有 `localStorage` 讀寫皆包 `try/catch` 並做 schema 驗證容錯；內建 ReDoS 靜態警示與零長度匹配防無窮迴圈保護。
- **資料備份**：支援本機收藏正則表達式與一鍵 JSON 匯出／匯入備份。
- **無外部字型與套件**：使用系統無襯線與等寬字型；圖示由 `tools/icons.mjs` 以純 Node `zlib` 繪製（4×4 超採樣 `/.*` 意象）。
- **地區分類**：屬 **(C) 可泛化工具**（不含硬法規／硬格式綁定），公開清單不加 `data-region` 屬性。
