import fs from 'node:fs';
const fromRoot=s=>new URL(s,import.meta.url);
const ledger=JSON.parse(fs.readFileSync(fromRoot('../docs/corridor-ledger.json')));
const project=([lat,lon])=>[+((lon-120.29)*102820).toFixed(1),+((22.61-lat)*110750).toFixed(1)];
const path=ledger.routes.flatMap(route=>route.cells.map(cell=>cell.geo.map(project)));
const vias=new Map(),relationMembers=new Set();
const readTags=body=>Object.fromEntries([...body.matchAll(/<tag k="([^"]+)" v="([^"]+)"/g)].map(t=>t.slice(1)));
const toSegment=(p,a,b)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(p[0]-a[0]-dx*u,p[1]-a[1]-dy*u);
};
for(const file of process.argv.slice(2)){
  const xml=fs.readFileSync(file,'utf8'),nodes=new Map([...xml.matchAll(/<node id="(\d+)"[^>]* lat="([^"]+)" lon="([^"]+)"/g)].map(m=>[m[1],project([+m[2],+m[3]])]));
  for(const relation of xml.matchAll(/<relation\b[^>]*>([\s\S]*?)<\/relation>/g)){
    if(readTags(relation[1]).type!=='multipolygon')continue;
    for(const ref of relation[1].matchAll(/<member type="way" ref="(\d+)" role="(?:outer|inner)"/g))relationMembers.add(ref[1]);
  }
  for(const way of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)){
    if(vias.has(way[1]))continue;
    const tags=readTags(way[2]),use=tags['area:highway']||(tags.area==='yes'&&tags.highway);
    if(!['pedestrian','footway','traffic_island'].includes(use)||tags.bridge||tags.tunnel||tags.layer&&tags.layer!=='0'||tags.level&&tags.level!=='0'||tags.indoor||tags.covered==='yes'||tags.building||tags.location==='underground')continue;
    const ids=[...way[2].matchAll(/<nd ref="(\d+)"/g)].map(m=>m[1]);
    if(ids.length<4||ids[0]!==ids.at(-1))continue;
    const ring=ids.slice(0,-1).map(id=>nodes.get(id));
    if(ring.some(v=>!v)||!ring.some(p=>path.some(([a,b])=>toSegment(p,a,b)<65)))continue;
    vias.set(way[1],{id:way[1],use,surface:tags.surface||'',ring});
  }
}
const selected=[...vias.values()].filter(row=>!relationMembers.has(row.id)).sort((a,b)=>a.id.localeCompare(b.id));
if(!selected.length)throw Error('Supply OSM XML extracts around the adopted routes');
fs.writeFileSync(fromRoot('../data/pedestrian-areas.js'),'// © OpenStreetMap contributors, ODbL. Ground-level areas in local east/south metres.\nexport default '+JSON.stringify(selected)+';\n');
console.log(selected.map(({id,use,surface,ring})=>[id,use,surface,ring.length,ring[0]]));
