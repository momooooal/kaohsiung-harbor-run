# 展覽館西南側的公園與 22 號碼頭

測試於 2026-12-02。主線人物從 4.698 公里穿過中油海洋天堂，往北走向展覽館海側入口，在 4.891 公里轉身沿原路返回。原版使用 `cf19be2`，對照時固定人物里程、鏡頭、畫質和視窗尺寸。維持原有正式折線及五種方式的條件。

| 人物位置 | 原來看到什麼 | 修正依據與畫面 |
| --- | --- | --- |
| 4.704 公里，公園內往西 | 舊草格磚線穿過兩塊單色地面 | 修出遊戲區與草地的分界。西側步道與碼頭仍從遊戲區前方可見。[原畫面](corridor-scenes/expo-west-junction-before.jpg) · [修改後](corridor-scenes/expo-west-junction-after.jpg) |
| 4.748 公里，回看遊戲場 | 草地上難以辨認園路與遊戲區 | 2025-11 的步行相機可見黑色安全鋪面、藍色立柱、球形護網與彩色滑梯。草地上的幾條淺色園路與樹冠依正射圖定位。[街景](https://www.google.com/maps/@?api=1&map_action=pano&pano=GdJhFpcBdQ2gh-bnTReGAQ&heading=231) · [原畫面](corridor-scenes/expo-west-garden-before.jpg) · [修改後](corridor-scenes/expo-west-garden-after.jpg) |
| 4.765 公里，往西看 22 號碼頭 | 岸邊空白、北廣場上有推算為四層的樓房 | 2020-10 的碼頭陸側影像可見架高圓形平台、細欄、臨水白欄和紅灰淺色交錯的鋪面。正射圖北側為鋪面廣場，圓形平台位於南側。舊輪廓推算的四層外牆與這個位置不符。[街景](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDC78iUvgE&heading=11) · [原畫面](corridor-scenes/expo-west-round-before.jpg) · [修改後](corridor-scenes/expo-west-round-after.jpg) |
| 4.821–4.878 公里，內港與海側入口 | 舊圖把長 568 公尺的岸線簡化為一段，忽略陸域平台前後的泊區 | 依碼頭與海岸輪廓補正水面，把陸上走廊和水上浮棧分開。停泊船形呈現泊區的用途，數量與位置為示意。[海側原畫面](corridor-scenes/expo-west-shore-before.jpg) · [海側修改後](corridor-scenes/expo-west-shore-after.jpg) · [入口回望](corridor-scenes/expo-west-north-after.jpg) |

場景平面使用 OSM 海岸線 427358204、棧橋 1136363107、海側步道 823309599、草格線 823309613。公園輪廓、樹團及圓形平台以國土測繪中心 PHOTO2 圖層比對，該處拍攝年月未確認。2022-07 園內平行步道的連續相機可側看草地和園路。遊戲場與碼頭的拍攝日期、位置、影像類型各自保留。參考圖像僅用於比對位置和外觀。台灣中油將展館南側場地列為「中油海洋天堂」。碼頭業者說明一般民眾可進入陸域；水上設施未接入人物動線。[OSM 岸線](https://www.openstreetmap.org/way/427358204) · [OSM 碼頭](https://www.openstreetmap.org/way/1136363107) · [國土測繪圖資](https://maps.nlsc.gov.tw/) · [台灣中油](https://www.cpc.com.tw/News_Content.aspx?n=28&s=69831) · [嘉信22號遊艇碼頭](https://www.pier22.com.tw/about2.php)

**仍需查核的接點**在遊戲場西北側，約 22.60617, 120.29712，往西至海側步道 22.606096, 120.29696。原線為草格磚，正射影像可辨認遊戲場邊界及其他園路。既有近期步行相機位在遊具附近，較舊的平行路、碼頭陸側相機只能看見其中一端。仍需確認該方向實際通行帶、是否有緣石或圍設、地面高差及最窄處。露台現有開放時段、泊區閘門位置及高程也未量測。

手機大小的 Edge WebGL 視窗為 478 × 820；跑步速度在測試中加快到每秒 38 公尺。順向第一人稱從 4697.60 到 4890.64 公尺，共 279 次更新。逆向第三人稱從 4891.30 到 4698.01 公尺，共 292 次更新。兩次均無阻滯、頁面例外或著色器錯誤。另一個 430 × 844 觸控視窗透過正式起步選單及兩個深層入口進入，實際定位為 4687.48 公尺（看向 215°）、4768.45 公尺（看向 250°）。未測量實體手機效能。[中油海洋天堂遊戲場旁](../#/explore/run/harbor-108/from/exhibition-park) · [22 號碼頭旁](../#/explore/run/harbor-108/from/exhibition-marina)
