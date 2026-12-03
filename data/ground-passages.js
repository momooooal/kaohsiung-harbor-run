import {centralSidewalks,bindCentralSidewalks} from './central-sidewalks.js';

// OSM 597010992 follows the ground-level walking/cycling corridor next to the
// tram. The cruise terminal's elevated, one-way vehicle ramp is a different way.
// The harbor route already follows these exact directed edges.
export const terminalGround = [
  [22.610774,120.29511], [22.611477,120.293596], [22.611443,120.293516],
  [22.611606,120.2931], [22.611735,120.293035], [22.611814,120.292863]
];

// South sidewalk of Kaohsiung Bridge, OSM 683896241. Retain the former turning
// longitude, then use the real diagonal crossing (1019760731) on return.
// South approach: Nov 2025, pano Ch0jU549CalpMfac77bwmQ; Jun 2026,
// gyN_NsdpM24EiHooASGUiw. Side deck: Jul 2022, CIHM0ogKEICAgICumYv5bQ.
export const southBridgeEntry = [22.620579,120.290768];
export const southBridgeTurn = [22.6205637,120.290282];
const bridgeCorner = [22.620525,120.290795];
export const controlledCrossing = [
  bridgeCorner, [22.620622,120.290899], [22.62064,120.290919],
  [22.620665,120.290945], [22.620729,120.291015], [22.620809,120.291101]
];
const bridgeWalk = [southBridgeEntry,southBridgeTurn,southBridgeEntry,...controlledCrossing];
const longxinBase = [22.65227,120.301413];
const same = (a,b) => a[0]===b[0] && a[1]===b[1];

export function replacePassage(line, replacement) {
  const start=line.findIndex(p=>same(p,replacement[0]));
  const end=line.findIndex((p,i)=>i>start && same(p,replacement.at(-1)));
  if(start<0||end<0)throw Error('路段接點已改變，請重新核對。');
  return [...line.slice(0,start),...replacement,...line.slice(end+1)];
}

export function centralGroundLegs(geometry) {
  const [out,...rest]=geometry;
  let line=out.coordinates;
  for(const passage of [terminalGround,bridgeWalk,...centralSidewalks.map(s=>s.coordinates)])line=replacePassage(line,passage);
  return [{...out,coordinates:line},...rest];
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
const cross={id:'central-south-bridge-crossing',name:'五福路東岸路口',suggestedHoldModes:[],
  modes:{
    run:{status:'conditional',reason:'行穿線跨過多個車道。',action:'等候行人號誌，步行通過。'},
    walk:{status:'conditional',reason:'路口有行人號誌和行穿線。',action:'依號誌過街，留意轉向車輛。'},
    bike:{status:'dismount',reason:'此段路線採用行人穿越線。',action:'請下車牽行。'},
    wheelchair:{status:'unverified',reason:'兩端緣石與等候處的高低差未量測。',action:'請先辨認下緣石的位置。'},
    cane:{status:'conditional',reason:'斜向穿越距離較長。',action:'留意號誌秒數與落腳位置。'}
  }};
// The northeast landing is already surveyed as sidewalk 1019760726 and the
// first half of crossing 1019760724. Its old warning referred to the removed
// mid-traffic-lane turn on the far side of the junction.
const northeastWalk=[[22.620809,120.291101],[22.620793,120.291113],[22.620786,120.291387],
  [22.620783,120.291393],[22.620794,120.291425],[22.6208,120.291444],[22.620815,120.291464]];
const northeastAccess={...cross,id:'central-northeast-landing',name:'五福路北側人行道',modes:{
  ...cross.modes,
  walk:{status:'supported',reason:'行穿線接上五福路北側人行道。',action:'沿路側前行，留意巷口。'},
  run:{status:'conditional',reason:'轉角與出入口有人車進出。',action:'轉角放慢。'},
  bike:{status:'dismount',reason:'此段採用路側人行道。',action:'請下車牽行。'},
  cane:{status:'conditional',reason:'需經過路緣與轉角。',action:'轉彎前確認落腳處。'}
}};
export function bindCentralGround(edges, harbor, key) {
  const leg='central-52-out';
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
  for(let i=1;i<controlledCrossing.length;i++)edges.set(key(controlledCrossing[i-1],controlledCrossing[i],leg),cross);
  for(let i=1;i<northeastWalk.length;i++)edges.set(key(northeastWalk[i-1],northeastWalk[i],leg),northeastAccess);
  edges.set(key(northeastWalk.at(-1),[22.620813,120.291553],leg),cross);
  bindCentralSidewalks(edges,key);
}
