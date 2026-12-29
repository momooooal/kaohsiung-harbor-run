import {pedestrianLanes} from './chenggong-lanes.js';
// West of the tracks, in the same local east/south metres as route-streets.
// The tread shares its endpoints with way 472258210. The tram and roadway
// are separate decks. Chainage here is local to the *walk*, not the rails.
const south=[1513.92168,1620.4054],gate=[1446.46148,1434.4783];
const bank=[1376.646698,1244.575275],far=[1346.17085,1162.36555],c6=[1304.138034,1046.177725];
function frame(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
  const point=(s,r=0)=>[a[0]+(dx*s-dz*r)/n,a[1]+(dz*s+dx*r)/n];
  return Object.assign(point,{lengthM:n,along:(x,z)=>((x-a[0])*dx+(z-a[1])*dz)/n});
}
const first=frame(south,gate),second=frame(gate,bank),canal=frame(bank,far),north=frame(far,c6);

export {south,gate,bank,far,frame,first,second,canal,north};

// July 2026 views from the turning head show a raised path behind the
// retaining wall. Relative visual levels only, not surveyed access grades.
export const bridgeLevel=1.22;
const flat=.098, end=second.lengthM;
const approaches=new Map([
  [first,[[0,.069],[3,flat],[first.lengthM,flat]]],
  [second,[[0,flat],[end-72,flat],[end-14,1.10],[end,bridgeLevel]]],
  [canal,[[0,bridgeLevel],[canal.lengthM,bridgeLevel]]],
  [north,[[0,bridgeLevel],[9,1.16],[51,flat],[north.lengthM-3,flat],[north.lengthM,.069]]]
]);

export function levelAt(line,s){
  const profile=approaches.get(line);
  for(let i=1;i<profile.length;i++){
    const [b,h]=profile[i], [a,y]=profile[i-1];
    if(s<=b)return y+(h-y)*Math.max(0,(s-a)/(b-a));
  }
  return profile.at(-1)[1];
}
export function breaks(line,a,b){
  return [a,...approaches.get(line).map(row=>row[0]).filter(s=>s>a&&s<b),b];
}

// Require all four consecutive adopted edges. A road, a parallel track
// or a different route over the same water must never inherit this deck.
export function bindGreenway(points,lengths){
  const chain=[...approaches.keys()];
  const match=(p,[x,z])=>p&&Math.hypot(p.x-x,p.z-z)<.02;
  const start=points.findIndex((p,i)=>match(p,south)&&
    chain.every((line,k)=>match(points[i+k+1],line(line.lengthM))));
  if(start<0)return null;
  const begin=lengths[start],finish=lengths[start+chain.length];
  const lanes=pedestrianLanes(first,second,points,lengths,start);
  return {
    lanes,
    surface(index,p){
      if(lanes&&index>=start-6&&index<=start){
        const h=lanes.contact(p);
        if(h!=null)return h;
      }
      const line=chain[index-start];
      return line&&levelAt(line,line.along(p.x,p.z));
    },
    // Leave space for the body on the outer paving, including the narrow
    // raised section and its two handrails. Ease out on adjacent streets.
    limit(d,bike=false){
      return Math.min(lanes?.limit(d,bike)??Infinity,1.04+.22*Math.max(0,begin-d,d-finish),
        .85+.13*Math.max(0,lengths[start+2]-72-d,d-lengths[start+3]-51));
    }
  };
}
