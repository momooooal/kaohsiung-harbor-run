import {c9Point} from './c9-passenger-walk.js';
import {fitRailEdge,railMargin} from './exhibition-edge.js';
import {northWalk} from './xinguang-north.js';
import {dolphinDescent} from './route-decks.js?v=run-slope';
import {stationExits,exitPoint} from '../data/station-exits.js';
import {linhaiPoint} from './linhai-street.js?v=pier';
import {quay} from './music-quay.js?v=p2';
import {promenade} from './dayong-passage.js';
import {stationsAlong} from './preview-course.js';
import {shihjiaPoint} from './shihjia-alignment.js';

// Check ordering before using the surveyed point/edge numbers. These
// inexpensive revision checks also work in a non-secure local preview.
function signature(points){
  let n=2166136261;
  for(const c of JSON.stringify(points))n=Math.imul(n^c.charCodeAt(0),16777619);
  return n>>>0;
}

// Read only ordered lat/lon pairs from the existing, public track. Do not
// import timestamps, elevation or device metadata into the walking surface.
export function readRun(xml){
  const track=Array.from(xml.matchAll(/<trkpt\b[^>]*lat="([^"]+)"\s+lon="([^"]+)"/g),
    m=>[Number(m[1]),Number(m[2])]);
  if(track.length!==4738||xml.split('<trkseg>').length!==2||
     track.some(([lat,lon])=>!(lat>22.59&&lat<22.63&&lon>120.26&&lon<120.32)))
    throw Error('Unexpected harbor recording');
  if(signature(track)!==0x30be21cd)throw Error('Unexpected harbor point sequence');
  return track;
}

export async function recordedRun(){
  const res=await fetch(new URL('../assets/gpx/kaohsiung-harbor-run-20261212.gpx',import.meta.url));
  if(!res.ok)throw Error('Harbor GPX unavailable');
  return readRun(await res.text());
}

// P1–41: the run begins northwest of the old approach. Use the dry side
// of the exit 4 glass enclosure and blend into the existing exit 1 apron.
export function startApron(track,project){
  return [1,5,9,16,21,26,32,37,40].map(n=>{
    const p=project(track[n-1]);
    if(n===21||n===26){
      const s=(p.x-1881.2)*Math.sin(145*Math.PI/180)-(p.z-507.1)*Math.cos(145*Math.PI/180);
      const [x,z]=shihjiaPoint(s,8.9);
      p.set(x,0,z);
    }
    return p;
  });
}

// Keep two separate indices. Only exact consecutive old edges inherit a
// clearance/audit or a bridge deck. New parts never borrow the nearest edge.
// The recorded numbers below count trkpt from 1 in route order, not time.
export function recordedLane(lane,track,project){
  if(lane.full.length!==634||signature(lane.full.map(p=>[Math.round(p.x*100),Math.round(p.z*100)]))!==0x9c527ac6)
    throw Error('Unexpected harbor walking surfaces');
  const full=[],source=[],oldToNew=[],spans=[],advisories=[];
  const vector=([x,z])=>new THREE.Vector3(x,0,z);
  let lastSource;
  function append(p,old){
    if(full.length&&full.at(-1).distanceToSquared(p)<.00004){
      if(old!==undefined)oldToNew[old]=full.length-1;
    }else{
      if(full.length)source.push(old!==undefined&&old===lastSource+1?lastSource:null);
      full.push(p);
      if(old!==undefined)oldToNew[old]=full.length-1;
    }
    lastSource=old;
  }
  const line=coords=>coords.forEach(p=>append(vector(p)));
  const keep=(a,b)=>{for(let i=a;i<=b;i++)append(lane.full[i],i);};
  // Retain corners, including short double-backs. Never sort by proximity.
  function trace(a,b,tolerance=.75,fit=p=>p){
    const raw=track.slice(a-1,b).map(project).map(fit);
    function simplify(lo,hi){
      let split=-1,error=tolerance*tolerance;
      const edge=new THREE.Line3(raw[lo],raw[hi]),q=new THREE.Vector3();
      for(let i=lo+1;i<hi;i++){
        const e=edge.closestPointToPoint(raw[i],true,q).distanceToSquared(raw[i]);
        if(e>error){split=i;error=e;}
      }
      if(split>=0){simplify(lo,split);simplify(split,hi);}
      else append(raw[hi]);
    }
    append(raw[0]);if(b>a)simplify(0,b-a);
  }
  // Retain guidance on the same approaches without borrowing the height
  // or collision geometry of the old alignment.
  const advise=(first,record)=>{
    for(let i=first;i<source.length;i++)if(source[i]==null)advisories[i]=record;
  };
  const mark=(end,label)=>spans.push({end,label,index:full.length-1});
  // Anchor each optional start to this pass, not the nearest building or
  // the opposite pavement. Convert to main-route metres after spur removal.
  const starts=[];
  const place=(id,label)=>starts.push({id,label,index:full.length-1});

  startApron(track,project).forEach(p=>append(p));
  keep(0,3);mark(70,'中山三路・獅甲站');
  keep(4,68);mark(444,'中山三路・往時代大道');
  // The recording turns by R6-3. Preserve the original exit 1 and C3
  // excursion between identical points for optional station visits only.
  keep(69,77);mark(482,'凱旋站 3 號出口');
  keep(78,147);
  keep(148,156);mark(503,'時代大道路口');
  keep(157,178);mark(712,'時代大道南側');
  // South crossing of Zhonghua 5th Rd, then the mall forecourt, not the
  // loading bay on the opposite side. Surveyed kerb and OSM 443220175.
  line([[1922.4,1488],[1910.3,1492.3],[1900.6,1495.8],[1891.3,1499.1],[1882.7,1502.1]]);
  mark(727,'中華五路行穿線');
  // Stay inside the measured southern paving ring as it curves around
  // the taxi bay (P775–808). GPS drift here clips asphalt and palm pits.
  const mall=(s,r)=>[1867.77671-.94074*s-.33910*r,1476.618675+.33910*s-.94074*r];
  trace(728,741);
  line([[45,-26.4],[72,-26.1],[97,-27],[109,-26.8],[119,-30.8],
    [130,-35.8],[140,-36.4],[162,-36.2],[178,-36.1],[189,-36.2],[197,-34.1],
    [206,-30],[215,-27],[240,-27],[259,-27.2],[294,-27.25],[309,-27.25],
    [320,-26.65],[332,-26.65],[339,-27.4]].map(([s,r])=>mall(s,r)));
  keep(216,221);mark(901,'夢時代・時代大道南側');
  keep(222,227);mark(1122,'成功二路西側・跨河步道');
  // C6: continue on the greenway west of the two platform faces. The
  // measured points wander onto the western rail; use the surveyed path
  // and both transverse zebra openings, not the old east-side ballpark.
  line([[1291.3,1013],[1285.8,997],[1284,986],[1282,980.2],[1277,969],[1260.5,923.8],[1257.9,916.5],[1254.1,905.9],[1174.4,683.1],
    [1125.6,549.4],[1120.8,534.3],[1116.7,523.2],[1081.5,421.3],[1076.5,406.9]]);
  keep(270,274);mark(1428,'成功二路西側・經貿園區站往展覽館');
  // No detour into the entrance or across to the CSC frontage.
  keep(277,282);mark(1475,'高雄展覽館・陸側步道');
  trace(1482,1531);
  const approachRail=full.length-2,firstRail=full.length-1;
  trace(1532,1561,.34,fitRailEdge);
  const lastRail=full.length-1;
  line([[948.2,16.5],[962.9,12.2]]);
  keep(287,296);mark(1707,'新光路南側・總館前');
  // Cross Zhonghua first, then cross Xinguang on the eastern leg.
  line([[1319,-112.7],[1322.5,-113.9],[1333.5,-117.9],[1337.4,-119.3],
    [1349.7,-135.1],[1344.4,-151.2],[1336.5,-177.7],[1335.9,-179.9],
    [1331.4,-196.3]]);
  // Use the actual turning cluster P1811–17 in front of the recessed
  // glass. Keep the menu anchor and original safety notices but do not
  // inherit the geometry or the deck of an edge that has moved.
  keep(309,309);
  append(project(track[1813]));
  oldToNew[310]=full.length-1;
  advisories[full.length-2]=309;
  advisories[full.length-1]=310;
  mark(1817,'中華四路・泓荒之力');
  // P1818 jumps into the carriageway. Return on the shop pavement,
  // then cross back on the north zebra, not the outbound crossing.
  keep(311,314);
  // Keep to the north arcade. P1888–1953 drifts behind the glazing.
  append(vector(northWalk[0]));
  place('xinguang-north','新光路北側・騎樓前');
  line(northWalk.slice(1,-1));
  mark(2060,'新光路北側・往成功二路');
  line([northWalk.at(-1),[945.7,-73.8],[931,-69.2],[916.8,-67.9]]);
  // P2128–2149 stay on the outer pavement behind the north shelter.
  // The crossing at the west platform end is only on the return pass.
  trace(2086,2149,.45);
  trace(2150,2185);
  trace(2186,2191);
  // West end of the station: turn on the walk between the two hedges.
  // Do not follow P2201–2220 onto the planted rail reservation.
  line([[687.8,-25.2],[691,-23.7]]);
  keep(349,349);
  line([[749.5,3.5],[766.5,2.9],[792,-9.6],[794.2,-2.5],[795.7,3.5],[804.3,15.7],
    [778.3,24.2],[755.6,27.3],[725.7,28.7],[707.3,10.1],[695.1,4.6],[690,3.8],[683.3,-.1]]);
  mark(2291,'高雄展覽館站・水岸廣場');
  keep(352,353);
  // P2422–2432 approach the SE ramp. The old miter touched the track
  // at u=0. Take the outside of the handrail via the same measured apron
  // as the optional passenger walk. No change to the NW boarding spur.
  line([[19.4,.53],[15,.66],[12.2,1.32],[10.4,3.1],[8.4,4.2]].map(pair=>c9Point(...pair)));
  oldToNew[354]=full.length-1;
  advise(oldToNew[353],353);
  append(vector(c9Point(3,6.1)));
  keep(355,369);
  advise(oldToNew[354],354);
  mark(2540,'旅運中心・往光榮碼頭');
  // Turn left on the quay, not inland to the C10 carriageway. The
  // fixed waterfront follows the wharf-side path in the OSM extract.
  // P2569–2576 curve onto the landward half of the striped apron.
  // The old square corner took the player to the very edge of the quay.
  line([[90.5,-392.4],[85.3,-395.4],[83.3,-398.7],[83.4,-401.6]]);
  append(project(track[2573]));
  line([[144.4,-526.5],[238.1,-712.1],[281.7,-798.5],
    [283.2,-805.4],[285,-813.7],[284.7,-848.6],[274.7,-859.6],[273,-883.1]]);
  keep(404,408);mark(2810,'光榮碼頭・鯨魚堤岸');
  // P2855–2914: through the open lower arcade. The 26 m gap at
  // P2878 follows the public paving, then the north outdoor curve.
  line([[150,-900.5],[135.2,-915.6],[139.3,-937.4],[145.3,-957.6],
    [153.5,-958.2],[161.7,-954.4],[176.5,-959.3],[185.4,-964.6],[192,-973],
    [204.2,-990.8],[211.3,-1001.7],[213,-1009.8],[202.2,-1015.9],
    [193.4,-1020.2],[183.9,-1024.1],[176,-1027.1],[166.7,-1030.4],[161.3,-1032.6]]);
  keep(414,415);
  advise(oldToNew[414]-1,412);
  mark(2924,'珊瑚礁群・海豚步道東端');
  keep(416,435);
  // P2996–3029 descend toward the concert hall rather than turning
  // onto the shorter branch toward the tram. Reuse the slope advisory
  // but not the other branch's floor. Turn only beyond both handrails.
  const descentStart=full.length-1;
  place('dolphin-west','真愛碼頭・海豚步道西坡');
  line(dolphinDescent.map(edge=>edge.b));
  advise(descentStart,434);
  mark(3023,'海豚步道・真愛碼頭');
  // P3030–3057 cut the concert hall's re-entrant corners. Follow its
  // paved east apron outside the surveyed shell, past the end post.
  line([[-72.7,-977.6],[-73.1,-977],[-72.4,-976.3],[-70,-975.6],[-69.1,-969.4],
    [-63.4,-964.8],[-62,-959],[-56.7,-953],[-52.1,-952.4],[-46.5,-946.3],
    [-46.5,-940.9],[-40.9,-933.8],[-38.1,-928],[-39.1,-909.7],[-42.8,-897.3]]);
  line([[-52.5,-880.3],[-93,-799],[-117,-757.9],[-141,-725],[-143.4,-718.7],[-148.9,-713.2],
    [-156,-709.1],[-174,-716],[-199,-727]]);
  mark(3166,'海音館外側・大義碼頭');
  line([[-372.7,-812.9],[-556.3,-905.1],[-561.2,-911.3]]);
  keep(476,483);
  // P3390–3456. Use the warehouse-side path between the same two
  // junctions (route-streets, westbound). Retain the barrier warnings
  // but not the pavement samples of the parallel vehicle lane.
  const brickWalk=[[-719.9,-986.5],[-784,-1019.1],[-853.6,-1054.1]];
  brickWalk.forEach((point,i)=>{
    append(vector(point));
    oldToNew[484+i]=full.length-1;
    advisories[full.length-2]=483+i;
  });
  keep(487,487);
  advisories[full.length-2]=486;
  mark(3456,'駁二大義・駁遊路');
  place('dayong-passage','駁遊路往輕軌駁二蓬萊站');
  // P3536–3568: west end of C13. The south-to-north pedestrian
  // crossing runs between two white fences. On the north pavement
  // turn west, then south along the warehouse side of Penglai Road.
  const backOfC13=promenade.findIndex(([w])=>w>=979);
  promenade.slice(1).forEach(([w,n],i)=>{
    append(vector(quay(w,n)));
    advisories[full.length-2]=i<backOfC13?487:488;
    if(i+1===backOfC13)oldToNew[488]=full.length-1;
  });
  oldToNew[489]=full.length-1;
  const crossing=full.length-1;
  line([[-1061.1,-1165.9],[-1058.6,-1171.2],[-1057.3,-1174],[-1056,-1176.7],
    [-1054.7,-1179.3],[-1059.2,-1181.5],[-1091.3,-1194.1],[-1095.4,-1188],
    [-1098.5,-1182.9],[-1102.9,-1175.3],[-1106.6,-1167],[-1129.9,-1119.6],
    [-1149.1,-1079.3],[-1164.4,-1047.3],[-1177.2,-1054.3],[-1190.6,-1060.6]]);
  const warehouseEnd=full.length-1;
  mark(3641,'駁二蓬萊站・蓬萊路');
  line([[-1196.1,-1063.2],[-1201.8,-1035.8],[-1214.3,-1008.2],[-1220.4,-996.1],
    [-1235.2,-970.9]]);
  // The east plaza turns on the lower apron. Follow the recorded bend
  // around the steel frame, then stay seaward of the raised terrace.
  place('kw2','棧貳庫・碼頭轉角');
  trace(3698,3779,.38);
  mark(3779,'蓬萊路・碼頭岸線');
  trace(3780,3794);
  // Leave the customs apron on the port side of the double yellow,
  // not on the line itself. The lane narrows west of the junction.
  line([[-1478.5,-1019.33],[-1528,-1022.3],[-1592,-1026.38],[-1622,-1028.4]]);
  mark(3858,'高雄關・捷興一街');
  trace(3859,3946);
  mark(3946,'濱海一路57巷3弄・漁港岸線');
  place('xinbin','新濱町・漁港彩色屋前');
  // A few fixes skim the coloured shutters. Stay on the red and grey
  // setts between the building toe and the line of mooring posts.
  for(let i=3947;i<=3999;i++){
    const p=project(track[i-1]);
    p.z=Math.max(p.z,-990.82-.108*(p.x+1981));
    append(p);
  }
  trace(4000,4003);
  // P4003–4004 is a 37 m recording gap. November 2025 views from
  // both ends show a paved turn SOUTH of the grass-grid parking, not
  // a diagonal crossing through the bays. Return on the warehouse edge.
  line([[-2005.68,-985],[-2004.8,-959.7],[-2005.4,-955.7],[-2007,-952.2],
    [-2009.6,-950.3],[-2012.1,-949.9],[-2015.6,-950.3],[-2017.6,-951.3]]);
  trace(4004,4007,.22);
  // Follow the white margin, not the returning line of parked cars.
  // Blend into the west green strip under the arch before the turn.
  line([[-2024.45,-962.8],[-2025.35,-972],[-2026.04,-988.1],[-2027.37,-1018]]);
  mark(4028,'新濱町・市場周邊');
  line([[-2028.34,-1039.6],[-2028.1,-1045],[-2028.02,-1050.3],
    [-2029.69,-1066],[-2029.6,-1068.7]]);
  keep(544,545);
  // P4060–76: the marked crossing is on the east edge of the
  // yellow box, not at the ticket windows 15 m west of the turn.
  line([[-2032.8,-1071.6],[-2033.13,-1072.69],[-2034.4,-1084.61],
    [-2034.86,-1085.89],[-2035.79,-1086.95]]);
  // Retain the conditional crossing/lead-the-bike advice from the
  // terminal zebra, not the old approach along the shop-side street.
  advise(oldToNew[545],549);
  keep(551,551);mark(4076,'鼓山輪渡站前');
  keep(552,568);
  // Follow the red shoreline paving as it widens landward of the
  // barrel vault. Clear both the pillars and the kerbside tree pits.
  line([[-2062.55,-1279.6],[-2063.03,-1290.5],[-2062.35,-1303],
    [-2060.11,-1318],[-2060.21,-1328],[-2061.23,-1346.8],
    [-2062.28,-1354],[-2064.04,-1373],[-2065.5,-1393.23]]);
  keep(577,578);
  advise(oldToNew[568],571);
  // P4323–4376: retain the quay and the dock row. GPS fixes run
  // directly along the stands. Pass on the brick strip behind them,
  // then between the information panel and last rack. Keep the curb
  // cut, and use the same side of the red shelter in both directions.
  line([[-2071.1,-1466.33],[-2073.4,-1478.6],[-2074.43,-1485.2],
    [-2074.92,-1493.4],[-2074.92,-1502.8],[-2074.02,-1510.6],
    [-2073.46,-1512.95],[-2072.72,-1514.6],[-2072.78,-1520.2],
    [-2072.89,-1525.5],[-2072.08,-1535.55]]);
  keep(589,590);
  advise(oldToNew[578],581);
  mark(4390,'濱海二路・西子灣隧道口');
  const alongLinhai=points=>line(points.map(([s,r])=>linhaiPoint(s,r)));
  // Retain BOTH western turns. P4409–15 straddle the double yellow
  // line in the June 2026 views. Walk back to the striped crossing,
  // then turn towards the portal on the north green margin. The 35 m
  // sample gap after P4427 is along this margin, not in the tunnel.
  alongLinhai([[-18.7,7.2],[-20.5,4.46],[-22.7,3.4],[-27,3.15]]);
  append(project(track[4406]));
  alongLinhai([[-24,3.18],[-21,3.3],[-19.7,2.6],[-19.65,-4.65],
    [-19.45,-10.85],[-20.36,-11.83],[-23.7,-12.28],[-39.8,-12.45]]);
  append(project(track[4426]));
  const tunnelIndex=full.length-1;
  alongLinhai([[-39.8,-12.45],[-23.7,-12.28],[-15,-12.32],
    [-11.9,-12.4],[-.2,-12.2],[10.8,-12.07]]);
  advise(oldToNew[590],590);
  const schoolFrom=full.length-1;
  // North school walk, church forecourt and O1-2 approach. The trace
  // drifts into the kerbside parking bays before Linhai 1st Road.
  alongLinhai([[20.7,-9.82],[35.2,-9.72],[44,-9.4],[59.6,-9.35],
    [68,-10.6],[73,-11.1],[133,-11],[221,-10.9],
    [240,-9.52],[263,-9.48],[267,-9.31],[270,-8.1],[285,-8.1],[292,-10.6],[310,-10.6],
    [348,-10],[400,-9.94],[433,-9.85],[462,-9],[473,-9],[489,-8.8],
    [500,-9.1],[530,-9.1],[546,-9.9],[566,-10.17],[575,-11.07],[577,-12.3]]);
  advise(schoolFrom,600);
  const stationFrom=full.length-1;
  // P4707–19 veer into the intersection. Follow the two mapped
  // map edges to the station-side curb before turning past the stop.
  keep(629,630);
  alongLinhai([[600.35,-16.89],[601.2,-18.5],[600.4,-23.2],
    [600.32,-32.2],[600.63,-42.4],[600.94,-51.7]]);
  // The last fix is on the low side wall of O1-2. Finish directly
  // in front of that point on the same apron, clear of the stairwell.
  const door=stationExits.find(exit=>exit.id==='O1-2');
  const end=project(track.at(-1)),yaw=door.front*Math.PI/180;
  const setback=(end.x-door.center[0])*Math.sin(yaw)-(end.z-door.center[1])*Math.cos(yaw);
  line([exitPoint(door,8.6,11.6)]);
  end.x+=(door.length/2+1.6-setback)*Math.sin(yaw);
  end.z-=(door.length/2+1.6-setback)*Math.cos(yaw);
  append(end);
  advise(stationFrom,630);
  mark(4738,'臨海二路・哈瑪星站');
  const fullLengths=stationsAlong(full);
  const forkIndex=oldToNew[77],joinIndex=oldToNew[147];
  const main=[...full.slice(0,forkIndex+1),...full.slice(joinIndex+1)];
  const mainLengths=stationsAlong(main);
  const shrink=i=>i<=forkIndex?i:i<joinIndex?forkIndex:i-joinIndex+forkIndex;
  for(const part of [...spans,...starts])part.at=mainLengths[shrink(part.index)];
  const tunnelAt=mainLengths[shrink(tunnelIndex)],linhaiAt=mainLengths[shrink(oldToNew[590])];
  const decathlon={
    id:'decathlon',label:'迪卡儂亞灣店前庭',joinLabel:'中華五路・迪卡儂路口',
    join:lane.full[178],points:lane.full.slice(179,191),stop:'迪卡儂亞灣店入口旁',
    floor:()=>.12,advice:mode=>(mode==='bike'?'請下車牽行。':'')+'沿行穿線到北側，再往右進入前庭。'
  };
  // Walk the retained ground-level approaches in their original order
  // (or reversed from the quay). Shop coordinates are not path vertices.
  function approach(id,label,joinLabel,from,to,description){
    const points=lane.full.slice(Math.min(from,to),Math.max(from,to)+1);
    if(from>to)points.reverse();
    const join=points.shift();
    return {id,label,joinLabel,join,points,floor:()=>.12,
      stop:label+'前',action:id==='exhibition'?'帶我到入口':'帶我到店前',
      advice:mode=>(mode==='bike'?'請下車牽行。':'')+description+
        (['wheelchair','cane'].includes(mode)?'入口高差和可用淨寬請現場確認。':'')};
  }
  const accesses=[decathlon,
    approach('exhibition','高雄展覽館陸側入口','展覽館陸側步道',274,275,'往館前廣場走到入口外。'),
    approach('ruh5','路人咖啡五號店','大義碼頭・路人咖啡路口',476,468,'從碼頭轉入倉庫間的步道，沿店面走到咖啡店。'),
    approach('ice','福泉冰店','輪渡站・福泉冰店路口',544,539,'沿濱海一路南側綠色標線前往店外，經巷口請留意車輛。')
  ];
  const northGate=mainLengths[shrink(oldToNew[282])],lightRail=mainLengths[shrink(firstRail)];
  const turnEast=mainLengths[shrink(oldToNew[287])];
  const nearFerry=i=>i>=oldToNew[544]&&i<oldToNew[590];
  const ferryFloor=(i,p)=>{
    if(i>=oldToNew[590]&&i<source.length)return {weight:1,level:i>=stationFrom ? .099 : .096};
    if(!nearFerry(i))return null;
    // Painted path, brick and boarding apron have their own surface.
    const level=p.z>-1087?.107:p.z>-1263?.087:p.z>-1475?.075:.079;
    return {weight:1,level};
  };
  return {nearFerry,ferryFloor,full,fullLengths,main,mainLengths,origin:0,forkIndex,joinIndex,source,spans,starts,accesses,advisories,descentStart,
    railMargin:i=>i>=approachRail&&i<=lastRail?railMargin:null,
    railEdges:[firstRail,lastRail],
    dismount:i=>i>=crossing&&i<warehouseEnd,
    oldToNew,rawIndices:lane.rawIndices,laneIndices:lane.laneIndices.map(i=>oldToNew[i]),
    atOld:i=>mainLengths[shrink(oldToNew[i])],
    tunnelAt,linhaiAt,
    street:d=>d>northGate&&d<turnEast
      ?(d<lightRail?'高雄展覽館北側・沿軌道外側':'成功二路・新光路口')
      :d>linhaiAt&&d<=tunnelAt
      ?'西子灣隧道口・路口折返':spans.find(s=>d<=s.at)?.label};
}
