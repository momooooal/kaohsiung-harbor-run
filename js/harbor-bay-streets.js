// C5–C7 and Xinguang. Use the same frames as the track, plaza and stores.
// All optical estimates are scenery only. Never feed the tram axis to poseAt.
import {at} from './west-tram.js';
import {gymBay as shop} from './gym-shopfront.js';
import {first} from './chenggong-path.js';
import {wells} from './chenggong-lanes.js';

const south=(s,r)=>[1165+.9465*s+.3227*r,-66.1-.3227*s+.9465*r];
const screen=[[696,-8.2,1.1],[708,-10.3,1.4],[722,-7.9,1.16],[731,-10,.94],
  [771,-7,.96],[781,-10,1.32],[790,-8,1.15],[801,-7.6,1.22],[814,-8.4,1.32],
  [824,-10,1.45],[839,-7.7,1.13],[848,-8.1,1.08],[865,-7,1.24],[880,-6.8,1.1]];
const beds=[[6,20],[24,49],[72,84],[115,144]];

export function bayStreetsGround({quad,strip}){
  // A separate inner reveal in each EXISTING tree well. Don't paint the
  // cycle lane or bridge deck with a single flat overlay.
  for(const [s,r,u] of wells){
    const w=u*.86;
    quad(first(s-w,r-w),first(s-w,r+w),first(s+w,r-w),first(s+w,r+w),.114,'verge39');
  }
  // The diagonal warning hatch belongs to the road median, beyond both rails.
  const median=(s,r)=>at(s,25.8+.0043*(s-770)+r);
  for(const k of [-1,1])strip([median(967,.14*k),median(975,1.2*k),median(985,1.2*k),median(990,.14*k)],.13,'yellow',.074);
  for(let s=971;s<=986;s+=3.1){
    const w=Math.min(1.07,(s-967)*.133,(989-s)*.21);
    strip([median(s,-w),median(s+1.56,w)],.115,'yellow',.074);
  }
  // Patches of soil behind the metal fence. Keep the gate clear.
  for(const [a,b] of [[694,732],[769,799],[799,851]]){
    const bed=(s,r)=>at(s,-5.35+.006*(s-693)-r);
    quad(bed(a,.2),bed(a,4.4),bed(b,.2),bed(b,4.4),.082,'verge39');
  }
  // Retain the marked, open driveway gaps and crosswalk near Zhonghua.
  for(const [a,b] of [[14,24.7],[25,41],[42,59],[60,70]]){
    quad(shop(a,-1.93),shop(a,-.22),shop(b,-1.93),shop(b,-.22),.083,'xinguangGranite');
    strip([shop(a,-1.93),shop(b,-1.93)],.097,'slabs',.088);
    for(let s=a+.45;s<b-.85;s+=4.6){
      const grate=r=>shop(s+r,-1.76);
      strip([grate(0),grate(.74)],.19,'road',.09);
      for(let j=1;j<8;j++)strip([grate(.091*j),grate(.091*j+.036)],.18,'slabs',.095);
    }
  }
}

export function bayStreetsObjects({tree,panel,P,beam}){
  // Behind the two red gate wings. The high canopy and lower, spreading
  // limbs have different offsets, leaving gaps to see the sheds through.
  for(const [i,[s,r,h]] of screen.entries()){
    const trunk=at(s,r),fork=P(at(s+.31,r-.12),2.26*h);
    beam(P(trunk,.08),fork,.165*h,0x625440);
    for(const k of [-1,1]){
      const p=at(s+k*(1.4+.26*Math.sin(s)),r+.76*k);
      beam(fork,P(p,3.7*h),.097*h,0x69594a);
      tree(...p,h*.9,i%2?1.35:1.06,2.37*h,.5,true);
    }
    if(i%3!==2)tree(...at(s-1,r+.9),.54,1.42,.3,.5,true);
  }
  // Yellowed ceramic window returns and balcony screens above the east
  // arcade. Use its six actual bays, leaving the alley open between blocks.
  for(const [a,b] of [[770,793],[800,827]]){
    const l=(b-a)/6;
    for(const j of [1,2,4]){
      const s=a+j*l,t=s+l;
      panel(at(s,39.8),at(s+.43,39.8),1.7,3.36,.66,0x934d37);
      for(let n=0;n<6;n++){
        const y=4.22+n*3.11;
        panel(at(s+.09,39.46),at(t-.12,39.46),y+.38,.77,1.42,0xc9b6a6);
        panel(at(s+.23,39.07),at(t-.28,39.07),y+1.67,1.82,.19,n%3?0x657471:0x435b60);
        for(let i=0;i<=4;i++){
          const u=s+.23+i*(l-.51)/4;
          panel(at(u-.04,38.91),at(u+.04,38.91),y+1.67,1.9,.15,0xeee7d9);
        }
        panel(at(s+.07,39.35),at(t-.06,39.35),y+2.72,.27,1.44,0xf1e7da);
      }
    }
  }
  // Follow existing raised beds on the library side, leaving paths open.
  for(const [a,b] of beds){
    for(let t=a+1;t<b-1;t+=1.75){
      tree(...south(t,-3.29),.19+.035*Math.cos(t),1.7,.34,.5,true);
    }
  }
  // Above the neighbouring storefronts. The first row of windows, AC
  // boxes and shop doors belong to harbor-bay-details. Don't cover them.
  for(const [i,[a,b]] of [[14.2,24.7],[25.1,32.1],[33,41],[42,51.1],[51.6,59],[60,70.2]].entries()){
    const face=(u,v,r,y,h,w,c)=>panel(shop(u,r),shop(v,r),y,h,w,c);
    const col=[0xd5c8b6,0xa76047,0xaeb2ac,0xd8cdb5,0xc59983,0xc8bfa9][i];
    face(a,b,.46,7.87,3.05,1.1,col);
    face(a-.03,b+.03,-.26,6.59,.2,.98,0xede6d6);
    face(a+.27,b-.29,-.147,7.89,1.83,.22,0x415354);
    for(let k=0;k<7;k++){
      const t=a+.3+k*(b-a-.63)/6;
      face(t-.05,t+.05,-.31,7.89,1.98,.16,0xcbccc4);
    }
    face(a,b,-.3,9.22,.28,1.03,col);
    if(i%2===0){
      for(const y of [7.01,7.33,7.65,7.97,8.29,8.61])face(a+.31,a+2.53,-.45,y,.12,.31,0xc9c4b7);
    }
  }
}
