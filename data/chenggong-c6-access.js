// Superseded vehicle lines. Keep their restrictions if handed legacy geometry.
export const c6TrafficLines=[
  [[22.5995727,120.3033284],[22.599602,120.3033183],
   [22.5998799,120.3032113],[22.6002321,120.3030758],
   [22.6005744,120.302944],[22.6006987,120.3028962],[22.6016688,120.3025393]],
  [[22.6018728,120.3024608],[22.6025997,120.3021623],
   [22.6036041,120.3017597],[22.6036888,120.3017257]]
];
// June 2026 side views (nslNct1VuPV2pecZHwnYWA, jAfWM6diZ_5RZoPIbsJU8w,
// bPrqSvefIN8CRwlvnehYGw) place the public paving in front of the arcade.
// North of the driveway use OSM 1352985272 and its signalled crossing 1352985273.
export const c6ShopWalk=[
  [22.6018977,120.3025851],[22.6019187,120.3025763],[22.6019458,120.3025734],
  [22.6019639,120.3025559],[22.6019901,120.3025394],[22.6022293,120.3024509],
  [22.6022844,120.3024217],[22.6025192,120.3023351],[22.602628,120.3023035],
  [22.602716,120.302279],[22.6027335,120.3022554],[22.6036861,120.301888]
];
export const c6ZhongqinCrossing=[[22.6036861,120.301888],[22.6037361,120.3018687],[22.6037733,120.3018545]];
// West Harbour Line cycleway (OSM 782693910, 472258210, 472258211).
// Only the middle edge crosses the canal, on a deck separate from the road bridge.
export const c6WestPath=[
  [22.5970476,120.3040679],[22.5987623,120.3033889],[22.5995046,120.3030925],
  [22.6005537,120.3026837],[22.6006267,120.3026557]
];
// OSM 427797776 reaches the track-side landing. Follow the curb down to
// the actual signalled crossing 1352985275. Its east end meets the driveway.
export const c6StationPass=[
  c6WestPath.at(-1),[22.6006403,120.3026915],[22.600645,120.3027077],
  [22.6006573,120.302751],[22.6006654,120.3027793],[22.6006595,120.3027925],
  [22.6005428,120.3028357],[22.6005413,120.3028384]
];
export const c6BallparkCrossing=[c6StationPass.at(-1),[22.6005744,120.302944],[22.6006206,120.3030907]];
export const c6BallparkWalk=[
  c6BallparkCrossing.at(-1),[22.600634,120.303112],[22.600698,120.303109],
  [22.60075,120.303083],[22.60093,120.303012],[22.60118,120.302913],
  [22.60144,120.302812],[22.60163,120.302736],[22.6016736,120.3026745]
];
export const c6ZhengqinCrossing=[c6BallparkWalk.at(-1),[22.6018326,120.3026111],c6ShopWalk[0]];
const sections=new Map();
const panorama=id=>'https://www.google.com/maps/@?api=1&map_action=pano&pano='+id;
const osm=id=>'https://www.openstreetmap.org/way/'+id;
const evidence={
  'c6-west-greenway':[osm(782693910),osm(472258210),osm(472258211),panorama('a2ynfie-g1CAEvzUuoZohA'),panorama('EU6ZHocXdK3XyYilQa49ig'),'https://khh.travel/zh-tw/attractions/detail/250/'],
  'c6-tram-crossing':[osm(427797776),panorama('2eGRzY7AkDSjU-eQlFaXIQ'),panorama('Sv3zxmVKNmz1r-YJSlzvhg'),'https://maps.nlsc.gov.tw/'],
  'c6-signal-crossing':[osm(1352985275),osm(1342259997),osm(1352985273),panorama('Sv3zxmVKNmz1r-YJSlzvhg'),panorama('-X7KxZ6XP65XLPHU5JBy8w')],
  'c6-east-frontage':[osm(1352985272),panorama('Sl1qdKbBMTO6zAeUHzj81g'),panorama('bPrqSvefIN8CRwlvnehYGw')],
  'c6-ballpark-walk':[panorama('r20H6t8-s1xG6iZTKHoyFw'),panorama('YYhtiAaQv1f4OSb_8nA_yw'),panorama('4WMeZRNvKx7I2tuzyo449A')]
};
function add(line,segment){
  for(let i=1;i<line.length;i++){
    sections.set(line[i-1]+'|'+line[i],segment);
    sections.set(line[i]+'|'+line[i-1],segment);
  }
}
function record(id,name,rows){
  const modes={};
  for(const [i,mode] of ['run','walk','bike','wheelchair','cane'].entries()){
    const [status,reason,action]=rows[i];modes[mode]={status,reason,action};
  }
  return {id,name,modes,suggestedHoldModes:[],sources:evidence[id],checked:'2026-12-03'};
}
const crossing=record('c6-signal-crossing','成功二路沿線行穿線',[
  ['conditional','路口有號誌與行穿線。','請改走、等綠燈並留意轉向車。'],
  ['conditional','路口有號誌與行穿線。','等綠燈再過街。'],
  ['dismount','這段走行人穿越線。','請下車牽行。'],
  ['unverified','兩端緣石落差與停等空間尚未量測。','請先確認坡口與通行時間。'],
  ['conditional','路口鋪面與標線交接。','留意路緣，等候足夠的通行時間。']
]);
const frontage=record('c6-east-frontage','正勤路至忠勤路東側人行道',[
  ['conditional','路線沿騎樓外步道，途中有車庫出入口。','出入口前放慢，禮讓進出的車輛。'],
  ['conditional','可沿店面前步道走至忠勤路。','請留意停放車輛和車庫出入口。'],
  ['dismount','店面前方是人行空間。','請下車牽行，遇到占用時先停下。'],
  ['unverified','車庫坡口的橫坡與騎樓前可用淨寬未量測。','請先確認通道。'],
  ['conditional','沿線有車庫坡口、樹穴與鋪面接縫。','通過出入口前留意高差。']
]);
add(c6ShopWalk,frontage);
add(c6ZhongqinCrossing,crossing);
add(c6WestPath,record('c6-west-greenway','成功二路西側自行車道與跨河橋',[
  ['conditional','沿西臨港線自行車道行進，橋面與汽車道分開。','請靠邊慢行，與自行車互相禮讓。'],
  ['conditional','西側有連續鋪面與獨立跨河橋，途中可能遇到自行車。','留意雙向來車，過橋時請靠邊。'],
  ['supported','西臨港線自行車道由南側綠帶接到經貿園區站。','靠右慢騎，進入站區前請下車。'],
  ['unverified','橋面兩端銜接與鋪面縫隙尚未量測。','進橋前請確認落差與通行寬度。'],
  ['conditional','步道兼有自行車通行，橋面鋪面交接仍須留意。','過橋前留意腳下，避開來車。']
]));
add(c6StationPass,record('c6-tram-crossing','經貿園區站南端軌道通道',[
  ['conditional','站南端設有軌道穿越鋪面，之後沿路緣往行穿線。','放慢步行，依輕軌號誌通過。'],
  ['conditional','經指定通道穿越軌道，沿緣石內側接行穿線。','遵守號誌，留意兩側列車。'],
  ['dismount','站區通道有軌槽與阻車柱。','下車牽行並依輕軌號誌通過。'],
  ['unverified','現場有無障礙指示，軌槽、路緣及阻車柱淨寬未量測。','穿越前先確認輪徑、間隙與號誌。'],
  ['conditional','通道穿越軌槽並接到路緣步道。','注意杖尖與軌槽，等號誌後再走。']
]));
add(c6BallparkCrossing,crossing);
add(c6ZhengqinCrossing,crossing);
add(c6BallparkWalk,record('c6-ballpark-walk','球場外側人行道與公車候車區',[
  ['conditional','步道經車輛出入口和候車區。','進出車道與站牌前放慢。'],
  ['conditional','球場圍網外有鋪面，候車亭靠車道一側。','請沿鋪面走並留意出入車輛。'],
  ['dismount','此段為候車區及人行道。','下車牽行，禮讓行人與候車乘客。'],
  ['unverified','球場側樹穴、入口橫坡與候車亭後方淨寬未量測。','請先查看通路與坡口。'],
  ['conditional','樹穴、車道出入口與候車空間相鄰。','請留意鋪面交接與候車乘客。']
]));
const blockedEdges=new Set();
for(const line of c6TrafficLines){
  for(let i=1;i<line.length;i++){
    blockedEdges.add(line[i-1]+'|'+line[i]);
    blockedEdges.add(line[i]+'|'+line[i-1]);
  }
}
const reason='原線沿成功二路車道中央分向線行進。';
const traffic={
  id:'harbor-chenggong-c6-carriageway',name:'經貿園區站前成功二路車道',suggestedHoldModes:[],
  approach:'前方原線沿成功二路車道中央行進，請勿跟隨原線進入車道。',
  viewOnly:'此處停止導引。可選「經貿園區站北側・棒球場側街口」繼續查看原線。',
  captured:'2026-06',checked:'2026-12-02',
  source:'https://www.google.com/maps/@?api=1&map_action=pano&pano=favboW705BKP_wDuHjXtng&heading=340',
  sources:['https://www.google.com/maps/@?api=1&map_action=pano&pano=9Am43ypUWI_Tj3jfDBFynQ&heading=337','https://www.openstreetmap.org/way/150461876','https://www.openstreetmap.org/way/246576605','https://maps.nlsc.gov.tw/'],
  modes:{
    run:{status:'blocked',reason,action:'請勿沿車道跑步。棒球場側有人行空間，接回原線的位置仍待確認。'},
    walk:{status:'blocked',reason,action:'請勿沿車道步行。請先確認路側人行道與過街位置。'},
    bike:{status:'blocked',reason,action:'請勿沿分向線騎車或牽車。適合騎乘或下車牽行的位置仍待確認。'},
    wheelchair:{status:'blocked',reason,action:'請避開車道。路側步道的無階入口、淨寬與路緣高差仍待確認。'},
    cane:{status:'blocked',reason,action:'請留在人行空間，換側前先確認路緣高差與落腳處。'}
  }
};
export function c6Access(a,b,fallback){
  const key=a+'|'+b;
  return sections.get(key)||(blockedEdges.has(key)?traffic:fallback);
}
