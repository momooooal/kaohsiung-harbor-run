import {kaixuanFlights} from './r6-treads.js';
import {stationWorld,exitOneLocal} from '../data/r6-public-walk.js';
// All distances here are local metres along the horizontal projection of a
// flight. The renderer, the guide and the passenger use the same cross-section.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const tread=.36;
// Terminate the ceiling below the -0.185 m fallback pavement as well
// as the route-specific paving. Both sides share this same section.
export function wellDepth(e){
  const {run,rise,apron}=dimensions(e);
  return Math.min(run-1,apron+(run-2*apron)*(e.b.y+3.97)/rise);
}
export function crossSection(e,code){
  const half=e.width/2,only=e.escalator==='only',pair=e.escalator==='both';
  const clear=only?0:pair?half-1.5:e.escalator==='up'?half-1.275:half-.155;
  const lane=(half+clear)/2;
  const up=only||pair||code==='R7'||code==='R6'?-lane:lane;
  return {half,clear,up,down:pair||only?-up:null};
}
export function dimensions(e){
  const run=Math.hypot(e.a.x-e.b.x,e.a.z-e.b.z);
  const rise=e.b.y-e.a.y,apron=Math.min(run*.14,1.82);
  const grade=s=>clamp((s-apron)/(run-2*apron),0,1);
  const steps=Math.ceil(rise/.16),pitch=(run-apron*2)/steps;
  return {run,rise,apron,grade,pitch,steps};
}
// A moving stair has its own track. The fixed stair is always available
// for stopping and turning, except at the two escalator-only portals.
export function passage(link,code,up,free,downBelt=false){
  if(!link?.exit||link.kind!=='stair'||link.garden)return link;
  if(link.shihjia)return {...link,ascending:up&&!free};
  if(link.stairHeight)return !free&&(up||link.exit===1&&downBelt)?kaixuanTrip(link,!up):link;
  const only=link.escalator==='only',side=crossSection(link,code);
  const motor=only?up?1:-1:up&&!free&&link.escalator!=='none'?1:
    !up&&!free&&downBelt&&link.escalator==='both'?-1:0;
  const shape=dimensions(link);
  return {...link,motor,lane:motor===1?side.up:motor===-1?side.down:0,...shape,
    enter:shape.apron-.17,crest:shape.run-shape.apron,leave:shape.run};
}
export function onFlight(e,t){
  const {a,b,run,rise,grade,apron,pitch,lane}=e;
  const u=t/e.length,s=u*run;
  const blend=clamp(Math.min(s,run-s)/(apron-.21),0,1);
  const r=lane*blend*blend*(3-2*blend);
  const x=a.x+(b.x-a.x)*u+r*(b.z-a.z)/run;
  const z=a.z+(b.z-a.z)*u-r*(b.x-a.x)/run;
  const y=a.y+grade(s)*rise;
  if(e.motor||s<apron||s>run-apron)return {x,z,y};
  // Match the tread and the stance of the planted foot on descent too.
  const k=Math.floor((s-apron)/pitch),center=apron+(k+.5)*pitch;
  return {x,z,y,s,stair:{h:y,foot(side,moving){
    const swing=moving&&(side===1)!==(k%2===1);
    const f=clamp(.5+(s-center)/pitch,0,1);
    const contact=center+(swing?pitch*(2*f*f*(3-2*f)-1):0);
    return {s:contact,h:a.y+rise*grade(contact)+(swing?.15*Math.sin(f*Math.PI):0)};
  }}};
}

// Kaisyuan: go around the rail returns at the foot, ride the escalator
// beside the stairs, clear its comb, then walk down the short outer steps.
// s increases INTO the station. Both entrances share the film-walk axes.
export function kaixuanAxis(n,s,r,y){
  const reverse=n===1;
  return {...stationWorld(reverse?exitOneLocal.s+9.60-s:s-9.7,reverse?exitOneLocal.r-r:r),y};
}
function kaixuanTrip(link,down){
  const n=link.exit,knots=kaixuanFlights[n],top=knots[2],foot=knots.at(-1);
  // Use the centres of the actual strips in metro-kaixuan.js. Exit 1's
  // descending belt is beyond its upward neighbour, past the top rails.
  const lane=n===3?-2.475:down?-3.1075:-1.8425;
  const turn=1.88,enter=turn*2+.58-lane,crest=enter+foot.s-top.s;
  const run=crest+top.s-lane;
  const drive=down?{enter:run-crest,crest:run-enter,leave:run-enter+.81,motor:-1}
    :{enter,crest,leave:crest+.81,motor:1};
  return {...link,run,...drive,lowerTurn:enter,upperTurn:crest,lane,length:run,turn};
}
export function kaixuanPose(e,t){
  const knots=kaixuanFlights[e.exit],top=knots[2],foot=knots.at(-1);
  const {lane,lowerTurn:enter,turn,upperTurn:crest}=e;
  if(e.motor){
    const p=(s,r,y=-7)=>kaixuanAxis(e.exit,s,r,y);
    if(t<turn)return p(foot.s+t,.58);
    if(t<enter-turn)return p(foot.s+turn,.58-(t-turn));
    if(t<enter)return p(foot.s+enter-t,lane);
    if(t<=crest)return p(foot.s-(t-enter),lane,foot.y+(top.y-foot.y)*(t-enter)/(crest-enter));
    const left=t-crest;
    if(left<=.91)return p(top.s-left,lane,top.y);
    if(left<=.91-lane)return p(top.s-.91,lane+left-.91,top.y);
    t=(1-(e.run-t)/foot.s)*e.length;
  }
  const u=t/e.length,s=(1-u)*foot.s, y=e.stairHeight(u);
  const pos=kaixuanAxis(e.exit,s,e.motor?0:.58*clamp((s-knots[1].s-.35)/1.21,0,1),y);
  const j=knots.findIndex(k=>k.s>=s);
  if(j>0&&knots[j].steps){
    const k=knots[j],a=knots[j-1],ds=(k.s-a.s)/k.steps,dy=(k.y-a.y)/k.steps;
    const i=clamp(Math.floor((s-a.s)/ds),0,k.steps-1);
    pos.s=-s;
    pos.stair={h:y,foot(side,moving){
      const f=clamp((s-a.s)/ds-i,0,1);
      const swing=moving&&(side===1)!==(i%2===1);
      const ix=clamp(i+(swing?2*f*f*(3-2*f)-1:0),0,k.steps-1)+.5;
      return {s:-a.s-ds*ix,h:a.y+dy*ix+(swing?.14*Math.sin(Math.PI*f):0)};
    }};
  }
  return pos;
}
