// Real street batches, lane and collision queries. The browser recording is
// required separately for shader timing, shadows and visual comparison.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../assets/three.min.js';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import clearance from '../data/preview-clearance.js';
import {centralGroundLegs} from '../data/ground-passages.js';
import {walkingCity} from '../js/walking-city.js';
import {mappedSurroundings} from '../js/preview-surroundings.js';
import {routeLandmarks,restoredFootprints} from '../js/route-landmarks.js';
import {pavingMaps} from '../js/paving-maps.js';
import {centralBayDetail} from '../js/central-bay-detail.js';
import {centralBayStreet} from '../js/central-bay-street.js';
import {centralRiverDetail} from '../js/central-river-detail.js';
import {centralParkDetail} from '../js/central-park-detail.js';
import {centralShoppingDetail} from '../js/central-shopping-detail.js';
import {centralShoppingStreet} from '../js/central-shopping-street.js';
import {streetWarmup} from '../js/street-warmup.js';
import {nearbyWalks} from '../js/nearby-walks.js';
import {corridorCollisions} from '../js/route-collision.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({measureText:()=>({width:10}),getImageData:()=>({data:[]}),
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,k)=>t[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture({width:256,height:256});
const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const id='central-52',route=JSON.parse(readFileSync('data/recommendations.json')).routes.find(r=>r.variantId===id);
const {main,mainLengths:len,full}=assemblePreviewLane(previewCourse(route),id,project,clearance[id].edges);
const audit=JSON.parse(readFileSync('data/mobility-findings.json')).routes.find(r=>r.routeId===id);
const points=[...full,...centralGroundLegs(audit.geometry).flatMap(leg=>leg.coordinates.map(project))];
const scene=new THREE.Scene(),fixed=new THREE.Group(),paving=pavingMaps();
const city=walkingCity(0,true,restoredFootprints,points,true,paving);
scene.add(city.scene,fixed);
const mapped=mappedSurroundings(project,scene,points,city,true,false,paving);
const details=[centralBayDetail,centralBayStreet,centralRiverDetail,centralParkDetail,centralShoppingDetail,centralShoppingStreet];
const landmarks=routeLandmarks(fixed,points,false,true,false,details,paving);
const collision=corridorCollisions(full,nearbyWalks(id,project).map(w=>[w.join,...w.points]));
collision.add(city.scene);collision.add(fixed);

const prepared=new Map(),textures=new Set();
let tasks=0,metres=0;
const warm=streetWarmup({
  initTexture(map){textures.add(map);tasks++;},
  compile(scope){prepared.set(scope.children.at(-1).material,metres);tasks++;}
},scene,new THREE.Camera());
const workshop=city.scene.children.find(o=>o.position.x===864.4&&o.position.z===-289.73);
const terminal=fixed.children.find(o=>o.userData.center?.join() === '350,-150');
const targets=new Map([[workshop,354.5],[terminal,523.75]]);
assert.ok(workshop&&terminal);
function pose(d){
  const i=len.findIndex(a=>a>d);
  return main[i-1].clone().lerp(main[i],(d-len[i-1])/(len[i]-len[i-1])).setY(0);
}
function update(p,queue){
  mapped.update(p,queue);landmarks.update(p,queue);city.center(p.x,p.z,queue);
}
for(;metres<1100;metres+=.25){
  update(pose(metres),warm);
  tasks=0;warm.step();assert.ok(tasks<=1);
  for(const [group,at] of targets){
    if(!group.visible)continue;
    assert.ok(Math.abs(at-metres)<.5,'unexpected visibility at '+metres);
    const finishes=new Set();
    group.traverse(o=>{
      if(!o.isMesh)return;
      const mat=o.material;
      assert.ok(prepared.get(mat)<metres,'cold finish at '+metres);
      if(mat.map)assert.ok(textures.has(mat.map));
      finishes.add(mat);
    });
    console.log(metres,'m',finishes.size,'materials ready before visibility');
    targets.delete(group);
  }
}
assert.equal(targets.size,0);
for(const key of ['tileTone','float row=floor(vUv.y)']){
  const at=[...prepared].find(([m])=>m.customProgramCacheKey().includes(key))?.[1];
  assert.ok(at<960,'waterfront paving not ready before the approach');
}
// Check the two runner sweep heights, on both sides of the sharp bend
// and the large frame gaps near 963.71 m and 991.94 m. Keep the lane.
const ray=new THREE.Raycaster();
let samples=0;
for(const dir of [1,-1])for(let i=0;i<16000;i++){
  const d=(dir===1?780:1100)+dir*i*.02;
  const a=pose(d),b=pose(d+dir*.02);
  if(i%500===0){update(a);scene.updateMatrixWorld();}
  for(const y of [.45,1.05]){
    a.y=b.y=y;
    const delta=b.clone().sub(a);
    ray.far=delta.length();ray.set(a,delta.normalize());
    assert.ok(!ray.intersectObjects(mapped.buildings.children,false).length,'building at '+d);
    assert.ok(!Number.isFinite(collision.distance(a,b,0,true)),'collision at '+d);
    samples++;
  }
}
console.log('Haibian Rd and C9:',samples,'clear 2 cm sweeps');
