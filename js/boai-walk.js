// Bo'ai on each side of Dashun and Longde. Local metres east/south.
// Keep both return crossings and the shop spur intact. The bank and the
// low north abutment shops replace ONLY their generic extruded facades.
export const boaiShells=['1319,-5085','1351,-4827'];
const west=(s,r=0)=>[1350.1+s*.163+r,-5089.1+s];
const east=(s,r=0)=>[1379+s*.207+r,-5096.2+s];
const south=(s,r=0)=>[1380+s*.065+r,-4900+s];
const forecourt=(s,r=0)=>[1359.6+s*.174+r,-5212.9+s];

export function boaiPavement(quad,finish){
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
  path(south,63,83,-5.7,4.5,'boaiClay');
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
  // Rail grooves at the LRT crossing. They are flush with the pedestrian paint.
  for(const z of [-5119,-5115.4])for(const offset of [-.72,.72]){
    const track=(x,b)=>[x,z-.226*(x-1380)+offset+b];
    quad(track(1343,-.05),track(1343,.05),track(1403,-.05),track(1403,.05),.086,'road');
  }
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
  sign(west,10,21,-2.53,4.03,1.29,'彰化銀行','#d9d7c9','#544033');
  // R13 exit 2, facing west. The canopy is already drawn from way
  // 550050532 in route-landmarks; the front two corners locate its steps.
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
  sign((s,t)=>mouth(-s,t),-2.56,2.56,-.105,3.02,.64,'R13   凹子底站      2','#e1e0d6','#263e41');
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
  const curve=t=>at(67+6.5*Math.sin(t),12.4-6.5*Math.cos(t));
  for(let i=0;i<12;i++){
    const a=curve(i*Math.PI/24),b=curve((i+1)*Math.PI/24);
    panel(a,b,10.5,14,.24,0xd7d2c5);
    for(let y=3.8;y<13;y+=.42)panel(a,b,y,.069,.34,0xa29d93);
    if(i%4===0)pole(a,3.62,.35,stone);
    panel(a,b,3.49,.24,.64,stone);
    const mid=at(67,12.4);
    slab([mid,a,b,mid],17.5,stone);slab([mid,a,b,mid],3.45,0x9b978b);
  }
  panel(curve(Math.PI/2),at(73.5,20),10.5,14,.21,stone);
  slab([at(67,12.4),at(73.5,12.4),at(73.5,20),at(67,20),at(67,12.4)],17.5,stone);
  panel(at(67,9.2),at(67,20),1.83,3.54,.2,shade);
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
  for(const [a,b,c] of [[27,35,0x465988],[42,57,0xe2d2b0],[57,71,0x6f4237]]){
    panel(west(a,-2.38),west(b,-2.38),2.21,4.32,.2,shade);
    panel(west(a,-2.18),west(b,-2.18),3.76,1.41,.25,c);
    for(let s=a;s<b;s+=2.5)panel(west(s,-2.23),west(s+.13,-2.23),1.6,3,.12,stone);
  }
  panel(west(79,-4),west(83.4,-4),2.7,1.4,.18,0xe1a732);
  pole(west(81,-4.04),2.3,.09,shade);
  bays(west,102,118,-5.1,4,4.35,3,0x7e776a,0x93493b,0x625650);
  // South-west Longde corner and the distinct gold vertical blades south of it.
  bays(south,-7,5,-5.9,14,6.6,3,0x949187,0x614744,0x485853);
  sign(south,-6,4,-5.7,5.08,1.63,'上和園','#493433','#f6d1a0');
  for(let i=-7;i<5;i+=4)panel(south(i,-5.35),south(i+3.92,-5.35),3.17,.12,1.46,0x435d51);
  bays(south,5,23,-5.9,13,8,3,0xcc924b,shade,0x303434);
  for(let i=5;i<20;i+=.37)panel(south(i,-5.7),south(i+.23,-5.7),5.62,4.83,.31,0xd89e50);
  // White glass showroom set well behind a broad paved apron.
  bays(south,24,60,-14.4,16,8.5,6,stone,stone,0x759290);
  panel(south(24,-14.21),south(60,-14.21),4.13,2.01,.18,0x789698);
  for(let s=24;s<=60;s+=6)panel(south(s,-14.1),south(s+.29,-14.1),4.17,2.04,.32,stone);
  for(let y=7;y<9.2;y+=.22)panel(south(24,-14.19),south(60,-14.19),y,.09,.22,0x999e9c);
  // North bridge abutment: set the shopfront back under the mapped roof,
  // which used to be extruded all the way down across the walk.
  bays(south,66,83,-4,28,5.5,4,0x524e47,0x716960,shade);
  for(const [a,b,c] of [[66,72,0x353538],[72,77,0x375777],[77,83,0xa84739]]){
    panel(south(a,-3.77),south(b,-3.77),4.35,2.13,.32,c);
    panel(south(a,-3.28),south(b,-3.28),3.2,.11,1.66,c);
  }
  // Opposite showroom: long glass wall and continuous white roof edge.
  const far=(s,r=0)=>[1421+s*.1+r,-4917+s];
  for(let i=0;i<31;i++){
    panel(far(i*2.37),far((i+1)*2.37),2.84,5.62,.24,i%4===0?0x516572:0x6d8185);
    pole(far(i*2.37,-.18),5.73,.085,stone);
  }
  panel(far(0),far(73.47),6.45,1.6,1.2,stone);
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
