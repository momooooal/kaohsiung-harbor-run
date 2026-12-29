import {c9Point as c9} from './c9-passenger-walk.js';
import {edgeTools} from './library-turn.js';
import {trackside} from './whale-trackside.js';

// The first 234 m of the mapped path curve away from C9. Use the same
// vertices as whale-trackside with mitred edges so the verge and paint
// meet at the bends. Positive offsets face the railway, not the port.
const spine=trackside.before.slice(0,13);
const distance=[0],normal=[];
for(let i=1;i<spine.length;i++){
  const dx=spine[i][0]-spine[i-1][0],dz=spine[i][1]-spine[i-1][1],d=Math.hypot(dx,dz);
  distance.push(distance[i-1]+d);normal.push([-dz/d,dx/d]);
}
const right=spine.map((p,i)=>{
  const [a,b]=normal[i-1]??normal[i],[c,d]=normal[i]??normal[i-1];
  const k=1/(1+a*c+b*d);return [(a+c)*k,(b+d)*k];
});
function bend(s,r){
  let i=1;while(i<distance.length-1&&distance[i]<s)i++;
  const t=(s-distance[i-1])/(distance[i]-distance[i-1]);
  const p=(j,k)=>spine[j][k]+right[j][k]*r;
  return [0,1].map(k=>p(i-1,k)*(1-t)+p(i,k)*t);
}
const open=[[0,13.9],[25.6,112],[132,229.3]];
function pieces(a,b,draw){
  for(const s of distance)if(s>a&&s<b){draw(a,s);a=s;}
  draw(a,b);
}

export function terminalPavingBend(quad,strip,harbor=false){
  // CIHM0ogKEICAgIC91p6f2wE, ...p7O0wE, ...p7qPA (2024-03).
  // Route and port visit meet at the southeast landing. Leave both
  // ramp ends and the marked access through the garden exposed.
  const tile=(a,b,v,w,y,m)=>quad(c9(a,v),c9(a,w),c9(b,v),c9(b,w),y,m);
  tile(-55,.2,3.27,11.65,.131,'slabs');
  tile(-60,-55,3.27,10.6,.131,'slabs');
  tile(-66,-60,.02,6.48,.131,'slabs');
  tile(-61.9,-54,-.16,3.27,.131,'slabs');
  tile(-52,-11,3.37,5.27,.137,'grass');
  tile(-50,-11,5.27,5.47,.141,'quayApron');
  tile(-56,-39,11.65,22.7,.127,'grass');
  for(let u=-52;u<-12;u+=2.05)tile(u,u+.035,5.5,11.65,.134,'gravel');
  strip([[15,.66],[12.2,1.32],[10.4,3.1],[8.4,4.2],[3,6.1],[-6.46,6.76]].map(p=>c9(...p)),2.5,'slabs',.133);
  for(const v of [-.05,-5.33]){
    for(let k=0;k<3;k++)tile(-53,-1,v+.08+k*.072,v+.119+k*.072,.342,'yellow');
  }
  // Broad asphalt pier behind the kerb. No surface extends into the bay.
  quad([73,-386],[151,-348],[13,-261],[126,-205],.055,'road');
  quad([151,-348],[168,-317],[126,-205],[205,-249],.055,'road');
  quad([126,-205],[205,-249],[194,-176],[249,-220],.055,'road');
  strip([[72,-342],[126,-316],[149,-324]],.12,'line',.059);
  strip([[129,-202],[178,-301]],.12,'line',.059);
  const row=(a,b,r,t,h,m)=>pieces(a,b,(s,u)=>quad(bend(s,r),bend(s,t),bend(u,r),bend(u,t),h,m));
  const end=distance.at(-1);
  row(0,end,-4.69,-1.06,.097,'road');
  for(const r of [-4.5,-1.33])row(1,end-2,r,r+.097,.102,'line');
  row(0,end,-1.06,1.12,.105,harbor?'c9Grey':'slabs');
  // i-FrgFAPx40Wpx6anR3OoA to wIr9MQ_YVa5KY7bgieEGzw (2025-11).
  // The coloured blocks stop at both drive openings. Keep a continuous
  // footway distinct from the uncoloured asphalt on the port side.
  for(const [a,b] of open){
    row(a,b,1.12,2.59,.092,'grass');
    row(a,b,1.12,1.26,.10,'quayApron');
    for(let i=0;a+i*.72<b;i++)for(let k=i%2;k<3;k+=2)
      row(a+i*.72,Math.min(b,a+i*.72+.71),-1.05+k*.72,-.34+k*.72,.108,harbor?'c9Rose':'brick');
    if(harbor){
      // The narrow black/yellow curb faces the parking apron. Don't run
      // it through either of the two driveways or over the footway.
      for(let j=0;a+j*1.36<b;j++)
        row(a+j*1.36,Math.min(b,a+j*1.36+1.36),-4.79,-4.56,.109,j%2?'road':'yellow');
    }
  }
  for(const [a,b] of [[13.9,25.6],[112,132]]){
    row(a,b,-4.75,2.6,.111,'brick');
    for(const d of [a+.36,b-.49])row(d,d+.13,-4.65,1.22,.114,'line');
  }
  // Measured outer track w224342035 sampled on the same normals.
  // Leave the two flush crossings and the platform approaches clear.
  const edge=[[0,6.1],[19.7,5.2],[47.9,6],[65,6.9],[85,9.4],[95,11.2],
    [110,9.6],[122,10.2],[135,9.3],[155.7,7.6],[171.7,7.2],[193,7.6],[218,8.4],[end,9.1]];
  const outer=s=>{
    const i=edge.findIndex(([d])=>d>=s);
    if(i<1)return edge[i===0?0:edge.length-1][1]+1.34;
    const [a,r]=edge[i-1],[b,t]=edge[i];
    return r+(t-r)*(s-a)/(b-a)+1.34;
  };
  for(const [lo,hi] of open){
    const cuts=[lo,...edge.map(([s])=>s).filter(s=>s>lo&&s<hi),hi];
    for(let i=1;i<cuts.length;i++)pieces(cuts[i-1],cuts[i],(a,b)=>
      quad(bend(a,1.26),bend(a,outer(a)),bend(b,1.26),bend(b,outer(b)),.095,'grass'));
  }
  // Paved area continues right up to the light kerb of the cycle strip.
  for(const [s,t,w] of [[1,75,14],[75,94.9,23],[94.9,194,29],[194,224,17]])
    row(s,t,-w,-4.69,.064,'road');
  // Clear access towards the waterfront before the next stretch of hedge.
  row(208,end-2,-12,-4.7,.076,'road');
}

// Approximate fittings, in the station and track frames respectively.
const shell=0xe0e2dc,iron=0x474e51,steel=0x929b9b;
export function terminalBend(kit){
  const {panel,beam,P,tree}=kit;
  const {face,post,bed,grate}=edgeTools(kit);
  const side=face(c9),front=face(bend);
  function cabinet(at,u,v,h,color){
    const f=face(at);
    f(u-.61,u+.61,v,.219,.20,.83,steel);
    f(u-.52,u+.52,v,.31+h/2,h,.66,color);
    f(u-.56,u+.56,v,h+.34,.075,.76,0xc9cdc3);
    for(const k of [-1,1]){
      f(u-.016,u+.016,v+k*.332,.31+h/2,h,.021,steel);
      for(let j=0;j<4;j++)f(u+.09,u+.43,v+k*.338,h+.11-j*.055,.023,.015,iron);
    }
  }
  // Paired seats, stakes and cabinets stay on the edge of the garden,
  // not in the walk to the taxi crossing or inside either boarding lane.
  for(const u of [-14.4,-23.5,-32.4,-42.8,-49.3]){
    grate(c9,u,4.19,1.21);
    for(const k of [-1,1])beam(P(c9(u+k*.84,4.34),.17),P(c9(u,4.19),2.4),.045,0x876846);
  }
  for(const u of [-18.5,-31,-44]){
    side(u-1.55,u+1.55,11.03,.58,.16,.79,0xc7c7bd);
    side(u-1.33,u+1.33,11.03,.355,.36,.57,0x858989);
  }
  cabinet(c9,-37,4.4,1.34,shell);cabinet(c9,-38.25,4.4,1.34,shell);
  for(const [u,v] of [[-42,16.7],[-48,18.2],[-51.4,13.9]])tree(...c9(u,v),1.04,1.14);
  // The white trim is part of the existing C9 canopies. The braces and
  // railings are on the backs, with the passenger opening at each end.
  for(const v of [3.21,-8.76]){
    for(const [a,b] of [[-53.8,-32.8],[-10.3,-.5]]){
      for(const y of [.73,1.36])side(a,b,v,y,.068,.069,shell);
      for(let s=a;s<b;s+=1.48)post(c9(s,v),1.36,.034,steel,.34);
    }
  }
  for(const [a,b] of open){
    pieces(a,b,(x,y)=>{
      const narrow=x<48||x>=132&&x<193;
      const from=x===132?142.7:x;
      if(y>from)bed(bend,from,y,narrow?1.38:1.74,narrow ? .39 : .8,.56);
      if(y-x<.2)return;
      front(x,y,-4.78,.205,.245,.27,0xb6b5a9);
    });
    for(let s=a+.55;s<b-.68;s+=5.16){
      front(s,s+.85,-4.76,.215,.2,.299,0x393d3b);
      front(s+.08,s+.36,-4.75,.215,.2,.303,0xefbb31);
    }
  }
  for(const s of [9,37,59,89,108,142,166,188,210,227]){
    const p=bend(s,-4.94);
    post(p,3.64,.067,shell);post(p,.32,.136,steel);
    for(const k of [-1,1])beam(P(p,3.48),P(bend(s+k*.43,-4.94),4.24),.043,shell);
    front(s-.48,s+.48,-4.94,4.25,.095,.5,0xe6e7df);
  }
  // WOrhI4IiDcmW2jZKkp6hLw (2025-11), view back from the far side.
  for(const s of [106,135]){
    post(bend(s,2.11),4.94,.095,iron);
    for(let k=0;k<4;k++)post(bend(s,2.11),.44+k*.41,.101,0xf2bd35,.23+k*.41);
    front(s-.22,s+.22,2.11,3.5,1.13,.41,iron);
    for(let k=0;k<3;k++)beam(P(bend(s-.22,2.11),3.86-k*.35),P(bend(s-.29,2.11),3.86-k*.35),.125,0x202729);
  }
  for(let k=0;k<5;k++)cabinet(bend,136.5+k*1.28,1.82,k?1.39:1.92,k?shell:0x536f60);
  for(const s of [229.4,237.7]){
    for(const r of [-3.24,-1.84]){
      for(const d of [s-.55,s+.55])post(bend(d,r),.77,.045,iron);
      front(s-.55,s+.55,r,.77,.085,.086,iron);
    }
  }
}
