import assert from 'node:assert/strict';
import '../assets/three.min.js';
import {hamasenVisit} from '../js/o1-visit.js';
import {createO1Interior} from '../js/o1-interior.js';
import {o1Portals} from '../js/o1-outside.js';
import {hallView} from '../js/o1-street-buffer.js';

// Exercise the real exposure thresholds and three.js meshes. The test
// observes the upload queue without requiring a real GPU or transit UI.
let fills=0,programs=0;
const noop=()=>{};
const ctx=new Proxy({fillRect:()=>fills++},{get:(t,k)=>t[k]??noop});
const element=()=>({after:noop,append:noop,remove:noop,querySelector:element,replaceChildren:noop,getContext:()=>ctx});
globalThis.document={createElement:element};
const scene=new THREE.Scene(),camera=new THREE.Camera(),uploaded=new Set();
const renderer={initTexture(t){assert(!uploaded.has(t));uploaded.add(t);},
  compile(scope){assert.equal(scope.children.filter(c=>c.isMesh).length,1);programs++;}};
const one=o1Portals[0], [x,z]=one.exit.center;
const at=d=>new THREE.Vector3(x-d,.2,z);
const shells=()=>scene.children.filter(o=>o.userData.metroShell);
const reference=createO1Interior(scene);
const expected=fills,objects=reference.group.children.length;
reference.dispose();fills=0;
const visitor=hamasenVisit({scene,camera,renderer,stage:element()});
function ground(parent,position){
  const m=new THREE.Mesh(new THREE.BoxGeometry(2,.2,2),new THREE.MeshLambertMaterial());
  m.position.set(...position);parent.add(m);return m;
}
const remote=ground(scene,[x-90,0,z]);
const translated=new THREE.Group();translated.position.set(x,0,z);scene.add(translated);
const near=ground(translated,[0,0,0]);
const east=ground(scene,o1Portals[1].foot(0,2,0));
const hasCut=m=>m.material.customProgramCacheKey().includes('/well/O1');
visitor.expose(at(285));assert.equal(shells().length,0);
visitor.expose(at(230));assert.equal(shells().length,1);assert(!shells()[0].visible);
assert.equal(fills,0);
assert.equal([near,east].filter(hasCut).length,1,'only one shader change per approach frame');
visitor.expose(at(286));assert.equal(shells().length,0,'reversal releases unfinished room');
visitor.expose(at(232));
const staged=shells()[0];
for(let i=0;i<540;i++){
  const before=uploaded.size,compiled=programs,previous=fills;
  visitor.expose(at(231-i*.15));
  assert.ok(fills-previous<=1000,'do not paint the whole floor in one frame');
  assert(uploaded.size-before+programs-compiled<=1);
  assert(!staged.visible);
}
assert(hasCut(near)&&hasCut(east));assert(!hasCut(remote));
const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <clipping_planes_fragment>'};
near.material.onBeforeCompile(shader);
const enabled=shader.uniforms.openStationO1;
assert.equal(enabled.value,0);
assert.equal(fills,expected);assert.equal(staged.children.length,objects);
assert.equal(uploaded.size,115);assert.ok(programs>25);
const maps=uploaded.size;
visitor.expose(at(144));assert.equal(enabled.value,1);
assert(staged.visible&&shells()[0]===staged);
assert.equal(uploaded.size,maps);assert.equal(fills,expected);
const late=ground(translated,[0,0,0]);visitor.expose(at(122));assert(hasCut(late));
visitor.expose(at(171));assert(!staged.visible);assert.equal(enabled.value,0);
visitor.expose(at(144));assert(staged.visible&&shells()[0]===staged);
visitor.dispose();assert.equal(shells().length,0);
fills=0;
const early=hamasenVisit({scene:new THREE.Scene(),stage:element()});
early.expose(at(230));early.expose(at(142));
assert.equal(fills,expected,'finish all signs on early entry');
early.dispose();
// The enclosed renderer must not alter any parent, shadow setting or
// camera layer after a draw, including an interrupted render.
const block=new THREE.Scene(),hall=hallView(30),cam=new THREE.PerspectiveCamera(70,1,.1,400);
const interior=ground(block,[0,0,-8]);interior.layers.enable(30);
const outside=Array.from({length:24},(_,i)=>ground(block,[0,0,-12-i]));
const city=new THREE.InstancedMesh(interior.geometry,interior.material,6000);
city.frustumCulled=false;block.add(city);
const tiles=Array.from({length:91},()=>{
  const tile=new THREE.InstancedMesh(interior.geometry,interior.material,250);
  tile.frustumCulled=false;block.add(tile);return tile;
});
const large=new THREE.Mesh(new THREE.PlaneGeometry(1,1,200,200),interior.material);
large.position.z=-8;block.add(large);
for(const m of outside)m.castShadow=true;
const other=ground(block,[0,0,50]);
block.updateMatrixWorld(true);
const submitted=new Set();
let frame=0,prev;
const check={shadowMap:{enabled:true,needsUpdate:false},render(s,c){
  assert.equal(s,block);assert.equal(c,cam);
  assert.ok(c.layers.test(interior.layers));
  assert.ok(!c.layers.test(other.layers));
  const batch=outside.filter(m=>c.layers.test(m.layers));
  const draws=tiles.filter(m=>c.layers.test(m.layers));
  if(draws.length){
    assert.equal(draws.length,1);
    assert.equal(batch.length,0);
    assert.ok(frame-prev>=3);
    prev=frame;
    submitted.add(draws[0]);
  }
  frame++;
  assert.ok(!c.layers.test(city.layers)&&!c.layers.test(large.layers));
  assert.ok(batch.length<=3);
  for(const m of batch){assert.ok(!m.castShadow);submitted.add(m);}
}};
for(const [enter,pass,leave] of [[128,60,19],[-31,50,86]]){
  submitted.clear();
  prev=-Infinity;
  hall.draw(block,cam,check,enter);
  hall.draw(block,cam,check,pass);
  assert.equal(submitted.size,0,'no outdoor preload on descent');
  for(let i=0;i<280;i++)hall.draw(block,cam,check,leave);
  assert.equal(submitted.size,outside.length+tiles.length);
  assert.ok(tiles.every(m=>m.layers.mask===1));
  hall.clear(check);
}
assert.ok(outside.every(m=>m.layers.mask===1&&m.castShadow&&m.parent===block));
hall.clear(check);
assert.ok(check.shadowMap.needsUpdate);
hall.draw(block,cam,check,60);
assert.throws(()=>hall.draw(block,cam,{render(){throw Error('interrupted');}},15),/interrupted/);
assert.ok(outside.every(m=>m.layers.mask===1&&m.castShadow));
assert.equal(cam.layers.mask,1);
hall.clear();
console.log('O1 full-detail staging',objects,'objects,',maps,'textures and',expected,'fills; both cuts, reversal and early entry passed.');
