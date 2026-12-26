# regex-lab 素材與授權

起始程式、通用翻譯（18 語系外殼）與建置／發布工具來自本機 `webapp-kit`，採 MIT License 授權，保留原始聲明。App 主畫面圖示由專案內 `tools/icons.mjs` 以純 Node `zlib` 原創繪製（4×4 超採樣 `/.*` 意象），字型皆使用作業系統內建字型。`TaiOne` 僅作個人筆名，商標沿用既有查核紀錄，不重複查核。

| 內容與來源 | 權利人與授權 | 修改與散布條件 | 聲明位置及查核日期 |
| --- | --- | --- | --- |
| `webapp-kit` 範本外殼與 18 語系共用翻譯 | TaiOne（MIT License） | 可修改、商用及再散布，需保留著作權與授權聲明 | `LICENSE`、`offline.html`（2026-12-26） |
| `regex-engine.js`、`app.js`、`style.css`、`index.html` | TaiOne（MIT License） | 原創實作，零第三方相依套件 | `LICENSE`（2026-12-26） |
| `icons/app-180.png`、`app-192.png`、`app-512.png` | TaiOne（由 `tools/icons.mjs` 原創生成） | 同 MIT License | `tools/icons.mjs`（2026-12-26） |
| 內建 12 組正則範本與離線速查表 | TaiOne（原創撰寫） | 同 MIT License | `regex-engine.js`（2026-12-26） |

## 歷史版本

每次正式發布前，核對原版 `LICENSE` 與隔離條件；首版 `history/index.json` 為 `[]`。歷史檔不載入統計，排除重大風險版時亦撤下實體檔。

## 瀏覽統計（2026-12-26）

正式站以 [GoatCounter 計數端點](https://www.goatcounter.com/help/pixel) 統計連線瀏覽，不散布第三方統計腳本。限定 `https://peterkuo.github.io/regex-lab/` 及其 `index.html`，僅傳固定路徑、固定標題與隨機防快取值；排除網址參數、`#hash` 片段、操作、輸入與離線單檔。詳見 [隱私說明](https://www.goatcounter.com/help/privacy) 與 [使用條款](https://www.goatcounter.com/help/terms)。
