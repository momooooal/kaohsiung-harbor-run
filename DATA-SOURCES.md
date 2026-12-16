# 十站連續步行的圖資

## 連續路段與橋面校正（2026 年 12 月）

- 民生二路自強二路至中華三路採用內政部國土管理署 2026 年 6 月高雄市人行道圖資，依南側三段多邊形繪製鋪面與行進線。文武二街的行人穿越線另用 OpenStreetMap 1386163105 與街景比對。光復三街4巷口維持柏油車道，兩側高差仍需現場確認。[人行道開放資料](https://data.gov.tw/dataset/58791) · [政府資料開放授權條款第 1 版](https://data.gov.tw/license) · [文武二街街景](https://www.google.com/maps/@?api=1&map_action=pano&pano=0GpU7RFIEwQ1eEsRKnbSHQ&heading=155) · [光復三街4巷街景](https://www.google.com/maps/@?api=1&map_action=pano&pano=H3oBJwVu_BKLhWGMlHq3XA&heading=160)

- 海豚步道採用 OpenStreetMap 的 [1019915767](https://www.openstreetmap.org/way/1019915767)、[1019915763](https://www.openstreetmap.org/way/1019915763)、[1019915766](https://www.openstreetmap.org/way/1019915766) 與 [1253266020](https://www.openstreetmap.org/way/1253266020)。模型依共同頂點銜接；角色只有在相同的有向或反向橋面邊上才採用其高度。步道和下層廣場分開。2025 年 11 月的上層全景和 2026 年 2 月的下層全景各有不同視野，坡度、平台高度和地面入口仍需量測。[上層鋪面與金屬欄杆](https://www.google.com/maps/@?api=1&map_action=pano&pano=kEaa44NCPKPmbV3qJ9Yqhw)
- 西湖跨湖長橋採用 [71001367](https://www.openstreetmap.org/way/71001367) 的木面步橋線形。2020 年 10 月至 2021 年 4 月的橋上影像可辨認橫向木板和白色欄杆。橋面起伏是場景近似，局部不同型式的欄板和木板現況仍待確認。東側短景觀橋另有模型。[跨湖長橋日間街景](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgICixtXtPQ)
- 展覽館南側的服務門位置依 2025 年 11 月沿外牆連續查看的側向影像。中山二路西側人行道的灰磚、植草帶、車輛出入口及路旁黃網線依 2025 年 11 月步行影像。中央公園線沿中山二路西側人行道返回新光路。自行車共用及牽行提示分路段顯示。[展覽館服務門](https://www.google.com/maps/@?api=1&map_action=pano&pano=SIHj8nOwUjmnAUfj3Lx3qw&heading=330) · [中山二路西側](https://www.google.com/maps/@?api=1&map_action=pano&pano=044HbG6WBEVu_JTZOabdFg)

十個停靠點依使用者分享的 Google 地圖行程排序。路人咖啡五號店在不同路段各經過一次。九段步行路網以 OpenStreetMap 計算，與 Google 地圖當次選路可能略有差異。

* 道路、原有建物、街道設施與部分植栽來自 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，適用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。地面場景依物件的 layer、location 與用途排除地下站體，並以開放式結構顯示有記錄的候車亭與入口。
* 補充建物外框來自 Qian Shi、Jiajun Zhu、Zhengyu Liu、Haonan Guo、Mengxi Liu、Zihong Liu、Xiaoping Liu 的 [East Asian buildings](https://doi.org/10.5281/zenodo.8174931)，經 [Overture Maps buildings 向量圖磚](https://docs.overturemaps.org/examples/overture-tiles/) 2026-11-18.0 取得，依 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 改作。僅採用標記此資料集為幾何來源的圖徵，合併分片、裁選沿線、去除重疊與侵入步行線的外框，再投影並取整至本地座標。檔案為 data/walking-infill.js 及 data/route-infill.js。後者補上推薦路線周邊街廓，近路線 4.5 公尺以內及與既有模型重疊的外框不重複建模。門窗、樓高與外牆色彩為示意。建物可能已改建。
* 壽山一帶的遠景山形來自 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，於 2026-11-25 取得。Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data courtesy of NOAA/NESDIS/NCEI. [各地形來源與授權](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。data/walking-relief.js 儲存以 75 公尺網格重新取樣的高程；建模時另行設定低地遮罩、植被色與遠景霧。此資料僅用於山景，無法判定人行道坡度。
* [高雄展覽館](https://khh.travel/zh-tw/attractions/detail/67/) 的鋼構波浪外型依公開介紹與外觀照片解讀。倉庫、庭園宿舍、路旁街屋與站口的立面參考對應路段街景。檐口、吧檯、座椅、柱距、層數與材質為原創示意建模。有定位的部分是建物外框或設施點位，精度隨來源而異。

實景參考可在遊戲下方開啟 Google 街景。遊戲使用自建模型及 README 所列 Poly Haven 材質。

## 九段步行中點的參照

2026-11-25 依各路段的累積步行長度定位中點，按前進方向檢視 Google 地圖全景。資料來源連結開啟 Google 地圖。遊戲採自建模型，保留 OSM 步行線；全景取像車道與步行線的位置有時相差數公尺。棚架尺寸、立面色彩、停放車船與攤位陳設採視覺近似，無即時營業或停泊資訊。

| 路段 | 現場參照與影像年月 | 建模參考 |
| --- | --- | --- |
| 1 | [永興街口](https://www.google.com/maps/@22.6127942,120.2983442,6a,90y,339.86h,90t/data=!3m7!1e1!3m5!1sEfTr98uWfoaHs-Mwe3SsCQ!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DEfTr98uWfoaHs-Mwe3SsCQ%26yaw%3D339.86!7i16384!8i8192)（2024-04） | 路角的鐵皮門面、洗車棚、突出式招牌、紅線及穿越線。另比對 2018 年街口夜間全景。 |
| 2 | [新光路](https://www.google.com/maps/@22.6112461,120.301297,7a,90y,71.11h,90t/data=!3m7!1e1!3m5!1sGds5dGydWjffGEr9fLpnFQ!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DGds5dGydWjffGEr9fLpnFQ%26yaw%3D71.11!7i16384!8i8192)（2026-06） | 建物下方的退縮店面、遮棚、路旁機車與植栽分隔帶。 |
| 3 | [時代大道](https://www.google.com/maps/@22.597978,120.3122343,5a,90y,249.68h,90t/data=!3m7!1e1!3m5!1sbVw4Lv_8zTxnNWzI0kHc1Q!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DbVw4Lv_8zTxnNWzI0kHc1Q%26yaw%3D249.68!7i16384!8i8192)（2026-06） | 車行大道與旁側步道的寬度差、紅色路緣、路燈及兩側林帶。 |
| 4 | [中華五路周邊步道](https://www.google.com/maps/@22.6031793,120.3042086,3a,85y,249.91h,90t/data=!3m8!1e1!3m6!1sCIABIhDFdur-VWl8xfjiJukPXmFw!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgpms-cs-s%2FAM4Q-U_6yuUSFoGXlv2fC67xeYv1LiSLBwZWnBo8wtuyA2QA0rVQK__3dcY_9bm9mnVn3mVFy81bagaJB_VsalJv022Tg7cthAwJQlv81ACdya9NRfY7dGK8tGx8PGXA4ogAKQ1M23Vlx_3P2sKe%3Dw900-h600-k-no-pi90-ya301.30278396606445-ro0-fo100!7i5760!8i2880)（2026-07） | 將使用者提供的全景旋至平視，核對粉紅磁磚住宅、鐵窗、白色橫帶及綠帶。另以鄰近林蔭帶 2017 年全景參照座椅。 |
| 5 | [昇平街139巷](https://www.google.com/maps/@22.6164415,120.29511,6a,90y,249.44h,90t/data=!3m7!1e1!3m5!1s045JovPEXZn34NB1I43c_Q!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3D045JovPEXZn34NB1I43c_Q%26yaw%3D249.44!7i16384!8i8192)（2024-08） | 彎道端牆、窗柵、雨棚、盆栽和管線。另核對轉角後的淺色鐵皮與住宅後牆。 |
| 6 | [哈瑪星鐵道綠地](https://www.google.com/maps/@22.6215164,120.2776309,5a,90y,305.54h,90t/data=!3m7!1e1!3m5!1sLTAUOTuk-_xRRuZje03zpQ!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DLTAUOTuk-_xRRuZje03zpQ%26yaw%3D305.54!7i13312!8i6656)（2011-06） | 早期影像可見步道分岔、草地、車擋與金屬棚。保留股道與草坪特徵另參照高雄旅遊網的園區介紹。 |
| 7 | [濱海一路](https://www.google.com/maps/@22.619795,120.2706177,6a,90y,260.54h,90t/data=!3m7!1e1!3m5!1sFRIgsbAXVDmXG42tZvGpMw!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DFRIgsbAXVDmXG42tZvGpMw%26yaw%3D260.54!7i16384!8i8192)（2026-06） | 沿用已建模的冰店、騎樓、渡輪站街口，作為九段中點的對照。 |
| 8 | [濱海二路](https://www.google.com/maps/@22.6216369,120.2700249,6a,90y,5.31h,90t/data=!3m7!1e1!3m5!1sKPHpCcf5OFgH0x7tHw5CJQ!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DKPHpCcf5OFgH0x7tHw5CJQ%26yaw%3D5.31!7i16384!8i8192)（2024-08） | 遊戲沿港邊步道，參照影像位於旁側車道。以水岸鋪面、遊艇、棚架和街角陽台區分港池與街屋。 |
| 9 | [臨海二路街口](https://www.google.com/maps/@22.6227516,120.2724587,6a,90y,122.15h,90t/data=!3m7!1e1!3m5!1skNBIEVTOduaf8k_GL9XfFg!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DkNBIEVTOduaf8k_GL9XfFg%26yaw%3D122.15!7i16384!8i8192)（2026-06） | 紅磚色轉角樓、騎樓、茶攤和穿越線，並參照同向前一個位置的遮陽棚及機車。 |

另參照[哈瑪星鐵道文化園區](https://khh.travel/zh-tw/attractions/detail/206/)、[高雄市海洋局鼓山漁港資料](https://kcmb.kcg.gov.tw/cp.aspx?n=12DBDF1D77EBD03A)、[昇平街轉角後方](https://www.google.com/maps/@22.6162642,120.2949242,6a,90y,249.44h,90t/data=!3m7!1e1!3m5!1st4DTXSQ2RVjMObHr5GLJ8g!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3Dt4DTXSQ2RVjMObHr5GLJ8g%26yaw%3D249.44!7i16384!8i8192)與[鄰近林蔭帶](https://www.google.com/maps/@22.6034145,120.3044739,3a,90y,249.91h,90t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgIDqxenEwwE!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgpms-cs-s%2FAM4Q-U_9GWKztZuSNpOckRkCwy9qNvN8rfDzj3ndoQ21WKsV3ab1J5FjB9ldq4x5s2Jmp6ZorvLdcMD-9mTt9GbREoxVmsLWzc1MRrQ95YYbuhS6-NJfl0Er8kyFeQ5XAsoBFHEGbUP7%3Dw900-h600-k-no-pi0-ya54.91-ro0-fo100!7i7680!8i3840)。
## 捷運出口與街口

3D 的捷運入口使用高捷公布的站名、出口編號及出口方向。座標及站體外框取自 OpenStreetMap。入口相對於幹道的位置、棚架形狀、玻璃與斜撐、前方階梯及周圍街廓參考各出口的 Google 實景。幾何、站牌圖面、門窗、家具與植栽均為自行建模。街景分別拍攝於不同年份，現況可能已變動。

| 車站 | 在街上可辨認的差異 | 核對資料 |
| --- | --- | --- |
| 哈瑪星 O1 | 1 號的高牆及磚紅色曲簷。2 號的寬平頂棚、弧形階梯、舊打狗驛與 C14 轉乘環境。 | [高捷兩個出入口](https://www.krtc.com.tw/Guide/station_info?n=O1) · [舊打狗驛文化資產](https://nchdb.boch.gov.tw/assets/overview/historicalBuilding/20100729000001) |
| 凱旋 R6 | 1 號往 C3，2 號位在另一側街角，3 號往時代大道。綠玻璃、傾斜白色端板、1 號旁獨立電梯，以及前鎮之星分岔的自行車高架橋。 | [高捷三個出入口](https://www.krtc.com.tw/Guide/station_info?n=R6) · [前鎮之星自行車橋](https://www.krtc.com.tw/Information/travel_more?id=52626547ca5640fbb822ad77cde7807a) |
| 獅甲 R7 | 1 號往國中，2 號前鎮游泳池，3 號勞工公園及獨立電梯，4 號國小街口。玻璃外側斜撐、圓接頭與白色斜棚呈現同站的建築語彙。 | [高捷四個出入口](https://www.krtc.com.tw/Guide/station_info?n=R7) |

每個出口的「對照這個出口的 Google 街景」都有獨立街面座標和朝向，記錄於 `data/station-exits.js`。街景由 Google Maps 開啟。十站步行使用原有步行線，轉入出口才進入前庭接近動線。

沿線輕軌使用 C3、C7、C8、C10、C11、C12、C13、C14 的月台外框。C11 是高架側式月台，其餘七站為地面側式月台。資料取自[高雄輕軌各站資訊](https://www.krtc.com.tw/KLRT/)與 [OpenStreetMap 貢獻者，ODbL](https://www.openstreetmap.org/copyright)。幹道與渡輪街段的地面材質、騎樓、招牌、車輛和商業陳設皆為場景表現，不能據以推定店家合作或服務狀態。

共同日光天空使用 Poly Haven 的 [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)，依 [CC0](https://polyhaven.com/license) 將 2K HDR 轉為小型 JPEG，作為天空與反光素材。街景內容由 3D 地形、建築與街道模型即時渲染。

## 六條推薦路線的 3D 場景維護（2026-11-25）

正式入口由 route-preview 建立場景，使用 recommendations 的分段幾何與地點次序。walking-city 提供港區建築、車站、既有店面和街具，route-landmarks 放置具地理定位的地標。自由探索與導覽共用地面和碰撞，模型比例為公尺。地圖圖卡座標獨立保存。

街廓來自 OpenStreetMap，見 [ODbL 署名](https://www.openstreetmap.org/copyright)。scripts/extract-street-context.py 整理路面與地物，scripts/compile-preview-clearance.cjs 從場景網格產生局部淨空修正。調整建築或路徑後須重跑淨空檢查與瀏覽器全程通行測試。

以下為六條路線各五個實際開啟的 Google Maps 街景位置，方位由北順時針算起。座標是街景相機位置，可能與步道分處道路兩側。影像只用於對照。場景的車流、樹冠、店招、窗內陳設、坡度與橋面高度仍有簡化，並非現況測量。沿路商家服務依友善地圖的文字資料為準。

| 路線 | 街景相機座標 | 朝向 | 街景拍攝年月 |
|---|---|---:|---|
| 「公民參與討論」最推薦的跑步路線 | [22.5983711, 120.3139651](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.598377,120.31397&heading=233.8&pitch=0) | 233.8° | 2026年7月 |
| 「公民參與討論」最推薦的跑步路線 | [22.605653, 120.3024683](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.605692,120.302511&heading=250.8&pitch=0) | 250.8° | 2026年6月 |
| 「公民參與討論」最推薦的跑步路線 | [22.6100133, 120.2966042](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.610049,120.296668&heading=296.8&pitch=0) | 296.8° | 2011年6月 |
| 「公民參與討論」最推薦的跑步路線 | [22.6178921, 120.2858142](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.617897,120.285799&heading=295.1&pitch=0) | 295.1° | 2020年1月 |
| 「公民參與討論」最推薦的跑步路線 | [22.6235194, 120.2709254](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.623552,120.270959&heading=120.5&pitch=0) | 120.5° | 2019年8月 |
| 港灣景觀線 | [22.6092312, 120.3025234](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.609213,120.302558&heading=250.4&pitch=0) | 250.4° | 2026年6月 |
| 港灣景觀線 | [22.604715, 120.2972713](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.604699,120.297255&heading=332.1&pitch=0) | 332.1° | 2022年7月 |
| 港灣景觀線 | [22.6116146, 120.2931335](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.611606,120.2931&heading=335.1&pitch=0) | 335.1° | 2011年6月 |
| 港灣景觀線 | [22.6117832, 120.2927658](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.611814,120.292863&heading=211.9&pitch=0) | 211.9° | 2011年6月 |
| 港灣景觀線 | [22.6105959, 120.2993306](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.610598,120.299312&heading=163.2&pitch=0) | 163.2° | 2026年6月 |
| 愛河綠園道線 | [22.611912, 120.2983191](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.611886,120.298349&heading=250.1&pitch=0) | 250.1° | 2024年10月 |
| 愛河綠園道線 | [22.6137611, 120.2915698](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.613767,120.291617&heading=11.4&pitch=0) | 11.4° | 2024年8月 |
| 愛河綠園道線 | [22.62385, 120.2901767](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.62383,120.29015&heading=345.1&pitch=0) | 345.1° | 2016年7月 |
| 愛河綠園道線 | [22.6169591, 120.2933565](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.616938,120.293384&heading=206.0&pitch=0) | 206.0° | 2025年11月 |
| 愛河綠園道線 | [22.6120099, 120.298582](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.611944,120.298531&heading=160.8&pitch=0) | 160.8° | 2026年6月 |
| 駁二大港橋線 | [22.6113153, 120.2966616](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.611327,120.296667&heading=250.8&pitch=0) | 250.8° | 2024年5月 |
| 駁二大港橋線 | [22.6167469, 120.2932892](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.616764,120.293292&heading=26.0&pitch=0) | 26.0° | 2020年10月 |
| 駁二大港橋線 | [22.6183338, 120.2847519](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.618342,120.284762&heading=295.0&pitch=0) | 295.0° | 2020年11月 |
| 駁二大港橋線 | [22.6180784, 120.2930724](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.618053,120.293016&heading=73.7&pitch=0) | 73.7° | 2025年11月 |
| 駁二大港橋線 | [22.6114383, 120.2969072](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.61141,120.296921&heading=70.1&pitch=0) | 70.1° | 2024年10月 |
| 愛河中央公園線 | [22.6100133, 120.2966042](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.610049,120.296668&heading=296.8&pitch=0) | 296.8° | 2011年6月 |
| 愛河中央公園線 | [22.6169591, 120.2933565](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.616938,120.293384&heading=292.1&pitch=0) | 292.1° | 2025年11月 |
| 愛河中央公園線 | [22.6239228, 120.2918809](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.623859,120.291862&heading=252.1&pitch=0) | 252.1° | 2026年6月 |
| 愛河中央公園線 | [22.6238832, 120.2987095](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.623751,120.298642&heading=153.0&pitch=0) | 153.0° | 2015年11月 |
| 愛河中央公園線 | [22.6124171, 120.3048259](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.612437,120.304784&heading=161.0&pitch=0) | 161.0° | 2024年10月 |
| 愛河之心願景橋線 | [22.6544123, 120.3033017](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.654321,120.303371&heading=130.1&pitch=0) | 130.1° | 2026年1月 |
| 愛河之心願景橋線 | [22.6525189, 120.3013243](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.652497,120.301332&heading=0.0&pitch=0) | 0.0° | 2024年7月 |
| 愛河之心願景橋線 | [22.6496915, 120.2894705](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.649652,120.289431&heading=284.8&pitch=0) | 284.8° | 2024年4月 |
| 愛河之心願景橋線 | [22.6510048, 120.2987292](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.651391,120.298718&heading=98.8&pitch=0) | 98.8° | 2024年7月 |
| 愛河之心願景橋線 | [22.6544274, 120.3033951](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.654525,120.303361&heading=16.7&pitch=0) | 16.7° | 2026年1月 |

### 港灣、河東路與大義倉庫的第一人稱街景

步道中心沿用 OpenStreetMap 路網。材質、樹冠輪廓、欄杆間距、店面深度及家具位置依下列影像解讀；可用服務和當日通行狀況另以現場為準。近景紋理沿用本專案已署名的鋪面、木板及樹木素材。

| 位置與方向 | 影像日期 | 用於建模的特徵 |
|---|---|---|
| [港灣景觀線水岸步道，朝 332°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.604715,120.2972713&heading=332.1&pitch=0) | 2022-07 | 曲線鋪磚步道、兩側草帶、灌木、高低植栽、座椅及分岔燈架。 |
| [河東路愛之船岸邊，朝 345°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.62385,120.2901767&heading=345.1&pitch=0) | 2016-07 | 臨水木棧道、金屬護欄、陸側樹穴、植栽與石材步道。面寬、岸面高差為視覺估計。 |
| [大義倉庫間通道，朝 295°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.6178921,120.2858142&heading=295.1&pitch=0) | 2020-01 | 舊混凝土牆、外露桁架與防撞欄、紅磚鋪面、倉庫門框和門楣。鋼架與護欄依歷史畫面示意。 |
| [近大義街口，朝 295°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.6183338,120.2847519&heading=295&pitch=0) | 2020-11 | 倉庫外牆、深色窗框與紅磚廣場至街口的交界。 |

遠景資料由 scripts/build-distant-buildings.py 整理自 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。有高度時沿用高度，有樓層時以每層 3.15 公尺換算，其餘較大建物僅以概略低層量體補足街廓。八五大樓採 [原圖外框](https://www.openstreetmap.org/way/34170948) 與六個 building:part，以各自的高度及底部高度組合兩翼、塔身、塔冠與桅桿。近景仍使用原街道模型。日照方向用於呈現物件立體感；時刻及季節未經模擬。

## 獅甲站與沿線街廓的 3D 對照（2026-11）

| 觀看位置與方向 | 畫面標示的拍攝年月 | 對應的場景 |
|---|---|---|
| [獅甲站一號出口旁的人行道，東南 145°](https://www.google.com/maps/@?api=1&map_action=pano&pano=9E6_U4yeHQuR-kiU30U7Qg&heading=145) | 2025-11 | 玻璃棚在跑者左側，校地花台與樹蔭在右側，短燈柱沿站口排列。 |
| [中山三路 43 號慢車道，東南 146°](https://www.google.com/maps/@?api=1&map_action=pano&pano=nI51e1W__6BNBf55i9T0gQ&heading=146) | 2026-06 | 用桌面 Google 地圖黃色小人進入，並開啟日期列逐項比較；此視點最新顯示 2026-06。以分隔島端、槽化線、民權二路號誌與校地紅磚牆判讀路口。 |
| [獅甲國中校門前，145°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.6051774,120.3084626&heading=145)／[同點看對街，106°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.6051774,120.3084626&heading=106) | 2024-04 | 校門車道、橘色反光車阻、紅緣石、低牆、對面辦公樓的兩層表情。 |
| [中山三路 41 號，東南 145°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.6045661,120.309017&heading=145) | 2026-06 | 靠校地的鋪面與花帶、慢車道及排水蓋。 |
| [博愛二路與龍德路，向南 171°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.6544274,120.3033951&heading=171)／[向北 16°](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=22.6544274,120.3033951&heading=16) | 2026-01 | 園藝店低棚與盆栽陳列、對角弧形廣告面。店面僅作街景。 |
| [中央公園園內，153°](https://www.google.com/maps/@?api=1&map_action=pano&pano=Yl_ZgBeFcCB3WEMJjPJZFw&heading=153) | 2015-11 | 以轉折矮花台與樹叢表現園內空間；此視角較舊，植栽現況未確認。 |

獅甲一號出口方向另見[高捷車站資訊](https://www.krtc.com.tw/Guide/station_info?id=e21de89ebb0149b59f63a0f0bf627e66)。出入口、校地、警衛室、校門車道與對街樓體分別參考 © OpenStreetMap contributors 的 [611752691](https://www.openstreetmap.org/way/611752691)、[94058607](https://www.openstreetmap.org/way/94058607)、[381691675](https://www.openstreetmap.org/way/381691675)、[381691225](https://www.openstreetmap.org/way/381691225)、[88859711](https://www.openstreetmap.org/way/88859711)。站口前約 200 公尺的 3D 導覽改沿人行道接回既有路徑。雨棚與部分全景的登錄位置有數公尺落差。路面寬度、植栽、店招與立面細部依畫面估計，由本站繪製。模型並非現場測量或即時影像。

總圖依[館方的總館建築介紹](https://www.ksml.edu.tw/mainlibrary/content/index.aspx?Parser=1%2C23%2C165%2C156)，以 7.5 公尺挑高廣場、角落支承、三至八樓西南側退縮約 5 公尺的綠地陽台區分不同立面。大港橋沿原橋面範圍設曲線護欄，索束聚至同一主塔；外觀與中段展寬另參考[高雄旅遊網](https://khh.travel/zh-tw/attractions/detail/1147/)。

### 雲端街景逐段複核

| 路段與行進方向 | 全景標示拍攝年月 | 近景模型修正 |
|---|---|---|
| [珊瑚礁群向西，264°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDO6_jCEw&heading=264) | Jul 2022 | 臨水六角鋪面、白色彎頭岸柱與垂鏈、暗色玻璃退縮至 Y 形白色柱後。 |
| [光榮碼頭往旅運中心，207°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDvnbOmPg&heading=207) | Dec 2024 | 臨水側的白管、鏈條與低車阻。陸側為遮蔭樹與紅色自行車架。 |
| [旅運中心陸側入口，323°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIC91vawFg&heading=323) | Mar 2024 | 可從量體下方看見通道。上段為直立金屬格柵，較低的東翼採深色水平百葉。 |
| [愛河之心向西，276°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIABIhAIN0uG5TlP7mfxjEkAC4q_&heading=276) | Apr 2025 | 較窄的深色步道、淺色緣石與低燈柱；步道兩側分別銜接草坡與水岸。 |

岸柱間距、欄鏈垂度、棚架高度與鋪面顏色依畫面估算。珊瑚礁群另參考[高流場館介紹](https://kpmc.com.tw/venue-info/)與[市府建築介紹](https://khh.travel/zh-tw/event/news/1939/)。2021 年凹子底站的投稿全景拍到 4 號出口，但其相片定位在 1、2 號出口附近。依高捷出口資料與 OSM 1272674316 排除此圖，未在起點加上 4 號出口雨棚。

| 路段 | 顯示的拍攝年月 | 場景對照 |
|---|---|---|
| [大港橋靠岸看橋身](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgICKpfK4lQE&heading=306) | Apr 2021 | 補上中央隆起、兩端收窄的白色造型頂棚。 |
| [旅運中心與輕軌之間](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIC91r7u-wE&heading=297) | Mar 2024 | 狹長步道旁的雙排支撐木與行道樹。 |
| [圖書館前廣場](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIABIhBVvhiCQV6C6EwV4aM8UTY_&heading=252) | May 2025 | 石板廣場上的圓形拼花、陸側樹列與燈具。 |
| [願景橋東側](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDq86DZzwE&heading=177) | Dec 2015 | 弧形白色構架、鋪磚帶與並行的紅色鋪面。 |

大港橋遮棚的長度與中央結構另參考[設計團隊作品說明](https://www.twarchitect.org.tw/works/%E5%A4%A7%E6%B8%AF%E6%A9%8B/)。願景橋視點較舊，鋪面顏色、分帶及橋拱細節僅供預覽。

另從[願景橋車道朝北的街景](https://www.google.com/maps/@?api=1&map_action=pano&pano=eCepLF6jQJ8CaZkpJobqoQ&heading=357)核對 2026 年 6 月的外觀。補上中央黃黑分隔帶、車道虛線、人行帶向車道側的白色多道護欄，以及雙拱間的斜吊桿。這個角度看得見車道及護欄，側邊人行帶的紅色鋪面仍只在較早的步道視點確認。

民生二路 201 號附近朝西南的[街景](https://www.google.com/maps/@?api=1&map_action=pano&pano=0VE5R60lOW32HoosVwtXgg&heading=252)顯示拍攝於 2026-06。將樹島與服務車道分開，以地圖上臨街的兩段建築外框接出騎樓。店內陳設與施工中的對街建物未據此推定。

## 展覽館與光榮碼頭的第一人稱路段（2026-11-26）

在 GitHub 代管的桌面 Chrome 以 Google 地圖黃色小人到達下列視點，再沿可連通的方向鍵移動。影像日期採用街景頁顯示的拍攝年月。本站模型、表面與影片均由 Three.js 繪製。

| 街景參考、觀看方向 | 拍攝年月 | 用於建模的可辨識細節 |
|---|---|---|
| [公園北行至展覽館西南角，12°](https://www.google.com/maps/@?api=1&map_action=pano&pano=YJm9EJXSXgbqa5TIXQDWmQ&heading=12) | 2025-11 | 草地旁的步道與遊具、彎燈、接近轉角時先看到大面玻璃，再見側牆的鋁板。沿四個相連視點核對。 |
| [展覽館南側，285°](https://www.google.com/maps/@?api=1&map_action=pano&pano=FWdl4th1rpYD6N71xSFR_A&heading=285) | 2025-11 | 視點沿路連通五張。外殼外凸、不規則亮暗三角鋁板、退縮的百葉與支撐、灰磚和透草磚之間的界線。 |
| [東入口，248°](https://www.google.com/maps/@?api=1&map_action=pano&pano=lrz8tMqU4ESTRgEe13h-5Q&heading=248) | 2025-11 | 從東側步行四個視點，核對兩道波浪屋檐、挑空鋼架、玻璃帷幕和中央通道。西側 2023 年空拍和偏離東入口約 70 公尺的 2017 年影像排除於入口立面比對。 |
| [鯨魚堤岸朝北，23°](https://www.google.com/maps/@?api=1&map_action=pano&pano=pxhsbeYn6kV47eujJuYEYA&heading=23) · [沿岸四個視點，26°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDvnbOxcw&heading=26) | 2025-11、2024-12 | 北行時水面、彎頭立柱、鏈條、浮橋與泊船在左，鯨魚館的寬窗、厚實淺色框與樹穴在右。 |
| [陸側朝向斜屋頂，254°](https://www.google.com/maps/@?api=1&map_action=pano&pano=hSgAeCFAZsZE1m7mwhRgTw&heading=254) · [珊瑚廣場，347°](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIC-wuTx6wE&heading=347) | 2025-11、2022-10 | 草坡朝陸側下降、欄杆與菱形小窗。進入廣場後改為水平金屬欄杆與六角鋪面。 |

展館外框來自 [OSM relation 6464911](https://www.openstreetmap.org/relation/6464911)，西入口採 [OSM 4422053364](https://www.openstreetmap.org/node/4422053364)。東西入口、中央大道、南北展廳位置另核對[場館一樓配置圖](https://storage.googleapis.com/www.taiwantradeshow.com.tw/show-menu/202609/T-07955085.pdf)。鯨魚館依六個獨立建築輪廓（OSM 444746704–444746709）及[設計團隊說明](https://www.habitech.com.tw/portfolio-item/高雄海洋文化及流行音樂中心/)建立。岸線採 [488045313](https://www.openstreetmap.org/way/488045313) 與 [33430140](https://www.openstreetmap.org/way/33430140)，港池及浮橋採 [愛河灣遊艇碼頭 A 區](https://www.openstreetmap.org/way/1137765150)及其內側碼頭資料。© OpenStreetMap contributors，ODbL。

步道中心線與岸線各自保留。棚架深度、百葉間距、植栽、遊具位置與欄柱高度依地面照片估算。窗面反光及船型為原創示意，停泊狀態並非即時資訊。

碼頭北望可見國硯兩棟弧端塔樓。原有近景與遠景重疊造成窗帶閃動，改由同一組外框呈現。高度與層數沿用 OSM [215078062](https://www.openstreetmap.org/way/215078062) 及 [215078063](https://www.openstreetmap.org/way/215078063)。

### 海邊路至鯨魚堤岸

2026-11-26 在雲端 Google Maps 使用小黃人核對海邊路 [旅運中心沿街](https://www.google.com/maps/@?api=1&map_action=pano&pano=zxau25D7UrppgC1jnI15Nw&heading=315)（2026-06），可見成排支撐木、低灌木與草地。另沿[進入堤岸的街口](https://www.google.com/maps/@?api=1&map_action=pano&pano=iFmrb1lSFQgbn-_I-ycNUg&heading=335)前進四個相連視點（2025-11），可見瀝青步道、白線、樹蔭、細白燈柱和座椅。以既有 OSM 步道頂點定位轉角；植栽及家具的間距為示意。另一個落在道路上的 2011-06 視點未用於推定現況。

### 河東路親水步道與向北街段
雲端黃色小人核對河東路地面影像。2026-06 [岸側低層量體與屋頂欄杆](https://www.google.com/maps/@?api=1&map_action=pano&pano=lb9qfdcYVUsAhLQzAlvUjw) 與 2024-10 [河東路街口](https://www.google.com/maps/@?api=1&map_action=pano&pano=W0XOinMNyOzmTOSwFrrE8A) 的車道、路側樹和直桿欄杆。地點沿既有地圖步道與道路配置；建築高度、樹距與窗格為目視估算。施工圍網、車輛與攤位不作永久設施。

獅甲站外 · [街景 2026年6月](https://www.google.com/maps/@?api=1&map_action=pano&pano=3-2qYVV4jE1F9GMh1K0k5w&heading=145)。
總館街口 · [街景 2026年6月](https://www.google.com/maps/@?api=1&map_action=pano&pano=A5FHSAbL6T0t9fx5D4kJSg&heading=342)。
河東路北段 · [街景 2024年10月](https://www.google.com/maps/@?api=1&map_action=pano&pano=uIaO72WJNNOhDCMGIPdR_Q&heading=336)。
駁二倉庫街口 · [街景 2011年6月](https://www.google.com/maps/@?api=1&map_action=pano&pano=woehfhAhzVM91Q_y8JG4Iw&heading=295)。
中央公園街廓 · [街景 2026年6月](https://www.google.com/maps/@?api=1&map_action=pano&pano=91EZLv_KuHRPK4OnHHApyQ&heading=68)。
凹子底站外 · [街景 2020年6月](https://www.google.com/maps/@?api=1&map_action=pano&pano=Dvfi-4tqUgcYwuo_275XLw&heading=169)。
本次使用上述地面視點核對道路和綠帶，物件尺寸及間距依照片估算。駁二 2011 年與凹子底 2020 年影像僅參考道路方向及固定街廓，未以舊有店招、車輛或展品推定現況。

### 六條完整動線的沿街細節

以六條推薦路線所有去回程的地理線段建立查詢範圍。scripts/compile-corridor-details.py 從既有 OpenStreetMap XML 摘錄選出地面軌道、圍牆、碼頭、球場、站牌等，按 OSM ID 去重。場景內的物件為辨識類型的原創模型，精確外觀與現況仍需現勘。建物高度優先採明列的公尺數；僅有樓層時，每層以 3.15 公尺估算。第三方圖資 © OpenStreetMap contributors (ODbL)。

全程街景比對索引為 data/corridor-viewpoints.json。每筆分開保存推薦位置、實際街景位置、影像日期與偏移；同一路段的不同方向分開記錄。2025 年 11 月旅運中心至光榮碼頭的地面視點補核輕軌草軌。沿線綠地與停車場依 OSM 面狀輪廓渲染。

### 鯨魚堤岸內側步道與分隔道路

2026-12-02 沿鯨魚堤岸內側步道連續查看七個攝於 2025-11 的地面全景，對應港灣線 S11 段內約 459–527 公尺。步道朝東北，草軌在東側，混凝土矮牆與白色直欄在西側，矮牆後方可見鯨魚館屋頂。六角塊鋪面限於此可辨識範圍，欄杆高度、間距為視覺估算。西側沿水步道另有線形。[南側向北](https://www.google.com/maps/@?api=1&map_action=pano&pano=_Mn-7VIOiSH9U-mqlHSKvw&heading=26) · [中段向西](https://www.google.com/maps/@?api=1&map_action=pano&pano=F7mHzQlYMRO2tznU9jbODg&heading=296) · [北端回望](https://www.google.com/maps/@?api=1&map_action=pano&pano=LA6kmtynaMrvKstRj0w_nA&heading=206)

場景中七條分隔道路的 42 條單向 OSM 道路，原先一律以六公尺車道建模。現在使用同名反向車道在該處的橫向間距估算瀝青範圍，以十七公尺為上限，並留出中間分隔空間。有明列寬度、不同樓層或無法配對者沿用原處理。資料與產生程式為 `data/divided-streets.js`、`scripts/build-divided-streets.mjs`；顯示寬度只用於建模。中山二路西側街廓的車道標線則限於已看過的路段。底圖向量 © OpenStreetMap contributors。[S43 街景紀錄](docs/continuous-street-review.md)

### 駁二蓬萊區至駁遊路

S20 段內約 75–267 公尺，2025-11 的相連地面視點可見窄瀝青步道、黃色斷線，草軌、低綠籬在東北側，樹帶和停車場在西南側。模型使用 OSM 步道 526535896、753276573 定位；拍攝座標與步道有約數公尺偏差。車阻與通行條件沿用通行資料。約 280–351 公尺轉為一般道路，2026-06 可見西北側草地及山牆倉庫。步道鋪面及黃虛線在路口前結束。[2025-11 步道](https://www.google.com/maps/@?api=1&map_action=pano&pano=ird8wxR7ZtEA9amYVoIZJA&heading=291) · [軌道路口](https://www.google.com/maps/@?api=1&map_action=pano&pano=Gj5d1f-9TWg3mxzFdCnuEw) · [2026-06 駁遊路](https://www.google.com/maps/@?api=1&map_action=pano&pano=SgjpEucoaVmIEGXumcBlfw)

三線近旁另有八處封閉輪廓的地面行人廣場與分隔島，沿用 OSM 對應多邊形。其中四處明列草地交通島。未標鋪材的使用中性表面，無法取得完整輪廓、跨層及屬於複合多邊形的外框不單獨填滿。產生程式為 `scripts/build-pedestrian-areas.mjs`，每筆 OSM way ID 保存於 `data/pedestrian-areas.js`。本批不改變行走線或通行判斷。

### 高雄橋東端與河東路口

[橋東南角，2024 年 4 月](https://www.google.com/maps/@?api=1&map_action=pano&pano=mESZfX2lQIiTU-J2bj6wvA&heading=298)與[面向橋的街口，2026 年 6 月](https://www.google.com/maps/@?api=1&map_action=pano&pano=Bj5o2b-vWLw9n3m5cHNdvQ&heading=250)可辨行人用的寬白紋，旁邊的自行車穿越範圍有細邊線。[橋頭東北角，2026 年 6 月](https://www.google.com/maps/@?api=1&map_action=pano&pano=gyN_NsdpM24EiHooASGUiw)補核另一側的橫街標線。三個視角未見兩組滿幅對角斑馬紋。保留 OSM 對角穿越資料 1019760730、1019760731；現場對角標線的端點、符號與號誌相位仍待確認。西側自行車帶依 1019915754，與相鄰行穿線 1019760720 分開繪製。邊線距離為目視近似。

### 市中一路與光復二街

市中一路、光復二街路口的三條行穿線依 OSM 1342652631、1342652632、1342652633，兩條道路依 267234705 及 296977682。2026-06 [街口東北側取景](https://www.google.com/maps/@?api=1&map_action=pano&pano=REy7KWZ96J-fS5ULRJCrig&heading=99)與 2024-04 [街口另一側](https://www.google.com/maps/@?api=1&map_action=pano&pano=TW7f-bq-arRupwyX3bzjAw&heading=112)可見路側號誌、停止線、樹列與車道銜接。號誌節點代表的是受燈號控制的交叉口；桿件位置依街景挪至路緣。路幅為場景近似，人行走法與無障礙淨寬仍待查核。完整觀察記於 `follow-S34-north`；2024 年 8 月吸附到五福三路的影像不作本路口依據。

### 愛河之心西岸、盤花公園及治平橋

博愛橋採 OSM 1093723500，2025 年 11 月的七個相連人行道視點可辨認西側矮座、方柱、橫欄及開放的橋頭。2024 年 4 月同盟三路序列主要拍攝車道，模型只以這些影像定位分隔島棕櫚，岸邊路況另記。逐點拍攝位置與方向見 `docs/continuous-street-review.json`。光之塔、藝術櫥窗的外形依據市府資料；塔的白色外架、觀景平台及公園硬鋪面參考 2026 年 4 月 1 日刊出的現場照片。藝術櫥窗沿用舊售票亭輪廓 OSM 1274634217，玻璃面及紅磚色平頂參考 2025 年 12 月 26 日報導中市府提供的照片。上述報導未列相機拍攝年月。[光之塔與龍骨橋介紹](https://chakcg.kcg.gov.tw/cp.aspx?n=C83F99A0744D449E) · [高雄畫刊的公園實景](https://takao.kcg.gov.tw/article/3801) · [藝術櫥窗照片](https://hakkanews.tw/2025/12/26/250318/)

龍心橋採 OSM 43103883 及輪廓 1093723498。2024 年 7 月街景可辨認車道兩側抬高的人行帶與白色斜撐。龍骨橋另採 OSM 215797520 及輪廓 1093723497，兩岸金屬梯分別為 215797502、215797510、215797511；2026 年 1 月北岸實景可辨別引橋高度、支承、岸側樓梯和白色跨河拱架。這兩座橋的車道支段及坡梯限制未變更。南岸跑線從龍骨橋引橋下方通過，模型尺寸為視覺近似。照片沒有涵蓋公廁門口最後一段。[龍心橋面](https://www.google.com/maps/@?api=1&map_action=pano&pano=k6n4DgYV-TvLOZW-yWrAiw&heading=342) · [從北岸看龍骨橋](https://www.google.com/maps/@?api=1&map_action=pano&pano=FDyg6f-p_f_kFWwNJKxUDA&heading=81) · [北側橋台](https://www.google.com/maps/@?api=1&map_action=pano&pano=A6FrEYt7J9EEet3YzGfzqw&heading=102) · [近距側面與藝術櫥窗步道照片](https://ajay.com.tw/khpanhuapark/)

治平橋橋面採 OSM 1093723496、兩側人行線 918134013／918134015。2024 年 4 月車道影像可見橫欄與實體分隔；2026 年 1 月、6 月影像補充橋南端路口、樹帶與箱體的位置。兩組相交的行穿線沿用既有路口銜接資料。橋面的車道寬度與路緣高低尚未現場量測。[橋南端朝北](https://www.google.com/maps/@?api=1&map_action=pano&pano=Sg1rRumLlqaGL9fNUJa2Hw&heading=359) · [南端路口朝東](https://www.google.com/maps/@?api=1&map_action=pano&pano=6akkIuEVvC7C4un6cVvkOg&heading=90)

### 中山路轉入新光路的兩個街廓

2026 年 12 月 2 日核對 `steady-S46`。2025 年 11 月的人行全景從中山路轉入新光路南側，S46 約 +16 至 +92 公尺可直接看入沿街商鋪，辨認捲門、退縮門廊、玻璃、棕色柱、磚面小方塊、街角轉向帶及分隔車格的樹籬。+104 至 +202 公尺逐點可見下一個街廓的灰磚、深色石材帶、花台、車行開口及退縮大樓。入口淨寬及斜度未量測，行車出入口仍須依現場狀況通過。較西邊 2026 年 6 月車道的影像只能從旁觀察。店面裝修、柱距和景觀尺度按影像近似，未登錄為跑者可用服務。[捲門與退縮門廊](https://www.google.com/maps/@?api=1&map_action=pano&pano=2Kkr72_lgeMM0uKUi3LlYg&heading=163) · [街角回望](https://www.google.com/maps/@?api=1&map_action=pano&pano=1sK30cmjIpV34e548Dt1WA&heading=70) · [過街後的花台](https://www.google.com/maps/@?api=1&map_action=pano&pano=FZ9sLBmeuOkkWOCY6uEUbA&heading=248) · [大樓前車行開口](https://www.google.com/maps/@?api=1&map_action=pano&pano=pQb_Jqfkt8ZI88l-OPK-Yg&heading=160)

地面採 [OSM 人行道 1257068167](https://www.openstreetmap.org/way/1257068167)、[穿越線 1257068166](https://www.openstreetmap.org/way/1257068166) 和[西側人行道 1257068165](https://www.openstreetmap.org/way/1257068165)。南側首層依[摩天高雄東棟](https://www.openstreetmap.org/way/229155785)、[西棟](https://www.openstreetmap.org/way/229155787)和[遠雄 The One](https://www.openstreetmap.org/way/434885024)的既有輪廓定位。© OpenStreetMap contributors，ODbL。

### 新光路總館前庭至側車道西端

2026 年 12 月 2 日檢視 `steady-S26` 的 24 個相鄰全景，拍攝於 2026 年 6 月。取景車沿側車道前進，向南側看見總館石鋪前庭與花台，向北可見修剪樹籬、分隔帶及主車道。穿越線中途留有等候島，島上可辨認設備與藍頂候車棚。較西街廓以樹籬、出入口和對側綠地區分。本次校正涵蓋 S26 約 +52 至 +249 公尺。前庭與等候島的寬度、樹間距和候車棚尺寸是目視估算。步道銜接、路緣高度和無障礙入口仍需現勘。[向南看總館前庭](https://www.google.com/maps/@?api=1&map_action=pano&pano=jiWMNEYvXhosNPE6IgPpdg&heading=160) · [側車道、行穿線與候車島](https://www.google.com/maps/@?api=1&map_action=pano&pano=U6yNdw6zRmelF-Vr-t6_sw&heading=248) · [西段街廓](https://www.google.com/maps/@?api=1&map_action=pano&pano=toWNKuPlzh3dlGEYk9qdRg&heading=248)

候車位置依 2025 年 10 月 22 日版本的 [OSM 站點 3470829696](https://www.openstreetmap.org/node/3470829696)。跑線保留原地理線形。只調整側車道與主車道的場景橫斷面、可辨認的前庭與行穿線，不將施工圍板與停車建為固定設施。© OpenStreetMap contributors，ODbL。[側車道](https://www.openstreetmap.org/way/28567451) · [主車道](https://www.openstreetmap.org/way/28567623) · [過街步行線](https://www.openstreetmap.org/way/1251524286)

### 中央公園景觀湖與北側園路

湖岸和湖心島採用 [OSM 水域關係 17059403](https://www.openstreetmap.org/relation/17059403)，資料版本為 2024 年 1 月。彩虹大橋的位置、方向及橋寬依[橋面輪廓 617203425](https://www.openstreetmap.org/way/617203425)與[步橋軸線 323772771](https://www.openstreetmap.org/way/323772771)；© OpenStreetMap contributors，ODbL。[高雄旅遊網](https://khh.travel/zh-tw/attractions/detail/336/)也記載中央公園的景觀湖。跑者沿湖岸行進，橋為岸邊可見的地標。

2026 年 12 月 2 日對照園路 2015 年 11 月的連續街景，可見北側分岔的樹蔭、岸邊灌木與遠處紅白桁架。實際相機位置及逐點連結在 `docs/continuous-street-review.json` 的 `follow-S39-entry`。樹冠、橋的拱高及桁架間距是目視近似。2026 年 6 月的街外視角無法確認園內橋況；文學館入口高差仍待現勘。

觀光局的橋上照片可見紅色箱形頂拱與平緩橋面分開起伏，內側深色扶手跟隨較低的欄杆。白色斜撐、水平橫欄與橫鋪灰褐木板依這張照片重新建模。原圖無可核實的拍攝年月，沒有用頁面更新日期代替，這次只用來核對外觀。[高雄市政府觀光局｜中央公園橋照片](https://khh.travel/Image/43433/?r=1675158842265)

### 西湖花台旁階梯與兩座步橋

2025 年 4 月從湖岸的[階梯下方](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIABIhAIN0uG5TlP7mfxjEkAC4q4&heading=113)可見兩段階梯、中段平台與水泥側牆。2025 年 11 月的[平台回望](https://www.google.com/maps/@?api=1&map_action=pano&pano=nkjAACADWkI8LIz7lNJF7A&heading=293)可辨上方花台與鋪面。「愛河之心願景橋線」去回經過同一道階梯（OSM 914568045），接 914568044 至花台。較長的木面跨湖橋（71001367）與東側較短的拱橋各自使用自己的橋面剖面。湖岸低處的小徑不承接花台高度。

2026 年 12 月 2 日依影像區分踏面、平台及兩個橋口。場景中的 1.92 公尺高差、踏面數、鋪面色彩及路幅是建模近似。草叢遮住的階梯旁路、坡度與可用淨寬仍須確認。鄰近另一處階梯（71001391）僅依路網標示建基礎輪廓。© OpenStreetMap contributors，ODbL。

### 主線臨海二路至哈瑪星

2026 年 12 月 2 日核對 S24 的 52 個連續街景位置。沿臨海二路朝東南，首末相機投影在段內 +19.6 與 +537.2 公尺。47 張為 2026 年 6 月，其餘 5 張為 2024 年 8 月。相機多在車道，觀察方向及各點年月收於 `docs/continuous-street-review.json` 的 `steady-S24`。地面路幅、立面高度及材質為場景近似。正式幾何沿部分道路中心線，街景無法連續辨認可走街側、轉角高差或捷運電梯入口。

鼓山國小、校門及校舍依 OSM 66069776、1388408941、310010753。鼓波街南側牌樓橫跨支街，鼓山長老教會的磚造門廊位於 310011039。哈瑪星站前候車區依公車站牌節點 2470169306，與捷運 1 號出口分別定位。路北為永光行（原高雄警察署，310227406），路南為鼓山郵局（310010935）。[校門前](https://www.google.com/maps/@?api=1&map_action=pano&pano=Y4d2nPvSe_IXntFOMXINVw&heading=30) · [鼓波街口](https://www.google.com/maps/@?api=1&map_action=pano&pano=nMK-80vyCGz-Q3JVGcLcBQ&heading=208) · [候車區](https://www.google.com/maps/@?api=1&map_action=pano&pano=gJUAG5TO1VwuORwerv4bJg&heading=212) · [原警察署](https://www.google.com/maps/@?api=1&map_action=pano&pano=LcCHzDrGKgppGA3ke6Vf2w&heading=32)。臨海一路至捷興二街的南側水平格柵見[2024 年 8 月側向影像](https://www.google.com/maps/@?api=1&map_action=pano&pano=OueEEd--45y_Ee-O6VAYsg&heading=208)與[2026 年 6 月街角回望](https://www.google.com/maps/@?api=1&map_action=pano&pano=geSx3_gxKR2LNAB_NPR-Vg&heading=260)。外殼與材質在程式中自行建立。© OpenStreetMap contributors，ODbL。

### 濱海二路北端的停車架與隧道口候車亭

2026 年 6 月沿濱海二路北行的六個連續車道全景可以側看港側停車架、站牌、紅色拱頂和座椅，向東可回看另一側的騎樓。建模範圍跨 S22 最後約 42 公尺及 S23 起頭的港側街角，沿兩個停車場出入口分段鋪磚。候車亭依 [OSM 1388687894](https://www.openstreetmap.org/way/1388687894)，公車站牌和自行車停放區分別依 [2835097769](https://www.openstreetmap.org/node/2835097769) 與 [8270288867](https://www.openstreetmap.org/node/8270288867)。棚架、座椅、停放架及店面近似外觀均由程式建置。這些車道影像可見港側設施，未涵蓋隧道內部；實際候車區淨寬、路緣高差與可借車數待到場確認。[停放區及港池](https://www.google.com/maps/@?api=1&map_action=pano&pano=--rFOUYmFGGk80pPsxFIfg&heading=273) · [近看拱頂與座椅](https://www.google.com/maps/@?api=1&map_action=pano&pano=XSy_JbY7itjHkCpiJPYXcw&heading=269) · [北端過街位置](https://www.google.com/maps/@?api=1&map_action=pano&pano=_dWgbFLm-NInDdE5TQ31MA&heading=340)

### 民生二路的側車道與騎樓

中央公園線 S37 的「steady-S37」在 2024 年 4 月由西往東行經側車道，段內約 +3 至 +88 公尺連續九個位置可側看南側退縮店鋪的藍、紅及棕色柱列、分段花台，以及北側樹蔭下的土面安全島。2026 年 6 月在 +110 公尺附近的車道影像可輔助辨認路口，店門高差、通行寬度與當下可騎乘位置仍未確認。場景採用自行建置的首層與近街上層、OSM 側車道 28553150、安全島 909621616 和東端建物 380341048；道路及建物輪廓依 ODbL 署名。店鋪用途、進入條件與正式人行連線均無變更。[西端正向](https://www.google.com/maps/@?api=1&map_action=pano&pano=ckY9zF93ETW5vsL8YlJyrg&heading=68) · [中段側看](https://www.google.com/maps/@?api=1&map_action=pano&pano=MF1YA-WKqT3D930__GngNQ&heading=160) · [騎樓東端](https://www.google.com/maps/@?api=1&map_action=pano&pano=_nNe4oWv_WWYm_HoH37m5Q&heading=170) · [2026 年路口](https://www.google.com/maps/@?api=1&map_action=pano&pano=0GpU7RFIEwQ1eEsRKnbSHQ&heading=240) · [側車道](https://www.openstreetmap.org/way/28553150)

### 成功二路的臨路街廓

S05 從成功橋往復興三路的逐點街景保存於 `docs/continuous-street-review.json` 的 `follow-S05-north`。[2026 年 6 月球場外側](https://www.google.com/maps/@?api=1&map_action=pano&pano=YYhtiAaQv1f4OSb_8nA_yw&heading=70)可見網圍、候車處及隔街輕軌。場地依 OSM 292137712，候車處依節點 2532281873。[2024 年 10 月街角](https://www.google.com/maps/@?api=1&map_action=pano&pano=ZAglB1XNcK7h21z3csNWdw&heading=58)及[2026 年 6 月沿街](https://www.google.com/maps/@?api=1&map_action=pano&pano=jAfWM6diZ_5RZoPIbsJU8w&heading=67)可辨兩側轉角的柱廊、退縮店面與中間巷口。街屋輪廓採 292515484、246576624，首層退縮與樓高屬目視近似。道路影像無法證明騎樓全程無階。

[成功二路 88 號取景，2026 年 6 月](https://www.google.com/maps/@?api=1&map_action=pano&pano=0HJkOhofsy_x-jYXfzCIJA&heading=61)用來定位面向道路的雨棚、階梯及前庭棕櫚。總部採 OSM 198038582；地址見[中鋼公司](https://www.csc.com.tw/csc/ch/ifo/ifo.html)。四個方筒、核心及每八層的轉折參考[建築師作品說明](https://www.krisyaoartech.com/en/projects/corporate/CHINA-STEEL-CORPORATION-HEADQUARTERS)。建築與立面材質在場景中自行繪製。總部前庭、球場與候車設施的入口通行條件仍須分別確認。

大義公園與高架之間的彎道採步道 894199893 及輕軌雙線 224343173、435657353。2026 年 6 月的 21 個連續地面街景可見公園側六角鋪面、紅色路緣、樹蔭之間的草坪及橋墩下的斜紋和花台。固定樹群、柱腳與條紋尺寸為場景近似。街景相機在車道，入口高差、活動圍設及自行車規定另需確認。[草坪與地面車道](https://www.google.com/maps/@?api=1&map_action=pano&pano=kL3NAHWyi71g03X4alg05Q&heading=228) · [西段樹蔭與橋墩](https://www.google.com/maps/@?api=1&map_action=pano&pano=ysJL4Nu1PhmLtwAl9iuz-g&heading=260)

### 盤花公園草坡礫石區

客委會中區圖 03 將座椅放在中央舞臺西側的親子遊戲區、鞦韆東側。用光之塔、廁所、中央舞臺、河岸園路 890555481、園內縱向路 215797516 及國土測繪中心 PHOTO2 對應這個區域。場景中的座椅中心距採用的河岸路線約 23 公尺；屬區內位置估算。國土測繪中心影像用於核對園區與水岸形狀，影像浮水印年分不當作拍攝日期。2026 年 4 月發布的《高雄畫刊》現場照片顯示粉色曲帶、紅色圓凳、碎石場及綠色鞦韆，照片拍攝年月未載。實際設施入口、尺寸與地面淨寬仍待現查。[客委會中區圖](https://chakcg.kcg.gov.tw/cp.aspx?n=1BFAD4B0E6E6DD7C) · [高雄畫刊現場照片](https://takao.kcg.gov.tw/article/3801) · [國土測繪圖資服務](https://maps.nlsc.gov.tw/S09SOA/homePage.action)

2026-12-02 盤花公園西段 S61／S69。兩趟沿同盟二路的箭頭序列由道路側看園區，對應 S61 段內約 99–251 公尺。2026 年 1 月的影像可辨識向路面的紅色小祠、伸出的綠色翹簷、白柱側棚及樹蔭間的空地。一處 2020 年 7 月的同路街景單獨保存。萬應公祠定位採 OpenStreetMap 節點 2937042664，西區樹冠範圍以國土測繪中心 PHOTO2 和園方西區圖交叉定位，拍攝年月未明。廟屋尺寸、樹高與株數為場景近似。河側門檻、鋪面縫、護欄及坡度仍待現查。[同盟二路向西北看廟](https://www.google.com/maps/@?api=1&map_action=pano&pano=e_Pe0f8CEGh5cTJgqIq4-A&heading=308) · [林帶東段](https://www.google.com/maps/@?api=1&map_action=pano&pano=J4rJPMHsLWa6BeKb715qkA&heading=308) · [園方分區地圖](https://chakcg.kcg.gov.tw/cp.aspx?n=1BFAD4B0E6E6DD7C) · [萬應公廟](https://www.openstreetmap.org/node/2937042664) · [國土測繪圖資服務](https://maps.nlsc.gov.tw/S09SOA/homePage.action)
### 成功二路的夢時代站與成功物流園區

主線從時代大道沿輕軌西側北行，在園區聯絡道跨軌接回成功二路。夢時代站在時代大道南側，為地面側式月台。場景用兩條獨立軌道、月台及棚架表示這個位置。3D 使用 OSM 地面軌道 1559431696、1559431698、月台 427358216、427358217、棚架 1056803916、1056803917 的平面位置。國土測繪中心 PHOTO2 可見西側大片未建土地與東側停車場，及其和時代大道的邊界；這項影像未取得拍攝年月。[高捷 C5 車站資料](https://www.krtc.com.tw/KLRT/station_info?n=C5) · [國土測繪圖資服務](https://maps.nlsc.gov.tw/S09SOA/homePage.action) · [地面軌道](https://www.openstreetmap.org/way/1559431696)

成功二路四號的台糖成功物流園區有綠色圓弧玻璃塔樓、分色直框、入口門崗及受管制的倉儲空間。使用園區外牆 205022437、台糖的園區照片與 2026 年 6 月的成功二路車道街景比對，據此建置面向西側的立面。場景尺寸是近似值。北段取景紀錄在街景清單的「gaps-S05-back」；順著成功二路拍攝的車輛和採用線在聯絡道口分開，最後三處距採用線約 15 至 39 公尺。西側自行車道的連續近景、穿越車道的安全條件、園區入口門檻仍須另查。[台糖物流園區及照片](https://www.taisugar.com.tw/Ks/CP2.aspx?n=10290) · [管理單位的門禁說明](https://www.bip.gov.tw/page.aspx?pageid=09e1da06e8cbabf2) · [路口北側街景](https://www.google.com/maps/@?api=1&map_action=pano&pano=bRruXa37zNaeCb5vBaQVUg&heading=75) · [聯絡道口南方回看](https://www.google.com/maps/@?api=1&map_action=pano&pano=HgjT8YedFfUz20wPgNXJ5Q&heading=340)

中山二路與四維三／四路的四角，使用 OSM 建物 265617143、265617139、591749170 的既有輪廓，以及國土測繪中心 PHOTO2 屋頂影像輔助定位東北角建物。三次街景操作核對柱廊、綠窗、銀行招牌、分隔島與道路面。正射影像的拍攝年月未明，近似建模尺寸不能用來判定無障礙。2025 年 11 月的西側步行影像與 2024 年 4 月、2026 年 6 月的中山路車道相機分開紀錄。[街景與模型比對](docs/siwei-junction-review.md) · [國土測繪圖資服務](https://maps.nlsc.gov.tw/) · [港都分行資訊](https://www.fubon.com/Fubon_Portal/financialholdings/gmaps/gmaps_points.jsp?map_sno=B1525310002)

## 展覽館南側的中油海洋天堂與 22 號碼頭

碼頭地面與水邊採用 OSM 427358204、1136363107，公園及海側步道採用 823309613、823309599（© OpenStreetMap contributors，ODbL）。依國土測繪中心 PHOTO2 分辨遊戲場、草地、碼頭廣場和棧橋；該處正射影像拍攝時間未確認。參考 2025 年 11 月的遊戲場影像、2022 年 7 月公園平行步道和 2020 年 10 月碼頭平台，僅以自行繪製的物件呈現。中油及碼頭業者資料用來核對設施名稱及用途。[定位、來源及未確認接點](docs/expo-west-marina-review.md)

## 成功二路的經貿園區站與正勤路南側球場

2026-12-02 對照 2026-06 成功二路車道連續街景（closeout-chenggong-mid 的第 0–21 張）、國土測繪中心 PHOTO2 與高雄捷運車站資料。西望玻璃長屏的視線落在經貿園區站，南北端可見月台與軌道。OSM 的兩個站棚 1056803918、1056803919 原按一般建物顯示為 8 公尺實心外牆；現依棚頂輪廓、月台 427358210 及 427358215 建模。東側公車候車亭按正射影像可見的短棚落位，原站點 2532281873 僅作位置參考。球場 292137712 的紅土內野集中在西南角。正射圖拍攝日期未明，最後一張不同年代的全景不併入 2026-06 的證據。人物路線靠近車道的問題仍須逐側查核。[高雄捷運 C6](https://www.krtc.com.tw/KLRT/station_info?n=C6) · [西望站棚](https://www.google.com/maps/@?api=1&map_action=pano&pano=favboW705BKP_wDuHjXtng&heading=246) · [東望候車亭](https://www.google.com/maps/@?api=1&map_action=pano&pano=YYhtiAaQv1f4OSb_8nA_yw&heading=66) · [國土測繪圖資](https://maps.nlsc.gov.tw/) · [OSM 球場](https://www.openstreetmap.org/way/292137712)

## 公民共創問卷圖表（維護對照）
《高雄友善跑步地圖問卷分析報告 v7》：調查方法 p.5；調整路線意願 p.16 表 4-3（418/494）；年齡與時段 p.30–31 表 8-2；性別與設施 p.33–34 表 8-6（女性 277、男性 214，另 3 份未納入該比較）；服務意願 p.37–38 表 9-1（494 份民眾、25 份店家）；店家類型 p.28–29；裝置使用 p.31–32；跑團優惠 p.36；含陪跑者的跑團樣本 p.53–55。座談與踩線見公民參與成果報告 p.25–26、33。百分比依各題對象計算。

## 公民共創頁面素材
活動照片取自《高雄友善跑步地圖公民參與計畫成果報告書》：sharing（圖35）、route-sharing（圖36）、workshop（圖34）、voting（圖42）、gathering（圖48）、refreshment（圖53）、finish（圖55）。第27頁的 route-votes、route-notes 同屬第一桌，shop-poster 與 public-poster 分別為第二、三桌。各桌結論依第23頁。照片記錄2026年10月26日當日活動。三組問卷比較依《高雄友善跑步地圖問卷分析報告 v7》第31、34、37–38頁。
