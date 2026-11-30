# 高雄友善跑步地圖｜成果報告版

## 2026-11-30 三條路線的五種移動方式查核

「公民參與討論」推薦主線、愛河中央公園線、愛河之心願景橋線已加入 **68 個區段**的跑步、健走、腳踏車、輪椅、拐杖／輔具通行資料。詳見[逐段查核報告](docs/mobility-audit-20261130.md)。這是公開資料與原始 OSM 路網查核，沒有現勘，也不表示全線無障礙。

- `data/mobility-audit.js` 保存每段五種模式、處理方式、證據適用範圍、資料日期與待現勘項目；`data/recommendations.json` 保存調整後幾何。原始圖卡與其里程另行保留。
- `js/mobility.js` 共用地圖與 3D 的通行規則。走法缺口不畫連線；3D 到限制段會停止。跳到後段只是查看畫面，不提供未查明的繞行線。
- 自行車在牽行段與未確認可騎的路段，以推車姿勢和步行速度預覽。輪椅與輔具模式顯示電梯出口資訊；入口連接尚未現勘時，連結提供高捷官方站圖。
- 調整路線後必須重新對照區段索引及 geometry signature；不吻合會停止導引，不能沿用舊查核。`npm test` 覆蓋三線全部 993 條座標邊、五模式、正反向跨限制段與折返端點。

本次只調整上述三條推薦線，既有服務與寄物櫃資料沿用原紀錄。

以 HTTP 啟動本目錄。首頁為 #/，報告成果為 #/community，報告圖 46 可在 #/map 拖曳縮放。#/explore/short 提供哈瑪星至去程折返點的連續練習；#/explore 提供包含回程的完整踩線體驗。里活動中心到捷運站的步行集合段依文字另行說明。

js/track.js 保存依圖 46 描繪的像素轉折序列。js/report.js 使用同一路線建置去程和完整往返模型並載入 assets/report-route.jpg。這組相對位置不可轉用為導航座標。既有 js/explore.js 供應各模式角色與運動參數。地圖中的地理底圖仍以示意焦點標示場域。報告第 33 頁表 19 為當日服務紀錄，尚無常態合作公開資料。

本版以三組問卷資料及一組座談摘要更新 data 檔案。圖 46 來源為使用者提供之成果報告；公開發布前請確認其圖資轉載條件。
## 目錄

```text
index.html                  單一靜態入口與 Hash Router
assets/                     設計樣式、照片、Leaflet、Three.js
js/main.js                  頁面、導覽、成果圖卡與圖表
js/map.js                   Leaflet 地圖、路線切換與設施篩選
js/explore.js               3D 場景、角色與操作
js/data.js                  資料載入與公開條件
data/routes.json            路線及場域
data/facilities.json        公共設施
data/stores.json            合作店家
data/survey-results.json    已確認問卷結果
data/community-results.json 已確認座談成果
data/gallery.json           成果圖卡
data/schemas.json           資料欄位清單
scripts/validate.mjs        資料與資源檢查
.github/workflows/pages.yml GitHub Pages 部署
```

## 本機執行與檢查

在專案根目錄執行：

```powershell
node scripts/validate.mjs
node scripts/test-logic.mjs
node scripts/test-map.mjs
python -m http.server 8000
```

再開啟 `http://localhost:8000/`。不要直接以 `file://` 開啟，因為瀏覽器會限制 JSON 載入。網站不需 npm 安裝或建置；Leaflet 與 Three.js 已存放在 `assets/`。地圖底圖和 Google Fonts 需要網路；離線時仍可閱讀文字資訊，地圖底圖可能無法顯示。

11 月 4 日原型已通過資料／資源檢查、JavaScript 語法檢查、3D 場景與五模式模型建構、移動邊界及座位碰撞測試、地圖路線切換／資訊卡同步／設施篩選測試。亦使用瀏覽器實際檢查桌面首頁、地圖與 3D 畫面，以及 390px 手機首頁、導覽、地圖與 3D 控制。地圖底圖瓦片正常載入；切換全市總覽後資訊卡同步歸零，返回駁二後恢復示範場域資訊；縮放及篩選有效。3D 的五種角色模式、視角切換、暫停、重設均可操作；聚焦畫布後按住 W，角色位置提示確實前進。公民成果與計畫介紹頁正常載入，內頁重新整理仍可使用。測試期間 Console 未見錯誤，390px 寬度沒有水平溢出。

交付截圖位於專案上一層的 `kaohsiung-run-map-desktop.png` 與 `kaohsiung-run-map-mobile.png`。這些是首頁首屏截圖。發布到 GitHub Pages 後，仍需在正式網址檢查部署工作流程、子路徑重新整理、實體手機觸控手感與不同瀏覽器的 WebGL 表現。

## GitHub Pages 部署

1. 將**本目錄內容**放在 GitHub 儲存庫根目錄，推送到 `main` 分支。勿只上傳外層 `outputs` 目錄。
2. 在儲存庫 **Settings → Pages → Build and deployment** 選擇 **Deploy from a branch → main → / (root)**。
3. 推送後 `.github/workflows/pages.yml` 負責資料檢查與測試；Pages 從 main 根目錄發布靜態檔案。
4. 網站可位於 `https://使用者.github.io/儲存庫名稱/`；連結採 `#/map` 等形式，能在子路徑重新整理。
5. 發布前檢查照片授權、所有資料來源與查核日期，並由計畫方確認主辦單位及正式對外文案。

網站沒有 API Key、後端或可提交的推薦表單。民眾輸入不會被假裝儲存。

## 未來更新資料

所有資料為 JSON 陣列。先取得廠商原始資料與授權，核對座標、名稱、服務、日期與公開同意後，再更新對應檔案。新增一筆資料時必須使用唯一 `id`，填入 `source`、`verifiedAt`（YYYY-MM-DD）、`updatedAt`（YYYY-MM-DD）、`status` 與 `published`。上線前執行 `node scripts/validate.mjs` 並在桌面、手機檢查頁面。

### 新增路線／場域

編輯 `data/routes.json`。填入 `id`（小寫英數與連字號）、`name`、`center`（`[緯度, 經度]`）、`summary`、`source` 等欄位。`path` 是查核後的 `[[緯度,經度], ...]` 座標序列；`distanceKm` 僅填經確認的長度。可選填 `image`（`assets/` 下的相對路徑）、`imageAlt`、`traffic`。未確認時維持 `null`、`status: "pending"`、`published: false`。已查核且允許公開時設 `status: "verified"`、`published: true`、`verifiedAt`，地圖選單與通用路線詳細頁會自動新增此路線，地圖會繪出軌跡。目前駁二資料為 `demo`，僅顯示示意焦點。若供應商提供 GPX，須先確認軌跡與距離，轉成 `path` 後才發布。

### 新增設施

編輯 `data/facilities.json`。依 `data/schemas.json` 的 `facility` 欄位填入名稱、`category`、`lat`、`lng`、`routeIds`、來源與查核日期。`category` 必須對應頁面的 12 個篩選類別之一。只有 `verified` 且 `published: true` 並有 `verifiedAt` 的點位會公開。查核前請保留 `pending` 與 `published: false`。

### 新增合作店家

編輯 `data/stores.json`。依 `store` 欄位填寫店名、分店、地址、座標、所屬路線、服務、優惠限制、營業時間、聯絡方式、資料來源、查核日期及更新日期。店家須已確認合作並同意公開，設 `cooperationConfirmed: true`、`status: "verified"`、`published: true` 才會顯示於地圖。推薦或待洽談店家不可直接變成公開合作店家。**目前此檔為空陣列**。

### 新增問卷、座談及圖卡

- `data/survey-results.json`：每個結果有 `title`、`question`、`unit`、`items`（`[{"label":"選項名稱","value":正式數值}]`），並附來源與查核日期；頁面會產生可閱讀的長條圖。不要加入測試百分比。
- `data/community-results.json`：座談或後續成果的 `title`、`summary`、`body`、來源及公開狀態。
- `data/gallery.json`：成果圖卡的 `title`、`summary`、`image`、`alt`、`description`、來源及公開狀態。圖片放在 `assets/`，`image` 使用 `assets/檔名.jpg` 等相對路徑。公開後自動出現縮圖、放大檢視、前後切換與手機滑動。

## 3D 操作

桌面使用 WASD／方向鍵移動、E 觀察、拖曳 3D 畫面轉向；手機使用畫面上的方向鍵與「觀察」。可切換跑步、健走、腳踏車、輪椅、拐杖／輔具及第一／第三人稱；有暫停、重設、省電畫質。三個任務都在原創示範場景內，所有模式均可完成。不支援 WebGL 時提供非遊戲場域頁連結。

## 原始檔審查與處理

原始 `code_artifact.html` 約 733 KB，將全市地圖、店家、圖表與照片模擬器堆在單頁。它包含未經提供的公里數、設施及店家數、問卷百分比、店家優惠與引力推算，還把固定照片縮放描述成 Google 實景試跑。本重構未沿用這些資料、照片模擬器或假表單；保留 Leaflet 地圖與 Three.js 3D 的可行技術方向，改為分頁、獨立資料檔及明確空狀態。

## 授權與來源

- 港灣照片：[KaohsiungHarbour4515](https://commons.wikimedia.org/wiki/File:Kaohsiung_Harbour_-_KaohsiungHarbour4515.jpg)、[KaohsiungHarbour4478](https://commons.wikimedia.org/wiki/File:Kaohsiung_Harbour_-_KaohsiungHarbour4478.jpg)，lumoplank，CC0 1.0。
- 地圖底圖：© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。請遵守瓦片使用政策；若正式網站流量增加，應改用合適的地圖瓦片服務。
- Leaflet 1.9.4（BSD 2-Clause）與 Three.js r128（MIT）：原始碼與授權文字分別位於 `assets/leaflet.js`、`assets/three.min.js`、`assets/LEAFLET-LICENSE.txt`、`assets/THREE-LICENSE.txt`。發布前可依正式維護政策更新版本。
- 字體：Google Fonts Noto Sans TC；無法載入時使用系統字體。

## 已知限制

- 精確 GPX、常態合作店家與經查核的設施座標待提供。
- 全程模型依報告圖描線，角色受步道兩側邊界限制。建物、鋪面與高程均為示意。
- 地圖瓦片需連網，可能受 OpenStreetMap 服務負載限制。此版不使用 Google Street View API。


## 沿途地標
在完整路線上使用 E 或觸控「觀察」鍵可切換地標全景。地標分為哈瑪星鐵道意象、鹽埕綠廊道、真愛碼頭雙帆及高流高低塔。js/landmarks.js 管理模型、路線錨點與來源網址；來源與示意範圍也可在遊戲畫面下方展開閱讀。

## 步道材質與實景參考（11 月 23 日更新）
第一人稱 3D 場景使用 Poly Haven 的 CC0 素材：herringbone_pavement、aerial_grass_rock、brick_wall_001、tree_small_02 及 docklands_02（https://polyhaven.com/a/ 加上素材名稱即可查看原始頁）。植栽為從來源模型渲染的透明貼圖；Docklands 影像作通用遠景，不代表高雄現地天際線。近景步道、模型與布置為示意。實拍步行影片在 #/explore/film 使用原平台播放器，高雄旅遊網環景由官方網站提供。兩者需連網。真正可任意移動的全程現地重建仍需沿線拍攝與定位的授權素材。


## 第一人稱路段與終點
依報告圖 46 的往返次序，以鐵道園區老火車、天空雲台紅拱橋、真愛碼頭雙帆、音浪塔、大義倉庫及輕軌組成視線參照。回到哈瑪星時，終點可見鐵道廣場及拱橋。地標的距離、相對位置、列車停放與植栽依第一人稱可讀性示意安排。模型批次繪製集中於 js/districts.js。來源：高雄旅遊網「哈瑪星鐵道文化園區」「真愛碼頭」「駁二藝術特區」，高雄流行音樂中心「參觀資訊」。鋪面使用 Poly Haven 的 CC0 素材 cobblestone_square、asphalt_02、wood_planks_grey、concrete_pavement_02。

十站連續導覽使用 data/shared-route.js 的分享站序。data/walking-legs.js 為 routing.openstreetmap.de 的 routed-foot 計算結果，data/walking-blocks.js 為 api.openstreetmap.org 沿線道路、建物輪廓與水域的簡化摘錄。兩份衍生圖資採 Open Database License 1.0（https://opendatacommons.org/licenses/odbl/1-0/），© OpenStreetMap contributors。局部東、南方向座標以經度 120.29、緯度 22.61 為原點，單位為公尺。更新站點時須一併重算各段路網。

### 十站步行的街景校對
2026-11-25 依九段出發後約 30 公尺的第一人稱方向，分別開啟 Google 街景比對。全景拍攝日期不一，路線幾何採 OSM。亞灣店附近的自動定位可能指向店內，外觀參照採店前廣場全景，連續路線改沿入口外步道離店。data/walking-environment.js 取自既有沿線 OSM 摘錄，依上方 ODbL 授權，包含綠地、列植、平交穿越線、軌道和多邊形關係；展覽館採複合建物輪廓。js/walking-scenery.js 的參照位置和方向採經緯度與指南針角度，鄰近陳設、樹距、材質與光照均為解說性的視覺近似。Google 影像由官方全景顯示。
另抽查九段中點附近的街景；不適合作為戶外參照的影像不作外牆建模依據。data/walking-blocks.js 的道路資料保留寬度、鋪面和有記錄的車道數，缺少寬度時採車道數或道路分類估算。

### 濱海一路：福泉冰店至鼓山輪渡站
這段由 js/ferry-street.js 產生店面、招牌、騎樓、路面與渡輪站入口。定位沿用十站路線；模型比例、陳設與停車是示意。街屋層次及入口配色核對 Google 街景（濱海一路 87、84、98 號周邊）、[福泉店面實拍](https://ameblo.jp/sakky717/entry-12855851376.html)、[從街口看渡輪站](https://fullfenblog.tw/gushan-ferry-boat/)與[渡輪站入口實拍](https://blog.udn.com/Kevin218/184997994)。招牌與材質為自行繪製。十站連續模式可在「沿途實景」取消勾選「顯示步行地名提示」，隱藏浮空標記與畫面左上提示。

### 十站連續 3D 街廓與山景
可分享 `#/explore/walk` 直接從第一站開始。js/route-architecture.js 依建物面向、距離和用途建立近景立面，依玩家位置顯示鄰近批次。js/walking-city.js 組合街區、沿途路徑及濱海一路街景。換站時沿用同一座場景。補充建物外框、遠景高程、資料授權與建模範圍見 [十站圖資說明](DATA-SOURCES.md)。

### 直接走到兩站之間
在十站步行的停靠點選單按「從這段中點開始」，會以第一人稱進入該段步行距離的 50%，並關閉地名提示。也可分享 `#/explore/walk/mid/1` 至 `#/explore/walk/mid/9`。路段銜接由既有步行幾何決定。js/walking-corridors.js 集中管理中途街廓、分區渲染與立面材質。每段的實景觀察位置及拍攝年月記錄於 [圖資說明](DATA-SOURCES.md)。
### 走近捷運出口

在 3D 探索的「選擇地點或路線」展開「捷運出口・從街口走近」，可選哈瑪星、凱旋、獅甲站各個出口。從街口按住前進，關閉「顯示地名提示」仍會看到站體上的出口編號。出口可以切換路線導覽與自由探索。地面導覽到入口前的廣場為止。現地電梯位置及通行條件請查看該出口的高捷資訊。

可直接分享 `#/explore/station/O1-2` 等出口連結。出口與相鄰地標維護在 `data/station-exits.js`，高捷出口指南、街景連結、幾何參考與素材授權記於 `DATA-SOURCES.md`。變更入口時請在手機第一人稱關掉提示，檢查起點至門口的整段視線與周圍建物。執行 `npm test` 可檢查入口資料、相機行進方向和主要建物外框。


## 2026-11-25 推薦路線與手機地圖

入口 `#/map`，廁所補水入口 `#/map/resources`，固定詳情 `#/run/{variantId}`。沿用 Pages 子路徑與 Hash Router，無需金鑰或後端。`#/routes/bay` 保留約 4.5 公里歷史活動，不能與 10.8 公里推薦線混用。

### 維護檔案

- `data/recommendations.json` 共用 cards、qr、pois、routes、segments、resources。圖卡距離 sourceDistance 與 calculatedDistanceKm 分開。
- `js/recommendations.js` 負責列表、詳情、Leaflet、熱區、篩選、分享與定位。
- `assets/recommendations.css` 手機與桌機樣式。`assets/routes/` 原圖及本站分享 SVG QR。
- `docs/recommended-routes-audit.md` 六版本、六個來源 QR、逐項服務、新聞功能對照及未完成事項。

新增路線先建 POI 與來源，再以 stopIds 排序，建立獨立 variantId；支線共用 routeId 和前段 segmentId。圖卡 hotspots 使用 0–100 百分比，與 coordinates 經緯度分離。未定位用 null。服務 evidence 必須逐項填寫，未知 fee/hours/purchaseRequired/restrictions 不填推測值；只有完整現況證據才能改 verified。編輯後執行 `npm test` 與 `npm run validate`，並人工檢查原圖對位及分支。

新增分享 QR 的內容必須為 `https://momooooal.github.io/kaohsiung-harbor-run/#/run/{variantId}`，不是來源 Google 短網址。用 QR 產生工具建立 SVG 後實際解碼驗證。

### 發布

本專案為原生靜態網站，無編譯步驟。GitHub Pages 沿用 main 根目錄發布；Actions 執行 validate 與 npm test。提交並推送 main 後等 Pages 部署完成，使用正式網址重新測試子頁重新整理。一般預覽可在專案目錄執行 `python -m http.server 8784`，開啟 `http://localhost:8784/#/map`。原圖約 25 MB，只在詳情載入；後續可產生有來源註明的預覽縮圖，原圖仍需保留。

### 官方服務與入口查核資料（2026-11-25）

詳見 [路線與服務再查核](docs/route-service-verification.md)。`pois.arrival` 保存入口名稱、導航座標及精度，`venueHours` 與個別 `services.hours` 分開。`existenceVerified: true` 只表示官方有設施設置依據；仍有未公布條件時使用 `status: partial`，不得自動提升為 `verified`。`evidence` 逐筆記錄 URL、scope、checkedAt；Google 商家時段標 `kind: google-maps`，不得標成店家承諾。`nearPoiIds` 使同一份設施資料可被相關路線共用。`routeAudit` 記錄去回程、折返與來源差異；`qr.distanceObservation` 是當次 Google 規劃，不是原圖里程或實測值。

更新後執行 `npm test`、`npm run validate`、`npm run test:browser`。新增設施須檢查篩選計數、清單和標記同步、未定位地址導航，並檢查不可把場館票價當浴廁借用費。

## 友善地圖與路線圖卡（2026-11-25）

`#/map` 以六張簡短路線卡選線，`#/run/{variantId}` 舊網址保留。路線 `display` 保存民眾用的名稱、距離及特色；來源、版本差異、查核紀錄仍在原欄位。資源 `display` 是簡短入口與條件，不能將未知費用改成免費；`runnerAccessConfirmed` 尚未確認時不計算可用設施數。`canonicalPoiId` 合併同場域多份來源，圖卡熱區仍能開啟相同卡片。

路線詳情預設顯示「路線圖卡」，同區域可切換「地理地圖」。js/leaflet-route-map.js 使用既有 Leaflet 與 OpenStreetMap，切換後才載入圖磚，保留路徑、標記、篩選、定位與清單同步。Google Maps 僅保留外連導航，已移除 API 設定與載入程式。圖磚遵守瀏覽器快取，不預抓或提供離線下載，保留完整署名。使用政策：https://operations.osmfoundation.org/policies/tiles/ 。
