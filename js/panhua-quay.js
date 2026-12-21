import river from '../data/preview-river.js';
import streets from '../data/route-streets.js';
import {benchLevel} from './panhua-south-bank.js?v=park16';
import {streetPalms} from './street-palms.js';
import {parkShowcase} from './panhua-showcase.js';

const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

export function panhuaQuay({key,group,panel,beam,P,tree,slab}){
  const path=streets.roads.find(row=>row.at(-1)[0].join()==='1384.3,-4663.3').at(-1);
  const pole=(p,lo,hi,r,c)=>beam(P(p,lo),P(p,hi),r,c);
  // Apr 2021, on the upper walk. Positive offsets face inland. Use the
  // mapped path's tangent, including the dogleg under the stair landing.
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],d=span(a,b);
    if(a[0]>1033.2||b[0]<356||!d)continue;
    const at=(t,s)=>[a[0]+((b[0]-a[0])*t+(b[1]-a[1])*s)/d,a[1]+((b[1]-a[1])*t-(b[0]-a[0])*s)/d];
    const across=(t,l,r,w,c)=>panel(at(t,l),at(t,r),.071,.004,w,c);
    if(d<3)continue;
    const east=a[0]>681;
    for(const s of [-1.255,1.255]){
      // The park-side edge turns into the toilet path at the mapped T.
      const left=s>0&&a[0]===637.3?1.1:0;
      const right=s>0&&b[0]===637.3?2.05:0;
      panel(at(left,s),at(d-right,s),.062,.047,.09,0x969489);
    }
    if(east){
      panel(at(0,1.39),at(d,1.39),.055,.036,.17,0x807e72);
      for(let t=.62;t<d-.37;t+=7.1)
        for(let j=0;j<8;j++)across(t+j*.044,1.335,1.445,.02,0x474845);
    }
    const n=Math.ceil(d/(east?1.22:1.62));
    for(let j=1;j<n;j++)across(d*j/n,-1.21,1.21,.014,east?0x8f897e:0xa59c8b);
    for(const s of east?[-.65,0,.65]:[-.44,.44])panel(at(0,s),at(d,s),.07,.004,.011,0xa09887);
    if(east&&d>12)for(let j=0;j<Math.round(d/23);j++){
      if(a[0]<836&&a[0]>764)continue;
      // A uniform interval puts a post through the Longgu deck. Keep
      // this river-side fixture in the clear reach east of the opening.
      const setback=a[0]===681.3&&b[0]===662.7?3.2:(j+.44)*d/Math.round(d/23);
      const p=at(setback,-1.46);
      pole(p,.05,.72,.14,0xa5aaa6);pole(p,.72,4.15,.085,0x75817d);
      for(let k=0;k<4;k++)pole(p,3.68+k*.115,3.73+k*.115,.23,0xd8d5c4);
      pole(p,4.09,4.23,.39,0x686d66);
    }
  }

  // Follow the water edge, including the two low terraces. Keep the
  // existing chain at the east stair and the bridge piers clear.
  const bank=river.outer[0];
  const line=bank.slice(bank.findIndex(p=>p[0]===352&&p[1]===-4422),bank.findIndex(p=>p[0]===1040&&p[1]===-4605)+1);
  let last,t=0;
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],d=span(a,b);
    for(;t<d;t+=3.12){
      const p=lerp(a,b,t/d);
      p[0]-=.38*(b[1]-a[1])/d;p[1]+=.38*(b[0]-a[0])/d;
      const x=p[0],y=benchLevel(x);
      if((x>=805&&x<=820)||(x>667&&x<675)){last=null;continue;}
      pole(p,y,y+.55,.176,0x726f67);pole(p,y+.5,y+.57,.205,0x98978c);
      const current=P(p,y+.43);
      if(last){
        let prev=last;
        for(let k=1;k<=4;k++){
          const end=last.clone().lerp(current,k/4);end.y-=.18*Math.sin(k*Math.PI/4);
          beam(prev,end,.024,0x4e514e);prev=end;
        }
      }
      last=current;
    }
    t-=d;
  }

  // Low brick tree rings at the bend; two open shelters, not solid blocks.
  for(const [x,z,r] of [[907,-4576.4,1.35],[918,-4574.5,1.52],[928,-4572.36,1.31],
    [621,-4652.6,1.2],[610,-4648.1,1.45]]){
    const at=i=>[x+r*Math.cos(i*Math.PI/10),z+r*Math.sin(i*Math.PI/10)];
    pole([x,z],.01,.32,r,0x797150);
    for(let j=0;j<20;j++){
      panel(at(j),at(j+1),.245,.43,.27,0x98594c);
      panel(at(j),at(j+1),.46,.095,.34,0xd2bb99);
    }
    tree(x,z,1.02,1.11,.3);
  }
  for(const [x,z] of [[1004,-4571],[840,-4603]]){
    const centre=[x,z],at=(j,r)=>[x+r*Math.cos(j*Math.PI/4),z+r*Math.sin(j*Math.PI/4)];
    pole(centre,.01,.18,2.75,0xb8b6aa);
    for(let j=0;j<8;j++){
      const a=at(j,3.24),b=at(j+1,3.24);
      pole(at(j,2.43),.15,2.99,.205,0xcecabe);
      panel(a,b,2.99,.16,.175,0x7c827e);
      slab([a,b,centre,a],3.06,0xb8b9b2,p=>p===centre?1.17:0);
      beam(P(a,3.09),P(centre,4.25),.064,0x949c9a);
    }
  }
  const palms=streetPalms({key,group,beam,P},'盤花公園西段園路旁棕櫚');
  for(const [x,z,h] of [[479,-4530,6.6],[488,-4540,7.5],[498,-4549,6.3],[510,-4554,6.8],
    [488,-4523,6.4],[498,-4532,6.8],[507,-4542,7.2],[519,-4552,6.9]])palms.add([x,z],h);
  // Upper grove, seen behind the low terrace and the pair of broad stairs.
  // Park-side distances are measured on the adopted path, not the northern
  // camera lane. The openings at the gallery, slip path and shrine stay clear.
  const grove=(p,height,turn)=>{
    const [x,z]=p;
    const tip=[x+.24,z-.1],fork=height*.39;
    pole(p,.04,fork,.21,0x655642);
    for(const k of [-1,1]){
      const q=[tip[0]+1.28*k*Math.cos(turn),tip[1]+1.28*k*Math.sin(turn)];
      beam(P(p,fork-.35),P(q,fork+1.58),.122,0x645541);
      tree(...q,height*.115,1.04,fork+.56,.5,true);
    }
  };
  for(const [x,z,h] of [[635,-4654,5.5],[622,-4648,7],[596,-4640,8.8],[584,-4632,9],
    [559,-4618,9],[547,-4600,8],[565,-4599,10],[555,-4592,8],[545,-4580,9],
    [524,-4579,7.6],[521,-4572,7.9],[517,-4564,8.2],[534,-4562,9.2],
    [493,-4538,9.1],[481,-4531,10],[472,-4520,8.8],[461,-4513,9.4],
    [456,-4504,8.5],[466,-4510,9.6],[443,-4494,8.3],[437,-4485,9],
    [428,-4475,9.8],[417,-4466,8.4],[400,-4445,9.2],[391,-4438,8.4],
    [372,-4422,7.6],[359,-4400,6.5],[339,-4395,7.3],[322,-4387,7.1]])grove([x,z],h,x*.94);
  for(const [i,x] of [478,483,489,495,501,514,519,525,530].entries()){
    const z=-4526-(x-478)*.96;
    palms.add([x,z],6.3+Math.sin(i)*.68);
  }
  // The tree and chain strip by Lane 433 is across the water. Follow the
  // measured kinks of the OSM water edge. Skip Longgu and the ramp heads.
  const edge=bank.slice(bank.findIndex(p=>p[0]===1022&&p[1]===-4626),bank.findIndex(p=>p[0]===303&&p[1]===-4423)+1);
  let next=0;
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i],d=span(a,b);
    const point=(t,s)=>[a[0]+((b[0]-a[0])*t-(b[1]-a[1])*s)/d,a[1]+((b[1]-a[1])*t+(b[0]-a[0])*s)/d];
    const rail=!(a[0]<=690&&a[0]>528);
    const foot=point(0,.28),end=point(d,.28);
    panel(foot,end,.029,.075,.55,0xb7b1a0);
    if(rail){
      const n=Math.ceil(d/3.25);
      for(let j=0;j<n;j++){
        const u=j*d/n,p=point(u,.5);
        pole(p,.04,.81,.132,0xa6a198);pole(p,.81,.9,.176,0xbdb7ab);
        const mid=P(point(u+d/n/2,.5),.43);
        beam(P(p,.71),mid,.02,0x4e4d48);beam(mid,P(point(u+d/n,.5),.71),.02,0x4e4d48);
      }
    }
    for(;next<d;next+=6.4+Math.cos(next*12)){
      const q=point(next,1.52);
      if(q[0]>636&&q[0]<710)continue;
      if(q[0]>=816&&q[0]<1020&&Math.sin(q[0])>.13)palms.add(q,5.1+.85*Math.cos(q[0]));
      else tree(...q,.81+.23*Math.sin(q[0]/3),1.15);
    }
    next-=d;
  }
  palms.finish();
  for(const [x,z,s] of [[529,-4583,.81],[557,-4610,1.06],[579,-4626,1.25],[590,-4634,1.15],
    [638,-4646,.91],[430,-4486,.72],[410,-4467,.96],[371,-4421,.81],
    [358,-4486,1.28],[394,-4524,.81],[423,-4552,1.08],[454,-4587,.98],[473,-4607,.87],
    [487,-4624,1.22],[515,-4652,1.07],[549,-4686,1.25],[592,-4705,1.3]])tree(x,z,s,1.2);

  // Abstract silhouettes inside the existing glass, not replicas of a
  // changing exhibition. Reuse its plinth and local axes.
  const [a,b,c,d]=parkShowcase;
  for(const [s,v,h,r,ink] of [[.41,.41,.66,.19,0x366f77],[.51,.55,1.1,.24,0xc79667],[.60,.43,.81,.21,0x7f554a]]){
    const q=lerp(lerp(a,b,s),lerp(d,c,s),v);
    for(let i=0;i<10;i++)pole(q,.6+h*i/10,.6+h*(i+1)/10,r*(.47+.6*Math.sin(.26*(i+2))),ink);
    pole(q,.6+h,.64+h,r*.69,0xe0cca8);
  }
}
