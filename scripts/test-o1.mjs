import assert from 'node:assert/strict';
import '../assets/three.min.js';
import {o1Stops as stops,o1Path,o1Approach} from '../js/o1-path.js?v=dock2';
import {o1Approaches,o1Transfer,o1Portals,o1LevelTransfer} from '../js/o1-outside.js?v=o1belt1';
import {o1Local,o1World,o1TreadCount,o1Belts,o1Faces,o1Yaw} from '../js/o1-layout.js?v=dock2';
import {hamasenVisit,o1Footing} from '../js/o1-visit.js?v=dock2';
import {stationEntrance} from '../js/station-entrance.js?v=orange31';
import {restingContactY} from '../js/route-actor.js?v=r9-3';
import {stationLockers} from '../data/station-lockers.js';

const ids=['platform','run1','run2','c14','hall1','hall2','locker1','locker2','locker3','wc'];
const streetExit={run1:1,run2:2,c14:2};
for(const a of ids)for(const b of ids){
  const route=o1Path(stops[a],b);
  const {length,sample,path}=route;
  assert.equal(sample(0),stops[a]);
  assert.equal(sample(length),stops[b]);
  assert.equal(path.filter(n=>/^gate/.test(n.id)).length,Number((a==='platform')!==(b==='platform')));
  if(a==='platform'&&b!==a)assert.ok(route.rides.some(r=>r.kind==='belt'));
  else if(b==='platform'&&a!==b)assert.ok(path.some(n=>n.id.startsWith('stairTop'))&&!route.rides.length);
  else assert.ok(Math.abs(length-o1Path(stops[b],a).length)<1e-7);
  for(let i=1;i<route.cuts.length;i++)assert.ok(route.cuts[i]>route.cuts[i-1]);
  assert.equal(new Set(path).size,path.length);
  for(let d=.12;d<length;d+=.12){
    const p=sample(d),last=sample(d-.12);
    assert(Math.hypot(...p.xyz.map((v,i)=>v-last.xyz[i]))<.121);
  }
  // Rerouting from a stair or corridor starts at the current foot, not
  // either landing. Verify a second replan on the resulting partial edge.
  if(length){
    const p=sample(length*.37),r=o1Path(p,'locker2');
    assert.equal(r.sample(0),p);
    const q=r.sample(Math.min(.02,r.length));
    assert.equal(o1Path(q,'locker3').sample(0),q);
  }
  // Every crossing uses the correct one-way machine. Walking between
  // exit 2 and C14 stays on the street, and B2 has its own up-only belt.
  const via=o1Path(stops[a],b,false,true),entry=streetExit[a],exit=streetExit[b];
  const expected=entry===exit?[]:[entry&&'down'+entry,exit&&'up'+exit].filter(Boolean);
  assert.deepEqual(via.rides.map(r=>r.name).filter(Boolean),expected,a+' to '+b);
  assert.equal(via.path.some(n=>/^stairs[12]$/.test(n.id)),false);
  assert.equal(via.path.filter(n=>/^gate/.test(n.id)).length,Number((a==='platform')!==(b==='platform')));
  const level=o1Path(stops[a],b,true,true);
  assert.deepEqual(level?.path,o1Path(stops[a],b,true)?.path);
  assert(!level?.rides.some(r=>r.kind==='belt'));
}
const idsBetween=(a,b)=>o1Path(stops[a],b).path.map(n=>n.id).filter(id=>!id.startsWith('link'));
assert.deepEqual(idsBetween('platform','c14'),['platform','platform2','escalator2','top2','landing2','paidEast','paid2','approach2','gate2','hall2','turn2','foyer2','stairs2','street2','exit2','door2','c14']);
assert.deepEqual(idsBetween('hall1','hall2'),['hall1','hallTurn','turn2','hall2']);
assert.deepEqual(idsBetween('run2','c14'),['run2','c14']);
assert.deepEqual(o1Approaches[2].at(-1),o1Transfer[0]);
assert.deepEqual(stationLockers.hamasen.map(([,g])=>Object.values(g).reduce((a,b)=>a+b)),[6,34,28]);
const world=p=>new THREE.Vector3(...p);
assert.deepEqual(o1Belts.map(b=>b.name).sort(),['down1','down2','up1','up2']);
for(const {id,side,name,offset} of o1Belts){
  assert.equal(name,side+id);
  assert.equal(Math.sign(offset),id===1?1:-1);
  for(const [end,anchor] of [['Foot','stairs'],['Head','street']]){
    const p=world(stops[name+end].xyz),q=world(stops[anchor+id].xyz);
    assert(Math.abs(p.distanceTo(q)-Math.abs(offset))<1e-7);
    assert.equal(p.y,q.y);
  }
}
for(const n of [1,2]){
  const portal=o1Portals[n-1];
  for(const [name,point] of [['exit',portal.threshold],['street',portal.crest],['stairs',portal.base]]){
    assert(world(stops[name+n].xyz).distanceTo(world(point))<1e-8);
    assert(world(o1World(o1Local(point))).distanceTo(world(point))<1e-8);
  }
  assert(Math.abs(world(stops['door'+n].xyz).distanceTo(world(portal.threshold))-.4)<1e-8);
  const flight=o1Path(stops['street'+n],'stairs'+n);
  for(let j=0;j<o1TreadCount;j++){
    const sample=flight.sample((j+.24)*flight.length/o1TreadCount);
    const foot=o1Footing(sample,0,false);
    assert(Math.abs(sample.xyz[1]+foot(-1).height-(.64-6*(j+.5)/o1TreadCount))<1e-7);
    assert.equal(foot(-1).height,foot(1).height);
  }
  const p=world(stops['run'+n].xyz).add(new THREE.Vector3(.35,0,.1));
  const approach=o1Approach('run'+n,p,[p.clone().addScalar(.1)]);
  const lead=o1Path(approach,'hall'+n);
  assert.deepEqual(lead.sample(0).xyz,p.toArray());
  assert.deepEqual(o1Path(lead.sample(.04),'wc').path[1].xyz,lead.path[1].xyz);
}
for(const a of ['run1','wc','platform','locker1','locker2','locker3','hall1','hall2']){
  const r=o1Path(stops.run1,a,true);
  assert.equal(r.rides.filter(t=>t.kind==='west').length,Number(a!=='run1'));
  assert.equal(r.rides.filter(t=>t.kind==='paid').length,Number(a==='platform'));
  assert.equal(r.path.some(p=>/^stairs|^stairTop|^escalator/.test(p.id)),false);
  assert.ok(Math.abs(r.length-o1Path(stops[a],'run1',true).length)<1e-7);
  assert.equal(o1Path(stops.run2,a,true),null);
}
const transfer=o1Path(stops.run2,'c14',true);
assert(transfer.path.some(p=>p.xyz===o1LevelTransfer[1]));

// Use the production Three.js transforms, raycaster, route sampling, camera
// and flight geometry. Only the canvas drawing calls and UI are stubbed.
const noop=()=>{},ctx=new Proxy({},{get:(t,k)=>t[k]??noop});
let tools;
function element(){
  const children=new Map();
  return {dataset:{},options:[],append(o){this.options.push(...(o.options??[o]));},after(o){tools=o;},add(o){this.options.push(o);},
    setAttribute:noop,replaceChildren(...rows){this.options=rows;},remove:noop,getContext:()=>ctx,
    querySelector(s){if(!children.has(s))children.set(s,element());return children.get(s);}};
}
globalThis.document={createElement:element};
globalThis.Option=class{constructor(label,value){Object.assign(this,{label,value});}};
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,1,.12,2380);
const status=element(),avatar={root:new THREE.Group(),pose:noop};
const mini={canvas:element(),clearRect:noop,save:noop,restore:noop,beginPath:noop,moveTo:noop,
  lineTo:noop,stroke:noop,translate:noop,rotate(v){this.yaw=-v;},closePath:noop,fillText:noop,fill:noop};
const visitor=hamasenVisit({stage:element(),scene,mini,status,access:element(),updateStreet:noop,
  arrows:{draw:noop,hide:noop},focus:noop,finish:noop,obstruction:()=>Infinity});
const renderer={render(world){assert.equal(world,scene);}};
const choose=tools.querySelector('select');
const stairs=tools.querySelector('.o1-stairs');
const act=tools.querySelector('.o1-act'),details=tools.querySelector('details');
const select=value=>{choose.value=value;choose.onchange();};
function tick(input=1,third=false,mode='walk',dt=.05){
  visitor.render({input,third,mode,dt,avatar,camera,renderer,turn:0,pitch:.07});
  const foot=avatar.root.position.clone();foot.y+=restingContactY(mode);
  const heading=avatar.root.rotation.y-Math.PI;
  assert(foot.distanceTo(world(status.dataset.metroPose.split(',').map(Number)))<.001);
  if(!status.dataset.ridePhase)assert(Math.abs(heading-mini.yaw)<1e-8);
  assert.ok(camera.position.toArray().every(Number.isFinite));
  return {foot,heading,eye:camera.position.clone(),d:Number(status.dataset.metroMeters)};
}
function walkTo(goal,mode='walk'){
  select(goal);
  for(let k=0;k<5000;k++){
    tick(1,false,mode);
    if(status.dataset.stationAt===goal)return;
    if(status.dataset.metroAction)act.onclick();
  }
  assert.fail('did not reach '+goal+' at '+JSON.stringify(status.dataset));
}
function until(test,input=1){
  for(let k=0;k<1500;k++){
    const frame=tick(input);
    if(test(status.dataset))return frame;
  }
  assert.fail('stalled '+JSON.stringify(status.dataset));
}
// Select a service on the road, then take over from automatic walking.
const go=tools.querySelector('.o1-go');
visitor.offer('run2',false);
const nOptions=choose.options.length;
assert(!tools.hidden&&visitor.enter.dataset.start==='run2'&&nOptions>15);
visitor.offer('run2',false);assert.equal(choose.options.length,nOptions);
const roadStart=world(stops.run2.xyz).add(new THREE.Vector3(.32,0,.2));
visitor.enter.onclick=()=>visitor.begin(visitor.enter.dataset.start,{p:roadStart,heading:1.4,goal:visitor.enter.dataset.goal});
select('wc');
const street=tick(0);
assert(street.foot.distanceTo(roadStart)<1e-7&&Math.abs(street.heading-1.4)<1e-7);
assert.equal(status.dataset.metroGoal,'wc');
go.onclick();const guided=tick(0);assert(guided.d>0);
const manual=tick(-1);assert(manual.d<guided.d);
assert.equal(go.textContent,'自動前進');
go.onclick();tick(0);go.onclick();const idle=tick(0);
assert.equal(tick(0).d,idle.d);
go.onclick();visitor.turnBy(.1);assert.equal(tick(0).d,idle.d);
visitor.stop();assert(tools.hidden&&!status.dataset.metroGate);
visitor.offer('run1',false);assert.equal(visitor.enter.dataset.start,'run1');
visitor.offer(null,true);assert(tools.hidden);
for(const n of [1,2]){
  const hall='hall'+n;
  visitor.begin('run'+n);tick(0);
  assert.equal(status.dataset.metroGoal,hall);
  visitor.begin(hall,{goal:'paid'});
  const route=o1Path(stops[hall],'paid'),[gate]=route.gates;
  assert.equal(gate.n,n);
  go.onclick();
  const stopped=until(s=>s.metroAction==='gate',0);
  assert.equal(status.dataset.metroPaid,'false');
  assert.match(act.textContent,/進站/);assert(!act.hidden&&go.hidden);
  assert(Math.abs(stopped.d-gate.start)<.01);
  assert.deepEqual(tick(0,false,'walk',.44).foot,stopped.foot);
  act.onclick();act.onclick();
  assert.deepEqual(tick(0,false,'walk',.28).foot,stopped.foot);
  until(s=>s.metroPaid==='true'&&!s.metroGate,0);
  // Reversing requires confirmation at the opposite reader.
  const reverse=until(s=>s.metroAction==='gate',-1);
  assert.match(act.textContent,/出站/);
  assert(Math.abs(reverse.d-gate.end)<.01);
  assert(tick(1).d>reverse.d);assert(act.hidden);
  until(s=>s.metroAction==='gate',-1);
  act.onclick();
  until(s=>s.metroPaid==='false'&&!s.metroGate,-1);
  assert.equal(status.dataset.metroAction,'');
  for(const id of ['counter'+n,'ticket'+n,'locker'+n,...(n===2?['locker3']:[])]){
    const before=tick(0);select(id);
    assert(tick(0).foot.distanceTo(before.foot)<1e-6);assert(details.hidden);
    until(s=>s.stationAt===id);
    for(let i=0;i<27;i++)tick(0);
    assert(Math.cos(tick(0).heading-o1Yaw-o1Faces[id])>.999);
    assert.equal(!details.hidden,id.startsWith('locker'));
    if(!details.hidden){
      const lines=details.querySelector('div').options;
      assert(lines.length&&lines.every(row=>/公分.*小時.*元/.test(row.textContent)));
      details.open=true;tick(0);assert(details.open);
    }
  }
  visitor.stop();assert(details.hidden&&!details.open);
}
// A lift chosen as a destination can be called by walking visitors too.
visitor.begin('liftLobby',{goal:'liftLobby'});tick(0);
assert.equal(status.dataset.metroAction,'call');act.onclick();
const atFloor=until(s=>s.metroAction==='floor',0);
assert.match(act.textContent,/地面/);assert.deepEqual(tick(0).foot,atFloor.foot);
act.onclick();
until(s=>s.ridePhase==='west',0);
select('run1');
const landing=until(s=>!s.ridePhase,0);
assert.equal(status.dataset.metroGoal,'run1');
assert(landing.foot.distanceTo(world(stops.liftStreet.xyz))<1e-7);
assert(tick(0).foot.distanceTo(landing.foot)<1e-7);
visitor.stop();
visitor.begin('paid',{goal:'liftLower'});
assert(until(s=>s.metroAction==='call').d<.11);
assert.equal(stairs.hidden,true);
visitor.stop();
for(const n of [1,2]){
  const start='run'+n,goal='hall'+n;
  const r=o1Path(stops[start],goal);
  const cut=name=>r.cuts[r.path.indexOf(stops[name+n])];
  visitor.expose(world(stops[start].xyz));
  const building=scene.children.find(m=>m.userData.metroShell);
  assert(building?.visible);
  const canopy=stationEntrance(scene,o1Portals[n-1].exit,true,{glass:new THREE.MeshBasicMaterial()});
  scene.updateMatrixWorld(true);
  // No old back wall between street and B1, even after loading the
  // production entrance and both upper stair flights simultaneously.
  const a=world(stops['street'+n].xyz),b=world(stops['stairs'+n].xyz);
  const line=new THREE.Raycaster(a.clone().add(new THREE.Vector3(0,1.45,0)),b.clone().sub(a).normalize(),.01,a.distanceTo(b)+.5);
  assert.equal(line.intersectObjects([building,canopy],true).length,0,'obstructed stair '+n);
  for(const third of [false,true]){
    visitor.begin(start,{goal});
    stairs.onclick();
    assert.equal(stairs.textContent,'搭電扶梯');
    let prev=tick(0,third);
    for(let i=0;prev.d<cut('street')+5;i++){
      assert(i<1000,'stalled on stair approach '+n);
      const now=tick(1,third);
      if(now.d>cut('door')-.6){
        assert(now.foot.distanceTo(prev.foot)<.099);
        assert(now.eye.distanceTo(prev.eye)<.28,'camera discontinuity '+n+' at '+now.d);
        assert(Math.abs(now.heading-prev.heading)<.02);
      }
      prev=now;
    }
    visitor.turnBy(Math.PI/2);
    const side=tick(0,third);
    assert(Math.abs(side.heading-prev.heading-Math.PI/2)<1e-7);
    visitor.turnBy(Math.PI/2);
    const reverse=tick(0,third);
    assert(Math.abs(reverse.heading-prev.heading-Math.PI)<1e-7);
    assert.equal(tick(0,third).heading,reverse.heading);
    assert(tick(1,third).d<prev.d);
    for(let k=0;k<100;k++){
      const now=tick(1,third);
      if(now.d<cut('door')-.65)break;
      assert(now.eye.distanceTo(prev.eye)<.28||k===0);
      prev=now;
    }
    assert.equal(status.dataset.outside,'O1');
    assert.equal(scene.children.find(m=>m.userData.metroShell),building);
    visitor.stop();
  }
  visitor.begin(start);
  walkTo(goal);walkTo(start);walkTo(goal);walkTo('run'+(3-n));walkTo('hall'+(3-n));
  visitor.stop();
}
// Sweep the same visible meshes that were used by both camera tests,
// including gate readers, the curved approach and the public divider.
const checked=new Set();
for(const [start,end] of [['run1','c14'],['platform','run2'],['platform','run1'],['run1','platform'],
    ['run2','platform'],['locker1','wc'],['locker2','locker3']])for(const belts of [false,true]){
  const {path}=o1Path(stops[start],end,false,belts);
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],key=[a.id,b.id].sort().join('/');
    if(checked.has(key))continue;
    checked.add(key);
    const p=world(a.xyz),q=world(b.xyz),direction=q.clone().sub(p).normalize();
    for(const height of [.55,1.62]){
      const ray=new THREE.Raycaster(p.clone().setY(p.y+height),direction,.005,p.distanceTo(q)-.005);
      assert.equal(ray.intersectObjects(scene.children,true).length,0,'blocked at '+key+' height '+height);
    }
  }
}
assert(checked.size>80);
// Ride each street bank without holding a movement key. Test the actual
// animated treads under the avatar, including while looking around.
const treads=scene.getObjectByName('O1 出入口電扶梯踏階');
assert(treads?.isInstancedMesh);
function board(name,third,input=1){
  for(let i=0;i<3000;i++){
    const frame=tick(input,third);
    if(!status.dataset.ridePhase)continue;
    assert.equal(status.dataset.ridePhase,'belt');
    assert.equal(status.dataset.beltName,name);
    assert.equal(stairs.disabled,true);
    return frame;
  }
  assert.fail('never boarded '+name);
}
for(const {id,side,name} of o1Belts){
  const up=side==='up',third=id===2;
  const [start,goal]=up?['hall'+id,'run'+id]:['run'+id,'hall'+id];
  const path=o1Path(stops[start],goal,false,true),[ride]=path.rides;
  const a=world(stops[name+(up?'Foot':'Head')].xyz);
  const b=world(stops[name+(up?'Head':'Foot')].xyz);
  const yaw=Math.atan2(b.x-a.x,b.z-a.z);
  visitor.begin(start,{goal});
  assert.equal(stairs.hidden,false);
  assert.equal(stairs.textContent,'改走樓梯');
  const automatic=id===2,go=tools.querySelector('.o1-go');
  if(automatic)go.onclick();
  let prev=board(name,third,automatic?0:1);
  if(automatic){
    assert.equal(go.textContent,'停止前進');
    go.onclick();
    assert.equal(go.textContent,'自動前進');
  }
  assert(prev.foot.distanceTo(a)<.06);
  // A paused frame may rotate the view, but never moves the rider.
  assert(tick(0,third,'walk',0).foot.distanceTo(prev.foot)<1e-8);
  for(let k=0;status.dataset.ridePhase;k++){
    assert(k<300,'stalled on '+name);
    assert.equal(status.dataset.beltName,name);
    assert.equal(status.dataset.metroGoal,goal);
    if(k===50)visitor.turnBy(Math.PI/2);
    if(k===90)visitor.turnBy(-Math.PI/2);
    if(k===220)visitor.turnBy(Math.PI/2);
    // A new target cannot interrupt an occupied belt. The fixed-stair
    // toggle and reverse input cannot displace the rider either.
    if(up&&k===120)select(start);
    if(k===140)stairs.onclick();
    const now=tick(k===141?-1:0,third);
    const step=now.foot.distanceTo(prev.foot);
    assert(step>0&&step<=.056001,name+' discontinuity '+step);
    assert((now.foot.y-prev.foot.y)*(up?1:-1)>=0);
    if(k>=20&&k<=210){
      assert(Math.cos(now.heading-yaw)>.99999,name+' rider heading');
      const look=yaw+(k>=50&&k<90?Math.PI/2:0);
      assert(Math.cos(mini.yaw-look)>.99999);
      const view=camera.getWorldDirection(new THREE.Vector3());
      assert(Math.cos(Math.atan2(view.x,view.z)-look)>.99999);
      if(k%17===0){
        const ray=new THREE.Raycaster(now.foot.clone().add(new THREE.Vector3(0,.15,0)),
          new THREE.Vector3(0,-1,0),0,.3);
        const hit=ray.intersectObject(treads)[0];
        assert(hit&&Math.abs(hit.distance-.15)<.0001,name+' tread contact at '+k);
      }
    }
    prev=now;
  }
  assert.equal(status.dataset.beltName,'');
  assert(prev.foot.distanceTo(world(path.sample(ride.end).xyz))<1e-7);
  assert.equal(prev.foot.y,b.y);
  assert(prev.foot.distanceTo(b)>.8,'stopped within comb '+name);
  assert.equal(status.dataset.metroGoal,up?start:goal);
  assert.equal(stairs.disabled,false);
  const stopped=tick(0,third);
  assert(stopped.foot.distanceTo(prev.foot)<1e-8);
  // On the short upper apron the tangent already anticipates the turn.
  assert(Math.cos(stopped.heading-yaw-Math.PI/2)>.995,'lost look angle on '+name);
  assert.equal(stopped.heading,prev.heading);
  // Downbound: turn around on the landing and walk forward. Upbound:
  // continue to the queued destination. Both must use the other machine.
  if(!up)visitor.turnBy(Math.PI/2);
  board((up?'down':'up')+id,third);
  assert.equal(status.dataset.metroGoal,start);
  visitor.stop();
  assert.equal(visitor.active,false);
  assert.equal(status.dataset.beltName,undefined);
  assert.equal(status.dataset.ridePhase,undefined);
}
// Retain the chosen stairs during this visit, including a change of goal.
visitor.begin('run2');
stairs.onclick();
for(const goal of ['wc','run2']){
  select(goal);
  let onStairs=false;
  for(let i=0;i<1500;i++){
    tick();
    assert.equal(status.dataset.ridePhase,'');
    if(['street2-stairs2','stairs2-street2'].includes(status.dataset.metroStep))onStairs=true;
    if(status.dataset.stationAt===goal)break;
  }
  assert(onStairs&&status.dataset.stationAt===goal);
}
visitor.stop();
const p=world(stops.run1.xyz).add(new THREE.Vector3(1.1,.08,-.62));
const originalEye=camera.position.clone(),originalHeading=Math.PI-.01;
visitor.begin('run1',{p,heading:originalHeading,gait:17});
const entry=tick(0,true);
assert.equal(entry.heading,originalHeading);
assert(entry.foot.distanceTo(p)<1e-7&&entry.eye.distanceTo(originalEye)<1e-7);
visitor.turnBy(.02);
assert(Math.abs(tick(0,true).heading-originalHeading-.02)<1e-6);
visitor.stop();
visitor.begin('run1');
for(const goal of ['c14','run1','locker1','locker2','locker3','wc','platform'])walkTo(goal);
select('c14');
for(let k=0;k<120&&!status.dataset.ridePhase;k++)tick();
assert.equal(status.dataset.ridePhase,'belt');
assert.equal(status.dataset.beltName,'');
visitor.turnBy(Math.PI);
const belt=tick(0);
assert(tick(-1).d>belt.d);
while(status.dataset.ridePhase)tick(0);
visitor.stop();
visitor.begin('run1',{mode:'wheelchair',goal:'platform'});
assert.equal(stairs.hidden,true);
for(let k=0;k<620&&!status.dataset.ridePhase;k++){
  tick(1,false,'wheelchair');
  if(status.dataset.metroAction)act.onclick();
}
assert.equal(status.dataset.ridePhase,'west');
const car=tick(0,false,'wheelchair');
visitor.turnBy(Math.PI/2);
const next=tick(-1,false,'wheelchair');
assert.equal(car.foot.x,next.foot.x);assert.equal(car.foot.z,next.foot.z);
assert(next.foot.y<car.foot.y);
while(status.dataset.ridePhase)tick(0,false,'wheelchair');
walkTo('platform','wheelchair');walkTo('run1','wheelchair');
visitor.stop();
visitor.begin('run2',{mode:'cane',goal:'hall2'});
assert.equal(stairs.hidden,true);
assert.equal(choose.value,'c14');
assert.equal(choose.options.find(o=>o.value==='hall2').disabled,true);
walkTo('c14','cane');walkTo('run2','cane');
visitor.dispose();
console.log('O1 passed 100 pairs each by stairs and escalators, four hands-free street belts, tread contact, both cameras, reversal, queued targets, lift calls and floors, two-way fare checks, dock, counters, tickets, platform, unpaid corridor, C14 and locker fees.');
