import streets from '../data/route-streets.js';
import river from '../data/preview-river.js';
import {streetPalms} from './street-palms.js?v=archwest16';

// The two small compounds west of Zhiping are low and screened, not
// three-storey retail blocks. Keep their actual perimeters and side path.
export const bankEnclosures=['77,-4383','109,-4377'];
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const jitter=x=>.5+.5*Math.sin(x*53.291);
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function basis(a,b){
  const d=len(a,b),u=(b[0]-a[0])/d,v=(b[1]-a[1])/d;
  return (t,l)=>[a[0]+u*t+v*l,a[1]+v*t-u*l];
}
export function tongmengQuay({key,group,panel,beam,P,tree,slab}){
  const pole=(p,l,h,r,c)=>beam(P(p,l),P(p,h),r,c);
  const lamp=p=>{
    pole(p,.04,.47,.137,0x343f40);
    pole(p,.47,3.98,.066,0x323a3a);
    pole(p,3.71,3.94,.22,0xeae6cf);
    for(let j=0;j<4;j++)pole(p,3.71+j*.075,3.73+j*.075,.24,0x3c4745);
    for(let j=0;j<3;j++)pole(p,3.94+j*.051,3.994+j*.051,.38-j*.113,0x343f40);
  };
  const bollard=(p,dark=false)=>{
    pole(p,.055,.62,.153,dark?0x656362:0xcac8bc);
    pole(p,.62,.67,.131,dark?0x474643:0xdad6c8);
    for(const h of [.43,.54])pole(p,h,h+.046,.157,dark?0xd0a33d:0xad9752);
  };
  // Positive offsets are inland, negative offsets face the water. Stop
  // before each crossing and leave both edges of the side ramp clear.
  const road=x=>streets.roads.find(row=>row[0]==='path'&&row.at(-1)[0].join()===x).at(-1);
  const east=road('1384.3,-4663.3').slice(-5,-2),west=road('172.2,-4355.1').slice(1);
  for(const line of [east,west]){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],at=basis(a,b),d=len(a,b);
      if(d<18)continue;
      const green=b[0]<=-99;
      for(const s of [-1.315,1.315])panel(at(.1,s),at(d-.1,s),.068,.012,.065,0xb6b2aa);
      const curb=green?2.75:2.92;
      const start=a[0]===356.5?21:1.2,end=d-(b[0]===-185?6:1.5);
      panel(at(start,curb),at(end,curb),.06,.075,.18,0xb4b0a3);
      panel(at(start,curb+.21),at(end,curb+.21),.049,.018,.24,0x787770);
      for(let t=start+3;t<end-.6;t+=13.7){
        panel(at(t,curb+.21),at(t+.56,curb+.21),.06,.018,.235,0x3f4240);
        for(let k=0;k<9;k++)panel(at(t+k*.061,curb+.093),at(t+k*.061,curb+.32),.072,.008,.015,0x898b86);
      }
      const count=Math.max(1,Math.round((end-start)/26));
      for(let j=0;j<count;j++){
        const t=start+(j+.47)*(end-start)/count;
        lamp(at(t,-1.88));
        if(line===east||green)tree(...at(t+3.4,-4.65),.77+.26*Math.cos(t*.42),1.18);
      }
      if(green){
        // April 2024, from both traffic directions. Gaps between the two
        // rows are intentional at the crosswalk and at the bridge apron.
        for(let t=4.6;t<end-5;t+=10.4){
          const n=Math.min(8,end-t);
          panel(at(t,-2.2),at(t+n,-2.2),.24,.38,1.08,0x536d35);
          for(let k=0;k<8;k++){
            const ink=[0x475d29,0x677d36,0x754d43,0x55642d][Math.floor(k/3+i+jitter(t))%4];
            const m=t+n*k/8;
            panel(at(m,-2.2),at(m+n/8,-2.2),.42,.3+.047*Math.sin(k+t),1.04,ink);
            for(let j=0;j<5;j++){
              const p=at(m+(j+.5)*n/40,-2.2+.23*Math.sin(k*7+j*3.7));
              pole(p,.43,.59+.12*jitter(k*5+j+t),.31+.08*jitter(k+j+2*t),j%2?ink:ink+0x0a0f07);
            }
          }
        }
      }
      if(line===east||b[0]>100)for(let t=start+.7;t<end;t+=4.84)bollard(at(t,2.09));
    }
  }
  // Actual OSM bank outlines. The vegetation masks inner equipment;
  // leave it unresolved. No through-connection to the water is implied.
  for(const [,ring] of streets.buildings){
    if(!bankEnclosures.includes(ring[0].map(Math.round).join()))continue;
    slab(ring,.68,0x78814c);
    for(let i=1;i<ring.length;i++){
      const a=ring[i-1],b=ring[i],n=Math.ceil(len(a,b)/1.34);
      panel(a,b,.36,.7,.21,0x488899);
      panel(a,b,.714,.08,.25,0x9badac);
      panel(a,b,1.52,.038,.045,0x667465);
      for(let k=0;k<n;k++){
        const p=mix(a,b,k/n),q=mix(a,b,(k+1)/n);
        pole(p,.73,1.52,.032,0x71786a);
        beam(P(p,.75),P(q,1.5),.012,0x879180);beam(P(q,.75),P(p,1.5),.012,0x879180);
        if((i+k)%5!==0)panel(p,q,.92,.56+.35*Math.sin(4*k+i),.62,(k+i)%2?0x577239:0x728543);
      }
    }
  }
  const bank=river.outer[0],edge=bank.slice(bank.findIndex(p=>p.join()==='-181,-4454'),bank.findIndex(p=>p.join()==='168,-4366')+1);
  let last;
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i],d=len(a,b),at=basis(a,b);
    if(b[0]<=a[0]||d>100||b[0]>168){last=null;continue;}
    for(let j=0;j<Math.ceil(d/3.45);j++){
      const p=at(d*j/Math.ceil(d/3.45),-.38);
      pole(p,.024,.64,.147,0xbfbeb2);
      pole(p,.62,.67,.163,0xd4d0c3);
      if(last){
        const mid=mix(last,p,.5);
        beam(P(last,.52),P(mid,.35),.021,0x484c48);beam(P(mid,.35),P(p,.52),.021,0x484c48);
      }
      last=p;
    }
  }
  // Shade at the inside bend, with sightlines kept open over the
  // low edge of the facilities and at both traffic islands.
  for(const [x,z,s] of [[309,-4391,.8],[301,-4384,.91],[295,-4383,1.02],[273,-4369,.83],[255,-4366,.95],
    [156,-4362,.84],[144,-4364,1.08],[122,-4363,.74],[90,-4368,.8],[53,-4381,.93],[38,-4385,1.25]])tree(x,z,s,1.21);
  // Side view from Tongmeng, April 2024. Low fans at the water's edge
  // are separate from the tall Phoenix palms in the road median.
  const fans=streetPalms({key,group,beam,P},'同盟三路南岸矮棕櫚');
  for(const [x,z,h] of [[6,-4407,2.8],[1,-4408,3.2],[-5,-4410,2.91],
    [-14,-4414,3],[-106,-4433,3.3],[-114,-4435,2.8],[-119,-4437,3.18],
    [-128,-4439,3.1],[-134,-4440,2.96],[-142,-4442,3.24]])fans.add([x,z],h);
  fans.finish();
  // Branches spreading over the promenade are carried by fixed forks,
  // never an image of a second trunk rotating through the running strip.
  for(const [x,z,w,h] of [[154,-4364,1.1,7],[133,-4367,-.6,8],[103,-4367,1,7],
    [66,-4379,.9,9],[49,-4383,-.7,7.4],[30,-4387,1,7.7],[20,-4392,-.7,9.2],
    [-8,-4399,1.4,7.3],[-19,-4403,.3,6.4],[-35,-4406,1.1,6.2],[-55,-4411,.5,8.4],
    [-72,-4415,-1,7.2],[-89,-4421,.7,7.4],[-101,-4426,-1.1,8],[-121,-4431,2.65,9.5],
    [-138,-4432,1.3,8],[-151,-4433,.7,8.2],[-168,-4436,1,6.3]]){
    const fork=P([x+w,z-.28],2.62);
    beam(P([x,z],.02),fork,.192,0x5b5143);
    for(const sign of [-1,1]){
      const p=[x+w+sign*1.44,z+sign*1.07];
      beam(fork,P(p,h*.54),.109,0x685d4e);
      tree(...p,h/8,1.32,h*.41,.5,true);
    }
  }
  // Rescue ring just west of the screened facilities.
  pole([54,-4394.3],.04,1.55,.051,0x858784);
  const arc=i=>P([54+.354*Math.cos(i*Math.PI/10),-4394.2],1.13+.354*Math.sin(i*Math.PI/10));
  for(let i=0;i<20;i++)beam(arc(i),arc(i+1),.073,i%5===0?0xf6eede:0xe36931);

  function cabinet(x,z){
    panel([x-.88,z],[x+.88,z],.19,.35,.99,0x53595a);
    for(let j=0;j<7;j++)beam(P([x-.8+j*.24,z+.498],.07),P([x-.63+j*.24,z+.498],.33),.051,0xf2bd50);
    panel([x-.79,z],[x+.79,z],1.01,1.32,.8,0xd5d3c6);
    panel([x-.85,z],[x+.85,z],1.7,.077,.86,0xa6aaa3);
    pole([x,z+.41],.38,1.65,.013,0x7a807c);
    for(let j=0;j<6;j++)for(const dx of [-.38,.38])panel([x+dx-.29,z+.4],[x+dx+.29,z+.4],.52+.047*j,.022,.023,0x757876);
  }
  cabinet(10,-4390.9);cabinet(11.9,-4390.9);cabinet(-182,-4523.1);cabinet(-180.1,-4522.8);
  // The east guard curls away from the north end of the bridge to
  // follow Hexi 1st Road. The path turns BEHIND this return, on land.
  const turn=[[-191.37,-4516.15],[-190.94,-4516.6],[-190,-4517.1],[-188.3,-4517.16],[-171,-4513.73],[-152,-4508.8]];
  for(let i=1;i<turn.length;i++){
    const a=turn[i-1],b=turn[i],n=Math.ceil(len(a,b)/2.5);
    panel(a,b,.159,.18,.36,0xacaca3);
    for(const h of [.39,.58,.77,.96,1.22])beam(P(a,h),P(b,h),h>1?.068:.028,0xe1e3de);
    for(let j=0;j<n;j++){
      for(const offset of [0,.15]){
        const q=mix(a,b,(j+offset)/n);
        pole(q,.22,1.22,.044,0xe0e1d7);
      }
    }
  }
  for(const [x,z] of [[-189,-4509.7],[-175.6,-4511.6],[-172,-4511.3],[-159,-4505.6],[-142.2,-4500.3]])tree(x,z,.75,1.1);
  // Corrugated awning across the street. Use the south face of the
  // existing building instead of erecting another volume at its corner.
  const a=[-188,-4534.87],b=[-151,-4533.84],wall=basis(a,b);
  panel(wall(0,-1.1),wall(37,-1.1),3.49,.19,2.47,0xd4d3c6);
  panel(wall(0,-2.36),wall(37,-2.36),3.33,.29,.1,0x989a8d);
  for(let j=0;j<9;j++){
    const t=j*4.06;
    panel(wall(t,-.19),wall(t+4,-.19),1.64,3.28,.21,[0x686963,0x475359,0x5b6769][j%3]);
    panel(wall(t,-.62),wall(t+.24,-.62),1.72,3.42,1.1,0xbeb8a7);
    for(const h of [1.17,2.71])panel(wall(t,-.305),wall(t+4,-.305),h,.08,.09,0xb5b1a4);
    for(let k=0;k<9;k++)panel(wall(t+k*.45,-2.4),wall(t+k*.45,-.1),3.6,.04,.06,0xafafa7);
    if(j===0||j===2||j===5){
      panel(wall(t+.8,-.45),wall(t+1.82,-.45),4.75,.79,.66,0xc8c9bf);
      for(let k=0;k<5;k++)panel(wall(t+.93,-.81),wall(t+1.68,-.81),4.51+k*.12,.04,.07,0x73766b);
    }
  }
  // North-east corner seen across Hexi 1st Rd. Continue the low,
  // pale green metal shop across its splayed corner. Keep the footprint.
  const bends=[[-193.8,-4541.9],[-192.8,-4538.9],[-190.9,-4536.4],[-187.7,-4535.2],[-151,-4533.8]];
  for(let i=1;i<bends.length;i++){
    const a=bends[i-1],b=bends[i],d=len(a,b),at=basis(a,b);
    panel(at(0,-.13),at(d,-.13),6.38,5.99,.25,0xa6b5a6);
    panel(at(0,-.21),at(d,-.21),8.95,.17,.58,0xd8d7c8);
    for(let u=0;u<d;u+=.39)panel(at(u,-.29),at(u+.036,-.29),5.07,2.77,.044,0x829686);
    for(let u=.4;u<d-1;u+=3.9){
      panel(at(u,-.36),at(u+.92,-.36),5.08,2.44,.082,0x396d66);
      panel(at(u,-.29),at(u+1.91,-.29),7.76,1.28,.12,0x565d59);
      panel(at(u,-.4),at(u+1.91,-.4),7.10,.077,.27,0xa6977b);
    }
  }
  // Terracotta upper floors and roof frames set back from the low arcade.
  for(const [x0,x1,z0,z1,base,h] of [[-187,-153,-4563,-4541,9,14.8],
    [-102,-31,-4615,-4594,9,40],[-54,-34,-4545,-4533,9,29]]){
    const r=[[x0,z0],[x1,z0],[x1,z1],[x0,z1],[x0,z0]];
    slab(r,h,0xb3a18a);
    for(let i=1;i<r.length;i++){
      const a=r[i-1],b=r[i],gaps=Math.max(2,Math.floor(len(a,b)/3.56));
      panel(a,b,(base+h)/2,h-base,.24,0xb17b59);
      for(let k=0;k<gaps;k++){
        const l=mix(a,b,(k+.16)/gaps),u=mix(a,b,(k+.77)/gaps);
        for(let y=h-2.08;y>base+.87;y-=3.2){
          panel(l,u,y,1.59,.32,0x475a5c);
          panel(l,u,y-.8,.143,.52,0xd2bc99);
        }
      }
      if(h>25)panel(a,b,h-.25,.42,.61,0x70594c);
    }
  }
  // Signal bodies do not simulate the present phase.
  for(const [x,z,dx] of [[228,-4359.8,-1],[170,-4359.5,1],[17,-4382.5,-1],[-172,-4425.8,-1],[-186,-4524.6,-1]]){
    pole([x,z],.035,5.82,.117,0xdddcd5);
    beam(P([x,z],5.78),P([x+dx*4.65,z],5.78),.083,0xc5c8c2);
    beam(P([x,z],4.97),P([x+dx*2.53,z],5.78),.045,0xb6bab6);
    const u=x+dx*4.05;
    panel([u-.62,z],[u+.62,z],5.43,.46,.38,0x363c3c);
    for(let k=-1;k<=1;k++)beam(P([u+k*.37,z-.21],5.43),P([u+k*.37,z+.21],5.43),.145,[0x754744,0x7c693b,0x3c625b][1+k]);
    panel([x,z],[x+dx*.36,z],2.59,.79,.38,0x343a3a);
  }
  for(const p of [[229,-4354],[230.1,-4355],[226.5,-4358.9],[171.4,-4358.7],[169.6,-4354.2],[-181.5,-4426.7],[-183.8,-4432.5]])bollard(p,p[1]<-4500);

  // North-bank skyline seen from Tongmeng. Approximate stepped folds of
  // the dark window bays in the gap between the mapped low buildings.
  const corners=[[50,-4499],[78,-4499],[78,-4463],[50,-4463],[50,-4499]];
  for(let i=1;i<corners.length;i++){
    const a=corners[i-1],b=corners[i],n=i%2?4:5;
    panel(a,b,27.1,54,.4,0x536368);
    for(let j=0;j<n;j++){
      const p=mix(a,b,j/n),q=mix(a,b,(j+1)/n);
      panel(p,q,26,50,j%2?.8:1.34,j%2?0x45595c:0x6b7878);
      pole(p,.04,54.4,.43,0xb2afa3);
      if(j===0||j===n-1)panel(p,mix(p,q,.39),55.6,5.1,.79,0xa9a698);
    }
    for(let y=4;y<54;y+=3.31)panel(a,b,y,.46,1.58,0xb9b6ab);
    panel(a,b,58,.7,1.5,0xb0aca0);
  }
  slab(corners,54.13,0x9c9f9c);
  // Planting on the opposite bank follows the mapped bends, not the
  // pavement on which the runner moves.
  for(const [x,z,s] of [[158,-4410,1],[139,-4415,.8],[115,-4421,1.15],[95,-4428,.9],[72,-4434,.8],
    [52,-4441,1.05],[45,-4442,.82],[6,-4451,.95],[-17,-4457,1.1],[-49,-4467,.75],[-65,-4471,.9],
    [-93,-4478,.83],[-125,-4485,1.05],[-131,-4487,1.12],[-148,-4490,.77],[-158,-4494,1.05]])tree(x,z,s,1.29);
}
