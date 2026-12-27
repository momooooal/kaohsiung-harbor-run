// Local metres, x east / z south. Central Park perimeter and reverse views
// from Minsheng, Zhonghua 3rd and Wufu (2026-06); older paths in the
// pedestrian views (2015-11). The museum's open book, park lamps and beds
// also appear in Kaohsiung Travel's museum and park galleries. Individual
// plantings, fixture dimensions and parked vehicles are illustrative.
import {drawGroves} from './heart-park-canopy.js?v=central27b';
import {parkedVehicles,wayfinding} from './harbor-south-details.js?v=bay26';
import {streetPalms} from './street-palms.js';

function axis([x,z],[a,b]){
  const n=Math.hypot(a-x,b-z),u=(a-x)/n,v=(b-z)/n;
  return (s,q=0)=>[x+u*s-v*q,z+v*s+u*q];
}
const shade=axis([807.6,-1637.7],[839.7,-1551.3]);
const west=axis([853.7,-1512.3],[876.4,-1445.3]);
const wufu=axis([945,-1390],[1107.5,-1449.3]);
const platform=axis([1055.4,-1444.1],[1077.4,-1452.3]);
const grove=axis([804,-1695.7],[814.7,-1658.5]);
const grey=0x828d89,steel=0xc1c6bf,white=0xeceada,dark=0x384947;
const planted=[
  [779.3,-1740],[786.2,-1742.2],[791.9,-1744.48],[783,-1720.91],[787.8,-1716],
  [794,-1717.35],[791,-1706],[800,-1709.8],[792,-1712],[804.4,-1720],
  [791.7,-1691],[801.3,-1684],[814.4,-1675],[804.7,-1661],[821.9,-1659],
  [810.8,-1652],[828,-1647],[818.9,-1633.6],[812.6,-1637.1],[819.8,-1620.8],
  [821.3,-1608.7],[831.3,-1587.4],[838.8,-1567.3],[845.7,-1549],
  [857.4,-1521.5],[864.7,-1504.1],[881,-1438.6],[887.4,-1441],[901.4,-1444],
  [884,-1457],[895.7,-1450.1],[889.1,-1480],[877,-1492],[916.3,-1433.1],
  [937.6,-1415.5],[941.6,-1410.2],[952,-1415],[965.2,-1422.3],[980,-1425.7],[993,-1428],
  ...[[-3,3.68],[6.5,3.62],[16.3,4],[23.7,3.76],[34.5,3.6],[43.9,4],[55.4,3.7],[64,4],
    [6.4,-5.6],[17.8,-4.3],[29.5,-4],[37.5,-4.7],[53,-5.2],[67.6,-3.8]].map(p=>west(...p))
];
// Leave breaks for the public apron, R9 branch, spotlight and water.
const background=[
  [754,-1716],[763,-1720],[775,-1715],[780,-1697],[786,-1684],[792,-1664],
  [799,-1674],[808,-1647],[817,-1669],[827,-1675],[839,-1662],[848,-1645],
  [830,-1628],[835,-1613],[842,-1602],[846,-1582],[862,-1510],[882,-1524],
  [878,-1501],[897,-1496],[914,-1474],[905,-1458],[925,-1455],[939,-1440],
  [952,-1438],[966,-1448],[989,-1444],[1001,-1443],[1024,-1459],[1048,-1464],
  [1070,-1472],[1085,-1477]
];
function planting(kit){
  const crowns=positions=>positions.map(([x,z],i)=>[x,z,5.9+Math.sin(i*1.23)*1.04]);
  drawGroves(kit,crowns(planted),crowns(background),{name:'中央公園',shadowLevel:.085,
    decorate({lobe,dapple}){
      const bed=(at,start,end,q,size)=>{
        for(let i=0;start+i*.83<end;i++){
          const p=at(start+i*.83,q+.15*Math.sin(i*2.3));
          lobe(...p,.062,size+.13*Math.sin(i),size*(1+.33*Math.cos(i)),[0x81983d,0x637c31,0x4d793d,0x688749][i%4]);
          if(!(i%3))dapple(...p,1.35);
        }
      };
      bed(grove,16,25,3.9,.81);bed(grove,5,19,-5.8,.7);
      bed(shade,10,30,-5.1,.8);bed(shade,47,64,-5.5,.89);
      bed(shade,70,89,-3.7,.76);bed(west,23,46,-6.65,.85);
      bed(axis([889,-1441],[899,-1443]),0,15,0,.84);
      bed(axis([944,-1414],[987,-1428]),1,25,0,.66);
      for(const p of [[801,-1711],[797,-1691],[799,-1688],[812,-1665],[811,-1652]])dapple(...p,2);
    }});
  const palms=streetPalms(kit,'公園林間棕櫚');
  for(const [i,p] of [[789,-1696],[795,-1676],[804,-1655],[824,-1630],[841,-1592],[842,-1571],
    [859,-1530],[884,-1487],[900,-1467],[925,-1440],[958,-1426],[971,-1430]].entries())
    palms.add(p,6.4+i%4*.8);
  palms.finish();
}

// The curved leaves and stepped top edge are geometry, not a cropped
// photograph. Do not transcribe or invent text on the two bronze panels.
function openBook({panel,beam,P}){
  const at=(d,q)=>grove(6.5+d,6+q);
  panel(at(-3.35,-1.1),at(3.35,-1.1),.079,.028,4.38,0xb7b4a9);
  for(let i=-4;i<=4;i++)panel(at(i*.74,-3.2),at(i*.74,1.06),.095,.005,.022,grey);
  panel(at(-2.94,.24),at(2.94,.24),.213,.25,1.38,0x726f68);
  panel(at(-2.8,.25),at(2.8,.25),.394,.13,1.25,0xaca89a);
  for(const side of [-1,1]){
    const edge=t=>at(side*(.09+2.46*t),.09+.66*Math.sin(2.48*t));
    const top=t=>2.48+.54*Math.sin(2.53*t)+.06*t;
    for(let i=0;i<16;i++){
      const t=i/16,u=(i+1)/16,p=edge(t),q=edge(u),h=(top(t)+top(u))/2;
      panel(p,q,(h+.44)/2,h-.44,.22,0x5e4438);
      for(const y of [.53,1.03])panel(p,q,y,.09,.265,0x866149);
      beam(P(p,top(t)),P(q,top(u)),.049,0x936b4c);
      if(i>1&&i<14)for(let j=0;j<10;j++){
        if(j>7&&i%3===1)continue;
        const m=(t+u)/2,r=.66*Math.sin(2.48*m)-.041;
        const s=side*(.09+2.46*m);
        panel(at(s-.032,r),at(s+.032,r),2.36-j*.104,.042,.016,0xb7996a);
      }
    }
    beam(P(edge(1),.46),P(edge(1),top(1)),.072,0x785038);
  }
  beam(P(at(0,.085),.4),P(at(0,.085),2.54),.119,0x49372a);
}
function gardens(kit){
  const {beam,panel,P}=kit;
  // Opal globes on slim cylindrical park standards. Stepped diameters
  // round the silhouettes without adding one draw call for every globe.
  for(const p of [[767,-1726.2],[782.6,-1726],[797,-1719],[797,-1705],[801,-1693],
    grove(19,-2.8),grove(35,2.84),shade(8,-3.1),shade(32,-3.2),shade(57,-3.25),
    shade(87,-3.2),west(11,-3.44),west(38,-3),west(59,-3.16),[888,-1438],[929,-1424],
    [953,-1413],[985,-1425],[1012,-1440],[1044,-1455],[1080,-1464]]){
    const tube=(a,b,r,c)=>beam(P(p,a),P(p,b),r,c);
    tube(.075,.45,.133,grey);tube(.4,3.18,.059,steel);tube(3.08,3.22,.14,dark);
    for(let i=0;i<7;i++)tube(3.21+i*.068,3.278+i*.068,.24*Math.sqrt(1-((i-3)/3.6)**2),white);
  }
  for(const [at,s,q] of [[grove,10,3.68],[grove,29,-3.5],[shade,25,-3.36],
    [shade,61,-3.43],[west,28,-3.3],[west,48,-3.34]]){
    for(const d of [-.7,.7])panel(at(s+d,q-.25),at(s+d,q+.25),.25,.36,.21,grey);
    panel(at(s-1.06,q),at(s+1.06,q),.49,.14,.58,0xccc8bb);
    panel(at(s-1.06,q+.28),at(s+1.06,q+.28),.46,.062,.025,0x807b74);
  }
  // Low edging beside the shaded, paved trail. Keep the path intersections open.
  for(const [at,a,b,q] of [[grove,4,24,-2.34],[grove,14,33,2.48],[shade,7,36,-2.8],
    [shade,45,88,-2.76],[west,1,30,-2.66],[west,45,58,-2.63]]){
    panel(at(a,q),at(b,q),.118,.113,.18,0xbab4a4);
    for(let s=a;s<=b-1.25;s+=1.28)panel(at(s,q),at(s+1.2,q),.178,.023,.186,0xd6cebf);
  }
}

// Opposite the park. Window recesses sit on the mapped walls and the
// overhangs stop at the arcade piers instead of spanning the cross streets.
function frontage({panel,beam,P},at,bays,width,levels){
  const face=(a,b,q,y,h,d,c)=>panel(at(a,q),at(b,q),y,h,d,c);
  const stucco=[0xc2b6a4,0xad9482,0xcdc5b3,0xb29c8c],glass=[0x445d60,0x5e7473,0x6e8783];
  for(let i=0;i<bays;i++){
    const l=i*width,r=l+width;
    const hue=stucco[i%4];
    face(l,r,-.17,1.92,3.7,.38,dark);
    face(l,r,-1.22,3.84,.35,2.53,hue);
    face(l+.1,r-.1,-2.49,3.43,.64,.12,[0x467a73,0xab5a47,0x395267,0xae8954][i%4]);
    face(l,l+.33,-2.24,1.92,3.62,.43,hue);
    for(let d=0;d<4;d++){
      const a=l+.15+d*(width-.3)/4;
      face(a,a+(width-.3)/4-.06,-.4,1.56,2.7,.05,glass[(d+i)%3]);
      face(a,a+(width-.3)/4-.06,-.44,1.11,.084,.035,steel);
    }
    for(let j=0;j<levels;j++){
      const y=4.02+3.09*j;
      face(l,r,-.12,y+1.53,3.1,.26,hue);
      face(l+.34,r-.34,-.29,y+1.57,2.03,.11,glass[(j+2*i)%3]);
      for(let k=1;k<4;k++)face(l+k*width/4-.038,l+k*width/4+.038,-.37,y+1.57,2.04,.08,steel);
      face(l,r,-.73,y+.13,.26,1.21,0xcac3b7);
      face(l,l+.24,-.78,y+1.5,3,.96,hue);
      face(l,r,-1.25,y+.56,.58,.14,hue);
      for(const h of [.98,1.18])beam(P(at(l,-1.25),y+h),P(at(r,-1.25),y+h),.034,dark);
      if((i+j)%3===1){
        face(r-1.24,r-.42,-.91,y+.61,.65,.54,white);
        for(let n=0;n<5;n++)face(r-1.16,r-.53,-1.2,y+.42+n*.085,.038,.025,grey);
      }
    }
    face(l,r,-.63,4.06+3.09*levels,.17,1.35,steel);
  }
}
function avenue(kit){
  const {P,panel,beam}=kit;
  const {car,scooter}=parkedVehicles(kit);
  frontage(kit,axis([785.8,-1567.7],[803.7,-1517]),9,5.89,5);
  frontage(kit,axis([984.3,-1377.7],[1001.4,-1383.4]),3,5.95,2);
  for(const [start,spaces] of [[1,[1,2,3,6,8,9,11]],[21,[0,3,4,5,7,9,10]],[44,[1,2,4,5,6,9,10,11]]]){
    for(const n of spaces){
      const s=start+.88+n*1.15;
      scooter((a,b)=>west(s-.345*a+.94*b,5.65-.94*a-.345*b),.061,n+start);
      panel(west(s-.29,4.96),west(s+.29,6.37),.065,.009,.48,0x545750);
    }
  }
  const middle=axis([783.1,-1660.5],[829.7,-1533.4]);
  for(const [i,s] of [14,35,41,55,77,94,115].entries())car((x,z)=>middle(s+x,3.34+z),i);
  for(const [i,s] of [18,25,43,64,88,114,131,144].entries()){
    const side=i%2;
    car((x,z)=>side?wufu(s+x,15.6+z):wufu(s-x,-4.24-z),i+3);
  }
  const lighting=(at,s,q)=>{
    const p=at(s,q);
    beam(P(p,.16),P(p,9.32),.111,grey);
    beam(P(p,.07),P(p,.66),.202,dark);
    for(const sign of [-1,1]){
      const a=at(s,q+sign*1.4),b=at(s,q+sign*3.37);
      beam(P(p,8.03),P(a,9.31),.057,grey);
      beam(P(a,9.31),P(b,9.62),.058,grey);
      panel(at(s,q+sign*3.13),b,9.55,.16,.62,dark);
      panel(at(s,q+sign*3.13),b,9.45,.064,.48,white);
    }
  };
  for(const s of [12,47,81,119])lighting(middle,s,0);
  for(const s of [9,46,83,121,154])lighting(wufu,s,6.1);
  // Painted median and dashed lane separators terminate before the zebra.
  for(const q of [5.81,6.35])panel(wufu(8,q),wufu(152,q),.068,.012,.14,0xe3b344);
  for(const s of [0,11.8])for(let i=10;i<148;i+=7.5)
    panel(wufu(i,s),wufu(i+3.4,s),.069,.012,.13,white);
  for(const [s,q,dir,label] of [[9,6.1,1,'中華三路'],[154,6.1,-1,'中山二路']]){
    const tip=wufu(s,q+dir*4.05);
    beam(P(wufu(s,q),6.1),P(tip,6.1),.064,grey);
    beam(P(wufu(s,q),7.14),P(tip,6.1),.032,grey);
    wayfinding(kit,wufu(s+dir*.04,q+dir*2.47),wufu(s+dir*8,q+dir*2.47),5.65,2.83,.84,label);
  }
}

// Four park-side graphic panels. Use unbranded colour studies of skyline,
// river and hills, leaving the timetable, opening and boarding side free.
function shelters({panel}){
  const span=Math.hypot(22,8.2);
  for(const [index,s] of [.5,span/2+1.6].entries())for(let i=0;i<2;i++){
    const l=s+.33+i*5.13,k=2*index+i;
    const band=(a,b,d,y,h,c)=>panel(platform(l+a,d),platform(l+b,d),y,h,.011,c);
    band(0,3.65,.869,1.58,1.59,[0xb1d8d9,0xffdea2,0x95bfbd,0xb3d2df][k]);
    for(let j=0;j<20;j++){
      const a=.183*j,r=.94+.28*Math.sin(.55*j+k);
      band(a,a+.177,.85,1.16+.21*r,.3+r*.61,0x759f91);
      const h=.37+.53*(.5+.5*Math.cos(j*7.51+k));
      band(a,a+.144,.826,1.16+h/2,h,k%2?0x806355:0x436681);
      band(a,a+.179,.803,1+.08*Math.cos(j*.48+k),.29,0x3f878c);
      band(a,a+.177,.79,1.2+.08*Math.cos(j*.48+k),.041,white);
    }
  }
}
export function centralParkDetail(kit){
  if(!kit.nearby.has(kit.key(844,-1540)))return;
  planting(kit);
  openBook(kit);
  gardens(kit);
  avenue(kit);
  shelters(kit);
}
