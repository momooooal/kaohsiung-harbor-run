// Static features in scene metres. The map and the outdoor run use their
// own geometry. These refinements only control how the surroundings render.
import streets from '../data/route-streets.js';
import {parkWestWalk} from '../data/central-return-walk.js';

// OSM 617203453 is an open grandstand (theatre:type=amphi). Both the
// detailed and rounded context rings used to produce a three-storey block.
export const theatre=streets.buildings.find(([,r])=>r[0][0]===886.3&&r[0][1]===-1599.1)?.[1];
export const theatreKey=theatre?.[0].map(Math.round).join();
export const palmRows=streets.rows.filter(([[x,z]])=>
  (x===1017.4&&z===-1656.5)||(x===1017.2&&z===-1663.1));

// Film 2 05:04–05:22. The final OSM node is on the walkway centreline.
// Stop the white paint on the asphalt, not under pedestrians' feet.
// Use the actual last section of 1256032355 to align the curb and the bars.
export const parkCrossing=streets.crossings.find(l=>l[0][0]===808.3&&l.at(-1)[0]===846.2&&l.at(-1)[1]===-1534);
export const curbInset=1.53;
const local=([lat,lon])=>[(lon-120.29)*102820,(22.61-lat)*110750];
const join=parkWestWalk.findIndex(([lat])=>lat===22.6238507);
const apron=parkWestWalk.slice(join-3,join+3).map(local);
// A short run either side of the crossing, following the actual bend.
for(const [end,next] of [[0,1],[apron.length-1,apron.length-2]]){
  const [a,b]=apron[next],x=apron[end][0]-a,z=apron[end][1]-b;
  const k=18/Math.hypot(x,z);
  apron[end]=[a+x*k,b+z*k];
}
export const edgeLine=d=>apron.map(([x,z],i)=>{
  const [a,b]=apron[Math.max(0,i-1)],[c,e]=apron[Math.min(apron.length-1,i+1)];
  const k=d/Math.hypot(c-a,e-b);
  return [x+(b-e)*k,z+(c-a)*k];
});
export function paintedCrossing(line){
  if(!parkCrossing||line!==parkCrossing)return line;
  const [x,z]=line.at(-1),[a,b]=line.at(-2);
  const k=(curbInset+.15)/Math.hypot(a-x,b-z);
  return [...line.slice(0,-1),[x+(a-x)*k,z+(b-z)*k]];
}
