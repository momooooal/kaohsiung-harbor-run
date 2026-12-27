// Outdoor stair thresholds in the city's east/south metre frame, not POI
// centroids. Bearings point OUT of the station. Escalators and landmarks
// follow https://www.krtc.com.tw/Guide/station_info?n=R13 (replace code).
// Lift coordinates refer to the centre of a shaft, not a second exit.
// Sub-metre precision keeps models aligned, not a survey of accessibility.
const lat=z=>22.61-z/110750, lng=x=>120.29+x/102820;
function street(x,z,bearing,street,escalator,lift){
  return {lat:lat(z),lng:lng(x),bearing,street,escalator,
    ...(lift?{lift:[lat(lift[1]),lng(lift[0]),lift[2]]}:{})};
}
// Short outdoor rise before the upper landing, separate from B1 stairs.
const raised=(site,count=5,run=.33,rise=.12,y=.2,top=3.43)=>({...site,risers:{count,run,rise,y,top}});
export const metroStreets = {
  // R13 canopy portals, OSM 550050528 / 550050532, aozihdi-street
  // and heart-run-court. #4 heads west under the park's white canopy.
  // https://evalife.tw/wp-content/uploads/PXL_20230113_065436224.jpg
  // https://terence0105.pixnet.net/blog/posts/4037894677
  // Bo'ai Street View Jan 2026: lift is SE of the stairs, by Shennong.
  // Schematic plan is not to scale; use the mapped canopy and ramp.
  R13:{
    1:street(1321.6,-5206.1,175,'博愛二路西側・輕軌愛河之心站方向','both',[1321.35,-5192.2,85]),
    2:street(1372,-5207.6,267,'博愛二路東側・博愛蕙馨醫院','up'),
    3:street(1358,-5316.7,0,'博愛二路東側・博田國際醫院','none'),
    4:raised(street(1285.6,-5389.8,270,'博愛二路西側・凹子底森林公園','both',[1310.30,-5340.75,91]),4,.38,.125,.2,4.02)
  },
  // R8: actual canopy outlines in route-streets and the corners of the
  // below-ground station shape 1492,-506. The 2/4 shafts are estimated
  // beside the matching stairs, not at the nearby bus stops.
  R8:{
    1:street(1465.2,-388.2,247,'三多四路南側・大遠百、85 大樓','both'),
    2:raised(street(1498.9,-345.95,163,'中山二路西側・大遠百、新光碼頭','none',[1486.8,-369.2,253]),5,.47,.136,.075,3.52),
    3:raised(street(1533.15,-357.25,158,'中山二路東側・一心二路南側','up')),
    4:raised(street(1554.4,-434.6,85,'三多三路與一心二路之間・SOGO 方向','both',[1552,-428.6,85])),
    5:raised(street(1507.1,-470.55,159,'三多三路北側・中山二路口','none')),
    6:raised(street(1476.45,-540.55,342,'中山二路東側・生日公園方向','up')),
    7:raised(street(1441.45,-521.65,342,'中山二路西側・苓洲國小方向','up'))
  },
  // R9-1: existing sunken garden plaza and lift in data/r9-concourse.
  // East mouths from route-streets 1147,-1537 and north-east tip of
  // OSM underground outline 1174,-1767, exit 3 portal approximate.
  R9:{
    1:street(1068.87,-1661.64,278,'中山一路西側・中央公園、城市光廊','both',[1110.216,-1661.671,98]),
    2:raised(street(1147.1,-1511.3,186,'中山一路東側・五福二路、新堀江商圈','both'),6),
    3:raised(street(1176.5,-1766.5,7,'中山一路東側・民生路圓環方向','up'),6)
  },
  // R7 and R6 use the portal line of data/station-exits.js rather than
  // the geocoder's point in the middle of the roof. Lift anchors match
  // r7-access.js and station-entrance.js.
  R7:{
    1:street(1881.792,514.52,140,'中山三路西側・獅甲國中','up'),
    2:street(1924.792,478.52,140,'中山三路東側・前鎮游泳池','both'),
    3:street(1846.308,369.408,320,'中山三路東側・勞工公園','up',[1849.299,379.103,320]),
    4:street(1796.208,394.48,320,'中山三路西側・獅甲國小','up')
  },
  R6:{
    1:street(2607.643,1543.767,144,'中山三路西側・輕軌前鎮之星站','both',[2602.751,1526.06,144]),
    2:street(2690.538,1493.896,51,'凱旋四路・慈仁六村方向','up'),
    3:street(2499.298,1371.153,324,'中山三路西側・時代大道方向','up')
  }
};

// Keys of the OSM headhouses replaced by open shells in metro-exterior.
// Use these only for the central loop. R8-2 already has sanduo-station-shell.
export const centralCanopies=new Set([
  '1464,-392','1524,-372','1541,-436','1500,-482',
  '1479,-525','1444,-507','1147,-1537'
]);
