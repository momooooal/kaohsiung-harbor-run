import {stationsAlong} from './preview-course.js';
import {shihjiaPoint} from './shihjia-alignment.js';

// Read only ordered lat/lon pairs from the existing, public track. Do not
// import timestamps, elevation or device metadata into the walking surface.
export function readRun(xml){
  const track=Array.from(xml.matchAll(/<trkpt\b[^>]*lat="([^"]+)"\s+lon="([^"]+)"/g),
    m=>[Number(m[1]),Number(m[2])]);
  if(track.length!==4738||xml.split('<trkseg>').length!==2||
     track.some(([lat,lon])=>!(lat>22.59&&lat<22.63&&lon>120.26&&lon<120.32)))
    throw Error('Unexpected harbor recording');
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
  const full=[],source=[],oldToNew=[],spans=[];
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
  function trace(a,b,tolerance=.75){
    const raw=track.slice(a-1,b).map(project);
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
  const mark=(end,label)=>spans.push({end,label,index:full.length-1});

  startApron(track,project).forEach(p=>append(p));
  keep(0,3);mark(70,'中山三路・獅甲站');
  keep(4,68);mark(435,'中山三路・往時代大道');
  // The recording turns by R6-3. Preserve the original exit 1 and C3
  // excursion between identical points for optional station visits only.
  keep(69,77);mark(482,'凱旋站 3 號出口');
  keep(78,147);
  keep(148,156);mark(510,'時代大道路口');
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
  trace(1532,1561);
  line([[948.2,16.5],[962.9,12.2]]);
  keep(287,296);mark(1707,'新光路南側・總館前');
  // Cross Zhonghua first, then cross Xinguang on the eastern leg.
  line([[1319,-112.7],[1322.5,-113.9],[1333.5,-117.9],[1337.4,-119.3],
    [1349.7,-135.1],[1344.4,-151.2],[1336.5,-177.7],[1335.9,-179.9],
    [1331.4,-196.3]]);
  keep(309,310);mark(1817,'中華四路・泓荒之力');
  // P1818 jumps into the carriageway. Return on the shop pavement,
  // then cross back on the north zebra, not the outbound crossing.
  keep(311,314);
  // Keep to the north arcade. P1888–1953 drifts behind the glazing.
  line([[1285,-189],[1260,-180],[1250,-176.2],[1208,-160.8],[1201,-158],
    [1160,-143],[1155,-141],[1128,-130],[1119.8,-130],[1110.2,-125.4],[1100,-120.5],
    [1096.9,-118.1],[1028.9,-93.1],[981.3,-75.1],[957.5,-66.2]]);
  mark(2060,'新光路北側・往成功二路');
  line([[953.2,-66],[945.7,-73.8],[931,-69.2],[916.8,-67.9]]);
  trace(2086,2127);
  line([[792,-13.8],[783,-11.2],[777,-9.9]]);
  trace(2150,2185);
  trace(2186,2191);
  // West end of the station: turn on the walk between the two hedges.
  // Do not follow P2201–2220 onto the planted rail reservation.
  line([[687.8,-25.2],[691,-23.7]]);
  keep(349,349);
  line([[749.5,3.5],[766.5,2.9],[792,-9.6],[794.2,-2.5],[795.7,3.5],[804.3,15.7],
    [778.3,24.2],[755.6,27.3],[725.7,28.7],[707.3,10.1],[695.1,4.6],[690,3.8],[683.3,-.1]]);
  mark(2291,'高雄展覽館站・水岸廣場');
  keep(352,369);mark(2540,'旅運中心・往光榮碼頭');
  keep(370,lane.full.length-1);
  const fullLengths=stationsAlong(full);
  const forkIndex=oldToNew[77],joinIndex=oldToNew[147];
  const main=[...full.slice(0,forkIndex+1),...full.slice(joinIndex+1)];
  const mainLengths=stationsAlong(main);
  const shrink=i=>i<=forkIndex?i:i<joinIndex?forkIndex:i-joinIndex+forkIndex;
  for(const part of spans)part.at=mainLengths[shrink(part.index)];
  const access={
    id:'decathlon',label:'迪卡儂亞灣店前庭',joinLabel:'中華五路・迪卡儂路口',
    join:lane.full[178],points:lane.full.slice(179,191),stop:'迪卡儂亞灣店入口旁',
    floor:()=>.12,advice:mode=>(mode==='bike'?'請下車牽行。':'')+'沿行穿線到北側，再往右進入前庭。'
  };
  return {full,fullLengths,main,mainLengths,origin:0,forkIndex,joinIndex,source,spans,access,
    oldToNew,rawIndices:lane.rawIndices,laneIndices:lane.laneIndices.map(i=>oldToNew[i]),
    atOld:i=>mainLengths[shrink(oldToNew[i])],
    street:d=>spans.find(s=>d<=s.at)?.label};
}
