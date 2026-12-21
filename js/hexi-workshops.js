// Hexi 1st Road, looking north from the east walk of Vision Bridge.
// Jan 2026 Street View, checked against the June view across the junction.
// Partition the existing, aggregated footprint at visible changes of height.
// Only the observable street edges are detailed. No station or shop POIs.
import streets from '../data/route-streets.js';

const shell=streets.buildings.find(([,ring])=>ring[0][0]===-188.1&&ring[0][1]===-4566.8)[1];
export const hexiKey=shell[0].map(Math.round).join();

export function hexiWorkshops({basis,slab,panel,P,beam,tree}){
  const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const base=(outline,height,ink)=>{
    slab([...outline,outline[0]],height,0x918e82);
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length];
      panel(a,b,height/2,height,.13,ink);
    }
  };
  // Local u increases towards the apartment block. Negative v faces the river.
  const front=basis(shell[7],shell[6]);
  const bay=(at)=>(u,w,v,b,h,t,color)=>panel(at(u,v),at(w,v),b+h/2,h,t,color);
  const face=bay(front),dark=0x353a39,metal=0x797e78,lip=0xe0dfcf;
  const post=(p,h,t,color)=>beam(P(p,.06),P(p,h),t,color);
  const cut=u=>[front(u,0),front(u,10)];
  const [a,backA]=cut(4),[b,backB]=cut(13.55),[c,backC]=cut(23.4);
  const last=front(d(shell[6],shell[7]),10);
  base([...shell.slice(7,11),[-193.6,backA[1]],backA,a],4.76,0x99ada1);
  base([a,backA,backB,b],6.82,0xafa897);
  base([b,backB,backC,c],3.61,metal);
  base([c,backC,last,shell[6]],4.59,0x8d877d);
  // Rear mass follows the indent on the west elevation and the old lot line.
  base([backA,[-193.6,backA[1]],...shell.slice(11),shell[1],last],4.1,0xb7ac98);
  const turns=[...shell.slice(7,11).reverse(),a];
  for(let k=1;k<turns.length;k++){
    const p=turns[k-1],q=turns[k],u=d(p,q),bayFace=bay(basis(p,q));
    bayFace(0,u,-.09,.95,1.37,.08,dark);
    bayFace(0,u,-.16,2.31,.11,.1,lip);
    bayFace(0,u,-.13,4.59,.15,.25,0x637e73);
    for(let j=.11;j<u;j+=.32){
      bayFace(j,j+.029,-.182,.17,4.45,.05,0x63796d);
      if(j>u*.47&&j<u*.74)bayFace(j-.16,j+.16,-.127,2.44,2.1,.094,0x407363);
    }
    for(const h of [.91,1.6,4.13])bayFace(0,u,-.23,h,.039,.067,0x635e4d);
  }
  // Two windows sit above one full-width opening. Awnings are projecting
  // sheets with visible soffits, rather than painted stripes on the shop.
  face(4.2,13.26,-.13,.05,2.98,.18,dark);
  for(const t of [4.3,8.55,13.21])face(t-.08,t+.08,-.41,.04,3.12,.58,0x7b776d);
  for(const t of [4.61,8.9])face(t,t+3.78,-.39,2.62,.12,.33,0x615c51);
  face(4,13.55,-.89,3.09,.12,2,0xb6aa8f);
  for(const u of [5.2,10.1]){
    face(u,u+1.84,-.15,4.19,1.68,.16,metal);
    face(u+.89,u+.95,-.25,4.19,1.68,.05,lip);
    face(u,u+1.84,-.26,5.34,.067,.08,lip);
    face(u-.26,u+2.1,-.55,5.94,.072,1.25,0x766955);
    for(const i of [u-.23,u+2.04])beam(P(front(i,-1.11),5.94),P(front(i,-.14),5),.029,metal);
  }
  for(const h of [2.98,3.14])face(4,13.55,-1.93,h,.086,.1,0x914b3e);
  for(const u of [4.08,13.42])post(front(u,-1.86),3.14,.093,metal);
  // Low screened shed between the concrete shop and tall garage.
  face(13.56,23.4,-.17,.08,3.38,.21,dark);
  face(13.55,23.4,-.49,3.46,.11,1.13,0xaba995);
  for(const [l,r,h] of [[13.6,15.23,3.3],[18.62,22.1,2.47],[22.1,23.39,3.33]]){
    face(l,r,-.35,.06,h,.13,0xb5cbbd);
    for(let u=l+.04;u<r;u+=.18)face(u,u+.028,-.43,.1,h-.06,.036,0x788d84);
  }
  for(let u=15.3;u<18.6;u+=.31)face(u,u+.024,-.45,.05,3.37,.07,0x916845);
  for(const y of [.35,1.96,3.14])face(15.21,18.8,-.46,y,.069,.08,0xaf8263);
  face(23.56,36.45,-.19,.05,3.9,.23,0x2c3232);
  for(let j=0;j<7;j++){
    const x=23.6+1.81*j;
    face(x,x+1.75,-.36,3.73,.18,.36,0x62574b);
    face(x,x+.08,-.87,3.98,.2,1.44,0x453f35);
  }
  for(const t of [24.55,31.64])face(t,t+3.75,-.35,3.32,.066,.088,0xc1c1ab);
  face(23.38,36.7,-.95,4.18,.19,2.09,0x823f32);
  face(23.38,36.7,-1.94,4.53,1.21,.14,0xd1cec5);
  for(const u of [23.46,30.29,36.58]){
    face(u-.1,u+.1,-1.83,.04,4.24,.29,0x7f4d39);
    beam(P(front(u,-1.96),5.79),P(front(u,-.05),4.37),.049,metal);
  }
  for(const h of [4.59,5.72])face(23.37,36.7,-2.04,h,.089,.1,0x764939);
  // Recessed units east of the garage. Ground shutters, striped shades,
  // four tiers of projecting balconies, dark rails and teal glazing.
  const block=shell.slice(1,6);
  base(block,16.77,0xd2cfc5);
  const w=d(shell[5],shell[4])/7,edge=basis(shell[5],shell[4]),flat=bay(edge);
  for(let k=0;k<7;k++){
    const u=w*k,r=u+w;
    flat(u+.19,r-.21,-.14,.08,3.32,.19,k===2||k===5?0x43514f:0xafa99b);
    for(let j=0;j<14;j++)flat(u+.19,r-.21,-.251,.34+.21*j,.026,.058,0x736e60);
    if(k<3)for(let j=0;j<18;j++)flat(u+j*w/18,u+(j+1)*w/18,-.8,3.2,.09,1.75,j%2?0x9c8972:lip);
    for(let j=0;j<4;j++){
      const h=3.66+3.16*j;
      flat(u,r,-.69,h,.36,1.41,lip);
      flat(u+.41,r-.42,-.14,h+.39,2.56,.19,0x526c68);
      flat(u+2.05,u+2.14,-.31,h+.41,2.51,.13,metal);
      flat(u+.13,r-.15,-1.42,h+.35,.64,.12,0x446768);
      for(const y of [.37,1.03])flat(u,r,-1.48,h+y,.071,.082,0x343b3b);
      flat(u,u+.24,-.69,h,3.16,1.41,lip);
      if((k+j)%3===1)flat(r-.88,r-.18,-.61,h+.67,.57,.74,0xbab9ae);
    }
    for(let j=0;j<3;j++)flat(u,r,-1.29,16.33+j*.16,.07,.15,metal);
    const p=edge(u+.34,-3.21);
    if(k!==1&&k!==5){
      panel(edge(u-.25,-3.21),edge(u+.89,-3.21),.063,.078,1.22,0x78735c);
      tree(...p,.71+(k%3)*.08,.96);
    }
  }
  // Carry the street apron around the splayed corner, to the next property.
  const edgeLine=[[-195,-4542],[-194,-4538.2],[-191.8,-4535],[-188,-4533],[-151,-4531.82],[-117,-4530.05]];
  const forecourt=[...edgeLine,shell[4],...shell.slice(5,11),edgeLine[0]];
  slab(forecourt,.061,0xb7b19f);
  for(let i=1;i<edgeLine.length;i++)panel(edgeLine[i-1],edgeLine[i],.076,.021,.12,0xa85045);
}
