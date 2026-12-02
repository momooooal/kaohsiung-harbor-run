# 展覽館至泓荒之力支線的鋪面與店面

2026-12-02 核對。支線取自 `data/harbor-course.js` 的 `gymSpur`，座標雜湊為 `d880660a097edcbd519d331afab0f9db55e1f115ab112605ddff3956bf4cd3ac`。地理線由展覽館分岔到健身房街側約 847.70 公尺，3D 行進線單程 848.54 公尺。下表從分岔起算，回程經過同一位置。各相機的日期、位置、方向與採用範圍見[支線逐段紀錄](harbor-optional-paths.json)。

| 支線範圍 | 觀察與模型調整 | 可回訪的 2026 年 6 月街景 |
| --- | --- | --- |
| +230～316 公尺，成功二路東側北行至新光路 | 車道側看可辨車輛出入口的灰色硬鋪、樹穴、轉角硬鋪及短柱。分段保留種植空間，移除轉角原有的長條草面。 | [出入口向東](https://www.google.com/maps/@?api=1&map_action=pano&pano=YCPQl5CxRgvgsk0GnQ7c4w&heading=72)、[路口前回看樹穴](https://www.google.com/maps/@?api=1&map_action=pano&pano=bVloN3It6p1ah100i5YEbg&heading=70) |
| +316～480 公尺，新光路南側東行 | 保留南側種植帶與停車區，分出可見的硬鋪出入口和轉角。慢車道與中央園道位於北側。現場拍到的臨時工程圍板未列為永久構造。 | [東南轉角](https://www.google.com/maps/@?api=1&map_action=pano&pano=6OmmJNy4DeHWrbVaBv57PA&heading=160)、[車輛出入口](https://www.google.com/maps/@?api=1&map_action=pano&pano=yIkP6-Zj-IzAVb7YUPyfCQ&heading=158)、[西側過街處](https://www.google.com/maps/@?api=1&map_action=pano&pano=U6yNdw6zRmelF-Vr-t6_sw&heading=159) |
| +480～601 公尺，總館北側前庭 | 灰色鋪面從南側路緣向總館延伸，中央入口軸比兩側寬。依可見範圍調整地表，連上三條既有園路，保留兩側植栽。 | [廣場西側](https://www.google.com/maps/@?api=1&map_action=pano&pano=y7kPk7VS3hpVfi-95g8J3A&heading=158)、[中央入口軸](https://www.google.com/maps/@?api=1&map_action=pano&pano=Pl-NY0OqWmHj-GypmhJ7Vg&heading=158)、[東側回看](https://www.google.com/maps/@?api=1&map_action=pano&pano=Z_TsT1RkoMIqO8kwFnSDGA&heading=240) |
| +848 公尺，中華四路 38 號街側終點 | 東側白底「泓荒之力」招牌，深色柱後為退縮玻璃門。南側隔著一個白色開間，接到橘色 AD SPA。用兩個相機位置交會建立近似店面；門檻、室內空間及實際淨寬待量測。 | [38 號朝 65°](https://www.google.com/maps/@?api=1&map_action=pano&pano=IeTtjEhMYbf9DP5fnZn0bg&heading=65&fov=54)、[36 號朝 39°](https://www.google.com/maps/@?api=1&map_action=pano&pano=GPFtROuNFR8lNPD6E4wSKQ&heading=39&fov=54) |

地表調整的起點為北緯 22.6092755、東經 120.2997894（+230 公尺），終點為北緯 22.6108521、東經 120.3021380（+601 公尺）。原圖層從 OSM 人行道的一筆 `surface=grass` 推算整個街廓的材質。國土測繪中心正射影像可辨識道路、中央綠地、總館與前庭的相對位置，拍攝月未確認。新模型在原有地表高度 0.069 公尺畫出分段鋪面，三條總館園路在前庭內緣繼續接上。路緣、側坡和最窄處仍待量測。3D 開啟支線後，接近這裡會顯示與移動方式相符的提醒。[OSM 人行道 110041387](https://www.openstreetmap.org/way/110041387) · [總館西側園路](https://www.openstreetmap.org/way/1251524282) · [中央園路](https://www.openstreetmap.org/way/1262810688) · [東側園路](https://www.openstreetmap.org/way/1251524281) · [國土測繪中心正射影像](https://wmts.nlsc.gov.tw/wmts/PHOTO2/default/GoogleMapsCompatible/19/228325/437344)

## 場景檢視

- [從總館前方廣場開始](https://momooooal.github.io/kaohsiung-harbor-run/#/explore/run/harbor-108/from/xinguang-gym-forecourt)
- [從泓荒之力街側開始](https://momooooal.github.io/kaohsiung-harbor-run/#/explore/run/harbor-108/from/gym)
- [五組同位置、同方向的手機畫面對照](corridor-scenes/gym-spur-paving-shopfront.webp)

本機使用手機尺寸 390 × 844 的 Edge WebGL，以相同第一人稱位置、方位與關閉陰影設定，對照修改前 `ff0def2` 與本次場景。跑步模式從 +226 走過轉角至 +606.88 公尺，反向從 +607 回到 +225.92 公尺，分別記錄 366 與 331 個動畫幀。測試在起跑點就位後連續按移動鍵，將前進速度調到每秒 62 公尺，保留每幀的碰撞與障礙判斷；兩趟均無停滯或 WebGL 錯誤。軌跡、方向與起終點沿用原資料。
