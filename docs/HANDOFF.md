# 專案交接（step-beat）

> **發布狀態**：**狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**（嚴守新 App 首發 GH 單線解耦規範，本機未執行 `gh repo create`、未推送 GitHub、未修改公開 `webApps` 目錄）。

## 目標與使用情境
- 專案名稱：`step-beat`（步進鼓機 Step Beat，9 人陪審團公投榜 Top 100 #080）。
- 對標產品：FL Studio Mobile / Koala Sampler。
- 80/20 核心：免安裝、免登入、不鎖匯出的 16/32 步進鼓機，開箱內建 4 組可即播範例節奏，支援 BPM（60–180、Tap Tempo）、Swing（0–65%）、6 軌合成鼓組與一鍵匯出無縫 16-bit 44.1 kHz 立體聲 WAV。
- 主要裝置：全裝置（桌機 `1280×800` 與手機 `390×844` RWD）。

## 使用者已確認的偏好、專案例外及原因
- 使用者當次明確授權一次完成實作、驗收、本機 Git 首次提交、18 語系 `tools/directory-names.json`、交接文件（標註待 GH 發布）、登記 Local `catalog.mjs` 與釋放專案鎖，並嚴禁本對話自行執行 `gh repo create` 或推送。
- **Beta 發表標記**：依指示於頁首低調顯示 `v001 · Beta by TaiOne`（`version.js` 維持標準 `v001`，不混入 Beta 字樣）。
- **R053 分享配置**：屬帶參數成品型工具，分享按鈕置於主頁底部操作列，輸出可讀摘要＋`#b=` 網址片段。
- **R100 頂列減肥**：`#language` 語系選單收折於「？」說明視窗頂端，保護手機首屏空間。

## 檔案分工、資料保存、版本與快取機制
- `index.html`：主畫面骨架、Open Graph 資訊、安全區設定、Top Layer `#toast`、`<!-- web:head -->`／`<!-- web:install -->` 區塊與意見許願箱連結。
- `style.css`：無印風格暖灰／赤陶強調色 CSS Design Tokens、等寬數字、響應式 16/8 步進網格與 `prefers-reduced-motion`。
- `audio.js`：純 Web Audio API 6 軌鼓組合成（Kick／Snare／Clap／Closed Hat choke／Open Hat／Rim）、確定性 xorshift 雜訊緩衝、`OfflineAudioContext` 無縫尾音折返 WAV 渲染與 16-bit PCM 編碼。
- `app.js`：狀態管理、Chris Wilson lookahead 排程器、`localStorage`（`step-beat.state.v1`、`schemaVersion: 1`，含損毀容錯）、`#b=` 分享編解碼、4 秒 Undo Toast、JSON 備份匯出入與鍵盤快捷鍵。
- `locales.js`：完整 18 語系翻譯（英文預設、繁中完整、含阿拉伯文 RTL）。
- `site.js`／`sw.js`／`download.js`／`versions.js`：沿用 `webapp-kit` 範本；瀏覽器自動查版與主畫面手動更新快取隔離；GoatCounter 僅限 `https://peterkuo.github.io/step-beat/` 正式站送出。
- `version.js`：`const RELEASE = 'v001';`
- `history/index.json`：`[]`（首發尚無舊版）。

## 單檔離線版產生與驗收、授權和素材來源
- `offline.html` 由 `node tools/offline.mjs`（經 `node tools/prepare-preview.mjs`）自動產出，內嵌完整 `style.css`、`version.js`、`locales.js`、`audio.js`、`app.js` 與 MIT 授權全文，保留唯一允許的意見許願箱外部連結前綴，移除 SW、統計與版本檢查。
- 全部程式、合成音效與 `icons/app-{180,192,512}.png` 皆為自製原創（MIT License, © 2026 TaiOne），零外部 CDN、零第三方素材。

## 本次更新的通用偏好與範本同步狀態
- 建立自 `../webapp-kit/template`，保留 `.webapp-kit` 基準與 `docs/WEBAPP-RULES.md` 規則快照。
- 施工前已閱讀 `webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`START.md`、`publishing.md`、`design.md`、`languages.md`、`legal.md`、`docs/TASTE.md`。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local `webApps.html` 清單**：已登記 `step-beat`（「步進鼓機」）至 `webapp-kit/catalog.local`；執行 `--refresh` 時因本機 `4417` 清單服務未啟動，待啟動服務後自動刷新或補跑 `node tools/catalog.mjs --refresh`。
- **GitHub 公開 `webApps` 目錄**：**待 GH 發布員處理**（`tools/directory-names.json` 18 語系名稱已填妥並通過驗證）。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 預期儲存庫：`https://github.com/peterkuo/step-beat`（**尚未建立，待 GH 發布員單線建倉**）
- 本機分支：`main`（已完成首次乾淨提交）
- 預期 Pages 來源：`main` 根目錄
- 預期正式網址：`https://peterkuo.github.io/step-beat/`
- 預期 About 描述：`Clean 16/32-step drum machine with tempo, swing, and one-click lossless WAV export. Works offline.`

## 如何查核線上版本與本機待發布內容
- 尚未推送至 GitHub；本機 `git rev-parse HEAD` 為首版 `v001 · Beta` 驗收提交。待 GH 發布員建倉推送並啟用 Pages 後，核對 `version.js`、`offline.html` 與 `/step-beat/` 正式站。

## 統計、搜尋驗證及索引狀態
- GoatCounter 端點已設定為 `https://taione.goatcounter.com/count?p=/step-beat/&t=step-beat`（僅於正式站生效，已通過模擬請求隔離測試）。
- Google Search Console 與 Sitemap：待正式上線後由公開目錄同步程序處理。

## 已測項目與結果、實機待測項目
- **已測（本機自動化）**：見最終提交前驗收結果（`verify.mjs` 單元測試、`stability-lint.mjs` 靜態地雷掃描、無頭 Edge CDP 桌面 `1280×800` 與手機 `390×844` RWD／按鈕實點／`de` & `ar` 語系／損毀 `localStorage` 自癒／`file://` 離線單檔／Core Flow WAV 匯出與 `#b=` 分享往返）。
- **待實機確認**：iPhone/iPad Safari 靜音開關與 Web Audio 鎖屏行為、主畫面獨立安裝、實體觸控手感與下載 WAV 檔案至 DAW（FL Studio Mobile / Koala）實測無縫循環。

## 已知限制與下一步
- **已知限制**：Safari 靜音模式下 Web Audio 不出聲（已於「？」說明提醒）；WAV 單次渲染上限 60 秒以防 iOS 記憶體溢位。
- **下一步**：交由常駐窗口「GH 發布員」依單線節流佇列建倉 `step-beat`、推送 `main`、啟用 Pages、線上驗收並投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T15:56:04.125Z
- **GitHub 儲存庫**：https://github.com/peterkuo/step-beat（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/step-beat/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs step-beat --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 2 P0/P1 修繕（v002 · Beta，2026-12-27）
- **修復桌機 `#pageNav` `LIVE_HIDDEN_BUG`（R105）**：於 `style.css` 新增全域 `[hidden] { display: none !important; }`。
- **放大手機 18 顆 36px 鈕觸控熱區**：手機 `@media` 中 `.nudge-btn`、`#presetSelect`、`.seg-btn`、`.page-pill`、`.track-name`、`.mute-btn` 全擴至 `≥44×44px`（`smallCount` 由 69 降至 50，餘為 8 欄 `42×44` 鼓墊與 2 滑桿；`shRatio=1.05`、`hdrH=44`、`overflow=false`）。
- **修復 `i18n-raw-key-fallback` 警告（R095）**：`app.js` `t()` fallback 由 `key` 改為 `''`。
- **驗收**：`verify.mjs` 19/19、`stability-lint` 0 error / 0 warn、`stability-smoke` 8/8 gates；已封存 `history/v001.html`。
