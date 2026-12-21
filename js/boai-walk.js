// Bo'ai on each side of Dashun and Longde. Local metres east/south.
// Keep both return crossings and the shop spur intact. The bank and the
// low north abutment shops replace ONLY their generic extruded facades.
export const boaiShells=['1319,-5085','1351,-4827','1396,-5204','1368,-5247','1174,-5100','1334,-5059','1341,-5046'];
const west=(s,r=0)=>[1350.1+s*.163+r,-5089.1+s];
const east=(s,r=0)=>[1379+s*.207+r,-5096.2+s];
const south=(s,r=0)=>[1380+s*.065+r,-4900+s];
const forecourt=(s,r=0)=>[1359.6+s*.174+r,-5212.9+s];

// North edge of Dashun. Positive u is east towards Xiuming Street, v
// increases towards the carriageway. Shared by arcade, kerb and signals.
export const northDashun=(u,v=0)=>[1384.79+u,-5139.4-.265*u+v];
export const northDashunSignal=([x,z])=>x===1386.3&&z===-5127.8;
export function dashunRearWing(building){
  const [h,ring]=building;
  // The old generated window wall occupies the shop undercroft. Keep
  // its northern residential wing behind the surveyed street wall.
  if(ring[0][0]!==1407.8||ring[0][1]!==-5137.9||ring[4]?.[0]!==1424.6)return building;
  const a=[1405.12,-5152.31];
  return [h,[a,[1423.48,-5157.12],...ring.slice(4,-1),a]];
}

function northApron(quad){
  const n=northDashun;
  // Curve around the two north zebra heads, leaving the crossing paint
  // and the tram islands in their own layers.
  const lip=[[-13.64,-1.25],[-13.37,.74],[-12.74,2.35],[-11.4,3.89],
    [-9.35,5.09],[-7.5,5.73],[-5.42,6.18],[-1.4,6.32],[12.3,6.3],
    [30.82,6.28],[37.98,6.24],[39.5,5.9],[40.65,4.95],[41.1,3.86]];
  for(let i=1;i<lip.length;i++){
    const [a,b]=lip[i-1],[c,d]=lip[i],p=n(a,b),q=n(c,d);
    const x=c-a,z=d-b-.265*x,len=Math.hypot(x,z);
    const shift=([u,v],s)=>[u-s*z/len,v+s*x/len];
    quad(p,q,n(a,-6.3),n(c,-6.3),.0827,i<9?'dashunAggregate':'boaiStone');
    quad(p,q,n(a,13.17),n(c,13.17),.0804,'road');
    quad(p,q,shift(p,-.36),shift(q,-.36),.086,'slabs');
    if(i<4||i>=8)quad(p,q,shift(p,.115),shift(q,.115),.087,'parkCurbRed');
  }
  // Lane dividers, stop bar and drain slots on the STREET side.
  for(let a=4.1;a<38;a+=6.2)quad(n(a,9.7),n(a,9.83),n(a+3,9.7),n(a+3,9.83),.083,'line');
  for(const a of [1.52,1.88])quad(n(a,6.47),n(a+.14,6.47),n(a,12.74),n(a+.14,12.74),.083,'line');
  for(const a of [-.3,3.7,12,23,34.7]){
    quad(n(a,6.35),n(a+.63,6.35),n(a,6.79),n(a+.63,6.79),.084,'road');
    for(let j=1;j<=6;j++){
      const t=a+j*.09;
      quad(n(t,6.36),n(t+.028,6.36),n(t,6.74),n(t+.028,6.74),.085,'slabs');
    }
  }
  // Glazed lobby behind the curved band. End the warm apron before
  // the utility cabinets where the grey slabs continue eastwards.
  quad(n(-6,-5.4),n(12.26,-5.4),n(-6,-2.2),n(12.26,2.05),.085,'boaiClay');
  for(let a=12.3;a<38;a+=1.43)
    quad(n(a,0),n(a+.026,0),n(a,5.8),n(a+.026,5.8),.0835,'path');
}

export function boaiPavement(quad,finish){
  finish('dashunAggregate','concrete_pavement_02.jpg',0xcecdc4);
  finish('boaiClay','herringbone_pavement.jpg',0xe7cabc);
  finish('boaiStone','concrete_pavement_02.jpg',0xd9d4c9);
  const field=(at,a,b,r,t,h,k)=>quad(at(a,r),at(a,t),at(b,r),at(b,t),h,k);
  function path(at,a,b,r,t,k='boaiStone'){
    field(at,a,b,r,t,.082,k);
    for(let s=a+2;s<b;s+=2.6)field(at,s,s+.028,r,t,.084,'path');
  }
  path(forecourt,-3,77,-2.2,5.6);
  path(forecourt,9,36,5.6,9.1);
  path(forecourt,36,76,5.6,10.6);
  field(forecourt,67,76,10.6,20,.081,'boaiStone');
  field(forecourt,76,80,5.6,10.6,.081,'boaiStone');
  field(forecourt,77,80,-1.4,5.6,.081,'boaiStone');
  northApron(quad);
  path(west,-1,34,-5.8,3.6);
  path(west,34,70,-3.6,3.55,'boaiClay');
  path(west,72,94,-4.4,3.65);
  path(west,94,151,-6.6,3.8,'boaiClay');
  // Times entrance, no wall or line of trees through the driveway.
  field(west,76,102,-23,-4.4,.08,'road');
  path(east,3,14,-2.4,4.6);
  path(east,36,145,-2.5,5.8);
  // Flare behind the two existing bollards at the south end of the crossing.
  quad([1371,-4909.3],[1376.7,-4910.2],[1371.9,-4903.7],[1379.1,-4904.8],.079,'boaiStone');
  quad([1371.9,-4903.7],[1379.1,-4904.8],[1373,-4901.6],[1383.9,-4902],.079,'boaiStone');
  path(south,-5,23,-4.3,5,'boaiClay');
  path(south,23,63,-14.8,4.1);
  path(south,63,83,-5.7,4.5);
  field(south,83,92,-14,4.2,.071,'road');
  path(south,92,95,-5,4.2);
  for(let i=83.4;i<91.7;i+=.93)field(south,i,i+.44,-1.67,1.48,.095,'slabs');
  for(const [a,b] of [[24,62],[65,82]])for(let r=-2;r<4;r+=.71)
    field(south,a,b,r,r+.018,.085,'path');
  for(const [at,a,b,r] of [[forecourt,0,68,-2.2],[west,4,65,3.6],[west,75,146,3.8],
    [east,38,141,-2.5],[south,-4,18,5],[south,25,61,4.1],[south,66,79,4.4]]){
    const edge=r<0?-1:1;
    field(at,a,b,r,r+edge*.27,.085,'slabs');
    field(at,a,b,r+edge*.27,r+edge*.38,.086,'parkCurbRed');
    for(let s=a+3;s<b-1;s+=16.4){
      field(at,s,s+.74,r,r+edge*.35,.088,'road');
      for(let j=1;j<10;j++)field(at,s+.072*j,s+.072*j+.026,r,r+edge*.35,.09,'path');
    }
  }
  // The staggered platforms and continuous twin rails share one alignment in dashunCrossing.
}

export function boaiStreet({panel,beam,P,tree,slab,group,eastExit}){
  const steel=0x787f81,stone=0xd8d7ce,shade=0x37434a;
  const pole=(q,h,r,c,b=.09)=>beam(P(q,b),P(q,h),r,c);
  // Bank, seen from both roads: white bands turn the corner while the
  // glazed lobby stays behind the row of round piers.
  const outline=[[1318.8,-5084.9],[1336.3,-5089.1],[1340.2,-5088.9],[1343.4,-5087.6],
    [1346.2,-5085.4],[1347.9,-5082.2],[1351.9,-5066],[1332.4,-5061.3],[1331.3,-5065.8],[1323.9,-5064],[1318.8,-5084.9]];
  const inside=outline.map(([x,z])=>[1335+.79*(x-1335),-5076+.78*(z+5076)]);
  slab(outline,37.8,0xb1b2ac);slab(outline,3.7,0xaaa8a0);
  for(let i=1;i<outline.length;i++){
    const a=outline[i-1],b=outline[i];
    panel(a,b,20.75,34.1,.32,stone);
    for(let j=0;j<9;j++)panel(a,b,5.7+3.7*j,2.15,.38,j%3===0?0x527997:0x385c7f);
    panel(inside[i-1],inside[i],1.87,3.68,.18,shade);
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/6);
    for(let j=0;j<n;j++){
      const p=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n];
      pole(p,3.74,.4,stone);
      if(i<=6)panel(p,[p[0]+.08,p[1]],20.4,32,.43,0x9eacad);
    }
  }
  // A fascia is only drawn on the visible street face. Keep unconfirmed
  // text off the other signboards.
  function sign(at,a,b,r,y,h,label,bg,fg){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
    const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,96);
    ctx.font='bold 64px "Microsoft JhengHei",sans-serif';ctx.textAlign='center';ctx.fillStyle=fg;
    ctx.fillText(label,256,72,456);
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const o=new THREE.Mesh(new THREE.PlaneGeometry(b-a,h),new THREE.MeshBasicMaterial({map}));
    const [x,z]=at((a+b)/2,r),p=at(a,r),q=at(b,r);
    o.position.set(x,y,z);o.rotation.y=Math.atan2(q[1]-p[1],p[0]-q[0]);
    o.material.addEventListener('dispose',()=>map.dispose());
    o.name=label;group(x,z).add(o);
  }
  // Bilingual fascias follow the same curve as the glass in boaiShops.
  // R13 exit 2, facing west. Same surveyed edge as the hood in stationSquare.
  const [north,,,southEdge]=eastExit;
  const mouth=(s,t=0)=>{
    const a=.5+s/6,dx=(southEdge[0]-north[0])/6,dz=(southEdge[1]-north[1])/6;
    return [north[0]+6*a*dx+t*dz,north[1]+6*a*dz-t*dx];
  };
  const sill=(t,w,y,h,d,c)=>panel(mouth(-w,t),mouth(w,t),y,h,d,c);
  for(let j=0;j<5;j++){
    const t=-1.5+j*.32;
    sill(t,2.55,.164+j*.145,.15,.32,0xada99d);
    sill(t-.14,2.55,.24+j*.145,.012,.048,0xcfc9bd);
  }
  sill(.99,2.55,.746,.15,1.98,0xbeb9aa);
  sill(.12,2.52,.829,.018,.36,0xe2dbc3);
  sill(4.32,2.89,1.67,3.32,.16,0x242b2b);
  for(const s of [-2.73,2.73]){
    pole(mouth(s,.18),3.46,.145,stone);
    panel(mouth(s,-1.68),mouth(s,2.1),.587,1.02,.4,0xb5b2a7);
    for(let j=0;j<7;j++){
      panel(mouth(s,j*2.5+.15),mouth(s,j*2.5+2.61),1.64,3.18,.082,0x657b7b);
      pole(mouth(s,2.5*j+.15),3.41,.066,stone);
    }
    panel(mouth(s,.2),mouth(s,17.8),.55,.85,.24,0xaba99f);
  }
  for(const s of [-2.44,0,2.44]){
    for(const [t,y] of [[-1.53,.22],[.05,.81],[1.32,.81]])pole(mouth(s,t),y+.89,.04,steel,y);
    const rail=(t,y,r,z)=>beam(P(mouth(s,t),y),P(mouth(s,r),z),.044,steel);
    rail(-1.7,1.1,-1.53,1.1);rail(-1.53,1.1,.05,1.7);rail(.05,1.7,1.33,1.7);rail(1.33,1.7,3.9,.55);
  }
  sill(0,2.64,3.012,.65,.17,0xd5d7ce);
  for(const t of [1.35,3.54])sill(t,1.98,3.43,.084,.24,0xf5f2dc);
  // Close the paving between the arcade piers and the recessed glazing.
  // Tactile strip across the foot of the stairs, not a ramp.
  for(let j=0;j<4;j++)sill(-2-j*.08,2.87,.112,.026,.042,0xb5aea1);
  for(let j=0;j<4;j++)panel(mouth(j*.09,-2.34),mouth(j*.09,-9.1),.109,.016,.047,0xb0aa9d);
  const at=forecourt;
  // Three different frontages south of the arched arcade. The cream
  // corner bends into Dashun. The signs here face west, not the roadway
  // on the far side of the block.
  function frontage(a,b,h,c,depth){
    const rear=depth+14,back=at(b,rear);
    panel(at(a,rear),back,h/2,h,.18,c);
    for(const t of [a,b])panel(at(t,depth),at(t,rear),(h+3.5)/2,h-3.5,.18,c);
    panel(at(a,depth+7),at(b,depth+7),h,.18,14,c);
    panel(at(a,depth),at(b,depth),(h+3.5)/2,h-3.5,.22,c);
    panel(at(a,depth+1.58),at(b,depth+1.58),3.58,.23,3.7,0xa39b8f);
    panel(at(a,depth+3.26),at(b,depth+3.26),1.78,3.55,.22,0x3c484b);
    for(const s of [a+.24,b-.24])panel(at(s-.22,depth),at(s+.22,depth),1.83,3.52,.66,c);
    for(let t=a+.45;t<b;t+=1.6)panel(at(t,depth+3.1),at(t+.058,depth+3.1),1.6,3.2,.1,steel);
    for(let y=6.9;y<h-1;y+=3.23){
      panel(at(a+.37,depth-.14),at(b-.4,depth-.14),y,1.98,.11,0x495359);
      for(let t=a+.53;t<b;t+=2.48)panel(at(t,depth-.27),at(t+.15,depth-.27),y,2.21,.22,c);
    }
    for(const t of [a,b])panel(at(t,depth+3.32),at(t,rear),1.79,3.58,.18,c);
  }
  frontage(36.0,46.5,20,0x9d8171,5.6);
  frontage(46.5,56.7,15,0xe7e4db,5.9);
  frontage(56.7,67,17.5,0xad9985,5.9);
  panel(at(37,6.16),at(45.8,6.16),3.21,.49,1.72,0x755447);
  panel(at(46.9,5.61),at(56.34,5.61),4.5,1.87,.65,0xebeae5);
  sign((s,r)=>at(56.7-s,r),1.1,9,5.23,4.52,1.27,'SINGMATE','#e3e6e4','#35717b');
  panel(at(57,5.56),at(66.75,5.56),7.69,8.08,.5,0x252a31);
  panel(at(56.8,5.32),at(67,5.32),4.24,.88,.36,0x364143);
  const curve=(t,h=0)=>{
    const [x,z]=at(67+(6.5+h)*Math.sin(t),12.4-(6.5+h)*Math.cos(t));
    return [x,z-.15*Math.sin(t)**4];
  };
  const n=northDashun;
  for(let i=0;i<12;i++){
    const u=i*Math.PI/24,v=u+Math.PI/24,a=curve(u),b=curve(v);
    panel(a,b,10.5,14,.24,0xece9e2);
    for(let y=4.88;y<17.48;y+=1.31)panel(a,b,y,.047,.33,0xb8b7ae);
    if(i%2===0)pole(curve(u,.139),17.5,.041,0xc3c4be,3.54);
    if(i<9)panel(curve(u,.241),curve(v,.241),7.33,4.37,.159,0x505059);
    if(i===10||i===11)panel(curve(u,.154),curve(v,.154),7.65,1.1,.11,0x638182);
    if(i===1||i===11){
      pole(curve(u,-.39),3.58,.527,stone);
      pole(curve(u,-.39),3.51,.668,stone,2.72);
      pole(curve(u,-.39),.39,.497,steel);
    }
    panel(a,b,3.49,.24,.64,stone);
    const mid=at(67,12.4);
    slab([mid,a,b,mid],17.5,stone);slab([mid,a,b,mid],3.45,0x9b978b);
  }
  const sw=curve(Math.PI/2);
  panel(sw,n(7.67),10.5,14,.21,0xece9e2);
  for(let i=0;i<10;i++)panel(sw,n(7.67),4.88+i*1.31,.055,.34,0xb8b7ae);
  for(const h of [17.5,3.45])slab([at(67,12.4),sw,n(7.67),at(67,20),at(67,12.4)],h,stone);
  // The entrance and roller grille are behind the two return columns.
  panel(at(67,9.2),at(67,20),1.83,3.54,.2,shade);
  for(let i=0;i<6;i++){
    const r=10.1+1.66*i;
    panel(at(67.21,r),at(67.21,r+.1),1.8,3.38,.09,0xb4a38c);
    panel(at(67.18,r+.1),at(67.18,r+1.56),1.75,2.92,.07,i===2?0x393739:0x647579);
  }
  for(const t of [4.19,7.01]){
    pole(n(t,-.46),3.51,.505,stone);
    pole(n(t,-.46),3.46,.661,stone,2.77);
  }
  for(let i=0;i<19;i++)panel(n(3.59,-2.76),n(7.45,-2.76),.21+i*.167,.143,.14,0x736d69);
  panel(n(3.62,-1.4),n(3.62,-3.2),1.79,3.4,.17,stone);
  // Bike docks, low rectangular bollards and drain covers at the corner.
  for(let s=56;s<65.6;s+=1.15){
    panel(at(s-.12,-1.35),at(s+.12,-1.35),.4,.65,.21,0xe5e1d4);
    panel(at(s-.1,-1.35),at(s+.1,-1.35),.74,.094,.25,steel);
  }
  for(const s of [74,75.57,77.14]){
    panel(at(s-.095,-1.25),at(s+.095,-1.25),.44,.68,.19,0x797976);
    panel(at(s-.13,-1.25),at(s+.13,-1.25),.79,.07,.24,0xb6a376);
  }
  // West side: shallow shop row, separate parking access and shed. The
  // louvred corner at Longde is supplied by longde-corner.js.
  function bays(at,a,b,r,d,h,count,c,top,glass){
    const w=(b-a)/count;
    panel(at(a,r-d),at(b,r-d),h/2,h,.18,c);
    for(const end of [a,b])panel(at(end,r),at(end,r-d),h/2,h,.16,c);
    panel(at(a,r-d/2),at(b,r-d/2),h,.17,d,steel);
    panel(at(a,r),at(b,r),(h+3.15)/2,h-3.15,.23,top);
    panel(at(a,r-1),at(b,r-1),3.16,.14,2.1,stone);
    for(let i=0;i<count;i++){
      const p=a+i*w;
      panel(at(p,r-2),at(p+w,r-2),1.6,3.14,.18,glass);
      panel(at(p,r),at(p+.23,r),1.6,3.15,.27,c);
      panel(at(p+w*.5,r-1.88),at(p+w*.5+.064,r-1.88),1.61,3,.08,steel);
      panel(at(p,r-1.87),at(p+w,r-1.87),2.52,.09,.09,steel);
    }
  }
  // The four recessed storefronts are built on their own metre axes in boaiShops.
  panel(west(79,-4),west(83.4,-4),2.7,1.4,.18,0xe1a732);
  pole(west(81,-4.04),2.3,.09,shade);
  bays(west,102,118,-5.1,4,4.35,3,0x7e776a,0x93493b,0x625650);
  // South-west Longde corner and the distinct gold vertical blades south of it.
  bays(south,-7,5,-5.9,14,6.6,3,0x949187,0x614744,0x485853);
  sign(south,-6,4,-5.7,5.08,1.63,'上和園','#493433','#f6d1a0');
  for(let i=-7;i<5;i+=4)panel(south(i,-5.35),south(i+3.92,-5.35),3.17,.12,1.46,0x435d51);
  bays(south,5,23,-5.9,13,8,3,0xcc924b,shade,0x303434);
  for(let i=5;i<23;i+=.37)panel(south(i,-5.7),south(i+.22,-5.7),5.62,4.83,.31,0xcca473);
  sign(south,10,22,-5.46,5.52,1.41,'BestDrive 百世德','#262a29','#f9ce6a');
  const end=(s,r)=>south(23.18+r,-5.88-s);
  for(let i=0;i<5.3;i+=.31)panel(end(i,0),end(i+.17,0),5.61,4.77,.18,0xc3a477);
  sign(end,.08,5.1,.13,6.77,.85,'Continental','#d0b38e','#433127');
  panel(south(23,-5.68),south(23,-1.3),7.67,1.35,.32,shade);
  sign(end,-4.4,-.08,.25,7.67,.91,'BestDrive','#272826','#ffca64');
  // White glass showroom set well behind a broad paved apron.
  bays(south,24,60,-14.4,16,8.5,6,stone,stone,0x759290);
  panel(south(24,-14.21),south(60,-14.21),4.13,2.01,.18,0x789698);
  for(let s=24;s<=60;s+=6)panel(south(s,-14.1),south(s+.29,-14.1),4.17,2.04,.32,stone);
  for(let y=7;y<9.2;y+=.22)panel(south(24,-14.19),south(60,-14.19),y,.09,.22,0x999e9c);
  for(let s=26;s<60;s+=2){
    panel(south(s,-14.12),south(s+.075,-14.12),2.59,4.99,.12,steel);
    panel(south(s,-15.85),south(s+1.72,-15.85),2.91,.094,.28,0xfff6ce);
  }
  for(let s=26;s<61;s+=2.57)panel(south(s,-14),south(s,-2.3),.092,.009,.035,0xa09d92);
  panel(south(25,-10.9),south(25,-4.45),.26,.39,.45,0xa9aaa6);
  for(const r of [-10.55,-7.7,-5.15]){
    pole(south(25,r),5.3,.046,steel);
    panel(south(25,r),south(26.2,r),4.1,2.4,.035,0xb14642);
  }
  // North abutment, shutters and exposed framing. Keep the corner open.
  bays(south,66,83,-4,28,5.5,4,0xb6b4ac,0xaaa79c,shade);
  for(let i=0;i<4;i++){
    const a=66.27+i*4.25,b=a+3.9;
    panel(south(a,-4.66),south(b,-4.66),1.6,3.16,.19,0x84847d);
    for(let y=.27;y<3.15;y+=.19)panel(south(a,-4.54),south(b,-4.54),y,.045,.09,0x686a67);
    panel(south(a,-3.86),south(b,-3.86),4.37,2.13,.36,i<2?0xdfded6:0x8d887d);
    panel(south(a,-3.25),south(b,-3.25),3.18,.11,1.7,steel);
  }
  for(let s=66;s<=83;s+=1.7){
    pole(south(s,-3.9),7.93,.05,steel,4.75);
    beam(P(south(s,-3.95),7.84),P(south(s,-7.29),5.56),.039,steel);
    panel(south(s,-4.2),south(s,-24),5.48,.18,.2,steel);
  }
  for(const y of [5.56,6.7,7.9])panel(south(66,-3.92),south(83,-3.92),y,.1,.08,steel);
  for(const s of [65.5,83.14])for(let r=-4.2;r>-26;r-=.52)
    panel(south(s,r),south(s,r-.36),2.8,5.46,.08,0xc4c2b6);
  for(const r of [-1.82,1.78])for(const i of [82.35,92.6]){
    pole(south(i,r),.77,.15,0x918f88);pole(south(i,r),.64,.16,0xd1b359,.55);
  }
  // East return: the high screen and recessed showroom are separate masses.
  const far=(s,r=0)=>[1420.4+s*.1+r,-4917+s];
  for(const [a,b] of [[.2,31],[37,71.4]]){
    for(let s=a;s<b;s+=2.2){
      panel(far(s,-.74),far(s+2.19,-.74),2.84,5.62,.2,s%4<2?0x485967:0x596c70);
      pole(far(s,-.97),5.73,.065,stone);
    }
    panel(far(a,-.87),far(b,-.87),6.45,1.6,1.2,stone);
  }
  panel(far(0,-.82),far(31,-.82),15.24,19.4,1.05,0x5c707a);
  for(let i=0;i<31;i+=.74){
    panel(far(i,-1.65),far(i+.23,-1.65),14.9,20.23,1.07,0xd6d9d6);
  }
  for(const y of [7.03,12.13,17.02,22.08,25])panel(far(0,-1.33),far(31,-1.33),y,.15,1.1,stone);
  panel(far(37,-.79),far(71.5,-.79),7.48,4.66,1.25,0xe1e0d9);
  for(let i=37;i<71.4;i+=2.16)panel(far(i,-1.43),far(i+.056,-1.43),7.49,4.58,.07,0xa4a6a8);
  panel(far(46.6,-1.52),far(61.7,-1.52),6.09,2.04,.59,0x254466);
  sign((s,r)=>far(71-s,r),9.5,24.3,-1.86,6.12,1.73,'V O L V O','#254466','#fffefe');
  for(const [at,r,points] of [[forecourt,-1.79,[24]],[west,2.4,[44,53,64,82,91,106,116,126,136]],
    [south,3.24,[-4,5,13,22,48,59,72]],[east,-1.96,[55,70,85,107,128]]]){
    for(const s of points){
      panel(at(s-1.32,r),at(s+1.32,r),.12,.13,1.11,0x999584);
      panel(at(s-1.24,r),at(s+1.24,r),.28,.32,.96,0x68753b);
      tree(...at(s,r),.86+.15*Math.cos(s),.93,.12);
    }
  }
  for(const [at,s,r] of [[forecourt,27,-1.8],[west,12,2.32],[west,88,2.71],[west,130,2.91],[south,9,4],[south,54,3],[east,75,-2.02]]){
    const p=at(s,r),x=p[0]+(r<0?-3:3);
    pole(p,8,.085,steel);beam(P(p,7.44),P([x,p[1]],8.16),.064,steel);
    panel([x-.54,p[1]],[x+.54,p[1]],8.17,.16,.42,stone);
  }
  for(const s of [51,52.4]){
    panel(south(s,2.75),south(s+1,2.75),.72,1.35,.9,0x858c86);
    panel(south(s-.04,2.75),south(s+1.04,2.75),1.43,.1,.99,0x696e69);
  }
  for(const x of [1383,1427]){
    const p=[x,-4806.9];pole(p,5.9,.11,steel);
    panel([x-.23,p[1]],[x+.23,p[1]],2.85,1.15,.37,shade);
  }
}
