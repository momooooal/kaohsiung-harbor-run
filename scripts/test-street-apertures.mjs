// Geometry and program identity check. Use browser traces for GPU timings.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../assets/three.min.js';
import {makePlan,stationRoutes} from '../js/metro-plan.js';
import {mouths,streetOpening} from '../js/metro-mouth.js';
import {o1Portals,o1WestLift} from '../js/o1-outside.js';
import {r9World,inclineLength} from '../data/r9-concourse.js';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import clearance from '../data/preview-clearance.js';
import {readRun,recordedLane} from '../js/recorded-harbor.js';
import {centralGroundLegs} from '../data/ground-passages.js';
import {streetGround} from '../js/street-ground.js';
import {routeLandmarks} from '../js/route-landmarks.js';
import {fixedModelBounds} from '../js/fixed-model-bounds.js';
import {recordingFor} from '../js/gpx.js';
import {recordedHeart} from '../js/recorded-heart.js';
import {measureTrack} from '../js/recording-track.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({measureText:()=>({width:10}),getImageData:()=>({data:[]}),
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,k)=>t[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture({width:256,height:256});
const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const read=file=>readFileSync(file,'utf8');
const {routes}=JSON.parse(read('data/recommendations.json'));

// Same two street flights and lift shaft as o1-visit.apertures().
function hamasen(){
  const openings=o1Portals.map(({exit,foot})=>{
    const [x,,z]=foot(0,1),[bx,,bz]=foot(0,2);
    return {x,z,u:bx-x,v:bz-z,r:4.25,depth:exit.length-2};
  });
  const {u,v}=openings[0],[x,,z]=o1WestLift;
  openings.push({x:x-u*1.29,z:z-v*1.29,u,v,r:1.32,depth:2.58});
  return {code:'O1',openings};
}

// Conservative plan-view bounds, including the extension under street level.
function bounds(plan,includeGarden=true){
  const cuts=mouths(plan);
  if(includeGarden&&plan.code==='R9'){
    const p=r9World(0,-24),q=r9World(0,-23);
    cuts.push({...p,u:q.x-p.x,v:q.z-p.z,r:16.76+24*.44,depth:inclineLength+24});
  }
  return cuts.map(({x,z,u,v,depth,r})=>new THREE.Box2().setFromPoints([
    new THREE.Vector2(x,z),new THREE.Vector2(x+u*(depth+2.75),z+v*(depth+2.75))
  ]).expandByScalar(r+.01));
}

for(const id of ['harbor-108','central-52']){
  const harbor=id==='harbor-108',route=routes.find(r=>r.variantId===id);
  const saved=assemblePreviewLane(previewCourse(route),id,project,clearance[id].edges);
  const lane=harbor?recordedLane(saved,readRun(read('assets/gpx/kaohsiung-harbor-run-20261212.gpx')),project):saved;
  const extras=harbor?saved.full:centralGroundLegs(JSON.parse(read('data/mobility-findings.json'))
    .routes.find(r=>r.routeId===id).geometry).flatMap(leg=>leg.coordinates.map(project));
  const points=[...lane.full,...extras],scene=new THREE.Scene(),group=new THREE.Group();
  const pavement=streetGround(scene,points,harbor,!harbor);
  scene.add(group);
  const buildings=harbor?routeLandmarks(group,points,false,false,true):null;
  const plans=stationRoutes[id].map(makePlan),o1=harbor?hamasen():null;
  const boxes=[...plans,...(o1?[o1]:[])].flatMap(p=>bounds(p));
  const finishes=new Map();
  const strips=[],walls=[],western=[];
  scene.traverse(o=>{
    if(!o.isMesh||Array.isArray(o.material))return;
    const m=o.material,key=m.customProgramCacheKey();
    if(key.includes('steelUV')){
      const b=new THREE.Box3().setFromObject(o);
      assert.ok(b.min.y>4 && b.max.y>134 && m.userData.facadeOnly);
      walls.push(o);
    }else if(key.includes(harbor?'.23*nearTile':'vec2(14.,17.)')){
      const {min,max}=new THREE.Box3().setFromObject(o);
      const area=new THREE.Box2(new THREE.Vector2(min.x,min.z),new THREE.Vector2(max.x,max.z));
      if(harbor&&min.x<0){
        assert.ok(!m.userData.awayFromStation&&!m.userData.facadeOnly);
        western.push(o);
        return;
      }
      assert.equal(m.userData.awayFromStation,true);
      assert.ok(!boxes.some(box=>box.intersectsBox(area)),id+' tile overlaps a station opening');
      strips.push(o);
    }else return;
    finishes.set(m,key);
  });
  assert.equal(strips.length,harbor?3:7);
  assert.equal(walls.length,harbor?1:0);
  if(harbor){
    assert.equal(western.length,7);
    const near=western[0].material,far=strips[0].material;
    assert.notEqual(near,far);
    assert.equal(near.map,far.map);
    assert.ok(near.color.equals(far.color));
    assert.equal(near.onBeforeCompile,far.onBeforeCompile);
    assert.ok(western.every(o=>o.material===near));
  }
  // Reproduce the exact entry into the geometry's visible radius.
  const {main,mainLengths:len}=lane;
  const pose=d=>{
    const i=len.findIndex(a=>a>d);
    return main[i-1].clone().lerp(main[i],(d-len[i-1])/(len[i]-len[i-1])).setY(.2);
  };
  const enters=(b,at,r)=>b.distanceToPoint(pose(at-.5))>r&&b.distanceToPoint(pose(at))<r;
  if(harbor)assert.ok(enters(walls[0].parent.userData.bounds,3099.6,350));
  assert.ok(strips.some(o=>enters(o.geometry.boundingBox,harbor?3573.79:5578.7,375)));
  const control=new THREE.MeshLambertMaterial(),cut=streetOpening(plans);
  cut.prepare(control);
  assert.match(control.customProgramCacheKey(),/\/well\//);
  const other=o1&&streetOpening([o1]);
  if(harbor){
    other.open(scene,new THREE.Vector3(),'O1',true);
    assert.match(western[0].material.customProgramCacheKey(),/\/well\/O1/);
  }
  for(const [m,key] of finishes){
    const initial=m.version;
    cut.prepare(m);
    other?.prepare(m);
    assert.equal(m.version,initial);
    assert.equal(m.customProgramCacheKey(),key);
  }
  console.log(id,boxes.length,'apertures clear of',strips.length,'paving batches and',walls.length,'tower skins');
  pavement.dispose();buildings?.dispose();control.dispose();
}

function compile(m){
  const s={uniforms:{},vertexShader:'#include <project_vertex>',
    fragmentShader:'#include <clipping_planes_fragment>\n#include <map_fragment>'};
  m.onBeforeCompile(s);
  return s;
}

// R13 has four stair wells and two street lifts. Check the live GPX paving
// at each shaft as well as a translated tile inside each cut. Some shafts
// have only terrain beneath them, which metro-visit prepares explicitly.
{
  const id='heart-5',route=routes.find(r=>r.variantId===id);
  const saved=assemblePreviewLane(previewCourse(route),id,project,clearance[id].edges);
  const xml=read('assets/gpx/'+recordingFor(id).file);
  const track=measureTrack([[...xml.matchAll(/<trkpt lat="([\d.]+)" lon="([\d.]+)"/g)].map(([,a,b])=>[+a,+b])]);
  const {full}=recordedHeart(saved,track,project);
  const scene=new THREE.Scene(),pavement=streetGround(scene,[...full,...saved.full]);
  const streets=scene.children.slice(),plans=stationRoutes[id].map(makePlan);
  const plan=plans[0],cuts=mouths(plan),opening=streetOpening(plans);
  assert.equal(cuts.length,6);
  const terrain=new THREE.MeshLambertMaterial();
  opening.prepare(terrain);
  const {uniforms,fragmentShader}=compile(terrain);
  assert.equal(uniforms.openStation.value,0);
  assert.equal(fragmentShader.match(/float runIn=/g).length,cuts.length);

  const tile=new THREE.BoxGeometry(.2,.1,.2),finish=()=>new THREE.MeshLambertMaterial();
  const shared=finish(),far=finish(),roof=finish();
  const farTile=new THREE.Mesh(tile,[far,shared]);
  scene.add(farTile); // Shared finish is encountered outside the radius first.
  const centers=cuts.map(({x,z,u,v,depth})=>new THREE.Vector3(x+u*depth/2,0,z+v*depth/2));
  const slabs=centers.map((center,i)=>{
    const parent=new THREE.Group(),m=finish();
    parent.position.copy(center);
    const surface=new THREE.Mesh(tile,i?[m]:[m,shared]);
    parent.add(surface);
    scene.add(parent);
    return m;
  });
  const high=new THREE.Mesh(tile,roof);
  high.position.copy(centers[0]).setY(5);
  scene.add(high);
  // Exit 4 is raised. At the other end, the underside of the ground box
  // needs a longer cut than the visible opening at street level.
  const fourth=cuts.find(c=>c.head>.6),{x,z,u,v,depth}=cuts[0];
  const raised=new THREE.Mesh(tile,finish()),underside=new THREE.Mesh(tile,finish());
  raised.position.copy(centers[cuts.indexOf(fourth)]).setY(.6);
  underside.position.set(x+u*(depth+2.5),-1.25,z+v*(depth+2.5));
  const shell=new THREE.Group(),step=new THREE.Mesh(tile,finish());
  shell.userData.metroShell=true;shell.position.copy(centers[0]);shell.add(step);
  scene.add(raised,underside,shell);
  function instances(second){
    const g=new THREE.Group(),mesh=new THREE.InstancedMesh(tile,finish(),2);
    mesh.setMatrixAt(0,new THREE.Matrix4());
    mesh.setMatrixAt(1,new THREE.Matrix4().makeTranslation(...second.toArray()));
    g.add(mesh);scene.add(g);g.userData.bounds=fixedModelBounds(g);
    return mesh.material;
  }
  const nearInstances=instances(centers.at(-1)),farInstances=instances(new THREE.Vector3(20,0,30));
  opening.open(scene,plan.nodes.out4,'R13',true);
  assert.equal(uniforms.openStation.value,1);
  for(const m of [...slabs,shared,nearInstances,raised.material,underside.material]){
    assert.equal(compile(m).uniforms.openStation,uniforms.openStation);
    assert.equal(m.version,1);
  }
  for(const m of [far,roof,farInstances,step.material])assert.equal(m.version,0);
  assert.match(compile(nearInstances).vertexShader,/instanceMatrix\*mouthLocal/);

  // Real batches use shared materials. Every mesh under a cut must use the
  // opening uniform, but distant-only materials must keep their old program.
  const used=new Set(streets.map(o=>o.material));
  assert.ok([...used].some(m=>!m.customProgramCacheKey().includes('/well/')));
  let hits=0,contactWells=0;
  for(const {x,z,u,v,r,depth} of cuts){
    const before=hits;
    for(const t of [.05,.5,.95])for(const d of [-.8,0,.8]){
      const eye=new THREE.Vector3(x+u*depth*t+v*r*d,1,z+v*depth*t-u*r*d);
      const ray=new THREE.Raycaster(eye,new THREE.Vector3(0,-1,0),0,2.4);
      for(const hit of ray.intersectObjects(streets,false)){
        assert.equal(compile(hit.object.material).uniforms.openStation,uniforms.openStation);
        hits++;
      }
    }
    if(hits>before)contactWells++;
  }
  assert.ok(contactWells>=4);
  // A previously distant material can acquire a new tile at the entrance.
  const late=new THREE.Mesh(tile,far);
  late.position.copy(centers[0]);scene.add(late);
  opening.open(scene,plan.nodes.out4,'R13',true);
  assert.equal(compile(far).uniforms.openStation,uniforms.openStation);
  assert.equal(shared.version,1);
  opening.close();
  assert.equal(uniforms.openStation.value,0);
  console.log(id,cuts.length,'wells,',hits,'street contacts, shared and instanced finishes verified');
  pavement.dispose();tile.dispose();
}

// R9 also cuts the wide outdoor garden outside the stair/lift boxes.
for(const codes of [['R9'],stationRoutes['central-52']]){
  const plans=codes.map(makePlan),garden=r9World(0,-12),scene=new THREE.Scene();
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshLambertMaterial());
  floor.rotation.x=-Math.PI/2;floor.position.set(garden.x,0,garden.z);scene.add(floor);
  assert.ok(!plans.flatMap(p=>bounds(p,false)).some(b=>b.containsPoint(new THREE.Vector2(garden.x,garden.z))));
  const opening=streetOpening(plans);
  opening.open(scene,garden,'R9');
  const shader=compile(floor.material);
  assert.equal(shader.uniforms.openStation.value,codes.indexOf('R9')+1);
  assert.match(shader.fragmentShader,/16\.76/);
  opening.close();
  assert.equal(shader.uniforms.openStation.value,0);
  floor.geometry.dispose();floor.material.dispose();
}
