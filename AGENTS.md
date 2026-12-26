# step-beat 專案規則

此為獨立的 GitHub Pages Web App。先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案具體例外優先。用繁體中文（台灣）溝通。

- 每次施工先從共用庫執行 `node tools/audit.mjs changes step-beat`（若已登記）核對規範更新，再依序讀本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（第一、二層不可擅改真人原話與憲法）、`docs/RIGHTS.md` 與 Git 工作區。
- 預設嚴格隔離不讀其他專案；討論定案、出現技術取捨、解坑或換題時自動更新 `docs/KNOWLEDGE.md`；使用者說「收尾」時依共用庫標準收尾 SOP 辦理。
- App 交付內容修改後執行 `node tools/prepare-preview.mjs` 準備版號與 `offline.html`，並執行 `node --test tools/verify.mjs` 與無頭瀏覽器驗收。
- 新 App 首發遵守 GH 單線發布解耦規範：在未指定即時發布前，本機完成驗收、提交、交接與 Local `catalog.mjs` 登記後釋放鎖，統一交由「GH 發布員」單線建倉與 Pages 發布。

## 本專案特有需求與決策

- **產品定位**：Top 100 #080「步進鼓機 Step Beat」，純前端 16/32 步進節奏機＋速度（BPM）與搖擺度微調＋一鍵匯出無縫立體聲 WAV。
- **音訊引擎**：完全以原生 Web Audio API 程序合成 6 軌鼓組（大鼓／小鼓／拍手／閉鈸／開鈸／鼓邊），支援閉鈸截斷開鈸（Choke group）；WAV 匯出採 `OfflineAudioContext` 並將尾音折返首段（Seamless circular wrap），零外部音檔、零 40MB 模型、零 COOP/COEP 依賴。
- **版號顯示**：`version.js` 維持標準 `const RELEASE = 'v001';`，頁首顯示低調 `v001 · Beta by TaiOne`（`by TaiOne` 為純文字不可點擊，R042）。
- **語言切換與 RWD（R100）**：語系選單 `#language` 收折於「？」說明視窗頂端，支援全部 18 語系（預設英文、含繁中完整介面）；桌機（≥761px）每頁 16 步進並排，手機（≤760px）每頁 8 步進分頁，確保觸控熱區 ≥ 44px 且零水平溢位。
- **分享動機二分（R053）**：屬「帶參數成品型」工具，主頁底列提供「分享」按鈕，將節奏編碼為 `#b=` URL 片段並附可讀文字摘要（BPM／步數／搖擺度）。
- **破壞性操作防誤觸（R099）**：清除節奏、套用範例、匯入備份與重設範例皆提供 4 秒 Top Layer Toast「復原（Undo）」按鈕。
