import {visionEastDeck,visionSouthApproach,visionNorthLanding} from '../data/vision-bridge.js';

// Use the very same two triangles for visible paving and for character
// contact. The shore end of each landing is below the bridge wearing surface.
const bankLevel=.071,deckLevel=.14,shoreHalfWidth=1.3,deckHalfWidth=2.25;
const xy=([lat,lon])=>[(lon-120.29)*102820,(22.61-lat)*110750];
const at=(p,n,w,h)=>[p[0]+n[0]*w,h,p[1]+n[1]*w];
function normal(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  return [-dz/length,dx/length];
}
const deckNormal=normal(...visionEastDeck.map(xy));

function landing(line,north){
  const pts=line.map(xy),edge=north?0:pts.length-1;
  const sides=pts.map((p,i)=>{
    const onDeck=i===edge,h=onDeck?deckLevel:bankLevel,r=onDeck?deckHalfWidth:shoreHalfWidth;
    const n=onDeck?deckNormal:normal(pts[Math.max(0,i-1)],pts[Math.min(i+1,pts.length-1)]);
    return [at(p,n,-r,h),at(p,n,r,h)];
  });
  return sides.slice(1).map(([c,d],i)=>{
    const [a,b]=sides[i];
    return {from:line[i],to:line[i+1],corners:[a,b,d,c]};
  });
}

export const visionLandingStrips=[...landing(visionSouthApproach,false),...landing(visionNorthLanding,true)];
const key=(a,b)=>a.join(',')+'|'+b.join(',');
const clamp=t=>Math.max(0,Math.min(1,t));
function sampleTriangle(a,b,c,x,z){
  const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],det=dx*ez-dz*ex;
  const u=((x-a[0])*ez-(z-a[2])*ex)/det,v=(dx*(z-a[2])-dz*(x-a[0]))/det;
  if(u<-.00001||v<-.00001||u+v>1.00001)return;
  return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
}

export function bindVisionLandings(raw,indices,lanes){
  const profiles=new Map(),result=[];
  for(const {from,to,corners:[a,b,d,c]} of visionLandingStrips){
    const profile=(p)=>{
      const y=sampleTriangle(a,b,d,p.x,p.z)??sampleTriangle(a,d,c,p.x,p.z);
      return y===undefined?undefined:{offset:y-deckLevel,weight:1};
    };
    profiles.set(key(from,to),profile);profiles.set(key(to,from),profile);
  }
  const shore=visionSouthApproach[0],outer=xy(shore);
  for(let i=1;i<raw.length;i++){
    const a=raw[i-1],b=raw[i];
    let profile=profiles.get(key(a,b));
    if(!profile&&(a.join()===shore.join()||b.join()===shore.join())){
      // Ease back into the adjacent existing bank path. Only this adopted
      // edge may blend; the same coordinates on a different level do not.
      profile=p=>{
        const t=clamp(1-Math.hypot(p.x-outer[0],p.z-outer[1])/4);
        if(t===0)return;
        const weight=t*t*(3-2*t);
        return {offset:weight*(bankLevel-deckLevel),weight};
      };
    }
    if(profile)for(let j=lanes[indices[i-1]];j<lanes[indices[i]];j++)result[j]=profile;
  }
  return result;
}
