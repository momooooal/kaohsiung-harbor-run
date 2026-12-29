// Run from the project root with node scripts/test-recorded-harbor.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {previewCourse,clearanceGeometry} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import clear from '../data/preview-clearance.js';
import {c9Frame} from '../js/c9-passenger-walk.js';
import {northWalk} from '../js/xinguang-north.js';
import {dolphinPlazaY} from '../js/dolphin-landing.js';
import {fishGround} from '../js/fishing-port.js';
import {hamasenWalk} from '../js/hamasen-apron.js';
import {deckHeight,dolphinDescent} from '../js/route-decks.js';
import {readRun,recordedLane} from '../js/recorded-harbor.js';

const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('assets/three.min.js','utf8'),ctx);
globalThis.THREE=ctx.THREE;
const id='harbor-108';
const route=JSON.parse(fs.readFileSync('data/recommendations.json')).routes.find(r=>r.variantId===id);
const course=previewCourse(route);
const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const digest=createHash('sha256').update(JSON.stringify(clearanceGeometry(route,course))).digest('hex');
assert.equal(digest,clear[id].geometry);
const saved=assemblePreviewLane(course,id,project,clear[id].edges);
const xml=fs.readFileSync('assets/gpx/kaohsiung-harbor-run-20261212.gpx','utf8');
const track=readRun(xml);
assert.equal(track.length,4738);
assert.throws(()=>readRun(xml.replace('22.6069421','22.6069422')));
assert.throws(()=>recordedLane({...saved,full:saved.full.slice(1)},track,project));
const run=recordedLane(saved,track,project);
const {main,mainLengths,spans,source,full,forkIndex,joinIndex}=run;
assert.ok(main[0].equals(project(track[0])));
assert.ok(main.at(-1).distanceTo(project(track.at(-1)))<2); // clear the station sidewall
assert.ok(mainLengths.every((d,i)=>i===0?d===0:d>mainLengths[i-1]));
// Same recording, including the narrow railway-side correction, not a
// crossing at the earlier exhibition zebra or a detour through the office.
assert.ok(Math.abs(mainLengths.at(-1)-11653.22)<.1);
const westGate=main.filter(p=>p.x>791&&p.x<794&&p.z>-21&&p.z<-8);
assert.equal(westGate.length,2);
assert.ok(westGate[0].z < -18 && westGate[1].z > -11,'C8 outbound pavement must be distinct from the return crossing');
const [firstRail,lastRail]=run.railEdges;
const officeEdge=full.slice(firstRail,lastRail+1);
const across=p=>(p.x-1514)*.9403+(1620-p.z)*.3404;
assert.ok(across(officeEdge[0])<5);
assert.ok(across(officeEdge.at(-1))>16);
assert.match(run.street(4000),/展覽館北側/);
assert.match(run.street(4050),/成功二路/);
assert.match(run.street(4300),/新光路南側/);
for(const t of track.slice(1531,1561)){
  const p=project(t);
  assert.ok(officeEdge.slice(1).some((b,i)=>
    new THREE.Line3(officeEdge[i],b).closestPointToPoint(p,true,new THREE.Vector3()).distanceTo(p)<3.6));
}
for(let i=firstRail;i<=lastRail;i++){
  assert.equal(run.railMargin(i).modes.wheelchair.status,'unverified');
  assert.equal(run.railMargin(i).modes.bike.status,'dismount');
}
assert.equal(run.railMargin(lastRail+1),null);
for(const p of officeEdge.slice(-2)){
  const s=(1514-p.x)*.3404+(1620-p.z)*.9403;
  assert.ok(across(p)>16-(s-1640)*.015&&across(p)<18-(s-1640)*.015);
}
assert.deepEqual(spans.map(s=>s.end),[70,444,482,503,712,727,901,1122,1428,1475,
  1707,1817,2060,2291,2540,2810,2924,3023,3166,3456,3641,3779,3858,3946,4028,4076,4390,4738]);
assert.deepEqual(run.starts.map(s=>s.id),['xinguang-north','dolphin-west','dayong-passage','kw2','xinbin']);
for(const [i,s] of run.starts.entries()){
  assert.ok(s.at>(run.starts[i-1]?.at??0));
  assert.equal(main[mainLengths.indexOf(s.at)],full[s.index]);
}
assert.match(run.street(9700),/捷興/);
assert.match(run.street(10000),/漁港/);
assert.match(run.street(10175),/新濱/);
assert.match(run.street(10360),/輪渡站/);
assert.ok(spans.every((s,i)=>s.at>(spans[i-1]?.at??0)));
assert.equal(spans.at(-1).at,mainLengths.at(-1));
assert.ok(full[forkIndex].equals(full[joinIndex]));
assert.ok(joinIndex>forkIndex);
assert.equal(run.atOld(77),run.atOld(147));
assert.equal(run.accesses.length,4);
for(const a of run.accesses){
  assert.ok(main.includes(a.join)&&!main.includes(a.points.at(-1)),a.id);
}
assert.equal(source.length,full.length-1);
for(const i of [352,355,356,357,414,431])assert.ok(source.includes(i));
// The whole runner corridor must clear the C9 ramp and both guardrails.
// Check edges too. Cutting the corner previously went right over the toe.
for(let i=run.oldToNew[353];i<run.oldToNew[355];i++){
  assert.equal(source[i],null);
  assert.equal(run.advisories[i],i<run.oldToNew[354]?353:354);
  for(let j=0;j<=100;j++){
    const p=full[i].clone().lerp(full[i+1],j/100);
    const [u,v]=c9Frame(p.x,p.z);
    if(u<20)assert.ok(v>.4);
    if(u<7.5)assert.ok(v>4&&v<8);
    assert.ok(Math.hypot(u-13.4,v-2.1)>1);
  }
}
const landing=c9Frame(full[run.oldToNew[357]].x,full[run.oldToNew[357]].z);
assert.ok(Math.hypot(landing[0]+64.7,landing[1]+1)<.6);
const pierTurn=run.oldToNew[369];
assert.ok(full[pierTurn+5].equals(project(track[2573])));
for(let i=pierTurn+1;i<pierTurn+6;i++){
  const {x,z}=full[i];
  assert.ok(.893*(x-79.4)+.45*(z+397.7)>1,'quay corner should not scrape the waterside rail');
  assert.ok(z<full[i-1].z,'turn north on the ground-level apron');
}
const gymTip=run.oldToNew[310];
assert.ok(full[gymTip].equals(project(track[1813])));
assert.ok(full[gymTip-1].equals(full[gymTip+1]));
assert.deepEqual(run.advisories.slice(gymTip-1,gymTip+1),[309,310]);
assert.ok(Math.abs(run.atOld(310)-4699.24)<.1);
// P1818–2060: the return from the gym stays on the north side. Keep
// the Ziqiang crosswalk and the 85 Tower forecourt separate from bays.
const northIndex=full.findIndex(p=>p.x===northWalk[0][0]&&p.z<0);
assert.ok(northIndex>0);
for(const [i,[x,z]] of northWalk.entries()){
  const p=full[northIndex+i];
  assert.equal(p.x,x);
  assert.equal(p.z,z);
  if(i)assert.ok(x<northWalk[i-1][0]);
  if(x>=1125)assert.ok(z+.36*x>271&&z+.36*x<275);
  if(x>=958&&x<=1097)assert.ok(z+.36*x>276&&z+.36*x<279);
}
assert.deepEqual(northWalk.slice(11,14).map(p=>p[0]),[1119.8,1110.2,1100]);
// The west fork follows the concert hall ramp to grade. A warning may
// survive a change of branch, but the other branch's elevation may not.
let level=3.35;
for(const [i,edge] of dolphinDescent.entries()){
  const j=run.descentStart+i;
  assert.equal(edge.span.id,'1019915763');
  assert.equal(source[j],null);
  assert.equal(run.advisories[j],434);
  assert.ok(Math.hypot(full[j].x-edge.a[0],full[j].z-edge.a[1])<.05);
  assert.deepEqual([full[j+1].x,full[j+1].z],edge.b);
  assert.ok(Math.abs(level-deckHeight(edge,...edge.a))<.001);
  const down=deckHeight(edge,...edge.b);
  assert.ok(down<level);
  level=down;
}
assert.ok(Math.abs(level+.14-dolphinPlazaY)<.001,'west ramp must meet the hex paving');
const lastRamp=dolphinDescent.at(-1);
for(const s of [-1.3,0,1.3]){
  const [x,z]=lastRamp.point(1,s);
  assert.ok(Math.abs(deckHeight(lastRamp,x,z)+.14-dolphinPlazaY)<.001);
}
for(let j=483;j<=486;j++){
  const edge=run.oldToNew[j];
  assert.equal(source[edge],null);
  assert.equal(run.advisories[edge],j);
  assert.equal(run.oldToNew[j+1],edge+1);
}
// The red walk sits on the warehouse side of the painted lane.
assert.ok(full[run.oldToNew[485]].equals(new THREE.Vector3(-784,0,-1019.1)));
// C13: stay on the landward promenade until the east end, then outside
// the two mapped shelters rather than through GPS fixes on the platform.
for(const i of [3460,3468,3480,3496,3508]){
  const p=project(track[i-1]);
  const distance=Math.min(...full.slice(run.oldToNew[487]+1,run.oldToNew[488]+1)
    .map((v,k)=>new THREE.Line3(full[run.oldToNew[487]+k],v)
      .closestPointToPoint(p,true,new THREE.Vector3()).distanceTo(p)));
  assert.ok(distance<1.2);
}
// Leave room on the promenade side of the white return fence.
const gate=full[run.oldToNew[489]];
assert.ok((gate.x+143.9)*.46-(gate.z+686.7)*.888<-4.2);
assert.equal(run.dismount(run.oldToNew[489]),true);
// The bend at KW2 is not a chord across the end of the steel frame.
// After the bend the path stays between the terrace and the quay edge.
const corner=spans.find(s=>s.end===3641).index,west=spans.find(s=>s.end===3779).index;
for(let i=3698;i<=3779;i++){
  const p=project(track[i-1]);
  assert.ok(full.slice(corner,west).some((a,j)=>new THREE.Line3(a,full[corner+j+1])
    .closestPointToPoint(p,true,new THREE.Vector3()).distanceTo(p)<.39));
}
for(const {x,z} of full.slice(corner,west+1)){
  const s=-.8944*(x+1256)-.4472*(z+946),n=.4472*(x+1256)-.8944*(z+946);
  if(s>=0&&s<170&&n<0)assert.ok(n< -14.8&&n> -21.5);
}
// Bracket the parking cut at the fish market by actual approach points.
const market=full.findIndex(p=>p.x===-2005.68&&p.z===-985);
const arch=full.findIndex(p=>p.x===-2028.02),turn=run.oldToNew[544];
assert.ok(market>west&&arch>market&&turn>arch);
assert.ok(full[market+8].distanceTo(project(track[4003]))<.01);
const frame=p=>[(6*(p.x+1964)+57*(p.z+1081))/Math.hypot(6,57),
  (-57*(p.x+1964)+6*(p.z+1081))/Math.hypot(6,57)];
for(let j=market;j<run.oldToNew[551];j++){
  for(let k=0;k<=20;k++){
    const p=full[j].clone().lerp(full[j+1],k/20);
    const x=p.x-.046*(p.z+990);
    if(p.z< -959)assert.ok(x> -2009||x< -2020,'never cut across the parking bays');
    if(p.z>=-959)assert.ok(Math.hypot((p.x+2013.05)/5.46,(p.z+959)/6.54)>1.06);
    const [d,w]=frame(p);
    if(d>=6&&d<=24)assert.ok(w>66.04&&w<67.46,'west of the entrance bollards');
    if(d<=1&&d>=-10)assert.ok(Math.abs(w-69.1)<1.55,'stay on the ferry zebra');
  }
}
assert.ok(full.slice(turn,run.oldToNew[551]).every(p=>p.x>-2037));
assert.ok(run.accesses.find(a=>a.id==='ice').join===full[turn]);
assert.ok(full[run.oldToNew[565]].x> -2046&&full[run.oldToNew[566]].x< -2057);
for(let i=run.oldToNew[551];i<run.oldToNew[590];i++){
  assert.ok(Number.isInteger(source[i]??run.advisories[i]),'quay advice follows the new pavement');
  assert.ok(run.ferryFloor(i,full[i]).level>0);
  const {x,z}=full[i];
  if(z< -1482&&z> -1512)assert.ok(x< -2073.9,'pass behind the dock row');
  if(z< -1327&&z> -1347)assert.ok(x> -2062,'pass east of the pavilion');
}
// P4407 and P4427 are separate western turns. Check the continuous
// curve between them instead of just checking the point at the curb.
const tunnelIndex=n=>full.findIndex(p=>p.distanceTo(project(track[n-1]))<.01);
const parking=tunnelIndex(4407),office=tunnelIndex(4427);
const local=({x,z})=>[(x+2048.28)*.8525+(z+1556.59)*.5228,
                       (z+1556.59)*.8525-(x+2048.28)*.5228];
assert.ok(parking>run.oldToNew[590]&&office>parking);
assert.equal(main[mainLengths.indexOf(run.tunnelAt)],full[office]);
assert.match(run.street(run.tunnelAt),/隧道/);
assert.match(run.street(run.tunnelAt+1),/臨海/);
let changedSides=0;
for(let i=run.oldToNew[590];i<full.length-1;i++){
  assert.ok(Number.isInteger(source[i]??run.advisories[i]),'retain street mobility advice');
  const [m,r]=local(full[i]),[n,t]=local(full[i+1]);
  if(i<office&&r>=-4.8&&t< -4.8)changedSides++;
  if(i>=office)assert.ok((n>m||m>600)&&t< -7.75,'stay on school side to O1-2');
  for(let j=0;j<=32;j++){
    const [s,y]=local(full[i].clone().lerp(full[i+1],j/32));
    if(i<office&&y<1.95&&y> -10.85)assert.ok(Math.abs(s+19.6)<1.2,'cross at the west zebra');
    if(s>=580.4&&s<=599.6)assert.ok(Math.abs(y+13+(s-580.3)*.194)<.55,'no diagonal through the junction');
    if(s>599.6&&y<=-33&&y>=-53.5)assert.ok(s>599.42&&s<602,'between bus poles and exit parapet');
  }
}
assert.equal(changedSides,1);
// Compare the actual meshes with the retained course. The recording
// has no fixes between P4003 and P4004. Avoid both planted ends.
{
  const surfaces=new Map();
  const v=([x,z])=>new THREE.Vector3(x,0,z);
  const collect=(a,b,c,d,y,material)=>{
    if(!surfaces.has(material))surfaces.set(material,[]);
    const triangles=surfaces.get(material);
    triangles.push(new THREE.Triangle(v(a),v(b),v(c)),new THREE.Triangle(v(b),v(c),v(d)));
  };
  const under=(p,material)=>surfaces.get(material).some(t=>t.containsPoint(p));
  fishGround(collect,()=>{},true);
  for(let i=market;i<market+8;i++){
    for(let k=0;k<=50;k++){
      const p=full[i].clone().lerp(full[i+1],k/50);
      assert.ok(under(p,'marketCement'),'south turn on market apron');
      assert.ok(!under(p,'grass')&&!under(p,'grassBlock'),'keep clear of both islands');
    }
  }
  hamasenWalk(collect,()=>{});
  for(let i=office-1;i<=office;i++){
    for(let k=0;k<=50;k++){
      const p=full[i].clone().lerp(full[i+1],k/50);
      assert.ok(under(p,'binhaiPaint'),'both directions stay on the north green strip at the office');
    }
  }
}
assert.equal(source[run.oldToNew[629]],629);
for(const [i,old] of source.entries()){
  if(old===null)continue;
  assert.ok(full[i].equals(saved.full[old])&&full[i+1].equals(saved.full[old+1]));
}
console.log('Harbor recording, open path, surface references and optional walks OK');

import {bindGreenway,first,second,canal,north,bridgeLevel} from '../js/chenggong-path.js';
import {greenwayWalk} from '../js/chenggong-greenway.js';
import {shidaiGround} from '../js/chenggong-junction.js';
import {wells,mergeEnd} from '../js/chenggong-lanes.js';
import {chenggongC6} from '../js/chenggong-c6.js';

// West of Chenggong Road, from the C5 crossing through the C6 approach.
// Compare the actual tessellated triangles with contact, not just nodes.
{
  const walk=bindGreenway(full,run.fullLengths);
  assert.ok(walk);
  assert.equal(bindGreenway([...full].reverse(),run.fullLengths),null);
  const triangles=[];
  const finishes=new Map();
  const v=([x,z],y=0)=>new THREE.Vector3(x,y,z);
  const quad=(a,b,c,d,h,mat)=>{
    const [A,B,C,D]=[a,b,c,d].map(p=>v(p,typeof h==='function'?h(p):h));
    const face=[new THREE.Triangle(A,C,B),new THREE.Triangle(B,C,D)];
    triangles.push(...face);
    if(!finishes.has(mat))finishes.set(mat,[]);
    finishes.get(mat).push(...face);
  };
  for(const path of [[[1513.9],[1446.5],[1376.6]],[[1346.2],[1304.1]]])
    assert.ok(greenwayWalk(path,2.6,quad,()=>{}));
  let last;
  for(const line of [first,second,canal,north]){
    const index=full.findIndex(q=>q.distanceTo(v(line(0)))<.02);
    assert.ok(index>0);
    for(let i=0;i<=250;i++){
      const s=line.lengthM*i/250;
      const limit=walk.limit(run.fullLengths[index]+s);
      assert.ok(limit<=1.041);
      for(const r of [-limit,0,limit]){
        const p=v(line(s,r)),level=walk.surface(index,p);
        assert.ok(Number.isFinite(level));
        if(line===canal)assert.equal(level,bridgeLevel);
        else {
          p.y=level;
          assert.ok(triangles.some(t=>t.closestPointToPoint(p,new THREE.Vector3()).distanceTo(p)<.00001));
        }
        if(last!=null)assert.ok(Math.abs(last-level)<.03);
        last=level;
      }
    }
  }
  // Compare the runner and cycle lanes with the *drawn* surfaces, both
  // sides of the old s=19 seam, the driveway and the approach taper.
  const mats=new Map();
  shidaiGround(quad,()=>{},key=>mats.set(key,{}),mats);
  const {origin,entry,lane,step}=walk.lanes;
  const start=run.fullLengths.indexOf(origin);
  assert.ok(v(lane(entry,false)).distanceTo(full[start-6])<.001);
  assert.ok(v(lane(origin-8.69,false)).distanceTo(v(first(-8.69,-14.98)))<.001);
  const under=(p,mat)=>finishes.get(mat).some(t=>t.closestPointToPoint(p,new THREE.Vector3()).distanceTo(p)<.0001);
  let prev=v(lane(entry,false));
  for(let d=entry;d<origin+mergeEnd;d+=.1){
    const delta=step(d,.23,false);
    assert.ok(delta>0&&Math.abs(step(d+delta,-.23,false)+delta)<1e-7);
    assert.equal(lane(d,true),undefined);
    const p=v(lane(d,false));
    assert.ok(p.distanceTo(prev)<.21,'no corner or merge jumps');
    prev=p;
    const s=d-origin;
    if(s<10)continue;
    const i=start+Number(s>=first.lengthM);
    const line=i===start?first:second;
    const axis=v(line(d-run.fullLengths[i]));
    const foot=p.clone().setY(walk.surface(i,p));
    axis.y=walk.surface(i,axis);
    const crossing=s>=192.9&&s<first.lengthM+4.6;
    assert.ok(under(foot,crossing?'quayApron':i===start?'shidaiTile':'greenway'),'walking surface '+s);
    if(s<294){
      assert.ok(under(axis,Math.abs(s-first.lengthM)<(i===start?4.3:4.6)?'quayApron':'cycleCrossing'),'bike surface '+s);
      assert.ok(axis.distanceTo(foot)>walk.limit(d)+walk.limit(d,true)+.15);
    }
    if(s<193)for(const [t,r] of wells)assert.ok(p.distanceTo(v(first(t,r)))>walk.limit(d)+1);
  }
  assert.ok(prev.distanceTo(v(second(mergeEnd-first.lengthM)))<.11);
  assert.equal(lane(origin+mergeEnd,false),undefined);
  assert.equal(lane(run.fullLengths[start+2],false),undefined);
  const rails=[];
  chenggongC6({nearby:new Set([1380]),key:x=>x,slab(){},beam(){},P:v,
    panel(a,b,y,h){if(h===.028)rails.push(v(a).distanceTo(v(b)));}});
  assert.equal(rails.length,4);
  assert.ok(rails.every(length=>length>82&&length<85));
}
