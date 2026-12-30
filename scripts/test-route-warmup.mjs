// Exercise real route meshes and their visibility boundaries independently
// of WebGL timing. The capture run separately measures browser frame gaps.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../assets/three.min.js';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {recordedLane,readRun} from '../js/recorded-harbor.js';
import {bindGreenway} from '../js/chenggong-path.js';
import clearance from '../data/preview-clearance.js';
import {streetGround} from '../js/street-ground.js';
import {routeLandmarks} from '../js/route-landmarks.js';
import {streetWarmup} from '../js/street-warmup.js';
import {pavingMaps} from '../js/paving-maps.js';
import {makePlan} from '../js/metro-plan.js';
import {mouths} from '../js/metro-mouth.js';
import {o1Portals,o1WestLift} from '../js/o1-outside.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({measureText:()=>({width:10}),getImageData:()=>({data:[]}),
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,k)=>t[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture({width:256,height:256});

const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const id='harbor-108',route=JSON.parse(readFileSync('data/recommendations.json')).routes.find(r=>r.variantId===id);
const saved=assemblePreviewLane(previewCourse(route),id,project,clearance[id].edges);
const gpx=readRun(readFileSync('assets/gpx/kaohsiung-harbor-run-20261212.gpx','utf8'));
const lane=recordedLane(saved,gpx,project),points=[...lane.full,...saved.full];
const green=bindGreenway(lane.full,lane.fullLengths);
const {main,mainLengths:len,forkIndex,joinIndex,fullLengths:fl}=lane;
function pose(d){
  const i=len.findIndex(a=>a>d);
  const p=main[i-1].clone().lerp(main[i],(d-len[i-1])/(len[i]-len[i-1]));
  const xy=green.lanes.lane(d<=len[forkIndex]?d:d+fl[joinIndex]-fl[forkIndex],false);
  if(xy)[p.x,p.z]=xy;
  return p.setY(.2);
}
const paving=pavingMaps(),scene=new THREE.Scene(),roads=streetGround(scene,points,true,false,paving);
const fixed=routeLandmarks(scene,points,false,false,true,[],paving);
const stoneMap=paving.get('concrete_pavement_02.jpg');
const planks=paving.get('wood_planks_grey.jpg');
assert.equal(planks.rotation,0);
assert.notEqual(planks,paving.get('wood_planks_grey.jpg',Math.PI/2));
assert.equal(stoneMap.anisotropy,4);
let onRoad=0,onQuay=0,released=0;
stoneMap.addEventListener('dispose',()=>released++);
scene.traverse(o=>{
  if(o.material?.map===stoneMap){
    if(o.parent===scene)onRoad++;else onQuay++;
  }
});
assert.ok(onRoad&&onQuay,'road and waterfront share one stone texture');
const portals=['R6','R7','R8','R9','R13'].flatMap(code=>mouths(makePlan(code)));
for(const {exit,foot} of o1Portals){
  const [x,,z]=foot(0,1);
  portals.push({x,z,r:4.25,depth:exit.length});
}
portals.push({x:o1WestLift[0],z:o1WestLift[2],r:1.32,depth:4});
scene.updateMatrixWorld();
let stone,slab,isolated=0;
scene.traverse(o=>{
  if(!o.material?.userData?.awayFromStation)return;
  const box=new THREE.Box3().setFromObject(o);
  for(const {x,z,depth,r} of portals){
    assert.ok(box.distanceToPoint(new THREE.Vector3(x,.1,z))>depth+r+6,'station opening overlaps excluded finish');
  }
  if(o.name==='kaohsiung-bridge-stone')stone=o;
  if(o.material.customProgramCacheKey()==='xinguang-forecourt'&&Math.abs(box.min.x-1167.8)<1)slab=o;
  isolated++;
});
assert.ok(stone&&slab);
for(const [at,mesh,visible] of [[3072.58,slab,slab],[7022.92,stone,stone.parent]]){
  const prepared=new Set(),maps=new Set();
  let work=0;
  const queue=streetWarmup({
    initTexture(texture){maps.add(texture);work++;},
    compile(scope){prepared.add(scope.children.at(-1).material);work++;}
  },scene,new THREE.Camera());
  // Start outside even the cold visibility radius. No visibility jump,
  // no skipped texture, no single frame taking a whole batch.
  const parent=mesh.parent;
  for(let i=-500;i<=8;i++){
    const p=pose(at+i*.25);
    roads.update(p,queue);fixed.update(p,queue);
    work=0;queue.step();assert.ok(work<=1);
    if(i===-8){
      assert.equal(visible.visible,false);
      assert.ok(prepared.has(mesh.material)&&maps.has(mesh.material.map),'finish not ready before '+at);
    }
  }
  assert.equal(visible.visible,true);
  assert.equal(mesh.parent,parent);
}
const data=slab.geometry.attributes.position.array;
let discarded=0;
slab.geometry.addEventListener('dispose',()=>discarded++);
roads.update(pose(3080));
assert.ok(slab.visible);
roads.update(pose(7030));roads.update(pose(7040));
assert.equal(discarded,1);
roads.update(pose(3080));
assert.ok(slab.visible&&slab.geometry.attributes.position.array===data);
roads.dispose();fixed.dispose();
assert.equal(released,0);
paving.dispose();
assert.equal(released,1);
console.log('Harbor real GPX at 3.07 and 7.02 km: warmed before visibility, '+isolated+' mesh bounds clear of station apertures.');
