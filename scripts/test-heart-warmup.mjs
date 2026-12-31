import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../assets/three.min.js';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import clearance from '../data/preview-clearance.js';
import {mappedSurroundings} from '../js/preview-surroundings.js';
import {routeLandmarks} from '../js/route-landmarks.js';
import {pavingMaps} from '../js/paving-maps.js';
import {streetWarmup} from '../js/street-warmup.js';
import {recordingFor} from '../js/gpx.js';
import {measureTrack} from '../js/recording-track.js';
import {recordedHeart} from '../js/recorded-heart.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({measureText:()=>({width:10}),getImageData:()=>({data:[]}),
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,k)=>t[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture({width:256,height:256});
const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const id='heart-5',route=JSON.parse(readFileSync('data/recommendations.json')).routes.find(r=>r.variantId===id);
const xml=readFileSync('assets/gpx/'+recordingFor(id).file,'utf8');
const line=[...xml.matchAll(/<trkpt lat="([\d.]+)" lon="([\d.]+)"><ele>([-\d.]+)<\/ele><\/trkpt>/g)];
const track=measureTrack([line.map(([,a,b])=>[+a,+b])]);
const saved=assemblePreviewLane(previewCourse(route),id,project,clearance[id].edges);
const {main,mainLengths:len,full,progress}=recordedHeart(saved,track,project);
const points=[...full,...saved.full];
const scene=new THREE.Scene(),fixed=new THREE.Group(),paving=pavingMaps();
scene.add(fixed);
const mapped=mappedSurroundings(project,scene,points,undefined,false,false,paving);
const landmarks=routeLandmarks(fixed,points,false,false,false,[],paving);
function pose(d){
  const i=len.findIndex(a=>a>d);
  return main[i-1].clone().lerp(main[i],(d-len[i-1])/(len[i]-len[i-1])).setY(0);
}
function update(p,queue){
  mapped.update(p,queue);landmarks.update(p,queue);
}

// Exercise the site's actual geometry and material queue. A test renderer
// records when Three would be asked to compile/upload, not GPU frame times.
const finishes=new Map(),textures=new Map();
let m=0,jobs=0,operations=0;
const warm=streetWarmup({
  compile(scope){
    const mesh=scope.children.at(-1);
    assert.ok(mesh.isMesh);
    finishes.set(mesh.material,m);jobs++;
  },
  initTexture(texture){textures.set(texture,m);jobs++;}
},scene,new THREE.Camera());
const targets=[
  ['1450,-4750',234],['1350,-4750',235], // East tower and west terrace
  ['1050,-4650',482],['1050,-4750',509], // Bo'ai palms and the river bend
  ['750,-4650',3126],['750,-4750',3174] // Panhua on the return
].map(([cell,at])=>{
  const group=fixed.children.find(o=>o.userData.center?.join()===cell);
  assert(group,cell);
  return {cell,at,group,visible:false,seen:0};
});
function tick(d){
  m=progress(d);jobs=0;
  update(pose(d),warm);
  warm.step();
  assert(jobs<=1,'more than one preparation job per frame');
  operations+=jobs;
  for(const state of targets){
    const {cell,at,group}=state;
    const enter=group.visible&&!state.visible;
    state.visible=group.visible;
    if(!enter)continue;
    const isReturn=at>3000&&state.seen===1;
    state.seen++;
    const materials=new Set(),maps=new Set();
    group.traverse(o=>{
      if(!o.isMesh)return;
      materials.add(o.material);
      if(o.material.map)maps.add(o.material.map);
    });
    assert(materials.size);
    const last=Math.max(...[...materials].map(f=>finishes.get(f)),...[...maps].map(t=>textures.get(t)));
    assert(last<m-5,cell+' cold at '+m);
    if(at>3000&&!isReturn){assert(m<1100);continue;}
    if(isReturn)assert(last<1100,'return should reuse preparations from the way out');
    assert(Math.abs(m-at)<1,cell+' visibility moved to '+m);
    console.log(cell,'last job',last.toFixed(2),'m, shown',m.toFixed(2),'m, materials',materials.size,'maps',maps.size);
  }
}
// Start at the origin. Resume beyond the R13 concourse as in the recording,
// so even a short street approach must deliver the lake finishes in time.
// Use 38 cm per update, near the largest normal running frame stride.
for(let d=0;d<=14.58;d+=.38)tick(d);
let resume=0;
while(progress(resume)<187.11)resume+=.01;
for(let d=resume;d<3250;d+=.38)tick(d);
for(const {cell,at,seen} of targets)assert.equal(seen,at>3000?2:1,cell);
console.log('Heart-5, total preparation operations',operations);

// A real draw is required for deferred GPU pipelines in the first turn.
// Verify that all seven variants are present and startup leaves the caller's
// objects, visibility, viewport and shadow settings intact on either exit.
const original = new Map();
scene.traverse(o=>original.set(o,[o.visible,o.frustumCulled,o.parent]));
for(const fail of [false,true]){
  const v=new THREE.Vector4(0,0,772,384),s=new THREE.Vector4(4,8,600,380);
  let view=v.clone(),rect=s.clone(),test=fail,count=0;
  const shadowMap={autoUpdate:fail,needsUpdate:true,enabled:true};
  const renderer={
    shadowMap,
    getViewport:o=>o.copy(view),getScissor:o=>o.copy(rect),getScissorTest:()=>test,
    setViewport:(a,...b)=>a.isVector4?view.copy(a):view.set(a,...b),
    setScissor:(a,...b)=>a.isVector4?rect.copy(a):rect.set(a,...b),
    setScissorTest:a=>test=a,
    render(scope,cam){
      assert.equal(++count,1);
      assert.equal(test,true);
      assert.equal(view.w,2);
      assert.equal(rect.z,2);
      assert.equal(shadowMap.autoUpdate,false);
      assert.equal(shadowMap.needsUpdate,false);
      assert.ok(shadowMap.enabled);
      assert.ok(cam.isPerspectiveCamera);
      const meshes=scope.children.filter(o=>o.isMesh);
      const finishes=meshes.map(o=>o.material);
      assert.equal(meshes.length,7);
      assert.equal(new Set(finishes).size,7);
      assert.equal(finishes.filter(m=>m.userData.bendFinish).length,3);
      assert.equal(finishes.filter(m=>m.alphaTest===.55).length,2);
      assert.ok(finishes.some(m=>m.alphaTest===.57));
      assert.ok(finishes.some(m=>m.vertexColors&&m.transparent));
      assert.ok(meshes.every(o=>!o.frustumCulled&&o.visible&&original.has(o)));
      if(fail)throw Error('interrupted');
    }
  };
  const prime=()=>streetWarmup(renderer,scene,new THREE.PerspectiveCamera()).primeRiverBend(fixed);
  if(fail)assert.throws(prime,/interrupted/);
  else prime();
  assert.equal(count,1);
  assert.ok(view.equals(v)&&rect.equals(s));
  assert.equal(test,fail);
  assert.deepEqual(shadowMap,{autoUpdate:fail,needsUpdate:true,enabled:true});
  for(const [o,[visible,culled,parent]] of original){
    assert.equal(visible,o.visible);
    assert.equal(culled,o.frustumCulled);
    assert.ok(parent===o.parent);
  }
}
console.log('Bo’ai startup pipeline and state restoration passed');
