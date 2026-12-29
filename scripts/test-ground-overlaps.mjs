// From project root: node scripts/test-ground-overlaps.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../assets/three.min.js';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import clearance from '../data/preview-clearance.js';
import {streetGround} from '../js/street-ground.js';
import {trimGroundOverlaps} from '../js/ground-overlaps.js';

// A painted triangle crosses grid cells and the road's diagonal. Preserve
// the exact remaining surface area, a higher deck and a sloped approach.
const road={type:'road',pos:[0,0,0,50,0,0,50,0,50,0,0,0,50,0,50,0,0,50]};
const line={type:'line',pos:[20,0,20,20,0,40,40,0,20]};
const deck={type:'brick',pos:[20,.14,20,20,.14,40,40,.14,20]};
const ramp={type:'path',pos:[20,0,20,20,.14,40,40,.14,20]};
const original=JSON.stringify([line,deck,ramp]);
trimGroundOverlaps([road,deck,line,ramp]);
assert.equal(JSON.stringify([line,deck,ramp]),original);
const cross=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
let area=0;
for(let i=0;i<road.pos.length;i+=9){
  const points=[0,3,6].map(d=>[road.pos[i+d],road.pos[i+d+2]]);
  area+=cross(...points)/2;
}
assert.equal(area,2300);

// Measure the actual uploaded Float32 triangles, independently of the
// construction grid. Test all material pairs, excluding shared boundaries.
function intersection(subject,clip){
  const sign=Math.sign(cross(...clip));
  if(!sign)return 0;
  for(let i=0;i<3;i++){
    const a=clip[i],b=clip[(i+1)%3],points=[];
    for(let j=0;j<subject.length;j++){
      const p=subject[j],q=subject[(j+1)%subject.length];
      const u=sign*cross(a,b,p),v=sign*cross(a,b,q);
      if(u>=0)points.push(p);
      if(u*v<0)points.push([p[0]+(q[0]-p[0])*u/(u-v),p[1]+(q[1]-p[1])*u/(u-v)]);
    }
    if(points.length<3)return 0;
    subject=points;
  }
  let sum=0;
  for(let i=2;i<subject.length;i++)sum+=cross(subject[0],subject[i-1],subject[i]);
  return Math.abs(sum)/2;
}

// Only texture loading is stubbed. The strips, polygons and UVs are real.
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
const routes=JSON.parse(fs.readFileSync('data/recommendations.json')).routes;
const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
for(const id of ['harbor-108','central-52','heart-5']){
  const route=routes.find(r=>r.variantId===id);
  const {full}=assemblePreviewLane(previewCourse(route),id,project,clearance[id].edges);
  const scene=new THREE.Group();
  const ground=streetGround(scene,full,id==='harbor-108',id==='central-52');
  const levels=new Map();
  for(const {geometry,material} of scene.children){
    const {position:p,uv}=geometry.attributes;
    assert.equal(uv.count,p.count);
    assert.ok(material.depthTest&&material.depthWrite);
    const index=geometry.index;
    for(let i=0;i<(index?.count??p.count);i+=3){
      const indices=[0,1,2].map(k=>index?index.getX(i+k):i+k),y=p.getY(indices[0]);
      if(!indices.every(k=>p.getY(k)===y))continue;
      const tri=indices.map(k=>[p.getX(k),p.getZ(k)]);
      const x=tri.map(p=>p[0]),z=tri.map(p=>p[1]);
      if(!levels.has(y))levels.set(y,[]);
      levels.get(y).push({tri,material,left:Math.min(...x),right:Math.max(...x),top:Math.min(...z),bottom:Math.max(...z)});
    }
  }
  let total=0,largest=0,faces=0;
  for(const group of levels.values()){
    group.sort((a,b)=>a.left-b.left);
    faces+=group.length;
    for(let i=0;i<group.length;i++){
      const a=group[i];
      for(let j=i+1;j<group.length&&group[j].left<a.right;j++){
        const b=group[j];
        if(a.material===b.material||b.top>=a.bottom||b.bottom<=a.top)continue;
        const overlap=intersection(a.tri,b.tri);
        if(overlap>.00005)total+=overlap;
        largest=Math.max(largest,overlap);
      }
    }
  }
  // Float32 T-junctions at kilometre-scale coordinates can leave sub-mm
  // slivers. Bound both each sliver and the aggregate across the route.
  console.log(id,{faces,largest,total});
  assert.ok(faces>10000&&largest<.002&&total<.04,id);
  ground.dispose();
}
