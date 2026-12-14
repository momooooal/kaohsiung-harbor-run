import {r9Local,liftTower as tower,plazaY,b1,walkLine} from './r9-concourse.js?v=r9-7';
import {centralSidewalks} from './central-sidewalks.js';

// R9 exit 1 — station_plan?id=6c807b0d31af47e7ab41191191b0f2d3 (KRTC).
// Film 1 01:08–01:20 locates the B1 lift. Film 2 00:08–00:15 shows the
// short plaza stairs, not this exit. Neither film measures the ramp.
// Street View, north descent / south steps (2015-11, direct):
// https://www.google.com/maps/@?api=1&map_action=pano&pano=JUtF9xEGSLzOXxS3WhQJ9Q&heading=0
// https://www.google.com/maps/@?api=1&map_action=pano&pano=A00XG2cvIjhPNfytlExoCw&heading=229
// https://www.google.com/maps/@?api=1&map_action=pano&pano=xceyFi4c_9yF3lyk7CJfew&heading=4
// Zhongshan side, toe of ramp and bus stops (2024-04), Wufu (2026-06).
// https://www.google.com/maps/@?api=1&map_action=pano&pano=BY65dE7yuQN2txLBXD_gng&heading=212
// https://www.google.com/maps/@?api=1&map_action=pano&pano=iN0MH-s0SUcvHb7GUd_7rQ&heading=317
// Coordinates in metres in the R9 model. The upper landing is on the east
// side, NOT the stair landing on the fountain side. Heights are illustrative.
export const apron=plazaY-b1;
export const liftRise=apron+.95;
export const ramp={s:-26.2,top:14.55,foot:31.8,halfWidth:1.23};
const unit=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{const u=unit(t);return u*u*(3-2*u);};
export const slopeHeight=x=>liftRise-(liftRise-apron)*unit((x-ramp.top)/(ramp.foot-ramp.top));

// A cycle visits two landings. Both doors are closed during travel, and
// the chair stops rolling while the cabin moves and the passenger turns.
export const cycleTime=15;
export function cabinPose(seconds,up){
  const t=Math.min(cycleTime,Math.max(0,seconds));
  const board=smooth((t-1.1)/3.2),leave=smooth((t-11)/3.35);
  const u=smooth((t-5.6)/4.2),turn=Math.PI*smooth((t-4.32)/2.8);
  const originDoor=smooth(t/.9)-smooth((t-4.42)/1);
  const destinationDoor=smooth((t-9.87)/.98)-smooth((t-14.35)/.65);
  const a=up?tower.lower:tower.upper,b=up?tower.upper:tower.lower;
  return {
    x:tower.x,s:tower.s-a*(1-board)-b*leave,h:liftRise*(up?u:1-u),
    dx:Math.sin(turn),ds:Math.cos(turn),rolled:a*board+b*leave,
    lowerDoor:up?originDoor:destinationDoor,upperDoor:up?destinationDoor:originDoor
  };
}

// © OpenStreetMap contributors, ways 914410183 and 914410181. The upper
// bridge has stairs to the south. Descend NORTH, turn around on the paved
// apron, then use the park side of the bus stops. Do not enter the road.
const world=(x,z,w)=>[...r9Local([x,z]),w];
const corner=centralSidewalks.find(e=>e.id==='zhongshan').coordinates[0];
export const wufuJoin=[(corner[1]-120.29)*102820,(22.61-corner[0])*110750];
export const eastSide=[
  [1127.75,-1678.2],[1127.19,-1671],[1126.4,-1662.4],[1125.5,-1651],
  [1124.4,-1638.2],[1123.4,-1629.7],[1123.8,-1614.6],[1123.8,-1604.3],
  [1121.2,-1579.2],[1118.2,-1538.65],[1115.2,-1498.1],[1113.8,-1478.8],
  [1113,-1472.5],[1111.5,-1468.1],[1108.5,-1464.6],wufuJoin
];
const apronTurn=[
  [tower.x,tower.s-tower.upper,0],[tower.x,-25.22,.03],
  [12.74,-25.7,.09],[13.08,-26.05,.13],[13.58,ramp.s,.22],
  [ramp.top,ramp.s,.35],[ramp.foot,ramp.s,.35],[32.76,ramp.s,.26],
  [33.31,-26.43,.18],[33.7,-26.91,.15],[33.88,-27.58,.22],
  world(1123.4,-1682.12,.45),world(1125.48,-1682.32,.55),
  world(1126.54,-1682.03,.39),world(1127.44,-1681.25,.32),world(1127.87,-1679.93,.37)
];
const points=[...apronTurn,...eastSide.map(([x,z],i)=>world(x,z,i===eastSide.length-1?0:i>=11?.38:.72))];
const line=walkLine(points);
const to=i=>walkLine(points.slice(0,i+1)).length;
export const liftMarks={top:to(5),foot:to(6),street:to(apronTurn.length),south:to(apronTurn.length+6)};
export const cornerY=.073;
export function streetY(remaining){
  return plazaY+(cornerY-plazaY)*unit(1-remaining/11);
}
export const stepFree={
  ...line,points,
  pose(at,lateral=0){
    const p=line.at(at,lateral);
    return {...p,h:at<=liftMarks.foot?slopeHeight(p.x):streetY(line.length-at)-b1};
  }
};
