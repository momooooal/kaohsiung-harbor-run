// East side of Bo'ai 1st Rd north of the bridge, seen from Xinde Rd,
// Lane 439 opposite (Jan 2026) and the sidewalk (Nov 2025). All five
// shells use the mapped lots, except the open western court. The old apartment
// bands are inappropriate for the single-storey workshop on Xinde Rd.
import streets from '../data/route-streets.js';

const keys=['1485,-4917','1424,-4878','1485,-4855','1487,-4834','1485,-4842'];
export const xindeKeys=keys;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const white=0xe5e4dc,slate=0x5d6865,blue=0x263969;
const length=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);

export function xindeBlock({panel,slab,P,beam,pole,sign,tree}){
  const lots=new Map();
  for(const [,ring] of streets.buildings){
    const id=ring[0].map(Math.round).join();
    if(keys.includes(id))lots.set(id,ring);
  }
  const [clinic,display,annex,service,rear]=keys.map(k=>lots.get(k));
  function wall(a,b,h,color,thick=.15){panel(a,b,h/2,h,thick,color)}
  function shell(r,h,color){
    slab(r,h,0xbfbeb4);
    for(let i=1;i<r.length;i++)wall(r[i-1],r[i],h,color);
  }
  shell(display,8.78,0xa3aeaa);
  // The narrow mapped triangle extended over the service court. From
  // the January junction view one can see the flags and portal behind
  // the billboard posts. Keep the enclosed east end and its return wall.
  const serviceReturn=[...annex.slice(0,2),[1446,-4844.61],annex[5],...annex.slice(6)];
  shell(serviceReturn,5.14,0xc2c1b7);
  shell(service,5.23,0x767f7c);
  shell(rear,5.07,0xb0aca2);

  // Extend the glazed forecourt around its south corner. Preserve
  // the northern access gap; the vehicle barrier is behind the walk.
  const shop=(s,r=0)=>[1420.4+.1*s+r,-4917+s];
  const glass=[0x4f6266,0x5a747a,0x52686b,0x4b6168];
  const along=(s,r=0)=>[1426.42+s,-4845.53-s*.136+r];
  const profile=s=>mix(shop(37,-1.02),shop(71.4,-1.02),s);
  for(let j=0;j<16;j++){
    const a=profile(j/16),b=profile((j+1)/16);
    wall(a,b,7.83,glass[j%4],.18);
    pole(a,7.81,.056,white);
  }
  for(const h of [.38,3.2,5.7,7.63])panel(shop(37,-1.15),shop(71.4,-1.15),h,.07,.1,white);
  for(const s of [37,71.4]){
    const end=shop(s,-1.03),p=s===37?display[0]:display[1];
    wall(end,p,8.29,s===37?0xdbd9cc:glass[1]);
  }
  panel(shop(37,-.44),shop(71.5,-.44),8.15,1.23,2.6,white);
  for(let s=37;s<71.4;s+=2.51)panel(shop(s,-1.76),shop(s+.025,-1.76),8.15,1.19,.031,0xbebdb4);
  for(let j=0;j<10;j++){
    const a=along(j*1.94),b=along((j+1)*1.94);
    wall(a,b,7.76,glass[(j+2)%4]);
    pole(a,7.72,.062,white);
  }
  for(const h of [.38,3.2,5.71])panel(along(0,.11),along(19.4,.11),h,.08,.09,white);
  panel(along(0,-.64),along(19.4,-.64),8.15,1.24,2.3,white);
  // Recessed doors in two silver frames. The high projecting brand cube
  // can be read both from Bo'ai and from the intersection.
  const box=(x,z,w,d,y,h,c)=>panel([x-w/2,z],[x+w/2,z],y,h,d,c);
  box(1430.7,-4850.27,7.7,6.71,10.63,3.65,blue);
  sign((s,r)=>[1426.81+r,-4846.96-s],.18,6.4,0,10.74,1.25,'V O L V O','#243963','#ffffff');
  sign((s,r)=>[1426.93+s,-4846.87+r],.41,7.26,0,10.74,1.22,'V O L V O','#243963','#ffffff');
  panel(shop(38,-1.26),shop(43.2,-1.26),6.61,1.75,.14,blue);
  sign((s,r)=>shop(43.2-s,r),.1,5.1,-1.36,6.58,.96,'VOLVO','#243963','#ffffff');
  for(const s of [52.5,55.1,57.7]){
    panel(shop(s,-1.38),shop(s+.061,-1.38),1.74,3.4,.15,white);
    pole(shop(s+.28,-1.53),1.68,.036,slate,.74);
  }
  for(const x of [1427.02,1433.48])box(x,-4842.97,.52,.68,2.21,4.42,white);
  box(1430.25,-4842.97,6.94,.68,4.56,1.04,white);
  sign((u,r)=>[1426.96+u,-4842.59+r],1.6,5,0,4.59,.81,'Service','#e5e4dc','#303438');
  box(1425.56,-4845.17,.55,1.5,1.53,3.05,blue);
  sign((s,r)=>[1425.23+r,-4844.44-s],.04,1.39,0,2.53,.35,'VOLVO','#243963','#ffffff');
  for(let j=0;j<3;j++)pole([1424.25+j*2,-4840.18],6.12,.045,0xa9ada9);
  for(const x of [1423.96,1428.6]){
    pole([x,-4839.93],.91,.089,0xd5a042);
    for(const h of [.55,.73])pole([x,-4839.93],h+.072,.094,white,h);
  }
  // This is a separate low workshop wing. Returns along the angled
  // cadastral edge, rather than an extra apartment over the service court.
  const side=(s,r=0)=>[1435.1+s,-4827.41+.143*s+r];
  panel(side(0,-.57),side(56.98,-.57),4.49,1.55,1.43,white);
  // Turn the glass and the fluted fascia into the forecourt.
  const returnPoint=(s,r=0)=>[1435.07-s*.177+r,-4827.4-s];
  panel(returnPoint(0,.1),returnPoint(6.26,.1),4.49,1.55,.69,white);
  panel(returnPoint(0,-.13),returnPoint(6.26,-.13),1.9,3.65,.28,0x495c5b);
  for(let j=0;j<4;j++)pole(returnPoint(j*1.97,-.32),3.74,.05,0xd1d1ca);
  for(let j=0;j<47;j++)panel(side(j*.215,.16),side(j*.215+.024,.16),4.48,1.52,.055,0xbebbb4);
  panel(side(0,.12),side(10,.12),.84,.062,.07,white);
  for(let i=0;i<27;i++){
    const a=side(i*2),b=side(i*2+2);
    if(i>=5&&i<12){
      wall(a,b,3.77,0xb89372);
      for(let j=0;j<10;j++)panel(side(i*2+j*.2,.09),side(i*2+j*.2+.044,.09),1.9,3.63,.075,0x8c6a4e);
    }else{
      wall(a,b,3.81,i%2?0x596f6a:0x607672);
      pole(side(i*2,.096),3.88,.058,0xbebbb3);
    }
    if(i<26){
      pole(side(i*2,.81),.77,.031,slate);
      beam(P(side(i*2,.81),.72),P(side(i*2+2,.81),.72),.032,slate);
    }
  }
  sign(side,.86,9.5,.2,4.45,1.19,'V O L V O','#e5e4dc','#676967');
  const pavement=[side(-.31,-1.86),side(54,-1.86),side(54,2.53),side(-.31,2.53)];
  slab([...pavement,pavement[0]],.078,0xc3bdaf);
  panel(side(0,2.4),side(54,2.4),.083,.01,.116,0xb25345);
  const serviceMouth=[serviceReturn[2],serviceReturn[3],serviceReturn[4]];
  for(let i=1;i<serviceMouth.length;i++){
    const p=serviceMouth[i-1],q=serviceMouth[i];
    wall(p,q,4,glass[0],.21);
    panel(p,q,4.54,1.2,.62,white);
    for(let j=0;j<3;j++)pole(mix(p,q,j/3),4,.048,white);
  }

  // Billboard as fixed hardware. Do not reproduce a time-limited advert.
  for(const x of [1428.78,1433.48])pole([x,-4828.21],9.28,.124,0x787675);
  box(1431.13,-4828.25,8.38,.26,7.59,3.56,0x959893);
  box(1431.13,-4828.07,8.17,.12,7.58,3.31,0xd4d4cd);
  for(let j=0;j<5;j++){
    const x=1427.64+j*1.74;
    beam(P([x,-4828.22],9.32),P([x,-4827.19],9.32),.036,slate);
    box(x,-4827.22,.29,.41,9.29,.12,0x656a65);
  }
  // Signal mast is on the near corner, outside the actual crossing.
  pole([1428.48,-4827.96],5.43,.109,slate);
  beam(P([1428.48,-4827.96],5.12),P([1424.12,-4827.96],5.12),.067,slate);
  box(1424.79,-4827.94,1.32,.42,5.14,.47,0x343a35);
  for(const offset of [-.41,0,.41])
    beam(P([1424.79+offset,-4827.73],5.12),P([1424.79+offset,-4827.58],5.12),.155,0x212b29);
  for(const h of [1,1.3,1.6,1.9])pole([1428.48,-4827.96],h+.15,.116,0xe0ad47,h);
  pole([1420.01,-4833.56],.68,.092,0xad3729);
  pole([1420.01,-4833.56],.73,.128,0xa3382a,.66);

  // The pale screen wraps the hospital's rounded corners. Use the
  // surveyed turns, not the old straight louvres across the driveway.
  shell(clinic,25.2,0xc5c7be);
  const facing=(a,b,t,r)=>{
    const p=mix(a,b,t),d=length(a,b);
    return [p[0]+(a[1]-b[1])*r/d,p[1]+(b[0]-a[0])*r/d];
  };
  for(let i=4;i<=12;i++){
    const a=clinic[i-1],b=clinic[i],d=length(a,b);
    const at=(t,r)=>facing(a,b,t,r);
    const band=(bottom,h,depth,ink,r)=>panel(at(0,r),at(1,r),bottom+h/2,h,depth,ink);
    // This ring goes from SE to NW along the public elevation.
    const n=Math.ceil(d/2.17);
    for(let k=0;k<n;k++){
      const p=at(k/n,-.14),q=at((k+1)/n,-.14);
      wall(p,q,3.65,i===8&&k!==3&&k!==4?0x9bb0ae:0x516465,.16);
      pole(at(k/n,-.26),3.66,.049,slate);
    }
    band(3.59,21.58,.5,0xd3d6cc,-.22);
    const slats=Math.ceil(d/(i===4?.82:.35));
    for(let j=0;j<slats;j++){
      const f=j/slats;
      panel(at(f,-.51),at(f+.13/slats,-.51),14.37,21.46,.155,white);
    }
    for(const h of [3.64,7.36,10.97,14.5,18.03,21.53,25.08])
      band(h,.116,.81,0xa8aca4,-.26);
  }
  // Daylight between overlapping panes reads as horizontal shade bands.
  for(let j=0;j<15;j++){
    const p=profile(j/16+.01),q=profile((j+1)/16-.01);
    for(const h of [3.44,5.48,7.12])panel([p[0]-.109,p[1]],[q[0]-.109,q[1]],h,.084,.05,0x98abad);
  }
  // The name faces the north corner. Front pillars and plants are set
  // inside the forecourt, outside both legs of the recorded walk.
  box(1424.22,-4919.67,4.27,.61,.49,.78,0x394941);
  sign((s,r)=>[1426.32-s,-4920.01+r],0,4.24,0,.59,.82,'高禾醫院','#394941','#e7e9df');
  for(const z of [-4911.8,-4900.3,-4891.5]){
    const x=1417.48+(z+4911.8)*.098;
    box(x,z,.87,4.79,.21,.24,0x9c998e);
    box(x,z,.81,4.58,.46,.42,0x687641);
    pole([x,z],3.01,.13,0x625645);
    for(const s of [-1,1])beam(P([x+.29*s,z+.75*s],.1),P([x,z],2.18),.047,0x786648);
    tree(x,z,.82,.94,2.2,.5,true);
  }
  box(1418.81,-4905.4,1.15,.88,.37,.6,0xaaa79d);
  // Ground floor setback and the small stone seats flanking the planters.
  box(1419.63,-4896.84,1.29,1.89,.27,.43,0xa29c94);
  box(1421.21,-4904.65,1.21,1.22,.25,.4,0xa29c94);
  for(let i=0;i<16;i++){
    const rim=j=>P([1421.23+.47*Math.cos(j*Math.PI/8),-4904.64],1.17+.63*Math.sin(j*Math.PI/8));
    beam(rim(i),rim(i+1),.053,0x4e5b58);
  }
  // The parking control is within the lot. It never crosses the running strip.
  box(1425.15,-4880.8,3.8,.35,1.32,2.35,0x57514d);
  box(1422.38,-4881.19,.46,.53,.64,1.17,0x365777);
  panel([1422.52,-4881.29],[1422.52,-4885.21],.89,.12,.12,white);
  for(let i=0;i<6;i++)panel([1422.45,-4881.43-i*.61],[1422.45,-4881.78-i*.61],.89,.116,.019,0xb14635);

  // Longde New Rd 236 is behind both street fronts. These upper
  // setbacks are visual estimates. The two old skyline sets lack it.
  const axis=(u,v)=>[1573.2+u-.083*v,-4950.8+v+.083*u];
  function tower(x,z,w,d,base,h,high){
    const ring=[axis(x,z),axis(x+w,z),axis(x+w,z-d),axis(x,z-d),axis(x,z)];
    slab(ring,h,0x857f76);
    for(let j=0;j<4;j++){
      const a=ring[j],b=ring[j+1],n=Math.round(length(a,b)/3.49);
      const at=t=>mix(a,b,t);
      panel(a,b,(base+h)/2,h-base,.9,high?0x38414b:0x6c6157);
      for(let i=0;i<n;i++){
        panel(at((i+.12)/n),at((i+.48)/n),(h+base)/2,h-base,1.42,
          high?(i%4===0?0xb3976b:0x97897a):0x403f40);
      }
      if(high)for(let i=base+3.8;i<h;i+=3.93)panel(a,b,i,.27,1.03,0x252d34);
      panel(a,b,h,.54,2.11,0xad9d83);
    }
  }
  tower(0,0,51,92,0,33,false);
  tower(1,-1,40,42,33,113,true);
  tower(3,-47,44,40,33,87,true);
}
