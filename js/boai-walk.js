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
  path(forecourt,-3,76,-2.2,5.6);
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

export function boaiStreet({panel,beam,P,tree,slab,group}){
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
    const [x,z]=at((a+b)/2,r),p=at(a),q=at(b);
    o.position.set(x,y,z);o.rotation.y=Math.atan2(q[1]-p[1],p[0]-q[0]);
    o.material.addEventListener('dispose',()=>map.dispose());
    o.name=label;group(x,z).add(o);
  }
  sign(west,10,21,-2.53,4.03,1.29,'彰化銀行','#d9d7c9','#544033');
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
  for(const [at,r,points] of [[forecourt,-1.79,[24,38,57]],[west,2.4,[44,53,64,82,91,106,116,126,136]],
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
