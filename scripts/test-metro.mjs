import assert from 'node:assert/strict';
import {stations,makePlan,lockerInfo,entrance,connection,routeJoin,hallAt} from '../js/metro-plan.js';
import {navigator,stepFree,directions,beforeDescent} from '../js/metro-motion.js';
import {approaches,outsideFooting} from '../js/metro-approach.js';

// A held look is an absolute heading, not a second offset on top of the
// guide. Turn through the seam twice and follow the same safe corridor.
{
  const plan=makePlan('R6'),nav=navigator(plan,'hall3','walk');
  nav.choose('rest');
  const start=nav.point(),angle=nav.heading;
  nav.turnBy(Math.PI*.5);nav.move(.025,0,0);
  assert(Math.abs(Math.cos(nav.heading-angle))<1e-6);
  assert.deepEqual(nav.point(),start);
  for(let i=0;i<55;i++)nav.move(.025,1,0);
  const p=nav.point(),gap=q=>Math.hypot(q.x-start.x,q.z-start.z);
  assert(gap(p)>4&&nav.goal.id==='rest');
  for(let i=0;i<2;i++){
    nav.turnBy(Math.PI);
    const h=nav.heading;
    for(let j=0;j<10;j++)nav.move(.025,0,0);
    assert.equal(h,nav.heading);
    const before=gap(nav.point());
    nav.move(.025,1,0);
    assert.equal(nav.goal.id,i?'rest':'hall3');
    assert.equal(gap(nav.point())>before,!!i);
    assert(Math.cos(h-nav.heading)>.99);
  }
  nav.toggle();nav.turnBy(-Math.PI);const h=nav.heading;
  nav.move(.035,1,0);
  assert.equal(h,nav.heading);
  assert(gap(nav.point())<gap(p));
}

// Exercise actual moving actors, not just adjacency. For every ordered pair
// walk in from the street, use the public gallery, stop outside B, re-enter B
// and exit B again. Separately trace each surface branch in both directions.
{
  const expected={R13:['both','up','none','both'],R8:['both','none','up','both','none','up','up'],
    R9:['both','both','up'],R7:['up','both','up','up'],R6:['both','up','up']};
  const lifts={R13:['1','4'],R8:['2','4'],R9:['1'],R7:['3'],R6:['1']};
  const pairs=new Set(),doors=new Set();
  function travel(a,id,{surface=false,wheel=false,stairs=false,downBelt=false}={}){
    const tag=[a.at.id,'→',id].join(' '),seen=new Set([a.at.id]),belts=new Set();
    assert(a.choose(id,{surface,stairs,downBelt}),tag);
    for(let k=0;k<16500&&!a.arrived;k++){
      const before=a.point();
      assert(!a.paid&&a.action?.kind!=='gate',tag+' fare barrier');
      if(a.action)a.activate();
      const ride=!!a.phase;
      a.move(.035,ride?0:1,0);
      const now=a.point(),step=a.step;
      assert(Math.hypot(now.x-before.x,now.y-before.y,now.z-before.z)<.17,tag+' discontinuity');
      if(step){
        if(step.kind==='lift'){seen.add(step.a.id);seen.add(step.b.id);}
        if(surface)assert.equal(step.kind,'street',tag);
        else assert(!step.branch,tag+' outside shortcut');
        if(wheel)assert(!step.steps&&step.kind!=='stair',tag);
        if(a.phase)belts.add(step.motor||1);
      }
      if(a.at)seen.add(a.at.id);
    }
    assert.equal(a.at?.id,id,tag);
    assert(!a.paid);
    return {seen,belts};
  }
  for(const code of Object.keys(stations)){
    const p=makePlan(code),ns=Object.keys(p.info);
    assert.deepEqual(Object.values(p.info).map(info=>info.escalator),expected[code]);
    assert.deepEqual(ns.filter(n=>p.lifts[n]),lifts[code]);
    assert.equal(routeJoin(p,'99'),undefined);
    for(const n of ns){
      const begin='street'+n,base=hallAt(p,n),join=connection(p,routeJoin(p,n));
      const approach=navigator(p,join,'walk');
      travel(approach,begin,{surface:true});
      const inward=travel(approach,base);
      assert(inward.seen.has('out'+n));
      assert.deepEqual([...inward.belts],['R7','R9'].includes(code)&&n==='2'?[-1]:[]);
      const back=travel(approach,begin);
      assert.equal(back.belts.has(1),p.info[n].escalator!=='none',code+'-'+n);
      travel(approach,join,{surface:true});
      doors.add(code+'-'+n);
      for(const m of ns){
        if(m===n)continue;
        const a=navigator(p,begin,'walk'),end='street'+m;
        const {seen}=travel(a,end);
        assert(seen.has('out'+n)&&seen.has(base),code+' '+n+' approach');
        assert(seen.has(hallAt(p,m))&&Array.from(seen).some(id=>id==='out'+m||id==='rideTop'),code+' '+m+' exit');
        const standing=a.point();a.move(.035,0,0);assert.deepEqual(a.point(),standing);
        travel(a,hallAt(p,m));travel(a,end);
        travel(a,connection(p,routeJoin(p,m)),{surface:true});
        pairs.add(code+'-'+n+'→'+m);
      }
      for(const mode of ['wheelchair','cane']){
        const attachment=routeJoin(p,n,true);
        if(!attachment)continue;
        const actual=p.lifts[n]?n:p.accessibleJoin[n];
        const start=connection(p,attachment,true),waiting=entrance(p,actual,true);
        const rider=navigator(p,start,mode);
        travel(rider,waiting,{surface:true,wheel:true});
        const {seen}=travel(rider,'wc',{wheel:true});
        assert(seen.has('cab'+actual+'d'),code+'-'+n+' must descend by lift '+actual);
        travel(rider,waiting,{wheel:true});
        travel(rider,start,{surface:true,wheel:true});
      }
    }
    console.log(code,ns.length,'street approaches,',ns.length*(ns.length-1),'unpaid ordered pairs + reentry');
  }
  assert.equal(doors.size,21);assert.equal(pairs.size,78);
  const r6=makePlan('R6'),w=navigator(r6,'street3','walk');
  const inward=travel(w,'wc');
  assert.deepEqual([...inward.seen],['street3','out3','base3','hall3','nw','pass','sw','corner','bend','rest','wc']);
  assert(!travel(w,'street3',{stairs:true}).belts.size);
  const first=navigator(r6,'street1','walk');
  assert(travel(first,'base1',{downBelt:true}).belts.has(-1));
  assert(travel(first,'street1').belts.has(1));
}

// Join the same route graph as an approaching pedestrian. Hold forward
// on the street and on stairs, release immediately on the ascending belt.
for(const choices of Object.values(approaches))for(const [code,{exit,hall,park}] of Object.entries(choices)){
  const p=makePlan(code),front=p.nodes[p.junctions?.[exit]||'street'+exit];
  const join=park?front:{...front,id:'road',x:front.x-15};
  if(!park){
    p.nodes.road=join;
    p.edges.push({a:front,b:join,width:3,kind:'street',length:15});
  }
  const start=outsideFooting(p,join.id,exit,directions);
  const door=p.nodes['apron'+exit]||p.nodes[code==='R9'?'street1':'out'+exit];
  assert(Math.abs(directions(p,door,'walk').get(p.nodes[start]).cost-10)<.02);
  const actor=navigator(p,start,'walk');
  assert(actor.choose(hall));
  const advanceUntil=(condition,input)=>{
    for(let i=0;i<2800&&!condition();i++){
      const last=actor.point();
      actor.move(1/40,input,0);
      const q=actor.point();
      assert(Math.hypot(q.x-last.x,q.z-last.z)<.3&&Math.abs(q.y-last.y)<.32,code+' threshold '+actor.step?.a.id);
      assert(!actor.paid);
    }
    assert(condition(),code+' '+actor.goal.id+' '+actor.phase);
  };
  const sill=()=>beforeDescent(actor.step,actor.point());
  advanceUntil(()=>sill()>=.3&&sill()<.55,1);
  const outside=actor.point();
  assert(outside.y>0);
  assert.equal(actor.move(.025,0,0),0);
  advanceUntil(()=>sill()<-.2,1);
  advanceUntil(()=>sill()>.28,-1);
  assert(Math.abs(actor.point().y-outside.y)<.01);
  advanceUntil(()=>actor.arrived,1);
  assert(actor.point().y< -6);
  actor.move(.02,0,0);
  assert(actor.choose('street'+exit));
  advanceUntil(()=>actor.phase==='board',1);
  const lower=actor.point().y;
  advanceUntil(()=>!actor.phase,0);
  assert(actor.point().y-lower>6&&actor.point().y>0);
  const landed=actor.point();
  for(let i=0;i<20;i++)actor.move(.025,0,0);
  assert.deepEqual(actor.point(),landed);
  advanceUntil(()=>actor.arrived,1);
  assert.equal(actor.at.id,'street'+exit);
}

for(const code of Object.keys(stations)){
  const plan=makePlan(code);
  let count=0;
  // At maximum per-frame travel a runner formerly stuck in front of
  // R13's north gate without ever receiving the ticket action.
  for(const gate of plan.edges.filter(e=>e.kind==='gate')){
    for(const fromPaid of [false,true]){
      const [start,end]=fromPaid?[gate.b,gate.a]:[gate.a,gate.b];
      const actor=navigator(plan,start.id,'run');
      assert.ok(actor.choose(end.id));
      const forward=()=>actor.move(.035,1,0);
      for(let i=0;i<250;i++)forward();
      assert.equal(actor.action?.kind,'gate');
      assert.equal(actor.paid,fromPaid);
      assert.equal(forward(),0);
      assert.ok(actor.move(.035,-1,0)>0);
      assert.equal(actor.paid,fromPaid);
      assert.ok(actor.choose(start.id));
      assert.equal(actor.paid,fromPaid);
      for(let i=0;i<250&&!actor.arrived;i++)forward();
      assert.equal(actor.at?.id,start.id);
      assert.ok(actor.choose(end.id));
      for(let i=0;i<250;i++)forward();
      assert.equal(actor.action?.kind,'gate');
      actor.activate();
      for(let i=0;i<250&&!actor.arrived;i++)forward();
      assert.equal(actor.at?.id,end.id);
      assert.equal(actor.paid,!fromPaid);
    }
  }
  for(const n of Object.values(plan.nodes))if(n.bank)assert.ok(lockerInfo(n).length>2);
  for(const mode of ['walk','run','bike','wheelchair','cane']){
    const free=stepFree(mode);
    const street=Object.keys(plan.info).filter(n=>!free||plan.lifts[n]).map(n=>entrance(plan,n,free));
    for(const start of street){
      const walk=navigator(plan,start,mode);
      const reach=id=>{
        assert.ok(walk.choose(id),code+' '+mode+' '+start+' → '+id);
        let gates=0,rides=0;
        for(let i=0;!walk.arrived&&i<17000;i++){
          if(walk.action){
            if(walk.action.kind==='gate')gates++;
            else if(walk.action.kind==='ride')rides++;
            else {assert.equal(walk.move(.025,1,0),0,'closed door');}
            walk.activate();
          }
          const p=walk.point();
          walk.move(.035,1,0);
          const q=walk.point();
          assert(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<.16,'discontinuity');
          if(free)assert.notEqual(walk.step?.kind,'stair');
        }
        assert.equal(walk.at?.id,id,[code,mode,start,id,walk.action?.label,walk.step?.a.id].join('/'));
        assert.equal(gates,id==='platform'||walk.goal.id==='platform'?1:0);
        if(free&&id==='platform')assert.equal(rides,2);
        count++;
      };
      for(const id of [...street,...plan.targets.filter(s=>['toilet','locker'].includes(plan.nodes[s].type))]){
        reach(id);reach(start);
      }
      reach('platform');
      assert.ok(walk.paid);
      assert.ok(walk.choose(start));
      for(let i=0;!walk.arrived&&i<17000;i++){walk.activate();walk.move(.035,1,0);}
      assert.equal(walk.at?.id,start);
      if(free)for(const n of Object.keys(plan.info))if(!plan.lifts[n]&&!plan.accessibleJoin?.[n])assert.equal(walk.choose('street'+n),false);
    }
  }
  console.log(code,count,'navigation checks');
}

// Verify against both route choices, with the production branch and its
// protected turn coordinates. Never guide back through a straight shortcut.
{
  const {stationReturn}=await import('../js/metro-plan.js');
  const {previewCourse}=await import('../js/preview-course.js');
  const {assemblePreviewLane}=await import('../js/preview-lane.js');
  const {recordedLane,readRun}=await import('../js/recorded-harbor.js');
  const {default:clearance}=await import('../data/preview-clearance.js');
  const fs=await import('node:fs'),vm=await import('node:vm'),ctx=vm.createContext({});
  vm.runInContext(fs.readFileSync('assets/three.min.js','utf8'),ctx);
  globalThis.THREE=ctx.THREE;
  const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
  const route=JSON.parse(fs.readFileSync('data/recommendations.json')).routes.find(r=>r.variantId==='harbor-108');
  const saved=assemblePreviewLane(previewCourse(route),route.variantId,project,clearance[route.variantId].edges);
  const {full,forkIndex,joinIndex}=recordedLane(saved,readRun(fs.readFileSync('assets/gpx/kaohsiung-harbor-run-20261212.gpx','utf8')),project);
  const plan=makePlan('R6');
  const connect=(n,free,extended)=>stationReturn(plan,n,free,full,forkIndex,joinIndex,extended);
  const traced=connect('1',true,false);
  assert.ok(traced.length>10);
  assert.deepEqual(traced,connect('3',true,false));
  assert.deepEqual(traced,connect('1',false,false));
  assert.deepEqual(connect('3',false,false),[]);
  assert.deepEqual(connect('1',false,true),[]);
  assert.deepEqual(traced,full.slice(forkIndex,forkIndex+traced.length).reverse().map(p=>[p.x,p.z]));
  console.log('R6: verified return via '+traced.length+' existing station-side controls');
}

// R9 Exit 1 has separate lanes in the filmed sunken plaza. The same
// concourse must also be reachable by lift without riding any escalator.
{
  const plan=makePlan('R9');
  const path=(start,end,mode='walk')=>{
    const a=navigator(plan,start,mode);
    assert(a.choose(end));return a.path().map(n=>n.id).filter(Boolean);
  };
  assert(path('street1','wc').includes('base1'));
  assert(!path('street1','wc').includes('rideFoot'));
  assert(path('wc','street1').includes('rideFoot'));
  assert(path('platform','street1').some(n=>n.endsWith('Public')));
  for(const mode of ['wheelchair','cane']){
    const ids=path(entrance(plan,'1',true),'wc',mode);
    assert(ids.includes('cab1u')&&ids.includes('cab1d')&&!ids.includes('base1'));
  }
  const rider=navigator(plan,'rideFoot','walk');
  rider.choose('rideTop');rider.move(.1,1,0);
  const before=rider.point().y;
  rider.choose('wc');rider.move(.1,-1,0);
  assert(rider.point().y>=before&&rider.path().some(n=>n.id==='rideTop'));
}

// The two R7 lanes meet only on the landings, never across the handrail.
{
  const {local,upX,stairX}=await import('../data/r7-concourse.js');
  const plan=makePlan('R7');
  for(const up of [true,false]){
    const a=navigator(plan,up?'base1':'out1','walk');
    a.choose(up?'out1':'base1');
    let seen=false;
    for(let i=0;i<1500&&!a.arrived;i++){
      a.move(.03,1,0);
      const [x,s]=local(a.point());
      if(s>8&&s<9){
        assert(Math.abs(x-(up?upX:stairX))<.01);
        seen=true;
      }
    }
    assert(seen&&a.arrived);
  }
}

// Follow every landing in the existing R6 entrance models. Exit 2 uses a
// separate pair of flights, and a platform connection must not inherit them.
{
  const plan=makePlan('R6');
  const {kaixuanFlights}=await import('../js/r6-treads.js');
  const matched=plan.edges.filter(e=>e.stairHeight);
  assert.deepEqual(matched.map(e=>e.exit).sort(),[1,3]);
  for(const e of matched){
    const knots=kaixuanFlights[e.exit];
    assert.equal(knots.filter(k=>k.steps).length,e.exit===3?6:5);
    assert.equal(e.stairHeight(0),e.a.y);
    assert.equal(e.stairHeight(1),e.b.y);
    for(const k of knots)
      assert(Math.abs(e.stairHeight(1-k.s/knots.at(-1).s)-k.y)<1e-5);
  }
  const walk=navigator(plan,'street3','walk');
  assert(walk.choose('wc'));
  const ids=walk.path().map(n=>n.id);
  const expected=['base3','hall3','nw','pass','sw','corner','bend','rest','wc'];
  assert.deepEqual(ids.filter(id=>expected.includes(id)),expected);
  assert(!ids.some(id=>id?.startsWith('paid')));
}

// Regression: R9 service UI and direct links use this navigator, not r9-visit.
{
  const plan=makePlan('R9');
  const {landing,treadY}=await import('../data/r9-concourse.js');
  const trip=navigator(plan,'rideFoot','walk');
  trip.choose('rideTop');trip.move(.03,1,0);
  const phases=new Set();
  for(let i=0;i<1650&&!trip.arrived;i++){
    const p=trip.point(),b=trip.belt;
    phases.add(trip.phase);
    trip.move(0,1,1);
    assert.deepEqual(trip.point(),p);assert.equal(trip.belt,b);
    if(trip.phase==='ride'){
      assert(Math.abs(trip.step.a.y+treadY(b)-p.y)<1e-6);
      assert(b<landing);
    }
    trip.move(.025,0,0);
    assert(trip.point().y>=p.y);
  }
  assert.deepEqual([...phases],['board','ride','level','leave']);
  assert.equal(trip.at.id,'rideTop');
  const walk=navigator(plan,'out1','walk');
  walk.choose('base1');
  for(let i=0;i<55;i++)walk.move(.035,1,0);
  const p=walk.point();
  assert(p.stair?.foot);
  for(let i=0;i<80;i++)walk.move(.03,0,0);
  assert.equal(walk.point().y,p.y);assert.equal(walk.point().s,p.s);
}
for(const code of Object.keys(stations)){
  const plan=makePlan(code);
  for(const {key,u,d} of Object.values(plan.lifts)){
    const nav=navigator(plan,u.id,'wheelchair'),car=nav.cars[key];
    assert(nav.choose(d.id));assert.equal(nav.action.kind,'call');
    nav.move(.1,1,0);assert.equal(nav.at,u);
    nav.activate();
    for(let i=0;i<1800&&!nav.arrived;i++){
      const before=car.y,open=car.open;
      if(nav.action?.kind==='ride')nav.activate();
      nav.move(0,1,0);assert.equal(car.y,before);assert.equal(car.open,open);
      nav.move(.025,1,0);
      if(car.passenger)assert(Math.abs(nav.point().y-car.y)<1e-6);
      if(car.y!==before)assert.equal(car.open,0);
      if(nav.step?.kind==='board')assert.equal(car.open,1);
    }
    assert.equal(nav.at,d);assert.equal(nav.point().y,car.lower);
  }
}

// Before the picker opens, the approach uses the real flight and a local
// cut in the street. No other part of the street should become a portal.
{
  const {streetOpening,mouths}=await import('../js/metro-mouth.js');
  const plan=makePlan('R9'),open=streetOpening([plan]);
  const mat={onBeforeCompile(){},customProgramCacheKey:()=>''};
  const street={isMesh:true,visible:true,material:mat,children:[],userData:{}};
  const paving={...mat};
  const cover={...street,material:paving,geometry:{type:'PlaneGeometry'},position:{y:-.185}};
  const tower={...cover,material:{...mat},position:{y:5}};
  const city={isScene:true,children:[cover,tower],userData:{}};
  const scene={children:[street,city],userData:{}};
  open.open(scene,plan.nodes.street1,plan.code);
  const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <clipping_planes_fragment>'};
  mat.onBeforeCompile(shader);
  assert.equal(shader.uniforms.openStation.value,1);
  assert(shader.fragmentShader.includes('discard'));
  assert.equal(mat.depthTest,undefined);
  assert(paving.customProgramCacheKey().includes('/well/'));
  assert.equal(tower.material.customProgramCacheKey(),'');
  const {setMetroReplacement}=await import('../js/metro-exterior.js');
  const old={userData:{metroPlaceholder:'R6'},visible:true};
  const shell={userData:{},traverse(fn){fn(old);}};
  setMetroReplacement(shell,'R6',true);
  assert(!old.visible&&shell.userData.connectedMetro==='R6');
  setMetroReplacement(shell,'R6',false);
  assert(old.visible&&!shell.userData.connectedMetro);
  open.close();assert.equal(shader.uniforms.openStation.value,0);
  for(const code of Object.keys(stations)){
    const station=makePlan(code);
    for(const e of station.edges.filter(e=>e.exit&&e.kind==='stair'&&e.b.type==='exit'&&!e.garden)){
      const porch=e.shihjia?1.05:e.stairHeight?(e.exit===3?3.16:2.84):0;
      const well=mouths(station).find(w=>Math.hypot(w.x-e.b.x-porch*w.u,w.z-e.b.z-porch*w.v)<.1);
      assert(well&&well.r>1&&well.r<=(e.stairHeight?3.74:e.width/2)&&well.depth>3&&well.depth<e.length,code+' '+e.b.id);
      assert(Math.abs(well.u**2+well.v**2-1)<1e-5);
    }
  }
}

// Ordinary descent stays under manual control. The two escalator-only
// entrances must use the opposite lanes on their return trip.
for(const code of Object.keys(stations)){
  const plan=makePlan(code);
  for(const e of plan.edges.filter(e=>e.kind==='stair'&&e.exit&&!e.garden)){
    const step=navigator(plan,e.b.id,'walk');
    assert(step.choose(e.a.id));
    for(let i=0;i<1000&&!step.phase&&step.point().y>e.b.y-1.55;i++)step.move(.025,1,0);
    if(e.escalator!=='only'){
      const pose=step.point();assert(!step.phase);
      for(let i=0;i<16;i++)step.move(.035,0,0);
      assert.equal(step.point().y,pose.y);
      assert.equal(step.point().x,pose.x);
      assert.equal(step.point().z,pose.z);
    }else{
      const start=step.point().y;
      assert.equal(step.step.motor,-1);
      for(let i=0;i<2000&&!step.arrived;i++)step.move(.032,0,0);
      assert(step.arrived&&step.point().y<start);
    }
    if(e.escalator==='none')continue;
    const up=navigator(plan,e.a.id,'walk');
    assert(up.choose(e.b.id));
    for(let i=0;i<1000&&up.phase!=='ride';i++)up.move(.025,1,0);
    assert.equal(up.phase,'ride',code+' '+e.b.id);
    if(e.escalator==='only')assert(up.step.lane<0);
    const y=up.point().y,belt=up.belt;
    up.move(0,1,1);assert.equal(up.point().y,y);assert.equal(up.belt,belt);
    for(let i=0;i<2400&&up.phase;i++)up.move(.025,0,0);
    assert(up.point().y>y+2);
    if(e.stairHeight){
      assert(!up.arrived&&up.point().y>e.b.y);
      for(let i=0;i<300&&!up.arrived;i++)up.move(.025,1,0);
    }
    assert.equal(up.at,e.b,code+' '+e.b.id);
    up.move(.2,0,0);assert.equal(up.at,e.b);
  }
}

// Test the generated floor itself. Guidance used to cross a 1.2 m gap at
// an angled landing while the graph and all centre-line tests still passed.
{
  const {buildRoom}=await import('../js/metro-room.js');
  const {mouths}=await import('../js/metro-mouth.js');
  const {THREE}=globalThis;
  // Drawing a station texture isn't needed for raycasting its floor.
  const context=new Proxy({
    getImageData:()=>({data:[]}),
    measureText:()=>({width:10}),
    createLinearGradient:()=>({addColorStop(){}}),
    createRadialGradient:()=>({addColorStop(){}})
  },{get:(ctx,key)=>ctx[key]??(()=>{})});
  const canvas=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try{
    const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
    ray.far=.32;
    for(const code of ['R9','R8','R13','R6']){
      const plan=makePlan(code),model=buildRoom(plan,THREE);
      const slabs=model.staticGroup.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry.type==='BufferGeometry');
      model.room.updateMatrixWorld(true);
      for(const edge of plan.edges.filter(e=>e.b.type==='lift'&&e.kind==='hall')){
        const {a,b}=edge;
        if(!(code==='R8'&&['wait2d','wait4d'].includes(b.id)||code==='R13'&&b.id==='wait1d'))continue;
        const axis=new THREE.Vector3(b.x-a.x,0,b.z-a.z).normalize();
        ray.set(new THREE.Vector3(b.x,b.y+.2,b.z).addScaledVector(axis,1.2),down);
        assert(ray.intersectObjects(slabs,false).length,code+' '+b.id+' side-facing lift lobby');
      }
      for(const e of plan.edges){
        if(!e.exit||e.kind!=='stair'||e.stairHeight||e.garden||e.a.y!==plan.nodes.wc.y)continue;
        const {a,b}=e;
        const axis=new THREE.Vector3(b.x-a.x,0,b.z-a.z).normalize();
        for(const along of [-.04,-.4,-.8,-1.18])for(const offset of [-.92,-.55,0,.55,.92]){
          const origin=new THREE.Vector3(a.x,a.y+.2,a.z).addScaledVector(axis,along);
          origin.x+=axis.z*offset*e.width/2;
          origin.z-=axis.x*offset*e.width/2;
          ray.set(origin,down);
          assert(ray.intersectObjects(slabs,false).length,code+' '+a.id+' landing '+along+' / '+offset);
        }
      }
      if(code==='R6'){
        const below=mouths(plan).find(m=>m.head<0);
        assert(below&&below.head> -1&&below.head<-.2);
        for(const p of [plan.nodes.landA,plan.nodes.landB]){
          const d=(p.x-below.x)*below.u+(p.z-below.z)*below.v;
          assert(d>0&&d<below.depth&&Math.abs((p.x-below.x)*below.v-(p.z-below.z)*below.u)<below.r);
        }
      }
      model.dispose();
    }
  }finally{
    if(canvas===undefined)delete globalThis.document;
    else globalThis.document=canvas;
  }
}
