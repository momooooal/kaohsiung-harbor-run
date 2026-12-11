import {stationExitById} from './station-exits.js';
import {toExitThree,toExitOne} from './kaixuan-station-walk.js';

// Local longitudinal/lateral metres, with the lateral axis pointing to the
// traveller's right on the way from exit 3 to exit 1. Only the two outdoor
// connections are anchored to existing georeferenced exterior paths.
// Interior dimensions are estimates.
const three=stationExitById.get('R6-3'), one=stationExitById.get('R6-1');
const a=one.front*Math.PI/180, tx=Math.sin(a), tz=-Math.cos(a);
export function stationWorld(s,r){
  return {x:three.center[0]+tx*s-tz*r,z:three.center[1]+tz*s+tx*r};
}
function local(x,z){
  const dx=x-three.center[0],dz=z-three.center[1];
  return {s:tx*dx+tz*dz,r:-tz*dx+tx*dz};
}
function outdoor([lat,lon]){
  return local((lon-120.29)*102820,(22.61-lat)*110750);
}
export const exitOneLocal=local(...one.center);
export const concourseLevel=-8.96;

// Each stair flight has its own landing. Interpolation below samples real
// horizontal treads; stepping depth and rise are visual estimates, not an
// accessibility survey. At exit 3 the separate escalator travels upward.
const exits=new Map([[3,three],[1,one]]);
export function stairProfile(number){
  const lip=exits.get(number).length/2-1;
  return [
    {s:-lip-2.32,y:0},
    {s:-lip-1,y:.32,steps:4},
    {s:-lip,y:.32},
    {s:-lip+5.15,y:-2.00,steps:15},
    {s:-lip+6.95,y:-2.00},
    {s:-lip+12.10,y:-4.32,steps:15},
    {s:-lip+14.1,y:-4.32},
    {s:-lip+19.25,y:-6.64,steps:15},
    {s:-lip+21.1,y:-6.64},
    {s:-lip+26.25,y:concourseLevel,steps:15},
  ];
}
export function treadHeight(a,b,t){
  if(!b.steps)return a.y;
  // Keep the visible top surface and avatar on the same tread, including
  // when the traveller walks backward or a segment is sampled in reverse.
  const step=Math.min(b.steps,Math.floor(Math.max(0,t)*b.steps)+1);
  return a.y+(b.y-a.y)*step/b.steps;
}
export const stairPoint=(number,s,r)=>number===3?{s,r}:{s:exitOneLocal.s-s,r:exitOneLocal.r-r};
const stairCentre=.58;
const path=[];
function node(point,y,label,halfWidth,extra={}){
  path.push({...point,y,label,halfWidth,...extra});
}
const threePath=stairProfile(3),onePath=stairProfile(1);
node(outdoor(toExitThree.at(-1)),0,'3 號出口前廣場',.70);
function stairs(number,knots,reverse){
  for(const i of (reverse?[...knots.keys()].reverse():knots.keys())){
    const p=knots[i],top=i<=2;
    node(stairPoint(number,p.s,stairCentre),p.y,
      top?number+' 號出口入口平台':number+' 號出口樓梯',.66,
      {profile:knots,stair:number,stairIndex:i});
  }
}
stairs(3,threePath,false);
node({s:24,r:.58},concourseLevel,'3 號出口樓梯下方',1.5);
node({s:32,r:.95},concourseLevel,'穿堂層長通道',1.8);
node({s:70,r:.95},concourseLevel,'穿堂層長通道',1.8);
node({s:83,r:2.2},concourseLevel,'往 1 號出口與廁所',1.05);
node({s:140,r:2.2},concourseLevel,'穿堂層外側通道',1.05);
node({s:146.7,r:2.4},concourseLevel,'廁所與 1 號出口前廳',1.10);
node({s:148.5,r:4.5},concourseLevel,'往廁所',.90);
node({s:148.5,r:10.4},concourseLevel,'往廁所',.85);
node({s:146.2,r:13.7},concourseLevel,'廁所前廳',.75);
node({s:143.1,r:13.7},concourseLevel,'廁所入口',.70,{restroom:true});
node({s:143.18,r:14.38},concourseLevel,'廁所入口',.65);
node({s:144.85,r:14.89},concourseLevel,'往 1 號出口',.80);
node({s:151.8,r:13.8},concourseLevel,'往 1 號出口',1.00);
node({s:159,r:exitOneLocal.r-stairCentre},concourseLevel,'1 號出口樓梯前',.85);
stairs(1,onePath,true);
node(outdoor(toExitOne.at(-1)),0,'1 號出口前廣場',.70);

const spans=[];
let length=0,restroomAt=0;
for(let i=1;i<path.length;i++){
  const from=path[i-1],to=path[i],len=Math.hypot(to.s-from.s,to.r-from.r);
  spans.push({from,to,start:length,len});
  length+=len;
  if(to.restroom)restroomAt=length;
}
export const r6WalkLength=length,r6RestroomAt=restroomAt;
export function sampleR6Walk(distance,offset=0){
  const dist=Math.max(0,Math.min(length,distance));
  const {from,to,start,len}=spans.find(span=>dist<span.start+span.len)||spans.at(-1);
  const t=Math.min(1,Math.max(0,(dist-start)/len));
  const ds=(to.s-from.s)/len, dr=(to.r-from.r)/len;
  const dx=ds*tx-dr*tz,dz=ds*tz+dr*tx;
  const width=Math.min(from.halfWidth,to.halfWidth);
  const lateral=Math.max(-width,Math.min(width,offset));
  const centre=stationWorld(from.s+t*(to.s-from.s),from.r+t*(to.r-from.r));
  let y=from.y+(to.y-from.y)*t;
  if(from.stair && from.stair===to.stair){
    const i=Math.min(from.stairIndex,to.stairIndex);
    y=treadHeight(from.profile[i],from.profile[i+1],from.stairIndex===i?t:1-t);
  }
  return {x:centre.x-lateral*dz,y,z:centre.z+lateral*dx,dx,dz,
    halfWidth:width,headroom:2.85,indoor:y< -3.75,label:to.label};
}
