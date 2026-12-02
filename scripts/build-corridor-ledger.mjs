import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {mainLegs, edgeKey} from '../js/mobility.js';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {bindRouteDecks} from '../js/route-decks.js';
import offsets from '../data/preview-clearance.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'));
const panorama=read('docs/panorama-evidence.json'), data=read('data/recommendations.json');
const optional=name=>fs.existsSync(path.join(root,name))?read(name):null;
const walks=optional('docs/continuous-street-review.json')?.chains||[];
const tours=optional('docs/corridor-tour.json')?.routes||[];
// Use the same local Three.js and point operations as the browser.
const scope=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,'assets/three.min.js'),'utf8'),scope);
const V=scope.THREE.Vector3;
const project=([y,x])=>new V((x-120.29)*102820,0,(22.61-y)*110750);
const digest=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex');
const fixed=(n,k=2)=>Number(n.toFixed(k)), ll=(a,b,t)=>a.map((n,i)=>fixed(n+(b[i]-n)*t,7));
const xz=p=>[fixed(p.x),fixed(p.z)];
function actorAt(lane,d){
  const {main,mainLengths}=lane;
  let lo=0,hi=main.length-1;
  while(lo+1<hi){const mid=(lo+hi)>>1;if(mainLengths[mid]<=d)lo=mid;else hi=mid;}
  return main[lo].clone().lerp(main[hi],Math.min(1,Math.max(0,(d-mainLengths[lo])/(mainLengths[hi]-mainLengths[lo]))));
}
function nearest(p,a,b){
  const delta=b.clone().sub(a),rel=p.clone().sub(a);
  const t=Math.min(1,Math.max(0,delta.dot(rel)/(delta.lengthSq()||1)));
  return p.distanceTo(a.clone().addScaledVector(delta,t));
}
function photosFor(row){
  const accepted=new Map();
  for(const o of row.observations){
    const p=panorama.photos[o.n];if(!p.pano||!p.camera||!['局部直接','側面可見部分'].includes(o.type))continue;
    const kind=o.type==='側面可見部分'?'side':!p.captureMonth?'directUndated':p.withinThreeYears?'directRecent':'directOlder';
    const key=p.pano+'|'+kind;if(!accepted.has(key))accepted.set(key,{n:o.n,p:project(p.camera),kind});
  }
  for(const chain of walks.filter(w=>w.route===row.route&&w.version===row.geometryVersion)){
    for(const s of chain.steps){
      if(s.segment!==row.key||!s.camera||!['direct','side'].includes(s.view))continue;
      const kind=s.view==='side'?'side':!s.captured?'directUndated':s.withinThreeYears?'directRecent':'directOlder';
      accepted.set(s.pano+'|'+kind,{n:chain.id+'#'+s.index,p:project(s.camera),kind,ref:{camera:s.camera,heading:s.headingFRBL[0],captured:s.captured,checked:chain.checked,pano:s.pano,link:s.link,seen:s.seen}});
    }
  }
  return [...accepted.values()];
}
function tested(cells,tour,limit){
  if(!tour)return;
  const matches=Object.entries(tour.sources).every(([file,hash])=>fs.existsSync(path.join(root,file))&&createHash('sha256').update(fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r\n','\n')).digest('hex')===hash);
  const summary={checked:tour.checked,sourceCommit:tour.sourceCommit,current:matches,frames:tour.frames};
  for(const name of ['forward','reverse']){
    const r=tour[name];if(!r)continue;
    const norm=([a,b])=>[Math.max(0,Math.min(a,b)),Math.min(limit,Math.max(a,b))];
    const runs=r.walked.map(norm),stops=r.gaps.map(s=>norm(s.range));
    const overlap=([a,b],[c,d])=>Math.max(0,Math.min(b,d)-Math.max(a,c));
    for(const c of cells){
      const [x,y]=c.actorM,span=y-x;
      const walked=runs.reduce((n,range)=>n+overlap(range,[x,y]),0);
      const interrupted=stops.some(range=>overlap(range,[x,y])>.025);
      c[name]=interrupted?'obstructed':walked>=span-.015?'traversed':walked>.015?'partial':'unchecked';
    }
    summary[name]={metres:fixed(runs.reduce((n,[a,b])=>n+b-a,0)),frames:r.frames,stops:r.gaps.length};
  }
  return summary;
}
const allPhysical=new Map();
function build(g){
  const route=data.routes.find(r=>r.variantId===g.id),course=previewCourse(route),legs=mainLegs(route);
  assert.equal(digest(legs.map(l=>l.coordinates)),g.version,'Adopted geometry changed. Reconcile the panorama audit first.');
  const harbor=course.fork!==undefined,clearanceVersion=digest(harbor?[course.coordinates]:route.geometry.map(l=>l.coordinates));
  const clearance=offsets[g.id]?.geometry===clearanceVersion&&offsets[g.id].edges;
  const lane=assemblePreviewLane(course,g.id,project,clearance);
  const decks=bindRouteDecks(course.coordinates,project,lane.rawIndices,lane.laneIndices);
  const laneIndex=i=>lane.laneIndices[lane.rawIndices[i]];
  const rawIds=course.coordinates.map((_,i)=>i).filter(i=>!harbor||i>=course.start&&(i<=course.fork||i>course.join));
  const formal=legs.flatMap(l=>l.coordinates),legIds=legs.flatMap(l=>l.coordinates.map(()=>l.segmentId));
  assert.deepEqual(rawIds.map(i=>course.coordinates[i]),formal);
  function actorChain(i){
    let j=laneIndex(rawIds[i]);if(harbor&&rawIds[i]>course.join)j-=lane.joinIndex-lane.forkIndex;
    return lane.mainLengths[j];
  }
  const rows=panorama.rows.filter(r=>r.route===g.id), parents=new Map(),evidence=new Map();
  for(const row of rows){
    evidence.set(row.key,photosFor(row));
    for(let i=1;i<row.line.length;i++){
      const k=edgeKey(row.line[i-1],row.line[i],row.geometryLeg);
      if(!parents.has(k))parents.set(k,[]);parents.get(k).push(row);
    }
  }
  const physical=new Map(),cells=[],refs={};let length=0;
  for(let i=1;i<formal.length;i++){
    const a=formal[i-1],b=formal[i],pa=project(a),pb=project(b),metres=pa.distanceTo(pb);if(metres<.001)continue;
    const parent=parents.get(edgeKey(a,b,legIds[i]))?.shift();
    assert(parent,'No directed parent for '+JSON.stringify([g.id,i,a,b]));
    const undirected=JSON.stringify([a,b].sort((u,v)=>u[0]-v[0]||u[1]-v[1]));
    allPhysical.set(undirected,metres);physical.set(undirected,metres);
    const start=actorChain(i-1),end=actorChain(i),deck=decks[laneIndex(rawIds[i])-1];
    const steps=Math.max(1,Math.ceil(Math.max(end-start,metres)/25)),cuts=new Set([0,1]);
    for(let j=1;j<steps;j++)cuts.add(j/steps);
    // Split again near mapped bends and the actual ends of parent access/bridge sections.
    const sensitive=/路口|銜接|入口|穿越|橋頭|坡|階梯|支段|短支|折返|鋪面/.test(parent.name);
    const bendAt=j=>{
      if(j<=0||j>=formal.length-1)return false;
      const p=project(formal[j]),v=p.clone().sub(project(formal[j-1])),w=project(formal[j+1]).sub(p);
      return v.lengthSq()>.05&&w.lengthSq()>.05&&v.angleTo(w)>Math.PI/6;
    };
    if(metres>=12){
      if(bendAt(i-1)||sensitive&&JSON.stringify(a)===JSON.stringify(parent.from))cuts.add(5/metres);
      if(bendAt(i)||sensitive&&JSON.stringify(b)===JSON.stringify(parent.to))cuts.add(1-5/metres);
    }
    const fractions=[...cuts].sort((u,v)=>u-v);
    for(let j=1;j<fractions.length;j++){
      const t=fractions[j-1],u=fractions[j],x=start+(end-start)*t,y=start+(end-start)*u;
      const p0=pa.clone().lerp(pb,t),p1=pa.clone().lerp(pb,u);
      const observed=evidence.get(parent.key).filter(c=>nearest(c.p,p0,p1)<=(c.kind==='side'?28:12));
      // Only record an existing, correctly classified observation local to this cell.
      // A camera on an adjacent block cannot supply evidence for the entire span.
      const ranked=['directRecent','directOlder','directUndated','side'];
      observed.sort((a,b)=>ranked.indexOf(a.kind)-ranked.indexOf(b.kind)||nearest(a.p,p0,p1)-nearest(b.p,p0,p1));
      const status=observed[0]?.kind??'insufficient';
      const closest=observed.filter(v=>v.kind===status).slice(0,3),chosen=closest.map(v=>v.n);
      const details=[];
      if(deck)details.push({part:deck.span.id==='71001367'?'西湖長橋的木面、側欄與角色高度':'海豚步道的橋面、側欄與角色高度',way:deck.span.id});
      if(parent.key==='S06'&&closest.some(v=>v.ref?.seen?.includes('服務門')||v.ref?.seen?.includes('雙門')))details.push({part:'長牆基座的雙扇服務門與支撐'});
      cells.push({id:g.id+'/'+String(cells.length+1).padStart(4,'0'),parent:parent.key,leg:legIds[i],edge:i,
        m:[fixed(length+t*metres),fixed(length+u*metres)],geo:[ll(a,b,t),ll(a,b,u)],
        actorM:[fixed(x-lane.origin),fixed(y-lane.origin)],actorXZ:[xz(actorAt(lane,x)),xz(actorAt(lane,y))],
        street:status,views:chosen,scene:details.length?'adjusted':'baseline',...(details.length&&{details}),forward:'unchecked',reverse:'unchecked'});
      for(const v of closest){const p=panorama.photos[v.n];refs[v.n]=v.ref||{camera:p.camera,heading:p.bearing,captured:p.captureMonth,checked:p.checked,pano:p.pano,link:p.link,seen:p.seen};}
    }
    length+=metres;
  }
  const uniqueM=fixed([...physical.values()].reduce((a,b)=>a+b,0));
  const actorVersion=digest(lane.main.map(xz));
  const tour=tested(cells,tours.find(t=>t.id===g.id&&t.geometry===g.version&&t.actorVersion===actorVersion),lane.mainLengths.at(-1)-lane.origin);
  return {id:g.id,name:g.name,version:g.version,clearanceVersion:clearance?clearanceVersion:null,actorVersion,tour,
    metres:fixed(length),uniqueExactEdgeMetres:uniqueM,actorMetres:fixed(lane.mainLengths.at(-1)-lane.origin),startExtensionMetres:fixed(lane.origin),
    checks:Object.fromEntries(rows.map(s=>[s.key,{name:s.name,issues:s.fieldCheck,flags:s.flags,documents:s.official}])),views:refs,cells};
}
const routes=panorama.geometry.map(build);
const ledger={version:1,base:'0c5eb791a73bb1f804aa5329f523e4c07f3223a5',sourceDate:panorama.checked,
  uniqueExactEdgeMetres:fixed([...allPhysical.values()].reduce((a,b)=>a+b,0)),routes};
const out=path.join(root,'docs/corridor-ledger.json');
fs.writeFileSync(out,JSON.stringify(ledger)+'\n');
console.log(routes.map(r=>[r.id,r.cells.length,r.metres,r.actorMetres,r.uniqueExactEdgeMetres]));
