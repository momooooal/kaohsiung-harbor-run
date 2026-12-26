import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {recordingFor} from '../js/gpx.js';
import {measureTrack} from '../js/recording-track.js';
import {recordedHeart,recordedAdvice} from '../js/recorded-heart.js';
import clearance from '../data/preview-clearance.js';
import landmarks from '../data/preview-landmarks.js';
import {archFrame} from '../js/heart-arch-frame.js';
import {lakeRelief} from '../js/lake-relief.js';
import {vergeTrees} from '../js/r13-west-verge.js';
import {shennongTrees} from '../js/shennong-front.js';
import {southBankWalk} from '../js/panhua-south-bank.js';
import {westLakeShore} from '../js/west-lake-shore.js';
import {r13Detail} from '../js/heart-r13-detail.js';
import {streetLife} from '../js/heart-street-life.js';
import {lakesDetail} from '../js/heart-lakes-detail.js';
import {lakeFringe} from '../js/heart-lake-fringe.js';
import {banksDetail} from '../js/heart-banks-detail.js';
import {parkCanopy} from '../js/heart-park-canopy.js';
import {visionDetail} from '../js/heart-vision-detail.js';

const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const id='heart-5';
const xml=read('assets/gpx/'+recordingFor(id).file);
assert.notEqual(recordingFor(id).file,recordingFor('harbor-108').file);
assert.equal(xml.match(/<trk>/g).length,1);
assert.equal(xml.match(/<trkseg>/g).length,1);
assert(!/<(?:[^:>]+:)?(?:extensions|time|hr|cad|atemp|speed)>/i.test(xml));
const line=[...xml.matchAll(/<trkpt lat="([\d.]+)" lon="([\d.]+)"><ele>([-\d.]+)<\/ele><\/trkpt>/g)];
assert.equal(line.length,501);
const track=measureTrack([line.map(([,a,b])=>[+a,+b])]);
assert.equal(recordingFor(id).recordedDistanceM,5170);
assert(Math.abs(track.distanceM-5175.05983)<.001);
assert(Math.abs(measureTrack([[track.points[0],track.points[500]]]).distanceM-61.035)<.01);
const ctx=vm.createContext({});
vm.runInContext(read('assets/three.min.js'),ctx);
const project=([lat,lon])=>new ctx.THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const route=JSON.parse(read('data/recommendations.json')).routes.find(r=>r.variantId===id);
const survey=assemblePreviewLane(previewCourse(route),id,project,clearance[id].edges);
const before=JSON.stringify([route,survey.full,track]);
const run=recordedHeart(survey,track,project);
assert.equal(JSON.stringify([route,survey.full,track]),before);
const {main,full,anchors,source,forkIndex,joinIndex,north,mainLengths:m,fullLengths:l,progress,zones,decks}=run;
// Test both passes and the segments between track points, not just vertices.
for(const [x,z] of [...vergeTrees,...shennongTrees]){
  const trunk=new ctx.THREE.Vector3(x,0,z);
  for(let i=1;i<main.length;i++){
    const seg=new ctx.THREE.Line3(main[i-1],main[i]);
    const q=seg.closestPointToPoint(trunk,true,new ctx.THREE.Vector3());
    assert(Math.hypot(q.x-x,q.z-z)>1.5,`R13 tree on walkway at ${x},${z}`);
  }
}
// The grass-paver junction and both recorded passes must be disjoint.
let cap;
assert(southBankWalk([[1161.8,-4678.3],[1167.7,-4677.9]],2.6,'',null,
  (a,b,c,d)=>{cap=[c,d]}));
for(const [x,z] of cap){
  const p=new ctx.THREE.Vector3(x,0,z),centre=new ctx.THREE.Vector3(1167.7,0,-4677.9);
  const distances=[[1098.1,-4631.5],[1173.5,-4681.4]].map(([a,b])=>{
    const seg=new ctx.THREE.Line3(centre,new ctx.THREE.Vector3(a,0,b));
    return seg.closestPointToPoint(p,true,new ctx.THREE.Vector3()).distanceTo(p);
  });
  assert(Math.abs(Math.min(...distances)-1.3)<.001,'side paving should meet the asphalt edge');
}
assert.equal(anchors.length,501);
assert.equal(anchors[500],m.at(-1));
assert.equal(progress(m.at(-1)),track.distanceM);
assert.equal(run.kmAt(progress(0)),'0.00');
assert.equal(run.kmAt(progress(m[forkIndex])),'2.52');
assert.equal(run.kmAt(progress(m.at(-1))),'5.17');
assert(main[0].distanceTo(project(track.points[0]))<.01);
assert(main.at(-1).distanceTo(project(track.points[500]))<8);
assert(main[0].distanceTo(main.at(-1))>60);
assert(Math.abs(anchors[238]-m[forkIndex])<1e-6);
assert(Math.abs(progress(m[forkIndex])-2519.18)<.01);
assert(main[forkIndex].distanceTo(project(track.points[238]))<1.3);
assert(full[north].z<full[forkIndex].z-80);
assert.equal(full[joinIndex].distanceTo(main[forkIndex]),0);
assert(l.at(-1)-m.at(-1)>195);
assert.equal(zones.length,full.length-1);
assert.equal(decks.length,zones.length);
assert.equal(source.length,zones.length);
for(let i=1;i<l.length;i++)assert(l[i]>l[i-1]);
for(let i=1;i<anchors.length;i++){
  assert(anchors[i]>anchors[i-1]);
  assert(Math.abs(progress(anchors[i])-track.points[i][2])<1e-5);
  const k=m.findIndex(d=>d>=anchors[i]);
  const q=main[k-1].clone().lerp(main[k],(anchors[i]-m[k-1])/(m[k]-m[k-1]));
  const gap=q.distanceTo(project(track.points[i]));
  // Bo'ai / Dashun: junction islands, tracks and west tower setback.
  const tolerance=(i>=455&&i<=481)?29:i>=25&&i<=45?17:12;
  assert(gap<tolerance,'unexpected shift at '+i+' / '+gap);
}
const high=decks.filter(Boolean);
assert(high.length>19);
const landing=high.filter(d=>d.span.id==='east-landing');
assert(landing.length>=8);
assert(high.every(d=>d.span.id==='71001369'||landing.includes(d)));
const toe=high.filter(d=>d.span.id==='71001369').at(-1);
assert(Math.abs(.132+toe.height(0)-(.14+landing[0].height(0)))<1e-6);
assert(Math.abs(.14+landing.at(-1).height(1)-.082)<1e-6);
for(const d of landing){
  assert(d.height(0)>=d.height(1));
  assert(Math.abs(d.height(1)-d.height(0))<.06*d.len);
  assert(Math.abs(d.height(.5)+.14-run.eastSurface([(d.a[0]+d.b[0])/2]))<1e-6);
}
assert(Math.max(...high.map(d=>d.height(.5)))>4);
assert.equal(zones.filter(s=>s==='願景橋延伸').length,joinIndex-forkIndex);
assert.equal(recordedAdvice('東西湖跨路拱橋').modes.bike.status,'dismount');
assert.equal(recordedAdvice('博愛橋東側').modes.wheelchair.status,'unverified');
assert.throws(()=>recordedHeart(survey,measureTrack([track.points.slice().reverse()]),project));
// Look both ways on the elevated walk. Camera-facing tree quads can
// intersect the head or camera even if their roots clear the centreline.
globalThis.THREE=ctx.THREE;
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})};
THREE.TextureLoader.prototype.load=()=>new THREE.Texture();
const nothing=()=>{},crowns=[];
const fixtures={P:([x,z],y)=>new THREE.Vector3(x,y,z),beam:nothing,panel:nothing,slab:nothing,
  group:()=>({add:nothing}),key:nothing,nearby:{has:()=>true},
  tree(x,z,s=1,w=1,y=0,anchor=.5,crown=false){
    const h=(6.6+Math.abs(Math.round(x+z))%3)*s;
    crowns.push({x,z,y,top:y+h*(crown ? .56 : 1),radius:h*.87*w*Math.max(anchor,1-anchor)});
  }};
archFrame(landmarks.features.heartWalk.line,fixtures);
westLakeShore(fixtures);
lakeRelief(fixtures);
assert(crowns.length>40);
for(const seg of high.filter(d=>d.span.id==='71001369')){
  for(const tree of crowns){
    const distance=Math.max(0,Math.min(seg.len,(tree.x-seg.a[0])*seg.dx+(tree.z-seg.a[1])*seg.dz));
    const level=.132+seg.height(distance/seg.len);
    if(tree.y>level+2.05||tree.top<level)continue;
    const gap=Math.hypot(seg.a[0]+distance*seg.dx-tree.x,seg.a[1]+distance*seg.dz-tree.z);
    assert(gap-tree.radius>1,'tree crosses bridge view at '+[tree.x,tree.z]);
  }
}
console.log('Heart: 501 ordered fixes, independent landings, progress, arch tree clearance and optional span OK');

// Exercise all seven local detail layers with the production three.js.
// The stub only substitutes for glyph rasterisation, not scene geometry.
const ink={fillRect(){},strokeRect(){},fillText(){},strokeText(){},beginPath(){},arc(){},fill(){}};
document.createElement=()=>({getContext:()=>ink});
const layout=JSON.stringify([run.full,run.fullLengths,run.anchors]);
const valid=values=>assert(values.every(Number.isFinite),'invalid heart fixture '+values);
for(const draw of [r13Detail,streetLife,lakesDetail,lakeFringe,banksDetail,parkCanopy,visionDetail]){
  let count=0;
  const furniture=[];
  function record(a,b,ymin,ymax,r){
    valid([...a,...b,ymin,ymax,r]);
    count++;
    if(draw===visionDetail&&ymin<2.45&&ymax>.14)furniture.push({a,b,r});
  }
  const kit={...fixtures,key:(x,z)=>Math.floor(x/100)+','+Math.floor(z/100),
    panel:(a,b,y,h,w)=>record(a,b,y-h/2,y+h/2,w/2),
    beam:(a,b,r)=>record([a.x,a.z],[b.x,b.z],Math.min(a.y,b.y)-r,Math.max(a.y,b.y)+r,r),
    tree(x,z,s,w,y=0,anchor,crown){if(!crown)record([x,z],[x,z],y,y+s*3,.21)},
    slab(ring,y){valid([...ring.flat(),y]);count++},
    group:()=>({add(mesh){
      for(const att of Object.values(mesh.geometry.attributes))valid(att.array);
      count++;
    }})};
  draw({...kit,nearby:new Set()});
  assert.equal(count,0,draw.name+' must skip unrelated regions');
  draw(kit);
  assert(count>0,draw.name+' missing');
  // Check the actual deck extension and both passes, not only the turnaround.
  for(const {a,b,r} of furniture){
    const dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz||1;
    for(let i=1;i<full.length;i++){
      const p=full[i-1],q=full[i];
      if(Math.min(p.x,q.x)>235||Math.abs(p.x-a[0])>Math.abs(dx)+Math.abs(q.x-p.x)+r+1)continue;
      const n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)*5));
      for(let j=0;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n-a[0],z=p.z+(q.z-p.z)*j/n-a[1];
        const t=Math.max(0,Math.min(1,(x*dx+z*dz)/den));
        assert(Math.hypot(x-t*dx,z-t*dz)>r+.95,'object in bridge approach at '+a);
      }
    }
  }
}
assert.equal(JSON.stringify([run.full,run.fullLengths,run.anchors]),layout);
console.log('Heart: local layers, finite geometry and Vision Bridge approach clearances OK');
