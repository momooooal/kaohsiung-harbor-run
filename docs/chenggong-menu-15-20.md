# 成功二路與新光路，harbor-108

正式站 7b654a9 的「前往沿途地點」由 1 起算。里程取 recordedLane 的 mainLengths，座標由角色位置反投影。控制點用 ID，未改 GPX、選單、導引或地理路線。

|選單|ID|主線公尺|緯度、經度|
|---|---|---:|---|
|15 成功二路・夢時代輕軌與時代大道|dreammall-track|2380.02|22.5952948,120.3047524|
|16 成功二路・台糖物流園區對側|chenggong-logistics|2651.51|22.5975985,120.3038497|
|17 成功二路西側・沿自行車道往跨河橋|chenggong-west-bridge|2779.17|22.5986804,120.3034213|
|18 經貿園區站・南端道口|c6-south-crossing|3002.35|22.6005731,120.3026763|
|19 展覽館陸側步道|exhibition|3836.60|22.6076722,120.2999708|
|20 新光路總館前廣場|xinguang-gym-forecourt|4340.22|22.6105965,120.3013309|

## 影像抽查索引

下列為可回訪的相機。方向是觀看方向，車道、輕軌及人行道各有自己的軸線。尺寸、樹冠及立面分格為近似。

- 15→16 循西側北上。[時代大道](https://www.google.com/maps/@?api=1&map_action=pano&pano=BH0xoAq8sqRppV9i0CIqcQ&heading=340) 2026-07、[步道側看](https://www.google.com/maps/@?api=1&map_action=pano&pano=J2rvPLK7vW4qtAtn_Eu-lA&heading=251)及[對街物流園區](https://www.google.com/maps/@?api=1&map_action=pano&pano=O6gT7e5uIJ7RD11QGWTSOg&heading=70) 2026-06。調整磚面、停車場開口、門廳退縮及柱列。
- 16→17 [朝東看](https://www.google.com/maps/@?api=1&map_action=pano&pano=JCgEXP3RV0szoXm0SbP6iQ&heading=70) 2026-06。物流園區北端的車行坡道、護欄、南岸轉折。
- 17→18 [成功橋向東](https://www.google.com/maps/@?api=1&map_action=pano&pano=Y2JgPYZRD6ogJ3vhp3oP4Q&heading=70)與[北岸向西](https://www.google.com/maps/@?api=1&map_action=pano&pano=_B9b9x3HQIwM-EcyCsJOYw&heading=250) 2026-06。區分步行橋、軌道與車橋，補管線、北岸槽體和邊界。15 前到 18 後在 656de0c 正式站 2342–3088 m 雙向跑測。
- 18→19 沿西側續行。[高捷 C6 位置圖](https://www.krtc.com.tw/KLRT/station_map?id=2f305cb1c2254992894470cc39ebe593)、[正勤路北側向東](https://www.google.com/maps/@?api=1&map_action=pano&pano=3UY1QjLL09rl1eH15mCmgw&heading=70)、[忠勤路向西](https://www.google.com/maps/@?api=1&map_action=pano&pano=6KN4QCQIFHRWTaMpfhU54w&heading=250)、[中鋼向東](https://www.google.com/maps/@?api=1&map_action=pano&pano=e5qgfXnuMgWsBqIr8DZWkA&heading=70) 2026-06。補陽台、退縮車口、寬階和棚架。反向鏡頭落在 2011-06、2022-02 者未作現況。[C7](https://www.google.com/maps/@?api=1&map_action=pano&pano=3lL2NivtPk0DBfyRU9475g&heading=250) 2024-10。補月台後方設備與對街候車區。[前方展望](https://www.youtube.com/watch?v=d2IqUQXCVHE&t=606s) 標示 2025-04-05，取 C5→C6 片段。[輕軌縮時](https://www.youtube.com/watch?v=cfIh5OU5zGs&t=39s) 00:42–01:05 拍攝日期不明，交叉核對月台和街廓順序。
- 19→20 [陸側朝西](https://www.google.com/maps/@?api=1&map_action=pano&pano=oWk8Vt1b3MaHhidWjTKkxg&heading=250) 2024-10、[道口向西](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIABIhCJy8o-SEqeNVWj9pZU32zq&heading=250) 2026-03、[北端向西](https://www.google.com/maps/@?api=1&map_action=pano&pano=7pEqO0HwRuw8469_VTkMgg&heading=254) 2026-06、[高雄旅遊網](https://khh.travel/zh-tw/attractions/detail/67/) 空拍及入口照片拍攝日期不明。調整桁架、門廳、車道與磚帶，保留 16.59 m 館前服務導引。北端雙桿隨緣石收退，與電箱分列。4039 m 轉角和 4081 m 電箱旁的實際路緣、通行淨寬未量測，沿用原限制。新光路南側向東，[側車道](https://www.google.com/maps/@?api=1&map_action=pano&pano=BT2NBmrPqLH_ptsGrkVchg&heading=70)及[從東回看前庭](https://www.google.com/maps/@?api=1&map_action=pano&pano=Pl-NY0OqWmHj-GypmhJ7Vg&heading=160) 2026-06。修花台與入口支撐，施工圍板後方、C7 東側整地後的立面及林蔭下的門口仍待補拍。

## 再查西側綠道與成功橋

重新從 27b67de 正式站核對上表 15–18。原始與公開 GPX 的 4,738 組經緯度相同。以點序從 1 起算，對照西臨港線步道及兩端橋台，向東橫距如下。這是定位與建模折線的差，不是實測偏差。未更動經緯度或主線里程。

- 15→16，902–996 點，東偏 0.91–3.45 m。[車道向西](https://www.google.com/maps/@?api=1&map_action=pano&pano=J2rvPLK7vW4qtAtn_Eu-lA&heading=253)、[聯絡道](https://www.google.com/maps/@?api=1&map_action=pano&pano=IXwOEimXXhZYcO4Xxw5sOg&heading=247) 2026-06。保留西側，校正淺色方磚、草地、側向車道收邊。
- 16→17，997–1042 點，東偏 1.32–3.86 m。[東向西](https://www.google.com/maps/@?api=1&map_action=pano&pano=HIlgeE07NaqZpm01BBrzOg&heading=255) 2026-06 與[西側迴車道看擋牆](https://www.google.com/maps/@?api=1&map_action=pano&pano=UmQ6hBh88MsV0LBh3punOQ&heading=90)、[水邊回看](https://www.google.com/maps/@?api=1&map_action=pano&pano=OhEyTVkwxvY3FBILYN23Kg&heading=98) 2026-07。修迴車道槽化線、低側護網及上坡。舊版 2750.30 m 站立鞋底比可見坡面高約 0.10 m，改為地面、導引和角色共用縱斷。
- 17→18，1043–1120 點，東偏 1.14–5.17 m。循獨立跨河橋，至 C6 月台南端才轉向道口。[車橋向西](https://www.google.com/maps/@?api=1&map_action=pano&pano=Y2JgPYZRD6ogJ3vhp3oP4Q&heading=262)、[北岸向西](https://www.google.com/maps/@?api=1&map_action=pano&pano=_B9b9x3HQIwM-EcyCsJOYw&heading=272)、[向東看住宅](https://www.google.com/maps/@?api=1&map_action=pano&pano=a2ynfie-g1CAEvzUuoZohA&heading=70) 2026-06。修正輕軌西股橋跨、雙重欄杆、北岸槽體重複與東側住宅高度。以[國土測繪中心 PHOTO2](https://maps.nlsc.gov.tw/)對位廠房、槽體及分棟輪廓，航拍日期不明。步道直接取景落到 2011-06，僅供固定結構對照。當前橋面細材、兩端坡度、欄杆尺寸、樹後廠房開口待查。建模高度、分格與植栽為近似。

## 兩端接合與後段

ddee1c0 正式站 WebGL 正反跑 2340–3089 m，15 前約 7 m 行穿線下有兩條窄縫，已補道口底板。18→19，[C7 西望](https://www.google.com/maps/@?api=1&map_action=pano&pano=3lL2NivtPk0DBfyRU9475g&heading=250)與同點東望 2024-10，搭配 PHOTO2，分開西側前庭、樹帶、北側草地，調整窗帶與東側候車亭退距。19→20，[新光路往東南](https://www.google.com/maps/@?api=1&map_action=pano&pano=U6yNdw6zRmelF-Vr-t6_sw&heading=155) 2026-06，補側車道口石柱、警示磚與消防栓。現況仍缺 C7 東面基地、工程圍板後入口，未推定淨寬。
