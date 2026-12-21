// Local backdrop only. The downloaded run is the sole source of track geometry.
import fs from 'node:fs';
import river from '../data/preview-river.js';
import context from '../data/preview-context.js';
import streets from '../data/route-streets.js';
const file = new URL('../assets/gpx/heart-map.json', import.meta.url);
const bounds = {south:22.644,north:22.664,west:120.282,east:120.310};
const features=[];
const point=([x,z])=>[+(120.29+x/102820).toFixed(7),+(22.61-z/110750).toFixed(7)];
const near=([x,z])=>x>=-860&&x<=2090&&z>=-6060&&z<=-3700;
function feature(kind,points,props={}){
  if(points.length<2||!points.some(near))return;
  const polygon=kind==='water'||kind==='park', coords=points.map(point);
  if(polygon&&coords[0].join()!==coords.at(-1).join())coords.push(coords[0]);
  features.push({type:'Feature',properties:{kind,...props},geometry:{type:polygon?'Polygon':'LineString',coordinates:polygon?[coords]:coords}});
}
for(const ring of context.green)feature('park',ring);
for(const ring of river.outer)feature('water',ring);
for(const [w,line] of context.roads)feature('road',line,{highway:w>=6?'secondary':'residential'});
for(const [type,w,,,line] of streets.roads){
  if(type==='path'||w>=10)feature('road',line,{highway:type==='path'?'footway':'primary'});
}
const data={bounds,basemap:{type:'FeatureCollection',features}};
const serialized=JSON.stringify(data)+'\n';
if(process.argv.includes('--check')){
  if(fs.readFileSync(file,'utf8').replaceAll('\r','')!==serialized)throw Error('Run node scripts/build-heart-basemap.mjs');
}else fs.writeFileSync(file,serialized);
console.log(features.length+' local map features');
