// West side of Zhongshan 2nd Road, travelling south across both arms of
// Xinguang Road. Landings follow SIDEWALK_202606 8057, 7791 and 7822;
// the two zebra centres come from the NLSC PHOTO2 orthophoto.
// Street View: 8wUViwgowgstvlFOW8EqpA (2026-06, street side), and
// 2qDwBYoVc0VpJK1x_HR8Nw (2025-11, looking north from the south landing).
export const xinguangReturn = [
  [22.6124956,120.3048515], [22.6124881,120.3048219], [22.6124547,120.3047749],
  [22.6124262,120.3047521], [22.6124114,120.3047562],
  [22.6122876,120.3048031], [22.6122678,120.3048085], [22.6120140,120.3049023],
  [22.6119756,120.3049211], [22.6118506,120.3049654], [22.6118295,120.3049640],
  [22.6118196,120.3049479], [22.6118023,120.3048916],
  [22.6117371,120.3047928], [22.611525,120.30414]
];

// Municipal pavement bounds in scene metres; clip the long arms at the junction.
export const xinguangLandings=[
  {id:'xinguang-7791',use:'sidewalk',surface:'junctionPavers',grade:.077,ring:[
    [1519.06,-252.73],[1522.91,-254.09],[1523.97,-254.25],[1525.56,-253.84],[1526.84,-252.68],
    [1537.81,-222.45],[1537.87,-221.20],[1537.56,-220.12],[1536.93,-219.17],[1536.03,-218.46],
    [1531.97,-216.95],[1519.06,-252.73]
  ]},
  {id:'xinguang-7822',use:'sidewalk',surface:'junctionPavers',grade:.077,ring:[
    [1549.74,-201.18],[1491.00,-180.00],[1470.00,-180.00],[1470.00,-180.27],[1489.75,-187.20],
    [1543.77,-206.80],[1546.37,-207.12],[1549.87,-206.26],[1551.08,-205.62],[1552.68,-204.41],
    [1553.77,-203.44],[1554.57,-202.37],[1549.74,-201.18]
  ]},
  {id:'xinguang-8057',use:'sidewalk',surface:'junctionPavers',grade:.077,ring:[
    [1533.48,-280.00],[1533.76,-279.02],[1532.94,-276.39],[1531.67,-274.38],[1530.01,-272.77],
    [1483.14,-255.81],[1481.28,-255.76],[1479.69,-256.14],[1478.01,-257.49],[1477.15,-258.87],
    [1476.78,-259.91],[1533.48,-280.00]
  ]},
  {id:'xinguang-8513',use:'sidewalk',surface:'stationPavers',grade:.077,ring:[
    // Continue the same municipal sidewalk past both street-facing benches.
    [1509.63,-348.00],[1527.68,-297.50],[1531.70,-286.24],[1533.48,-280.00],
    [1528.09,-278.09],[1524.94,-286.61],[1502.98,-348.00],[1509.63,-348.00]
  ]},
];
