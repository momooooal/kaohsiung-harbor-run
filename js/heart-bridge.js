import {eastRise} from './east-lake.js';
import survey from '../data/preview-landmarks.js';
import {terraceHeight} from './west-lake-terrace.js';

// The short eastern lookout spur reaches this arched bridge. The longer
// west-lake crossing is a different structure. This is a visual profile,
// not a measured grade or an access classification.
const line=survey.features.heartWalk.line;
const lengths=[0];
for(let i=1;i<line.length;i++){
  lengths.push(lengths[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
}
const rise=d=>{
  const t=d/lengths.at(-1),arch=Math.sin(Math.PI*t);
  // The November 2025 lower-road view shows an open bay beneath the
  // concrete girder. Preserve both landing levels and the west approach.
  return terraceHeight*t+2.8*arch+1.8*arch*arch+eastRise*Math.max(0,1-d/42)**2;
};
export const heartBridgeLevel=(i,t)=>rise(lengths[i-1]+t*(lengths[i]-lengths[i-1]));

export function lookoutHeight(x,z){
  // The adopted spur visits only the western end before retracing its steps.
  const end=line.at(-1),before=line.at(-2),dx=before[0]-end[0],dz=before[1]-end[1];
  const t=((x-end[0])*dx+(z-end[1])*dz)/(dx*dx+dz*dz);
  const seam=.2/Math.hypot(dx,dz);
  if(t< -seam||t>1||Math.hypot(x-end[0]-t*dx,z-end[1]-t*dz)>2.28)return 0;
  return heartBridgeLevel(line.length-1,1-Math.max(0,t));
}
