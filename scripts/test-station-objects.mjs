// Audit generated geometry, independently of route widths and collider flags.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import '../assets/three.min.js';
import {buildRoom} from '../js/metro-room.js';
import {stations,makePlan} from '../js/metro-plan.js';
import {directions,navigator} from '../js/metro-motion.js';
const noop=()=>{},gradient=()=>({addColorStop:noop});
const ctx=new Proxy({measureText:()=>({width:10}),getImageData:()=>({data:[]}),
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(t,k)=>t[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const {Vector3,Matrix4}=THREE;
const delta=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// A footprint uses transformed local axes. Project sloped fittings onto
// the horizontal plane. Small trim still counts at wheelchair height.
function objects(room){
  const parts=[],local=new Matrix4(),world=new Matrix4();
  room.updateMatrixWorld(true);
  room.traverseVisible(o=>{
    if(!o.isMesh)return;
    const g=o.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    const dims=g.boundingBox.getSize(new Vector3()),center=g.boundingBox.getCenter(new Vector3());
    if(g.type==='BufferGeometry'&&Math.max(dims.x,dims.z)>8)return;
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      if(o.isInstancedMesh){o.getMatrixAt(i,local);world.multiplyMatrices(o.matrixWorld,local);}
      else world.copy(o.matrixWorld);
      const p=center.clone().applyMatrix4(world);
      const axes=[dims.x,dims.y,dims.z].map((length,j)=>new Vector3().setFromMatrixColumn(world,j).multiplyScalar(length*.5));
      const [a,,c]=axes,angle=Math.hypot(a.x,a.z)>.00001?Math.atan2(-a.z,a.x):Math.atan2(c.x,c.z);
      const u=Math.sin(angle),v=Math.cos(angle);
      const extent=f=>axes.reduce((s,a)=>s+Math.abs(f(a)),0);
      const w=extent(a=>v*a.x-u*a.z),d=extent(a=>u*a.x+v*a.z),h=extent(a=>a.y);
      if(w+d<.0001||h<.0001)continue;
      const tag=[p.x,p.z,w*2,h*2,d*2].map(v=>v.toFixed(2)).join(',');
      parts.push({x:p.x,z:p.z,y:p.y,u,v,w,d,h,tag,mesh:o,index:i});
    }
  });
  return parts;
}
const lateral=(a,p)=>(p.x-a.x)*a.v-(p.z-a.z)*a.u;
const along=(a,p)=>(p.x-a.x)*a.u+(p.z-a.z)*a.v;
function frame(a,b){
  const l=delta(a,b);
  return {...a,u:(b.x-a.x)/l,v:(b.z-a.z)/l};
}
function volume(p,y,height=1.92){return p.y+p.h>y+.28&&p.y-p.h<y+height;}
function clearance(o,p){
  return Math.hypot(Math.max(0,Math.abs(lateral(o,p))-o.w),Math.max(0,Math.abs(along(o,p))-o.d));
}
function fit(o,w,h,d){return Math.abs(2*o.w-w)+Math.abs(2*o.h-h)+Math.abs(2*o.d-d)<.001;}
// Independent equipment envelopes. Only compare complete fixtures, so
// mating pieces within a reader, window or ticket machine do not count.
function gap(a,b){
  function axis(x,y){
    const cos=Math.abs(x.u*y.u+x.v*y.v),sin=Math.abs(x.u*y.v-x.v*y.u);
    return Math.max(Math.abs(lateral(x,y))-x.w-y.w*cos-y.d*sin,
      Math.abs(along(x,y))-x.d-y.d*cos-y.w*sin);
  }
  return Math.max(axis(a,b),axis(b,a));
}
const profiles={
  common:[[.32,.98,1.49],[2.83,.083,1.84],[.83,2.06,.58]],
  R7:[[.33,.95,1.82],[2.62,.1,4.18],[1.22,2.06,.87]],
  R9:[[.44,1.04,1.96],[5.85,.12,3.51],[1.71,2.46,.37]]
};
const plans=process.argv.indexOf('--plans');
const before=process.argv.includes('--baseline');
// Developer-only drawings. Project the generated world matrices into the
// station's track frame so the two versions use identical viewing angles.
function draw(plan,parts){
  const {code,nodes,edges}=plan;
  const axes=frame(nodes.Sfoot,nodes.Nfoot);
  const xy=p=>[lateral(axes,p),-along(axes,p)];
  const folder=resolve(process.argv[plans+1]);
  mkdirSync(folder,{recursive:true});
  for(const [floor,y] of [['B1',nodes.wc.y],['B2',nodes.platform.y]]){
    const ways=edges.filter(e=>['gate','hall','board'].includes(e.kind)&&e.a.y===y);
    const pts=ways.flatMap(e=>[e.a,e.b]).map(xy);
    const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);
    const l=Math.min(...xs)-15,t=Math.min(...zs)-13;
    const w=Math.max(...xs)-l+15,h=Math.max(...zs)-t+14;
    const scale=Math.max(8,1150/Math.max(w,h));
    const R=n=>+n.toFixed(2);
    const shapes=new Map(),marks=[];
    function mark(p,name,col='#152c3c'){
      const [x,z]=xy(p);
      marks.push('<circle cx="'+R(x)+'" cy="'+R(z)+'" r=".42" fill="'+col+'"/>'+
        '<text x="'+R(x+.8)+'" y="'+R(z-.8)+'" fill="'+col+'">'+name+'</text>');
    }
    const title=code+' '+plan.name+'  '+floor+'　'+(before?'修改前':'修改後');
    let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+R(w*scale)+'" height="'+R((h+9)*scale)+'" viewBox="'+
      [l,t-9,w,h+9].join(' ')+'"><rect x="'+l+'" y="'+(t-9)+'" width="'+w+'" height="'+(h+9)+'" fill="#f8f9f7"/>'+
      '<g font-family="Microsoft JhengHei, sans-serif"><text x="'+(l+2)+'" y="'+(t-4.2)+'" font-size="2.4" font-weight="bold">'+title+'</text>'+
      '<text x="'+(l+2)+'" y="'+(t-.8)+'" font-size="1.32">深綠 閘機　橘 服務台　紫 售票　藍 動線　紅 干涉　單位 m（模型示意）</text>';
    const way=(e,c,d)=>'<path d="M'+xy(e.a).map(R).join(' ')+'L'+xy(e.b).map(R).join(' ')+'" stroke="'+c+'" stroke-width="'+d+'"/>';
    for(const e of ways)svg+=way(e,'#e0e9eb',e.width);
    const [reader,desk,ticket]=profiles[code]||profiles.common;
    const floorParts=parts.filter(o=>volume(o,y));
    const readers=floorParts.filter(o=>fit(o,...reader));
    for(const o of floorParts){
      const [cx,cz]=xy(o);
      if(cx<l||cx>l+w||cz<t||cz>t+h||o.w*o.d<.0025)continue;
      const isDesk=fit(o,...desk)||fit(o,5.82,.09,2.04)||fit(o,1.69,.98,.896);
      const isTicket=fit(o,...ticket)||fit(o,.671,2.32,5.84);
      let color=isDesk?'#c26b23':isTicket?'#794ba6':fit(o,...reader)?'#126b60':'#8f989c';
      if((isDesk||isTicket)&&readers.some(r=>gap(o,r)<0))color='#df3344';
      if(!shapes.has(color))shapes.set(color,[]);
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,k])=>xy({
        x:o.x+s*o.w*o.v+k*o.d*o.u,z:o.z-s*o.w*o.u+k*o.d*o.v
      }).map(R).join(' '));
      shapes.get(color).push('M'+corners.join('L')+'Z');
    }
    for(const c of ['#8f989c','#126b60','#c26b23','#794ba6','#df3344']){
      if(shapes.has(c))svg+='<path fill="'+c+'" d="'+shapes.get(c).join('')+'"/>';
    }
    for(const e of ways){
      svg+=way(e,e.kind==='gate'?'#00214e':'#087ec2',.19);
      if(e.kind!=='hall')continue;
      const near=floorParts.filter(o=>delta(e.a,o)<o.d+o.w+e.length+1);
      for(let i=0;i<e.length;i+=.16){
        const p={x:e.a.x+(e.b.x-e.a.x)*i/e.length,z:e.a.z+(e.b.z-e.a.z)*i/e.length};
        if(!near.some(o=>clearance(o,p)<.41&&o.y+o.h>y+.4))continue;
        const [x,z]=xy(p);
        svg+='<circle cx="'+R(x)+'" cy="'+R(z)+'" r=".45" fill="#df3344"/>';
      }
    }
    for(const n of Object.values(nodes))if(n.y===y){
      if(n.type==='desk')mark(n,'服務台','#924509');
      else if(n.type==='locker')mark(n,'櫃 '+n.id.slice(-1),'#077062');
      else if(n.type==='toilet')mark(n,'WC');
      else if(n.type==='lift')mark(n,'梯 '+n.lift);
      else if(/^base\d/.test(n.id))mark(n,n.id.slice(-1)+' 號口');
      else if(n.type==='platform')mark(n,'月台');
    }
    svg+='<g font-weight="bold" font-size="1.24" stroke="white" stroke-width=".33" paint-order="stroke">'+marks.join('')+'</g></g></svg>';
    writeFileSync(resolve(folder,code+'-'+floor+(before?'-before':'-after')+'.svg'),svg);
  }
}
function fixtures(code,parts,b1){
  const [reader,desk,ticket]=profiles[code]||profiles.common;
  const floor=parts.filter(o=>volume(o,b1));
  const machines=floor.filter(o=>fit(o,...reader));
  const counters=floor.filter(o=>fit(o,...desk)||fit(o,5.82,.09,2.04));
  const banks=floor.filter(o=>fit(o,...ticket)||fit(o,.671,2.32,5.84));
  assert.equal(counters.length,2,code+' counters');
  assert.equal(banks.length,({R6:2,R7:4,R8:8,R9:6,R13:8})[code],code+' ticket banks');
  assert(machines.length>=12,code+' readers');
  const units=[...machines,...counters,...banks];
  for(const [i,a] of units.entries())for(const b of units.slice(i+1)){
    assert(gap(a,b)>0,code+' furniture overlap '+a.tag+' / '+b.tag);
  }
  return {machines,counters,banks};
}
function checkTargets(plan,parts){
  const {code,nodes,edges}=plan;
  const publicHall={edges:edges.filter(e=>e.kind!=='gate')};
  for(const n of Object.values(nodes).filter(n=>['desk','locker','toilet','lift'].includes(n.type)&&n.y<0)){
    assert(parts.every(o=>!volume(o,n.y)||clearance(o,n)>=.75),code+' turning circle '+n.id);
    if(n.type==='lift')continue;
    assert(Number.isFinite(n.facing));
    const u=Math.sin(n.facing),v=Math.cos(n.facing);
    const point=d=>({x:n.x+u*d,z:n.z+v*d});
    if(n.type!=='toilet'){
      const front=point(1.09);
      assert(parts.some(o=>volume(o,n.y)&&clearance(o,front)<.45),code+' facing '+n.id);
    }
    // Sweep the third-person boom and check the corridor behind a visitor.
    for(let d=0;d<=2.25;d+=.08){
      const p=point(-d),y=n.y+1.54+d*.31;
      assert(!parts.some(o=>o.y+o.h>y-.12&&o.y-o.h<y+.12&&clearance(o,p)<.12),
        code+' camera '+n.id);
    }
    for(const mode of ['walk','wheelchair','cane']){
      const routes=directions(publicHall,n,mode);
      assert(routes.has(nodes.wc),code+' unpaid '+mode+' '+n.id);
      for(const l of Object.values(plan.lifts))if(l.key!=='P')assert(routes.has(l.d));
    }
  }
}
function inspect(plan,model){
  const {code,edges,nodes}=plan,b1=nodes.wc.y;
  const gates=edges.filter(e=>e.kind==='gate');
  const parts=objects(model.room);
  if(plans>=0)draw(plan,parts);
  if(before)return;
  const {machines,counters,banks}=fixtures(code,parts,b1);
  checkTargets(plan,parts);
  const midpoint=({a,b})=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2});
  const closed=(parts,e)=>parts.some(o=>volume(o,b1)&&clearance(o,midpoint(e))<.05);
  assert(gates.every(e=>closed(parts,e)),code+' closed gates');
  const nav=navigator(plan,'wc','walk');
  const landings=new Set(edges.filter(e=>['gate','stair'].includes(e.kind)).flatMap(e=>[e.a,e.b]));
  const clear=edges.filter(e=>e.kind==='hall'||e.kind==='gate');
  for(const e of clear){
    const {a,b}=e;
    if(e.kind==='gate')model.update(nav.cars,e);
    const open=e.kind==='gate'?objects(model.room):parts;
    if(e.kind==='gate'){
      assert(!closed(open,e),code+' open '+a.id);
      assert(gates.every(g=>e===g||closed(open,g)),code+' neighbouring gate');
    }
    // At the entrance to a fixed flight the first risers are floor.
    const near=open.filter(o=>volume(o,a.y)&&delta(o,a)<=o.w+o.d+e.length+2&&
      !(b.id==='base1'&&o.y+o.h<a.y+.4&&o.h<.12));
    const f=frame(a,b),steps=Math.ceil(e.length/.15);
    const candidates=near.filter(o=>Math.abs(lateral(f,o))<o.w+o.d+2);
    for(let j=0;j<=steps;j++){
      const t=j/steps;
      const p={x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)};
      const width=e.kind==='gate'?0:Math.max(0,Math.min(e.width/2-.72,e.clearHalf??1.38,
        (t*e.length-(landings.has(a)?2.55:0))*.36,((1-t)*e.length-(landings.has(b)?2.55:0))*.36));
      for(const side of width?[0,-width,width]:[0]){
        const position={x:p.x+side*f.v,z:p.z-side*f.u};
        const hit=candidates.find(o=>o.mesh.visible&&clearance(o,position)<.41);
        assert(!hit,code+' '+[a.id,b.id,j,side,hit?.tag].join('/'));
      }
    }
  }
  model.update(nav.cars,null);
  const shut=objects(model.room);
  assert(gates.every(e=>closed(shut,e)),code+' reclosed gates');
  console.log(code,parts.length,'parts,',machines.length,'readers,',counters.length,
    'desks,',banks.length,'ticket units or banks,',gates.length,'active gates,',clear.length,'aisles checked');
}
for(const code of Object.keys(stations)){
  const plan=makePlan(code),model=buildRoom(plan,THREE);
  try{inspect(plan,model);}finally{model.dispose();}
}
