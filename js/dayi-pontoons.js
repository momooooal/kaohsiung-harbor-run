// Berth centrelines come from the existing corridor survey. The shore
// gantries formerly used independent metre marks, so they often ended
// in open water between two pontoons. These are fixtures, not walk links.
import features from '../data/corridor-details.js';

const trunks=new Set(['w1290582957','w1290582956','w1290582961','w1314087779']);
const fingers=new Set(['w1290582953','w1290582954','w1290582955','w1290582958',
  'w1290582959','w1290582960','w1290582962','w1290582963','w1290582964',
  'w1314087780','w1314087781','w1314087782']);

// Project the surveyed shore ends onto the same frame as the curb blocks.
const west=([x,z])=>-((x+143.9)*.888+(z+686.7)*.46)/1.000144;
export const berthHeads=features.filter(([kind,id])=>kind==='pier'&&trunks.has(id))
  .map(([, ,line])=>west(line.at(-1))).sort((a,b)=>a-b);

export function dayiPontoon(id,line,{P,beam,panel}){
  const spine=trunks.has(id);
  if(!spine&&!fingers.has(id))return false;
  const rim=0x393738,deck=0x715b4e,white=0xe5e8e5,post=0x2a3035;
  function pile(pt){
    const at=y=>P(pt,y);
    beam(at(.02),at(1.13),.196,post);
    beam(at(1.13),at(1.40),.198,white);
    beam(at(1.4),at(1.47),.162,white);
    beam(at(1.47),at(1.54),.095,white);
  }
  // One deck per mapped arm, edge rubbers broken at the junctions.
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const at=(d,s=0)=>[a[0]+(d*dx-s*dz)/l,a[1]+(d*dz+s*dx)/l];
    const half=spine?1.04:.88;
    const from=spine||i===1?0:1.04,to=spine||i===line.length-1?l:l-1.04;
    const end=spine&&i===line.length-1;
    panel(at(from),at(to),.122,.19,half*2,deck);
    const lo=spine&&i>1?.88:from,hi=spine&&!end?l-.88:to;
    for(const sign of [-1,1]){
      panel(at(lo,half*sign),at(hi,half*sign),.117,.17,.095,rim);
      if(!spine){
        for(let d=lo+.45;d<hi;d+=1.48){
          const p=at(d,(half+.048)*sign);
          beam(P(p,.025),P(p,.18),.04,post);
        }
      }
    }
    if(!spine){
      const tip=i===1?0:l;
      pile(at(tip+(i===1?-.16:.16)));
      continue;
    }
    if(i===1)pile(at(-.23));
    // The two portal sides continue over the water to the first full
    // landing. Do not close the cross-fingers or extend into the run.
    if(i<line.length-2)continue;
    const start=i===line.length-2?Math.max(.9,l-6):0;
    for(const sign of [-1,1]){
      const p=(d,h)=>P(at(d,sign*.963),h),n=Math.ceil((l-start)/1.55);
      for(const y of [.34,1.19])beam(p(start,y),p(l,y),.045,white);
      for(let j=0;j<n;j++){
        const d=start+(l-start)*j/n,e=start+(l-start)*(j+1)/n;
        beam(p(d,.22),p(d,1.2),.034,white);
        beam(p(d,.34),p(e,1.19),.031,white);
        beam(p(d,1.19),p(e,.34),.031,white);
      }
      if(end){
        for(const y of [.2,1.19])beam(p(l,y),p(l+1.22,y),.05,white);
        for(let j=0;j<=6;j++)beam(p(l+j*.202,.11),p(l+j*.202,1.19),.026,white);
      }
    }
    if(end){
      const q=(side,h)=>P(at(l+1.22,side),h);
      for(const h of [.18,1.17])beam(q(-.98,h),q(.98,h),.042,white);
      for(let j=-5;j<=5;j++)beam(q(j*.19,.18),q(j*.19,1.19),.026,white);
      panel(at(l+1.07,-.9),at(l+1.07,-.33),.67,.91,.28,0xc3cac9);
    }
  }
  return true;
}
