import fs from 'node:fs';
import {routeMetres} from '../js/route-distance.js';
import {harborMainline} from './harbor-mainline.mjs';

// Rebuild only the outdoor walking geometry. Printed cards and their image
// coordinates are curated independently of changes to the simulated walk.
const dataFile=new URL('../data/recommendations.json',import.meta.url);
const data=JSON.parse(fs.readFileSync(dataFile,'utf8'));
const findings=JSON.parse(fs.readFileSync(new URL('../data/mobility-findings.json',import.meta.url),'utf8'));
const route=data.routes.find(r=>r.variantId==='harbor-108');
const original=findings.routes.find(r=>r.routeId===route.variantId);
const leg=route.geometry[0];
const segment=data.segments.find(s=>s.segmentId===leg.segmentId);
const before=JSON.stringify([leg,segment,route.calculatedDistanceKm,route.geometryVersion,route.routeAudit.turn]);
leg.coordinates=harborMainline(original.geometry[0].coordinates);
leg.anchors=route.stopIds.map(id=>data.pois.find(p=>p.poiId===id).coordinates);
Object.assign(segment,leg);
route.geometryVersion='harbor-inland-xinguang-20261209';
route.routeAudit.turn='前鎮之星月台外折回時代大道。從展覽館陸側往新光路，經總館至泓荒之力折返，再向西接往高流。';
route.calculatedDistanceKm=Number((routeMetres(route.geometry)/1000).toFixed(2));
if(before!==JSON.stringify([leg,segment,route.calculatedDistanceKm,route.geometryVersion,route.routeAudit.turn])){
  if(process.argv.includes('--check'))throw Error('港灣實際步行路徑需要更新');
  fs.writeFileSync(dataFile,JSON.stringify(data,null,2)+'\n');
}
console.log('港灣步行路徑 '+route.calculatedDistanceKm+' 公里，'+leg.coordinates.length+' 點');
