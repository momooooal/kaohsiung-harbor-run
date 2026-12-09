// Confirmed facilities for the friendly map only; no 3D scene mutations.
export const harborMapFacilities=[
  {
    "poi": {
      "poiId": "taisugar-chenggong-restroom",
      "name": "台糖成功加油站公廁",
      "coordinates": [
        22.59706415,
        120.3045845
      ],
      "address": "高雄市前鎮區成功二路2-2號",
      "addressVerified": true,
      "locationSource": "https://data.gov.tw/dataset/34868",
      "checkedAt": "2026-12-09",
      "venueSource": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212B77",
      "venueSourceType": "official",
      "venueCheckedAt": "2026-12-09",
      "mapPlaces": [
        {
          "name": "台糖成功加油站公廁",
          "infoUrl": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212B77",
          "coordinates": [
            22.59706415,
            120.3045845
          ],
          "checkedAt": "2026-12-09"
        }
      ]
    },
    "resource": {
      "resourceId": "resource-taisugar-chenggong-restroom",
      "poiId": "taisugar-chenggong-restroom",
      "routeIds": [
        "harbor-108"
      ],
      "relation": "主線人行接點可步行到達的公共廁所；不更動原路線圖卡。",
      "display": {
        "proximity": "主線旁，步行約 1 分鐘",
        "entrance": "成功二路2-2號，從加油站入口循公廁標示步行，避開加油島及車輛動線。",
        "hours": "06:30–22:30"
      },
      "services": [
        {
          "type": "toilet",
          "status": "partial",
          "existenceVerified": true,
          "runnerAccessConfirmed": true,
          "hours": "06:30–22:30",
          "fee": null,
          "purchaseRequired": false,
          "restrictions": "成功二路2-2號，從加油站入口循公廁標示步行，避開加油島及車輛動線。",
          "publicLabel": "廁所",
          "lastCheckedAt": "2026-12-09",
          "evidence": [
            {
              "kind": "official",
              "url": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212B77",
              "scope": "營業時間、地址、男女公廁及無障礙公廁",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "official",
              "url": "https://data.gov.tw/dataset/34868",
              "scope": "官方列管公廁座標，資料經 API 分頁下載",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "google-maps-walking-ui",
              "url": "https://www.google.com/maps/dir/22.5970476,120.3040679/22.5970642,120.3045845/@22.5970382,120.3017513,17z/am=t/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
              "scope": "主線接點至設施位置，Google Maps步行顯示64公尺／1分鐘；非實地步行。",
              "checkedAt": "2026-12-09"
            }
          ],
          "publicNote": "設有公共廁所，請依現場指標使用。"
        }
      ]
    },
    "routeAccessPoint": [
      22.5970476,
      120.3040679
    ],
    "accessEvidence": {
      "originCoordinates": [
        22.5970476,
        120.3040679
      ],
      "destinationCoordinates": [
        22.59706415,
        120.3045845
      ],
      "meters": 64,
      "minutes": 1,
      "method": "Google Maps 步行模式實際UI結果",
      "verifiedAt": "2026-12-09",
      "observedUrl": "https://www.google.com/maps/dir/22.5970476,120.3040679/22.5970642,120.3045845/@22.5970382,120.3017513,17z/am=t/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
      "scope": "到設施所在位置/館舍入口；未現地計時、未量測門寬坡度。"
    }
  },
  {
    "poi": {
      "poiId": "pier2-dayong-restroom",
      "name": "駁二大勇區公廁",
      "coordinates": [
        22.619941,
        120.281644
      ],
      "address": "高雄市鹽埕區大勇路1號（C5倉庫側）",
      "addressVerified": true,
      "locationSource": "https://data.gov.tw/dataset/34868",
      "checkedAt": "2026-12-09",
      "venueSource": "https://pier2.khcc.gov.tw/accessibility/",
      "venueSourceType": "official",
      "venueCheckedAt": "2026-12-09",
      "mapPlaces": [
        {
          "name": "駁二大勇區公廁",
          "infoUrl": "https://pier2.khcc.gov.tw/map",
          "coordinates": [
            22.619941,
            120.281644
          ],
          "checkedAt": "2026-12-09"
        }
      ]
    },
    "resource": {
      "resourceId": "resource-pier2-dayong-restroom",
      "poiId": "pier2-dayong-restroom",
      "routeIds": [
        "harbor-108"
      ],
      "relation": "主線人行接點可步行到達的公共廁所；不更動原路線圖卡。",
      "display": {
        "proximity": "主線旁，步行約 1 分鐘",
        "entrance": "大勇路1號，C5倉庫側；沿園區地面步道循公廁標示前往。",
        "hours": "依現場開放；園區服務時間週一至四10:00–18:00，週五至日及國定假日10:00–20:00，除夕休館。"
      },
      "services": [
        {
          "type": "toilet",
          "status": "partial",
          "existenceVerified": true,
          "runnerAccessConfirmed": true,
          "hours": "依現場開放；園區服務時間週一至四10:00–18:00，週五至日及國定假日10:00–20:00，除夕休館。",
          "fee": null,
          "purchaseRequired": false,
          "restrictions": "大勇路1號，C5倉庫側；沿園區地面步道循公廁標示前往。",
          "publicLabel": "廁所",
          "lastCheckedAt": "2026-12-09",
          "evidence": [
            {
              "kind": "official",
              "url": "https://pier2.khcc.gov.tw/accessibility/",
              "scope": "大勇/蓬萊/大義均有公共及無障礙廁所；園區服務時間",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "official",
              "url": "https://pier2.khcc.gov.tw/map",
              "scope": "官方園區圖公廁與C5地面走廊關係；另讀公開api/mapin.php",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "official",
              "url": "https://data.gov.tw/dataset/34868",
              "scope": "名冊座標",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "google-maps-walking-ui",
              "url": "https://www.google.com/maps/dir/22.619567,120.281725/22.619941,120.281644/@22.6197514,120.2791442,17z/am=t/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
              "scope": "主線接點至設施位置，Google Maps步行顯示43公尺／1分鐘；非實地步行。",
              "checkedAt": "2026-12-09"
            }
          ],
          "publicNote": "設有公共廁所，請依現場指標使用。"
        }
      ]
    },
    "routeAccessPoint": [
      22.619567,
      120.281725
    ],
    "accessEvidence": {
      "originCoordinates": [
        22.619567,
        120.281725
      ],
      "destinationCoordinates": [
        22.619941,
        120.281644
      ],
      "meters": 43,
      "minutes": 1,
      "method": "Google Maps 步行模式實際UI結果",
      "verifiedAt": "2026-12-09",
      "observedUrl": "https://www.google.com/maps/dir/22.619567,120.281725/22.619941,120.281644/@22.6197514,120.2791442,17z/am=t/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
      "scope": "到設施所在位置/館舍入口；未現地計時、未量測門寬坡度。"
    }
  },
  {
    "poi": {
      "poiId": "pier2-penglai-restroom",
      "name": "駁二蓬萊區公廁",
      "coordinates": [
        22.6204938,
        120.2778801
      ],
      "address": "高雄市鼓山區蓬萊倉庫群（B3/B4往哈瑪星側）",
      "addressVerified": true,
      "locationSource": "https://www.google.com/maps/place/%E9%A7%81%E4%BA%8C%E8%93%AC%E8%90%8A%E5%80%89%E5%BA%AB%E7%BE%A4%E5%85%AC%E5%BB%81/@22.6204938,120.2778801,17z/data=!3m1!4b1!4m6!3m5!1s0x346e0300447da43f:0x77722212805f58de!8m2!3d22.6204938!4d120.2778801!16s%2Fg%2F11xdsfzn7h?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
      "checkedAt": "2026-12-09",
      "venueSource": "https://pier2.khcc.gov.tw/accessibility/",
      "venueSourceType": "official",
      "venueCheckedAt": "2026-12-09",
      "mapPlaces": [
        {
          "name": "駁二蓬萊區公廁",
          "infoUrl": "https://www.google.com/maps/place/%E9%A7%81%E4%BA%8C%E8%93%AC%E8%90%8A%E5%80%89%E5%BA%AB%E7%BE%A4%E5%85%AC%E5%BB%81/@22.6204938,120.2778801,17z/data=!3m1!4b1!4m6!3m5!1s0x346e0300447da43f:0x77722212805f58de!8m2!3d22.6204938!4d120.2778801!16s%2Fg%2F11xdsfzn7h?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
          "coordinates": [
            22.6204938,
            120.2778801
          ],
          "checkedAt": "2026-12-09"
        }
      ]
    },
    "resource": {
      "resourceId": "resource-pier2-penglai-restroom",
      "poiId": "pier2-penglai-restroom",
      "routeIds": [
        "harbor-108"
      ],
      "relation": "主線人行接點可步行到達的公共廁所；不更動原路線圖卡。",
      "display": {
        "proximity": "主線旁，步行約 2 分鐘",
        "entrance": "蓬萊倉庫群，B3/B4往哈瑪星側的獨立公廁；依臨海新路行穿線與園區步道前往。",
        "hours": "依現場開放；園區服務時間週一至四10:00–18:00，週五至日及國定假日10:00–20:00，除夕休館。"
      },
      "services": [
        {
          "type": "toilet",
          "status": "partial",
          "existenceVerified": true,
          "runnerAccessConfirmed": true,
          "hours": "依現場開放；園區服務時間週一至四10:00–18:00，週五至日及國定假日10:00–20:00，除夕休館。",
          "fee": null,
          "purchaseRequired": false,
          "restrictions": "蓬萊倉庫群，B3/B4往哈瑪星側的獨立公廁；依臨海新路行穿線與園區步道前往。",
          "publicLabel": "廁所",
          "lastCheckedAt": "2026-12-09",
          "evidence": [
            {
              "kind": "official",
              "url": "https://pier2.khcc.gov.tw/accessibility/",
              "scope": "公共及無障礙廁所，園區服務時間",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "official",
              "url": "https://pier2.khcc.gov.tw/map",
              "scope": "地面倉庫園區與公廁關係",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "official",
              "url": "https://data.gov.tw/dataset/34868",
              "scope": "名冊座標",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "google-maps-walking-ui",
              "url": "https://www.google.com/maps/dir/22.620092,120.277376/22.6204938,120.2778801/@22.6202794,120.2751263,17z/am=t/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
              "scope": "主線接點至設施位置，Google Maps步行顯示120公尺／2分鐘；非實地步行。",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "google-maps-place-ui",
              "url": "https://www.google.com/maps/place/%E9%A7%81%E4%BA%8C%E8%93%AC%E8%90%8A%E5%80%89%E5%BA%AB%E7%BE%A4%E5%85%AC%E5%BB%81/@22.6204938,120.2778801,17z/data=!3m1!4b1!4m6!3m5!1s0x346e0300447da43f:0x77722212805f58de!8m2!3d22.6204938!4d120.2778801!16s%2Fg%2F11xdsfzn7h?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
              "scope": "公廁現有地點座標；再以官方園區互動圖確認B3/B4往哈瑪星側的獨立公廁。未採用Google單方24小時資訊。",
              "checkedAt": "2026-12-09"
            }
          ],
          "publicNote": "設有公共廁所，請依現場指標使用。"
        }
      ]
    },
    "routeAccessPoint": [
      22.620092,
      120.277376
    ],
    "accessEvidence": {
      "originCoordinates": [
        22.620092,
        120.277376
      ],
      "destinationCoordinates": [
        22.6204938,
        120.2778801
      ],
      "meters": 120,
      "minutes": 2,
      "method": "Google Maps 步行模式實際UI結果",
      "verifiedAt": "2026-12-09",
      "observedUrl": "https://www.google.com/maps/dir/22.620092,120.277376/22.6204938,120.2778801/@22.6202794,120.2751263,17z/am=t/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
      "scope": "到設施所在位置/館舍入口；未現地計時、未量測門寬坡度。"
    }
  },
  {
    "poi": {
      "poiId": "takao-museum-restroom",
      "name": "舊打狗驛故事館公廁",
      "coordinates": [
        22.62178031,
        120.27559787
      ],
      "address": "高雄市鼓山區鼓山一路32號",
      "addressVerified": true,
      "locationSource": "https://data.gov.tw/dataset/34868",
      "checkedAt": "2026-12-09",
      "venueSource": "https://data.gov.tw/dataset/34868",
      "venueSourceType": "official",
      "venueCheckedAt": "2026-12-09",
      "mapPlaces": [
        {
          "name": "舊打狗驛故事館公廁",
          "infoUrl": "https://khh.travel/zh-tw/attractions/detail/206/",
          "coordinates": [
            22.62178031,
            120.27559787
          ],
          "checkedAt": "2026-12-09"
        }
      ]
    },
    "resource": {
      "resourceId": "resource-takao-museum-restroom",
      "poiId": "takao-museum-restroom",
      "routeIds": [
        "harbor-108"
      ],
      "relation": "主線人行接點可步行到達的公共廁所；不更動原路線圖卡。",
      "display": {
        "proximity": "主線旁，步行約 1 分鐘",
        "entrance": "鼓山一路32號，從哈瑪星終點沿館旁地面步道循公廁標示前往。",
        "hours": "建議館舍開放時前往：週二至日10:00–18:00；週一休館，公廁獨立開放時段依現場。"
      },
      "services": [
        {
          "type": "toilet",
          "status": "partial",
          "existenceVerified": true,
          "runnerAccessConfirmed": true,
          "hours": "建議館舍開放時前往：週二至日10:00–18:00；週一休館，公廁獨立開放時段依現場。",
          "fee": null,
          "purchaseRequired": false,
          "restrictions": "鼓山一路32號，從哈瑪星終點沿館旁地面步道循公廁標示前往。",
          "publicLabel": "廁所",
          "lastCheckedAt": "2026-12-09",
          "evidence": [
            {
              "kind": "official",
              "url": "https://data.gov.tw/dataset/34868",
              "scope": "館名、廁所座標、男女及無障礙廁所",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "official",
              "url": "https://khh.travel/zh-tw/attractions/detail/206/",
              "scope": "哈瑪星鐵道園區設公廁與戶外步道，非廁所24h",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "official",
              "url": "https://nchdb.boch.gov.tw/assets/overview/historicalBuilding/20100729000001",
              "scope": "免費開放場館、二至日10–18",
              "checkedAt": "2026-12-09"
            },
            {
              "kind": "google-maps-walking-ui",
              "url": "https://www.google.com/maps/dir/22.621552,120.275292/22.6217803,120.2755979/@22.6217241,120.2728193,17z/am=t/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
              "scope": "主線接點至設施位置，Google Maps步行顯示37公尺／1分鐘；非實地步行。",
              "checkedAt": "2026-12-09"
            }
          ],
          "publicNote": "設有公共廁所，請依現場指標使用。"
        }
      ]
    },
    "routeAccessPoint": [
      22.621552,
      120.275292
    ],
    "accessEvidence": {
      "originCoordinates": [
        22.621552,
        120.275292
      ],
      "destinationCoordinates": [
        22.62178031,
        120.27559787
      ],
      "meters": 37,
      "minutes": 1,
      "method": "Google Maps 步行模式實際UI結果",
      "verifiedAt": "2026-12-09",
      "observedUrl": "https://www.google.com/maps/dir/22.621552,120.275292/22.6217803,120.2755979/@22.6217241,120.2728193,17z/am=t/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
      "scope": "到設施所在位置/館舍入口；未現地計時、未量測門寬坡度。"
    }
  }
];
export const harborLibraryAccess={
  "routeAccessPoint": [
    22.610782,
    120.3019166
  ],
  "entrance": "新光路61號總館；館內循1樓公廁標示前往。",
  "hours": "週二至日10:00–22:00；國定假日10:00–17:00；週一休館，特殊開休館依公告。",
  "accessEvidence": {
    "originCoordinates": [
      22.610782,
      120.3019166
    ],
    "destinationCoordinates": [
      22.610275,
      120.301783
    ],
    "meters": 52,
    "minutes": 1,
    "observedUrl": "https://www.google.com/maps/dir/22.610782,120.3019166/22.610275,120.301783/@22.6105602,120.2991198,17z/am=t/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
    "scope": "Google步行到館舍入口，不是5樓；座標反查顯示南區資源中心5F，但公廁名冊另有1樓A區紀錄，未以Google文字推定樓層。"
  },
  "sources": [
    {
      "url": "https://khh.travel/zh-tw/attractions/detail/66/",
      "scope": "公廁、地址",
      "checkedAt": "2026-12-09"
    },
    {
      "url": "https://www.ksml.edu.tw/content/index.aspx?Parser=1,3,45,27",
      "scope": "總館開館時段",
      "checkedAt": "2026-12-09"
    },
    {
      "url": "https://data.gov.tw/dataset/34868",
      "scope": "1樓A區男女及無障礙公廁E090000566/567/568",
      "checkedAt": "2026-12-09"
    }
  ]
};
