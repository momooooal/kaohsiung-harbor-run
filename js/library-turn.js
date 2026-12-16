// June 2026. Pl-NY0OqWmHj-GypmhJ7Vg through ADRYhXDW-Bmao8T3Moiz9A
// look along the service lane. The lot, footpath and road are separate.
// +s east from the library, +r right. The second frame runs south, +r east.
const south=(s,r)=>[1165+.9465*s+.3227*r,-66.1-.3227*s+.9465*r];
const shop=(s,r)=>[1294+.37*s+.929*r,-278.8+.929*s-.37*r];
const kerb=s=>-6.75-s*.032;
const granite=0x989793,steel=0x515c60,linen=0xd6d4ca,leaf=0x637c37;
export function libraryTurnGround(quad){
  const area=(a,b,r,t,h,key)=>quad(south(a,r),south(a,t),south(b,r),south(b,t),h,key);
  // Grey apron to the end of the forecourt, short service break, then
  // rectangular modules and a yellow low edge on the car park side.
  for(const [a,b,w,m] of [[0,57,3,'xinguangGranite'],[57,68,7,'northSlate'],
    [68,88,3.2,'xinguangPavers'],[88,132,3.2,'northSlate'],[132,152,4,'xinguangGranite']]){
    area(a,b,-2.2,w,.087,m);
    if(a>0)area(a,a+.14,-2.2,w,.089,'retailSidewalk');
  }
  for(const [a,b,r] of [[2,48,-4.6],[72,84,-4.6],[90,115,-5.9],[118,142,-5.2]]){
    area(a,b,r,-2.2,.079,'grass');
    area(a,b,r-.18,r,.082,'slabs');
    area(a,b,r-.28,r-.18,.083,'parkCurbRed');
    for(let s=a+2;s<b-1;s+=8)area(s,s+.77,r-.48,r-.25,.084,'road');
  }
  for(const [a,b,r,t] of [[9,46,-7.4,-4.78],[86,108,-7.91,-5.95]]){
    area(a,b,r,t,.072,'quayApron');
    area(a,b,r,r+.09,.075,'line');
    for(let s=a;s<b;s+=a<80?6:1.25)area(s,s+.08,r,t,.075,'line');
  }
  area(71,143,3.2,11.8,.078,'quayApron');
  for(let s=72;s<141;s+=2.62)area(s,s+.09,3.75,8.9,.08,'line');
  // The shop approach is already paved by gymApproachGround. Keep the
  // concrete driveway. Extend the black insets around the red tile panels.
  for(const [a,b] of [[-6,34],[39,59],[59,75]]){
    const band=(u,v,l,r,m)=>quad(shop(u,kerb(u)+l),shop(u,kerb(u)+r),
      shop(v,kerb(v)+l),shop(v,kerb(v)+r),.081,m);
    band(a,b,1.12,1.22,'road');
    band(a,b,4.53,4.62,'road');
    for(let d=a;d<b;d+=4.41)band(d,d+.10,1.12,4.57,'road');
    for(let d=a+.3;d<b-1;d+=13){
      band(d,d+.86,-.12,.25,'road');
      for(let n=0;n<8;n++)band(d+.11*n,d+.11*n+.05,.26,.47,'slabs');
    }
  }
  for(const [a,b] of [[-4,7],[18,31],[44,56],[66,73]]){
    const line=(s,r)=>shop(s,kerb(s)+r);
    quad(line(a,-1.85),line(a,-1.75),line(b,-1.85),line(b,-1.75),.067,'line');
    for(const s of [a,b])quad(line(s,-1.85),line(s,0),line(s+.1,-1.85),line(s+.1,0),.067,'line');
  }
}

// Reuse the route-landmark instancing and spatial batches, including
// reverse-facing edges. No second building or collision footprint.
export function edgeTools({panel,beam,P,tree}){
  const post=(p,top,r=.055,c=steel,base=.07)=>beam(P(p,base),P(p,top),r,c);
  const face=at=>(a,b,r,y,h,d,c)=>panel(at(a,r),at(b,r),y,h,d,c);
  const bed=(at,a,b,r,w,h)=>{
    const row=face(at);
    row(a,b,r,.145,.18,w+.12,granite);
    row(a+.1,b-.1,r,.20+h/2,h,w,leaf);
    for(let s=a+.1;s<b-.32;s+=1.9)
      row(s,Math.min(s+1.91,b-.1),r,.18+h+.052*Math.sin(s*1.6),.135,w-.045,s%4<2?0x849a48:0x768d40);
  };
  function grate(at,s,r,size){
    const f=face(at);
    f(s-size/2,s+size/2,r,.091,.022,size,0x564f42);
    for(let i=-4;i<=4;i++)f(s-.45*size,s+.45*size,r+i*.1*size,.109,.022,.032,0x81857e);
    tree(...at(s,r),1.09+.13*Math.sin(s),1.14);
    post(at(s,r),2.48,.135,0x746253);
  }
  function lamp(at,s,r,side){
    post(at(s,r),5.17,.066,linen);post(at(s,r),.63,.13,granite);
    for(const k of [-1,1]){
      beam(P(at(s,r),4.87),P(at(s+k*.86,r+side*.3),5.45),.043,linen);
      panel(at(s+k*.62,r+side*.3),at(s+k*1.56,r+side*.3),5.47,.1,.22,0xe3e2db);
    }
  }
  const bay=(at,a,b,r,y,h,n,c=0x466069,inside=1)=>{
    const f=face(at);
    f(a,b,r,y,h,.085,c);
    for(let i=0;i<=n;i++){const s=a+(b-a)*i/n;f(s-.047,s+.047,r+.07*inside,y,h,.11,steel);}
    f(a,b,r+.075*inside,y+h*.27,.078,.115,0x90999b);
    f(a,b,r+.073*inside,y-h*.5,.13,.16,0xb0b0a9);
  };
  return {post,face,bed,grate,lamp,bay};
}
export function libraryTurn(env){
  const {nearby,key,panel,beam,P,tree}=env;
  if(!nearby.has(key(1294,-278)))return;
  const {face,bed,grate,lamp,post,bay}=edgeTools(env);
  const left=face(south),east=face(shop);
  // The long row of parked vehicles in June is not a permanent wall.
  for(const [a,b] of [[6,20],[24,49],[72,84],[115,144]])bed(south,a,b,-3.34,1.67,.46);
  for(const s of [22,51,75,88,110,121,138])grate(south,s,-3.41,1.17);
  for(const s of [21,79,107,141])lamp(south,s,-2.74,1);
  for(const [a,b] of [[70,108],[109,142]]){
    left(a,b,3.42,.27,.39,.35,0xd5ad4c);
    left(a,b,3.42,.46,.035,.38,0xedda85);
  }
  left(76.2,77.2,-2.68,.73,1.33,.55,0xd4aa42);
  left(76.13,77.27,-2.68,.23,.28,.64,0x413e36);
  for(const r of [1.2,2])left(32,46,r+5,.36,.53,.68,0x6f7575);
  // Corner guard posts, sign and signals stand beside the kerb cuts.
  for(const [x,z] of [[1305,-117],[1307,-117],[1312,-112],[1314,-111.7],[1316,-111.3],
    [1336.8,-121.7],[1338,-123.5],[1344.6,-132.2],[1326,-193.2],[1328,-194]]){
    post([x,z],.83,.147,granite);post([x,z],.78,.15,0x343833,.65);
  }
  for(const [x,z,dx,dz] of [[1309,-117,1,-.36],[1346.6,-134.1,-.34,-1],[1334,-179,-.33,-1],
    [1319,-197,-1,.35],[1291,-186,1,-.35]]){
    const at=(s,r)=>[x+s*dx-r*dz,z+s*dz+r*dx];
    post([x,z],4.12,.079,0x4d5759);
    for(let i=0;i<5;i++)post([x,z],.38+.226*i,.084,i%2?0xd0b250:0x292c2e,.17+.226*i);
    face(at)(-.23,.23,0,2.85,.88,.28,0x28312e);
    for(const y of [2.66,3.04])face(at)(-.17,.17,0,y,.26,.4,0x172124);
  }
  // Eastern staggered refuge. Keep clear of both crosswalks.
  bed((s,r)=>[1343-.304*s+.953*r,-155-.953*s-.304*r],0,19,-3.9,1.12,.42);
  // The One, at the southeast corner. Gold fins and the recessed dark
  // podium run along the two surveyed edges of the existing high rise.
  for(const [u,v] of [[[1348,-124],[1417,-146]],[[1359,-89],[1348,-124]]]){
    const l=Math.hypot(v[0]-u[0],v[1]-u[1]),dx=(v[0]-u[0])/l,dz=(v[1]-u[1])/l;
    const at=(s,r)=>[u[0]+dx*s+dz*r,u[1]+dz*s-dx*r],f=face(at);
    f(0,l,.34,9.56,19,.67,0x3e4245);
    for(let s=.4;s<l;s+=4.42){
      const e=Math.min(l,s+3.92);
      f(s,e,.71,10.96,14.8,.19,0x253d49);
      for(const n of [.27,.58,3.16,3.49])if(s+n<l)f(s+n,s+n+.08,.92,11.1,14.57,.13,0xb49564);
      f(s-.33,s,.74,9.56,19,.81,0x454548);
    }
    for(const y of [3.89,10.8,18.36])f(0,l,.97,y,.68,.44,0x5c5c5d);
    f(5,16,1.94,5.52,.43,3.13,0x696863);
    bay(at,5.3,15.6,.84,2.55,4.82,6,0x423e33);
    bed(at,17,l-1,1.58,1.18,.61);
  }
  // 2 Zhonghua 4th Rd: double-height banking lobby, low plinth and bench.
  // The public walk runs outside the columns at negative r.
  east(57.9,73.6,-4.38,8.24,16.25,.76,0xbab7b0);
  bay(shop,58.7,72.3,-4.85,2.98,5.8,7,0x3e5153,-1);
  for(const s of [58.5,72.6])east(s-.52,s+.52,-5,3,5.86,1.08,0xbcbcb6);
  for(const y of [7.6,10.9,14.2])bay(shop,59,72.4,-4.85,y,1.85,8,0x5c6c70,-1);
  east(64,66,-5.6,.51,.15,.47,0x594d3c);
  east(64,66,-5.42,.87,.56,.11,steel);
  for(const d of [64.2,65.8])post(shop(d,-5.6),.55,.054);
  // Neighbouring old tile arcade. The orange and white gym bays are
  // already built by gymShopfront, starting at s < 13.6.
  for(const [a,b,col,tint] of [[13.8,24,0x9f9e93,0x666762],[24,35,0xb99b89,0x623e38],
    [35,42,0xc6c7c3,0x218c9b],[42,51,0xbba891,0xbab8ac],[51,57,0xbfbcb6,0x3b548b]]){
    east(a,b,.14,8.02,9.94,.56,col);
    east(a,b,.89,3.21,.27,3.44,granite);
    bay(shop,a,b,1.9,1.57,2.91,3,0x313c42,-1);
    for(const s of [a+.24,b-.2]){
      east(s-.19,s+.19,-.46,1.68,3.2,.51,col);
      east(s-.21,s+.21,-.46,.43,.69,.54,steel);
    }
    east(a,b,-.21,3.98,1.25,.21,tint);
    for(const h of [5.96,8.98,11.9])bay(shop,a+.42,b-.49,-.29,h,1.61,4,0x51606a,-1);
    if(a===35||a===51)east(a+.26,a+.45,-1.03,5.4,3.81,1.45,tint);
    else east(a+2.36,a+3.43,-.62,7.61,.74,.69,0x9ba4a0);
  }
  for(const s of [8,26,47,64])grate(shop,s,kerb(s)+.46,1.04);
  for(const s of [13,39,61])lamp(shop,s,-11.63-.032*s,-1);
  east(60,61,kerb(60)+.35,.76,1.35,.49,0xd2aa37);
  // West side looking back towards Xinguang. The pale corner facade is
  // distinct from the taller arcade and the hedge on the median.
  for(const [a,b,r,t,c] of [[-21,34,-44.5,10,0x999885],[47,69,-37.6,5.8,0xd6d8d5]]){
    const at=(s,n)=>shop(s,r-.05*(s-a)+n);
    const row=face(at);
    row(a,b,.23,t/2,t,.52,c);
    for(let s=a;s<b-.5;s+=5.7){
      const e=Math.min(b,s+5.7);bay(at,s,e,.56,1.77,3.28,3,0x33474a);
      row(s,s+.41,.7,1.86,3.61,.91,a>0?0xbec447:0x545454);
      if(a<0)bay(at,s+.09,e,.76,7.6,2.05,3);
    }
    row(a,b,.61,4.68,1.66,.61,a>0?0xe8ede4:0x454c4e);
    if(a>0)for(let s=a+1;s<b-2;s+=4.5)row(s,s+1.29,.98,4.58,1,.12,0x539450);
  }
}
