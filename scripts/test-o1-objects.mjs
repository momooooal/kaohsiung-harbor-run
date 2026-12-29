// O1 equipment audit. Uses the production transforms and the actual geometry,
// including individual instances. All thresholds below are model test margins.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import '../assets/three.min.js';
import {createO1Interior} from '../js/o1-interior.js';
import {o1Nodes as N,o1Edges,o1Faces,o1World,o1Local,o1Yaw} from '../js/o1-layout.js';
import {o1Stops,o1Path} from '../js/o1-path.js';

const ctx=new Proxy({},{get:(t,k)=>t[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new THREE.Scene(),model=createO1Interior(scene);
scene.updateMatrixWorld(true);
const station=model.group.matrixWorld.clone().invert();
const pos=([x,y,z],h=0)=>new THREE.Vector3(...o1World([x,y+h,z]));
const matrix=new THREE.Matrix4(),V=THREE.Vector3;
let count=0;
function snapshot(changeOnly=false){
  scene.updateMatrixWorld(true);
  const out=[];
  model.group.traverse(mesh=>{
    if(!mesh.isMesh||changeOnly&&!mesh.userData.o1Owner?.endsWith('Wing'))return;
    const {geometry}=mesh;
    if(!geometry.boundingBox)geometry.computeBoundingBox();
    const bb=geometry.boundingBox;
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      const id=mesh.userData.o1Owners?.[i]??mesh.userData.o1Owner??'';
      const world=mesh.matrixWorld.clone();
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(i,matrix);world.multiply(matrix);
        if(!changeOnly)count++;
      }
      const m=world.premultiply(station),box=bb.clone().applyMatrix4(m);
      if(box.max.y< -5.92||box.min.y>8)continue;
      // Project onto the wide horizontal axis and its perpendicular.
      // For pitched rods this deliberately bounds the whole swept rod.
      const axes=[0,1,2].map(j=>new V().setFromMatrixColumn(m,j));
      let u=axes.reduce((a,b)=>Math.hypot(a.x,a.z)>Math.hypot(b.x,b.z)?a:b).clone();
      u.y=0;u.normalize();
      const v=new V(-u.z,0,u.x),half=bb.getSize(new V()).multiplyScalar(.5).toArray();
      const radius=t=>axes.reduce((s,a,j)=>s+Math.abs(a.dot(t))*half[j],0);
      const c=box.getCenter(new V());
      out.push({id,u,v,c,radius,w:radius(u),d:radius(v),box,
        where:id+'@'+c.toArray().map(x=>x.toFixed(2)).join(',')});
    }
  });
  return out;
}
function overlap(a,b){
  if(!a.box.intersectsBox(b.box))return false;
  if(Math.min(a.box.max.y,b.box.max.y)-Math.max(a.box.min.y,b.box.min.y)<.002)return false;
  const diff=a.c.clone().sub(b.c);
  return [a.u,a.v,b.u,b.v].every(t=>Math.abs(diff.dot(t))<a.radius(t)+b.radius(t)-.002);
}
const problems=new Set();
const lower=(p,y,h=1.95)=>p.box.min.y<y+h&&p.box.max.y>y+.08;
const parts=snapshot(),fixed=parts.filter(p=>!p.id.endsWith('Wing'));
const equipment=fixed.filter(p=>p.id&&p.box.max.y>.08&&p.box.min.y<3.5);
for(const id of ['gate1','gate2','counter1','counter2','ticket1','ticket2','locker1','locker2','locker3',
    'wc','shop1','shop2','wall','divider','bins','vending1','vending2','westLift','paidLift','aed','serviceDoors','display',
    'atm','poster','staffDoors']){
  assert.ok(equipment.some(p=>p.id===id),'missing '+id);
}
for(const [i,p] of equipment.entries())for(let j=0;j<i;j++){
  const q=equipment[j];
  if(p.id!==q.id&&overlap(p,q))problems.add('overlap '+p.where+' '+q.where);
}
// Sweep a body continuously along a segment, expanded in all horizontal
// directions. This also tests diagonals where an axis-aligned box fails.
function clear(a,b,r,objects,which){
  const [ax,y,az]=a,[bx,,bz]=b;
  for(const p of objects){
    if(!lower(p,y)||Math.min(ax,bx)>p.box.max.x+r||Math.max(ax,bx)<p.box.min.x-r||
      Math.min(az,bz)>p.box.max.z+r||Math.max(az,bz)<p.box.min.z-r)continue;
    const dx=ax-p.c.x,dz=az-p.c.z;
    // A turning chair sweeps a disc, including at the corners of posts.
    if(ax===bx&&az===bz){
      const off=t=>Math.max(0,Math.abs(dx*t.x+dz*t.z)-p.radius(t));
      if(Math.hypot(off(p.u),off(p.v))<r)problems.add(which+' '+p.where);
      continue;
    }
    let near=0,far=1;
    for(const t of [p.u,p.v]){
      const val=t.x*dx+t.z*dz,s=t.x*(bx-ax)+t.z*(bz-az),limit=p.radius(t)+r;
      if(Math.abs(s)<1e-8){if(Math.abs(val)>limit)far=-1;continue;}
      const l=(-limit-val)/s,h=(limit-val)/s;
      near=Math.max(near,Math.min(l,h));far=Math.min(far,Math.max(l,h));
    }
    if(near<=far)problems.add(which+' '+p.where);
  }
}
for(const [a,b] of o1Edges){
  const y=N[a][1];
  if(y!==N[b][1]||y>0)continue;
  if([a,b].some(k=>['liftBase','liftPaid','liftPlatform'].includes(k)))continue;
  // A step is the surface walked onto at the exact end of these edges.
  const landing=[a,b].some(k=>/^(stairs|stairBottom|escalator)[12]$/.test(k));
  clear(N[a],N[b],.42,landing?fixed.filter(p=>p.id!=='tread'):fixed,a+' → '+b);
}
const stops=['locker1','locker2','locker3','counter1','counter2','ticket1','ticket2','wc'];
// Keep a stationary visitor's body AND the through lane clear. Assess
// other branches too, so using a locker cannot block the adjacent counter.
for(const key of stops)for(const [a,b] of o1Edges){
  if(a===key||b===key||N[a][1]||N[b][1])continue;
  const ab=new V(...N[b]).sub(new V(...N[a])),ac=new V(...N[key]).sub(new V(...N[a]));
  const t=Math.max(0,Math.min(1,ab.dot(ac)/ab.lengthSq()));
  const distance=ac.distanceTo(ab.multiplyScalar(t));
  assert.ok(distance>=1.12,'waiting at '+key+' blocks '+a+' → '+b+' '+distance);
}
for(const key of [...stops,'liftLobby','paid','liftLower']){
  const a=N[key];
  clear(a,a,.75,parts,'turn '+key);
  const yaw=o1Faces[key]+o1Yaw;
  const f=new V(Math.sin(yaw),0,Math.cos(yaw));
  if(stops.includes(key)&&key!=='wc'){
    for(const h of [1.18,1.58]){
      const ray=new THREE.Raycaster(pos(a,h),f,.01,2.1);
      const hit=ray.intersectObject(model.group,true)[0];
      const id=hit?.object.userData.o1Owners?.[hit.instanceId]??hit?.object.userData.o1Owner;
      assert.equal(id,key,'facing '+key+' at '+h);
      assert.ok(hit.distance>=.9,'too close to '+key);
    }
  }
  for(const h of [1.02,1.22]){
    const ray=new THREE.Raycaster(pos(a,h),f.clone().multiplyScalar(-2.45).setY(.8).normalize(),.01,2.78);
    const obstruction=ray.intersectObjects(model.cameraObstacles,false)[0];
    const boom=Math.min(2.57,(obstruction?.distance??Infinity)-.2);
    assert.ok(boom>.75,'occluded camera '+key);
    ray.far=boom;
    if(ray.intersectObject(model.group,true).length)problems.add('camera '+key+' '+h);
  }
}
for(const n of [1,2]){
  const id='gate'+n,[x,y,z]=N[id];
  // Count the rendered scanner bodies and test both approaches of every
  // lane up to the closed fins, including the non-guided lanes.
  const posts=equipment.filter(p=>p.id===id&&Math.abs(p.c.y-.5)<.001&&Math.abs(p.w-.88)<.001)
    .map(p=>p.c.z).sort((a,b)=>a-b);
  assert.equal(posts.length,n===1?5:6);
  const gaps=posts.slice(1).map((p,i)=>p-posts[i]);
  assert.equal(gaps.filter(w=>w>1.4).length,1);
  if(n===1)assert(gaps.at(-1)>1.4,'exit 1 wide gate must adjoin counter');
  for(const [i,w] of gaps.entries()){
    const mid=posts[i]+w/2;
    if(w>1.4)assert(Math.abs(mid-z)<.001);
    for(const s of [-1,1])clear([x+s*1.84,y,mid],[x+s*.5,y,mid],.36,parts,id+' side lane '+i);
  }
  const ray=new THREE.Raycaster(pos([x-1,y+.91,z+.05]),new V(Math.cos(o1Yaw),0,-Math.sin(o1Yaw)),0,2);
  assert.equal(ray.intersectObject(model.group,true)[0]?.object.userData.o1Owner,id+'Wing');
  for(const sign of [-1,1]){
    const a=[x+sign*1.55,y,z];
    clear(a,a,.75,parts,'card '+id);
  }
  // Check both hinge arcs at 20 ms intervals, including partial close.
  for(const open of [true,false])for(let i=1;i<=18;i++){
    const aperture=model.updateGates(.02,open?id:null);
    if(open)assert.ok(Math.abs(aperture-i/18)<1e-6);
    const leaves=snapshot(true).filter(p=>p.id===id+'Wing');
    assert.equal(leaves.length,2);
    assert(!overlap(...leaves),'leaves collide '+id);
    for(const p of leaves)for(const q of fixed)if(overlap(p,q))problems.add(p.where+' swings into '+q.where);
    if(i===18&&open){
      assert(!ray.intersectObject(model.group,true).length);
      clear([x-2,y,z],[x+2,y,z],.52,[...leaves,...fixed],id+' open');
    }
  }
  assert(ray.intersectObject(model.group,true).length);
  for(const from of ['platform','hall'+n]){
    const entering=from!=='platform',to=entering?'platform':'hall'+n;
    const r=o1Path(o1Stops[from],to);
    assert.equal(r.gates.length,1);
    const [g]=r.gates;
    assert.equal(g.id,id);assert.equal(g.entering,entering);
    assert.equal(r.sample(g.start).paid,!entering);assert.equal(r.sample(g.end).paid,entering);
    assert.equal(r.sample(g.center).id,id);
    assert.equal(g.start,g.center-1.55);assert.equal(g.end,g.center+1.55);
    const reroute=o1Path(r.sample(g.start),from);
    assert.equal(reroute.gates.length,0);
  }
}
clear([63.47,0,-2.14],[63.47,0,-2.14],.75,parts,'ATM approach');
for(const [k,car] of Object.entries(model.cars)){
  const endpoints=k==='west'?[['liftLobby','liftBase'],['liftApron','liftStreet']]:[['paid','liftPaid'],['liftLower','liftPlatform']];
  for(const [from,to] of endpoints){
    const a=N[from]??o1Local(o1Stops[from].xyz),b=N[to];
    car(b[1],0);scene.updateMatrixWorld(true);
    const forward=pos(b).sub(pos(a)).normalize(),origin=pos(a,1.1).addScaledVector(new V(-forward.z,0,forward.x),.12);
    const ray=new THREE.Raycaster(origin,forward,.01,pos(a).distanceTo(pos(b)));
    assert(ray.intersectObject(model.group,true).length>0);
    car(b[1],1);const room=snapshot();
    assert.equal(ray.intersectObject(model.group,true).length,0);
    for(const p of room.filter(p=>p.id===k+'LiftDoor'))for(const q of room){
      if(p!==q&&overlap(p,q))problems.add(p.where+' door into '+q.where);
    }
    clear(a,b,.46,room,k+' open');
    clear(b,b,.75,room,k+' car');
  }
}
for(const from of [...stops,'run1','run2','c14'])for(const to of stops){
  const r=o1Path(o1Stops[from],to);
  assert.equal(r.gates.length,0,from+' to '+to);
  if(stops.includes(from)||from==='run1'){
    const accessible=o1Path(o1Stops[from],to,true);
    assert(accessible&&!accessible.gates.length&&!accessible.rides.some(r=>r.kind==='belt'));
  }
}
// O1_AUDIT_OUT is optional. No diagnostic overlays ship in the public UI.
function overview(){
  const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="1440" viewBox="0 0 1680 1440">',
    '<rect width="100%" height="100%" fill="#f5f7fa"/>',
    '<g font-family="Microsoft JhengHei, sans-serif" fill="#17344e">'];
  const label=(x,y,s,size=18)=>svg.push(`<text x="${x}" y="${y}" font-size="${size}" font-weight="bold">${s}</text>`);
  const labels={counter1:'服務台',counter2:'服務台',ticket1:'售票',ticket2:'售票',locker1:'寄 1',locker2:'寄 2',locker3:'寄 3',wc:'WC'};
  const fmt=n=>Number(n.toFixed(3));
  function plan(name,title,x,y,width,height,l,t,scale,level=0,detail=true){
    label(x,y-13,title,21);
    svg.push(`<clipPath id="${name}"><rect x="${x}" y="${y}" width="${width}" height="${height}"/></clipPath>`,
      `<g clip-path="url(#${name})"><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="white"/>`,
      `<g transform="translate(${x-l*scale},${y-t*scale}) scale(${scale})">`);
    const r=l+width/scale,b=t+height/scale;
    const inside=([u,h,v])=>u>=l&&u<=r&&v>=t&&v<=b&&h===level;
    for(const p of parts){
      if(!lower(p,level)||p.box.max.x<l||p.box.min.x>r||p.box.max.z<t||p.box.min.z>b)continue;
      const colour=p.id==='wall'?'#627088':p.id.endsWith('Wing')?'#a71d41':/^gate/.test(p.id)?'#385974':
        !p.id||p.id==='tread'?'#c2cedb':p.id==='divider'?'#364758':'#d78b42';
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
        const point=p.c.clone().addScaledVector(p.u,p.w*i).addScaledVector(p.v,p.d*j);
        return fmt(point.x)+','+fmt(point.z);
      });
      svg.push(`<polygon points="${corners.join(' ')}" fill="${colour}"/>`);
    }
    const paths=[];
    for(const [a,b] of o1Edges){
      const [u,h,v]=N[a],[j,m,k]=N[b];
      if(h!==level||m!==level)continue;
      const colour=o1Stops[a].paid||o1Stops[b].paid?'#3943bf':'#08776a';
      const line=`x1="${fmt(u)}" y1="${fmt(v)}" x2="${fmt(j)}" y2="${fmt(k)}" stroke="${colour}"`;
      svg.push(`<line ${line} opacity=".16" stroke-width=".84" stroke-linecap="round"/>`);
      paths.push(`<line ${line} stroke-width=".105"/>`);
    }
    svg.push(...paths);
    if(!level)for(const key of [...stops,'liftLobby','paid']){
      const [u,,v]=N[key],yaw=o1Faces[key];
      svg.push(`<circle cx="${u}" cy="${v}" r=".75" fill="#e7f6fa" stroke="#007875" stroke-width=".07"/>`,
        `<line x1="${u}" y1="${v}" x2="${u+.66*Math.sin(yaw)}" y2="${v+.66*Math.cos(yaw)}" stroke="#ab2051" stroke-width=".14"/>`);
    }
    if(!level)for(const key of ['gate1','gate2'])for(const side of [-1,1]){
      const [u,,v]=N[key];
      svg.push(`<circle cx="${u+1.55*side}" cy="${v}" r=".22" fill="#bc1742"/>`);
    }
    svg.push('</g>');
    if(detail&&!level)for(const [key,text] of Object.entries(labels)){
      if(!inside(N[key]))continue;
      const [u,,v]=N[key];
      label(x+(u-l)*scale-18,y+(v-t)*scale-25,text,15);
    }
    svg.push('</g>');
  }
  label(40,46,'O1  哈瑪星站   /   模型驗收用配置圖',29);
  label(40,83,'橘色設備　深藍閘機　綠色未付費動線　藍色付費動線　紅點刷卡停位　圓圈為 1.5 公尺迴轉範圍，紅線朝向設備');
  plan('e','B1　2 號口、轉乘與廁所支路',40,148,770,854,-61,-6.4,25);
  plan('w','B1　1 號口與驗票區',850,148,790,550,44,-10.5,29);
  const [u,,v]=N.liftBase;
  plan('lift','B1　1 號口電梯',850,756,790,246,u-14,v-3.2,39);
  plan('hall','B1　穿堂與付費區',40,1057,1600,159,-61,-5.9,11.7,0,false);
  plan('tracks','B2　月台及無階動線',40,1267,1600,140,-61,-6,11.7,-6,false);
  label(40,1430,'依模型實際零件與路徑產生，擺位和尺度屬估計。僅作開發與驗收使用。',15);
  return [...svg,'</g></svg>'].join('\n');
}
if(process.env.O1_AUDIT_OUT)writeFileSync(process.env.O1_AUDIT_OUT,overview());
model.dispose();
assert.equal(scene.children.length,0);
console.log('O1 checked '+count+' mesh instances across snapshots, '+equipment.length+' B1 equipment parts, '+problems.size+' conflicts.');
assert.equal(problems.size,0,[...problems].slice(0,28).join('\n'));
