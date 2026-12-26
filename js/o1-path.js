// Concourse topology is separate from both the recorded run and the Linhai
// world frame. Entrance thresholds are the only links between frames.
import {o1Nodes,o1Edges} from './o1-layout.js';
import {o1Approaches,o1Transfer} from './o1-outside.js';

const nodes=Object.fromEntries(Object.entries(o1Nodes).map(([id,xyz])=>[id,{id,xyz,indoor:true}]));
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
export const o1Stops=nodes;
const gap=(a,b)=>a.indoor!==b.indoor?0:Math.hypot(...a.xyz.map((v,i)=>v-b.xyz[i]));
const cost=(a,b)=>gap(a,b)+([a.id,b.id].some(id=>/^gate[12]$/.test(id))?500:0);
const graph=new Map();
for(const [a,b] of edges)for(const [from,to] of [[a,b],[b,a]]){
  if(!graph.has(from))graph.set(from,new Set());
  graph.get(from).add(to);
}

// Plan backwards so a destination change midway through a flight of stairs
// can continue to either landing. Prefer the public corridor over gates.
export function o1Path(from,to){
  const distances=new Map([[to,0]]),next=new Map(),open=new Set([to]);
  while(open.size){
    const id=[...open].reduce((a,b)=>distances.get(a)<distances.get(b)?a:b);
    open.delete(id);
    for(const n of graph.get(id)){
      const d=distances.get(id)+cost(nodes[id],nodes[n]);
      if(d>=(distances.get(n)??Infinity))continue;
      distances.set(n,d);next.set(n,id);open.add(n);
    }
  }
  const path=[];
  let start=from.id;
  if(!start){
    const [a,b]=from.edge;
    const via=n=>gap(from,n)+distances.get(n.id);
    start=(via(a)<=via(b)?a:b).id;
    path.push(from);
  }
  for(let id=start;id;id=next.get(id))path.push(nodes[id]);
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
    return {xyz:a.xyz.map((v,j)=>v+(b.xyz[j]-v)*t),indoor:a.indoor,edge:a.edge??[a,b]};
  }
  return {path,cuts,length,sample,to};
}
