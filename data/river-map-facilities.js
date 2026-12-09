// Verified map-only service additions. Original route cards and 3D catalogs are unchanged.
export const riverMapResources={
  "central-52": {
    "facilities": [
      {
        "poi": {
          "poiId": "love-east-restroom",
          "name": "水漾愛河東岸公廁",
          "coordinates": [
            22.62385506,
            120.29037952
          ],
          "address": "高雄市前金區河東路與民生二路口",
          "addressVerified": true,
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09",
          "venueSource": "https://data.gov.tw/dataset/34868",
          "venueSourceType": "official",
          "venueCheckedAt": "2026-12-09",
          "venueHours": "依現場開放時間",
          "precision": "官方設施建檔位置；非現場量測入口"
        },
        "resource": {
          "resourceId": "resource-love-east-restroom",
          "poiId": "love-east-restroom",
          "routeIds": [
            "central-52"
          ],
          "relation": "目前中央公園線沿途或可短程步行抵達的服務點。",
          "display": {
            "entrance": "由河東路愛河東岸步道循公廁標示前往。",
            "hours": "依現場開放時間",
            "proximity": "從主線步行約 1 分鐘至設施入口。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "partial",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": "依現場開放時間",
              "fee": null,
              "publicNote": "設有公共廁所，請依現場標示使用。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "scope": "高雄市列管公廁資料；名冊編號：E070000064,E070000065",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "google-maps-walking-ui",
                  "url": "https://www.google.com/maps/dir/?api=1&origin=22.623455%2C120.290546&destination=22.62385506%2C120.29037952&travelmode=walking",
                  "scope": "Google Maps 步行顯示 52 公尺／1 分鐘；未現地計時。",
                  "checkedAt": "2026-12-09"
                }
              ]
            }
          ]
        },
        "routeAccessPoint": [
          22.623455,
          120.290546
        ],
        "accessEvidence": {
          "originCoordinates": [
            22.623455,
            120.290546
          ],
          "destination": [
            22.62385506,
            120.29037952
          ],
          "meters": 52,
          "minutes": 1,
          "method": "Google Maps 步行模式實際 UI 結果",
          "verifiedAt": "2026-12-09",
          "observedUrl": "https://www.google.com/maps/dir/?api=1&origin=22.623455%2C120.290546&destination=22.62385506%2C120.29037952&travelmode=walking",
          "scope": "Google Maps 步行模式實際 UI 結果；至設施位置或館舍入口，館內步行另計。"
        }
      },
      {
        "poi": {
          "poiId": "lee-ko-yung-library",
          "name": "李科永紀念圖書館",
          "coordinates": [
            22.625664,
            120.298451
          ],
          "address": "高雄市前金區民生二路37號",
          "addressVerified": true,
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09",
          "venueSource": "https://www.ksml.edu.tw/lib/content/index.aspx?Parser=1,82,908,902",
          "venueSourceType": "official",
          "venueCheckedAt": "2026-12-09",
          "venueHours": "週二至六 09:00–21:00；週日 09:00–17:00；週一及國定假日休館",
          "mapPlaces": [
            {
              "name": "李科永紀念圖書館",
              "coordinates": [
                22.625664,
                120.298451
              ],
              "infoUrl": "https://www.ksml.edu.tw/lib/content/index.aspx?Parser=1,82,908,902",
              "address": "高雄市前金區民生二路37號",
              "addressVerified": true
            }
          ],
          "phone": "07-261-0005",
          "precision": "官方設施建檔位置；非現場量測入口"
        },
        "resource": {
          "resourceId": "resource-lee-ko-yung-library",
          "poiId": "lee-ko-yung-library",
          "routeIds": [
            "central-52"
          ],
          "relation": "目前中央公園線沿途或可短程步行抵達的服務點。",
          "display": {
            "entrance": "由民生二路進入館舍；1 樓及 B1 等樓層設有廁所。",
            "hours": "週二至六 09:00–21:00；週日 09:00–17:00；週一及國定假日休館",
            "proximity": "從主線至館舍入口約 2 分鐘，館內步行另計。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "partial",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": "週二至六 09:00–21:00；週日 09:00–17:00；週一及國定假日休館",
              "fee": null,
              "publicNote": "設有公共廁所，請依現場標示使用。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "scope": "高雄市列管公廁資料；名冊編號：E070000130,E070000131,E070000132,E070000133,E070000134,E070000135,E070000136,E070000137,E070000138,E070000139",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "official",
                  "url": "https://www.ksml.edu.tw/lib/content/index.aspx?Parser=1,82,908,902",
                  "scope": "場所地址、開放時間與公開服務資訊",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "google-maps-walking-ui",
                  "url": "https://www.google.com/maps/dir/?api=1&origin=22.625489%2C120.297802&destination=%E9%AB%98%E9%9B%84%E5%B8%82%E6%9D%8E%E7%A7%91%E6%B0%B8%E7%B4%80%E5%BF%B5%E5%9C%96%E6%9B%B8%E9%A4%A8&travelmode=walking",
                  "scope": "Google Maps 步行顯示 130 公尺／2 分鐘；未現地計時。",
                  "checkedAt": "2026-12-09"
                }
              ]
            }
          ]
        },
        "routeAccessPoint": [
          22.625489,
          120.297802
        ],
        "accessEvidence": {
          "originCoordinates": [
            22.625489,
            120.297802
          ],
          "destination": "高雄市李科永紀念圖書館",
          "meters": 130,
          "minutes": 2,
          "method": "Google Maps 步行模式實際 UI 結果",
          "verifiedAt": "2026-12-09",
          "observedUrl": "https://www.google.com/maps/dir/?api=1&origin=22.625489%2C120.297802&destination=%E9%AB%98%E9%9B%84%E5%B8%82%E6%9D%8E%E7%A7%91%E6%B0%B8%E7%B4%80%E5%BF%B5%E5%9C%96%E6%9B%B8%E9%A4%A8&travelmode=walking",
          "scope": "Google Maps 步行模式實際 UI 結果；至設施位置或館舍入口，館內步行另計。"
        }
      },
      {
        "poi": {
          "poiId": "central-park-south-restroom",
          "name": "中央公園南側公廁",
          "coordinates": [
            22.6235614,
            120.2996238
          ],
          "address": "高雄市前金區中央公園南側（五福三路旁）",
          "addressVerified": true,
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09",
          "venueSource": "https://data.gov.tw/dataset/34868",
          "venueSourceType": "official",
          "venueCheckedAt": "2026-12-09",
          "venueHours": "依現場開放時間",
          "precision": "官方設施建檔位置；非現場量測入口"
        },
        "resource": {
          "resourceId": "resource-central-park-south-restroom",
          "poiId": "central-park-south-restroom",
          "routeIds": [
            "central-52"
          ],
          "relation": "目前中央公園線沿途或可短程步行抵達的服務點。",
          "display": {
            "entrance": "由五福三路進入中央公園南側，循公廁標示前往。",
            "hours": "依現場開放時間",
            "proximity": "從主線步行約 2 分鐘至設施入口。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "partial",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": "依現場開放時間",
              "fee": null,
              "publicNote": "設有公共廁所，請依現場標示使用。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "scope": "高雄市列管公廁資料；名冊編號：E070000081,E070000083",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "google-maps-walking-ui",
                  "url": "https://www.google.com/maps/dir/'22.62282,120.299914'/%E4%B8%AD%E5%A4%AE%E5%85%AC%E5%9C%92%E5%8D%97%E5%81%B4%E5%85%AC%E5%85%B1%E5%BB%81%E6%89%80+801%E9%AB%98%E9%9B%84%E5%B8%82%E5%89%8D%E9%87%91%E5%8D%80%E9%95%B7%E7%94%9F%E9%87%8C801/@22.6231999,120.2974117,17z/data=!3m1!4b1!4m12!4m11!1m3!2m2!1d120.299914!2d22.62282!1m5!1m1!1s0x346e04871ae34a39:0xec1a24ee7c356f9c!2m2!1d120.2997101!2d22.6235704!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
                  "scope": "Google Maps 步行顯示 130 公尺／2 分鐘；未現地計時。",
                  "checkedAt": "2026-12-09"
                }
              ]
            }
          ]
        },
        "routeAccessPoint": [
          22.62282,
          120.299914
        ],
        "accessEvidence": {
          "originCoordinates": [
            22.62282,
            120.299914
          ],
          "destination": "中央公園南側公共廁所 高雄市前金區",
          "meters": 130,
          "minutes": 2,
          "method": "Google Maps 步行模式實際 UI 結果",
          "verifiedAt": "2026-12-09",
          "observedUrl": "https://www.google.com/maps/dir/'22.62282,120.299914'/%E4%B8%AD%E5%A4%AE%E5%85%AC%E5%9C%92%E5%8D%97%E5%81%B4%E5%85%AC%E5%85%B1%E5%BB%81%E6%89%80+801%E9%AB%98%E9%9B%84%E5%B8%82%E5%89%8D%E9%87%91%E5%8D%80%E9%95%B7%E7%94%9F%E9%87%8C801/@22.6231999,120.2974117,17z/data=!3m1!4b1!4m12!4m11!1m3!2m2!1d120.299914!2d22.62282!1m5!1m1!1s0x346e04871ae34a39:0xec1a24ee7c356f9c!2m2!1d120.2997101!2d22.6235704!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
          "scope": "Google Maps 步行模式實際 UI 結果；至設施位置或館舍入口，館內步行另計。"
        }
      },
      {
        "poi": {
          "poiId": "cpc-zhongshan2-restroom",
          "name": "中油中山二路站公廁",
          "coordinates": [
            22.621827,
            120.30108
          ],
          "address": "高雄市前金區中山二路569號",
          "addressVerified": true,
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09",
          "venueSource": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=D5168",
          "venueSourceType": "official",
          "venueCheckedAt": "2026-12-09",
          "venueHours": "07:00–22:00",
          "mapPlaces": [
            {
              "name": "中油中山二路站公廁",
              "coordinates": [
                22.621827,
                120.30108
              ],
              "infoUrl": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=D5168",
              "address": "高雄市前金區中山二路569號",
              "addressVerified": true
            }
          ],
          "precision": "官方設施建檔位置；非現場量測入口"
        },
        "resource": {
          "resourceId": "resource-cpc-zhongshan2-restroom",
          "poiId": "cpc-zhongshan2-restroom",
          "routeIds": [
            "central-52"
          ],
          "relation": "目前中央公園線沿途或可短程步行抵達的服務點。",
          "display": {
            "entrance": "從新田路側前往站內公廁，請避開加油島及車輛動線。",
            "hours": "07:00–22:00",
            "proximity": "從主線步行約 2 分鐘至設施入口。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "partial",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": "07:00–22:00",
              "fee": null,
              "publicNote": "設有公共廁所，請依現場標示使用。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "scope": "高雄市列管公廁資料；名冊編號：E070000125,E070000126",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "official",
                  "url": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=D5168",
                  "scope": "場所地址、開放時間與公開服務資訊",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "google-maps-walking-ui",
                  "url": "https://www.google.com/maps/dir/?api=1&origin=22.621942%2C120.301421&destination=22.621827%2C120.30108&travelmode=walking",
                  "scope": "Google Maps 步行顯示 140 公尺／2 分鐘；未現地計時。",
                  "checkedAt": "2026-12-09"
                }
              ]
            }
          ]
        },
        "routeAccessPoint": [
          22.621942,
          120.301421
        ],
        "accessEvidence": {
          "originCoordinates": [
            22.621942,
            120.301421
          ],
          "destination": [
            22.621827,
            120.30108
          ],
          "meters": 140,
          "minutes": 2,
          "method": "Google Maps 步行模式實際 UI 結果",
          "verifiedAt": "2026-12-09",
          "observedUrl": "https://www.google.com/maps/dir/?api=1&origin=22.621942%2C120.301421&destination=22.621827%2C120.30108&travelmode=walking",
          "scope": "Google Maps 步行模式實際 UI 結果；至設施位置或館舍入口，館內步行另計。"
        }
      },
      {
        "poi": {
          "poiId": "cpc-dazhong-restroom",
          "name": "中油大眾站公廁",
          "coordinates": [
            22.619736,
            120.30189
          ],
          "address": "高雄市苓雅區中山二路497號",
          "addressVerified": true,
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09",
          "venueSource": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212C34",
          "venueSourceType": "official",
          "venueCheckedAt": "2026-12-09",
          "venueHours": "24 小時營業，公廁依現場開放",
          "mapPlaces": [
            {
              "name": "中油大眾站公廁",
              "coordinates": [
                22.619736,
                120.30189
              ],
              "infoUrl": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212C34",
              "address": "高雄市苓雅區中山二路497號",
              "addressVerified": true
            }
          ],
          "precision": "官方設施建檔位置；非現場量測入口"
        },
        "resource": {
          "resourceId": "resource-cpc-dazhong-restroom",
          "poiId": "cpc-dazhong-restroom",
          "routeIds": [
            "central-52"
          ],
          "relation": "目前中央公園線沿途或可短程步行抵達的服務點。",
          "display": {
            "entrance": "由中山二路與青年二路口循公廁標示進入，避開加油島及車輛動線。",
            "hours": "24 小時營業，公廁依現場開放",
            "proximity": "從主線步行約 1 分鐘至設施入口。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "partial",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": "24 小時營業，公廁依現場開放",
              "fee": null,
              "publicNote": "設有公共廁所，請依現場標示使用。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "scope": "高雄市列管公廁資料；名冊編號：E080000123",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "official",
                  "url": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212C34",
                  "scope": "場所地址、開放時間與公開服務資訊",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "google-maps-walking-ui",
                  "url": "https://www.google.com/maps/dir/?api=1&origin=22.619669%2C120.302299&destination=%E5%8F%B0%E7%81%A3%E4%B8%AD%E6%B2%B9%E5%A4%A7%E7%9C%BE%E7%AB%99+%E9%AB%98%E9%9B%84%E4%B8%AD%E5%B1%B1%E4%BA%8C%E8%B7%AF497%E8%99%9F&travelmode=walking",
                  "scope": "Google Maps 步行顯示 88 公尺／1 分鐘；未現地計時。",
                  "checkedAt": "2026-12-09"
                }
              ]
            }
          ]
        },
        "routeAccessPoint": [
          22.619669,
          120.302299
        ],
        "accessEvidence": {
          "originCoordinates": [
            22.619669,
            120.302299
          ],
          "destination": "台灣中油大眾站 高雄中山二路497號",
          "meters": 88,
          "minutes": 1,
          "method": "Google Maps 步行模式實際 UI 結果",
          "verifiedAt": "2026-12-09",
          "observedUrl": "https://www.google.com/maps/dir/?api=1&origin=22.619669%2C120.302299&destination=%E5%8F%B0%E7%81%A3%E4%B8%AD%E6%B2%B9%E5%A4%A7%E7%9C%BE%E7%AB%99+%E9%AB%98%E9%9B%84%E4%B8%AD%E5%B1%B1%E4%BA%8C%E8%B7%AF497%E8%99%9F&travelmode=walking",
          "scope": "Google Maps 步行模式實際 UI 結果；至設施位置或館舍入口，館內步行另計。"
        }
      },
      {
        "poi": {
          "poiId": "cpc-sanduo3-restroom",
          "name": "中油三多三路站公廁",
          "coordinates": [
            22.614388,
            120.305235
          ],
          "address": "高雄市苓雅區三多三路264號",
          "addressVerified": true,
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09",
          "venueSource": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=D514F",
          "venueSourceType": "official",
          "venueCheckedAt": "2026-12-09",
          "venueHours": "07:00–22:00",
          "mapPlaces": [
            {
              "name": "中油三多三路站公廁",
              "coordinates": [
                22.614388,
                120.305235
              ],
              "infoUrl": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=D514F",
              "address": "高雄市苓雅區三多三路264號",
              "addressVerified": true
            }
          ],
          "precision": "官方設施建檔位置；非現場量測入口"
        },
        "resource": {
          "resourceId": "resource-cpc-sanduo3-restroom",
          "poiId": "cpc-sanduo3-restroom",
          "routeIds": [
            "central-52"
          ],
          "relation": "目前中央公園線沿途或可短程步行抵達的服務點。",
          "display": {
            "entrance": "沿三多三路前往站內公廁，請避開加油島及車輛動線。",
            "hours": "07:00–22:00",
            "proximity": "從主線步行約 2 分鐘至設施入口。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "partial",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": "07:00–22:00",
              "fee": null,
              "publicNote": "設有公共廁所，請依現場標示使用。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "scope": "高雄市列管公廁資料；名冊編號：E080000128,E080000129,E080000131",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "official",
                  "url": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=D514F",
                  "scope": "場所地址、開放時間與公開服務資訊",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "google-maps-walking-ui",
                  "url": "https://www.google.com/maps/dir/22.614111,120.304455/%E5%8F%B0%E7%81%A3%E4%B8%AD%E6%B2%B9+%E4%B8%89%E5%A4%9A%E4%B8%89%E8%B7%AF%E7%AB%99(%E8%87%AA%E5%8A%A9%E5%8A%A0%E6%B2%B9%EF%BC%86%E6%9F%B4%E6%B2%B9%EF%BC%86%E9%85%92%E7%B2%BE%E6%B1%BD%E6%B2%B9)(%E7%9B%B4%E7%87%9F%E7%AB%99)(%E9%99%90%E9%AB%983.8%E7%B1%B3)+802%E9%AB%98%E9%9B%84%E5%B8%82%E8%8B%93%E9%9B%85%E5%8D%80%E5%BB%A3%E6%BE%A4%E9%87%8C%E4%B8%89%E5%A4%9A%E4%B8%89%E8%B7%AF264%E8%99%9F/@22.6143527,120.3020919,17z/data=!3m1!4b1!4m9!4m8!1m0!1m5!1m1!1s0x346e037d9068bd3d:0x3f13f65d808cd79!2m2!1d120.3049957!2d22.6145221!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
                  "scope": "Google Maps 步行顯示 110 公尺／2 分鐘；未現地計時。",
                  "checkedAt": "2026-12-09"
                }
              ]
            }
          ]
        },
        "routeAccessPoint": [
          22.614111,
          120.304455
        ],
        "accessEvidence": {
          "originCoordinates": [
            22.614111,
            120.304455
          ],
          "destination": "台灣中油 三多三路站 高雄市苓雅區三多三路264號",
          "meters": 110,
          "minutes": 2,
          "method": "Google Maps 步行模式實際 UI 結果",
          "verifiedAt": "2026-12-09",
          "observedUrl": "https://www.google.com/maps/dir/22.614111,120.304455/%E5%8F%B0%E7%81%A3%E4%B8%AD%E6%B2%B9+%E4%B8%89%E5%A4%9A%E4%B8%89%E8%B7%AF%E7%AB%99(%E8%87%AA%E5%8A%A9%E5%8A%A0%E6%B2%B9%EF%BC%86%E6%9F%B4%E6%B2%B9%EF%BC%86%E9%85%92%E7%B2%BE%E6%B1%BD%E6%B2%B9)(%E7%9B%B4%E7%87%9F%E7%AB%99)(%E9%99%90%E9%AB%983.8%E7%B1%B3)+802%E9%AB%98%E9%9B%84%E5%B8%82%E8%8B%93%E9%9B%85%E5%8D%80%E5%BB%A3%E6%BE%A4%E9%87%8C%E4%B8%89%E5%A4%9A%E4%B8%89%E8%B7%AF264%E8%99%9F/@22.6143527,120.3020919,17z/data=!3m1!4b1!4m9!4m8!1m0!1m5!1m1!1s0x346e037d9068bd3d:0x3f13f65d808cd79!2m2!1d120.3049957!2d22.6145221!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
          "scope": "Google Maps 步行模式實際 UI 結果；至設施位置或館舍入口，館內步行另計。"
        }
      },
      {
        "poi": {
          "poiId": "kaohsiung-feds",
          "name": "高雄大遠百",
          "coordinates": [
            22.61315418,
            120.30331582
          ],
          "address": "高雄市苓雅區三多四路21號",
          "addressVerified": true,
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09",
          "venueSource": "https://www.feds.com.tw/tw/51/MallInfo?tab=floor-1F",
          "venueSourceType": "official",
          "venueCheckedAt": "2026-12-09",
          "venueHours": "週一至四 11:00–21:30；週五至日 11:00–22:00",
          "mapPlaces": [
            {
              "name": "高雄大遠百",
              "coordinates": [
                22.61315418,
                120.30331582
              ],
              "infoUrl": "https://www.feds.com.tw/tw/51/MallInfo?tab=floor-1F",
              "address": "高雄市苓雅區三多四路21號",
              "addressVerified": true
            }
          ],
          "phone": "07-972-8888",
          "precision": "官方設施建檔位置；非現場量測入口"
        },
        "resource": {
          "resourceId": "resource-kaohsiung-feds",
          "poiId": "kaohsiung-feds",
          "routeIds": [
            "central-52"
          ],
          "relation": "目前中央公園線沿途或可短程步行抵達的服務點。",
          "display": {
            "entrance": "主線旁商場，入館後循廁所及寄物櫃標示；館內步行時間另計。",
            "hours": "週一至四 11:00–21:30；週五至日 11:00–22:00",
            "proximity": "從主線至商場入口約 1 分鐘，館內步行另計。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "partial",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": "週一至四 11:00–21:30；週五至日 11:00–22:00",
              "fee": null,
              "publicNote": "設有公共廁所，請依現場標示使用。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "scope": "高雄市列管公廁資料；名冊編號：E080000070,E080000063,E080000064,E080000065,E080000066,E080000067,E080000068,E080000071,E080000072,E080000073,E080000074,E080000075,E080000076,E080000077,E080000078,E080000079,E080000080,E080000081,E080000082,E080000083,E080000084,E080000085,E080000086,E080000087,E080000088",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "official",
                  "url": "https://www.feds.com.tw/tw/51/MallInfo?tab=floor-1F",
                  "scope": "場所地址、開放時間與公開服務資訊",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "google-maps-walking-ui",
                  "url": "https://www.google.com/maps/dir/?api=1&origin=22.6134354%2C120.3047081&destination=%E9%AB%98%E9%9B%84%E5%A4%A7%E9%81%A0%E7%99%BE&travelmode=walking",
                  "scope": "Google Maps 步行顯示 31 公尺／1 分鐘；未現地計時。",
                  "checkedAt": "2026-12-09"
                }
              ]
            },
            {
              "type": "storage",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": null,
              "fee": "依現場櫃體公告",
              "publicNote": "B1 及 1 樓設有寄物櫃，使用方式與費用請依櫃體公告。請於商場營業時間存取。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://www.feds.com.tw/tw/51/MallInfo?tab=floor-1F",
                  "scope": "官方服務設施列出 B1F、1F 寄物櫃；未公布各櫃收費",
                  "checkedAt": "2026-12-09"
                }
              ]
            }
          ]
        },
        "routeAccessPoint": [
          22.6134354,
          120.3047081
        ],
        "accessEvidence": {
          "originCoordinates": [
            22.6134354,
            120.3047081
          ],
          "destination": "高雄大遠百",
          "meters": 31,
          "minutes": 1,
          "method": "Google Maps 步行模式實際 UI 結果",
          "verifiedAt": "2026-12-09",
          "observedUrl": "https://www.google.com/maps/dir/?api=1&origin=22.6134354%2C120.3047081&destination=%E9%AB%98%E9%9B%84%E5%A4%A7%E9%81%A0%E7%99%BE&travelmode=walking",
          "scope": "Google Maps 步行模式實際 UI 結果；至設施位置或館舍入口，館內步行另計。"
        }
      },
      {
        "poi": {
          "poiId": "r8",
          "name": "捷運三多商圈站 R8",
          "coordinates": [
            22.61173691,
            120.30497074
          ],
          "address": "高雄市前鎮區中山二路268號 B1",
          "addressVerified": true,
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09",
          "venueSource": "https://www.krtc.com.tw/Guide/station_info?id=9e03f422417345a3855817a39eee448d",
          "venueSourceType": "official",
          "venueCheckedAt": "2026-12-09",
          "venueHours": "依車站營運時間",
          "mapPlaces": [
            {
              "name": "捷運三多商圈站 R8",
              "coordinates": [
                22.61173691,
                120.30497074
              ],
              "infoUrl": "https://www.krtc.com.tw/Guide/station_info?id=9e03f422417345a3855817a39eee448d",
              "address": "高雄市前鎮區中山二路268號 B1",
              "addressVerified": true
            }
          ],
          "precision": "官方設施建檔位置；非現場量測入口"
        },
        "resource": {
          "resourceId": "resource-r8",
          "poiId": "r8",
          "routeIds": [
            "central-52"
          ],
          "relation": "目前中央公園線沿途或可短程步行抵達的服務點。",
          "display": {
            "entrance": "廁所、飲水機位於 B1 近 3 號出口；需電梯可依站內配置圖由 2、4 號出口進出。",
            "hours": "依車站營運時間",
            "proximity": "沿線車站；站內服務設於 B1，請依出入口指標前往。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "partial",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": "依車站營運時間",
              "fee": null,
              "publicNote": "廁所位於 B1 近 3 號出口，站內配置圖可確認位於閘門外。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "scope": "高雄市列管公廁資料；名冊編號：E090000559,E090000560,E090000561",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "official",
                  "url": "https://www.krtc.com.tw/Guide/station_info?id=9e03f422417345a3855817a39eee448d",
                  "scope": "場所地址、開放時間與公開服務資訊",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "official",
                  "url": "https://ptx.transportdata.tw/MOTC/v2/Rail/Metro/StationFacility/KRTC?$format=JSON",
                  "scope": "R8 廁所：B1 近出口 3",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "official",
                  "url": "https://www.krtc.com.tw/Guide/station_plan?id=9e03f422417345a3855817a39eee448d",
                  "scope": "官方樓層圖：廁所與出入口、閘門位置",
                  "checkedAt": "2026-12-09"
                }
              ]
            },
            {
              "type": "water",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": null,
              "fee": "免費",
              "publicNote": "飲水機位於 B1 近 3 號出口，請自備水瓶。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://ptx.transportdata.tw/MOTC/v2/Rail/Metro/StationFacility/KRTC?$format=JSON",
                  "scope": "官方 StationFacility：R8 飲水機位於 B1 層近出口 3；資料更新 2026-12-09，源更新 2026-05-04",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "project-owner-correction",
                  "checkedAt": "2026-11-27",
                  "note": "網站維護者提供：捷運飲水免費；迪卡儂亞灣店廁所在入門左手邊，不需進入賣場或消費；公共場所公廁免費。非本次實地查核。"
                }
              ]
            },
            {
              "type": "storage",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": null,
              "fee": "20 元／2 小時起",
              "publicNote": "B1 近 3、4 號出口設有付費置物櫃：中格 20 元／2 小時、大格 40 元／2 小時，不足 2 小時以 2 小時計。其他櫃位依現場公告。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://www.krtc.com.tw/Service/convenient_service_more?id=6351b132e7144cebbc23ddf0fd2bbc06",
                  "scope": "官方紅線置物櫃表：R8 B1 近出口 3、4 電子置物櫃；近出口 5、6 的商店內亦有櫃位",
                  "checkedAt": "2026-12-09"
                }
              ]
            },
            {
              "type": "transit",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": null,
              "fee": "依搭乘區間票價",
              "publicNote": "捷運紅線三多商圈站，班次及營運時間請查看高捷車站資訊。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://www.krtc.com.tw/Guide/station_info?id=9e03f422417345a3855817a39eee448d",
                  "scope": "官方 R8 車站資訊與首末班車",
                  "checkedAt": "2026-12-09"
                }
              ],
              "publicLabel": "捷運"
            }
          ]
        },
        "routeAccessPoint": [
          22.61185,
          120.30493
        ],
        "accessEvidence": null
      }
    ],
    "updates": [
      {
        "poiId": "r9",
        "resourceId": "facility-r9",
        "poi": {
          "publicGuide": {
            "label": "車站設施與出口",
            "url": "https://www.krtc.com.tw/Guide/station_info?id=6c807b0d31af47e7ab41191191b0f2d3"
          }
        },
        "resource": {
          "display": {
            "entrance": "廁所、飲水機位於 B1 近 1 號出口，請依站內指標前往。",
            "hours": "車站營運時段",
            "fee": "廁所免費；寄物每小時 10 元起。",
            "condition": "置物櫃依櫃型計費，部分最低以 2 小時計費；依現場公告。",
            "proximity": "從五福三路路口步行至車站周邊約 2 分鐘，站內步行另計。"
          },
          "services": [
            {
              "type": "water",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": null,
              "fee": "免費",
              "publicNote": "飲水機位於 B1 近 1 號出口，請自備水瓶。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://ptx.transportdata.tw/MOTC/v2/Rail/Metro/StationFacility/KRTC?$format=JSON",
                  "scope": "R9 飲水機：B1 層近出口 1；資料更新 2026-12-09",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "project-owner-correction",
                  "checkedAt": "2026-11-27",
                  "note": "網站維護者提供：捷運飲水免費；迪卡儂亞灣店廁所在入門左手邊，不需進入賣場或消費；公共場所公廁免費。非本次實地查核。"
                }
              ]
            },
            {
              "type": "transit",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "hours": null,
              "fee": "依搭乘區間票價",
              "publicNote": "捷運紅線中央公園站，班次請查看高捷車站資訊。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://www.krtc.com.tw/Guide/station_info?id=6c807b0d31af47e7ab41191191b0f2d3",
                  "scope": "官方車站資訊",
                  "checkedAt": "2026-12-09"
                }
              ],
              "publicLabel": "捷運"
            }
          ],
          "accessEvidence": {
            "originCoordinates": [
              22.6231704,
              120.3009587
            ],
            "destination": [
              22.6248174,
              120.3011362
            ],
            "meters": 180,
            "minutes": 2,
            "method": "Google Maps 步行模式實際 UI 結果",
            "verifiedAt": "2026-12-09",
            "observedUrl": "https://www.google.com/maps/dir/?api=1&origin=22.6231704%2C120.3009587&destination=22.6248174%2C120.3011362&travelmode=walking",
            "scope": "Google Maps 步行模式實際 UI 結果；至設施位置或館舍入口，館內步行另計。"
          }
        },
        "routeAccessPoint": [
          22.6231704,
          120.3009587
        ]
      }
    ],
    "accessPoints": {
      "qianjin": [
        22.625006,
        120.295216
      ],
      "r9": [
        22.6231704,
        120.3009587
      ],
      "gym": [
        22.611197458187597,
        120.30289315755216
      ]
    },
    "qianjinDisplay": {
      "proximity": "從民生二路主線步行約 2 分鐘至入口。",
      "entrance": "入口位於民生二路與自強二路口，入館後循樓層指標前往。"
    },
    "qianjinAccessEvidence": {
      "originCoordinates": [
        22.625006,
        120.295216
      ],
      "destination": "前金運動中心 高雄市大同二路61號",
      "meters": 100,
      "minutes": 2,
      "method": "Google Maps 步行模式實際 UI 結果",
      "verifiedAt": "2026-12-09",
      "observedUrl": "https://www.google.com/maps/dir/?api=1&origin=22.625006%2C120.295216&destination=%E5%89%8D%E9%87%91%E9%81%8B%E5%8B%95%E4%B8%AD%E5%BF%83+%E9%AB%98%E9%9B%84%E5%B8%82%E5%A4%A7%E5%90%8C%E4%BA%8C%E8%B7%AF61%E8%99%9F&travelmode=walking",
      "scope": "Google Maps 步行模式實際 UI 結果；至設施位置或館舍入口，館內步行另計。"
    },
    "gymDisplay": {
      "proximity": "從回程新光路主線步行約 3 分鐘至店門。",
      "entrance": "由新光路主線接點沿中華五路、中華四路前往中華四路38號，先至一樓櫃檯登記。"
    },
    "gymAccessEvidence": {
      "originCoordinates": [
        22.611197458187597,
        120.30289315755216
      ],
      "destinationCoordinates": [
        22.6124977,
        120.3027174
      ],
      "meters": 150,
      "minutes": 3,
      "method": "Google Maps 步行模式實際 UI 結果",
      "verifiedAt": "2026-12-09",
      "scope": "已用現有中央公園線的精確投影接點為起點，Google 步行顯示沿中華五路及中華四路 150 公尺／3 分鐘，至店家位置；非現地計時。",
      "observedUrl": "https://www.google.com/maps/dir/22.6111975,120.3028932/%E6%B3%93%E8%8D%92%E4%B9%8B%E5%8A%9BFitness+Studio%EF%BD%9C%E9%AB%98%E9%9B%84%E5%81%A5%E8%BA%AB%EF%BD%9C%E5%99%A8%E6%A2%B0%E7%9A%AE%E6%8B%89%E6%8F%90%E6%96%AF%EF%BD%9C%E7%91%9C%E7%8F%88+802%E9%AB%98%E9%9B%84%E5%B8%82%E8%8B%93%E9%9B%85%E5%8D%80%E6%84%8F%E8%AA%A0%E9%87%8C%E4%B8%AD%E8%8F%AF%E5%9B%9B%E8%B7%AF38%E8%99%9F/@22.6118472,120.3001385,17z/data=!3m1!4b1!4m9!4m8!1m0!1m5!1m1!1s0x346e03c498fef7b7:0x70f57b0e77513938!2m2!1d120.3027174!2d22.6124977!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D"
    }
  },
  "heart-5": {
    "facilities": [
      {
        "poi": {
          "poiId": "heart-park-b-restroom",
          "name": "三民一號公園 B 區公廁",
          "coordinates": [
            22.6515631,
            120.301731
          ],
          "address": "高雄市三民區同盟二路，愛河之心西湖西南側",
          "precision": "環境部公廁建檔位置；非已量測的門口",
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09"
        },
        "resource": {
          "resourceId": "facility-heart-park-b-restroom",
          "poiId": "heart-park-b-restroom",
          "routeIds": [
            "heart-5"
          ],
          "display": {
            "entrance": "由愛河之心西湖步道往同盟二路側公廁，循園內指標。",
            "hours": "開放時間依入口公告。",
            "proximity": "由西湖步道岔路步行約 2 分鐘。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "fee": "免費",
              "hours": null,
              "publicNote": "免費公廁，設有男、女廁及無障礙廁間。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "note": "同址男、女、無障礙公廁。官方座標為公廁建檔位置，未測量門淨寬或坡度。",
                  "checkedAt": "2026-12-09",
                  "recordIds": [
                    "E050001759",
                    "E050001760",
                    "E050001761"
                  ]
                },
                {
                  "kind": "project-owner-correction",
                  "note": "沿用既有 catalog 的 2026-11-27 專案方確認：捷運飲水免費、公共場所公廁免費。",
                  "checkedAt": "2026-11-27"
                }
              ]
            }
          ]
        },
        "routeAccessPoint": [
          22.652144,
          120.301894
        ],
        "accessEvidence": {
          "kind": "google-walking",
          "url": "https://www.google.com/maps/dir/22.652144,120.301894/22.6515631,120.301731/@22.6518864,120.299175,17z/data=!3m1!4b1!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D",
          "checkedAt": "2026-12-09",
          "walkingMeters": 120,
          "walkingMinutes": 2,
          "note": "實際操作 Google Maps 步行規劃；起訖座標在標題均被反向地理編碼為同一 YouBike 站名，但 URL 座標與畫面兩個標記不同，規劃沿公園小徑至同盟二路側。不是現場丈量。"
        },
        "evidence": [
          {
            "kind": "official",
            "url": "https://data.gov.tw/dataset/34868",
            "note": "同址男、女、無障礙公廁。官方座標為公廁建檔位置，未測量門淨寬或坡度。",
            "checkedAt": "2026-12-09",
            "recordIds": [
              "E050001759",
              "E050001760",
              "E050001761"
            ]
          },
          {
            "kind": "project-owner-correction",
            "note": "沿用既有 catalog 的 2026-11-27 專案方確認：捷運飲水免費、公共場所公廁免費。",
            "checkedAt": "2026-11-27"
          }
        ],
        "outboundOrderMeters": 770.9
      },
      {
        "poi": {
          "poiId": "huameng-station-restroom",
          "name": "中油千越華盟站公廁",
          "coordinates": [
            22.64898722,
            120.29221416
          ],
          "address": "高雄市三民區中華二路372號",
          "addressVerified": true,
          "phone": "07-3112688",
          "precision": "環境部公廁建檔位置；非門口實測",
          "locationSource": "https://data.gov.tw/dataset/34868",
          "checkedAt": "2026-12-09",
          "venueHours": "24 小時營業，公廁依現場維護公告。",
          "venueSource": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212E77",
          "venueSourceType": "official",
          "venueCheckedAt": "2026-12-09",
          "publicGuide": {
            "label": "加油站服務資訊",
            "url": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212E77"
          },
          "mapPlaces": [
            {
              "name": "中油千越華盟站",
              "coordinates": [
                22.6489358228316,
                120.292260662543
              ],
              "infoUrl": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212E77",
              "address": "高雄市三民區中華二路372號",
              "addressVerified": true
            }
          ]
        },
        "resource": {
          "resourceId": "facility-huameng-station-restroom",
          "poiId": "huameng-station-restroom",
          "routeIds": [
            "heart-5"
          ],
          "display": {
            "entrance": "中華二路與同盟二路交會處附近，進站後循廁所指標；留意進出車輛。",
            "hours": "加油站 24 小時營業；公廁依現場維護公告。",
            "proximity": "由中華二路沿線步行約 1 分鐘。"
          },
          "services": [
            {
              "type": "toilet",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "fee": "免費",
              "hours": "加油站24小時營業；公廁依現場維護公告。",
              "publicNote": "免費公廁，設有男、女廁及無障礙廁間。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212E77",
                  "note": "官方服務表列男女公廁、無障礙公廁，加油站營業時間 00:00–24:00。",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "official",
                  "url": "https://data.gov.tw/dataset/34868",
                  "note": "公廁建檔位置與中華二路372號加油站吻合。",
                  "checkedAt": "2026-12-09",
                  "recordIds": [
                    "E050001771",
                    "E050001772",
                    "E050001773"
                  ]
                },
                {
                  "kind": "project-owner-correction",
                  "note": "沿用既有 catalog 的 2026-11-27 專案方確認：捷運飲水免費、公共場所公廁免費。",
                  "checkedAt": "2026-11-27"
                }
              ]
            }
          ]
        },
        "routeAccessPoint": [
          22.649336,
          120.292222
        ],
        "accessEvidence": {
          "kind": "google-walking",
          "url": "https://www.google.com/maps/dir/?api=1&origin=22.649336,120.292222&destination=22.64898722,120.29221416&travelmode=walking",
          "checkedAt": "2026-12-09",
          "walkingMeters": 51,
          "walkingMinutes": 1,
          "note": "實際 Google Maps 步行規劃，經中華二路側人行路徑；不表示進站車道無車流。"
        },
        "evidence": [
          {
            "kind": "official",
            "url": "https://vipmbr.cpc.com.tw/mbwebs/service_store.aspx?StnID=SS6212E77",
            "note": "官方服務表列男女公廁、無障礙公廁，加油站營業時間 00:00–24:00。",
            "checkedAt": "2026-12-09"
          },
          {
            "kind": "official",
            "url": "https://data.gov.tw/dataset/34868",
            "note": "公廁建檔位置與中華二路372號加油站吻合。",
            "checkedAt": "2026-12-09",
            "recordIds": [
              "E050001771",
              "E050001772",
              "E050001773"
            ]
          },
          {
            "kind": "project-owner-correction",
            "note": "沿用既有 catalog 的 2026-11-27 專案方確認：捷運飲水免費、公共場所公廁免費。",
            "checkedAt": "2026-11-27"
          }
        ],
        "outboundOrderMeters": 2028.6
      }
    ],
    "updates": [
      {
        "poiId": "aozihdi",
        "resourceId": "official-aozihdi",
        "routeAccessPoint": [
          22.657069,
          120.303223
        ],
        "poi": {
          "publicGuide": {
            "label": "車站設施與出口",
            "url": "https://www.krtc.com.tw/Guide/station_info?id=e667c52c74cc4b0db9f7ad4b2ce53cdb"
          }
        },
        "resource": {
          "services": [
            {
              "type": "water",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "purchaseRequired": false,
              "fee": "免費",
              "hours": "車站開站時間內",
              "publicNote": "地下 1 樓近 1 號出口有飲水機；請自備水壺，依站內指標取水。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://ptx.transportdata.tw/MOTC/v2/Rail/Metro/StationFacility/KRTC?$format=JSON",
                  "note": "R13 DrinkingFountains 明列 飲水機:B1層，近出口1；SrcUpdateTime 2026-05-04，API UpdateTime 2026-12-09。",
                  "checkedAt": "2026-12-09"
                },
                {
                  "kind": "project-owner-correction",
                  "note": "沿用既有 catalog 的 2026-11-27 專案方確認：捷運飲水免費、公共場所公廁免費。",
                  "checkedAt": "2026-11-27"
                }
              ]
            },
            {
              "type": "transit",
              "publicLabel": "捷運",
              "status": "verified",
              "existenceVerified": true,
              "runnerAccessConfirmed": true,
              "publicNote": "捷運紅線；可由 1 號出口出發，輕軌 C24 可站外轉乘。",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://www.krtc.com.tw/Guide/station_info?id=e667c52c74cc4b0db9f7ad4b2ce53cdb",
                  "note": "官方車站資訊與轉乘出口。",
                  "checkedAt": "2026-12-09"
                }
              ]
            },
            {
              "type": "storage",
              "publicNote": "付費置物櫃位於地下 1 樓近 1 號與 4 號出口，依櫃型與現場公告計費。",
              "fee": "依櫃型與現場公告計費",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://www.krtc.com.tw/Service/convenient_service_more?id=6351b132e7144cebbc23ddf0fd2bbc06",
                  "note": "目前頁面更新2026-11-11；速查表列 R13-001~028 近出口1、R13-029~054 近出口4，並列出口4其他廠商櫃。PDF內印20260320，不能把頁面更新日期當表內製表日。",
                  "checkedAt": "2026-12-09"
                }
              ]
            }
          ],
          "display": {
            "entrance": "由 1 號出口進站，廁所與飲水機位於地下 1 樓近 1 號出口。",
            "condition": "補水請自備水壺；置物櫃依櫃型計費。",
            "hours": "依車站開站時間"
          }
        }
      },
      {
        "poiId": "heart",
        "resourceId": "heart-restroom",
        "resource": {
          "verificationNote": "原始證據只列公園有洗手間，座標為公園地標中心，不是廁所。改以B區具官方座標卡呈現。未找到另一間可獨立定位的公廁證據；不斷言兩者一定同一間。保留heart地標、stop、圖卡與3D。",
          "services": [
            {
              "type": "toilet",
              "runnerAccessConfirmed": false,
              "status": "unverified",
              "accessPolicy": "unlocated-facility"
            }
          ]
        }
      },
      {
        "poiId": "hakka",
        "resourceId": "facility-hakka",
        "resource": {
          "verificationNote": "官方公告展示廳2026-10-19至2027-03-31整修；地下室展覽仍開，但未確認工程動線下館內公廁借用入口。保留設施存在證據，不列為已確認可用的廁所卡。盤花河畔公廁為不同建物，不受此停用影響。",
          "services": [
            {
              "type": "toilet",
              "runnerAccessConfirmed": false,
              "status": "partial",
              "accessPolicy": "pending-current-access",
              "lastCheckedAt": "2026-12-09",
              "evidence": [
                {
                  "kind": "official",
                  "url": "https://chakcg.kcg.gov.tw/News_Content.aspx?n=2C7E843CA2745D57&s=6E2DD57CBF184045&sms=2BC46AFD92C39C8E",
                  "note": "公告更新2026-10-15。明確只有展示廳暫停，非全館/整個園區封閉。",
                  "checkedAt": "2026-12-09"
                }
              ]
            }
          ]
        }
      }
    ],
    "accessPoints": {
      "marathons-world-kaohsiung": [
        22.6557793,
        120.3031623
      ],
      "panhua-restroom": [
        22.65208634,
        120.29637694
      ]
    }
  }
};
