import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../assets/three.min.js';
import {makePlan} from '../js/metro-plan.js';
import {navigator} from '../js/metro-motion.js';
import {buildRoom} from '../js/metro-room.js';
import {liftModels} from '../js/metro-lifts.js';
import {stationRetirement} from '../js/station-buffer.js';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import clearance from '../data/preview-clearance.js';
import {readRun,recordedLane} from '../js/recorded-harbor.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({measureText:()=>({width:10}),getImageData:()=>({data:[]}),
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,k)=>t[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture({width:256,height:256});

const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const id='harbor-108',route=JSON.parse(readFileSync('data/recommendations.json')).routes.find(r=>r.variantId===id);
const saved=assemblePreviewLane(previewCourse(route),id,project,clearance[id].edges);
const gpx=readRun(readFileSync('assets/gpx/kaohsiung-harbor-run-20261212.gpx','utf8'));
const {main,mainLengths:len}=recordedLane(saved,gpx,project),r7=makePlan('R7');
function distanceToExit(d){
  const i=len.findIndex(a=>a>d);
  const p=main[i-1].clone().lerp(main[i],(d-len[i-1])/(len[i]-len[i-1]));
  return Math.min(...Object.keys(r7.info).map(n=>{
    const b=r7.nodes['out'+n];
    return Math.hypot(b.x-p.x,b.z-p.z);
  }));
}
assert.ok(distanceToExit(398.95)<180 && distanceToExit(398.96)>=180);

function build(plan){
  const model=buildRoom(plan,THREE),nav=navigator(plan,'street1','walk');
  const lift=liftModels(THREE,model.room,nav.cars),objects=new Set(),released=new Set();
  model.room.traverse(o=>{
    for(const item of [o.isInstancedMesh?o:null,o.geometry,o.material,o.material?.map]){
      if(!item||objects.has(item))continue;
      objects.add(item);
      item.addEventListener('dispose',()=>{
        assert.ok(!released.has(item),'duplicate release');
        released.add(item);
      });
    }
  });
  return {objects,released,dispose(drop){
    lift.dispose(drop);model.dispose(drop);
    model.room.traverse(o=>assert.ok(!o.isMesh,'detached station still owns a mesh'));
  }};
}
for(const code of ['R7','R13','R6','R8','R9']){
  const plan=makePlan(code),work=stationRetirement();
  const old=build(plan);
  old.dispose(work.enqueue);
  assert.equal(old.released.size,0,code+' should detach synchronously without GL deletion');
  const current=build(plan); // re-entry during pending disposal
  let frames=0;
  while(old.released.size<old.objects.size && frames<1000){
    const before=old.released.size;
    work.step();frames++;
    assert.ok(old.released.size-before<=12);
  }
  assert.equal(old.released.size,old.objects.size,code+' unreleased objects');
  assert.ok(frames>10);
  assert.equal(current.released.size,0);
  current.dispose(work.enqueue);
  work.step();
  work.flush();work.flush();
  assert.equal(current.released.size,current.objects.size);
  console.log(code,old.objects.size,'resources released exactly once over',frames,'frames');
}
