import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import clear from '../data/preview-clearance.js';
import {measureTrack} from '../js/recording-track.js';
import {recordedHeart} from '../js/recorded-heart.js';
import {heartApproaches,serviceGates,gatesInReach,reminderState} from '../js/service-paths.js';

import {recordedLane,readRun} from '../js/recorded-harbor.js';
import {stationPortals} from '../js/r6-station-visit.js';
import {entranceApron,zebraStart,sidewalk} from '../js/r7-visit.js';
import {nearbyWalks} from '../js/nearby-walks.js';
import {nearestDistance} from '../js/preview-course.js';
import {addStationGates,harborApproaches} from '../js/service-paths.js';
import {serviceTypes,essentials,serviceArrows} from '../js/service-overlay.js';
import {groupResources,detailServices} from '../js/recommendations.js';

const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('assets/three.min.js','utf8'),ctx);
globalThis.THREE=ctx.THREE;
// Exercise the actual bundled renderer API including switching to the
// underground concourse and disposing from that scene on a route change.
const outside=new THREE.Scene(),inside=new THREE.Scene();
const arrows=serviceArrows(outside);
const ground=d=>new THREE.Vector3(d,0,0);
arrows.draw(0,30,ground);
assert(outside.children[0].visible);
arrows.draw(30,0,ground,inside);
assert.equal(outside.children.length,0);
assert(inside.children[0].visible);
arrows.dispose();
assert.equal(inside.children.length,0);
const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const data=JSON.parse(fs.readFileSync('data/recommendations.json'));
const lane=id=>assemblePreviewLane(previewCourse(data.routes.find(r=>r.variantId===id)),id,project,clear[id].edges);
const saved=lane('heart-5');
const xml=fs.readFileSync('assets/gpx/kaohsiung-heart-vision-bridge-20261220.gpx','utf8');
const run=recordedHeart(saved,measureTrack([[...xml.matchAll(/<trkpt lat="([\d.]+)" lon="([\d.]+)"/g)].map(([,a,b])=>[+a,+b])]),project);
const gates=serviceGates(run.main,run.mainLengths,heartApproaches(saved,project));
const at=id=>gates.filter(g=>g.id===id).map(g=>Math.round(g.at)).sort((a,b)=>a-b);
assert.deepEqual(at('marathons-world-kaohsiung'),[4857]);
assert.deepEqual(at('aozihdi'),[189,5034]);
assert.deepEqual(at('panhua-restroom'),[1551,3477]);
const reach=(d,dir=1)=>gatesInReach(gates,d,dir,'walk',()=>true);
assert.equal(reach(333).length,0,'opposite pavement');
assert.deepEqual(at('heart'),[],'the lake reference is not a toilet door');
assert.deepEqual(at('antai-wc'),[841]);
assert.deepEqual(at('hakka'),[1738,3290]);
assert.equal(reach(818)[0].gate.id,'antai-wc');
assert.equal(reach(868,-1)[0].gate.id,'antai-wc');
assert.equal(reach(1711)[0].gate.id,'hakka');
assert.equal(reach(3310,-1)[0].gate.id,'hakka');
assert.equal(reach(700).length,0,'no shortcut from the lake POI');
for(const g of gates.filter(g=>g.id==='hakka'||g.id==='antai-wc')){
  const wheel=gatesInReach(gates,g.at,1,'wheelchair',()=>true).find(x=>x.gate.id===g.id)?.gate;
  if(g.id==='hakka')assert.equal(wheel,undefined);
  else{
    assert.equal(wheel.walk.pin,'花台旁');
    assert.equal(wheel.at,g.at);
    assert.deepEqual(wheel.walk.points,g.walk.points.slice(0,-2));
    assert.equal(wheel.entrance,wheel.walk.points.at(-1));
    const gap=wheel.entrance.distanceTo(g.entrance);
    assert.ok(gap>1.8&&gap<2.1);
    assert.equal(gatesInReach(gates,g.at+18,-1,'wheelchair',()=>true).find(v=>v.gate.id===g.id).gate.entrance,wheel.entrance);
    // Sample the whole bend, including the inside of each turn.
    for(const [i,p] of g.walk.points.entries()){
      if(!i)continue;
      for(let j=0;j<=20;j++){
        const {x,z}=p.clone().lerp(g.walk.points[i-1],j/20);
        const s=-(x-1168.8)*.44-(z+4609.9)*.898,d=(x-1168.8)*.898-(z+4609.9)*.44;
        for(const [a,b,r] of [[-2.3,3.24,.62],[-2.84,3.08,.48],[-3.7,8.42,.71]])
          assert.ok(Math.hypot(s-a,d-b)>r+.68);
        assert.ok(s<1.8||d>2.6);
      }
    }
    assert.equal(reach(g.at)[0].gate,g,'wheelchair lookup cannot mutate walking gate');
  }
  const near=(x,z)=>g.walk.points.findIndex(p=>Math.hypot(p.x-x,p.z-z)<.1);
  if(g.id==='hakka'){
    const kerb=near(567.76,-4520.15);
    assert.ok(kerb>0&&near(574.3,-4500.7)>kerb);
    assert.match(g.walk.wheelLimit,/五級階梯.*淨寬/);
    // Both the outbound and return approach must clear the cabinet,
    // signal posts and bollards, including intermediate points.
    for(let i=kerb-1;i<g.walk.points.length;i++){
      for(let k=0;k<=20;k++){
        const {x,z}=g.walk.points[i].clone().lerp(g.walk.points[i-1],k/20);
        const s=(x-588)*.94-(z+4491)*.342,d=-(x-588)*.342-(z+4491)*.94;
        if(d>=33.8&&d<=35.45)assert.ok(s>-9.63&&s<-8.45);
        if(d>=11&&d<=14)assert.ok(s>-10.65&&s<-8.75);
      }
    }
    assert.equal(near(586.85,-4494.15),g.walk.points.length-1);
  }else{
    assert.ok(near(1214,-4601.3)>0&&near(1205.4,-4598.9)>near(1214,-4601.3));
    assert.equal(near(1170.6,-4610.78),g.walk.points.length-1);
  }
}
assert.equal(gatesInReach(gates,1551,1,'walk',()=>false).length,0);
const switchMode=reminderState();
assert.equal(switchMode.choose(reach(818),'run'),'antai-wc');
assert.equal(switchMode.choose([],'wheelchair'),null);
assert.equal(switchMode.choose(reach(818),'cane'),'antai-wc');
switchMode.dismiss();
assert.equal(switchMode.choose([],'wheelchair'),null);
assert.equal(switchMode.choose(reach(818),'walk'),null);
const state=reminderState();
assert.equal(state.choose(reach(1580),'walk'),null);
assert.equal(state.choose(reach(1580,-1),'walk'),'panhua-restroom');
assert.equal(state.choose(reach(1598),'walk'),'panhua-restroom');
state.dismiss();
state.reset();
assert.equal(state.choose(reach(3477),'walk'),null,'same facility after turn');
assert.equal(reach(3477)[0].gate.id,'panhua-restroom','still selectable');
const busy=[{id:'a',at:15},{id:'b',at:33},{id:'b',at:99},{id:'c',at:30,modes:['walk']}];
const next=d=>gatesInReach(busy,d,1,'wheelchair',()=>true);
assert.deepEqual(next(17).map(x=>x.gate.id),['a','b']);
assert.equal(state.choose(next(17),'wheelchair'),'a');
assert.equal(state.choose(next(32),'wheelchair'),'a','no displacement');
state.dismiss();
assert.equal(state.choose(next(32),'wheelchair'),'b');
const id='harbor-108';
const source=readRun(fs.readFileSync('assets/gpx/kaohsiung-harbor-run-20261212.gpx','utf8'));
const harbor=recordedLane(lane(id),source,project);
const {main,mainLengths,full,fullLengths,rawIndices,laneIndices}=harbor;
const approaches=[...nearbyWalks(id,project),...harbor.accesses,...harborApproaches(harbor,lane(id))];
const sets=new Map([[main,serviceGates(main,mainLengths,approaches)],[full,serviceGates(full,fullLengths,approaches)]]);
const route=data.routes.find(r=>r.variantId===id);
const portals=stationPortals(previewCourse(route).coordinates,i=>fullLengths[laneIndices[rawIndices[i]]]);
const join=p=>nearestDistance(main,mainLengths,new THREE.Vector3(p.x,0,p.z));
addStationGates(sets,harbor,portals,join(sidewalk),join(zebraStart),entranceApron);
for(const list of sets.values()){
  for(const id of ['park-office-toilet','park-g-toilet','dreammall','coral','terminal','exhibition','gym','ice','ferry','ruh5','decathlon','hamasen'])
    assert.ok(list.some(g=>g.id===id),id);
  assert.ok(list.every(g=>g.at>=0&&g.foot&&g.entrance));
}
const choose=(at,mode='walk',dir=1,path=main)=>gatesInReach(sets.get(path),at,dir,mode,()=>true)[0]?.gate;
assert.equal(choose(420).id,'park-office-toilet');
assert.equal(choose(460).id,'park-g-toilet');
assert.equal(choose(483,'walk',-1).id,'park-g-toilet');
assert.equal(choose(460,'wheelchair').walk.pin,'指標前');
// Check both GPX options in the actual wall frames. The apron ends
// outside the wood deck (d=3.02) and the path goes around the last
// handrail post (s=5.53,d=1.72) before reaching the foot of the steps.
for(const path of [main,full]){
  const a=choose(420,'wheelchair',1,path);
  assert.equal(a.id,'park-office-toilet');
  assert.equal(a.walk.pin,'木平台前');
  assert.ok(((a.entrance.z-773)*3-(a.entrance.x-1851)*7)/Math.hypot(3,7)>4);
  // Approach the right-hand pair of red patches clear of the central planters.
  const officeS=((a.entrance.x-1851)*3+(a.entrance.z-773)*7)/Math.hypot(3,7);
  assert.ok(officeS>5.8&&officeS<6.15);
  const g=choose(483,'walk',-1,path);
  assert.equal(g.id,'park-g-toilet');
  const sign=choose(483,'wheelchair',-1,path);
  assert.equal(sign.at,g.at);
  assert.deepEqual(sign.walk.points,g.walk.points.slice(0,-3));
  assert.match(sign.walk.directions,/白扶手外.*階梯.*南側/);
  assert.ok(sign.entrance.distanceTo(g.entrance)>1.9);
  for(const p of sign.walk.points){
    // Keep the chair outside the glass door ramp and the west rail.
    const s=(-(p.x-2026)*8+(p.z-726)*3)/Math.hypot(8,3);
    if(s>=0&&s<8.54)assert.ok((-(p.x-2026)*3-(p.z-726)*8)/Math.hypot(8,3)>2.25);
  }
  assert.equal(g.walk.pin,'階梯前');
  for(const p of g.walk.points.slice(-4)){
    const x=p.x-2006.49,z=p.z-737.76,len=Math.hypot(4.34,12.05);
    const s=(4.34*x+12.05*z)/len,d=(4.34*z-12.05*x)/len;
    assert.ok(d>2.3||s>6.2);
  }
  const foot=sets.get(path).find(g=>g.id==='coral').at;
  const coral=choose(foot+29,'wheelchair',-1,path);
  assert.equal(coral.id,'coral');
  assert.equal(coral.walk.pin,'入口外');
  assert.ok((201.9-coral.entrance.x)*.89443+(-976.74-coral.entrance.z)*.44721>1.3);
}
assert.equal(choose(215).exitId,'R7-1');
assert(choose(215).foot.distanceTo(choose(215).entrance)>4);
assert.equal(choose(215,'wheelchair').exitId,'R7-3');
assert.equal(choose(1270).exitId,'R6-3');
assert.equal(choose(1290,'walk',-1).exitId,'R6-3');
assert.notEqual(choose(1270).at,choose(1290,'walk',-1).at);
assert.equal(choose(1280,'wheelchair').detour,choose(1500,'wheelchair',1,full).at);
assert.equal(choose(1280,'wheelchair').exitId,'R6-1');
assert.equal(choose(2098).id,'dreammall');
assert.equal(choose(2156,'walk',-1).id,'dreammall');
// Same GPX access, distinct first-floor corridor and outdoor stopping point.
for(const path of [main,full]){
  const join=sets.get(path).find(g=>g.id==='dreammall').at;
  const walk=choose(join-33,'walk',1,path),outside=choose(join+25,'wheelchair',-1,path);
  assert.equal(walk.id,'dreammall');
  assert.equal(outside.at,walk.at);
  assert.equal(outside.id,walk.id);
  // Front castors must stop before the exterior mat at d=1.19.
  const {x,z}=outside.entrance;
  assert.ok((1752-x)*.2649+(1565.41-z)*.9643>1.19+.65);
  assert.ok(walk.walk.portal.distanceTo(outside.entrance)<.001);
  assert.ok(walk.entrance.distanceTo(outside.entrance)>8);
  assert.deepEqual(walk.walk.points.slice(0,outside.walk.points.length),outside.walk.points);
  assert.equal(choose(join-33,'bike',1,path).entrance,outside.entrance);
  assert.equal(choose(join-33,'cane',1,path).entrance,walk.entrance);
  assert.equal(choose(join-33,'run',1,path).entrance,walk.entrance);
}
assert.equal(choose(7275).id,'coral');
assert.equal(choose(7320,'walk',-1).id,'coral');
assert.equal(choose(10368).id,'ice');
assert.equal(choose(10393,'walk',-1).id,'ferry');
assert.equal(choose(11650,'wheelchair'),undefined);
assert.equal(choose(11650).exitId,'O1-2');
for(const route of data.routes.filter(r=>[id,'heart-5'].includes(r.variantId))){
  for(const resource of groupResources(data,route,{includeOnRequest:true})){
    const p=data.pois.find(p=>p.poiId===resource.poiId);
    const place={p,resource,services:detailServices(resource)};
    if(p.poiId==='ice'){
      assert(!serviceTypes(place).includes('water'));
      assert(serviceTypes(place).includes('snack'));
    }
    if(p.poiId==='marathons-world-kaohsiung'){
      assert.match(essentials(place,'walk'),/飲水機在店內.*更衣.*詢問.*同意/);
    }
    if(p.poiId==='hakka')assert.match(essentials(place,'walk'),/階梯.*修繕.*先問/);
    if(p.poiId==='dreammall')assert.match(essentials(place,'wheelchair'),/只到藍 1 門外.*三處門檻/);
    if(p.poiId==='coral')assert.match(essentials(place,'wheelchair'),/只到門外.*無障礙廁間方向待確認/);
    if(p.poiId==='gym')assert.match(essentials(place,'walk'),/登記.*淋浴.*50/);
  }
}
console.log('3D service approach and reminder checks passed');
