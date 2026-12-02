import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {panhuaBridges} from '../js/panhua-bridges.js';

// The open south-bank course passes underneath the Longgu approach, while
// its north stairs and bridge stay elevated. Catch a bridge support, tread
// or rail accidentally placed through the adopted ground route.
const scope=vm.createContext({});
vm.runInContext(fs.readFileSync(new URL('../assets/three.min.js',import.meta.url),'utf8'),scope);
const {Vector3}=scope.THREE;
const ledger=JSON.parse(fs.readFileSync(new URL('../docs/corridor-ledger.json',import.meta.url)));
const cells=ledger.routes.find(r=>r.id==='heart-5').cells;
const near=p=>Math.hypot(p[0]-671.2,p[1]+4669)<23;
const parts=[];
const point=(p,h)=>new Vector3(p[0],h,p[1]);
function keep(a,b,r,lo,hi){
  if(near(a)||near(b))parts.push({a,b,r,lo,hi});
}
panhuaBridges({key:()=>1,nearby:new Set([1]),points:[],tree:()=>{},slab:()=>{},P:point,
  panel:(a,b,y,h,width)=>keep(a,b,width/2,y-h/2,y+h/2),
  beam:(a,b,r)=>keep([a.x,a.z],[b.x,b.z],r,Math.min(a.y,b.y)-r,Math.max(a.y,b.y)+r)
});
let samples=0,clearance=Infinity;
for(const c of cells.filter(c=>c.parent==='S57'||c.parent==='S73')){
  const [a,b]=c.actorXZ,n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.22);
  for(let j=0;j<=n;j++){
    const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;
    if(Math.hypot(x-671.2,z+4667)>6)continue;
    samples++;
    for(const o of parts){
      const dx=o.b[0]-o.a[0],dz=o.b[1]-o.a[1];
      const t=Math.max(0,Math.min(1,((x-o.a[0])*dx+(z-o.a[1])*dz)/(dx*dx+dz*dz||1)));
      if(Math.hypot(x-o.a[0]-t*dx,z-o.a[1]-t*dz)>.45+o.r)continue;
      if(o.hi>.18)clearance=Math.min(clearance,o.lo);
    }
  }
}
assert(samples>80&&parts.length>50,'The test must intersect the bridge approach on both journeys.');
assert(Number.isFinite(clearance)&&clearance>2.05,'The simulated bank path is obstructed at '+clearance+' scene metres.');
console.log(samples+' shore samples; lowest simulated overhead structure '+clearance.toFixed(2)+' scene m.');
