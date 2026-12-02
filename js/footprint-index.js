// Two extracts of the same OSM outline can start at different corners,
// use opposite winding and round metres differently. Adjacent buildings can
// legitimately share a corner. Compare the complete outline before suppressing it.
const tolerance=.8, cell=12;
const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<=tolerance;
function openRing(ring){
  const first=ring[0],last=ring.at(-1);
  return ring.length>2&&first[0]===last[0]&&first[1]===last[1]?ring.slice(0,-1):ring;
}
function sameOutline(a,b){
  if(a.length!==b.length)return false;
  for(let start=0;start<b.length;start++){
    if(!near(a[0],b[start]))continue;
    for(const direction of [1,-1]){
      if(a.every((v,i)=>near(v,b[(start+direction*i+b.length)%b.length])))return true;
    }
  }
  return false;
}
export function footprintIndex(existing=[]){
  const buckets=new Map();
  function add(ring){
    const points=openRing(ring);
    if(points.length<3)return false;
    let x=0,z=0;
    for(const p of points){x+=p[0];z+=p[1];}
    x=Math.floor(x/(points.length*cell));z=Math.floor(z/(points.length*cell));
    const key=(i,j)=>i+','+j+','+points.length;
    for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
      if(buckets.get(key(i,j))?.some(other=>sameOutline(points,other)))return false;
    }
    const id=key(x,z);if(!buckets.has(id))buckets.set(id,[]);
    buckets.get(id).push(points);return true;
  }
  existing.forEach(add);
  return {add};
}
