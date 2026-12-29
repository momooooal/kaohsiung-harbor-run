import {o1Nodes,o1Edges,o1World,o1Belts} from './o1-layout.js?v=dock2';
import {o1Approaches,o1Transfer,o1LiftWalk,o1LevelTransfer} from './o1-outside.js?v=o1belt1';

const nodes=Object.fromEntries(Object.entries(o1Nodes).map(([id,local])=>[id,{id,xyz:o1World(local),indoor:id!=='liftStreet'}]));
const edges=o1Edges.slice();
const outside=new Map();
function street(points,first,last){
  let prev;
  points.forEach((xyz,i)=>{
    const key=xyz.join(',');
    const id=outside.get(key)??(i===0?first:i===points.length-1?last:'link'+outside.size);
    outside.set(key,id);
    nodes[id]={id,xyz,indoor:false};
    if(prev&&prev!==id)edges.push([prev,id]);
    prev=id;
  });
}
for(const n of [1,2]){
  street(o1Approaches[n],'run'+n,'door'+n);
  edges.push(['door'+n,'exit'+n]);
}
street(o1Transfer,'door2','c14');
street(o1LevelTransfer);
const junction=outside.get(o1Approaches[1][2].join(','));
const levelWalk=new Set(o1LevelTransfer.slice(1,-1));
nodes.liftApron={id:'liftApron',xyz:o1LiftWalk[0],indoor:false};
edges.push([junction,'liftApron'],['liftApron','liftStreet']);
// Turn across each bank only on the flat aprons, beyond the handrails.
// The east bank meets the cross aisle between the stairs and WC.
const lanes=new Map(),beltNodes=new Set();
for(const {name,id,side} of o1Belts){
  const [lobby,foot,head,apron]=['Lobby','Foot','Head','Apron'].map(part=>name+part);
  for(const k of [lobby,foot,head,apron])beltNodes.add(k);
  edges.push([lobby,foot],[foot,head],[head,apron]);
  const [a,b]=side==='up'?[foot,head]:[head,foot];
  lanes.set(a,{name,side,end:b});
}
for(const [i,inner,outer] of [[1,'up1','down1'],[2,'down2','up2']]){
  edges.push(['door'+i,inner+'Apron'],[inner+'Apron',outer+'Apron'],
    ['foyer'+i,inner+'Lobby'],[inner+'Lobby',outer+'Lobby']);
}
edges.push(['up2Lobby','lockerTurn']);
export const o1Stops=nodes;
const gap=(a,b)=>Math.hypot(...a.xyz.map((v,i)=>v-b.xyz[i]));
const isLift=(a,b)=>a.id.startsWith('lift')&&b.id.startsWith('lift')&&Math.abs(a.xyz[1]-b.xyz[1])>4;
function cost(a,b,stepFree,useBelts){
  if(beltNodes.has(a.id)||beltNodes.has(b.id)){
    if(stepFree||lanes.get(b.id)?.end===a.id)return Infinity;
    if(!useBelts&&lanes.get(a.id)?.end===b.id)return Infinity;
  }
  // Keep both landings reachable if changing preference mid-walk.
  if(useBelts&&/^stairs[12]$/.test(a.id)&&b.id.startsWith('street'))return Infinity;
  if(useBelts&&/^street[12]$/.test(a.id)&&b.id.startsWith('stairs'))return Infinity;
  if(stepFree){
    if((a.id==='door2'&&b.id==='exit2')||(a.id==='exit2'&&b.id==='door2'))return Infinity;
    if(!a.indoor&&!b.indoor&&Math.abs(a.xyz[1]-b.xyz[1])>.14)return Infinity;
    if(Math.abs(a.xyz[1]-b.xyz[1])>1&&!isLift(a,b))return Infinity;
  }else{
    if(levelWalk.has(a.xyz))return Infinity;
    // The two central belts carry passengers up. Use the neighbouring
    // fixed stairs for the reverse trip, including a change of destination.
    if(a.id.startsWith('top')&&b.id.startsWith('escalator'))return Infinity;
    if(isLift(a,b))return 2000;
  }
  return gap(a,b)+([a.id,b.id].some(id=>/^gate[12]$/.test(id))?500:0);
}
const graph=new Map();
for(const [a,b] of edges)for(const [from,to] of [[a,b],[b,a]]){
  if(!graph.has(from))graph.set(from,new Set());
  graph.get(from).add(to);
}
// Flood from the platform up to each gate. Gate centres themselves
// belong to neither zone, so a reverse walk can use the same nodes.
const gate=id=>/^gate[12]$/.test(id);
const paid=new Set(['platform']);
for(const id of paid)for(const next of graph.get(id))if(!gate(next))paid.add(next);
for(const n of Object.values(nodes))if(!gate(n.id))n.paid=paid.has(n.id);

// Plan backwards so a destination change midway through a flight of stairs
// can continue to either landing. Prefer the public corridor over gates.
export function o1Path(from,to,stepFree=false,useBelts=false){
  if(!from||!nodes[to])return null;
  const distances=new Map([[to,0]]),next=new Map(),open=new Set([to]);
  while(open.size){
    const id=[...open].reduce((a,b)=>distances.get(a)<distances.get(b)?a:b);
    open.delete(id);
    for(const n of graph.get(id)){
      const d=distances.get(id)+cost(nodes[n],nodes[id],stepFree,useBelts);
      if(d>=(distances.get(n)??Infinity))continue;
      distances.set(n,d);next.set(n,id);open.add(n);
    }
  }
  const path=[];
  let start=from.id;
  if(!start&&from.lead){
    path.push(from,...from.lead);start=from.join;
  }else if(!start){
    const [a,b]=from.edge;
    const via=n=>gap(from,n)+distances.get(n.id);
    start=(via(a)<=via(b)?a:b).id;
    path.push(from);
  }
  if(!distances.has(start))return null;
  for(let id=start;id;id=next.get(id))path.push(nodes[id]);
  return itinerary(path,to);
}

// During live entry use the current foot and the recorded street vertices.
// Replanning partway along this lead keeps the remaining corners.
export function o1Approach(start,p,points=[]){
  let next=nodes[start];
  for(const v of [p,...points].reverse()){
    const xyz=[v.x,v.y,v.z];
    if(gap({xyz},next)<.00001)continue;
    next={xyz,join:start,indoor:false,lead:next.id?[]:[next,...next.lead]};
  }
  return next;
}
function itinerary(path,to){
  const cuts=[0];
  path.slice(1).forEach((b,i)=>cuts.push(cuts[i]+gap(path[i],b)));
  const length=cuts.at(-1);
  function sample(d){
    d=Math.max(0,Math.min(length,d));
    let i=0;
    while(i<path.length-1&&cuts[i+1]<=d)i++;
    const a=path[i],b=path[i+1];
    if(d===cuts[i])return a;
    const t=(d-cuts[i])/(cuts[i+1]-cuts[i]);
    // Keep original endpoint identities across repeated replans.
    const xyz=a.xyz.map((v,j)=>v+(b.xyz[j]-v)*t);
    if(a.lead)return {...a,xyz,edge:[a,b]};
    return {xyz,indoor:a.indoor,paid:a.paid??b.paid,edge:a.edge??[a,b]};
  }
  const rides=[],gates=[];
  path.forEach(({id},i)=>{
    if(!gate(id))return;
    const center=cuts[i],entering=path[i+1]?.paid??!path[i-1]?.paid;
    gates.push({id,n:Number(id.at(-1)),center,start:Math.max(0,center-1.55),
      end:Math.min(length,center+1.55),entering});
  });
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    if(!a.id||!b.id)continue;
    const lane=lanes.get(a.id);
    if(lane?.end===b.id){
      // Carry the rider clear of the comb and guard before letting them
      // stop or turn. The next segment is always the level landing.
      const clear=Math.min(1.06,(cuts[i+1]??cuts[i])-cuts[i]);
      rides.push({kind:'belt',name:lane.name,side:lane.side,a,b,start:cuts[i-1],end:cuts[i]+clear});
      continue;
    }
    const kind=isLift(a,b)?(a.id==='liftPaid'||a.id==='liftPlatform'?'paid':'west'):
      a.id.startsWith('escalator')&&b.id.startsWith('top')?'belt':null;
    if(kind)rides.push({kind,a,b,start:cuts[i-1],end:cuts[i]});
  }
  return {path,cuts,length,sample,to,rides,gates};
}
