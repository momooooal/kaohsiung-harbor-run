import streets from '../data/route-streets.js';
import river from '../data/preview-river.js';
import {streetPalms} from './street-palms.js';

// South path, facing SW. Distances along the mapped strip with positive
// lateral offsets towards the park. Never use the northern camera track.
const line=streets.roads.find(a=>a.at(-1)[0].join()==='1384.3,-4663.3').at(-1);
const axis=line.slice(line.findIndex(p=>p[0]===1167.7&&p[1]===-4677.9));
function along(points){
  const edges=[];let chain=0;
  for(const [i,[x,z]] of points.slice(1).entries()){
    const [a,b]=points[i],d=Math.hypot(x-a,z-b);
    if(d)edges.push({a,b,dx:(x-a)/d,dz:(z-b)/d,start:chain,end:chain+d});
    chain+=d;
  }
  return (t,s=0)=>{
    const {a,b,dx,dz,start}=edges.find(e=>t<=e.end)||edges.at(-1);
    return [a+dx*(t-start)+s*dz,b+dz*(t-start)-s*dx];
  };
}
export function lakeBankWalk({key,group,panel,beam,P,tree,slab}){
  const at=along(axis);
  const line=(s,t,o,y,h,w,color)=>panel(at(s,o),at(t,o),y,h,w,color);
  const post=(p,h,r,c,b=.06)=>beam(P(p,b),P(p,h),r,c);
  // Apr 2021 ground sequence. There is a dark asphalt throat next to the
  // timber shelter before the rectangular concrete panels begin.
  for(const [a,b] of [[23.4,83.55],[83.77,158.5]]){
    for(const s of [-1.28,1.28])line(a,b,s,.077,.037,.083,0x898b84);
    for(const s of [-.67,0,.67])line(a,b,s,.070,.004,.012,0x908a80);
    line(a,b,1.39,.062,.041,.17,0x858378);
    for(let t=a;t<b;t+=1.22){
      panel(at(t,-1.25),at(t,1.24),.07,.004,.014,0x807e72);
      if(t+1.05<b)for(let j=0;j<6;j++)panel(at(t+j*.057,1.33),at(t+j*.057,1.45),.083,.004,.023,0x494e49);
    }
  }
  // Shelter apron, capped side wall, stand and square inset from the
  // east-facing sequence. The pole line and centre strip remain unobstructed.
  line(10.5,13.4,3.1,.51,.91,.21,0x928d81);
  panel(at(13.41,1.95),at(13.41,4.6),.51,.91,.19,0xb7afa2);
  post(at(14.1,1.73),.83,.139,0xe6a936);
  for(let i=0;i<5;i++){
    const u=18.6+i*.58;
    post(at(u,1.85),.48,.027,0x364042);
    post(at(u+.34,1.85),.48,.027,0x364042);
    line(u,u+.34,1.85,.48,.055,.055,0x364042);
  }
  for(const [s,w,c] of [[.6,.72,0x918980],[.60,.58,0xb3aa9f],[.6,.48,0x938b81]]){
    line(60.25-w/2,60.25+w/2,s,.073+.008*(1-w),.002,w,c);
  }
  line(72.4,72.97,-1.46,.48,.8,.35,0x496044);
  line(72.38,72.99,-1.46,.895,.043,.38,0x5d704d);
  // Concrete drainage edge seen just inside the tree row.
  for(const [a,b] of [[23.4,83.5],[83.76,158.5]]){
    line(a,b,1.63,.047,.027,.32,0xa9a598);
    for(let t=a+5;t<b-.42;t+=8.88)line(t,t+.4,1.63,.064,.012,.282,0x585749);
  }
  const timber=0x5d4134;
  line(13.5,21.8,3.5,.113,.18,3.54,0x735140);
  for(const u of [13.9,17.7,21.5]){
    for(const s of [2.12,4.74])line(u-.09,u+.09,s,1.5,2.72,.18,timber);
    panel(at(u,1.58),at(u,5.23),2.89,.23,.23,timber);
    for(const sign of [-1,1])beam(P(at(u,4.74),2.1),P(at(u+sign*.58,4.74),2.8),.084,0x76523e);
  }
  for(const s of [2.12,4.74])line(13.5,21.9,s,3.07,.19,.18,timber);
  for(let i=0;i<18;i++)panel(at(13.55+i*.49,1.52),at(13.55+i*.49,5.34),3.23,.16,.24,0x85654f);
  for(let i=0;i<5;i++)line(14.14,21.3,3.22+i*.114,.62,.085,.098,0x856047);
  for(const t of [14.44,17.65,20.94])line(t-.08,t+.08,3.44,.40,.41,.44,timber);
  for(const t of [7,23.9,46.4,68,90,112.2,135,157]){
    const p=at(t,-1.55);
    post(p,.76,.133,0xd1d2cb);post(p,4.6,.076,0x6e7a7c,.76);
    post(p,3.52,.093,0xeee9df,3.27);
    beam(P(p,4.6),P(at(t,-1.04),4.68),.055,0x939a96);
    panel(at(t,-1.17),at(t,-.56),4.65,.108,.22,0xbcc2bc);
  }
  // Location of the tall shade belt behind the walk. Leave the pavilion
  // and junction clear. Heights and spacings are approximate.
  for(const [d,s,h] of [[5,6,1.4],[11,5.9,1.6],[20,9,1.5],[29,4,1.5],[34,7,1.12],[42,4.5,1.4],[50,9,1.6],
    [55,4.3,1.4],[60,12,1.3],[65,6.3,1.08],[73,4.7,1.6],[80,10,1.5],[84,5.1,1.3],[94,5.8,1.55],
    [99,11.2,1.4],[106,4.9,1.3],[115,7.1,1.5],[120,4.6,1.4],[131,10,1.45],[137,4.8,1.22]]){
    const p=at(d,s);
    // Tall, spreading crowns over the concrete walk, independently of the
    // fixed trunks. The old single flat tree card left the path in the open.
    post(p,2.84,.23,0x65594b);
    for(const j of [-1,1]){
      const q=at(d+j*1.3,s+j*1.68);
      beam(P(p,2.38),P(q,4.32),.135,0x605546);
      tree(...q,h*.94,1.29,3.31,.5,true);
    }
    tree(...at(d+1,s+6),h*.78,1.1);
  }
  const lake=along([[1187.1,-4684.9],[1204.9,-4676.9],[1222.9,-4667.5],[1237.7,-4660.5],[1243.1,-4657.2]]);
  for(const [t,s] of [[6,6],[13,4],[19,8],[25,4],[31,7],[39,5],[49,6],[54,9]]){
    tree(...lake(t,-s),1.3+.19*Math.cos(t),1.22);
  }
  const banks=river.outer[0],start=banks.findIndex(p=>p[0]===1040&&p[1]===-4605);
  const lip=along(banks.slice(start,start+7));
  let prev;
  for(let d=0;d<131;d+=3.16){
    const p=lip(d,-.48);
    post(p,.68,.108,0xb7b5ab,.02);
    if(prev)for(let k=1;k<=4;k++){
      const link=t=>P(lip(d-3.16+3.16*t,-.48),.54-.17*Math.sin(Math.PI*t));
      beam(link((k-1)/4),link(k/4),.014,0x575954);
    }
    prev=p;
  }
  for(let d=108;d<136;d+=1.4)tree(...lip(d,-.97),.265,1.44);
  // Across the river, along Lane 433. The carriageway is already in the
  // street layer. Keep the palm strip on its water side.
  const lane=along([[1159.5,-4728.8],[1086,-4677.8],[1029.2,-4636.8]]);
  const palms=streetPalms({key,group,beam,P},'博愛一路433巷河岸棕櫚');
  for(const t of [21,34,52,75,89,97,101,112,126,141])palms.add(lane(t,-4.6),5.6+Math.cos(t));
  palms.finish();
  for(const t of [10,14,18,31,46,55,59,73,77,86,90,107,119,129,133])tree(...lane(t,-5),.48,.98);
  for(const t of [61,68,79,98,109,122,131,145])tree(...lane(t,7),1.3,1.13);
  for(const t of [18,45,71,98,123]){
    const p=lane(t,-3.24);post(p,5.1,.081,0xa8acab);
    beam(P(p,5.1),P(lane(t,-2.23),5.38),.067,0xb3b3ab);
  }
  // Paired corrugated sheds across from the landing. Keep the south
  // path and bridge independent of the shop shutter and the loading apron.
  for(const [a,b,c] of [[10,23,0x9aaea0],[23.1,42,0xb5b7b0]]){
    const ring=[lane(a,4.7),lane(b,4.7),lane(b,15),lane(a,15),lane(a,4.7)];
    slab(ring,5.68,0xafaead);
    for(let i=0;i<4;i++)panel(ring[i],ring[i+1],2.84,5.68,.18,c);
    for(let i=a+.1;i<b;i+=.4)panel(lane(i,4.54),lane(i+.03,4.54),2.84,5.56,.16,0x909d94);
    panel(lane(a+1,4.38),lane(b-4,4.38),1.98,3.96,.2,0x788181);
    for(let i=1;i<19;i++)panel(lane(a+1,4.26),lane(b-4,4.26),i*.207,.025,.07,0xa0a4a3);
    panel(lane(a,4.13),lane(b,4.13),4.29,.18,1.5,0xb9bdb5);
  }
}
