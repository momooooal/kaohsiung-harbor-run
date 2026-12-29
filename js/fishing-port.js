// East to west. P3860–4003. June 2026 reaches the coloured houses.
// November 2025 shows the two aisles and south turn from opposite sides.
// The intermediate shared lane bends away from the straight quay line.
export function portLane(s,n){
  const z=s<46?-1032.1+.146*s:s<90?-1025.38+(s-46)*.15:-1018.78+.108*(s-90);
  return [-1634-s,z+n];
}

export function fishGround(quad,finish,recordedRun=false){
  finish('fishPaving','concrete_pavement_02.jpg',0xc3b9a7);
  finish('fishBand','concrete_pavement_02.jpg',0xad6661);
  const span=(a,b,l,r,type,y=.083)=>quad(portLane(a,l),portLane(a,r),portLane(b,l),portLane(b,r),y,type);
  for(const [a,b] of [[-1.5,46],[46,90],[90,164]]){
    span(a,b,-3.87,3.97,'road');
    if(a>=46)span(a,b,-3.51,-3.4,'kwRed',.087);
    else{
      span(a,b,-2.77,-2.64,'line',.087);
      span(a,b,2.7,2.84,'line',.087);
    }
  }
  span(164,369,-4.6,3.77,'fishPaving');
  span(164,369,3.77,5.05,'slabs');
  span(164,369,3.4,3.77,'fishBand',.085);
  // The old dark grid extended all the way into the much narrower
  // strip off No. 44. Stop it at the step in the building line.
  const end=recordedRun?239:369;
  span(164,end,-1.44,-1.21,'fishBand',.085);
  for(let s=166;s<end;s+=5.86)span(s,s+.32,-1.43,3.47,'fishBand',.086);
  // Public apron, grass-grid bays and short zebra outside the coloured houses.
  finish('marketCement','concrete_pavement_02.jpg',0xf5f8fa);
  quad([-2030,-1026],[-2003,-1026],[-2026,-940],[-2000,-940],.082,'marketCement');
  const grid=(x,z)=>[x+.046*(z+990),z];
  const paint=(a,b,l,r,h,t)=>quad(grid(a,l),grid(a,r),grid(b,l),grid(b,r),h,t);
  for(const [a,b] of [[-1021,-990],[-986,-959]]){
    paint(-2020,-2009,a,b,.086,'grassBlock');
    for(let z=a;z<b;z+=2.78)paint(-2020,-2009,z,z+.094,.088,'line');
  }
  for(let x=-2008;x<-2003;x+=1.28)paint(x,x+.56,-989.4,-986.95,.087,'line');
  paint(-2008,-2003,-985.8,-985.47,.087,'line');
  // The short transverse path lines up with the crossing at the quay.
  paint(-2026.9,-2008,-989.45,-987,.087,'fishPaving');
  for(let x=-2024.7;x<-2020;x+=1.08)paint(x,x+.51,-989.35,-987.06,.09,'line');
  paint(-2014.82,-2014.42,-986,-959,.088,'grass');
  for(const [a,b] of [[-1042,-989.5],[-986.9,-953.5]]){
    paint(-2025.47,-2020,a,b,.084,'marketCement');
    paint(-2027.34,-2025.46,a,b,.085,'slabs');
    paint(-2025.57,-2025.45,a,b,.09,'line');
    paint(-2027.18,-2026.94,a,b,.09,'road');
    for(let z=a;z<b-.6;z+=.57)paint(-2027.18,-2026.94,z,z+.032,.094,'line');
    for(let z=a+4.1;z<b-2;z+=14){
      paint(-2023.16,-2022.86,z-1.4,z+.55,.089,'line');
      quad(grid(-2023.77,z+.42),grid(-2022.25,z+.42),grid(-2023.05,z+1.75),grid(-2022.97,z+1.75),.089,'line');
    }
  }
  // Rounded noses of the two planted islands leave a paved turn,
  // not a painted straight line through the grass or the parking bays.
  const island=(x,z,r,depth,dir)=>{
    const at=(a,d)=>[x+(r+d)*Math.cos(a),z+dir*(depth+d)*Math.sin(a)];
    for(let i=0;i<22;i++){
      const a=i*Math.PI/22,b=(i+1)*Math.PI/22;
      quad([x,z],at(a,0),[x,z],at(b,0),.088,'grass');
      quad(at(a,0),at(a,.19),at(b,0),at(b,.19),.09,'slabs');
      quad(at(a,.28),at(a,.39),at(b,.28),at(b,.39),.091,'line');
    }
  };
  island(-2013.05,-959,5.46,6.54,1);
  island(-2013.47,-940,8.5,6,-1);
}

export function fishFront({panel,beam,P,tree,slab}){
  const wall=(a,b,n,y,h,d,c)=>panel(portLane(a,n),portLane(b,n),y,h,d,c);
  const post=(s,n,a,b,r,c)=>beam(P(portLane(s,n),a),P(portLane(s,n),b),r,c);
  const grey=0xb6b3a4,white=0xefeee1,iron=0x626866,blue=0x2f5898;
  // North parking edge, masonry on the opposite side; the gap at the
  // warehouse driveway is real. No barrier across the running line.
  wall(6,45,-4,.35,.63,1.05,0x758444);
  wall(49,80,-4.32,.24,.34,.81,grey);
  for(let s=8;s<81;s+=8.17)tree(...portLane(s,-4.54),1.1,.98);
  for(const [a,b,c] of [[8,46,white],[46,88,0x686963],[88,99,0x72746b]]){
    wall(a,b,4.35,1.23,2.39,.28,c);
    for(let s=a;s<b;s+=3.52)wall(s,s+.25,4.35,1.29,2.55,.39,c);
  }
  for(const [a,b] of [[14,39],[45,74]]){
    wall(a,b,8.31,5.35,10.64,.54,0x6897b9);
    for(let s=a+.5;s<b-3;s+=4.48){
      for(const y of [4.91,8.35])wall(s,s+3.6,7.93,y,1.9,.26,0x455765);
      wall(s-.37,s,7.89,5.28,10.55,.47,white);
    }
    wall(a-.52,b+.5,7.81,10.61,.38,2.2,white);
  }
  for(const [a,b] of [[113,123],[130,153]])wall(a,b,-4.7,1.32,2.5,.26,0x938979);
  for(const s of [95,101,107,112])tree(...portLane(s,4.95),.84,1.28);
  for(const s of [34,84,117,149,164]){
    post(s,-3.6,.06,6.8,.079,iron);
    beam(P(portLane(s,-3.6),6.8),P(portLane(s,-2),7.24),.068,iron);
    wall(s-.12,s+.12,-1.68,7.22,.13,.85,grey);
  }
  // Pink and turquoise gable, then individual bays of the fishing-port
  // houses. Repeat the window joinery, not the widths or height profile.
  wall(178,237,-3.17,4.61,9.22,.73,0xb86065);
  wall(178,237,-7.7,4.6,9.1,8.6,0x956665);
  for(let s=180;s<232;s+=10.47){
    wall(s,s+5.1,-2.74,4.54,9,.22,0x669f9b);
    for(const y of [2.7,6.5]){
      wall(s+.84,s+3.67,-2.57,y,1.96,.16,0x34494f);
      wall(s+.81,s+3.75,-2.42,y-.92,.12,.44,grey);
      for(let a=1.1;a<3.6;a+=.67)wall(s+a,s+a+.05,-2.44,y,1.95,.04,iron);
    }
  }
  const hues=[0xca7279,0x75aeaa,0xe99883,0xc77e59,0xdca353,0x6378ac,0xd5be70,0xbc5364,0x7e9ebb,0xd5979d,0x757ec1,0x629ea2,0xde877d,0xcc734f,0xa368a9,0x45b2c1,0xd65589];
  let a=239;
  for(const [i,width] of [6,9,7.5,6.5,6,7,9,8,9,8,6,8,9,8,7,6,7].entries()){
    const b=a+width,c=hues[i],height=[8.6,11.15,7.8,10.3,8.9][i%5];
    wall(a,b,-6.6,height/2,height,8.34,c);
    wall(a+.2,b-.15,-2.13,2.03,3.93,.75,c);
    wall(a+.53,b-.8,-1.68,1.8,3.3,.23,i%3?0x84928f:0x4d5958);
    for(let j=0;j<9;j++)wall(a+.58,b-.83,-1.53,.36+j*.35,.052,.093,iron);
    wall(a,b,-2.14,height/2+1.75,height-3.51,1.48,c);
    for(let y=5.14;y<height-.6;y+=3.26){
      wall(a+.8,b-.77,-1.29,y,1.99,.18,0x364f56);
      wall(a+.58,b-.6,-1.12,y-1.04,.16,.57,white);
      for(let u=a+.86;u<b-.77;u+=.55)wall(u,u+.042,-1.13,y,1.98,.066,white);
      if(i%3===0)wall(a+.61,b-.62,-.94,y-.16,.07,.07,white);
    }
    if([1,7,11,14,15,16].includes(i)){
      for(let j=0;j<15;j++)wall(a+width*j/15,a+width*(j+1)/15,-.66,3.32,.23,1.9,j%2?white:i>=15?0xd5b88b:c);
    }
    a=b;
  }
  for(let s=132;s<362;s+=11.4){
    post(s,4.42,.06,.36,.14,blue);
    post(s,4.42,.34,.42,.23,blue);
  }
  for(let s=187;s<361;s+=18.82){
    post(s,3.99,.06,3.82,.06,white);
    for(const dir of [-1,1])beam(P(portLane(s,3.99),3.8),P(portLane(s+dir*.37,3.99),4.44),.029,white);
    post(s,3.99,4.43,4.53,.43,white);
  }
  // East elevation of the former warehouse behind the parking bays.
  // The glass grid follows the mapped sloping wall. Leave the south
  // return outside the parking rows and clear of the shop frontage.
  const bay=(s,n)=>[-2027.1-.045*s+n,-942.1-s];
  const strip=(a,b,n,y,h,d,c)=>panel(bay(a,n),bay(b,n),y,h,d,c);
  // The rolled roof is the visible upper face. Stop the backing at
  // the eave so the wall does not intersect it as a second parapet.
  strip(0,99,.65,2.89,5.74,1.39,0xa2a398);
  for(let i=0;i<22;i++){
    const s=i*4.49;
    strip(s,s+4.52,1.51,2.78,5.35,.35,[0x465757,0x576461,0x44555a,0x3f4548][i%4]);
    for(const x of [s,s+1.49,s+2.98])strip(x,x+.09,1.73,2.78,5.35,.086,0x222e32);
    for(const y of [.33,2.54,4.33,5.24])strip(s,s+4.52,1.73,y,.085,.09,0x293437);
    if(i>=14&&i!==21){
      strip(s,s+4.48,1.8,2.68,5.18,.13,0x414647);
      for(let j=0;j<13;j++)strip(s+j*.341,s+j*.341+.055,1.92,2.75,5.19,.13,0x242c2f);
      if(i%2===0){
        strip(s+.61,s+3.94,2.02,1.95,2.64,.12,0x182328);
        strip(s+.73,s+3.82,2.1,1.95,2.41,.055,i===18?0x66889b:0xc5b789);
        for(let j=0;j<4;j++)strip(s+1.08,s+3.31-j*.35,2.15,2.72-j*.17,.066,.022,white);
      }
    }else if(i===8||i===21){
      // Timber doors with round lights at the alley and next to the brick arch.
      for(let j=0;j<4;j++){
        const mid=s+.56+1.12*j;
        strip(mid-.54,mid+.54,1.85,1.79,3.43,.18,i===21?0x715141:j%2?0x916340:0xab7851);
        for(let k=-2;k<=2;k++)strip(mid+k*.19,mid+k*.19+.008,1.941,1.8,3.35,.009,0x745039);
        for(const [l,r,d,col] of [[1.94,1.98,.32,0x292e2e],[1.98,2,.255,0x42565a]]){
          beam(P(bay(mid,l),2.05),P(bay(mid,r),2.05),d,col);
        }
        const grip=bay(mid+(j%2?-.39:.39),2.01);
        beam(P(grip,.95),P(grip,1.43),.026,iron);
      }
      strip(s,s+4.49,1.87,3.55,.13,.29,iron);
    }else{
      for(const y of [.85,1.04,1.53])strip(s+.09,s+4.42,1.81,y,.055,.017,0xc7d1ca);
      for(let j=0;j<15;j++)strip(s+.16+j*.286,s+.3+j*.286,1.813,1.29,.126,.02,0xd6ddd3);
    }
    strip(s,s+4.5,1.2,5.51,.55,3.22,0xb4b5ac);
  }
  for(let i=0;i<9;i++){
    const x=j=>2.88-6.1*j/9,y=j=>5.78+4.27*Math.sin(j*.16);
    const a=bay(0,x(i)),b=bay(99,x(i)),c=bay(99,x(i+1)),d=bay(0,x(i+1));
    slab([a,b,c,d,a],y(i),i<3?0xa7a9a6:0x959d9d,p=>p===c||p===d?y(i+1)-y(i):0);
    for(let j=0;j<=22;j++){
      const s=j*4.49;
      beam(P(bay(s,x(i)),y(i)+.026),P(bay(s,x(i+1)),y(i+1)+.026),.055,0xd3d4c9);
    }
  }
  for(const s of [17,36,72,84]){
    const light=bay(s,17.59);
    beam(P(light,.09),P(light,5.1),.064,white);
    beam(P(light,5.1),P(light,5.29),.29,iron);
  }
  for(const [x,z,k] of [[-2010,-942,.72],[-2015,-943,.86],[-2016.5,-958,.56]])tree(x,z,k);
  const crossing=[-2018.55,-990.32];
  beam(P(crossing,.1),P(crossing,4.88),.093,iron);
  for(const y of [.52,.89,1.26])beam(P(crossing,y),P(crossing,y+.16),.098,0xe8b847);
  beam(P(crossing,4.86),P(crossing,5.04),.42,white);
  // The docking stands are beside the port, east of the walking strip.
  // No assumption that any of the bikes visible in the panorama will be here.
  for(let i=0;i<17;i++){
    const z=-982.46+i*1.12,x=-2002.69+.046*(z+990),p=[x,z];
    beam(P(p,.09),P(p,.82),.084,white);
    beam(P(p,.16),P(p,.24),.089,0xf6ad31);
    beam(P(p,.82),P([x-.09,z],.96),.091,white);
    panel([x-.32,z],[x-.08,z],.96,.18,.21,white);
    panel([x-.35,z],[x-.23,z],.96,.12,.216,iron);
    panel([x-.34,z],[x-.1,z],.862,.042,.218,0xe1ad39);
  }
  // Short hoops either side of the port approach. Keep the zebra open.
  for(const z of [-990.86,-986.29]){
    const pt=(offset,y)=>P([-2002.53,z+offset],y);
    for(const side of [-.54,.54])beam(pt(side,.1),pt(side,.7),.044,grey);
    beam(pt(-.54,.7),pt(.54,.7),.044,grey);
    for(const side of [-.32,.32])beam(pt(side-.077,.7),pt(side+.077,.7),.047,0xd84635);
  }
  for(let z=-979;z< -938;z+=4.2){
    const p=[-1999.9,z];
    beam(P(p,.07),P(p,.97),.12,white);
    if(z>-942)break;
    const dip=[p[0],z+2.1];
    beam(P(p,.87),P(dip,.49),.027,iron);
    beam(P(dip,.49),P([p[0],z+4.2],.87),.027,iron);
  }
  // The long, low silhouette opposite the mooring posts is on the far bank.
  const a1=[-1929,-921],b1=[-1887,-924],c1=[-1889,-918],d1=[-1931,-915];
  slab([a1,b1,c1,d1,a1],9.55,0x878782,p=>p===c1||p===d1?1.41:0);
  panel(a1,b1,5.11,8.92,.81,0xdfddd2);
  for(let i=0;i<6;i++)panel([-1925+i*6,-921.7-i*.44],[-1921+i*6,-922-i*.44],6.72,1.73,.45,0x536069);
}
