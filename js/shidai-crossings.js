import {firstCross,firstPavers,secondPavers,secondCross,thirdPavers} from '../data/kaixuan-link.js';

// PHOTO2 and the July 2026 north-facing / south-facing views from South 1st
// (ZodHMdRSYIrj_Ov3DmqoUA, gnIvDHYXviTBWfVW5juJ1w). In this frame
// s runs west on Shidai Avenue; r increases north, towards the park.
const dx=-508.57,dz=180.83,length=Math.hypot(dx,dz);
const at=(s,r)=>[2445.35+(s*dx-r*dz)/length,1300.42+(s*dz+r*dx)/length];
const southOne={
  endpoints:[[2274.3,1359.8],[2288.2,1354.7]],
  apron:[157.8,192,-4.82,5.12],
  bars:{first:166.4,last:180.4,lower:-4.15,upper:-1.02,count:12},
  bikeEdges:[[[165,-.54],[182.4,-.54]],[[163,2.55],[185.8,2.55]]],
  bikeStencils:[[166.5,1.04,1],[181.7,1.04,-1]],
  sideWalkEnds:[[2291.5,1353.5],[2274.3,1359.8]],
  // Group the scene bend with the corresponding original vertex: the
  // route's existing access conditions switch at the actual pavement edge.
  lane:[
    [firstPavers[2],[[152.0,-.07],[159.7,-1.44]]],
    [firstCross[0],[[163.1,-2.32],[165.08,-2.58]]],
    [firstCross[1],[[175.55,-2.58]]],
    [firstCross[2],[[181.68,-2.58]]],
    [secondPavers[1],[[185.3,-2.15],[189.2,-.82],[192.56,0]]]
  ]
};
// South 2nd: O4bgJMJebJWKxJLtVFyvqQ / Sup217DO4kcuDjp5qcnB7A
// (July 2026) and PHOTO2 show the same ordering, with a narrower cycle strip.
const southTwo={
  endpoints:[[2144.8,1406.1],[2160.3,1400.3]],
  apron:[294.6,326.6,-4.82,5.12],
  bars:{first:304.4,last:316.45,lower:-3.96,upper:-1.04,count:11},
  bikeEdges:[[[302.4,-.58],[319.4,-.58]],[[301,.81],[320,.81]]],
  bikeStencils:[[304.6,.12,1],[317.3,.12,-1]],
  sideWalkEnds:[[2144.8,1406.1],[2160.3,1400.3]],
  lane:[
    [secondPavers[2],[[292.56,-.15]]],
    [secondPavers[3],[[296.5,-1.25]]],
    [secondCross[0],[[299.5,-2.23],[302.5,-2.50]]],
    [secondCross[1],[[310.14,-2.5]]],
    [secondCross[2],[[318.6,-2.5]]],
    [thirdPavers[1],[[321.7,-2.2],[325,-.84],[327.76,-.10]]]
  ]
};
const crossings=[southOne,southTwo];
const lanes=new Map(crossings.flatMap(c=>c.lane.map(([ll,path])=>[ll.join(),path.map(([s,r])=>at(s,r))])));
export const shidaiPedestrianLane=coordinate=>lanes.get(coordinate.join());

export function shidaiSidewalkEnd(line){
  const offset=([x,z])=>(-(x-2445.35)*dz+(z-1300.42)*dx)/length;
  for(const [atCorner,towards] of [[0,1],[line.length-1,line.length-2]]){
    const end=line[atCorner],prev=line[towards];
    const crossing=crossings.find(c=>c.sideWalkEnds.some(p=>p[0]===end[0]&&p[1]===end[1]));
    if(!crossing||!prev)continue;
    const from=offset(prev),to=offset(end);
    if(from>-5||to< -4.8)continue;
    // Stop at the back of the municipal corner. Extending the side-street
    // strip at constant width past this point used to tile part of the road.
    const u=(crossing.apron[2]-from)/(to-from),trimmed=line.slice();
    trimmed[atCorner]=prev.map((v,i)=>v+(end[i]-v)*u);
    return trimmed;
  }
  return null;
}

function bicycle(atSign,paint){
  const [s,r,sign]=atSign;
  const p=(x,y)=>[s+x*sign,r+y*sign];
  for(const center of [-.51,.47]){
    const wheel=Array.from({length:13},(_,i)=>p(center+.28*Math.cos(i*Math.PI/6),-.11+.28*Math.sin(i*Math.PI/6)));
    paint(wheel,.07);
  }
  paint([p(-.51,-.11),p(-.18,.25),p(.07,-.11),p(-.51,-.11)],.065);
  paint([p(.07,-.11),p(.34,.31),p(-.18,.25)],.065);
  paint([p(.47,-.11),p(.30,.45),p(.48,.45)],.065);
}

export function shidaiCrossingPaint(line,quad,strip){
  const [a,b]=[line[0].join(),line.at(-1).join()];
  const crossing=crossings.find(({endpoints:[from,to]})=>
    from.join()===a&&to.join()===b||from.join()===b&&to.join()===a);
  if(!crossing)return false;
  const [start,end,lower,upper]=crossing.apron;
  // Fill the flared carriageway between the municipal kerb polygons.
  // Their paving stays above this surface as far as each rounded kerb.
  quad(at(start,lower),at(start,upper),at(end,lower),at(end,upper),.055,'road');
  const bars=crossing.bars;
  for(let i=0;i<bars.count;i++){
    const s=bars.first+i*(bars.last-bars.first)/(bars.count-1);
    quad(at(s,bars.lower),at(s,bars.upper),at(s+.48,bars.lower),at(s+.48,bars.upper),.082,'line');
  }
  const paint=(points,width)=>strip(points.map(([s,r])=>at(s,r)),width,'line',.082);
  for(const edge of crossing.bikeEdges)paint(edge,.105);
  for(const stencil of crossing.bikeStencils)bicycle(stencil,paint);
  return true;
}
