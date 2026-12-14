import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {centralPosition} from '../js/central-position.js';
import {centralReturnLane} from '../js/central-return-lane.js';
import {westBlockFurniture} from '../js/zhongshan-west-block.js';
import {cornerFixtures,edgeShell} from '../js/park-corner.js';
import {kaohsiungSideDeck} from '../js/kaohsiung-bridge-deck.js';
import {parkWestWalk} from '../data/central-return-walk.js';
import {parkWalk,parkJoin,marks,slabs as steppingStones,world,slabTop} from '../data/r9-park-walk.js';
import {rightUp,landing,b1,rise,plazaY,toiletDoor,hallPath,walkToLift,liftTower} from '../data/r9-concourse.js';
import {cycleTime,cabinPose,stepFree,liftMarks,liftRise,wufuJoin,cornerY} from '../data/r9-access.js';
import {stationModel} from '../js/r9-model.js';
import {liftApron} from '../js/r9-lift.js';
import {theatre,theatreKey,palmRows,parkCrossing,paintedCrossing,curbInset} from '../js/r9-park-features.js';
import {default as mappedRoads} from '../data/route-streets.js';
import {bankExit,minshengCross,hedongWalk} from '../data/hedong-bank.js';
import {terminalApproach,terminalToQuay} from '../data/central-terminal-walk.js';
import {terminalC9Frontage,terminalRoofKeys} from '../js/terminal-c9-frontage.js';
import {museumEntranceVisit,museumPoint,museumSteps} from '../data/literature-entrance.js';
import landmarks from '../data/preview-landmarks.js';

const read=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const scope=vm.createContext({});
vm.runInContext(read('../assets/three.min.js'),scope);
globalThis.THREE=scope.THREE;
const {routes}=JSON.parse(read('../data/recommendations.json'));
const route=routes.find(r=>r.variantId==='central-52'),course=previewCourse(route);
const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const {full,rawIndices,laneIndices,fullLengths}=assemblePreviewLane(course,route.variantId,project);
const locationAt=centralPosition(course,rawIndices,laneIndices,fullLengths);
assert.ok(locationAt,'all location cues on the corrected walk resolve in order');
for(const [metres,expected] of [[0,'總館'],[420,'成功二路'],[588,'海邊路'],[2362,'高雄橋'],[2413,'高雄橋'],
  [2530,'河東路'],[3140,'民生二路'],[3700,'園路'],[4122,'五福三路'],[4730,'中山二路'],[4950,'四維'],
  [5047,'中山二路'],[5124,'興中'],[5304,'三多商圈'],[5610,'新光路'],[fullLengths.at(-1),'總館']]){
  assert.ok(locationAt(metres).includes(expected),metres+' m near '+expected+' got '+locationAt(metres));
}
assert.equal(centralPosition({...course,version:'changed'},rawIndices,laneIndices,fullLengths),null);
const closest=(x,z)=>Math.min(...full.slice(1).map((b,i)=>{
  const p=new THREE.Vector3(x,0,z);
  return new THREE.Line3(full[i],b).closestPointToPoint(p,true,new THREE.Vector3()).distanceTo(p);
}));
assert.deepEqual(course.coordinates,route.geometry.flatMap(leg=>leg.coordinates));
assert.equal(centralReturnLane({...course,version:undefined},project).size,0);
assert.ok(full[0].distanceTo(full.at(-1))<.01,'same library pavement on departure and return');
assert.ok(laneIndices.every((n,i)=>i===0||n>=laneIndices[i-1]),'ordered leg, stop and audit indices');
for(const p of parkWestWalk){
  const {x,z}=project(p);assert.ok(closest(x,z)<.02,'park-side bends survive resampling');
}
// The museum garden turns twice before the tree-lined walk. A chord
// across this lawn is shorter, but misses both the junction and the pavers.
for(const [x,z] of [[798,-1697.1],[803.9,-1695.7],[814.7,-1658.5],[817.03,-1645.19],[806.97,-1639.21]]){
  assert.ok(closest(x,z)<.02,'follow the garden fork to Zhonghua Road');
}
assert.ok(closest(803.52,-1689.74)>1.5,'keep the diagonal off the planted corner');
for(const [x,z] of westBlockFurniture)
  assert.ok(closest(x,z)>1.3,'west sidewalk stays clear of the bus stop, planters and trees');
for(const [x,z] of cornerFixtures)
  assert.ok(closest(x,z)>1.36,'separate the palms, fins and signal poles from the Wufu bend');
const pavilion=mappedRoads.buildings.find(b=>b[1][0][0]===926.1&&b[1][0][1]===-1498.4);
assert.ok(pavilion&&edgeShell(pavilion)[0]<pavilion[0]);
assert.equal(edgeShell(pavilion)[1],pavilion[1],'low pavilion keeps its mapped footprint');
// The station is optional. Check both ends against the actual exit and
// adopted pavement, not the MRT point of interest or a route-card hotspot.
assert.ok(hallPath.includes(toiletDoor));
// The two R9 visits share the concourse but not the stairs or the join.
const lowerDoor={x:walkToLift.at(-1)[0],s:walkToLift.at(-1)[1],h:0};
const upperDoor=stepFree.pose(0);
const gap3=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s,a.h-b.h);
for(const up of [true,false]){
  let previous=cabinPose(0,up);
  assert.ok(gap3(previous,up?lowerDoor:upperDoor)<1e-6);
  for(let i=1;i<=cycleTime*60;i++){
    const p=cabinPose(i/60,up);
    assert.ok(gap3(previous,p)<.065,'continuous boarding, lift and exit');
    assert.ok((p.h-previous.h)*(up?1:-1)>=0);
    if(p.h>0&&p.h<liftRise){
      assert.equal(p.s,liftTower.s);
      assert.equal(p.lowerDoor+p.upperDoor,0,'doors closed during lift travel');
    }
    if(Math.abs(liftTower.s-p.s-liftTower.door)<.64)
      assert.ok(p.lowerDoor+p.upperDoor>.99,'wheels cross an open door');
    previous=p;
  }
  assert.ok(gap3(previous,up?upperDoor:lowerDoor)<1e-6);
}
const apronModel=stationModel(new THREE.Scene());
apronModel.sign=()=>{};
liftApron(apronModel);
const pathWorld=d=>{const p=stepFree.pose(d);return world(p.x,p.s);};
assert.ok(pathWorld(liftMarks.foot)[1]<pathWorld(liftMarks.top)[1]-15,'descend to the north');
for(let d=0;d<stepFree.length;d+=.04){
  const p=stepFree.pose(d),q=stepFree.pose(d+.04);
  assert.ok(gap3(p,q)<.041&&q.h<=p.h+1e-7,'no stair or height snap on the east walk');
  assert.ok(!apronModel.blocked(p.x,p.s,p.h,.51),'ramp rails clear the chair');
  if(d>liftMarks.street){
    const [e,n]=pathWorld(d);
    assert.ok(e>1103&&e<1129&&n<=wufuJoin[1]+.001,'stay on the park side before Wufu');
  }
}
apronModel.dispose();
const [exitX,exitZ]=pathWorld(stepFree.length);
assert.ok(Math.hypot(exitX-wufuJoin[0],exitZ-wufuJoin[1])<1e-6);
assert.ok(closest(exitX,exitZ)<.02&&Math.abs(stepFree.pose(stepFree.length).h+b1-cornerY)<1e-6);
assert.ok(closest(...pathWorld(0))>150,'the optional station is off the main course');
const head=parkWalk.pose(0),toe=parkWalk.pose(parkWalk.length);
assert.ok(Math.hypot(head.x-rightUp,head.s-landing,head.h-rise)<1e-5);
assert.ok(closest(...parkJoin)<.02);
const curb=world(toe.x,toe.s);
assert.ok(Math.hypot(curb[0]-parkJoin[0],curb[1]-parkJoin[1])<1e-5);
assert.equal(theatreKey,'886,-1599');
assert.equal(theatre.length,24,'grandstand inner and outer arcs');
assert.equal(palmRows.length,2,'one mapped row on either side');
const zebra=paintedCrossing(parkCrossing);
assert.ok(Math.hypot(parkCrossing.at(-1)[0]-curb[0],parkCrossing.at(-1)[1]-curb[1])<.06,
  'footway node is still the endpoint on the pavement');
assert.ok(Math.hypot(zebra.at(-1)[0]-curb[0],zebra.at(-1)[1]-curb[1])>curbInset,
  'crossing paint starts beyond the curb');
assert.deepEqual(zebra.slice(0,-1),parkCrossing.slice(0,-1));
assert.equal(paintedCrossing(parkWestWalk),parkWestWalk);
const onWufu=mappedRoads.crossings.find(c=>Math.hypot(c[0][0]-wufuJoin[0],c[0][1]-wufuJoin[1])<.1);
const onZhongshan=mappedRoads.crossings.find(c=>c.at(-1)[0]===1111.5&&c.at(-1)[1]===-1468.1);
assert.deepEqual(paintedCrossing(onWufu)[0],[1104.2,-1458.3],'start at the kerb beyond the join');
assert.deepEqual(paintedCrossing(onZhongshan).at(-1),[1116.8,-1468.5],'end before the curve');
assert.deepEqual(onWufu[0],[1103.2,-1461.9],'map node on the path is unchanged');
assert.ok(Math.abs(parkWalk.pose(marks.plaza).h+b1-plazaY)<1e-5);
assert.ok(parkWalk.stepTops.every((t,i,a)=>i===0||t.h<a[i-1].h));
for(let d=0;d<parkWalk.length;d+=.04){
  const p=parkWalk.pose(d),q=parkWalk.pose(d+.04);
  const [east,south]=world(p.x,p.s);
  assert.ok(Math.hypot(q.x-p.x,q.s-p.s,q.h-p.h)<.06,'no jumps in the park');
  if(south<-1662)assert.ok(east>948.9,'turn before the bridge deck');
  if(d>=marks.green+12)assert.ok(south>-1662,'leave the bridge approach to the south');
  if(d>marks.gate)assert.ok(south<-1533.94&&east>843.53,'stay on park side');
  if(d>marks.slabs+.1&&d<marks.lip-1){
    const plant=p.foot(1,false),[x,z]=world(plant.x,plant.s);
    assert.equal(plant.h,slabTop);
    assert.ok(steppingStones.some(([a,b])=>Math.hypot(a-x,b-z)<.01),'one foot on a discrete slab');
  }
}
for(const p of [...hedongWalk,...bankExit,...minshengCross]){
  const {x,z}=project(p);assert.ok(closest(x,z)<.02,'river crossing landings and the east bank stay connected');
}
for(const p of [...terminalApproach,...terminalToQuay]){
  const {x,z}=project(p);assert.ok(closest(x,z)<.025,'ground sidewalks connect both C9 legs to the river path');
}
const terminalGate=course.coordinates.findIndex(([lat,lon])=>lat===22.6115598&&lon===120.2937339);
assert.ok(terminalGate>0);
assert.equal(rawIndices[terminalGate],rawIndices[terminalGate+1],'same stop at C9');
assert.ok(closest(415.8,-57)>10,'avoid the elevated terminal service driveway');
const previousRoofs=landmarks.buildings.filter(([,ring])=>terminalRoofKeys.includes(ring[0].map(Math.round).join()));
assert.equal(previousRoofs.length,2,'replace only the two former extruded C9 canopy shells');
const slabs=[];
terminalC9Frontage({nearby:new Set(['near']),key:()=> 'near',P:()=>null,tree(){},beam(){},panel(){},
  slab(ring,y){slabs.push({ring,y});}});
assert.equal(slabs.filter(s=>s.y<1).length,2,'two distinct platforms at ground level');
assert.equal(slabs.filter(s=>s.y>2).length,2,'each platform has its own open shelter');
for(const {ring} of slabs)for(const [x,z] of ring)
  assert.ok(closest(x,z)>5,'running itinerary stays off the railway and its platforms');
for(const [x,z] of [[1017.2,-1430.6],[1024.3,-1439],[1032.1,-1441.5],[1038.8,-1444.1],[1050.5,-1442.8]])
  assert.ok(closest(x,z)>1.2,'pass on open paving behind the lights, benches and palm');
const turn=course.coordinates.findIndex(([lat,lon])=>lat===22.6205524&&lon===120.2899223);
const bridge=course.coordinates.slice(turn-3,turn+4).map(project);
for(let i=1;i<bridge.length;i++)assert.ok(kaohsiungSideDeck(bridge[i-1],bridge[i]),'both directions meet the bridge deck');
const poseAt=i=>full[laneIndices[rawIndices[i]]];
assert.ok(poseAt(turn-3).distanceTo(poseAt(turn+3))<.01,'bridge returns to its own landing');
const museumLane=museumEntranceVisit.walk.geometry[0].coordinates.map(project);
const stepsAt=v=>{const [x,z]=museumPoint(0,v);return {x,z};};
const {front,tread,lower,upper,count}=museumSteps;
const kerb=stepsAt(front-.6),top=stepsAt(front+tread*count+.7);
for(const mode of ['bike','wheelchair']){
  for(const [a,b] of [[kerb,top],[top,kerb]])assert.ok(museumEntranceVisit.stairsBetween(a,b,mode));
  assert.ok(!museumEntranceVisit.canStand(stepsAt(front+.2),mode));
  assert.ok(museumEntranceVisit.canStand(museumLane[0],mode));
  assert.ok(museumEntranceVisit.canStand(museumLane.at(-1),mode));
}
for(const mode of ['run','walk','cane'])assert.ok(!museumEntranceVisit.stairsBetween(kerb,top,mode));
for(let i=0;i<count;i++){
  const {x,z}=stepsAt(front+tread*(i+.5));
  assert.ok(Math.abs(museumEntranceVisit.floor(x,z)-(lower+(i+1)*(upper-lower)/count))<.001);
}
assert.ok(!course.legIds.includes('museum-north-court'),'optional entrance walk stays separate from the loop');
console.log('Central loop: library closure, full park bends, boarding bay clearance and both bridge ramps PASS');
