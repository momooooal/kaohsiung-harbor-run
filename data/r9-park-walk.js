// Optional visit only. Local metres, east/south (same origin as route-preview).
// R9 film 2, NLSC PHOTO2 (capture date unknown) and © OpenStreetMap
// contributors: 244503009/011, 323772770/771, 1256032355/6, 914410182.
// The green bend, paver spacing, stair dimensions and tree positions are
// visual fits, not a measurement or a step-free route.
import {r9Local,r9World,walkLine,inclineLength,rightUp,landing,b1,rise,plazaY,platformDrop} from './r9-concourse.js?v=r9-5';
import {parkWestWalk} from './central-return-walk.js';
export const world=(x,s)=>{const p=r9World(x,s);return [p.x,p.z];};
export const upperEdge=inclineLength+4.78,stepRun=.365,stepCount=5;
export const lowerEdge=upperEdge+stepCount*stepRun;
const ground=plazaY-b1;
const mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const plaza=[1036.38,-1655.67];
export const palms=[[1019.4,-1659.4],[955.7,-1670.7],[948.9,-1672.1]];
// A short fillet follows the inside of each actual corner. Leave the straight
// stair and stone runs intact: step contacts must stay on individual treads.
function bend(points,r){
  const out=[points[0]];
  for(let i=1;i<points.length-1;i++){
    const c=points[i],a=points[i-1],b=points[i+1];
    const l=mid(c,a,Math.min(.46,r/dist(c,a))),u=mid(c,b,Math.min(.46,r/dist(c,b)));
    for(let j=0;j<=12;j++)out.push(mid(mid(l,c,j/12),mid(c,u,j/12),j/12));
  }
  return [...out,points.at(-1)];
}
export const green=bend([[960,-1676],[955.7,-1670.7],[951.6,-1666.95],
  [949.7,-1661.8],[947.3,-1649.3],[945.5,-1636.4],[942.4,-1626.6],
  [936.4,-1616.3],[927.7,-1610.6],[916.4,-1609.1],[903.1,-1609.3],
  [894.6,-1611.4],[884.8,-1616.1],[875.3,-1619.05],[865.8,-1620.1],
  [861.45,-1621.1],[854.7,-1622.7],[847.3,-1625.2],[841.7,-1629]],4.8);
const [lat,lon]=parkWestWalk.find(([lat])=>lat===22.6238507);
export const parkJoin=[(lon-120.29)*102820,(22.61-lat)*110750];
export const apronCorner=[843.6,-1540.8];
export const cobbles=bend([[868.2,-1610.3],[860.8,-1609.2],[857.6,-1601.2],[856.2,-1571.6],
  [856.5,-1558.8],[854.9,-1546.2], [850.1,-1543.91], [847,-1542.43],apronCorner],4.2);
const via=(list,from,to)=>list.filter(p=>p[0]<from&&p[0]>to);
const throughPlaza=bend([world(rightUp,lowerEdge+1),[1057,-1660.3],
  [1047.7,-1658.6],[1038,-1655.45],[1029,-1657.6],palms[0],[964,-1669.22]],5.3);
const toBend=bend([throughPlaza.at(-1),[956.5,-1670.54],[952.12,-1667.35]],1.73);
const toStones=bend([[867.7,-1619.91],[862.55,-1620.7],[862.22,-1619.25]],1.12);
const stoneStart=toStones.at(-1),stoneEnd=[860.93,-1611.57];
export const slabs=Array.from({length:13},(_,i)=>mid(stoneStart,stoneEnd,i/12));
const lip=bend([stoneEnd,[860.62,-1609.18],[859.33,-1605.66]],.9);
// Pass in the opening between the two fixed U rails. Head slightly north
// of the middle rail, then turn south on the existing pavement.
const edge=bend([[848.76,-1543.25],[847.17,-1543.08],[845.01,-1542.08],
  apronCorner,[844.08,-1539.46],parkJoin],.83);
const points=[],ticks={};
function part(name,pts,width){
  ticks[name]=points.length;
  for(const p of pts)points.push([...r9Local(p),width]);
}
part('head',[world(rightUp,landing),world(rightUp,upperEdge)],0);
part('short',[world(rightUp,lowerEdge)],0);
part('plaza',throughPlaza.slice(0,-1),1.07);
part('turn',toBend,.53);
part('green',[...via(green,952.10,867.75)],.58);
part('pivot',toStones.slice(0,-1),0);
part('slabs',slabs,0);
part('lip',lip.slice(1),.16);
part('edge',cobbles.filter(([x,z])=>z>-1605.65&&x>848.76),.87);
part('gate',edge,0);
const line=walkLine(points);
let d=0;
const stations=points.map((a,i)=>{if(i)d+=dist(points[i-1],a);return d;});
export const marks=Object.fromEntries(Object.entries(ticks).map(([k,i])=>[k,stations[i]]));
const bottom=lowerEdge-landing;
const stepTops=Array.from({length:stepCount+1},(_,i)=>({
  d:upperEdge-landing+(i-.5)*stepRun,h:rise-i*platformDrop/stepCount
}));
export const slabTop=ground+.018;
const stones=[{d:marks.slabs-.53,h:ground},...slabs.map((_,i)=>({
  d:stations[ticks.slabs+i],h:slabTop
})),{d:marks.lip+.36,h:ground}];
function support(at,stops,clearance){
  const i=stops.findIndex(v=>v.d>=at);
  if(i<=0)return;
  const a=stops[i-1],b=stops[i],f=(at-a.d)/(b.d-a.d);
  const k=f<.5?i-1:i,plant=stops[k],left=stops[Math.max(0,k-1)],right=stops[Math.min(k+1,stops.length-1)];
  const u=Math.min(1,Math.max(0,.5+(at-plant.d)/(b.d-a.d)));
  return {h:a.h+f*(b.h-a.h),foot(side,moving){
    const fixed=!moving||(side===1)===(k%2===1);
    const t=fixed?plant.d:left.d+(right.d-left.d)*u*u*(3-2*u);
    const h=fixed?plant.h:left.h+(right.h-left.h)*u+clearance*Math.sin(u*Math.PI);
    return {...line.at(t),h};
  }};
}
function pose(at,offset=0){
  const p=line.at(at,offset);
  let h=at<upperEdge-landing?rise:ground;
  if(at>marks.gate)h-=.025*(at-marks.gate)/(line.length-marks.gate);
  if(at<bottom+.5)return {...p,h,...support(at,stepTops,.167)};
  if(at>marks.pivot&&at<marks.edge)return {...p,h,...support(at,stones,.095)};
  return {...p,h};
}
export const parkWalk={...line,pose,points,marks,stations,stepTops};
