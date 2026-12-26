// C13 south crossing to KW2. Rails and pedestrian marks refer to the same
// wharf grid as the C13 shelters. The warehouse has a slightly different yaw.
import {quay as q} from './music-quay.js?v=p2';
const k=(s,n)=>[-1256-.8944*s+.4472*n,-946-.4472*s-.8944*n];
const grey=0xafb2ae,white=0xe3e1d8,steel=0x434e50,red=0xa34434;
const lane=(s,n)=>[-1478.5-s,-1022.4-.0623*s+n];

export function portGround(quad,finish,strip){
  finish('kwApron','asphalt_02.jpg',0xaaa9a2);
  finish('kwSetts','herringbone_pavement.jpg',0xdbb590);
  finish('kwRed',null,0xb94436);
  const rect=p=>(a,b,l,r,t,y=.083)=>quad(p(a,l),p(a,r),p(b,l),p(b,r),y,t);
  const road=rect(q),quay=rect(k),street=rect(lane);
  // Grass track across the east walk. Keep paint below the heads of the rails.
  road(1073.4,1078.1,-17.1,11,'slabs',.074);
  for(const n of [1.35,-7.8]){
    road(1073.9,1077.9,n,n+.22,'yellow',.083);
    for(let j=0;j<5;j++)road(1074+j*.79,1074.39+j*.79,n+.44,n+.55,'line',.084);
  }
  road(1073.4,1077.2,-65,-17,'slabs');
  road(1068,1077.25,-108,-65,'path');
  road(1068,1077,-150,-108,'kwApron');
  road(1070.6,1073.8,-155,-104.4,'paintedWalk',.086);
  for(const side of [1070.6,1073.7])road(side,side+.1,-145,-105,'line',.088);
  for(let n=-134;n<-116;n+=3){
    quad(q(1068.6,n),q(1068.6,n+.12),q(1076.5,n+6),q(1076.5,n+6.12),.089,'yellow');
    quad(q(1068.6,n+6),q(1068.6,n+6.12),q(1076.5,n),q(1076.5,n+.12),.089,'yellow');
  }
  road(1077.2,1077.39,-89,-16.8,'kwRed');
  road(1070,1104,-151.05,-147.3,'paintedWalk',.087);
  for(let w=1074.5;w<1099;w+=1.04)road(w,w+.51,-150.91,-147.45,'line',.09);
  for(let n=-166;n<-151;n+=1.04)road(1083,1086.3,n,n+.52,'line',.09);
  strip([[1107.4,-149.7],[1099.8,-176.6],[1098.2,-206.9],[1098.1,-220.4],[1099.6,-249.6]].map(p=>q(...p)),4.25,'slabs',.082);
  // East plaza, lower asphalt walk and yellow quay line. Side stairs run
  // up to the building, not along the lower route.
  quay(-31,1,-22.3,37,'kwSetts',.081);
  quay(-7,184,-22.75,-14.2,'kwApron',.084);
  quay(184,200,-19.7,4,'slabs',.082);
  quay(0,174,-13.9,0,'slabs',.087);
  quay(0,174,-14.28,-13.9,'line',.091);
  quay(-6,176,-21.77,-21.5,'yellow',.088);
  for(let i=0;i<174;i+=3)quay(i,i+.07,-21.4,-20.84,'line',.089);
  strip([[-1436,-1017.4],[-1443.6,-1015.3],[-1478.5,-1022.4]],7.6,'road',.082);
  street(0,154,-4.6,4.6,'road');
  for(const n of [-.2,.1])street(0,141,n,n+.1,'yellow',.087);
  for(const n of [-4.46,4.35])street(0,141,n,n+.11,'kwRed',.088);
  for(const s of [72,145])for(let n=-4.4;n<4;n+=.98)street(s,s+3.32,n,n+.48,'line',.089);
  street(0,148,4.6,6.31,'slabs');
  street(32,90,-12.8,-4.6,'path');
}

export function portFront({harbor,panel,beam,P,tree,slab}){
  const box=p=>(a,b,n,y,h,d,c)=>panel(p(a,n),p(b,n),y,h,d,c);
  const post=(p,a,b,r,c)=>beam(P(p,a),P(p,b),r,c);
  const face=(s,n)=>q(n,-s),east=box(face);
  // Three separate street fronts on the mapped footprints. Their ground
  // floors differ markedly in depth and in the size of the openings.
  east(17.6,63.2,1073.43,4,7.95,.22,grey);
  for(let i=0;i<8;i++){
    const s=17.8+i*5.63;
    east(s+.38,s+5.48,1073.61,2.45,4.42,.19,0x4c5e63);
    east(s+.38,s+5.48,1073.63,6.6,1.29,.15,0x496570);
    for(const a of [s,s+2.9])east(a,a+.2,1073.72,3.72,7.2,.18,grey);
    east(s,s+.48,1073.83,2.62,5.18,.64,0xc3c3bb);
    east(s+.08,s+.34,1074.18,2.52,.94,.12,0xb09467);
  }
  east(17.4,63.5,1073.79,5.23,.49,.95,0x545c5b);
  east(74,103.3,1068.2,4,7.97,.33,0xb3b5b1);
  for(const h of [2.2,6.18]){
    east(74.5,102.5,1068.52,h,2.34,.28,0x4e6974);
    for(let s=74;s<103;s+=2.32)east(s,s+.13,1068.68,h,2.46,.18,white);
  }
  east(76,99,1069,4.15,.85,1.3,0x285077);
  post(face(100,1068.21),0,9.7,1.98,0x949897);
  for(const s of [76,80,96])east(s,s+3.3,1071.9,.59,.95,1.45,0x6c863e);
  east(107.3,149,1068.42,5.7,11.35,.57,0xeadfcc);
  for(const y of [4.61,8,11.21])east(107.3,149,1068.92,y,.42,1.42,red);
  for(let s=108;s<147;s+=5){
    east(s,s+4.32,1068.89,2.22,4,.19,0x414746);
    for(const y of [6.55,9.74])east(s+.17,s+3.84,1068.8,y,1.8,.2,0x526368);
    east(s+4.27,s+4.88,1068.87,.54,.98,.57,red);
  }
  for(const s of [20,49,81,111,139]){
    post(face(s,1077.09),.07,6.8,.095,white);
    beam(P(face(s,1077.09),6.8),P(face(s,1078.75),7.3),.07,grey);
    east(s-.19,s+.19,1078.87,7.28,.15,.92,white);
  }
  for(const [a,b,w] of [[5,43,1107.35],[78,100,1111.36],[103,120,1111.94]]){
    east(a,b,w,4,7.94,.29,0xb0ae9d);
    for(let s=a+1;s<b-1;s+=3.5){
      east(s,s+1.6,w-.19,4,4.58,.18,0x364d4b);
      east(s+.73,s+.83,w-.29,4,4.58,.06,0x879282);
    }
    const peak=face((a+b)/2,w);
    for(let i=0;i<2;i++){
      const end=i?a:b,p=face(end,w),e=face(end,w+21),r=face((a+b)/2,w+21);
      slab([p,e,r,peak,p],8.06,0x984c38,t=>t===r||t===peak?2.53:0);
      beam(P(peak,10.56),P(p,8.06),.14,red);
    }
  }
  // Keep all 35 posts off the mapped rail centreline, and retain the
  // gap at each crossing. The earlier alignment passed within 13 cm.
  const [offset,start,spacing]=harbor?[1086.8,-27,2.46]:[1090.1,-22,2.77];
  for(let i=0;i<35;i++){
    const n=start-i*spacing,here=q(offset,n);
    post(here,.07,.9,.063,0xc9673e);
    if(i<34)beam(P(here,.68),P(q(offset,n-spacing),.68),.022,steel);
  }
  for(const [a,b] of [[-180,-204],[-207,-228],[-230,-249]]){
    const w=1095.52;
    panel(q(w,a),q(w,b),.3,.53,.61,0x914e42);
    panel(q(w,a),q(w,b),.77,.57,.93,0x64833b);
    for(let n=a;n>b;n-=7.4)tree(...q(w,n),.89,1.14);
  }
  const front=box(k);
  // The warehouse quay follows the wall, not the angled road at its east end.
  front(0,170,-.28,4.06,8.1,.61,0xaaa897);
  for(let i=0;i<28;i++){
    const s=i*6.05;
    front(s+.34,s+5.86,-.73,2.55,4.19,.21,i%6===0?0x807c6d:0x364b4e);
    front(s+.34,s+5.86,-.71,6.49,1.77,.21,0x3a5259);
    for(let j=0;j<5;j++)front(s+.4+j*1.12,s+.51+j*1.12,-.9,4.16,6.2,.14,steel);
    front(s,s+.5,-.8,4,7.92,.56,0xc7c4b1);
    front(s,s+6.05,-1.7,4.7,.22,3.3,0x838680);
    front(s,s+6.05,-3.29,4.62,.29,.16,steel);
    beam(P(k(s+.28,-.68),5.82),P(k(s+.28,-3.24),4.72),.055,steel);
  }
  for(const s of [-6,-2,0]){
    for(const n of [0,20]){
      post(k(s,n),.1,8.35,.17,steel);
      beam(P(k(s,n),8.35),P(k(s,10),10.26),.18,steel);
      if(s<0)beam(P(k(s,n),8.35),P(k(s===-6?-2:0,n),8.35),.15,steel);
    }
  }
  for(const end of [0,20]){
    const a=k(0,end),b=k(170,end),c=k(170,10),d=k(0,10);
    slab([a,b,c,d,a],8.18,0xbcc0ba,t=>t===c||t===d?2.1:0);
    for(let s=0;s<=170;s+=3.2)beam(P(k(s,end),8.2),P(k(s,10),10.32),.048,grey);
  }
  for(const [a,b] of [[0,26],[34,80],[80,110],[119,144],[152,170]]){
    front(a,b,-7.05,.23,.5,13.8,0xd0cdc1);
    front(a,b,-13.95,.36,.32,.27,white);
    for(let s=a+1;s<b;s+=6.8){
      post(k(s,-13.04),.45,1.16,.08,steel);
      post(k(s,-13.04),1.15,1.21,.16,white);
    }
  }
  for(const [a,b] of [[26,34],[110,119],[144,152]]){
    front(a,b,-6.4,.23,.5,12.7,0xd0cdc1);
    for(let j=0;j<3;j++)front(a,b,-13.76+j*.4,.14+j*.135,.14,.41,0xe2ddd1);
  }
  front(76,101,-8,.52,.16,5.2,0x92a357);
  for(const s of [11,47,74,104,138,163]){
    post(k(s,-10),.45,6.8,.07,grey);
    post(k(s,-10),6.8,6.96,.62,0x909994);
    for(let i=0;i<3;i++)front(s+1,s+3.7,-11.6+i*.18,.91,.11,.158,0x885737);
    for(const t of [1.26,3.41])front(s+t,s+t+.19,-11.4,.68,.48,.55,steel);
  }
  for(let s=1;s<174;s+=4.08)front(s,s+3.92,-22.38,.19,.22,.62,0xb99b83);
  for(let s=9;s<175;s+=31.5){
    post(k(s,-22.31),.18,.6,.2,red);
    front(s-.48,s+.48,-22.31,.59,.24,.38,red);
  }
  // JieXing 1st Street. Shared roadway, no invented sidewalk to the market.
  const kerb=box(lane);
  for(let s=14;s<141;s+=5.61){
    kerb(s,s+5.62,6.88,1.11,2,.26,white);
    kerb(s,s+5.62,6.84,2.1,.18,.4,0x557885);
    kerb(s,s+.43,6.86,1.18,2.23,.48,grey);
    if(s<80)kerb(s,s+5.62,7.32,3.34,2.32,.2,0x6b8977);
    if(s%11.22<6)tree(...lane(s,5.49),1.1,.91);
  }
  kerb(28,88,-17.22,6.21,12.32,.96,0xa55745);
  for(const y of [2.51,6.45,10.31]){
    kerb(30,87,-16.63,y,2.21,.32,0x547981);
    kerb(30,87,-16.36,y-1.15,.22,.96,white);
    for(let s=30;s<86;s+=3.33)kerb(s,s+.19,-16.39,y,2.22,.28,white);
  }
  kerb(55,68,-14.91,3.84,.36,4.28,white);
  for(const s of [55,61,68])post(lane(s,-13.3),.12,3.85,.24,grey);
  for(const [a,b] of [[-25,12],[30,52],[78,129]]){
    kerb(a,b,-6.45,.53,.89,1.32,0x567637);
    for(let s=a+2;s<b;s+=8.4)tree(...lane(s,-7.5),1.39,.84);
  }
}
