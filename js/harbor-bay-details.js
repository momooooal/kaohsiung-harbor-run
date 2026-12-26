// Harbor main run only. Build in the local axes already used for the
// platforms, parking lines and arcades. No edits to the GPS lane, station
// anchors or shared landmark footprints. Vehicle occupancy, planting,
// sign colours and fine facade dimensions are representative.
import {at as tram} from './west-tram.js';
import {gymBay as gym} from './gym-shopfront.js';
import {westDoor} from '../data/exhibition-quay.js';
import {parkedVehicles,wayfinding} from './harbor-south-details.js?v=bay26';
import survey from '../data/preview-landmarks.js';

const north=(x,b)=>[x,b-.36*x];
const wharf=(s,r)=>[685.6-.8944*s-.4472*r,-5.4-.4472*s+.8944*r];
const steel=0x6d777a,iron=0x344146,light=0xeae9df,gold=0xe1b041;
export function bayDetails(kit){
  const {panel,beam,P,tree}=kit;
  const {scooter,car}=parkedVehicles(kit);
  const pipe=(a,h,b,k,r,c)=>beam(P(a,h),P(b,k),r,c);
  const pole=(p,h,k,r,c)=>pipe(p,h,p,k,r,c);
  const front=f=>(a,b,r,h,v,w,c)=>panel(f(a,r),f(b,r),h,v,w,c);
  const stake=([x,z],size=1)=>{
    for(const a of [.18,2.27,4.37]){
      const p=k=>[x+k*Math.cos(a),z+k*Math.sin(a)];
      pipe(p(.85*size),.1,p(.1),2.18*size,.042,0x866947);
    }
    pole([x,z],2.05*size,2.16*size,.16,0x383731);
  };
  function pot(p,i){
    const scale=i%3===1?.76:1;
    pole(p,.074,.44*scale,.245,i%2?0x985f40:0x655747);
    pole(p,.44*scale,.51*scale,.29,i%2?0xb97853:0x817566);
    pole(p,.51*scale,.525*scale,.237,0x504438);
    pole(p,.51*scale,1.01*scale,.038,0x634b37);
    tree(...p,.207*scale,.58,.42*scale);
  }
  function ac(f,a,b,h,sign){
    const face=front(f);
    face(a-.46,a+.46,b,h,.69,.47,0xdbd9cf);
    face(a-.51,a+.51,b,h-.379,.064,.56,steel);
    const disk=x=>f(a-.09,b+sign*x);
    pipe(disk(.23),h,disk(.27),h,.27,0x596369);
    for(let i=-2;i<=2;i++)face(a-.36,a+.18,b+sign*.29,h+i*.09,.028,.02,0xcacac5);
    pipe(f(a+.38,b),h,f(a+.38,b),h+.92,.034,light);
  }
  // Looking both ways from the side road at 7 Chenggong 2nd Rd, June
  // 2026 (-X7KxZ6XP65XLPHU5JBy8w / 3UY1QjLL09rl1eH15mCmgw).
  const edge=front(tram);
  for(const [s,r,sign] of [[732,-4.8,-1],[765,12.6,1],[985,13,1],[1016,14,1],
      [1158,15,1],[1266,16,1],[1311,17,1],[1440,17,1],[1551,18,1]]){
    const p=tram(s,r);
    pole(p,.08,7.4,.092,steel);
    pole(p,.08,.72,.155,iron);
    for(let j=0;j<5;j++)pole(p,.72+j*.19,.91+j*.19,.103,j%2?iron:gold);
    let a=p,h=7.39;
    for(const [d,y] of [[.28,7.98],[.94,8.38],[2.45,8.59]]){
      const b=tram(s,r+sign*d);pipe(a,h,b,y,.067,steel);a=b;h=y;
    }
    panel(a,tram(s,r+3.49*sign),8.58,.18,.34,steel);
    panel(a,tram(s,r+3.42*sign),8.47,.057,.29,light);
  }
  for(const [i,c] of [0xe37840,0x208361,0xb53932].entries())
    edge(771,782.6,39.42,3.58-i*.19,.177,.68,c);
  for(const s of [775,777,785,788,802,804,812,820,824]){
    ac(tram,s,38.98,5.04,-1);
    scooter((x,y)=>tram(s+y,37.13+x),.087,s);
  }
  for(const [a,slots] of [[1008,[0,1,2,4,7,8,11,12,13,14]],[1063,[1,3,4,7,8,9,11,14,16,17,19,20,22,23]]]){
    for(const i of slots){
      const s=a+(i+.5)*2.66;
      car((x,y)=>tram(s+y,-17.8+(i%3?-x:x)),i+a,.078);
      edge(s-.87,s+.87,-15.48,.145,.139,.14,0xb3aca0);
    }
  }
  for(const s of [1008,1027,1042,1067,1080,1097,1109,1125])stake(tram(s,-13.8));
  // No obstruction at either C7 end crossing. Keep the platform glass
  // and station lettering, add the inner ticket cases, green verge and rail returns.
  for(const r of [2.96,14.86]){
    for(const s of [1198.3,1217.7]){
      edge(s-.37,s+.37,r,1.29,1.79,.39,0xb8bdb7);
      const v=r+(r<9?.211:-.211);
      edge(s-.31,s+.31,v,1.52,.68,.05,iron);
      edge(s-.26,s+.26,v*1.001,2.04,.14,.105,0x217962);
    }
    for(const s of [1192.4,1229.8]){
      pole(tram(s,r),.38,1.48,.074,steel);
      edge(s-.11,s+.11,r,1.34,.32,.27,gold);
    }
  }
  for(const [start,end,r] of [[861,896,-4.38],[910,973,-3.94],[1011,1046,-5.01],
      [1072,1124,-5.24],[1185,1205,-3.69],[1211,1236,-3.43],[1250,1263,-3.27],
      [1311,1346,-1.65],[1366,1405,-1.58]]){
    for(let i=start;i+1.6<end;i+=2.15){
      const h=.34+.16*Math.sin(i*1.74);
      edge(i,i+2.06,r,.1+h/2,h,.71,i%5<2?0x648044:0x4b6935);
      edge(i+.48,i+1.24,r-.26,h+.09,.18,.39,0x81954b);
    }
  }
  // Expo lawn and road-facing entrance, June 2026 YCPQl5CxRgvgsk0GnQ7c4w.
  // The entrance, ramps, curb cuts and existing roof all stay open.
  for(const [i,s] of [1340,1346,1352,1358].entries()){
    edge(s,s+1.56,-29,5.32,3.2,.05,[0x317988,0xbe653a,0x57779f,0x398776][i]);
    for(const t of [4.15,4.46,5.66])edge(s+.17,s+1.38,-29,t,.115,.08,light);
  }
  for(const s of [1459,1480,1501,1522,1558]){
    const p=tram(s,1.95);
    for(let i=0;i<4;i++)pole(p,.54+i*.21,.75+i*.21,.119,i%2?gold:iron);
    panel(tram(s,1.95),tram(s,3.67),4.4,.14,.16,steel);
    panel(tram(s,3.15),tram(s,3.85),4.36,.16,.43,light);
  }
  // Green directional blade uses the existing signal arm above the two
  // traffic lanes, not a second signal at the street corner.
  const arm=tram(1548,18.46);
  pole(arm,.47,1.57,.14,iron);
  for(let n=0;n<4;n++)pole(arm,.47+n*.28,.59+n*.28,.145,gold);
  panel(tram(1548,18.46),tram(1548,23.54),7.53,.11,.09,steel);
  for(const r of [18.5,22.9])pole(tram(1548,r),6.38,7.57,.06,steel);
  panel(tram(1548,18.77),tram(1548,23.47),7.04,1.2,.135,0x1a674b);
  if(kit.nearby.has(kit.key(...arm)))
    wayfinding(kit,tram(1547.914,21.12),tram(1538,21.12),7.04,4.7,1.2,'鹽埕・前金');
  // KECC's outdoor plaza photos show a row of small fabric pennants
  // on the approach. The artwork changes. Use only simple colour fields.
  const entrance=(u,v)=>[westDoor[0]+u*.9434+v*.3317,westDoor[1]-u*.3317+v*.9434];
  for(let i=0;i<8;i++){
    const v=20+i*4.8,corner=entrance(229,v);
    const tip=entrance(229.53,v+1.05),end=entrance(229.48,v+1.94);
    panel(corner,tip,8.35,1.38,.032,i%2?0x317890:0x96845b);
    panel(tip,end,8.27,1.38,.032,i%2?0x3f91a3:0xaa976a);
    panel(corner,tip,7.85,.11,.045,light);
    panel(tip,end,7.77,.11,.045,light);
  }

  // North elevation and undercroft from 61 Xinguang Rd, 2026-06
  // Pl-NY0OqWmHj-GypmhJ7Vg, reverse U6yNdw6zRmelF-Vr-t6_sw and
  // khh.travel/zh-tw/attractions/detail/66/. Match libraryPlaza axes.
  const line=survey.features.library.line, [x,z]=line[0];
  const dx=line[3][0]-x,dz=line[3][1]-z,len=Math.hypot(dx,dz);
  const lib=(u,v)=>[x+(dx*u+dz*v)/len,z+(dz*u-dx*v)/len];
  const lobby=front(lib);
  lobby(4,67,-18,3.78,7.44,.23,0x243d42);
  for(let i=0;i<=36;i++){
    const a=4+i*1.75;
    lobby(a-.04,a+.04,-17.78,3.82,7.47,.19,0x899995);
    if(i%4===1&&i<=33){
      lobby(a,a+3.43,-17.55,1.54,2.98,.10,0x405a5d);
      for(const k of [1.56,1.93])pole(lib(a+k,-17.43),.71,1.91,.031,light);
    }
  }
  for(const y of [3.12,5.25,7.31])lobby(4,67,-17.74,y,.15,.2,0x9aaba5);
  // Escalator under the suspended floor, behind the public forecourt.
  for(let i=0;i<40;i++){
    const u=28+i*.37,y=.14+.183*i;
    lobby(u,u+.37,-8.6,y,.19,3.46,0x727e7b);
    lobby(u,u+.04,-8.6,y+.101,.023,3.46,0xb9b392);
    for(const r of [-10.31,-8.6,-6.89])lobby(u,u+.37,r,y+.03,1.74,.12,0x91a5a1);
  }
  for(const r of [-10.31,-8.6,-6.89])pipe(lib(28,r),1.07,lib(42.8,r),8.39,.09,iron);
  // A graphic of books marks the hanging banner, without copying temporary event art.
  lobby(29,41.6,.91,15.7,14.15,.12,0xeee7d7);
  lobby(29,41.6,1,10,2.63,.09,0x175453);
  for(const [i,c] of [0xe7a03c,0x318b7d,0x6d9db5,0xdb6746,0x486577].entries()){
    const u=30.4+i*2,h=[4.71,7.4,6.6,5.22,7.97][i];
    lobby(u,u+1.67,1.04,12.72+h/2,h,.07,c);
    for(const y of [13.14,13.5,12+h])lobby(u+.1,u+1.57,1.095,y,.116,.048,light);
  }
  for(const [u,v] of [[-.4,30],[18.7,28],[51.7,28],[60.3,29],[76,30]]){
    for(const t of [v,v-14]){
      const p=lib(u,t);
      pole(p,.14,3.32,.054,iron);
      pole(p,3.27,3.49,.226,light);
      pole(p,3.49,3.56,.39,iron);
    }
  }
  for(const [a,b,v] of [[-16,-11.1,30],[-6.6,.12,30],[8.6,18.8,29.64],[51.6,60.82,30.4],[76,86,30.4]]){
    for(let i=0;a+i*.72<b-.4;i++){
      const u=a+i*.72;
      pole(lib(u,v),.26,.62+.09*Math.sin(i),.46,i%3?0x607d34:0x466330);
      pole(lib(u,v+.25),.56,.68,.19,i%4?0xba583d:0xe1b451);
    }
  }
  // Looking diagonally across Zhonghua 4th at no.38, 2026-06
  // IeTtjEhMYbf9DP5fnZn0bg. Keep the recessed fitness studio entrance clear.
  const shop=front(gym);
  for(const [i,d] of [-3.23,-2.54,.13,3.13,6.92,7.63,12.6,13.31,24.1,32.2,39.7,52.3,62,64].entries())
    pot(gym(d,-.68),i);
  for(const d of [-1.79,1.65,5.4,8.8,11.04]){
    shop(d-.46,d+.46,1.22,2.82,.075,.13,light);
    shop(d-.07,d+.07,2.29,1.06,.43,.1,steel);
    shop(d-.49,d+.49,2.24,.31,.52,.14,0x516660);
  }
  for(const [a,b,tone] of [[14.2,24.7,0xb8aa96],[25.1,32.1,0x724d40],[33,41,0x979d93],
                           [42,51.1,0xd1c6ab],[51.6,59,0xb48b7a],[60,70.2,0xc9c4ad]]){
    shop(a,b,.65,1.66,3.18,.18,0x34494a);
    shop(a,b,.08,3.81,1.22,.36,tone);
    shop(a,b,-.71,3.12,.14,1.91,0xede9df);
    for(let i=a;i<b;i+=1.37)shop(i,i+.07,.48,1.64,3.04,.13,0x999995);
    for(const i of [a+.16,b-.16]){
      shop(i-.16,i+.16,0,1.57,3.03,.4,tone);
      for(let y=.3;y<3;y+=.42)shop(i-.16,i+.16,-.21,y,.021,.04,0x786f67);
    }
    ac(gym,a+1,-.18,4.97,-1);
    shop(a,b,.26,5.61,2.39,.32,0xc4bba9);
    shop(a+1.74,b-.89,.01,5.51,1.62,.22,0x445c62);
    for(let i=a+1.84;i<b-.85;i+=1.17)shop(i,i+.06,-.15,5.51,1.68,.13,light);
  }
  // Xinguang north frontage. Match the existing painted loading bays.
  for(const [a,slots] of [[962,[0,1,3,4,9]],[990,[1,5,6,7,10,11,18,19,20,25]],
      [1126,[1,2,3,9,12,13,14,18]],[1161,[0,4,5,7,8,11,12,22,26,27]]]){
    for(const i of slots){
      const u=a+(i+.5)*1.23,b=a<1100?281.83:277.81;
      scooter((x,y)=>north(u+.32*x+.94*y,b+1.062*x),.089,i+a);
    }
  }
  for(const u of [1213,1229,1237])car((x,y)=>north(u+.94*x-.34*y,278.2+1.06*y),u,.083);
  for(const [i,u] of [967,975,998,999,1008,1016,1123,1149,1163,1180,1194,1212,1231,1244,1267].entries())
    pot(north(u,u<1100?271.7:268.86),i);
  for(const u of [991.9,1004.3,1014,1015.2,1022,1166,1185,1218,1234,1241])
    ac(north,u,u<1100?271.25:268.28,u<1100?4.72:3.11,1);

  // Xingguang Park, C8 and quay. Tree bases and parking stripes are
  // shared landmarks with star-promenade.js. Keep both rail crossings open.
  // Match the ring and stay fan in the view from the canal. Follow the
  // existing deck instead of duplicating it. khh.travel/image/19255/
  // and the side view from takao.kcg.gov.tw/article/3705.
  const ring=(a,r,h)=>P([714+Math.cos(a)*r,35+Math.sin(a)*r],h);
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18,b=a+Math.PI/18;
    beam(ring(a,2.56,15.1),ring(b,2.56,15.1),.154,light);
    beam(ring(a,2.56,14.67),ring(b,2.56,14.67),.105,0xb7c9cb);
    if(i%2===0)beam(ring(a,2.56,14.66),ring(a,2.56,15.14),.043,steel);
    if(i%6===0)beam(ring(a,.22,15.07),ring(a,2.56,15.07),.09,light);
  }
  for(let i=0;i<38;i+=2){
    const a=.81+i*.076,p=[726+Math.cos(a)*40.6,34+Math.sin(a)*40.6];
    const dir=Math.atan2(p[1]-35,p[0]-714);
    beam(ring(dir,2.46,14.73),P(p,4.7+1.9*Math.sin(i/38*Math.PI)),.034,light);
  }
  // Linear planter at the park side of the blue canopy. Do not narrow
  // the public path or move the covered walkway.
  const rim=(i,d)=>[691+i*3-.4472*d,3+i*1.5+.8944*d];
  panel(rim(1.3,3.36),rim(5.8,3.36),.24,.39,.69,0x9a9487);
  for(let i=0;i<21;i++){
    const t=1.4+i*.215,p=rim(t,3.36);
    pole(p,.39,.61,.354,i%2?0x527b34:0x788c3a);
    for(const a of [-1,1])pole(rim(t+.04*a,3.36+.14*a),.57,.72+.038*a,.151,i%9<6?0xc54453:0xedd3bd);
  }
  // The C8 rail-side service housings face both the tram and the
  // pedestrian side. Split them into individual, louvred metal cabinets.
  for(const [x,z] of [[805,-12.53],[808,-.05]]){
    const cabinet=front((s,r)=>[x+s+.34*r,z-.34*s+r]);
    for(const dir of [-1,1])for(let i=0;i<4;i++){
      const a=-2+i*1.04;
      for(const h of [.39,.48,.57,1.66,1.75])cabinet(a+.08,a+.84,.63*dir,h,.044,.06,0x66726f);
      cabinet(a+.77,a+.81,.64*dir,1.11,.22,.09,iron);
    }
  }
  for(const p of [[862,1],[835,6],[815,18],[790,13],[775,15],[750,21],[735,14],[714,6],[709,-9]]){
    stake(p,1.12);
    for(let i=0;i<8;i++){
      const a=i*.7854,q=[p[0]+1.27*Math.cos(a),p[1]+1.27*Math.sin(a)];
      pole(q,.1,.58+.12*Math.sin(i*5),.55,i%2?0x65813f:0x537137);
    }
  }
  for(const [u,v] of [[835,12],[781,18],[751,22],[734,20],[717,14]]){
    const f=(i,j)=>[u+i+.32*j,v-.32*i+j];
    for(const i of [-.89,.89])panel(f(i,-.26),f(i,.3),.25,.38,.18,steel);
    for(const d of [-.23,-.07,.09,.25])panel(f(-1.04,d),f(1.04,d),.49,.09,.125,0x965d36);
    for(const d of [.68,.84,.99])panel(f(-1.04,-.29),f(1.04,-.29),d,.13,.092,0xad714b);
    for(const i of [-.89,.89])pipe(f(i,-.24),.37,f(i,-.32),1,.044,steel);
  }
  for(const [j,slots] of [[0,[0,1,3,4,8,13,14,16,17,19,26,29,31,32,35,37,38,39,45,46]],
                          [1,[1,3,4,5,8,11,13,16,20,22,23,26,30,34,37,41,42,44,47]]]){
    for(const i of slots){
      const s=14.28+i*2.56,r=14.9+15*j;
      car((x,y)=>wharf(s-y,r+(i%3?x:-x)),i+7*j,.078);
      panel(wharf(s-.78,r-2.21),wharf(s+.78,r-2.21),.144,.14,.16,0x9e995a);
    }
  }
  for(let s=16;s<140;s+=24){
    const p=wharf(s,10.43);
    pole(p,.09,6.13,.083,steel);
    pole(p,.05,.74,.2,iron);
    for(const i of [-1,1]){
      pipe(p,5.4,wharf(s+i,10.43),6.44,.056,steel);
      panel(wharf(s+i*.74,10.43),wharf(s+i*1.65,10.43),6.43,.16,.31,light);
    }
  }
}
