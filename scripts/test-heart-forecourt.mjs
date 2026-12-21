import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {stationSquare} from '../js/aozihdi-street.js';
import {c24Pavement} from '../js/c24-platforms.js';
import {boaiStreet,boaiPavement,dashunRearWing,northDashun,northDashunSignal} from '../js/boai-walk.js';
import survey from '../data/preview-landmarks.js';
import {fixedModelBounds} from '../js/fixed-model-bounds.js';
import {endpointActions} from '../js/harbor-services.js';
import clearance from '../data/preview-clearance.js';

const scope=vm.createContext({});
vm.runInContext(fs.readFileSync(new URL('../assets/three.min.js',import.meta.url),'utf8'),scope);
const {Vector3,Line3}=scope.THREE;
const catalog=JSON.parse(fs.readFileSync(new URL('../data/recommendations.json',import.meta.url),'utf8'));
const id='heart-5',route=catalog.routes.find(r=>r.variantId===id);
const before=JSON.stringify(catalog);
const course=previewCourse(route);
const project=([lat,lon])=>new Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const {main,mainLengths:metres}=assemblePreviewLane(course,id,project,clearance[id].edges);
assert(main[0].distanceTo(project(course.coordinates[0]))<.001);
assert(main.at(-1).distanceTo(main[0])<.001);
const arrival=catalog.pois.find(p=>p.poiId==='aozihdi').exits.find(e=>String(e.number)==='2');
assert.equal(decodeURIComponent(endpointActions(catalog,route)).split('destination='+arrival.coordinates.join()+'&').length,3);
assert.equal(JSON.stringify(catalog),before,'The 3D approach must not mutate the route or POIs');

// Mirror the fixed planting and posts in station-precincts in scene metres.
// Measure the segments, not just control points. Each approach is separate.
for(const outbound of [true,false]){
  const lines=[];
  for(let i=1;i<main.length;i++){
    if(outbound?metres[i]>425:metres[i-1]<metres.at(-1)-460)continue;
    lines.push(new Line3(main[i-1],main[i]));
  }
  function check(x,z,min){
    const p=new Vector3(x,0,z);
    const gap=Math.min(...lines.map(l=>p.distanceTo(l.closestPointToPoint(p,true,new Vector3()))));
    assert(gap>=min&&gap<4,'Unexpected clearance at '+[x,z]+' on '+(outbound?'outbound':'return')+': '+gap);
  }
  for(const d of [40,68])check(1360+.172*d-.985*.75,-5213+.985*d+.172*.75,1.8);
  const corner=(d,s,min)=>check(1377.28+s+.144*d,-4920.33+d-.144*s,min);
  for(const d of [16,25.5,35,44.5])corner(d,-2.05,1.45);
  for(const s of [-2.9,-4.1])corner(11.5,s,.55);
}
// One invalid transform on a sign would hide its entire streaming cell.
globalThis.THREE=scope.THREE;
const noop=()=>{};
globalThis.document={createElement:()=>({getContext:()=>({fillRect:noop,fillText:noop,scale:noop,save:noop,restore:noop,
  translate:noop,rotate:noop,beginPath:noop,moveTo:noop,quadraticCurveTo:noop,fill:noop,clearRect:noop})})};
// Keep the walk on the apron and the signal off the road centreline.
const surf=[];
boaiPavement((a,b,c,d,y,k)=>{
  if(k!=='dashunAggregate')return;
  const v=([x,z])=>new Vector3(x,0,z);
  surf.push(new THREE.Triangle(v(a),v(b),v(c)),new THREE.Triangle(v(c),v(b),v(d)));
},noop);
const onApron=([x,z])=>surf.some(t=>t.containsPoint(new Vector3(x,0,z)));
assert(northDashunSignal([1386.3,-5127.8]));
assert(!onApron([1386.3,-5127.8]));
assert(onApron([1375.4,-5135.5]));
assert(onApron(northDashun(.73,5.07)));
const oldWing=survey.buildings.find(([,ring])=>ring[0].join()==='1407.8,-5137.9');
const [,trim]=dashunRearWing(oldWing);
assert.deepEqual(trim[0],trim.at(-1));
assert.deepEqual(trim.slice(2,-1),oldWing[1].slice(4,-1));
assert.equal(oldWing[1][0][1],-5137.9);
const signs=new THREE.Group();
const site={panel:noop,beam:noop,slab:noop,tree:noop,P:noop,group:()=>signs,
  eastExit:survey.features.r13East.line,westExit:survey.features.r13West.line};
boaiStreet(site);
const masts=[];
stationSquare({...site,P:(p,y)=>[...p,y],beam:(a,b)=>{
  if(a[2]<.2&&b[2]===7.06)masts.push(a.slice(0,2));
}});
assert(masts.some(([x,z])=>onApron([x,z])&&x>1384&&x<1387));
assert(signs.children.some(c=>c.name==='欣樂牙醫診所'));
assert(signs.children.some(c=>c.name==='永義房屋'));
for(const [name,x0,x1] of [['西側順行',1287,1342],['東側逆行',1382,1433]]){
  const panes=signs.children.filter(c=>c.name==='C24 '+name+'月台');
  assert(panes.length>20);
  for(const {position:{x,z}} of panes){
    assert(x>x0&&x<x1&&Math.abs(z+5118.1+.255*(x-1380))<1.8,'C24 screen outside the paired rails');
  }
}
// An approach pylon, its striped foot and the accessible sign all stand
// OUTSIDE the walk across the two rails, on both passes of the course.
const pylons=signs.children.filter(c=>c.name==='C24 站柱');
assert.equal(pylons.length,4);
assert.equal(signs.children.filter(c=>c.name==='C24 月台口標示').length,2);
const tileEnds=[];
c24Pavement((a,b,c,d,h,type)=>{
  if(type==='c24Tiles')tileEnds.push([a,b,c,d].map(p=>new Vector3(p[0],0,p[1])));
},noop);
assert.equal(tileEnds.length,2);
for(const obj of [...pylons,...signs.children.filter(c=>c.name==='C24 月台口標示')]){
  const pos=obj.position.clone();pos.y=0;
  for(let i=1;i<main.length;i++){
    const l=new Line3(main[i-1],main[i]);
    assert(l.closestPointToPoint(pos,true,new Vector3()).distanceTo(pos)>1.3,'C24 marker on through lane');
  }
}
for(const [name,d] of [['西台順行',-1],['東台逆行',1]]){
  const markers=signs.children.filter(c=>c.name==='C24 '+name);
  assert.equal(markers.length,2);
  for(const m of markers)assert((m.position.x-1360)*d>18,'C24 boarding sign on wrong platform');
}
const east=signs.children.find(c=>c.name==='R13 2'),west=signs.children.find(c=>c.name.includes('凹子底站   1'));
assert(east.position.x>main[0].x && west.position.x<main[0].x);
assert(Math.sin(east.rotation.y)<-.97 && Math.cos(west.rotation.y)>.97);
assert(signs.children.some(c=>c.name==='博愛蕙馨醫院'));
assert(signs.children.some(c=>c.name.includes('凹子底站')));
assert(Number.isFinite(fixedModelBounds(signs).distanceToPoint(main[0])));
console.log('R13 signs, exit 2, forecourt beds, Longde crossing and tree line OK both ways.');
