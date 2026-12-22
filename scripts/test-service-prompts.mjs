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
assert.equal(gatesInReach(gates,1551,1,'walk',()=>false).length,0);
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
assert.notEqual(choose(460,'wheelchair').id,'park-g-toilet');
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
    if(p.poiId==='gym')assert.match(essentials(place,'walk'),/登記.*淋浴.*50/);
  }
}
console.log('3D service approach and reminder checks passed');
