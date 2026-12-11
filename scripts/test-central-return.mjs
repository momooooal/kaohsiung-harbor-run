import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {centralReturnLane} from '../js/central-return-lane.js';
import {kaohsiungSideDeck} from '../js/kaohsiung-bridge-deck.js';
import {parkWestWalk} from '../data/central-return-walk.js';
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
const {full,rawIndices,laneIndices}=assemblePreviewLane(course,route.variantId,project);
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
