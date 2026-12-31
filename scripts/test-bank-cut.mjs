// Compare the compact river mask to both banks of the actual retained meshes,
// not to a second copy of the route or to the output of the encoder.
import assert from 'node:assert/strict';
import '../assets/three.min.js';
import {longxinRiverChannel} from '../js/longxin-river-channel.js';
import {visionRiverChannel} from '../js/vision-river-channel.js';
import {streetOpening} from '../js/metro-mouth.js';
import {makePlan} from '../js/metro-plan.js';

const scene=new THREE.Scene(),points=[{x:650,z:-4600},{x:-200,z:-4450}];
const water=new THREE.MeshBasicMaterial(),grass=new THREE.MeshLambertMaterial(),ground=grass.clone();
water.customProgramCacheKey=()=>'river-ripples';
const longxin=longxinRiverChannel(scene,points,water,grass);
const vision=visionRiverChannel(scene,points,water,grass,longxin.surface);
for(const channel of [longxin,vision])channel.cutTerrain(ground);
for(const material of [water,grass,ground])scene.add(new THREE.Mesh(new THREE.PlaneGeometry(),material));
const plan=makePlan('R13'),opening=streetOpening([plan]);
opening.prepare(ground);
const initial=compile(ground),version=ground.version,key=ground.customProgramCacheKey();
assert.equal(initial.uniforms.openStation.value,0);
opening.open(scene,plan.nodes.out4,'R13');
assert.equal(initial.uniforms.openStation.value,1);
assert.equal(ground.version,version);
assert.equal(ground.customProgramCacheKey(),key);
function compile(material){
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <project_vertex>',
    fragmentShader:'#include <clipping_planes_fragment>\n#include <map_fragment>'};
  material.onBeforeCompile(shader);
  return shader;
}
const wet=scene.getObjectByName('願景橋下水面').material;
assert.equal(longxin.surface.customProgramCacheKey(),wet.customProgramCacheKey());
assert.ok(!compile(wet).uniforms.longxinBanks);
// Neither river patch reaches R13. They share their original water
// program even while the terrain at the station is cut open.
for(const material of [wet,longxin.surface]){
  assert.equal(compile(material).uniforms.openStation,undefined);
  assert.ok(!material.customProgramCacheKey().includes('/well/R13'));
}
const [original,park,terrain]=[water,grass,ground].map(compile);
assert.ok(terrain.fragmentShader.includes('belowParkWalk'));
assert.ok(terrain.fragmentShader.includes('bankTurf'));
let released=0;
for(const [id,name] of [['longxinBanks','河灣兩岸擋土面'],['visionBanks','願景橋兩側河岸']]){
  const map=original.uniforms[id].value;
  assert.equal(park.uniforms[id].value,map);
  assert.equal(terrain.uniforms[id].value,map);
  assert.equal(map.minFilter,THREE.NearestFilter);
  assert.equal(map.magFilter,THREE.NearestFilter);
  assert.ok(!map.generateMipmaps);
  map.addEventListener('dispose',()=>released++);
  const {width,height,data}=map.image;
  assert.equal(height,3);
  assert.ok(width<1024);
  const a=scene.getObjectByName(name).geometry.attributes.position.array;
  const f=Math.fround,start=a[0],base=Math.floor(Math.min(...a.filter((_,i)=>i%3===2)));
  function sample(x,side){
    const column=Math.min(width-1,Math.floor(x-start));
    const frac=x-start-column;
    function at(offset){
      const i=4*column+side+offset;
      return f(f(f(data[i]/255)*2 + f(data[i+4*width]/255)/128) + f(data[i+8*width]/255)/32768);
    }
    return f(f(f(at(0)*(1-frac)+at(2)*frac)*255)+base);
  }
  let max=0,count=0;
  for(let i=0;i<a.length;i+=36){
    const x=a[i],end=a[i+15],steps=Math.ceil((end-x)*20);
    for(let j=0;j<=steps;j++){
      const frac=j/steps;
      for(const [side,k,l] of [[0,i+2,i+17],[1,i+23,i+26]]){
        const ref=a[k]+(a[l]-a[k])*frac;
        max=Math.max(max,Math.abs(sample(x+(end-x)*frac,side)-ref));
        count++;
      }
    }
  }
  assert.ok(max<.001,id+' diverged by '+max+' m');
  console.log(name,count,'samples. Max difference vs model:',(max*1000).toFixed(3),'mm');
}
opening.close();
assert.equal(initial.uniforms.openStation.value,0);
longxin.dispose();vision.dispose();assert.equal(released,2);
