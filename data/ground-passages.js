import {centralSidewalks,bindCentralSidewalks} from './central-sidewalks.js';
import {hedongSections,bindHedong,bankApproach} from './hedong-bank.js';

// OSM 597010992 follows the ground-level walking/cycling corridor next to the
// tram. The cruise terminal's elevated, one-way vehicle ramp is a different way.
// The harbor route already follows these exact directed edges.
export const terminalGround = [
  [22.610774,120.29511], [22.611477,120.293596], [22.611443,120.293516],
  [22.611606,120.2931], [22.611735,120.293035], [22.611814,120.292863]
];

// South sidewalk of Kaohsiung Bridge, OSM 683896241. Retain the former turning
// longitude, then return to the east bank via the signalled Wufu crossing.
// South approach: Nov 2025, pano Ch0jU549CalpMfac77bwmQ; Jun 2026,
// gyN_NsdpM24EiHooASGUiw. Side deck: Jul 2022, CIHM0ogKEICAgICumYv5bQ.
export const southBridgeEntry = [22.620579,120.290768];
export const southBridgeTurn = [22.6205637,120.290282];
const bridgeCorner=bankApproach[0];
const bridgeWalk=[southBridgeEntry,southBridgeTurn,southBridgeEntry,bridgeCorner,
  ...hedongSections.flatMap(s=>s.line.slice(1))];
// OSM node 5834591591 ends on the literature museum wall. Turn outside on
// the same park footway, 1.15 m before that node; this is not a door location.
const museumFootway = [22.625430,120.298074];
const museumWall = [22.625463,120.298061];
export const museumOutdoorTurn = [22.625453248,120.298064842];
const longxinBase = [22.65227,120.301413];
const same = (a,b) => a[0]===b[0] && a[1]===b[1];
const outsideMuseum = p => same(p,museumWall) ? museumOutdoorTurn : p;

export function replacePassage(line, replacement) {
  const start=line.findIndex(p=>same(p,replacement[0]));
  const end=line.findIndex((p,i)=>i>start && same(p,replacement.at(-1)));
  if(start<0||end<0)throw Error('路段接點已改變，請重新核對。');
  return [...line.slice(0,start),...replacement,...line.slice(end+1)];
}

export function centralGroundLegs(geometry) {
  if(geometry[0]?.courseVersion==="central-google-walk-20261209")return geometry;
  const [out,...rest]=geometry;
  let line=out.coordinates;
  for(const passage of [terminalGround,bridgeWalk,...centralSidewalks.map(s=>s.coordinates)])line=replacePassage(line,passage);
  return [{...out,coordinates:line.map(outsideMuseum)},...rest];
}

// The original coordinate trace visits the middle of Longxin's vehicle deck
// and returns to the very same sidewalk node. The card stays on the south bank.
export function stayOnLongxinBank(leg) {
  const line=leg.coordinates;
  const from=line.findIndex(p=>same(p,longxinBase)), back=line.findIndex((p,i)=>i>from&&same(p,longxinBase));
  if(from<0||back<0||!line.slice(from,back).some(p=>same(p,[22.652497,120.301332])))return leg;
  return {...leg,coordinates:[...line.slice(0,from),...line.slice(back)]};
}

const bridgeModes={
  run:{status:'conditional',reason:'沿高雄橋南側步道折返。',action:'留意會車及行人。'},
  walk:{status:'supported',reason:'橋南側有獨立人行通道。',action:'依原側返回東岸。'},
  bike:{status:'conditional',reason:'橋側供行人與自行車通行。',action:'轉角請減速，過街依標誌牽行。'},
  wheelchair:{status:'unverified',reason:'東南橋頭轉角的路緣高差和淨寬未量測。',action:'先確認上橋及離橋處。'},
  cane:{status:'conditional',reason:'進出橋面會遇鋪面接縫。',action:'請留意路緣並放慢步伐。'}
};
const span={id:'central-south-bridge-walk',name:'高雄橋南側',suggestedHoldModes:[],modes:bridgeModes};
export function bindCentralGround(edges, harbor, key) {
  const leg='central-52-out';
  for(const [a,b] of [[museumFootway,museumWall],[museumWall,museumWall],[museumWall,museumFootway]]){
    const original=edges.get(key(a,b,leg));
    if(!original)throw Error('文學館小徑缺少原路段通行資料。');
    edges.set(key(outsideMuseum(a),outsideMuseum(b),leg),original);
  }
  for(let i=1;i<terminalGround.length;i++){
    const a=terminalGround[i-1],b=terminalGround[i];
    const segment=harbor.segments.find(s=>{
      const line=harbor.geometry[0].coordinates;
      for(let j=s.from;j<s.to;j++)if(same(a,line[j])&&same(b,line[j+1]))return true;
      return false;
    });
    if(!segment)throw Error('旅運中心共用地面路段缺少通行資料。');
    edges.set(key(a,b,leg),segment);
  }
  edges.set(key(southBridgeEntry,southBridgeTurn,leg),span);
  edges.set(key(southBridgeTurn,southBridgeEntry,leg),span);
  const approach=edges.get(key(bridgeCorner,southBridgeEntry,leg));
  edges.set(key(southBridgeEntry,bridgeCorner,leg),approach);
  bindHedong(edges,key);
  bindCentralSidewalks(edges,key);
}
