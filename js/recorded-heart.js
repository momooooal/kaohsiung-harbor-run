import {recordingFor,recordingMileage} from './gpx.js?v=heart517-sync';
import {readTrack} from './recording-track.js';
import {stationsAlong} from './preview-course.js';
import survey from '../data/preview-landmarks.js';
import {heartBridgeLevel} from './heart-bridge.js?v=eastarch21';
import {eastReturn,eastSurface} from './east-lake.js';

// Dec 20. Use GPX coordinates for positioning, and the recorded total for display.
// Corridor controls are in the same east/south metres as route-streets.
// No timestamps, elevation, or geographic-map indices drive the avatar.
export async function heartTrack() {
  const url=new URL('../assets/gpx/'+recordingFor('heart-5').file,import.meta.url);
  const response=await fetch(url);
  if(!response.ok)throw Error('Heart recording unavailable');
  return readTrack(await response.text());
}

const at=(p,x,z)=>Math.hypot(p.x-x,p.z-z)<.18;
const westZebra=[[1339.5,-5124.7],[1341.3,-5120.7],[1342.4,-5117.7],[1343.4,-5113.5],
  [1344.3,-5109.9],[1345.4,-5106.2],[1346.4,-5101.2],[1347.7,-5095.3]];
const northZebra=[[1372.9,-5137],[1368.4,-5136.1],[1352,-5132.6],[1340.6,-5130.3]];
// The road bridge, west lake perimeter and east lookout are different
// levels. Reuse the actual mesh edges from heartWalk for the high crossing.
const arch=survey.features.heartWalk.line;
const westBank=[[1381.75,-4663.3],[1380.2,-4662.5],[1367.4,-4655.1],[1336.7,-4644.1],
  [1300.7,-4637.2],[1281.9,-4636.7],[1264.6,-4644],[1250.3,-4652.9],[1245.6,-4655.7]];
const eastPavement=[[1424.5,-4758],[1426.6,-4761],[1424.9,-4805.6],[1426.1,-4814.2],
  [1425.9,-4827.4],[1422.6,-4830.1],[1417.9,-4883.3],[1414.7,-4905],
  [1414.3,-4911.2],[1414.8,-4913.3],[1416.6,-4916.5],[1415.3,-4935.6],[1413.5,-4936.6]];

function bridgeEdge(i){
  const a=arch[i-1],b=arch[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  return {span:{width:3.6,id:'71001369'},a,b,len,dx:dx/len,dz:dz/len,
    height:t=>heartBridgeLevel(i,t)};
}

// Bind each observation to its own directed interval, never search across
// the turn, a repeated position or the high path's underpass. Blend in
// travelled distance when the receiver stalls or backs up at an island.
// Keep *all* pavement vertices between observations, including short bends.
function register(samples,first,last,line){
  const stations=stationsAlong(line),length=stations.at(-1);
  const d0=samples[first].metres,span=samples[last].metres-d0;
  const cuts=[0];
  let previous=0;
  for(let k=first+1;k<last;k++){
    const nominal=length*(samples[k].metres-d0)/span;
    let best=Infinity,match=nominal;
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j],p=samples[k].p;
      const size=stations[j]-stations[j-1];
      const d=Math.min(size,Math.max(0,((b.x-a.x)*(p.x-a.x)+(b.z-a.z)*(p.z-a.z))/size));
      const m=stations[j-1]+d;
      const error=Math.hypot(p.x-a.x-(b.x-a.x)*d/size,p.z-a.z-(b.z-a.z)*d/size,.18*(m-nominal));
      if(error<best){best=error;match=m;}
    }
    previous=Math.max(previous,match);
    cuts.push(.84*previous+.16*nominal);
  }
  cuts.push(length);
  return {stations,cuts};
}

export function recordedHeart(saved,track,project) {
  const samples=track.points.map(row=>({p:project(row),metres:row[2]}));
  const old=saved.full;
  if(track.segments.length!==1||samples.length!==501||Math.abs(track.distanceM-5175.06)>.1||
     !at(samples[0].p,1319.5,-5390.5)||!at(samples[500].p,1350.9,-5338.4)||
     !at(samples[238].p,-186.6,-4435.7)||old.length!==268||
     !at(old[15],1350.1,-5089.1)||!at(old[68],1243.1,-4657.3)||
     !at(old[129],-184.96,-4429.06)||!at(old[217],1344.2,-4727.6)||
     !at(old[254],1409.5,-4946.9))throw Error('Recheck Heart recording and survey controls');

  const start=samples[0].p;
  const v=([x,z])=>start.clone().set(x,0,z);
  const path=[start],references=[],decks=[],zones=[],anchors=[0];
  let first=0;
  // Numbered references below are existing *scene* edges, never GPX
  // indices. Paths duplicated only for an off-line facility stay in the
  // scene and within interaction range, outside the recorded centreline.
  function leg(last,zone,controls){
    const entries=controls.map(item=>typeof item==='number'?{p:old[item],ref:item-1}:
      Array.isArray(item)?{p:v(item)}:item);
    const line=[path.at(-1),...entries.map(item=>item.p)];
    const {stations,cuts}=register(samples,first,last,line);
    const base=anchors[first];
    for(let k=1;k<cuts.length;k++)anchors.push(base+cuts[k]);
    let k=1;
    for(let j=1;j<line.length;j++){
      const limit=stations[j],from=stations[j-1],edge=entries[j-1];
      const push=point=>{
        path.push(point);references.push(edge.ref);decks.push(edge.deck);zones.push(zone);
      };
      if(limit-from<.005)throw Error('Duplicate pavement vertex '+first+' / '+j);
      for(;k<cuts.length&&cuts[k]<limit;k++){
        if(cuts[k]-from<.12||limit-cuts[k]<.12||cuts[k]-cuts[k-1]<.12)continue;
        const p=line[j-1].clone().lerp(line[j],(cuts[k]-from)/(limit-from));
        push(p);
      }
      push(line[j]);
    }
    first=last;
  }
  const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  // 0–35. Park plaza on the WEST of Bo'ai. Do not repeat the old
  // departure from exit 2. Follow the southbound C24 crossing, not
  // the GPS drift onto the rails or onto the westbound carriageway.
  leg(9,'凹子底站北側',[[1320.1,-5371],[1320.8,-5356],[1321.2,-5334],[1320,-5330.2]]);
  leg(12,'神農路口',[[1317.1,-5319.9],[1319.1,-5311],[1318.7,-5300],[1323.3,-5294.7]]);
  leg(25,'博愛二路西側',[[1326.8,-5251.6],[1328.9,-5226],
    [1330.1,-5208],[1336,-5165],[1340.6,-5130.3]]);
  leg(35,'大順一路西側過軌處',[...westZebra,{p:old[15]}]);
  leg(50,'博愛一路西側',range(16,18));
  leg(71,'博愛橋西側',range(19,38));
  leg(78,'西湖東緣',[[1385.9,-4754],[1384.2,-4725],[1383,-4691],westBank[0]]);
  leg(88,'西湖南岸',[...westBank.slice(1),{p:old[68]}]);
  // Longxin to the Vision abutment. Preserve the two directions of
  // the common river corridor, without the old POI and bridge tip spurs.
  leg(112,'龍心橋南岸',range(69,78));
  leg(146,'盤花公園',range(79,92));
  leg(162,'盤花公園藝術櫥窗旁',[...range(99,103),106]);
  leg(195,'治平橋南岸',range(107,115));
  leg(238,'同盟三路・願景橋南端',[...range(116,129),
    {p:old[129].clone().lerp(old[130],.71),ref:129}]);
  const forkIndex=path.length-1;
  leg(290,'同盟三路回程',range(139,158));
  leg(315,'盤花公園藝術櫥窗旁',range(159,162));
  leg(332,'盤花公園回程',[163,...range(166,170)]);
  leg(369,'龍心橋方向',range(177,192));
  leg(383,'西湖長橋南端',range(193,200));
  leg(395,'西湖景觀橋',range(201,217));
  leg(413,'東西湖跨路拱橋',arch.slice(0,-1).reverse().map((q,j)=>({p:v(q),deck:bridgeEdge(arch.length-1-j)})));
  const landing=eastReturn.map((b,i)=>{
    const a=eastReturn[i-1]??arch[0],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    return {p:v(b),deck:{span:{id:'east-landing',width:3.6},a,b,len,dx:dx/len,dz:dz/len,
      height:t=>eastSurface([a[0]+t*dx])-.14}};
  });
  leg(421,'東湖橋頭',[...landing,[1423,-4725.2]]);
  leg(428,'博愛橋東側',eastPavement.slice(0,3));
  leg(440,'博愛一路東側',[...eastPavement.slice(3),{p:old[253]},254]);
  leg(455,'馬拉松世界門市附近',[255]);
  leg(469,'大順一路東側過軌處',range(256,265));
  leg(471,'大順路北側行穿線',northZebra);
  // #472–485 bows into the west building site. The January views
  // Z0b3NqfgpA-r2qXYSmjfew and XDxTCFi-3YJ-gOIccZGf9g only establish
  // the street-side walk. Keep the turn at the entrance forecourt,
  // never infer a public rear passage through the lift or stairwell.
  leg(481,'凹子底站西側',[[1336.2,-5147.8],[1333.4,-5162.9],[1331.3,-5179.9],
    [1329.2,-5194.8],[1327.6,-5202.2],[1326.2,-5204.8]]);
  leg(487,'凹子底站 1 號出口',[[1326.8,-5211.4],[1327.2,-5219.4],[1327.7,-5232.9]]);
  leg(495,'博愛二路西側回程',[[1326.6,-5251.6],[1323.3,-5294.7],[1318.7,-5300]]);
  leg(500,'忠言路口',[[1319.1,-5311],[1317.1,-5319.9],[1323.9,-5333.2],
    [1332.7,-5332.9],[1346.5,-5332.3],[1354.7,-5332.2]]);

  const insert=old.slice(130,139).concat(path[forkIndex]);
  const joinIndex=forkIndex+insert.length;
  const mainLengths=stationsAlong(path);
  anchors[500]=mainLengths.at(-1);
  const splice=(items,extra)=>[...items.slice(0,forkIndex),...extra,...items.slice(forkIndex)];
  const full=[...path.slice(0,forkIndex+1),...insert,...path.slice(forkIndex+1)];
  const source=splice(references,range(129,138));
  const fullLengths=stationsAlong(full);
  const progress=d=>{
    let lo=0,hi=anchors.length-1;
    while(hi-lo>1){const mid=(lo+hi)>>1;if(anchors[mid]<=d)lo=mid;else hi=mid;}
    const t=Math.max(0,Math.min(1,(d-anchors[lo])/(anchors[hi]-anchors[lo])));
    return samples[lo].metres+t*(samples[hi].metres-samples[lo].metres);
  };
  const {kmAt}=recordingMileage(recordingFor('heart-5'),track.distanceM);
  return {origin:0,main:path,mainLengths,full,fullLengths,source,forkIndex,joinIndex,
    north:forkIndex+5,decks:splice(decks,insert.map(()=>undefined)),zones:splice(zones,insert.map(()=>'願景橋延伸')),
    eastSurface,progress,anchors,kmAt,distanceM:track.distanceM};
}

// Only previously walked, matching edges inherit an audit. In particular,
// the new arch is neither the stairs nor the path directly underneath.
export function recordedAdvice(zone){
  const crossing=/過軌處|行穿線/.test(zone),arch=zone==='東西湖跨路拱橋';
  const reason=crossing?'依號誌分段過街，留意轉彎車輛與軌槽。':arch?'高架步橋有坡段，請留意橋面接縫。':'請留意現場鋪面與路口。';
  const caution={status:'unverified',reason,action:''};
  return {name:zone,suggestedHoldModes:[],modes:{
    walk:caution,run:caution,
    bike:crossing||arch?{status:'dismount',reason:'建議下車牽行，請依現場標誌。',action:''}:caution,
    wheelchair:{...caution,action:arch?'兩端坡度與淨寬尚待確認。':'路緣高差與淨寬尚待確認。'},
    cane:{...caution,action:arch?'請注意上下坡與扶手位置。':'留意鋪面高差與縫隙。'}
  }};
}
