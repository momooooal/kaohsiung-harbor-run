// Geographic coordinates are independent of the local east/south rings below.
// Polygon 7284 and June 2026 street imagery put the vehicle waiting bay
// between metres 241 and 322. Follow the pedestrian side of its inset.
export const dreamNorthWalk=[
  [22.5966671,120.3081655],[22.5963909,120.3073402],
  [22.5959506,120.3060245],[22.5959338,120.3059070],[22.5959224,120.3058184],
  [22.5957868,120.3054058],[22.5957389,120.3052900],[22.5956821,120.3051777],
  [22.5956453,120.3050679],[22.5956177,120.3050297]
];
const northEdges=new Set(dreamNorthWalk.slice(1).flatMap((b,i)=>[
  dreamNorthWalk[i]+'|'+b,b+'|'+dreamNorthWalk[i]
]));
const source='https://www.google.com/maps/@?api=1&map_action=pano&pano=MRzpEyQqRJt0SSvpcE_bkg';
export function dreamAvenueAccess(a,b,fallback){
  if(!northEdges.has(a+'|'+b))return fallback;
  return {...fallback,id:'dream-north-avenue-walk',name:'時代大道北側廣場與停靠灣',
    suggestedHoldModes:[],source,sources:[source,'https://maps.nlsc.gov.tw/'],
    captured:'2026-06',checked:'2026-12-03',
    modes:{
      run:{status:'conditional',reason:'廣場步道經上下車處。',action:'靠廣場一側通過，遇上下車的行人請放慢。'},
      walk:{status:'supported',reason:'北側有連續鋪面，經停靠灣時，人行道隨路緣向廣場內收。',action:'沿停靠灣後方的人行道走。'},
      bike:{status:'conditional',reason:'這一段沿廣場人行道，路旁有上下車空間。',action:'建議下車牽行，禮讓行人，並依現場標誌通行。'},
      wheelchair:{status:'unverified',reason:'灣後有通道，兩端路緣高差、橫坡及樹池旁淨寬未量測。',action:'沿廣場一側走，過路口前先確認坡口。'},
      cane:{status:'conditional',reason:'停靠灣旁的路緣內縮，鋪磚間有接縫。',action:'沿灣後方走，注意杖尖與路緣。'}
    }};
}

// Kaohsiung SIDEWALK_202606. Local east/south metres for the north and south
// sides of Shidai Blvd and the west side of the Zhonghua 5th Rd crossing.
export const dreamAvenuePaving=[
  {id:'dream-6780',use:'sidewalk',surface:'dreamAvenue',ring:[
    [1862.49,1434.81],[1864.3,1434.18],[1865.61,1434.45],[1878.72,1471.55],
    [1878.31,1473.38],[1876.96,1474.66],[1865.63,1478.7],[1863.1,1469.7],
    [1867.81,1468.03],[1857.82,1439.78],[1863.6,1437.83]
  ]},
  {id:'dream-7284',use:'sidewalk',surface:'dreamAvenue',ring:[
    [1865.63,1478.7],[1856.56,1482.47],[1841.02,1488.08],[1643.19,1558.48],
    [1625.78,1561.59],[1579.82,1577.89],[1577.61,1578.91],[1564.55,1586.48],
    [1546.24,1593.17],[1543.4,1593.28],[1540.88,1592.42],[1528.11,1557.53],
    [1536.78,1554.17],[1546.34,1580.61],[1548.79,1582.7],[1644.87,1548.67],
    [1646.7,1545.37],[1648.34,1543.06],[1652.87,1538.42],[1656.17,1542.95],
    [1678.92,1526.59],[1677.81,1525.01],[1685.82,1520.6],[1694.1,1516.71],
    [1706.96,1511.9],[1720.26,1508.36],[1729.29,1506.72],[1729.46,1508.58],
    [1757.43,1506.84],[1775.45,1502.08],[1850.79,1475.26],[1857.6,1472.41],
    [1863.1,1469.7]
  ]},
  {id:'dream-7333',use:'sidewalk',surface:'dreamAvenue',ring:[
    [1871.83,1509.31],[1776.57,1543.47],[1769.44,1550.21],[1772.02,1557.56],
    [1685.33,1588.39],[1682.75,1581.09],[1672.92,1580.34],[1652.39,1587.39],
    [1551.87,1623.26],[1550.39,1619.2],[1550.22,1617.45],[1550.59,1615.76],
    [1551.43,1614.3],[1552.67,1613.15],[1570.75,1606.96],[1587.16,1604.22],
    [1634.55,1587.31],[1648.84,1579.06],[1676.0,1569.39],[1695.04,1572.99],
    [1698.47,1573.14],[1701.21,1572.82],[1703.23,1572.34],[1751.84,1555.02],
    [1754.68,1553.57],[1757.15,1551.59],[1770.79,1535.63],[1868.69,1500.69]
  ]},
];
