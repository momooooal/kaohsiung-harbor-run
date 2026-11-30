import fs from 'node:fs';
import assert from 'node:assert/strict';
import audit from '../data/mobility-audit.js';
import {getMobilityAudit,mobilityModes,mobilityPolicy,routeMobilityLines,previewRanges,constrainPreviewTravel,nextPreviewSection,safePreviewPosition,geometrySignature} from '../js/mobility.js';

const catalog=JSON.parse(fs.readFileSync(new URL('../data/recommendations.json',import.meta.url)));
const selected=['harbor-108','central-52','heart-5'];
assert.deepEqual(Object.keys(audit.routes),selected);
let edges=0,sections=0;
for(const id of selected){
 const route=catalog.routes.find(r=>r.variantId===id),record=getMobilityAudit(route);
 assert.equal(record.geometrySignature,geometrySignature(route),id+' source geometry signature');
 for(const geometry of route.geometry){
  const covering=record.segments.filter(s=>s.geometryId===geometry.segmentId).sort((a,b)=>a.from-b.from);
  assert.equal(covering[0].from,0);assert.equal(covering.at(-1).to,geometry.coordinates.length-1);
  let next=0;
  for(const section of covering){
   assert.equal(section.from,next,id+' gap or overlap at '+section.id);assert(section.to>section.from);next=section.to;
   assert(section.sources.length>0);for(const source of section.sources)assert(audit.sources[source]?.url?.startsWith('https://'),source);
   for(const mode of Object.keys(mobilityModes)){
    assert(['conditional','dismount','unverified','blocked'].includes(section.modes[mode]?.status));
    assert(section.modes[mode].reason&&section.modes[mode].action);
   }
   sections++;
  }
  assert.deepEqual(geometry.coordinates,catalog.segments.find(s=>s.segmentId===geometry.segmentId).coordinates);
  edges+=geometry.coordinates.length-1;
 }
 for(const mode of Object.keys(mobilityModes)){
  const lines=routeMobilityLines(route,mode);assert.equal(lines.length,record.segments.length);
  for(const line of lines)assert(line.path.length>=2);
 }
 // A future geometry edit must fail closed instead of applying restrictions
 // to the wrong indices or silently restoring an unreviewed line.
 const changed=structuredClone(route);changed.geometry[0].coordinates[0][0]+=.00001;
 assert(getMobilityAudit(changed).segments.every(s=>Object.keys(mobilityModes).every(m=>mobilityPolicy(s,m).stop)));
}
const harbor=catalog.routes.find(r=>r.variantId==='harbor-108'),harborAudit=getMobilityAudit(harbor);
const gap=harborAudit.segments.find(s=>s.geometryGap);assert(gap);
for(const m of Object.keys(mobilityModes)){assert(mobilityPolicy(gap,m).stop);assert(routeMobilityLines(harbor,m).find(s=>s.id===gap.id).omitted);}
assert(harborAudit.segments.some(s=>s.modes.bike.status==='blocked'&&/車阻/.test(s.finding)));
assert(harborAudit.segments.some(s=>/海豚/.test(s.name)&&s.modes.bike.status==='dismount'));
for(const r of Object.values(audit.routes))for(const s of r.segments)if(s.modes.bike.status==='dismount')assert.equal(mobilityPolicy(s,'bike').effectiveMode,'push');
const heart=catalog.routes.find(r=>r.variantId==='heart-5');
assert.deepEqual(heart.geometry[0].coordinates.at(-1),heart.stopOverrides.vision.coordinates);
assert.equal(heart.sourceDistance.label,'5 公里');assert(heart.calculatedDistanceKm>4.8&&heart.calculatedDistanceKm<4.9);
for(const g of heart.geometry)for(let i=0;i<g.coordinates.length-1;i++){
 const a=g.coordinates[i],b=g.coordinates[i+1];
 assert(!(a[0]===22.652773&&b[0]===22.652715),'removed stair edge must stay out');
 assert(!(a[0]===22.652715&&b[0]===22.652773),'removed stair edge reverse must stay out');
}

// Regression: a deduplicated turning point still belongs to return index 0.
const allBlocked=Object.fromEntries(Object.keys(mobilityModes).map(m=>[m,{status:'blocked',reason:'test',action:'test'}]));
audit.routes.fixture={segments:[{id:'first-return-edge',geometryId:'return',from:0,to:1,modes:allBlocked}]};
const fixture={variantId:'fixture',geometry:[{segmentId:'out',coordinates:[[0,0],[0,1]]},{segmentId:'return',coordinates:[[0,1],[0,2]]}]};
let ranges=previewRanges(fixture,[{geometryId:'out',index:0},{geometryId:'return',index:0},{geometryId:'return',index:1}],[0,10,20],'wheelchair',new Map([['out:0',0],['out:1',10],['return:0',10],['return:1',20]]));
assert.deepEqual(ranges.map(r=>[r.start,r.end]),[[10,20]]);
assert(constrainPreviewTravel(9,21,ranges).distance<10);
assert(constrainPreviewTravel(21,9,ranges).distance>20);
assert(nextPreviewSection(20,ranges)>20);
// Regression: clearance samples at 11/12m cannot shorten an edge ending at 20m.
ranges=previewRanges(fixture,[{geometryId:'out',index:0},{geometryId:'return',index:0},{geometryId:'return',index:0},{geometryId:'return',index:1}],[0,10,11,20],'bike',new Map([['return:0',10],['return:1',20]]));
assert.equal(ranges[0].end,20);
assert(constrainPreviewTravel(9,12,ranges).blocked);
assert(constrainPreviewTravel(21,12,ranges).blocked);
assert.equal(constrainPreviewTravel(5,5,ranges).distance,5);
const adjacent=[{start:3,end:10,stop:true,section:{id:'a'}},{start:10,end:20,stop:true,section:{id:'b'}}];
assert(safePreviewPosition(15,adjacent).distance<3);
assert(nextPreviewSection(10,adjacent)>20);
delete audit.routes.fixture;
console.log(`Mobility audit PASS: 3 routes × 5 modes; ${sections} sections; ${edges} edges covered; reverse/large-step/turnaround guards; source mismatch fail-closed.`);
