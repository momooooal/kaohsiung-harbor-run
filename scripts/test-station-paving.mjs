// Node-only check of the geometry visible along the six stations' street
// connections. Include the layered city, nearby station and park models:
// the street graph alone is not evidence of a surface beneath the walker.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../assets/three.min.js';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import clearance from '../data/preview-clearance.js';
import {walkingCity} from '../js/walking-city.js';
import {mappedSurroundings} from '../js/preview-surroundings.js';
import {routeLandmarks,restoredFootprints} from '../js/route-landmarks.js';
import {centralShoppingStreet} from '../js/central-shopping-street.js';
import {centralShoppingDetail} from '../js/central-shopping-detail.js';
import {centralParkDetail} from '../js/central-park-detail.js';
import {parkEntrance} from '../js/r7-lift.js';
import {parkGarden} from '../js/r9-garden.js';
import {makePlan,stationRoutes,entrance} from '../js/metro-plan.js';
import {directions} from '../js/metro-motion.js';
import {measureTrack} from '../js/recording-track.js';
import {recordedHeart} from '../js/recorded-heart.js';
import {r13Attachment} from '../js/metro-approach.js';
import {buildRoom} from '../js/metro-room.js';
import {metroExterior,setMetroReplacement} from '../js/metro-exterior.js';
import {o1Approaches,o1LiftWalk,o1Transfer,o1LevelTransfer} from '../js/o1-outside.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({measureText:()=>({width:10}),getImageData:()=>({data:[]}),
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,k)=>t[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
const {Vector3,Matrix4,Box3}=THREE;
const project=([lat,lon])=>new Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const routes=JSON.parse(readFileSync('data/recommendations.json')).routes;

function orangeEdges(){
  const lines={...o1Approaches,transfer:o1Transfer,level:o1LevelTransfer,lift:[o1Approaches[1][2],...o1LiftWalk]};
  return Object.entries(lines).flatMap(([name,line])=>{
    const points=line.map(([x,y,z],i)=>({x,y,z,id:name+'-'+i}));
    return points.slice(1).map((b,i)=>({a:points[i],b}));
  });
}

// Spatial index of opaque, projected triangles. Interpolate their height
// at the sample rather than treating an entire bounding box as pavement.
function support(scene,extent){
  const cells=new Map(),world=new Matrix4(),instance=new Matrix4(),bounds=new Box3();
  const cell=n=>Math.floor(n/4),key=(i,j)=>i*65536+j;
  const a=new Vector3(),b=new Vector3(),c=new Vector3();
  scene.updateMatrixWorld(true);
  scene.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.material.transparent||!(mesh.layers.mask&1))return;
    const geo=mesh.geometry,{position}=geo.attributes;
    if(!geo.boundingBox)geo.computeBoundingBox();
    const vertex=(p,i)=>p.fromBufferAttribute(position,geo.index?geo.index.getX(i):i).applyMatrix4(world);
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(i,instance);
        world.multiplyMatrices(mesh.matrixWorld,instance);
      }else world.copy(mesh.matrixWorld);
      if(!bounds.copy(geo.boundingBox).applyMatrix4(world).intersectsBox(extent))continue;
      for(let k=0;k<(geo.index||position).count;k+=3){
        vertex(a,k);vertex(b,k+1);vertex(c,k+2);
        if(!bounds.setFromPoints([a,b,c]).intersectsBox(extent))continue;
        const u=b.sub(a),v=c.sub(a),det=u.x*v.z-u.z*v.x;
        if(Math.abs(det)<.00005)continue;
        const tri=[a.x,a.y,a.z,u.x,u.y,u.z,v.x,v.y,v.z,det];
        bounds.intersect(extent);
        for(let x=cell(bounds.min.x);x<=cell(bounds.max.x);x++)
          for(let z=cell(bounds.min.z);z<=cell(bounds.max.z);z++){
            const id=key(x,z);
            if(!cells.has(id))cells.set(id,[]);
            cells.get(id).push(tri);
          }
      }
    }
  });
  return (x,z,max)=>{
    for(const [px,py,pz,ux,uy,uz,vx,vy,vz,det] of cells.get(key(cell(x),cell(z)))||[]){
      const s=((x-px)*vz-(z-pz)*vx)/det,t=((z-pz)*ux-(x-px)*uz)/det;
      if(s<-.000001||t<-.000001||s+t>1.000001)continue;
      const y=py+s*uy+t*vy;
      // Neither grass (.022), water (.024), nor a floating zebra or lane
      // marking (.084/.061) counts as paving between the mapped roads.
      if(uy===0&&vy===0&&(Math.abs(y-.084)<.0001||Math.abs(y-.061)<.0001))continue;
      if(y>=.026&&y<=max)return true;
    }
    return false;
  };
}

function checkStation(scene,code,edges,update){
  const extent=new Box3().setFromPoints(edges.flatMap(({a,b})=>[a,b])).expandByScalar(2);
  extent.min.y=.026;extent.max.y=1.5;
  update(extent.getCenter(new Vector3()));
  const paved=support(scene,extent);
  let count=0;
  for(const {a,b} of edges){
    const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),steps=Math.ceil(length/.04);
    for(let i=0;i<steps;i++)for(const r of [-.45,0,.45]){
      const u=(i+.5)/steps,x=a.x+dx*u+r*dz/length,z=a.z+dz*u-r*dx/length;
      assert.ok(paved(x,z,Math.max(a.y,b.y)+.2),
        [code,a.id,b.id,'uncovered at',x.toFixed(3),z.toFixed(3),'offset',r].join(' '));
      count++;
    }
  }
  console.log(code,edges.length,'street links,',count,'paving checks');
}

function parkLinks(plan,lane){
  const xml=readFileSync('assets/gpx/kaohsiung-heart-vision-bridge-20261220.gpx','utf8');
  const track=measureTrack([[...xml.matchAll(/<trkpt lat="([^"]+)" lon="([^"]+)"/g)].map(m=>[+m[1],+m[2]])]);
  const run=recordedHeart(lane,track,project),links=[];
  for(const returning of [false,true])for(const n of ['1','4']){
    const node=plan.nodes[n==='4'?'fore4':'street1'];
    const {street:a,d}=r13Attachment(plan,n,node,run,returning);
    for(const mode of ['walk','wheelchair']){
      const door=plan.nodes[entrance(plan,n,mode==='wheelchair')];
      assert.ok(directions(plan,door,mode,true).has(a),'R13 '+n+' inaccessible from '+a.id);
      assert.ok(directions(plan,a,mode,true).has(door),'R13 '+n+' no return to '+a.id);
    }
    const target=returning?(n==='1'?5028:5153):(n==='1'?187:20);
    assert.ok(Math.abs(run.progress(d)-target)<2,'R13 '+n+' wrong GPX leg: '+run.progress(d));
    const i=run.mainLengths.findIndex(m=>m>=d);
    const b=run.main[i-1].clone().lerp(run.main[i],
      (d-run.mainLengths[i-1])/(run.mainLengths[i]-run.mainLengths[i-1]));
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<7.2);
    if(Math.hypot(a.x-b.x,a.z-b.z)>.001)links.push({a,b:Object.assign(b,{y:.2,id:'run'+target})});
  }
  return links;
}

for(const [id,codes] of Object.entries(stationRoutes)){
  const route=routes.find(r=>r.variantId===id),harbor=id==='harbor-108',central=id==='central-52';
  const lane=assemblePreviewLane(previewCourse(route),id,project,clearance[id].edges),{full}=lane;
  const scene=new THREE.Group(),city=id==='heart-5'?null:walkingCity(0,true,restoredFootprints,full,central);
  if(city)scene.add(city.scene);
  const mapped=mappedSurroundings(project,scene,full,city,central,harbor);
  const details=central?[centralShoppingStreet,centralShoppingDetail,centralParkDetail]:[];
  const fixed=routeLandmarks(scene,full,false,central,harbor,details);
  function update(p){city?.center(p.x,p.z);mapped.update(p);fixed.update(p);}
  for(const code of codes){
    const plan=makePlan(code),ext=metroExterior(plan,THREE),room=buildRoom(plan,THREE);
    const park=code==='R7'?parkEntrance(scene):code==='R9'?parkGarden(scene):null;
    scene.add(ext.group,room.room);
    setMetroReplacement(scene,code,true);
    const streets=plan.edges.filter(e=>e.kind==='street');
    if(code==='R13')streets.push(...parkLinks(plan,lane));
    checkStation(scene,code,streets,update);
    setMetroReplacement(scene,code,false);
    scene.remove(room.room);room.dispose();ext.dispose();park?.dispose();
  }
  if(harbor)checkStation(scene,'O1',orangeEdges(),update);
  fixed.dispose();mapped.dispose();city?.dispose();
}
