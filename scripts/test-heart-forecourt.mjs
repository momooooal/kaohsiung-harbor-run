import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {stationSquare} from '../js/aozihdi-street.js';
import {boaiStreet} from '../js/boai-walk.js';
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
const signs=new THREE.Group();
const site={panel:noop,beam:noop,slab:noop,tree:noop,P:noop,group:()=>signs,
  eastExit:survey.features.r13East.line,westExit:survey.features.r13West.line};
boaiStreet(site);
stationSquare(site);
for(const [name,x0,x1] of [['西側順行',1287,1342],['東側逆行',1382,1433]]){
  const panes=signs.children.filter(c=>c.name==='C24 '+name+'月台');
  assert(panes.length>20);
  for(const {position:{x,z}} of panes){
    assert(x>x0&&x<x1&&Math.abs(z+5118.1+.255*(x-1380))<1.8,'C24 screen outside the paired rails');
  }
}
const east=signs.children.find(c=>c.name==='R13 2'),west=signs.children.find(c=>c.name.includes('凹子底站   1'));
assert(east.position.x>main[0].x && west.position.x<main[0].x);
assert(Math.sin(east.rotation.y)<-.97 && Math.cos(west.rotation.y)>.97);
assert(signs.children.some(c=>c.name==='博愛蕙馨醫院'));
assert(signs.children.some(c=>c.name.includes('凹子底站')));
assert(Number.isFinite(fixedModelBounds(signs).distanceToPoint(main[0])));
console.log('R13 signs, exit 2, forecourt beds, Longde crossing and tree line OK both ways.');
