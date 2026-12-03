// Geographic coordinates are independent of the local east/south rings below.
// Polygon 7284 and June 2026 street imagery put the vehicle waiting bay
// between metres 241 and 322. Follow the pedestrian side of its inset.
export const dreamNorthWalk=[
  [22.5966671,120.3081655],[22.5963909,120.3073402],
  [22.5959506,120.3060245],[22.5959338,120.3059070],[22.5959224,120.3058184],
  [22.5957868,120.3054058],[22.5957389,120.3052900],[22.5956821,120.3051777],
  [22.5956453,120.3050679],[22.5956177,120.3050297]
];
export const dreamEastZebra=[dreamNorthWalk.at(-1),[22.5954856,120.305085],[22.5954206,120.3051116]];
function edgePairs(points){
  return new Set(points.slice(1).flatMap((b,i)=>[points[i]+'|'+b,b+'|'+points[i]]));
}
const northEdges=edgePairs(dreamNorthWalk),crossingEdges=edgePairs(dreamEastZebra);
const source='https://www.google.com/maps/@?api=1&map_action=pano&pano=MRzpEyQqRJt0SSvpcE_bkg';
const southView='https://www.google.com/maps/@?api=1&map_action=pano&pano=fNyODb8Pk_QGLMbsorPzvQ';
export function dreamAvenueAccess(a,b,fallback){
  const edge=a+'|'+b;
  if(crossingEdges.has(edge))return {...fallback,id:'dream-east-zebra',name:'成功二路東側・穿越時代大道',
    suggestedHoldModes:[],source:southView,sources:[southView,'https://www.openstreetmap.org/way/782693899','https://www.thb.gov.tw/News_Toggle.aspx?n=11537&sms=13070'],
    captured:'2026-07',checked:'2026-12-03',
    modes:{
      run:{status:'conditional',reason:'斑馬線橫過時代大道，會遇到轉彎車。',action:'到路口改走，依行人號誌通過。'},
      walk:{status:'supported',reason:'東側斑馬線連接廣場人行道和百貨前的街角。',action:'依行人號誌直行過街。'},
      bike:{status:'dismount',reason:'這段路線採用行人斑馬線。',action:'過街前下車，牽車走到對面人行道。'},
      wheelchair:{status:'unverified',reason:'兩端路緣的落差、橫坡及等候空間淨寬尚未量測。',action:'進入斑馬線前，先確認對面落腳處可通過。'},
      cane:{status:'conditional',reason:'步道與斑馬線交界有路緣，兩端高差仍待確認。',action:'過街前留意杖尖落點，預留通過時間。'}
    }};
  if(!northEdges.has(edge))return fallback;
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

// SIDEWALK_202606 7332, Chenggong 2nd Rd from the shared Shidai corner
// to Xingfa Rd. Keep the planting recesses and the taper at the next curb.
export const dreamBusKerb=[
  [1613.58,1786.32],[1612.59,1785.85],[1611.66,1784.72],[1611.16,1783.88],
  [1607.48,1776.82],[1604.20,1769.27],[1591.79,1734.26],[1579.34,1699.67],
  [1568.46,1669.57],[1556.26,1635.57],[1554.14,1629.52],[1551.87,1623.26]
];
export const dreamBusWalk={id:'dream-7332',use:'sidewalk',surface:'dreamAvenue',ring:[
  [1561.74,1619.75],[1561.06,1623.30],[1560.31,1626.14],
  [1564.87,1640.19],[1565.61,1643.62],[1566.90,1643.62],[1569.40,1648.50],
  [1569.77,1654.24],[1573.42,1658.71],[1573.32,1661.95],[1573.52,1664.64],
  [1580.73,1682.71],[1582.57,1688.00],[1584.53,1692.99],[1589.92,1709.02],
  [1590.73,1712.29],[1596.24,1724.56],[1596.27,1727.33],[1603.93,1745.96],
  [1603.77,1748.45],[1609.12,1762.01],[1610.68,1767.81],[1615.70,1779.19],
  [1617.82,1780.27],[1615.52,1786.36],[1614.67,1786.48],...dreamBusKerb
]};

// West mall plaza. Join the two June 2026 city sidewalk boundaries and the
// glass and stone buildings' ground corners. PHOTO2 supplies the courtyard
// and its pointed planting bed. This surface does not add a route or doorway.
export const mallForecourtPaving=[
  {id:'dream-west-plaza',use:'plaza',surface:'mallPlaza',grade:.067,ring:[
    ...dreamBusWalk.ring.slice(0,13).reverse(),
    [1652.39,1587.39],[1659,1600.65],[1651.5,1601.9],[1651.5,1625.1],
    [1673.7,1624.3],[1674.4,1648.6],[1653.4,1645.2],[1651,1658.1],[1595.3,1687.2]
  ]},
  {id:'dream-west-lawn',use:'planting',surface:'grass',grade:.072,ring:[
    [1600.7,1639.8],[1602.9,1638.1],[1606.4,1638],[1611.3,1639.2],
    [1616.1,1641.8],[1619.5,1644.5],[1622.2,1648.2],[1624.4,1653.1],[1625.9,1658],
    [1622.1,1656.2],[1617.7,1653.5],[1612.9,1649.7],[1605.5,1643.8]
  ]}
];
