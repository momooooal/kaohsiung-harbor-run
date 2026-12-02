// Reproduce from the same local OSM extracts as route-streets.js. Only paired
// one-way carriageways with matching names and opposing directions qualify.
import fs from 'node:fs';
import streets from '../data/route-streets.js';
import {previewCourse} from '../js/preview-course.js';

const catalog=JSON.parse(fs.readFileSync(new URL('../data/recommendations.json',import.meta.url)));
const target=new Set(['harbor-108','central-52','heart-5']);
const metres=([lat,lon])=>[+((lon-120.29)*102820).toFixed(1),+((22.61-lat)*110750).toFixed(1)];
const streetKey=line=>line[0].join()+':'+line.at(-1).join()+':'+line.length;
const roads=new Map(streets.roads.filter(([k,w])=>k==='road'&&w===6).map(row=>[streetKey(row[4]),row[4]]));
const distance=(p,a,b)=>{
  const x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1)));
  return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*z);
};
const routes=catalog.routes.filter(r=>target.has(r.variantId)).map(r=>previewCourse(r).coordinates.map(metres));
const included=new Map();
for(const path of process.argv.slice(2)){
  const xml=fs.readFileSync(path,'utf8');
  const nodes=new Map(Array.from(xml.matchAll(/<node id="(\d+)"[^>]* lat="([^"]+)" lon="([^"]+)"/g),m=>[m[1],metres([+m[2],+m[3]])]));
  for(const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)){
    if(included.has(m[1]))continue;
    const tags=Object.fromEntries(Array.from(m[2].matchAll(/<tag k="([^"]+)" v="([^"]+)"/g),t=>[t[1],t[2]]));
    if(!['primary','secondary'].includes(tags.highway)||tags.oneway!=='yes'||!tags.name||tags.width||tags.bridge||tags.tunnel||+tags.layer)continue;
    const points=Array.from(m[2].matchAll(/<nd ref="(\d+)"/g),n=>nodes.get(n[1]));
    if(points.length<2||points.some(p=>!p))continue;
    const key=streetKey(points),line=roads.get(key);
    if(!line||!line.some(p=>routes.some(r=>r.some((v,i)=>i&&distance(p,r[i-1],v)<65))))continue;
    included.set(m[1],{id:m[1],name:tags.name,line,key});
  }
}
const result={};
for(const road of included.values()){
  const {line,name,id,key}=road,peers=[...included.values()].filter(r=>r!==road&&r.name===name);
  const widths=line.map((p,i)=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    let best=Infinity;
    for(const peer of peers)for(let j=1;j<peer.line.length;j++){
      const [u,v]=[peer.line[j-1],peer.line[j]],x=v[0]-u[0],z=v[1]-u[1],l=Math.hypot(x,z);
      if(!l||!length||(dx*x+dz*z)/(length*l)>-.94)continue;
      // Compare transverse separation, not distance to a nearby junction tip.
      const t=((p[0]-u[0])*x+(p[1]-u[1])*z)/(l*l);
      if(t<-.75/l||t>1+.75/l)continue;
      const gap=distance(p,u,v);
      if(gap>=7.8&&gap<=22)best=Math.min(best,gap);
    }
    return Number.isFinite(best)?+Math.min(17,best-1.3).toFixed(1):null;
  });
  if(widths.some(Boolean))result[key]={id,name,widths};
}
if(Object.keys(result).length===0)throw Error('Supply OSM extracts containing the adopted carriageways');
fs.writeFileSync(new URL('../data/divided-streets.js',import.meta.url),'// © OpenStreetMap contributors (ODbL). Paired carriageway spacing in scene metres.\nexport default '+JSON.stringify(result,null,0)+';\n');
console.log(Object.keys(result).length,'carriageways;',new Set(Object.values(result).map(v=>v.name)).size,'named roads');
