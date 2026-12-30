import assert from 'node:assert/strict';
import '../assets/three.min.js';
import {makePlan,connection} from '../js/metro-plan.js';
import {buildRoom} from '../js/metro-room.js';
import {stationBuffer} from '../js/station-buffer.js';
import {streetWarmup} from '../js/street-warmup.js';
import {streetFrontages} from '../js/street-frontages.js';
import {streetOpening} from '../js/metro-mouth.js';
import {liftModels} from '../js/metro-lifts.js';
import {navigator} from '../js/metro-motion.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
let fills=0;
const ctx=new Proxy({measureText:()=>({width:10}),fillRect:()=>fills++,getImageData:()=>({data:[]}),
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,k)=>t[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
const base=makePlan('R6'),p=base.nodes.out3,at=d=>({x:p.x-d,z:p.z});
const original=buildRoom(base,THREE),expected=fills;
const uploads=new Set();
let built,paints;
const cache=stationBuffer(base,(plan,q)=>{
  built=buildRoom(plan,THREE,q);
  paints=q;
  return built;
},{initTexture(tex){assert(!uploads.has(tex));uploads.add(tex);}});
fills=0;
cache.approach(at(310));assert(!built);
cache.approach(at(244));assert(built&&!built.room.parent);
assert(fills<expected/2);
const count=paints.length;
assert(count>20);
for(let i=1;i<=count;i++){
  cache.approach(at(240-i*.4));
  assert.equal(uploads.size,i);
}
assert.equal(cache.take(base),built);
assert.equal(fills,expected,'no texture detail lost');
assert.equal(original.staticGroup.children.length,built.staticGroup.children.length);
const nav=navigator(base,'street1','walk');
const lifts=liftModels(THREE,built.room,nav.cars);
const next=navigator(base,'street3','walk');
next.cars[1].y=next.cars[1].upper;
lifts.update(built.room,next.cars);
assert.notEqual(nav.cars[1].y,next.cars[1].y);
const car=built.room.children.at(-1).children.flatMap(o=>o.children)
  .find(c=>c.isGroup&&c.position.y===next.cars[1].y);
assert(car,'street lift follows the current traveller');
next.cars[1].y-=2.13;
lifts.update(built.room,next.cars);
assert.equal(car.position.y,next.cars[1].y);
lifts.dispose();original.dispose();built.dispose();
cache.approach(at(201));assert.equal(paints.length,0);
cache.approach(at(172));assert.equal(paints.length,count);
let released=0;
built.staticGroup.children.find(m=>m.isInstancedMesh).addEventListener('dispose',()=>released++);
cache.approach(at(312));assert.equal(paints.length,0);assert.equal(released,1);
fills=0;
cache.approach(at(187));cache.approach(at(175));
assert.equal(cache.take(base),built);assert.equal(fills,expected,'direct arrival finishes pending paints');
built.dispose();cache.dispose();

const sanduo=makePlan('R8'),north=sanduo.nodes.out7;
const r8=stationBuffer(sanduo,(b,q)=>buildRoom(b,THREE,q));
const sanduoOriginal=buildRoom(sanduo,THREE);
const before=fills;
r8.approach({x:north.x,z:north.z-212});
const initial=fills;
for(let i=0;i<250;i++)r8.approach({x:north.x,z:north.z-207+i*.2});
assert.ok(fills>initial&&initial>=before);
const ready=fills,shell=r8.take(sanduo);
assert.equal(ready,fills);
assert.equal(sanduoOriginal.staticGroup.children.length,shell.staticGroup.children.length);
sanduoOriginal.dispose();shell.dispose();r8.dispose();

// The actual west-side trail enters the station walk at about 3815 m,
// while all three exit structures are still over 250 m from the runner.
const park=makePlan('R9'),junction=park.nodes[connection(park,'1',false)];
const approach={x:778.52,z:-1731.08},turn={x:834.27,z:-1565.96};
assert.ok(Object.keys(park.info).every(n=>{
  const d=park.nodes['out'+n];
  return Math.hypot(d.x-approach.x,d.z-approach.z)>285;
}));
function inventory(room){
  const meshes=[];
  room.traverse(o=>{
    if(!o.isMesh)return;
    const img=o.material.map?.image;
    meshes.push([o.geometry.type,o.geometry.attributes.position.count,
      o.count,o.material.type,img?.width,img?.height,...o.position.toArray()]);
  });
  return meshes;
}
fills=0;
const originalPark=buildRoom(park,THREE),baseline=inventory(originalPark.room),paintCount=fills;
originalPark.dispose();
let prepared,steps=0,cancelled=0;
fills=0;
const maps=new Set();
const r9=stationBuffer(park,(b,q)=>buildRoom(b,THREE,q),{initTexture(t){
  assert.ok(!maps.has(t));maps.add(t);
}},{junction,prepare(room){
  prepared=room;
  return {step(){steps++;},cancel(){cancelled++;}};
}});
r9.approach(approach);
assert.equal(fills,0,'the initial build cannot paint the entire R9 atlas');
for(let i=0;i<160;i++)r9.approach(approach);
assert.ok(steps>0&&maps.size>50);
assert.equal(prepared.parent,null);
assert.equal(fills,paintCount);
const painted=maps.size;
r9.approach(turn);
const atTurn=r9.take(park);
assert.equal(atTurn.room,prepared);
assert.equal(maps.size,painted);
assert.equal(fills,paintCount,'no new canvas work at the park turn');
assert.deepEqual(inventory(atTurn.room),baseline);
atTurn.dispose();
r9.approach({x:425.8,z:-1613.42});
for(let i=0;i<160;i++)r9.approach(approach);
r9.approach({x:425.8,z:-1613.42});
assert.equal(cancelled,1,'leaving the park releases the unused preflight');
r9.dispose();
console.log('R9',painted,'staged textures,',baseline.length,'meshes,',paintCount,'paint calls preserved.');

const scene=new THREE.Scene(),g=new THREE.Group(),light=new THREE.DirectionalLight();
const mesh=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({
  map:new THREE.CanvasTexture({width:4,height:4})}));
g.visible=false;g.add(mesh);scene.add(g,light);
const events=[];
const street=streetWarmup({initTexture:t=>events.push(t),compile:s=>{
  assert.deepEqual(s.children,[light,mesh]);events.push(mesh);
}},scene,new THREE.Camera());
street.queue(g);street.step();assert.deepEqual(events,[mesh.material.map]);
street.queue(g);street.step();street.step();
assert.deepEqual(events,[mesh.material.map,mesh]);
assert.equal(mesh.parent,g);assert.equal(g.visible,false);
// Late window atlas near R6. Preloading must not advance the actual
// visibility threshold, or cut a hole in the wall like a paving mesh.
const facades=new THREE.Group(),queued=[];
const road=streetFrontages(facades,[new THREE.Vector3(2455,0,1299)]);
road.update({x:2420,z:1250},{queue:o=>queued.push(o)});
const wall=queued.find(o=>o.material.map&&o.geometry.attributes.position.getX(0)>=2741);
assert.ok(wall&&!wall.visible);
scene.add(facades);
const opening=streetOpening([base]);
opening.open(scene,p,'R6',true);
assert.ok(mesh.material.customProgramCacheKey().includes('/well/R6'));
assert.ok(!wall.material.customProgramCacheKey().includes('/well/'));
road.update({x:2460,z:1300});
assert.ok(wall.visible);
road.update({x:2100,z:1100});
assert.equal(wall.parent,null);
road.dispose();
console.log('R6',count,'staged textures,',expected,'paint calls preserved. Re-entry, early arrival, lift and street materials checked.');
