import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {bindRouteDecks,deckHeight} from '../js/route-decks.js';
import clearance from '../data/preview-clearance.js';
import {centralBayDetail} from '../js/central-bay-detail.js';
import {centralBayStreet} from '../js/central-bay-street.js';
import {centralRiverDetail} from '../js/central-river-detail.js';
import {centralShoppingDetail} from '../js/central-shopping-detail.js';
import {centralShoppingStreet} from '../js/central-shopping-street.js';
import {centralParkDetail} from '../js/central-park-detail.js';

const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const context=vm.createContext({});
vm.runInContext(read('assets/three.min.js'),context);
globalThis.THREE=context.THREE;
// Only label rasterisation is stubbed. Its actual sign plane is included.
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){},strokeRect(){},strokeText(){},beginPath(){},arc(){},fill(){}})})};
const {Vector3,Matrix4,Box3,Triangle}=THREE;
const id='central-52',route=JSON.parse(read('data/recommendations.json')).routes.find(r=>r.variantId===id);
const project=([lat,lon])=>new Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const course=previewCourse(route);
const {main,full,rawIndices,laneIndices,mainLengths}=assemblePreviewLane(course,id,project,clearance[id].edges);
assert.deepEqual(main,full,'central deck indices must follow the full loop');
const decks=bindRouteDecks(course.coordinates,project,rawIndices,laneIndices);
const before=JSON.stringify([main,mainLengths]);
const key=(x,z)=>Math.floor(x/100)+','+Math.floor(z/100),nearby=new Set();
for(const p of main)for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)nearby.add(key(p.x+100*i,p.z+100*j));

// Use the same 0.95 m lateral margin as the heart route test, excluding
// ground paint and overhead details. Each frame maps a segment to +x and
// subtracts the deck slope from y. Subdivide the curved bridge crown only.
const half=.95,segments=[];
for(let i=1;i<main.length;i++){
  const p=main[i-1],q=main[i],deck=decks[i-1];
  const n=deck?Math.ceil(p.distanceTo(q)):1;
  const at=t=>{
    const v=p.clone().lerp(q,t);
    return v.setY(.14+deckHeight(deck,v.x,v.z));
  };
  for(let j=0;j<n;j++){
    const a=at(j/n),b=at((j+1)/n);
    const len=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/len,v=(b.z-a.z)/len,s=(b.y-a.y)/len;
    assert(len>0&&Number.isFinite(s),'invalid lane segment '+i);
    const frame=new Matrix4().set(
      u,0,v,-a.x*u-a.z*v,
      -s*u,1,-s*v,s*(a.x*u+a.z*v)-a.y,
      -v,0,u,a.x*v-a.z*u,
      0,0,0,1);
    const body=new Box3(new Vector3(0,.03,-half),new Vector3(len,2.16,half));
    const bounds=body.clone().applyMatrix4(frame.clone().invert());
    segments.push({frame,body,bounds,m:mainLengths[i-1]+j*len});
  }
}
assert(segments.length>0);
const unitBox=new THREE.BoxGeometry(),tube=new THREE.CylinderGeometry(1,1,1,10);
unitBox.computeBoundingBox();tube.computeBoundingBox();
const dummy=new THREE.Object3D(),up=new Vector3(0,1,0),tri=new Triangle();
const local=new Matrix4(),bounds=new Box3();
const finite=(values,label)=>assert(values.every(Number.isFinite),'non-finite '+label);
const P=([x,z],y=0)=>new Vector3(x,y,z);
for(const draw of [centralBayDetail,centralBayStreet,centralRiverDetail,centralShoppingDetail,centralShoppingStreet,centralParkDetail]){
  let count=0,checks=0;
  const world=new THREE.Group();
  function inspect(geo,matrix,label){
    finite(matrix.elements,draw.name+' '+label);
    const pos=geo.attributes.position,ix=geo.index;
    if(geo!==tube&&geo!==unitBox){
      assert(pos.count>0&&pos.itemSize===3,'empty mesh '+label);
      for(const att of Object.values(geo.attributes))finite(att.array,label);
      if(ix)assert(ix.array.every(i=>i<pos.count),'invalid triangle index '+label);
      geo.computeBoundingBox();
    }
    const size=ix?.count??pos.count;
    assert(size>0&&size%3===0,'incomplete triangles '+label);
    bounds.copy(geo.boundingBox).applyMatrix4(matrix);
    count++;
    // A world AABB is only a broad-phase filter. Test individual faces of
    // the oriented object in the lane frame, including transformed/indexed
    // meshes. This also catches long diagonals with both ends off the path.
    for(const {frame,body,bounds:area,m} of segments){
      if(!area.intersectsBox(bounds))continue;
      local.multiplyMatrices(frame,matrix);
      // A closed box enclosing an entire short corridor can contain the
      // body without any face crossing it. Also check an interior point.
      if(geo===unitBox){
        const center=body.getCenter(new Vector3()).applyMatrix4(local.clone().invert());
        assert(!unitBox.boundingBox.containsPoint(center),draw.name+' inside panel at '+m.toFixed(1)+' m');
      }
      const vertex=(p,i)=>p.fromBufferAttribute(pos,ix?ix.getX(i):i).applyMatrix4(local);
      for(let k=0;k<size;k+=3){
        vertex(tri.a,k);vertex(tri.b,k+1);vertex(tri.c,k+2);
        checks++;
        if(body.intersectsTriangle(tri)){
          const {x,z}=bounds.getCenter(new Vector3());
          assert.fail(draw.name+' '+label+' at '+[x.toFixed(2),z.toFixed(2)]+' intersects lane segment '+m.toFixed(1)+'–'+(m+body.max.x).toFixed(1)+' m');
        }
      }
    }
  }
  function solid(shape,label){
    dummy.updateMatrix();
    inspect(shape,dummy.matrix,label);
  }
  const kit={key,nearby,P,group:()=>world,
    panel([x,z],[u,v],y,height,depth,color){
      finite([x,z,u,v,y,height,depth,color],'panel');
      dummy.position.set((x+u)/2,y,(z+v)/2);
      dummy.scale.set(depth,height,Math.hypot(u-x,v-z)+.03);
      dummy.quaternion.setFromAxisAngle(up,Math.atan2(u-x,v-z));
      solid(unitBox,'panel');
    },
    beam(a,b,r,color,width=r){
      const delta=b.clone().sub(a),len=delta.length();
      finite([len,r,width,color],'beam');
      if(len<.01)return;
      dummy.position.copy(a).lerp(b,.5);
      dummy.scale.set(r,len,width);
      dummy.quaternion.setFromUnitVectors(up,delta.normalize());
      solid(tube,'beam');
    },
    tree(x,z,scale=1,width=1,y=0,anchor=.5,crown=false){
      finite([x,z,scale,width,y,anchor],'tree');
      // The camera-facing leaf sprite includes transparent pixels. Only
      // reserve the trunk at the planted point, never the full billboard.
      if(!crown)kit.beam(new Vector3(x,y,z),new Vector3(x,y+3*scale,z),.14,0);
    },
    slab(line,y,color,profile=()=>0,holes=[]){
      const ring=pts=>pts.map(p=>new THREE.Vector2(...p));
      const pts=line.slice(0,-1);
      const faces=THREE.ShapeUtils.triangulateShape(ring(pts),holes.map(ring));
      for(const hole of holes)pts.push(...hole);
      const positions=pts.flatMap(p=>[p[0],y+profile(p),p[1]]);
      finite([...positions,color],'slab');
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      g.setIndex(faces.flat());
      inspect(g,new Matrix4(),'slab');
    }
  };
  draw({...kit,nearby:new Set()});
  assert.equal(count+world.children.length,0,draw.name+' should skip unrelated regions');
  draw(kit);
  world.updateMatrixWorld(true);
  world.traverse(o=>{if(o.isMesh)inspect(o.geometry,o.matrixWorld,o.name||'mesh');});
  assert(count>0,draw.name+' did not generate geometry');
  console.log(draw.name,count,'objects,',checks,'nearby face tests OK');
}
assert.equal(JSON.stringify([main,mainLengths]),before);
console.log('Central street layers: finite geometry, full loop and bridge clearance OK');
