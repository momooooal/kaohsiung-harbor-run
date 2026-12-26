// C9 across Haibian Road and the open apron towards Glory Pier.
// khh.travel/image/55884/1920x1080/, June 2026 Haibian/Lingnan approach,
// November 2025 reverse view of the bend. Sizes, lot occupancy and the
// service craft are illustrative. No routing or platform changes.
import {c9Point as at} from './c9-passenger-walk.js';
import {trackside} from './whale-trackside.js';
import {parkedVehicles} from './harbor-south-details.js?v=bay26';

const white=0xe9e9de,steel=0x8b9799,iron=0x414d52,dark=0x283232,gold=0xeeb635;
function arm([x,z],[u,v]){
  const len=Math.hypot(u-x,v-z),a=(u-x)/len,b=(v-z)/len;
  return (s,n)=>[x+a*s-b*n,z+b*s+a*n];
}
// The two front rows already have white bay dividers in port-east-walk.
const first=arm([291.87,-228.63],[250.74,-248.67]);
const second=arm([250.74,-248.67],[224.86,-282.84]);
const rows=[[first,6,8.07,13,[0,2,3,6,8,9,10,12]],[second,6,8.07,12,[1,3,6,7,11]],
  [at,-147,-50,17,[0,1,4,6,8,10,11,13,15]],[at,-174,-66,27,[1,3,7,12,15,18,22,24]],
  [at,-153,-115,20,[0,4,8,11,12,17]],[at,-145,-128,17,[2,5,10,14]]];
export function terminalGround({quad,strip}){
  const mark=(a,r,b,t,w=.115,c='line',h=.079)=>strip([at(a,r),at(b,t)],w,c,h);
  const base=(a,b,l,r,h,type)=>quad(at(a,l),at(a,r),at(b,l),at(b,r),h,type);
  for(const [p,s,n,count] of rows){
    if(p!==at)continue;
    mark(s,n-2.56,s+2.6*count,n-2.56,.093);
    for(let j=0;j<=count;j++)mark(s+j*2.6,n-2.56,s+j*2.6,n+2.56,.09);
  }
  // The paired carriageways converge at the junction. No paint on the
  // crossing through the platform or on either track.
  for(const x of [-86.9,-75.9]){
    base(x-3.33,x+3.33,-147,-35,.059,'road');
    for(const d of [-3.17,3.17])mark(x+d,-146,x+d,-36,.11,'line');
    for(let s=-49;s>-142;s-=9)mark(x,s,x,s-3,.13);
  }
  for(const [x,u] of [[-90.27,-89.63],[-72.41,-72.07]])mark(x,-36,u,-143,.143,'parkCurbRed');
  mark(-90.05,-36.43,-83.67,-36.43,.4);
  mark(-99.65,-22.3,-99.65,-19.87,.33);
  mark(-59,-20.11,-59,-15.99,.34);
  // Right turn into Haibian Road, seen from the median.
  for(const [x,r,u,t] of [[-88.35,-47,-88.35,-41.86],[-88.35,-41.86,-89.24,-41.08],
    [-89.24,-41.08,-90.49,-41.08],[-90.49,-41.08,-89.69,-41.68],[-90.49,-41.08,-89.69,-40.48],
    [-85.01,-47,-85.01,-40.12],[-85.01,-40.12,-85.58,-41.33],[-85.01,-40.12,-84.44,-41.33]])
    mark(x,r,u,t,.21);
  for(const x of [-89.93,-72.72])for(let i=0;i<7;i++)mark(x-i*.92,-34,x-i*.92,-31,.434);
  // Fine white service-lane stripes stop on the asphalt apron.
  for(const n of [38,44,57])mark(-346,n,-174,n,.124,'line',.071);
  for(let s=-337;s<-197;s+=8.4)mark(s,41,s+3.34,41,.113,'line',.073);
  for(let s=-340;s<-189;s+=5.6)mark(s,57,s+4.55,50,.134,'yellow',.072);
  for(let s=-298;s<-192;s+=11)mark(s,26,s+4.13,26,.147,'line',.07);
}

function tools({P,panel,beam},p){
  const wall=(s,u,n,h,y,w,c)=>panel(p(s,n),p(u,n),h,y,w,c);
  const rod=(s,n,y,x,t,h,r,c)=>beam(P(p(s,n),y),P(p(x,t),h),r,c);
  const post=(s,n,base,h,r,c)=>rod(s,n,base,s,n,h,r,c);
  return {wall,rod,post};
}
function lot(kit){
  const {car}=parkedVehicles(kit);
  for(const [p,s,n,count,slots] of rows){
    const {wall}=tools(kit,p);
    for(const [i,d] of slots.entries()){
      const a=s+2.6*d+1.3;
      car((x,z)=>p(a+z,n+(i%3?x:-x)),i+d+count,.063);
    }
    for(let i=0;i<count;i++){
      const x=s+2.6*i+1.3;
      for(const a of [-.64,.64])wall(x+a-.28,x+a+.28,n+2.13,.127,.14,.17,0x969587);
    }
  }
  const {wall,post,rod}=tools(kit,at);
  for(const [s,r] of [[-102,-39],[-132,-44],[-164,-58],[-180,-73],[-100,-96],[-147,-86],[-137,-108],[-161,-124]]){
    post(s,r,.07,.57,.186,iron);
    post(s,r,.54,7.7,.109,white);
    for(const t of [-1,1]){
      rod(s,r,7.39,s+1.13*t,r,7.92,.052,white);
      wall(s+.97*t,s+1.8*t,r,7.91,.17,.39,steel);
      wall(s+1.06*t,s+1.7*t,r,7.81,.051,.34,white);
    }
  }
  // Keep the empty lawn across from the station. Both rows terminate
  // before the transverse return of the pavement.
  for(const x of [-93.4,-69.46]){
    for(let n=-45;n>-139;n-=11.85){
      kit.tree(...at(x,n),.74+.08*Math.sin(n),.87,.12);
      wall(x-.76,x+.76,n,.164,.167,1.63,0x858955);
      for(const k of [-1,1])rod(x,n+k*.73,.23,x,n,1.91,.039,0x826549);
    }
  }
  for(const x of [-57,-43,-28,-13,4,20,35,51]){
    kit.tree(...at(x,-125),.72+.12*Math.cos(x),1.12,.057);
  }
  // Raised islands between the two parallel streets, clear of crossings.
  for(const [a,b] of [[-141,-94],[-89,-53],[-49,-38]]){
    kit.panel(at(-81.14,a),at(-81.14,b),.152,.18,3.34,0xc4bfae);
    kit.panel(at(-81.14,a+.27),at(-81.14,b-.27),.255,.118,2.91,0x849350);
    for(let n=a+2.5;n<b-2;n+=8.2)kit.tree(...at(-81.14,n),.92,.85,.27);
  }
}
function signal(kit,p){
  const {wall,rod,post}=tools(kit,p);
  post(0,0,.063,6.92,.108,steel);
  for(let i=0;i<8;i++)post(0,0,.12+i*.19,.31+i*.19,.127,i%2?dark:gold);
  rod(0,0,5.89,0,5.82,5.89,.071,iron);
  rod(0,0,6.86,0,5.46,5.89,.021,iron);
  for(const n of [4.3,5.23])post(0,n,5.36,5.89,.039,steel);
  kit.panel(p(0,4.08),p(0,5.5),5.24,.534,.27,dark);
  for(const d of [-1,0,1]){
    const n=4.79+d*.44;
    rod(-.13,n,5.24,-.35,n,5.24,.193,iron);
    rod(-.35,n,5.24,-.384,n,5.24,.155,d===1?0xbb5040:0x243639);
  }
  // The pedestrian light turns across the approach and has its own visor.
  wall(0,.44,0,2.62,.76,.29,dark);
  wall(-.05,.49,.13,3,.05,.52,iron);
  wall(.04,.4,.161,2.46,.327,.066,0x087254);
  post(.22,.21,2.523,2.593,.042,0xa3ed96);
  for(const side of [-1,1])rod(.22,.21,2.45,.22+side*.089,.21,2.365,.024,0xa3ed96);
  post(.22,.21,2.43,2.543,.029,0xa3ed96);
  rod(.13,.21,2.46,.26,.21,2.51,.018,0xa3ed96);
}
function station(kit){
  const {wall,rod,post}=tools(kit,at);
  signal(kit,(s,n)=>at(-59.83-s,-14.49-n));
  signal(kit,(s,n)=>at(-97.4+s,-24.92+n));
  signal(kit,(s,n)=>at(-92.08+n,-35.77-s));
  for(const [x,n] of [[-57.18,-13.7],[-101,-24.28],[-69.95,-42.2]]){
    post(x,n,.075,2.97,.052,steel);
    for(let i=-6;i<=6;i++){
      const len=.56-.08*Math.abs(i);
      wall(x-len,x+len,n,2.87+i*.081,.089,.09,dark);
      wall(x-len+.046,x+len-.046,n+.054,2.87+i*.081,.084,.032,gold);
    }
    post(x,n+.092,2.68,3.14,.042,dark);
    rod(x,n+.1,2.56,x,n+.1,2.625,.043,dark);
  }
  // Street-facing edges of the two existing tilted white platform
  // screens. Keep the open boarding faces and all four ramps unaltered.
  for(const [s,n,dir] of [[-35.3,-8.48,-1],[-31.81,2.98,1]]){
    const a=s+4.76,b=s+13.55;
    rod(a,n,.41,s+.75,n,3.37,.117,white);
    rod(b,n,.41,s+18.51,n,3.37,.115,white);
    wall(s+.36,s+19.64,n,3.38,.147,.23,white);
    for(let i=0;i<4;i++){
      const x=s+5.14+i*2.22;
      wall(x,x+1.89,n+.079*dir,1.87,1.37,.05,0x899ea1);
      wall(x+.05,x+1.83,n+.114*dir,1.86,1.22,.034,0xd6dcd6);
      wall(x+.05,x+1.83,n+.15*dir,2.38,.108,.046,0x637d59);
    }
  }
  for(const [a,b,n] of [[-133,-100,-12.31],[-52,-9,-10.45],[14,61,-10.22]]){
    wall(a,b,n,.39,.61,.78,0x637849);
    for(let s=a+.2;s<b-.74;s+=.94){
      wall(s,s+.94,n,.69,.1+.076*Math.sin(s),.79,0x849541);
      if(Math.sin(8*s)>.51)wall(s+.19,s+.48,n,.792,.105,.39,0xaf4b43);
    }
    for(let s=a+5;s<b-1;s+=19){
      post(s,n,.13,6.6,.078,white);
      rod(s,n,6.23,s,n-1.47,6.89,.058,white);
      kit.panel(at(s,n-1.23),at(s,n-2.04),6.88,.16,.32,white);
    }
  }
}

// The apron stops at the surveyed shore, 125 m from the C9 origin.
// Retain the open asphalt in the foreground, including both driveway axes.
function apron(kit){
  const {wall,rod,post}=tools(kit,at);
  for(let s=-364;s<-142;s+=7.8){
    wall(s,s+7.6,123.88,.23,.33,1.4,0x9a988a);
    wall(s,s+7.6,123.17,.31,.18,.17,0xd6ac53);
    post(s+1,124.14,.28,.93,.27,iron);
    wall(s+.47,s+1.53,124.14,.92,.196,.52,iron);
  }
  for(const s of [-351,-309,-261,-206,-156]){
    post(s,63,.06,.77,.47,0xb4b8ae);
    post(s,63,.71,14.33,.197,steel);
    wall(s-2.13,s+2.13,63,14.2,.19,.33,iron);
    for(const d of [-1.56,-.53,.53,1.56]){
      wall(s+d-.43,s+d+.43,63,14.61,.78,.49,iron);
      wall(s+d-.38,s+d+.38,62.72,14.62,.61,.103,white);
    }
    for(const d of [-1.71,1.71])rod(s,63,12.67,s+d,63,14.2,.076,iron);
  }
  // Two small working craft alongside, with open decks and pilot houses.
  for(const [x,n,paint] of [[-290,133,0x365661],[-212,135.4,0x437969]]){
    for(const side of [-1,1]){
      wall(x-15,x+11,n+4.12*side,1.17,2.84,.31,paint);
      kit.panel(at(x+11,n+4.12*side),at(x+16,n),1.24,2.9,.39,paint);
      wall(x-15,x+11,n+4.12*side,2.56,.27,.49,dark);
      for(let i=-14;i<11;i+=2.44)post(x+i,n+4.12*side,2.62,3.58,.055,white);
      wall(x-14,x+11,n+4.12*side,3.53,.087,.085,white);
      wall(x-.3,x+8,n+side*2.62,5.03,1.67,.31,0x324654);
      for(let i=0;i<8;i+=1.46)post(x+i,n+side*2.87,4.16,5.94,.098,white);
    }
    wall(x-15,x+11,n,1.14,2.7,8.13,paint);
    wall(x-9,x+8,n,3.51,2.07,5.24,white);
    wall(x-.52,x+8,n,5.04,2.14,5.17,white);
    wall(x-1.1,x+8.58,n,6.17,.34,6.27,white);
    post(x+2,n,6.32,11.54,.137,white);
    wall(x+1,x+3,n,9.86,.21,.31,steel);
    post(x-6,n,4.44,7.46,.73,paint);
    post(x-6,n,7.45,7.93,.75,iron);
    for(const t of [-1,1])rod(x+t*10,n-4.09,2.68,x+t*16,124,.87,.081,0x8b7756);
  }
}
function verge(kit){
  // The existing kerb bends with the same 13 path vertices. Place
  // flowering gaps above its low hedge, never over a rail or a crossing.
  let distance=0;
  for(let i=1;i<13;i++){
    const a=trackside.before[i-1],b=trackside.before[i],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const p=arm(a,b),{wall,post}=tools(kit,p);
    for(let s=2.21;s<len-.71;s+=1.32){
      const d=distance+s;
      if(d<74||d>110&&d<194||d>227)continue;
      const n=d<48||d>=132&&d<193?1.88:1.96;
      wall(s,s+.66,n,.39,.61,.394,0x617b41);
      wall(s,s+.66,n,.691,.136+.05*Math.sin(d),.36,0x7e9847);
      if(Math.sin(d*.71)>.27)for(const t of [0,.26,.38]){
        post(s+.13+t,n+.088*Math.cos(d+t*8),.735,.82+.046*Math.cos(d+t),.08,0xaf4f46);
      }
    }
    distance+=len;
  }
}
export function terminalBlocks(kit){
  const seen=(x,n)=>kit.nearby.has(kit.key(...at(x,n)));
  if(seen(-122,-65))lot(kit);
  if(seen(-35,-3))station(kit);
  if(seen(-260,66))apron(kit);
  if(seen(-177,-22))verge(kit);
}
