// Harbour 108, 27–32. Use the axes of music-quay, kw2 and fishing-port.
// Dimensions between mapped corners, lighting and occupancy are illustrative.
// No camera points or changes to the route, spur, crossings or clearances.
import {quay as q} from './music-quay.js?v=quay21';
import {berthHeads} from './dayi-pontoons.js';
import {parkedVehicles} from './harbor-south-details.js?v=bay26';

const k=(s,n)=>[-1256-.8944*s+.4472*n,-946-.4472*s-.8944*n];
const j=(s,n)=>[-1478.5-s,-1022.4-.0623*s+n];
const f=(s,n)=>[-1634-s,(s<46?-1032.1+.146*s:s<90?-1025.38+(s-46)*.15:-1018.78+.108*(s-90))+n];
const dock=(s,n)=>q(s,n-(s<=257?0:s<=314?(s-257)*1.5/57:1.5+(s-314)*.014));
const south=(s,n)=>q(n,-s);
const iron=0x424c50,ink=0x30353a,cream=0xe8e6da,steel=0x929e9d;
const glass=0x435963,rust=0x925341,oak=0xa4754e,light=0xffefd1;
const gallery=[[-81,-991.9],[-69,-995],[-58,-1000],[-48,-1007],[-41,-1014]];
// Side alleys run between the paired long sheds. Keep the C8 entrance
// and the fork from the waterside to the corner shop free of fittings.
const sheds=[
  [346,365.7,41.4,41,125.9,1.3],[372.7,392,40.7,40.4,74.5,.4],
  [399.1,418.6,40.1,39.7,78.4,.7],[425.6,444.7,39.8,39,76.2,1.3],
  [451.5,470.7,38.9,38.3,79.5,1.1]
];
const parking=[
  // at, starting line, row centre, bay count, pitch, already striped, filled bays
  [q,181,25.25,16,2.59,false,[1,2,6,9,10,14]],
  [q,836,-5.7,21,2.6,true,[0,1,4,8,10,11,13,17,18,20]],
  [q,836,-18,21,2.6,false,[2,3,7,11,15,16,17,20]],
  [q,985,26.2,16,2.61,true,[0,3,4,8,10,11,15]],
  [q,998,-18,14,2.6,false,[1,3,6,7,10,13]],
  [q,997,-33.5,14,2.6,false,[0,4,9,10,12]],
  [south,173,1111.95,21,2.65,false,[1,4,5,9,11,13,14,17,20]],
  [south,173,1128.9,21,2.65,false,[0,2,7,11,15,16,18]],
  [f,69,-27,15,2.6,false,[0,3,4,8,11,13]]
];

export function pierGround({quad,strip}){
  const span=(p,a,b,l,r,t,y=.077)=>quad(p(a,l),p(a,r),p(b,l),p(b,r),y,t);
  const mark=(p,a,b,l,r,w=.1,t='line',y=.086)=>strip([p(a,l),p(b,r)],w,t,y);
  for(const [p,a,n,count,d,painted] of parking){
    if(painted)continue;
    const b=a+d*count;
    span(p,a,b,n-2.6,n+2.6,'road',.073);
    mark(p,a,b,n-2.56,n-2.56);
    for(let i=0;i<=count;i++)mark(p,a+i*d,a+i*d,n-2.56,n+2.56);
  }
  // Brick between the eastern sheds. Jog each alley with its own walls.
  for(let i=1;i<sheds.length;i++){
    const [b,,n,,,db]=sheds[i],[,a,,,,da]=sheds[i-1];
    quad(q(a,n-3),q(b,n-3),q(a+da,78),q(b+db,78),.08,'brick');
    const l=[0,366.2,391.3,418.8,446][i],r=[0,372,399.4,427,452.5][i];
    quad(q(l,78),q(r,78),q(l+.81,124),q(r+.95,124),.08,'brick');
  }
  for(const [a,b] of [[129,175],[182,222],[247,257],[257,289],[301,314],[314,440]]){
    mark(dock,a,b,14.74,14.74,.14,'path',.087);
    for(let s=a+1;s<b-1;s+=8)mark(dock,s,s+.76,14.74,14.74,.2,'road',.089);
  }
  // Dayi: continue the coloured bands on the inshore side of the low
  // beds. The two transverse approaches stop at the track clearance.
  for(const [a,b] of [[181,223],[246,257],[257,289],[289,314],[314,319],[333,410],[410,453]]){
    span(dock,a,b,17.95,18.23,'parkCurbRed',.086);
    span(dock,a,b,18.23,18.82,'paintedWalk',.086);
    span(dock,a,b,18.82,19.02,'yellow',.086);
  }
  for(const [l,r] of [[7.63,14.6],[23.45,32.14]]){
    span(q,478.94,485.61,l,r,'brick',.082);
    span(q,479.02,479.67,l,r,'dayiOchre',.086);
    span(q,484.91,485.56,l,r,'dayiOchre',.086);
  }
  for(const [a,b] of [[20,60],[76,97],[111,142]]){
    mark(south,a,b,1077.48,1077.48,.115,'parkCurbRed',.086);
  }
  for(let n=33;n<123;n+=9){
    if(n>52&&n<71)continue;
    for(const w of [482,560,641,722])mark(q,w,w,n,n+3,.105,'line',.073);
  }
  for(let s=3;s<169;s+=8.16)mark(k,s,s+.74,-20.03,-20.03,.16,'path',.09);
  for(const a of [16,38,60,82,104,126]){
    mark(j,a,a+1.28,4.77,4.77,.22,'road',.09);
    for(let m=0;m<7;m++)mark(j,a+m*.18,a+m*.18,4.66,4.88,.064,'path',.092);
  }
}

function frame({P,panel,beam},p){
  const wall=(a,b,n,y,h,d,c)=>panel(p(a,n),p(b,n),y,h,d,c);
  const side=(s,l,r,y,h,d,c)=>panel(p(s,l),p(s,r),y,h,d,c);
  const rod=(s,n,y,u,m,v,r,c)=>beam(P(p(s,n),y),P(p(u,m),v),r,c);
  const post=(s,n,y,v,r,c)=>rod(s,n,y,s,n,v,r,c);
  return {wall,side,rod,post};
}
function parkingBays(kit){
  const {car}=parkedVehicles(kit);
  for(const [p,a,n,count,d,painted,occupied] of parking){
    if(!kit.nearby.has(kit.key(...p(a+count*d/2,n))))continue;
    const {wall}=frame(kit,p);
    for(let i=0;i<count;i++){
      const u=a+(i+.5)*d;
      for(const side of [-.65,.65])wall(u+side-.3,u+side+.3,n-1.97,.151,.15,.17,0x717476);
    }
    for(const i of occupied)car((x,z)=>p(a+(i+.5)*d+z,n+(i%4?x:-x)),a+i,painted ? .074 : .077);
  }
}
function twinLamp(kit,p,s,n){
  const {wall,rod,post}=frame(kit,p);
  post(s,n,.08,.5,.165,iron);
  post(s,n,.5,6.74,.089,steel);
  for(const t of [-1,1]){
    rod(s,n,6.19,s+t*1.12,n,6.88,.056,steel);
    wall(s+t*.94,s+t*1.64,n,6.89,.155,.36,iron);
    wall(s+t*1.03,s+t*1.58,n,6.8,.034,.28,light);
  }
}

// West gallery underside, inshore façade and the long east arm seen
// from the corner. KPMC venue photographs and khh.travel/detail/1175.
function music(kit){
  const {beam,panel,P}=kit;
  for(let i=0;i<gallery.length;i++){
    const a=gallery[i];
    beam(P(a,.57),P(a,.662),.45,steel);
    if(!i)continue;
    const b=gallery[i-1],pt=(t,n)=>[a[0]+(b[0]-a[0])*t+n*.46,a[1]+(b[1]-a[1])*t+n*.89];
    for(const n of [-1.57,1.57]){
      panel(pt(0,n),pt(1,n),4.72,.17,.21,steel);
      panel(pt(.21,n),pt(.79,n),4.62,.065,.14,light);
    }
    for(const x of [.17,.5,.83])panel(pt(x,-1.63),pt(x,1.63),4.78,.17,.23,cream);
  }
  const {side,wall,post}=frame(kit,q);
  for(const [w,n,len] of [[17,53,6],[18,72,7],[17,93,9],[19,113,6],[16,151,6],[15,173,8],[14,190,7]]){
    for(const d of [-1,1]){
      for(const a of [1.29,1.46])side(w+a*d,n-len*.49,n+len*.49,.58,.048,.145,oak);
      for(const x of [-.46,-.13,.13,.46])wall(w+1.26*d,w+1.51*d,n+x*len,.609,.012,.041,iron);
    }
  }
  // Low lighting and small braces behind the first line of planter seats.
  for(const [w,n] of [[27,72],[29,87],[26,107],[25,132],[24,148],[18,181]]){
    post(w,n,.08,.64,.095,iron);
    post(w,n,.64,.78,.094,light);
    post(w,n,.78,.82,.105,iron);
  }
  const doors=frame(kit,(s,r)=>q(45.9+s*.187-r*.982,153.6-s*.982-r*.187));
  for(let i=0;i<6;i++){
    const s=i*9.45;
    doors.wall(s+.18,s+9.27,.31,3.12,.102,.14,steel);
    doors.wall(s+1,s+8.45,1.18,4.21,.07,.15,light);
    for(const x of [4.5,4.95])doors.post(s+x,.404,.72,1.57,.038,cream);
  }
  for(const w of [181,222])twinLamp(kit,q,w,21.92);
}

function marina(kit){
  const {wall,post,rod}=frame(kit,dock);
  for(const s of berthHeads){
    for(const d of [-1,1]){
      const a=s+d*2.61;
      wall(a-.26,a+.26,1.36,.62,1.03,.44,cream);
      wall(a-.3,a+.3,1.36,1.16,.11,.53,0x417580);
      wall(a-.17,a+.17,1.6,.84,.19,.056,ink);
      for(const x of [-.1,.1])post(a+x,1.61,.46,.68,.054,steel);
    }
    const a=s+3.86;
    post(a,1.27,.13,1.44,.043,iron);
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6,u=t+Math.PI/6;
      rod(a+.33*Math.cos(t),1.39,1.2+.33*Math.sin(t),
        a+.33*Math.cos(u),1.39,1.2+.33*Math.sin(u),.082,i%3?0xd95625:cream);
    }
  }
  for(const s of [132,176,189,224,237,276,316,354,376,412,433]){
    for(const x of [-.215,.215])post(s+x,.17,-.22,.41,.114,iron);
    wall(s-.42,s+.42,.17,.423,.14,.23,iron);
  }
}

// Recessed metal doors, brick sill and high vents on the SHORT side streets.
// Positive offset always points out of the building, even when facing east.
function endWall(kit,at,len,c,high=7.94){
  const {wall,post}=frame(kit,at);
  const count=Math.round(len/5.2),d=len/count;
  wall(0,len,.08,.49,.78,.25,c);
  wall(-.05,len+.05,.14,high,.29,.54,0xc3bdac);
  for(let i=0;i<count;i++){
    const a=d*i+.26,b=(i+1)*d-.17;
    wall(a-.26,a,.13,high/2,high,.34,0xb9b29f);
    wall(a+.44,b-.44,.14,high-1.59,1.07,.2,glass);
    wall(a+.26,b-.26,.23,high-2.14,.12,.45,cream);
    for(let x=a+.68;x<b-.54;x+=.89)wall(x,x+.058,.27,high-1.59,1.12,.12,steel);
    if(i===1||i===count-2){
      wall(a,b,.26,2.28,4.39,.18,0x636864);
      for(let h=.53;h<4.43;h+=.53)wall(a,b,.36,h,.06,.08,steel);
      wall(a-.12,b+.12,.53,4.54,.21,1.18,c);
    }
  }
  post(len-.53,.27,.07,high,.09,iron);
  for(const h of [.66,3.28,6.91])wall(len-.68,len-.38,.27,h,.077,.21,steel);
}
function dayi(kit){
  // C8: pier2.khcc.gov.tw/stores/info/55 and ruhcafe.com/pages/ruhcafe-no5.
  // Recesses stop short of the separately rendered glazed café corner.
  for(const [i,[a,b,n,m,end,shift]] of sheds.entries()){
    const p=(x,d)=>q(x,n+(m-n)*(x-a)/(b-a)-d);
    const {wall,rod,side,post}=frame(kit,p);
    const tone=[0xbab5a6,0x958777,0xad9a84,0xb8af96,0x9e8e7f][i];
    wall(a,b,.21,8.07,.86,.54,tone);
    wall(a-.12,b+.12,.33,8.56,.21,.72,0xddd2b8);
    for(const y of [9.14,9.64])rod(a,.48,y,b,.48,y,.036,ink);
    for(let x=a;x<b;x+=1.51)post(x,.48,8.65,9.64,.034,ink);
    for(let z=i===2?2:0;z<3;z++){
      const width=(b-a)/3,x=a+z*width,u=x+width;
      wall(x,x+.41,.26,4.21,8.37,.57,0xb8b19d);
      wall(x+.44,u-.14,.19,6.9,1.13,.24,0x495a57);
      for(let t=x+.52;t<u;t+=.81)wall(t,t+.07,.36,6.9,1.17,.12,iron);
      wall(x+.41,u-.12,.51,4.8,.19,1.24,iron);
      for(const t of [x+.63,u-.43])rod(t,.16,5.84,t,1.11,4.9,.049,iron);
      if(z!==1)continue;
      // A dark inset pair of doors, eight panes across and a low kickplate.
      wall(x+.6,u-.5,.27,2.33,4.56,.27,0x334748);
      for(let h=.84;h<4.62;h+=1.22)wall(x+.61,u-.51,.43,h,.081,.09,ink);
      for(let r=0;r<=8;r++){
        const t=x+.62+(width-1.17)*r/8;
        wall(t,t+.064,.43,2.33,4.5,.104,iron);
      }
      wall(x+.6,u-.5,.42,.43,.67,.17,tone);
      for(const sign of [-1,1])post((x+u)/2+sign*.16,.53,.95,1.56,.031,steel);
    }
    // Projecting round sign, restrained to the first pier of the reveal.
    const h=i===2?b-1.48:a+1.34;
    side(h,0,1.6,3.88,.092,.089,ink);
    post(h,1.2,3.38,3.91,.032,ink);
    rod(h-.062,1.2,3.14,h+.062,1.2,3.14,.427,ink);
    rod(h-.078,1.2,3.14,h+.078,1.2,3.14,.34,i%2?0xae6948:cream);
    for(const [x,l,t] of [[a,n,-1],[b,m,1]]){
      // Leave the glazed side and seating of the real C8 shop untouched.
      const skip=i===2&&t===-1?14:.45;
      endWall(kit,(s,d)=>q(x+shift*(s+skip)/(end-l)+t*d,l+s+skip),end-l-skip,rust);
    }
  }
  // Transverse street, behind the C8 row, and the long north wall at Dayi.
  for(const [x,n,u,m] of [[372,81.4,391.3,81],[399.4,82.2,418.8,81.3],[427,79.7,446,79.5],[452.5,82.8,471.7,82.2]]){
    endWall(kit,(s,d)=>q(x+s,n+s*(m-n)/(u-x)-d),u-x,0x745645);
  }
  endWall(kit,(s,d)=>q(471.7+s*.029+d,82.2+s),40.9,rust);
  endWall(kit,(s,d)=>q(498.8-s*.012-d,76.3+s),51.4,0x6a7a78);
}
function crossStreets(kit){
  // Maintain the offset of the two P2/P3 returns on each side of the
  // lane. The annex across the inner gap has its own white tile model.
  for(const [w,n,len,t,drift] of [[655.4,-2.7,18.4,-1,-.1],[721.4,-3.2,18.6,1,0],[797.5,-3.8,20.1,1,.2]]){
    endWall(kit,(s,r)=>q(w+drift*s/len+t*r,n-s),len,t===1?0x764e43:rust);
  }
  // The existing 8 m shells in walking-blocks use the longest wall to
  // compute a roof ridge 2.4 m above the eave. Close just the open gable
  // planes. Each end follows the actual roof slope, including the skew
  // where the ridge is offset from the middle of the far eave.
  for(const [w,n,x,m,t,ridge] of [[655.38,-2.45,655.55,-21.68,-1,-12.07],
    [721.56,-2.95,720.84,-21.72,1,-12.57],[730.96,-2.19,731.1,-23.66,-1,-12.93],
    [797.57,-4.04,797.28,-24.16,1,-13.43]]){
    const at=(s,d)=>q(w+(x-w)*(s-n)/(m-n)+t*d,s);
    const {rod}=frame(kit,at);
    const a=at(n,.09),b=at(m,.09),c=at(ridge,.09);
    const h=8.12,r=10.52;
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute([
      a[0],h,a[1],b[0],h,b[1],c[0],r,c[1]],3));
    geometry.computeVertexNormals();
    const material=new THREE.MeshLambertMaterial({color:new THREE.Color(0x999b96).convertSRGBToLinear(),side:THREE.DoubleSide});
    kit.group(...c).add(new THREE.Mesh(geometry,material));
    rod(n,.18,h,m,.18,h,.088,rust);
    for(const end of [n,m]){
      rod(end,.17,h,ridge,.17,r,.106,rust);
      rod((end+ridge)*.5,.21,h,ridge,.21,r-.06,.083,rust);
    }
    rod(ridge,.24,h,ridge,.24,r,.084,rust);
  }
  endWall(kit,(s,d)=>q(620+s,-11.9+s*.036+d),16.7,0x727e74);
  // Opposite the long façades and bridge, looking inland and back.
  for(const [w,n,len,t,drift] of [[561.6,32.8,25.3,-1,-.3],[637.4,31.8,25.4,1,-.7],
    [652.5,31.3,27.2,-1,.4],[705.1,30,27.2,1,.5],[727.4,30.4,29.3,-1,.2],
    [797.9,32,27.6,1,.4],[820.4,30.7,18.9,-1,.1],[892.8,29.2,18.9,1,.4]]){
    endWall(kit,(s,r)=>q(w+drift*s/len+t*r,n+s),len,w<800?0x777d73:rust);
  }
  for(const [a,b,n] of [[565,597,26.5],[603,633,25.1],[655,706,24.2],[731,793,28.4],[823,851,27],[860,889,25.9]]){
    for(let x=a;x<b;x+=13.2){
      kit.tree(...q(x,n),.68+.082*Math.cos(x),.98,.086);
      kit.panel(q(x-.78,n),q(x+.78,n),.133,.133,1.26,0x777950);
    }
  }
  for(const [s,n] of [[494,60],[569,59],[636,57],[716,56],[802,57],[815,32]])twinLamp(kit,q,s,n);
}
function c13(kit){
  for(const [s,n] of [[833,-15],[868,-14],[893,-19],[996,-25],[1036,-25],[1025,30],[1044,24]])twinLamp(kit,q,s,n);
  for(const [w,t] of [[895.8,-1],[913,1]]){
    const {wall}=frame(kit,(s,d)=>q(w+t*d,-7-s));
    for(const h of [1.7,5.72]){
      wall(0,14,.09,h+1.89,.26,.36,cream);
      for(const x of [1,5,9]){
        wall(x,x+3.16,.04,h,2.33,.21,glass);
        wall(x-.07,x+3.23,.14,h-1.17,.134,.47,cream);
        for(let i=1;i<5;i++)wall(x+i*.63,x+i*.63+.051,.169,h,2.37,.07,steel);
      }
    }
  }
  // Carry the dark recessed bays and paired guards around the corner.
  // Stay behind the upright white fins of the existing garage model.
  const {wall,post}=frame(kit,q);
  for(const [a,b,n] of [[902.3,909.2,26],[909.4,939,43.4],[939,946,39.4],
      [946.3,957.2,34.7],[957.1,972.2,25.6],[972.4,982.2,24.1]]){
    for(let x=a;x<b-1.1;x+=5.27){
      const u=Math.min(x+5.22,b-.06);
      for(const h of [3.6,7.26,11]){
        wall(x+.49,u,n-.54,h-1.46,2.3,.113,0x374d57);
        wall(x+.48,u,n-.65,h-2.41,.36,.31,0x697d84);
        for(const y of [h-2.1,h-1.71])wall(x+.47,u,n-.799,y,.067,.075,steel);
        post((x+.48+u)/2,n-.799,h-2.43,h-1.69,.041,steel);
      }
    }
  }
  // The opposite garage turns back from the blue front pillars.
  for(const [w,n,len,t] of [[909.2,26,17.3,1],[957.1,25.6,9.1,-1],[982.65,24.5,27.7,1]]){
    const {wall}=frame(kit,(s,d)=>q(w+t*d+s*.023,n+s));
    wall(0,len,.27,6.46,12.9,.61,0x7899a7);
    for(const h of [3.54,7.18,10.92]){
      wall(0,len,.6,h,.48,.39,cream);
      wall(0,len,.61,h-1.08,1.27,.13,0x37484c);
      for(const y of [h-.79,h-1.04])wall(0,len,.74,y,.087,.081,steel);
    }
    for(let s=0;s<len;s+=4.92)wall(s,s+.47,.62,6.43,12.85,.45,cream);
  }
}

// 蓬萊路 heading south. The port authority's directions to the archive
// (kh.twport.com.tw/zh-TW/about/Articles?a=905) confirm the order of
// the appliance bays, police building and historic office.
function penglai(kit){
  const {wall,post,rod}=frame(kit,south);
  endWall(kit,(s,r)=>q(1046.7+s,24.7-s*.046-r),23.8,0x788b87);
  endWall(kit,(s,r)=>q(1073.1-s,-17.1+s*.041+r),24.4,0x6b7374,7.83);
  endWall(kit,(s,r)=>q(1072.35-s,-64+s*.004-r),24.95,0x6b7374,7.83);
  endWall(kit,(s,r)=>q(1067.6-s,-150+s*.014-r),14.8,rust);
  for(let i=0;i<8;i++){
    const s=17.8+i*5.63;
    for(const h of [2.79,3.42,4.51,6.09,7.16])wall(s+.46,s+5.48,1073.74,h,.086,.077,steel);
    wall(s+.5,s+5.48,1073.79,4.83,.215,.21,ink);
    for(const x of [s+1.57,s+4.19])wall(x,x+.09,1073.76,6.63,1.21,.086,steel);
    wall(s+.52,s+5.47,1074.05,4.943,.064,.17,light);
    // Fixed lintel beacons, retaining the open strip along the outer piers.
    rod(s+.245,1074.09,4.55,s+.245,1074.21,4.55,.138,ink);
    rod(s+.245,1074.2,4.55,s+.245,1074.28,4.55,.11,0xad483a);
  }
  for(const x of [77.2,81.84,92.28,96.92]){
    wall(x,x+1.99,1068.78,2.17,2.17,.085,glass);
    for(const t of [.16,.48,.8,1.12,1.44,1.76])post(x+t,1068.91,1.11,3.21,.031,cream);
  }
  for(const h of [1.01,3.34,4.93,7.37])wall(74,99,1068.8,h,.127,.31,cream);
  for(let s=108;s<147;s+=5){
    for(const h of [6.55,9.74]){
      wall(s+.04,s+3.96,1068.99,h-.94,.15,.42,cream);
      for(const d of [.99,2,3.01])wall(s+d,s+d+.074,1068.96,h,1.79,.076,cream);
      wall(s+.17,s+3.84,1068.97,h+.45,.068,.109,cream);
    }
    wall(s+4.32,s+4.83,1069,2.77,3.48,.413,0xe2d3b9);
    wall(s+4.19,s+4.95,1069.02,4.2,.25,.57,cream);
    for(const t of [1.06,2.12,3.18])wall(s+t,s+t+.098,1069.04,2.21,4,.085,0x9d8568);
    wall(s,s+4.32,1069.05,3.36,.114,.11,0xa59480);
  }
  // Gabled warehouses on the far side of the rails. Preserve their pitch.
  for(const [a,b,w] of [[5,43,1107.35],[78,100,1111.36],[103,120,1111.94]]){
    const c=(a+b)/2;
    wall(a,b,w-.18,7.58,.25,.49,cream);
    for(const x of [a+.34,b-.34])post(x,w-.28,.12,7.57,.089,iron);
    for(let i=1;i<6;i++){
      const s=a+(b-a)*i/6,h=10.4-Math.abs(c-s)*4.94/(b-a);
      post(s,w-.14,7.59,h,.068,cream);
    }
    for(let x=c-1.11;x<c+1;x+=.37)wall(x,x+.17,w-.21,8.85,1.42,.15,0x544b42);
  }
  for(const [n,w,d] of [[-43.2,1108,-1],[-77,1112,1],[-121,1112.3,-1]]){
    endWall(kit,(s,r)=>q(w+s,n-s*.015+d*r),20.1,0x99604b,7.83);
  }
  for(const [x,n] of [[1108,-171],[1108,-217],[1121,-195],[1148,-198]])twinLamp(kit,q,x,n);
  for(const w of [1108,1120,1137,1151])kit.tree(...q(w,-164.2),.89,.95);
}

function kwLetters({group,P}){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=144;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.fillStyle='#faf9f2';
  ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='bold 126px sans-serif';
  ctx.fillText('棧貳庫',6,77,396);
  ctx.fillRect(428,11,6,122);
  ctx.font='bold 52px sans-serif';
  ctx.fillText('KAOHSIUNG PORT',464,41,552);
  ctx.fillText('WAREHOUSE NO.2',464,107,552);
  const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshBasicMaterial({map,alphaTest:.45,toneMapped:false});
  material.addEventListener('dispose',()=>map.dispose());
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(8.86,1.24),material);
  const pt=k(12.38,-3.416);
  sign.position.copy(P(pt,5.33));sign.lookAt(P(k(12.38,-7),5.33));
  group(...pt).add(sign);
}

// KW2 entrance, dining terrace and working quay. Reference views:
// khh.travel/image/37467/1920x1080 and enews-life.com.tw/2023/11/576124/.
function warehouseTwo(kit){
  const {wall,side,rod,post}=frame(kit,k);
  for(const n of [2.5,5,7.5,10,12.5,15,17.5]){
    const h=10.26-Math.abs(10-n)*.191;
    rod(-6,n,h,0,n,h,.066,steel);
  }
  for(const s of [-6,-2]){
    side(s,.14,19.86,8.27,.22,.18,iron);
    for(const n of [2.5,5,7.5,10,12.5,15,17.5]){
      const h=10.26-Math.abs(10-n)*.191;
      post(s,n,8.31,h,.052,steel);
      rod(s,n,h,s,n+(n>=10?2.5:-2.5),8.29,.049,steel);
    }
  }
  // East gable in the port plaza. See the open portal from both sides:
  // travelER Luxe 190002157 and epochtimes.com/b5/18/4/1/n10267995.htm.
  // Concrete end wall with one recessed entrance, visible through the cage.
  side(-.28,.14,19.86,4.1,8.12,.59,0xb9b5a5);
  for(const y of [.48,4.94,7.92])side(-.66,.15,19.85,y,.175,.27,0x968f80);
  for(let i=0;i<32;i++){
    const a=i*.625,h=2.06-.193*Math.abs(a+.3125-10);
    side(-.23,a,a+.625,8.11+h/2,h,.52,0xb1ae9e);
  }
  for(let i=0;i<14;i++){
    const a=.2+i*1.4;
    side(-.586,a,a+.036,4.24,7.11,.048,0xaba596);
    for(let j=1;j<6;j++){
      const h=1.16+j*1.031;
      side(-.609,a,a+1.4,h,.023,.052,0xa5a293);
    }
  }
  side(-.63,7.18,12.82,2.08,3.87,.26,0x544e3e);
  side(-.82,7.64,12.36,1.86,3.19,.158,0x213037);
  for(let d=0;d<=6;d++){
    const n=7.64+d*.787;
    side(-.946,n-.033,n+.033,1.84,3.32,.108,0x988675);
  }
  for(const y of [.3,2.84,3.49])side(-.96,7.62,12.4,y,.107,.121,iron);
  for(const n of [7.32,12.68])wall(-1.44,-.52,n,2.01,3.81,.33,0x978b73);
  side(-1.04,7.13,12.87,3.92,.23,1.17,0x80745e);
  // Three transverse frames tied at two heights, with open sightlines
  // through the middle bay. Kept inside the original -6 m post line.
  for(const s of [-6,-2]){
    for(const y of [3.94,4.37])side(s,0,20,y,.172,.178,0x6d7b81);
    for(const n of [2.5,5,7.5,12.5,15,17.5]){
      const h=10.26-Math.abs(10-n)*.191;
      for(const d of [-.18,.18])side(s,n+d-.056,n+d+.056,h/2+.08,h-.14,.156,0x819096);
      for(const y of [.28,4.14,8.1])side(s,n-.26,n+.26,y,.19,.237,iron);
      wall(s,0,n,4.11,.19,.161,steel);
    }
    side(s,2.49,17.5,7.91,.157,.215,steel);
  }
  for(const n of [0,20]){
    wall(-6,0,n,4.12,.19,.174,steel);
    for(let i=0;i<12;i++)post(-5.87+i*.465,n,.15,1.39,.034,steel);
    wall(-6,0,n,1.41,.079,.089,iron);
  }
  // Built-up block letters face the arrival plaza. Keep the small
  // characters secondary so the steel structure shows around the sign.
  for(const n of [7.6,9.3,10.7,12.5])post(-6.12,n,6.71,8.45,.045,iron);
  for(const h of [6.87,7.08,7.85])side(-6.14,7.1,12.93,h,.083,.065,iron);
  const strokes=[[[7.38,7.19],[7.38,8.26]],[[8.46,8.26],[7.5,7.73],[8.48,7.19]],
    [[8.77,8.26],[9.23,7.19],[9.73,8.17],[10.13,7.19],[10.68,8.26]],
    [[11.06,8.07],[11.32,8.26],[12.21,8.26],[12.53,8.09],[12.4,7.85],[11.22,7.41],[11.13,7.19],[12.57,7.19]]];
  for(const line of strokes)for(let i=1;i<line.length;i++){
    const [a,h]=line[i-1],[b,y]=line[i];
    rod(-6.22,a,h,-6.22,b,y,.157,ink);
    rod(-6.337,a,h,-6.337,b,y,.115,cream);
  }
  for(const [a,b] of [[.52,6.72],[13.25,19.48]]){
    side(-6.19,a,b,.214,.274,.52,0xbdb5a3);
    for(let n=a+.47;n<b;n+=1.73)post(-6.29,n,.22,.44,.072,steel);
  }
  for(let i=0;i<28;i++){
    const s=i*6.05;
    for(const y of [.71,3.38,5.62,6.38,7.32])wall(s+.43,s+5.98,-.978,y,.082,.088,iron);
    wall(s+.41,s+5.96,-2.78,4.524,.094,.163,ink);
    wall(s+1.7,s+4.8,-2.77,4.451,.067,.117,light);
    for(const x of [s+.66,s+5.83]){
      rod(x,-1.04,4.53,x,-3.23,4.52,.062,iron);
      if(i%3===0)post(x,-1.06,.5,4.47,.067,steel);
    }
    if(i%6===0)for(let h=1.3;h<4.35;h+=.39)wall(s+.54,s+5.84,-.883,h,.071,.11,steel);
  }
  for(const s of [8.27,12.48,16.46])post(s,-3.29,4.68,5.85,.053,iron);
  for(const y of [5.09,5.66])wall(8.06,16.75,-3.32,y,.067,.064,iron);
  kwLetters(kit);
  // Raised slab is at .48. Leave the three stairs, lawn, seats, apron
  // and west carousel clear. The seats face along the water.
  for(const [start,count,n] of [[4,5,-6.8],[38,3,-8.3],[55,4,-6.5],[121,4,-7.3],[154,2,-6.17]]){
    for(let i=0;i<count;i++){
      const s=start+i*4.38;
      for(const r of [n-.81,n,n+.81]){
        const top=r===n?1.261:.931,depth=r===n?.84:.38;
        for(const d of [-.76,.76])post(s+d,r,.476,top,.066,iron);
        for(const d of [-1,1])wall(s-1.06,s+1.06,r+d*depth*.25,top,.099,depth*.467,oak);
      }
      for(const d of [-.76,.76])side(s+d,n-.96,n+.96,.68,.13,.117,iron);
    }
  }
  for(let s=9;s<175;s+=31.5){
    for(const t of [-1,1]){
      rod(s+t*.27,-22.68,.21,s+t*.22,-22.89,-.14,.056,iron);
      post(s+t*.21,-22.29,.683,.739,.056,steel);
    }
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,b=a+Math.PI/5;
      rod(s+.47*Math.cos(a),-22.89,-.229+.47*Math.sin(a),s+.47*Math.cos(b),-22.89,-.229+.47*Math.sin(b),.138,ink);
    }
  }
}

// Jie Xing 1st St: align the small side façades with the mapped oblique
// footprints. Keep both north entrances open and the planted wall intact.
function jiexing(kit){
  const {wall,side,rod,post}=frame(kit,j);
  // The last edge of the apron is oblique to both KW2 and Jie Xing.
  // Stop short of the offset junction. Rail segments follow the bend.
  const rail=frame(kit,(s,n)=>[-1433-s,-1011.6-.121*s+n]);
  for(const [l,r] of [[0,9],[13,24],[25,39]]){
    const count=Math.ceil((r-l)/2.15);
    for(let i=0;i<=count;i++){
      const x=l+i*(r-l)/count;
      rail.post(x,0,.075,1.16,.064,cream);
      rail.post(x,0,.075,.21,.108,steel);
      if(!i)continue;
      const a=x-(r-l)/count;
      for(const y of [.47,.79,1.12])rail.wall(a,x,0,y,.078,.08,y>.5&&i%2?0xc45548:cream);
    }
  }
  for(const y of [2.51,6.45,10.31]){
    for(let s=30;s<86;s+=3.33){
      wall(s+.2,s+3.32,-16.36,y+.56,.106,.09,cream);
      wall(s+1.57,s+1.69,-16.38,y,2.21,.106,cream);
    }
    wall(28.14,88,-16.47,y+1.27,.24,.66,rust);
  }
  wall(55,68,-12.76,3.86,.177,.092,steel);
  for(const s of [55,61,68]){
    post(s,-13.3,.1,.55,.31,iron);
    side(s,-16.38,-12.97,3.51,.26,.38,0xbabcb1);
  }
  for(const [a,b,n,m] of [[3.1,25.9,-14.5,-14.4],[90.1,102.8,-16.6,-15.9],[104.6,117.5,-15.6,-15],[119,144.9,-11.1,-9.9]]){
    const p=(s,r)=>j(a+s,n+s*(m-n)/(b-a)+r),facade=frame(kit,p);
    const len=b-a;
    facade.wall(0,len,.2,8.95,.47,.65,0xaea692);
    for(let s=.58;s<len-2.8;s+=3.71){
      for(const h of [2.34,6.58]){
        facade.wall(s,s+2.7,.12,h,2.31,.205,glass);
        facade.wall(s-.12,s+2.78,.26,h-1.16,.161,.47,cream);
        facade.wall(s+1.3,s+1.4,.26,h,2.35,.1,steel);
      }
      facade.wall(s-.19,s+2.91,.72,4.11,.23,1.56,a<119?0xc8be9f:0x778680);
      facade.rod(s,.15,5.03,s,1.44,4.23,.042,iron);
      facade.post(s-.21,.27,.11,8.79,.068,steel);
    }
  }
  for(let s=47.66;s<138;s+=5.61){
    for(const h of [.62,1.04,1.46,1.88])wall(s+.49,s+5.5,6.73,h,.025,.077,0xb4b29f);
    wall(s+.05,s+.42,6.59,1.89,.244,.154,0x527883);
  }
  for(const s of [13.8,25.82,52.2,78.55,130]){
    post(s,-6.46,.1,1.96,.185,0xb7b39e);
    post(s,-6.46,1.96,2.06,.237,iron);
    post(s,-6.46,2.06,2.32,.162,light);
    post(s,-6.46,2.32,2.38,.19,iron);
    rod(s,-6.46,.52,s,-7.12,.52,.071,iron);
  }
  const {scooter}=parkedVehicles(kit);
  for(const i of [0,1,3,4,7])scooter((x,n)=>j(131+i*1.21+n,-7.72+x),.08,i);
}

function xinbin(kit){
  const {wall,post,rod}=frame(kit,f);
  for(const [a,b] of [[14,39],[45,74]]){
    for(let s=a+.5;s<b-3;s+=4.48){
      for(const h of [4.91,8.35]){
        wall(s-.13,s+3.71,7.69,h-1.01,.144,.52,cream);
        wall(s,s+3.6,7.73,h+.48,.099,.134,cream);
        for(const x of [s+.94,s+1.8,s+2.66])post(x,7.73,h-.94,h+.94,.042,steel);
      }
    }
  }
  for(const [a,b] of [[113,123],[130,153]]){
    wall(a,b,-4.68,2.64,.163,.42,0xbeb6a2);
    for(let s=a+.12;s<b;s+=3.69)wall(s,s+.24,-4.64,1.39,2.65,.37,0xafa996);
  }
  // Harbour mooring hardware. The fenders have a separate continuous
  // model along this edge. Tie the cable loops to the existing blue bitts.
  for(let s=132;s<238;s+=11.4){
    for(const h of [.16,.234,.308]){
      post(s,4.42,h-.035,h+.035,.179,0xb6a081);
    }
    rod(s,4.57,.245,s+.42,4.89,.136,.029,0xa69276);
    rod(s+.42,4.89,.136,s+.58,5.26,-.14,.03,0xa69276);
  }
  // Coloured houses: rolling steel grilles, drip edges, awning brackets
  // and rooftop tanks. Follow the 10.47 m rhythm up to the bend at 239.
  for(let i=0;i<5;i++){
    const a=180+10.47*i,b=a+5.14,end=a+10.45;
    wall(a,end,-2.77,9.16,.217,.68,i%2?0xa3bdb3:0xc4a493);
    for(const h of [2.7,6.5]){
      wall(a+.69,a+3.88,-2.31,h+.94,.135,.69,cream);
      for(const y of [h-.51,h+.47])wall(a+.84,a+3.67,-2.38,y,.061,.073,steel);
    }
    wall(b+.48,end-.59,-2.71,2.05,3.9,.24,i%2?0x827f77:0x676f6f);
    for(let h=.39;h<4;h+=.41)wall(b+.52,end-.64,-2.57,h,.064,.068,steel);
    wall(b+.91,end-.93,-2.73,6.61,2.13,.31,glass);
    for(let x=b+1.1;x<end-.87;x+=.47)post(x,-2.46,5.58,7.65,.035,cream);
    for(const h of [5.54,6.33,7.71])wall(b+.79,end-.85,-2.46,h,.095,.21,cream);
    post(b+.08,-2.49,.13,9.21,.078,steel);
    if(i!==1){
      for(let x=b+.12;x<end-.12;x+=.36)wall(x,x+.34,-1.94,4.24,.116,1.85,i%2?0x76919f:0x8a9a9b);
      wall(b+.12,end,-1.04,4.18,.17,.111,iron);
      for(const x of [b+.38,end-.34])rod(x,-2.64,5.04,x,-1.14,4.26,.042,iron);
    }
    if(i%2===0){
      const x=b+1.36;
      post(x,-6.42,9.09,9.46,.75,iron);
      post(x,-6.42,9.46,11.27,.97,steel);
      for(const y of [9.53,10.14,10.75,11.19])post(x,-6.42,y,y+.063,1.021,cream);
      post(x,-6.42,11.27,11.48,.48,iron);
    }
  }
  const {scooter}=parkedVehicles(kit);
  for(const s of [19,20.16,22.54,31.25,32.46,54,55.19,57.55,74,75.34,88.3,89.49]){
    scooter((x,n)=>f(s+n+.16*x,-6.61+x),.066,Math.floor(s));
  }
}

// Low-angle views across the turf and the railway. Keep the long sightline
// down the water and both ends of the sheds unobstructed.
function inlandPark(kit){
  const {wall,rod}=frame(kit,q);
  // Edge of the mapped green polygon behind the east-west brick beds.
  for(const [x,n,scale] of [[27,49,.8],[33,54,.96],[42,49,.69],[49,42,.9],[54,52,1.02],
    [69,39,.82],[73,44,1.07],[83,51,.83],[96,43,.97],[105,41,.73],
    [112,53,.96],[125,41,.85],[133,45,1.08],[152,39,.86],[157,32,.8]]){
    kit.tree(...q(x,n),scale,1.1,.056);
    for(const d of [-1,1])rod(x+.84*d,n+.36,.09,x,n,2.24,.045,0x736142);
  }
  // Segment the existing long planter caps with stretcher joints and
  // a coping, avoiding the openings to the hexagonal promenade.
  for(let a=32;a<=161;a+=14){
    wall(a,a+11.6,16.52,.47,.082,.115,0xc29a79);
    for(const y of [.198,.31,.424])wall(a,a+11.6,16.555,y,.017,.049,0xb59b86);
    for(let i=0;i<24;i++){
      const x=a+i*.478;
      wall(x,x+.025,16.56,i%2?.246:.364,.108,.047,0xb8a18a);
      wall(x,x+.484,17.26,.804,.143+.134*Math.sin(i*.93+a),1.12,i%3?0x73873e:0x8f993a);
    }
  }
}

function penglaiReturns(kit){
  // The long sides open onto the lane between the first and second
  // warehouse rows. Follow the full length of each mapped eave, not
  // just the first twenty metres visible around the corner.
  for(const [w,n,d,v] of [[1112,-77,1,-1.5],[1112.3,-121,-1,-1]]){
    const p=(s,r)=>q(w+s,n+v*s/73+r*d),{wall,post,rod}=frame(kit,p);
    wall(0,73.3,.32,7.79,.23,.76,0x874936);
    wall(0,73.3,.26,.49,.69,.44,0x796c5e);
    for(let i=0;i<10;i++){
      const a=i*7.34;
      wall(a,a+.48,.27,3.97,7.49,.49,0xb8af9e);
      if(i>2){
        wall(a+.84,a+6.89,.25,6.36,1.46,.218,0x354945);
        for(let x=a+1.1;x<a+6.84;x+=.79)post(x,.42,5.63,7.08,.046,steel);
        wall(a+1.04,a+6.63,.31,2.47,4.63,.27,i%3?0x696e67:0x59493f);
        for(let h=.83;h<4.81;h+=.47)wall(a+1.04,a+6.63,.474,h,.057,.066,steel);
      }
      wall(a+.08,a+7.24,.98,5.13,.17,2.16,0x827668);
      wall(a+.08,a+7.24,2.04,5.12,.24,.145,rust);
      for(const x of [a+.69,a+6.81])rod(x,.29,6.44,x,2.02,5.16,.066,rust);
    }
  }
  // Recesses behind the paired windows of the three rail-facing gables.
  const {wall,rod,post}=frame(kit,south);
  for(const [a,b,w] of [[5,43,1107.35],[78,100,1111.36],[103,120,1111.94]]){
    wall(a,b,w-.31,.59,1.06,.39,0x928576);
    for(let s=a+1;s<b-1;s+=3.5){
      wall(s-.13,s+1.76,w-.4,1.67,.178,.61,0xddd5c1);
      wall(s-.18,s+1.83,w-.43,6.43,.18,.83,0x98745c);
      for(let y=2.64;y<6.1;y+=.95)wall(s,s+1.6,w-.346,y,.064,.106,0x84948c);
      for(const x of [s-.04,s+1.61]){
        post(x,w-.36,1.69,6.42,.069,0xdbd4c0);
        rod(x,w-.18,6.96,x,w-.79,6.54,.047,rust);
      }
    }
    // Rust-coloured knee braces beneath the gable fascia.
    for(const sign of [-1,1]){
      const x=sign===1?a:b;
      rod(x+.31*sign,w-.41,6.33,x+1.6*sign,w-.41,7.51,.101,rust);
    }
  }
}

export function pierBlocks(kit){
  const visible=p=>kit.nearby.has(kit.key(...p));
  parkingBays(kit);
  if(visible(q(70,41)))inlandPark(kit);
  if(visible(q(1113,-68)))penglaiReturns(kit);
  if(visible(q(56,184)))music(kit);
  if(visible(q(250,2)))marina(kit);
  if(visible(q(414,47)))dayi(kit);
  if(visible(q(714,17)))crossStreets(kit);
  if(visible(q(948,4)))c13(kit);
  if(visible(q(1090,-81)))penglai(kit);
  if(visible(k(77,1)))warehouseTwo(kit);
  if(visible(j(76,3)))jiexing(kit);
  if(visible(f(117,1)))xinbin(kit);
}
