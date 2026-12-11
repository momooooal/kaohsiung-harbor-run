import {hallOutline} from '../data/exhibition-quay.js';

// Street-side correction for the Chenggong approach. The source route uses
// vehicle-centre nodes for this block. Follow the surveyed paved footway to
// the north arm of the junction, then the mapped pedestrian crossing across
// the tracks and carriageway. Rejoin at the original east-side landing.
const westWalk=[[1025.2,257.8],[993.7,169.7],[989.8,159.5]];
const crossing=[[989.8,159.5],[994.1,157.7],[998.6,155.7],[1008.3,151.5],[1027.9,144.5]];
const along=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
const hall=[22.60762,120.2998196];
const southCorner=[1072.7,395.8];
const southApproach=new Map([
  ['22.6065456,120.3007839',[[1108.8,382.6]]],
  ['22.6064969,120.3006407',[[1094.1,388]]],
  ['22.6065217,120.3006307',[[1081.8,392.5],[1077.7,394],southCorner]],
  ['22.6077328,120.3001447',[along(southCorner,westWalk[0],.90)]],
  ['22.6077022,120.3000565',[along(southCorner,westWalk[0],.94)]],
  ['22.6076873,120.3000137',[along(southCorner,westWalk[0],.97)]],
  ['22.6076723,120.2999705',[westWalk[0]]]
]);
export const exhibitionStopIndex=coordinates=>coordinates.findIndex(([lat,lon])=>lat===hall[0]&&lon===hall[1]);
// Bind to the actual source coordinates, so the outward and return animation,
// surface markers and existing segment indices keep one ordered path.
const sceneAt=new Map([
  ['22.6076723,120.2999705',[westWalk[0]]],
  ['22.6076873,120.3000137',[along(westWalk[0],westWalk[1],.045)]],
  ['22.6077022,120.3000565',[along(westWalk[0],westWalk[1],.095)]],
  ['22.6077328,120.3001447',[along(westWalk[0],westWalk[1],.19)]],
  ['22.6082021,120.2999698',[along(westWalk[0],westWalk[1],.79)]],
  ['22.6083446,120.2999131',[westWalk[1],westWalk[2]]],
  ['22.6084039,120.3001039',crossing.slice(1,3)],
  ['22.608496,120.3000687',[crossing[3]]],
  ['22.608695,120.2999974',[crossing[4]]]
]);
export const exhibitionPedestrianLane=(coordinate,approaching)=>(approaching?southApproach:sceneAt).get(coordinate.join());

export function exhibitionForecourt(quad){
  // Fan from the mapped curved glass façade to the paved vehicle apron.
  // The service drive runs between these two surveyed vertices; stop on its
  // building side. Its dark drive, the planting further east and the public
  // footway along the rails each keep their own surface.
  const a=[981.8,180.6],b=[1009.7,263.6];
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  const edge=([x,z])=>{
    const station=((x-a[0])*dx+(z-a[1])*dz)/(len*len);
    return [a[0]+station*dx-2.8*dz/len,a[1]+station*dz+2.8*dx/len];
  };
  for(let i=6;i<=15;i++){
    const left=hallOutline[i-1],right=hallOutline[i];
    const outerLeft=edge(left),outerRight=edge(right);
    // Separate the stone in front of the entry doors from the darker pavers
    // at the vehicular drop-off. Both originate at the real east frontage.
    const insetLeft=along(left,outerLeft,.64),insetRight=along(right,outerRight,.64);
    quad(left,insetLeft,right,insetRight,.057,'xinguangGranite');
    quad(insetLeft,outerLeft,insetRight,outerRight,.057,'slabs');
  }
}
