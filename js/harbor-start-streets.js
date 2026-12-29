// Independent Zhongshan axis. Positive offsets face the school, not the
// camera in the scooter lane. No changes to R7 doorways or the C3 detour.
import {zhongshanPoint as Z} from '../data/shihjia-zhongshan-walk.js';

const islands=[[-235,-196,-10.6],[-159,-51,-10.9],[-44,-12,-10.95],
  [28,127,-10.35],[579,701,-36.8],[714,835,-37.8],[841,909,-38.6]];
const beds=[[-130,-114,10.8],[-111,-90,10.9],[-85,-71,11.6],
  [48,66,1.1],[70,91,.93],[95,108,.72],[113,123,.57]];
const meadow=[[566,-1.12,44],[610,-.94,45],[655,-.59,46],[704,-.27,46],
  [707,-.28,45],[721,-1.38,43],[798,-1.94,44],[869,-2.55,44],[906,-2.86,42]];
const mall=(s,r)=>[1867.77671-.94074*s-.3391*r,1476.618675+.3391*s-.94074*r];

export function startStreetsGround({quad,strip}){
  const ribbon=(p,w,h,material)=>strip(p.map(a=>Z(...a)),w,material,h);
  const span=(a,b,r,t,h,material)=>quad(Z(a,r),Z(a,t),Z(b,r),Z(b,t),h,material);
  // Yellow cross hatch at the school drive, before R7-4.
  ribbon([[-194,-12],[-161,-12],[-161,-.5],[-194,-.5],[-194,-12]],.13,.079,'yellow');
  for(let j=0;j<2;j++)for(let s=-204;s< -161;s+=4.6){
    const a=Math.max(s,-194),b=Math.min(s+11.5,-161),r=t=>j?-12+(t-s):-.5-(t-s);
    ribbon([[a,r(a)],[b,r(b)]],.098,.078,'yellow');
  }
  for(const [a,b,r] of islands){
    const half=r<-30?1.65:1.24;
    const ends=[[a,.16],[a+.9,half],[b-.9,half],[b,.16]];
    for(let i=1;i<ends.length;i++){
      const [s,w]=ends[i-1],[t,v]=ends[i];
      quad(Z(s,r-w),Z(s,r+w),Z(t,r-v),Z(t,r+v),.098,'verge39');
    }
    for(const k of [-1,1])ribbon(ends.map(([s,w])=>[s,r+k*w]),.18,.105,'slabs');
  }
  // Board from the inset bay. The clear walk behind it continues to R7-1.
  span(-82,-42,1.85,5.8,.097,'zhongshanPavers');
  ribbon([[-85,-.03],[-75,1.82],[-47,1.83],[-40,.08]],.18,.102,'slabs');
  ribbon([[-117,-.08],[-85,-.08],[-75,1.76]],.105,.103,'parkCurbRed');
  for(let i=-74;i< -48;i+=4.5)ribbon([[i,-1.7],[i+2.4,-1.7]],.15,.093,'line');
  for(const [a,b,r] of beds)span(a,b,r-1,r+1,.102,'verge39');
  const walk=[[36,2.8,8.15],[66,2.39,8.05],[91,2.17,8.19],[117,1.84,8.3],[126,2.1,8.32],[132,5.1,8.32]];
  for(let i=1;i<walk.length;i++){
    const [s,r,w]=walk[i-1],[t,v,d]=walk[i];
    quad(Z(s,r),Z(s,w),Z(t,v),Z(t,d),.099,'zhongshanPavers');
  }
  // Remove the duplicate path through the grass. Carry the two existing
  // transverse park paths across the corrected lawn, preserving their bends.
  for(let i=1;i<meadow.length;i++){
    const [s,r,w]=meadow[i-1],[t,v,d]=meadow[i];
    quad(Z(s,r),Z(s,w),Z(t,v),Z(t,d),.095,'verge39');
  }
  ribbon([[565,.8],[570,6.6],[579,14],[590,20],[608,26],[633,31]],2.05,.098,'path');
  ribbon([[707,-.3],[708,6],[707.8,14],[707.3,19.4]],2.25,.099,'path');
  const concrete=[[566,-4.58],[704,-3.65],[909,-5.35]];
  ribbon(concrete,.33,.098,'slabs');
  ribbon(concrete.map(([s,r])=>[s,r-.18]),.088,.099,'parkCurbRed');
  // The drains follow the drop-off recess. Stop at the entrance axis.
  for(const pts of [[[5,-22.8],[95,-22.8],[110,-23],[128,-32.5],[144,-32.5]],
    [[177,-32.5],[192,-32.5],[211,-23],[307,-23]]]){
    strip(pts.map(p=>mall(...p)),.24,'slabs',.094);
    strip(pts.map(([s,r])=>mall(s,r+.14)),.056,'road',.095);
  }
}

export function startStreetsObjects({panel,beam,P,tree}){
  const edge=(a,b,r,y,h,w,t)=>panel(Z(a,r),Z(b,r),y,h,w,t);
  for(const [a,b,r] of islands){
    for(let s=a+1.4;s<b-1.4;s+=6.7){
      const t=Math.min(s+6.55,b-1.1);
      edge(s,t,r,.3,.41,1.65,0x466123);
      edge(s,t,r,.51,.08,1.59,Math.floor(s)%2?0x819742:0x71893e);
    }
    for(let s=a+4;s<b-2;s+=10.1+.65*Math.sin(s))tree(...Z(s,r),.94+.16*Math.sin(s),1.13);
  }
  for(const [a,b,r] of beds){
    edge(a,b,r,.22,.25,1.7,0x526c32);
    for(let s=a+.25;s<b-.2;s+=1.32)
      edge(s,Math.min(s+1.27,b),r,.4,.21+.09*Math.cos(s),1.53,0x718c37);
  }
  // Open-front stop and sign case between the two exits.
  for(const s of [-65,-62,-59]){
    beam(P(Z(s,3.91),.1),P(Z(s,3.91),2.69),.071,0x586163);
    panel(Z(s,2.15),Z(s,4.2),2.58,.102,.125,0x495358);
  }
  edge(-65.43,-58.6,3.23,2.72,.14,2.14,0x758683);
  edge(-65.43,-58.6,2.17,2.64,.12,.08,0xc7c9c2);
  edge(-65,-64.86,3.2,1.28,2.25,1.62,0x506063);
  edge(-65.04,-65.01,3.2,1.32,1.91,1.44,0xdad8b9);
  edge(-63.94,-59.33,3.49,.57,.11,.52,0x869195);
  for(const s of [-63.58,-61.68,-59.59])edge(s,s+.12,3.52,.32,.51,.41,0x414745);
  for(const s of [-136,-109,-86,-46,-34,103,132,576,628,730,804,879]){
    const r=s<0?-.05:s<200?.28:s<704?-4.58+(s-566)*.00674:-3.65-(s-704)*.0083;
    edge(s,s+.84,r-.42,.083,.018,.54,0x383d3c);
    for(let j=0;j<10;j++)edge(s+.035+.082*j,s+.063+.082*j,r-.42,.096,.015,.49,0x82867e);
  }
  for(const [s,r] of [[582,21],[606,19],[642,22],[670,21],[687,25],[726,24],[749,23],[790,25],[826,24],[869,25],[895,23]]){
    tree(...Z(s,r),.52+.09*Math.cos(s),1.13);
  }
}
