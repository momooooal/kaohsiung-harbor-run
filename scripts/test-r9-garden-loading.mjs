import assert from 'node:assert/strict';
import '../assets/three.min.js';
import {parkGarden,prepareGarden} from '../js/r9-garden.js';

// The seeded generator shares its stream between tile noise and geometry.
// Simulate the full number of pixels so a changed draw order fails here.
const noop=()=>{},gradient=()=>({addColorStop:noop});
let grains=0;
const ctx=new Proxy({measureText:()=>({width:10}),
  getImageData:(_x,_y,w,h)=>{grains++;return {data:new Uint8ClampedArray(w*h*4)};},
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,k)=>t[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
const scene=new THREE.Scene();
function snapshot(park){
  const out=[];
  park.group.traverse(o=>{
    if(!o.isMesh&&!o.isSprite)return;
    out.push([o.position.toArray(),o.geometry.attributes.position.array,
      o.instanceMatrix?.array,o.instanceColor?.array,o.material.type,
      o.material.map?.image?.width,o.material.map?.image?.height]);
  });
  return out;
}
const direct=parkGarden(scene),expected=snapshot(direct),tiles=grains;
assert.ok(expected.length>30&&tiles>=6);
direct.dispose();
for(const steps of [0,3,30]){
  grains=0;
  const pending=prepareGarden();
  for(let i=0;i<steps;i++){
    const before=grains;
    const ready=pending.step();
    assert.ok(grains-before<tiles);
    if(ready)assert.notEqual(ready.parent,scene);
    assert.equal(scene.children.length,0);
  }
  const park=pending.attach(scene);
  assert.equal(grains,tiles);
  assert.equal(scene.children.length,1);
  assert.deepEqual(snapshot(park),expected);
  assert.equal(park.obstruct({x:0,s:10},.5),direct.obstruct({x:0,s:10},.5));
  park.dispose();
  assert.equal(scene.children.length,0);
}
const abandoned=prepareGarden();
for(let i=0;i<7;i++)abandoned.step();
abandoned.dispose();
assert.throws(()=>abandoned.attach(scene),/cancelled/);
assert.equal(scene.children.length,0);
console.log('R9 park: same',expected.length,'renderables and',tiles,'grained maps on staged, immediate and interrupted approaches.');
