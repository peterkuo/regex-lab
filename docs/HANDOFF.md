# regex-lab 專案交接

> **狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**
> （本對話遵循「新 App 首發 GH 單線解耦」鐵律：未執行 `gh repo create`、未空等 `gh-throttle.mjs` 冷卻、未推送 GitHub、未修改 `webApps` 公開清單。）

## 目標與使用情境

- Top 100 9 人陪審團公投榜 **#020｜工具程式與開發隱私**：**正規表達式即時除錯器 Regex Lab**（對標 Regex101 / RegExr）。
- 解決寫正則常忘語法、又需要離線速查的痛點：開箱即內建 Email 範例，提供即時匹配與捕獲群組雙色高亮、逐段白話 AST 拆解（點擊可反白對應語法區段）、取代預覽（支援 `$&`、`$1`、`$2`、`$<name>`、`$$`、`\n`、`\t`）、12 組常見範本庫（信箱、台灣手機、國際電話、URL、日期、SemVer、IPv4、色碼、強密碼、Markdown 連結、重複單字、壓縮空白）、本機收藏與一鍵 JSON 備份匯出／匯入、可搜尋離線速查表與 `#s=` 私密分享連結。
- 全裝置響應式（桌面 `1280×800` 雙欄工作區、手機 `390×844` 與橫向 `844×390` 單欄五分頁，全互動控件達 ≥44×44px 觸控目標）。
- 地區分類：**(C) 可泛化工具**（無硬法規／硬格式綁定，`webApps` 公開清單不加 `data-region`）。

## 使用者已確認的偏好、專案例外及原因

- **授權範圍**：當次已授權依專業判斷完成實作、自動化測試驗收、本機 Git 首次提交、填妥多語目錄名稱與交接文件、登記 Local 清單並釋放鎖；**嚴禁本對話建倉或推送 GH**，後續由常駐窗口「GH 發布員」單線處理。
- **Beta 標記**：`v001 · Beta`（`version.js` 嚴格維持 `const RELEASE = 'v001';`，頁首 `#version` 與問號 `#activeVersion` 顯示 `v001 · Beta`）。
- **語言範圍（Beta 期）**：外殼（說明、安裝、更新、歷史版本）沿用範本全 18 語系（`locales.js`）；Regex Lab 專屬 UI 與拆解詞庫／範本／速查表完整提供繁中（`zh-TW`）與英文（`en`），其餘語系回退英文。轉正前補齊 16 語系並執行 Persona QA。
- **公開目錄 18 語系名稱**：`tools/directory-names.json` 已填妥並通過 `validateDirectoryNames` 驗證（`en`: `Regex Lab`、`zh-TW`: `正規表達式除錯器`、`zh-CN`: `正则表达式调试器` 等全 18 語）。

## 檔案分工、資料保存、版本與快取機制

- `index.html` / `style.css`：主畫面排版、同步 `<pre>` + `<textarea>` 高亮編輯器、桌面雙欄與手機五分頁 RWD、雙語與說明視窗。
- `regex-engine.js`：純前端零依賴核心（AST 拆解、雙語白話解釋、ReDoS 靜態警示、零長度前進與 500 筆上限、取代運算、12 組範本、速查表、`#s=` base64url 分享編解碼、備份 JSON schema 驗證）。
- `app.js`：UI 狀態、事件綁定、`isDirtySession()`、`localStorage` 讀寫（`regex-lab.language`、`regex-lab.workspace`、`regex-lab.saved`）與損毀容錯。
- `site.js` / `sw.js` / `download.js` / `versions.js` / `locales.js`：共用更新隔離（瀏覽器自動查版、主畫面版手動更新、離線單檔固定版本）、歷史版本按需讀取、GoatCounter 統計限定 `/regex-lab/`。
- `tools/icons.mjs`：純 Node `zlib` 繪製 4×4 超採樣 `/.*` 極簡圖示（`icons/app-180.png`、`192`、`512`）。

## 單檔離線版產生與驗收、授權和素材來源

- 透過 `node tools/prepare-preview.mjs` 準備預覽號 `v001` 並重建 `offline.html`（已內聯 CSS、`version.js`、`locales.js`、`regex-engine.js`、`app.js` 與完整 MIT `LICENSE`）。
- 外部連結僅保留精確白名單內的意見與許願箱連結 `https://peterkuo.github.io/webApps/feedback/?app=regex-lab&lang=en`。
- 權利與素材紀錄見 `docs/RIGHTS.md`；零第三方相依套件、零外部字型 CDN。

## 本次更新的通用偏好與範本同步狀態

- 查核日期：`2026-12-26`（建立自當日最新 `webapp-kit` 範本，保留 `.webapp-kit` 與 `docs/WEBAPP-RULES.md` 快照）。
- 依 `TASTE.md` 實作無 emoji 極簡實體工具風格、低調 `v001 · Beta` 與純文字不可點擊 `by TaiOne`、R053 分享按鈕置於頁首（僅存 `#hash` 片段不上傳）。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態

- **Local 測試清單（`webapp-kit/webApps.html`）**：即將以 `node tools/catalog.mjs --add regex-lab` 與 `--refresh` 登記完成（本機路徑 `C:\projects\webApp\regex-lab`）。
- **GitHub 公開目錄（`webApps`）**：**待 GH 發布員處理**（尚未建立 GitHub 遠端倉、尚未推送 Pages、尚未投遞 `directory-queue`）。
  - 建議分類：工具程式／開發輔助（對應公開清單工具分類，**不標記** `data-region`）。
  - 建議英文 About：`Offline real-time regex debugger with group highlighting, plain-language breakdown, replace preview, templates, and cheat sheet.`
  - 建議正式網址：`https://peterkuo.github.io/regex-lab/`（`main` 分支根目錄發布）。

## 本機預覽、測試、建置及發布指令

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

- 跨專案靜態與煙霧測試（在 `../webapp-kit` 執行）：
  - `node tools/stability-lint.mjs regex-lab`
  - `node tools/stability-smoke.mjs regex-lab`
- **待 GH 發布員執行（勿於一般開發對話重複建倉）**：建立公開倉 `peterkuo/regex-lab`、設定 `main` 根目錄 GitHub Pages、推送 `main`、驗收正式站與 `/regex-lab/` GoatCounter 請求，再投遞 `directory-queue`。

## GitHub 儲存庫、分支、Pages 來源、正式網址

- 本機資料夾：`C:\projects\webApp\regex-lab`
- Git 分支：`main`（獨立儲存庫，已完成本機首次提交；**無遠端 `origin`**）
- 目標儲存庫：`peterkuo/regex-lab`（**待 GH 發布員建立**）
- 目標 Pages 網址：`https://peterkuo.github.io/regex-lab/`（**待發布**）

## 如何查核線上版本與本機待發布內容

- 目前僅有本機 `v001 · Beta`（`version.js`：`const RELEASE = 'v001';`），待 GH 發布員完成首發後，以 `https://peterkuo.github.io/regex-lab/version.js` 與頁首 `v001 · Beta` 核對一致。

## 統計、搜尋驗證及索引狀態

- **GoatCounter**：程式已接入 `https://taione.goatcounter.com/count`，嚴格限定 `https://peterkuo.github.io/regex-lab/` 與 `index.html`，`verify.mjs` 已驗收私人參數隔離與離線不計數；正式請求與後台入帳**待發布後查證**。
- **Google Search Console**：尚未驗證／提交（待發布後視需求辦理）。

## 已測項目與結果、實機待測項目

### 已通過自動化與無頭瀏覽器驗收（2026-12-26）
- `node tools/prepare-preview.mjs`：`Preview v001` 成功重建 `offline.html`。
- `node --check *.js`：全部 JS 語法零錯誤。
- `node --test tools/verify.mjs`：**19/19 PASS**（0 fail、0 skipped，含 18 語系外殼、18 語系 `directory-names.json`、單檔離線與 MIT 授權、GoatCounter 隔離、SW 快取、歷史封存檢核、零孤兒互動控件）。
- 12 組內建範本：全部 `ok=true`、無 ReDoS 誤報、取代預覽 `repOk=true`、AST 拆解完整；惡意樣本 `(a+)+`、`(a|a)+`、`(.*a){2,}` 全數成功攔截。
- `stability-lint regex-lab`：**PASS 0 error(s), 0 warn(s)**。
- `stability-smoke regex-lab`：**PASS 5/5 gates**。
- Headless Edge Playwright 完整 E2E 驗收：**PASS**（`ids=61` 無重複 id、無寫死根路徑、`0 console.error`、`0 pageerror`、`0 failed requests`）：
  - 桌面 `1280×800`、手機直向 `390×844`、手機橫向 `844×390` 無水平溢位、全可見控件 Hit-Test 通過、手機版全按鈕達 ≥44×44px。
  - `en`、`zh-TW`、`de`（長字串）、`ar`（RTL `dir="rtl"`）無爆版。
  - 實測 Email 高亮與群組、拆解點擊反白正則區段、取代預覽、台灣手機範本載入、速查表搜尋與點擊插入、收藏與重整留存、無效正則警示、ReDoS 警示、`#s=` 分享連結還原、損毀 `localStorage` 自動容錯、說明視窗、`offline.html` `file://` 單檔實開互動。
  - 視覺檢視桌面／手機截圖與 `icons/app-192.png` 確認高亮對齊精準、排版乾淨無裁切。

### 實機待測項目
- iPhone / iPad Safari 與 Android Chrome 實機測試：軟鍵盤彈出時的輸入捲動、加入主畫面預填名稱、離線重開與手動更新按鈕、分享連結貼上與剪貼簿權限。
- 轉正（移除 `Beta`）前：補齊其餘 16 語系專屬 UI 翻譯並通過 5 角色黑盒假人驗貨（Persona QA）。

## 已知限制與下一步

- **已知限制**：ReDoS 防護採保守靜態偵測，少數複雜嵌套但實際安全的多層分組可能跳出提示，可按「仍要執行」手動執行；舊版瀏覽器若不支援 RegExp `d` (`hasIndices`) 旗標，內層群組彩色高亮自動退回整段匹配高亮，群組文字清單仍完整顯示。
- **下一步**：由常駐窗口「**GH 發布員**」接手單線建倉 `peterkuo/regex-lab`、推送 `main`、啟用 GitHub Pages、線上驗收並投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T13:13:58.553Z
- **GitHub 儲存庫**：https://github.com/peterkuo/regex-lab（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/regex-lab/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs regex-lab --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 2 P0/P1 修繕（v002 · Beta，2026-12-27）
- **手機正則輸入框免截斷**：`#patternInput` 由單行 `<input>` 改為自動長高折行 `<textarea rows="1">`（攔截 Enter 並自動過濾換行），在 `390px` 完整呈現預設 Email 正則不截斷。
- **手機頂列單行化**：將 `<select id="language">` 移入 `#helpDialog` 頂部，`.topbar` 改為 `flex-wrap: nowrap`（`hdrH` 由 82px 降至 `44px`，`smallCount=0`）。
- **規範合規（R105／R110／R168）**：`style.css` 新增全域 `[hidden] { display: none !important; }`；`#helpDialog` 移至首位並修正 `site.js` 明確鎖定 `#helpDialog`；底部補 `#moreApps` 精確連結 `https://peterkuo.github.io/webApps/`（18 語系 `locales.js` 與 `tools/verify.mjs`／`tools/history.mjs` 精確白名單同步）；`.cheat-token` 語意化改為 `<code>` 避免誤觸 `unreplaced-placeholders`。
- **驗收**：`verify.mjs` 19/19、`stability-lint` 0 error / 0 warn、`stability-smoke` 8/8 gates；已封存 `history/v001.html`。
