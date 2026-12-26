// Harbour 108, 24–27. Port side and inland reverse views of the Whale
// Promenade (Nov 2025–Jun 2026), Coral Zone (Jan–Feb 2026) and KPM site
// views. Use the existing hall footprints, tree centres and mooring edge.
// Fixtures, parking occupancy and planting are illustrative.
import {whaleHalls,coralBank} from '../data/exhibition-quay.js';
import {parkedVehicles} from './harbor-south-details.js?v=bay26';

const sea=(d,r)=>[79.4+d*.45065+r*.8927,-397.7-d*.8927+r*.45065];
const pearl=0xe0e2d9,steel=0x9da9a7,iron=0x3e464a,blue=0x286299;
const rows=[22,38.6,55.2,71.8,88.4,105,121.6];
function axis(a,b){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const x=(b[0]-a[0])/length,z=(b[1]-a[1])/length;
  return {length,at:(s,r)=>[a[0]+s*x-r*z,a[1]+s*z+r*x],
    normal:([u,v])=>(v-a[1])*x-(u-a[0])*z};
}
export function musicGround({strip,quad}){
  // Through aisle and cross-aisles of the striped lot landward of the
  // bollards. No paint on the public waterfront paving.
  const mark=(d,e,r,s,w)=>strip([sea(d,r),sea(e,s)],w,'line',.099);
  for(let i=0;i<rows.length;i++){
    const d=rows[i],end=d<48?47:54;
    quad(sea(d-.44,15),sea(d+.44,15),sea(d-.44,end),sea(d+.44,end),.105,'grass');
    if(i===rows.length-1)continue;
    for(let r=17;r<end-2;r+=5.5)mark(d+8.3,d+8.3,r,r+2,.13);
    for(const r of [16.4,end-1.05])mark(d+5.65,d+8.17,r,r,.31);
    const p=d+8.3;
    mark(p+1.5,p+1.5,21,24,.22);
    for(const side of [-1,1])mark(p+1.5,p+1.5+side*.68,21,22.28,.22);
  }
  for(const s of [17,47,78,109,137]){
    mark(s-1.85,s+1.85,10.9,10.9,.26);
    for(const r of [10.17,11.63])mark(s+1.85,s+.4,10.9,r,.28);
  }
}

function parking(kit){
  const {beam,panel,P}=kit,{car}=parkedVehicles(kit);
  rows.forEach((s,i)=>{
    const end=i<2?47:54;
    // The original vehicles in pierParking occupy stalls 0–5.
    for(const side of [-1,1]){
      for(let k=0;k<(i<2?12:14);k++){
        const r=15+(k+.5)*2.63;
        const at=(x,z)=>sea(s+side*(3-x),r-side*z);
        for(const w of [-.61,.61]){
          panel(at(1.62,w-.27),at(1.62,w+.27),.187,.17,.18,0x42413b);
          panel(at(1.62,w-.17),at(1.62,w+.17),.275,.021,.18,0xedb540);
        }
        if(k>=6&&(i*13+k*7+side*2)%9<4)car(at,k*5+i+side,.105);
      }
    }
    for(let r=15.68;r<end-.2;r+=1.11){
      const y=.37+.13*Math.sin(r+i);
      panel(sea(s,r-.57),sea(s,r+.57),.18+y/2,y,.75,0x536839);
      panel(sea(s,r-.55),sea(s,r+.55),.19+y,.132,.68,r%4<2?0x758c43:0x849f52);
    }
    const p=sea(s,15.28);
    beam(P(p,.1),P(p,2.87),.048,steel);
    const plate=(x,z,w,h,c,r)=>panel(sea(s+x-w/2,r),sea(s+x+w/2,r),z,h,.034,c);
    plate(0,2.47,.7,.76,blue,15.21);
    plate(-.15,2.47,.072,.52,pearl,15.17);
    for(const y of [2.46,2.69])plate(.011,y,.31,.063,pearl,15.17);
    plate(.15,2.58,.07,.19,pearl,15.17);
    if(i%2===0){
      const a=sea(s,30);
      beam(P(a,.1),P(a,7.4),.082,iron);
      for(let k=0;k<5;k++)beam(P(a,.11+.22*k),P(a,.33+.22*k),.148,k%2?iron:0xeeb744);
      for(const sign of [-1,1]){
        beam(P(a,7.04),P(sea(s+1.42*sign,30),7.75),.042,steel);
        panel(sea(s+1.34*sign,30),sea(s+2.1*sign,30),7.76,.126,.43,iron);
      }
    }
  });
}
function hallDetails({nearby,key,panel,beam,P}){
  whaleHalls.forEach((ring,i)=>{
    if(!nearby.has(key(...ring[0])))return;
    const {at,length,normal}=axis(ring[0],ring[1]);
    const depth=Math.max(...ring.map(normal)),foot=i<3?.14:.8;
    const high=p=>foot+(8.6-foot)*(1-Math.min(1,Math.max(0,normal(p)/depth)));
    for(const side of [.046,.954]){
      const x=length*side;
      for(let j=0;j<9;j++)panel(at(x-.045*length,-.013),at(x+.045*length,-.013),.67+.89*j,.019,.031,0x979e98);
      panel(at(x-.21,-.08),at(x+.21,-.08),3.33,.48,.19,iron);
      panel(at(x-.18,-.18),at(x+.18,-.18),3.27,.26,.042,0xffedbd);
    }
    for(let j=0;j<6;j++){
      const a=(.09+.82*j/6)*length,b=a+.82*length/6;
      panel(at(a,.34),at(b,.34),1.18,.21,.09,iron);
      for(const y of [2.43,5.22,7.7])panel(at(a,.362),at(b,.362),y,.053,.079,0x202e34);
      for(let k=0;k<5;k++){
        const x=a+(b-a)*(k+.5)/5;
        panel(at(x-.012,-.091),at(x+.012,-.091),.61,.79,.035,0x272f32);
      }
    }
    // Return the coping along both sloped side walls. Leave the landward
    // stair mouths, diamond windows and signed south corners uncovered.
    for(const j of [1,2,3,6,7,8]){
      const a=ring[j],b=ring[j+1],edge=axis(a,b);
      const v=(s,r,y)=>{const p=edge.at(s,r);return P(p,high(p)+y);};
      const len=edge.length;
      beam(v(0,-.044,-.18),v(len,-.044,-.18),.038,steel);
      for(let s=.46;s<len-.19;s+=.73){
        if(i<3&&j>=6){
          const end=Math.min(s+.69,len);
          for(let h=.28;h<high(edge.at(end,0))-1.25;h+=.56){
            if(h>1.08&&h<high(edge.at(s,0))*.64)continue;
            panel(edge.at(s,-.079),edge.at(end,-.079),h,.53,.246,
              [0x445d32,0x688449,0x7c934f][Math.floor(h+s*3)%3]);
          }
        }else if(i>=3&&s>1&&s<len-1){
          beam(v(s,.45,.07),v(s+.69,.45,.07),.14,Math.sin(s)>0?0x8da04e:0x6f8c46);
        }
      }
    }
  });
}
function court({panel,P,beam,tree}){
  // Hex tree surrounds follow the existing pits on both arms of the quay.
  for(const [x,z] of [[278,-888],[289,-828],[299,-815],[297,-843],[267,-904],
    [137,-945],[151,-949],[151,-967],[160,-974]]){
    const hex=(i,r)=>[x+r*Math.cos(i*Math.PI/3),z+r*Math.sin(i*Math.PI/3)];
    for(let i=0;i<6;i++){
      panel(hex(i,1.55),hex(i+1,1.55),.183,.142,.19,0xc0bfb6);
      panel(hex(i,1.27),hex(i+1,1.27),.166,.08,.42,0x80944e);
    }
  }
  // Pale bench edges and air slots behind the angled glass. Do not infill
  // the bright hexagonal roof openings above the centre of the passage.
  const wall=[[161,-946],[175,-950],[189,-956],[208,-945],[215,-959],[220,-970]];
  for(let k=1;k<wall.length;k++){
    const {at,length}=axis(wall[k-1],wall[k]);
    for(const y of [.33,3.58,5.75,7.32])
      panel(at(0,-.145),at(length,-.145),y,.077,.095,0x263036);
    for(let j=0;j<4;j++)panel(at(.24,-.145),at(length-.24,-.145),6.81+j*.126,.04,.1,0x707a78);
    for(let s=1.1;s<length;s+=3.23){
      panel(at(s-.18,-.2),at(s+.18,-.2),3.51,.28,.18,iron);
      panel(at(s-.112,-.2),at(s+.112,-.2),3.358,.028,.14,0xf8eac8);
    }
    if(k!==2)for(const s of [1.4,length-3.5]){
      panel(at(s,-.55),at(s+2.18,-.55),.515,.132,.55,0xcbc8bb);
      for(const off of [.26,1.92])panel(at(s+off,-.36),at(s+off,-.77),.28,.34,.14,0x868a86);
    }
  }
  // Park behind the colonnade, seen from above and from the embankment.
  for(const [x,z] of [[255,-935],[261,-941],[270,-950],[282,-943],[288,-930],[292,-919]]){
    panel([x-2.28,z],[x+2.28,z],.148,.102,3.4,0x7e974e);
    tree(x,z,.84,1.02,.17);
    for(const side of [-1,1])beam(P([x+side*.96,z+.32],.19),P([x,z],2.46),.035,0x806245);
  }
  // Retain the mapped basin cutout and the change in angle by the notch.
  for(let k=1;k<coralBank.length;k++){
    const {at,length}=axis(coralBank[k-1],coralBank[k]);
    const count=Math.ceil(length/2.4);
    for(let i=0;i<count;i++){
      const s=i*length/count,end=(i+1)*length/count;
      panel(at(s,0),at(end,0),.16,.107,.27,steel);
      beam(P(at(s,0),.18),P(at(s,0),.31),.076,iron);
      for(const y of [.32,.55,.87])beam(P(at(s,0),y),P(at(end,0),y),.011,0x809796);
    }
  }
}
export function musicBlocks(kit){
  const visible=(x,z)=>kit.nearby.has(kit.key(x,z));
  if(visible(155,-456))parking(kit);
  hallDetails(kit);
  if(visible(194,-947))court(kit);
}
