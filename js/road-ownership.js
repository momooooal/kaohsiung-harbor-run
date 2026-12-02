import streets from '../data/route-streets.js';
import {minshengSideRoad} from '../data/minsheng-side-road.js';

export const groundRoads=[...streets.roads,minshengSideRoad];

// In recommendation scenes both street datasets are present. The older
// survey rounds metres. An edge with both rounded endpoints in common
// is the same crossing, irrespective of its digitising direction.
const crossingEnd=p=>p.map(Math.floor).join();
const crossingEdges=new Map();
for(const line of streets.crossings)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i];
  for(const [first,last] of [[a,b],[b,a]]){
    const k=crossingEnd(first);
    if(!crossingEdges.has(k))crossingEdges.set(k,[]);
    crossingEdges.get(k).push([first,last]);
  }
}
export function hasMappedCrossing(a,b){
  // The decimetre and whole-metre exports can round e.g. 94.46 to 94.5
  // and 94 respectively. Compare positions, not a second rounding of 94.5.
  const same=(p,q)=>Math.abs(p[0]-q[0])<=.56&&Math.abs(p[1]-q[1])<=.56;
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
    const k=crossingEnd([a[0]+dx,a[1]+dz]);
    if(crossingEdges.get(k)?.some(([x,y])=>same(a,x)&&same(b,y)))return true;
  }
  return false;
}

// The older district extracts round their coordinates to metres. Accept that
// rounding only along a matching edge; neighbouring sidewalks and junctions
// crossing the centreline retain their own surface.
const cells=new Map(),cellSize=40,tolerance=1.25;
function visitCells(a,b,pad,visit){
  for(let x=Math.floor((Math.min(a[0],b[0])-pad)/cellSize);x<=Math.floor((Math.max(a[0],b[0])+pad)/cellSize);x++)
    for(let z=Math.floor((Math.min(a[1],b[1])-pad)/cellSize);z<=Math.floor((Math.max(a[1],b[1])+pad)/cellSize);z++)visit(x+','+z);
}
function prepare(){
  for(const [,,,,line] of groundRoads)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length<.01)continue;
    const edge={a,dx:dx/length,dz:dz/length,length};
    visitCells(a,b,tolerance,key=>{
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(edge);
    });
  }
}
function owned(p,dx,dz){
  const key=Math.floor(p[0]/cellSize)+','+Math.floor(p[1]/cellSize);
  return cells.get(key)?.some(edge=>{
    if(Math.abs(dx*edge.dx+dz*edge.dz)<.96)return false;
    const x=p[0]-edge.a[0],z=p[1]-edge.a[1];
    const d=Math.max(0,Math.min(edge.length,x*edge.dx+z*edge.dz));
    return Math.hypot(x-edge.dx*d,z-edge.dz*d)<=tolerance;
  });
}
export function uncoveredRoadRuns(line){
  if(!cells.size)prepare();
  const runs=[];let run;
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len<.01)continue;
    const n=Math.ceil(len/5),at=t=>[a[0]+t*dx,a[1]+t*dz];
    let lastUncovered=false;
    for(let j=0;j<n;j++){
      if(owned(at((j+.5)/n),dx/len,dz/len)){run=null;lastUncovered=false;continue;}
      if(!run){run=[at(j/n)];runs.push(run);}
      // Keep original bends without subdividing an uninterrupted straight.
      if(lastUncovered)run.pop();
      run.push(at((j+1)/n));lastUncovered=true;
    }
  }
  return runs;
}
