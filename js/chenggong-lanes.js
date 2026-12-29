// Northbound from Shidai. s runs along the adopted greenway, positive
// r towards the tram. The GPX stationing is invariant across travel modes.
// Separate the geometry of the west zebra from the survey cycle axis.
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export const rampStart=1.5, rampEnd=4.5;
export const wells=[[9,-8.05,.54],[17,-8.15,.66],[27,-8.25,.53],[39,-8.25,.56],[53,-8.65,.67],
  [67,-8.85,.49],[81,-9.05,.61],[96,-9.25,.56],[113,-9.35,.53],[132,-9.65,.54],[149,-9.85,.65],
  [166,-9.75,.46],[182,-9.85,.58]];
export const plazaLevel=s=>.084+.021*ease((s-rampStart)/(rampEnd-rampStart));
export const pathEdge=s=>-5.94+.32*ease((s-44)/93)+2.57*ease((s-172)/20);
export const mergeStart=294,mergeEnd=325;
export const merge=s=>ease((s-mergeStart)/(mergeEnd-mergeStart));

// Estimate from the two marked crossings and the kerb returns. Map their
// *travel* length to the stored stationing so the 13th stop remains on
// the crossing, the recorded turn stays ordered and no GPX vertex is moved.
function surveyArc(coords,from,to) {
  let length=0;
  const points=coords.map(([s,r],i)=>{
    if(i)length+=Math.hypot(s-coords[i-1][0],r-coords[i-1][1]);
    return {s,r,d:length};
  });
  const scale=length/(to-from);
  return {from,to,scale,point(d){
    const a=(d-from)*scale;
    let i=1;
    while(i+1<points.length&&points[i].d<a)i++;
    const p=points[i-1],q=points[i],t=(a-p.d)/(q.d-p.d);
    return [p.s+(q.s-p.s)*t,p.r+(q.r-p.r)*t];
  }};
}

export function pedestrianLanes(first,second,points,lengths,start){
  const origin=lengths[start],g=lengths[start+1];
  const west=points[start-6],a=first(0),dir=first(1);
  // Bind the incoming turn only to the adopted rail crossing at C5.
  if(!west||Math.hypot(west.x-1549.38,west.z-1622.35)>.06)return null;
  const westEnd=[first.along(west.x,west.z),(a[0]-west.x)*(dir[1]-a[1])+(west.z-a[1])*(dir[0]-a[0])];
  const entry=lengths[start-6]-origin;
  const arcs=[
    surveyArc([westEnd,[-13.89,24.12],[-13.80,9.99],[-13.7,-.08],[-13.81,-12.85],
      [-13.70,-13.72],[-13.36,-14.27],[-12.77,-14.72],[-12.06,-14.89],[-8.69,-14.98]],entry,-8.69),
    surveyArc([[-8.69,-14.98],[.8,-15.43],[1.94,-15.36],[2.66,-14.99],[3.23,-14.32],
      [4.48,-11.56],[5.78,-8.31],[6.54,-7.18],[7.46,-6.35],[8.38,-5.99],[10,pathEdge(10)]],-8.69,10)
  ];
  const end=origin+mergeEnd;
  const lane=(d,bike)=>{
    const s=d-origin;
    if(bike||s<entry||d>=end)return;
    for(const c of arcs)if(s<c.to)return first(...c.point(s));
    if(d<g)return first(s,pathEdge(s));
    // The wide tiled forecourt ends at the lateral driveway. The third
    // line of trees belongs to the field, not to the narrowing footway.
    const r=(-3.05+1.72*ease((s-199)/11))*(1-merge(s));
    return second(d-g,r);
  };
  return {
    lane,
    step(d,metres,bike){
      if(bike||!metres)return metres;
      // Integrate across calibration knots in either direction, including
      // the two fractional steps straddling the curved corner.
      const metric=s=>arcs.reduce((a,c)=>a+(c.scale-1)*Math.max(0,Math.min(s,c.to)-c.from),s);
      const s=d-origin;
      if(Math.max(s,s+metres)<entry||Math.min(s,s+metres)>10)return metres;
      const target=metric(s)+metres;
      for(const c of arcs){
        if(target<metric(c.from))return target-s;
        if(target<=metric(c.to))return c.from+(target-metric(c.from))/c.scale-s;
      }
      return 10+target-metric(10)-s;
    },
    limit(d,bike){
      const s=d-origin;
      if(s<entry)return .70+(entry-s)*.19;
      if(s<28)return bike?.75:.64;
      if(s<170)return .92;
      if(s<mergeEnd)return bike?.42:.40;
      return .43+(s-mergeEnd)*.13;
    },
    // Only the walk uses the short flare onto the grid. The bicycle
    // approach follows the unaltered crossover heading instead.
    contact(p){
      const s=first.along(p.x,p.z);
      const r=(a[0]-p.x)*(dir[1]-a[1])+(p.z-a[1])*(dir[0]-a[0]);
      if(s<1.5&&r< -1.55)return .084;
      if(s<-.1)return r>1.56&&r<9.2?.107:.077;
      if(r< -1.55&&s<192.9)return plazaLevel(s);
    },
    entry:origin+entry,origin,end
  };
}
