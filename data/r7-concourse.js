// Shihjia, Exit 1. The same heading/centre is used by walking-city.
// KRTC exit plan e21de89ebb0149b59f63a0f0bf627e66 establishes topology.
// Street views NOrqVf1F329sBE3Ve2fQgQ (2026-06, Zhongshan Rd) and
// 9E6_U4yeHQuR-kiU30U7Qg (2025-11, pavement): approach from the school
// side, turn on the forecourt. Film 49c766b6: stairs to hall, north past
// lockers, west into Exit 4 lobby, north to toilets. cbd4eccf: ascend on
// the opposite side of the divider. Dimensions/levels are model estimates.
import {stationExits} from './station-exits.js';

const exit=stationExits.find(e=>e.id==='R7-1');
export const angle=Math.PI-exit.front*Math.PI/180;
const c=Math.cos(angle),t=Math.sin(angle),[X,Z]=exit.center;
export function world(x,s,y=0){
  return {x:X+c*x-t*s,y,z:Z-t*x-c*s};
}
export function local(p){
  return [c*(p.x-X)-t*(p.z-Z),-t*(p.x-X)-c*(p.z-Z)];
}
export const sidewalk=world(-3.75,-9.18);
export const top=.32,lip=1-exit.length/2,stairX=.71,upX=-.83;
export const flights=4,steps=14,run=.295,landing=1.32,drop=.16;
export const floor=top-flights*steps*drop;
export const base=lip+flights*steps*run+(flights-1)*landing;
export const comb=lip+1.45,lower=base-1.45,pitch=.38;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const liftY=s=>top+(floor-top)*clamp((s-comb)/(lower-comb),0,1);
export const stairs=[];
function step(a,b,y){stairs.push({a,b,y,s:(a+b)*.5});}
for(let j=0;j<4;j++)step(lip-2.32+j*.33,lip-1.99+j*.33,.096+(top-.096)*(j+1)/4);
step(lip-1,lip,top);
for(let n=0;n<flights;n++){
  const start=lip+n*(steps*run+landing);
  for(let j=0;j<steps;j++)step(start+j*run,start+(j+1)*run,top-(n*steps+j+1)*drop);
  if(n+1<flights)step(start+steps*run,start+steps*run+landing,top-(n+1)*steps*drop);
}
// Use the same tread geometry for the two feet and the stair mesh.
// Interpolate the torso, never the planted shoe.
const contacts=[];
for(const {a,b,y} of stairs){
  const count=Math.max(1,Math.round((b-a)/.33));
  for(let i=0;i<count;i++)contacts.push({s:a+(b-a)*(i+.5)/count,h:y});
}
contacts.push({s:base+.16,h:floor});
export function footing(s,streetY){
  if(s<stairs[0].a-.16)return {h:streetY};
  if(s>=base+.16)return {h:floor};
  const index=contacts.findIndex(step=>step.s>=s);
  const a=contacts[index-1]||{s:stairs[0].a-.16,h:streetY},b=contacts[index];
  const f=clamp((s-a.s)/(b.s-a.s),0,1);
  const k=f<.5?index-1:index,fixed=k<0?a:contacts[k];
  const start=contacts[k-1]||a,end=contacts[k+1]||b;
  const u=clamp(.5+(s-fixed.s)/(b.s-a.s),0,1);
  return {h:a.h+f*(b.h-a.h),foot(side,moving){
    if(!moving||(side===1)===(k%2===0))return fixed;
    return {s:start.s+(end.s-start.s)*u*u*(3-2*u),h:start.h+(end.h-start.h)*u+.17*Math.sin(Math.PI*u)};
  }};
}

// Continuous normals prevent lateral steering jumping at a bend.
export function path(vertices){
  let length=0;
  const points=vertices.map(([x,s,w],i)=>{
    if(i)length+=Math.hypot(x-vertices[i-1][0],s-vertices[i-1][1]);
    return {x,s,w,d:length};
  });
  function sample(at){
    const d=clamp(at,0,length);
    let k=1;
    while(k<points.length-1&&d>points[k].d)k++;
    const a=points[k-1],b=points[k],f=(d-a.d)/(b.d-a.d);
    return {x:a.x+f*(b.x-a.x),s:a.s+f*(b.s-a.s),w:a.w+f*(b.w-a.w)};
  }
  function at(d,offset=0){
    const p=sample(d),a=sample(d-.62),b=sample(d+.62);
    const theta=Math.atan2(b.x-a.x,b.s-a.s),side=clamp(offset,-p.w,p.w);
    return {x:p.x+Math.cos(theta)*side,s:p.s-Math.sin(theta)*side,theta,side};
  }
  return {at,length,points};
}
export const lockerS=87;
export function walkways(street){
  const shared=[[...local(street),0],[-1.65,-9.18,.48]];
  const landing=[.72,20,0];
  const ramp=path([...shared,[-1.17,-9,.32],[upX,-8.47,.22],[upX,lip-.4,0],
    [upX,lower+.68,0],[upX,17.3,.18],[-.56,18.64,.25],landing]);
  const fixed=path([...shared,[-.23,-9.03,.4],[.46,-8.68,.29],[stairX,-8.08,.24],
    [stairX,lip-.2,.21],[stairX,base,.23],[stairX,18.55,.46],landing]);
  const hall=path([landing,[2.2,20.58,.78],[7.4,20.58,1.74],[14.9,20.58,1.23],
    [16.2,20.98,1],[16.93,21.77,.86],[17.08,23.18,1.35],
    [17.08,31,2.12],[17.08,70,2.15],[16.68,81,1.51],[16.48,lockerS,1.17],
    [16.85,95,1.68],[16.85,102.41,1.13],[16.56,103.9,.87],[15.62,104.9,.9],
    [14.1,105.37,1.17],[10.31,105.37,1.64],[9.02,105.79,1.15],
    [8.26,106.7,.67],[8,108,.69],[8,113,.77],[8,124.5,.78],[7.68,125.5,.47]]);
  return {fixed,ramp,hall};
}
