// Model space is east/south in metres. Stations run between mapped pavement
// vertices, not panorama centres. Lateral widths and tree sizes are indicative.
// No changes to road permissions, the GPX or the shared running itinerary.
function frame(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  return {length,at:(s,q)=>[a[0]+(s*dx-q*dz)/length,a[1]+(s*dz+q*dx)/length]};
}

// Haibian north pavement, broken at Yongtai S Rd. Reverse (park)
// frontage belongs to the other side of the street. Street View 2024-05:
// CIHM0ogKEICAgIDjkbfGjQE → CIHM0ogKEICAgIDjkbfGtQE
// → CIHM0ogKEICAgIDjkbfG1QE → CIHM0ogKEICAgIDjkbe5BQ.
// Do not turn the old construction screen into a permanent frontage.
const westBlocks=[
  frame([859,-223],[704.2,-166.4]),
  frame([684,-159.2],[541,-109.1])
];
// C9 → bend, NLMA 8521. 2026-06 GFl2JoGojQRPeWohDmHz-w through
// NdcZ9AiuShD1lyR_M1-EtQ; WQKKxdnm8iv6G0Tq-WjMJQ to 1wztsoNUIeoYz0Fkxuh-og
// are 2024-10. White retaining edge on the inland side of the car park.
const turn=frame([291.87,-228.63],[250.74,-248.67]);
const bend=frame([250.74,-248.67],[224.86,-282.84]);
// River side of the northbound path. Oct 2024: 6zx3bMECsxeSwuNhPQjtPg,
// FtuKGWlIB1RVnAOnaBBD7w → Quxfe73IB6aauwE1HMkpLA → sxLH67MWgWOzpfLDDSMtBw
// → gTKf55mj8OhiqoF2AkqVJQ → pGsA7UL3B4dyjLSkeQLjwA. Leave the two mapped
// cross paths, bridge landing and the detailed timber quay to their owners.
const bank=[
  frame([85,-1198.8],[76.7,-1288.9]),
  frame([76.7,-1288.9],[66.4,-1336.5]),
  frame([66.4,-1336.5],[54.9,-1389.8])
];
export function portStreetWidths(line){
  if(line[0][0]!==877.2||line[0][1]!==-215.4||line.at(-1)[0]!==304.5)return;
  // The 6m road extract excluded the parking lanes, leaving a second
  // pedestrian plaza between the north curb and traffic. Fit one road skin.
  return line.map(([x])=>x>538?19.3:x>350?16.8:14.8);
}
// The inland side is a field behind the paved walk. The 2024 screens
// are gone in the June 2026 views from Yongtai South and C9. Stop at
// the cross street, parking boundary and raised bike station pavement.
const portSide=frame([534.67,-112.18],[330.29,-213.6]);
export const yongtaiSignal=([x,z])=>x===692.4&&z===-167.4;
function haibianGround(quad,strip){
  const [east,west]=westBlocks;
  const field=(a,b,c,d)=>quad(a,b,c,d,.055,'quayTurf');
  for(const {at,length:n} of westBlocks){
    const depth=at===east.at?36:67;
    field(at(2,1.34),at(2,depth),at(n-2,1.34),at(n-2,depth));
    strip([at(4,-2.93),at(n-5,-2.93)],.1,'parkCurbRed',.073);
  }
  const {at,length:n}=portSide;
  field(at(0,.06),at(0,88),at(n-1,.06),at(n-1,88));
  // Fill only the open wedge inside the bend, between the two surveyed
  // pavements. The lawn stops short of the loading side of the harbour.
  field(west.at(west.length-2,1.34),west.at(west.length-2,67),at(0,.06),at(0,88));
  // Join the red side of the 8361/8443 pavement at the control
  // point, where an asphalt footway previously painted over the corner.
  quad([323.83,-213.62],[322.77,-215.02],[328.54,-210.04],[330.29,-213.6],.068,'haibianBrick');
  strip([at(0,-4.25),at(n-6,-4.25)],.1,'parkCurbRed',.076);
  for(const q of [-11.83,-12.08])strip([at(16,q),at(n-12,q)],.098,'yellow',.064);
  for(const q of [-8.32,-15.35])for(let s=18;s<n-18;s+=10)
    strip([at(s,q),at(s+3,q)],.113,'line',.064);
}
export function portWalkGround({strip,quad,near,key}){
  if(near.has(key(704,-166)))haibianGround(quad,strip);
  if(near.has(key(704,-166)))for(const {at,length:n} of westBlocks){
    const lane=(q,w,kind,h)=>strip([at(5,q),at(n-6,q)],w,kind,h);
    // Separate the tree wells from the north pavement and keep the
    // side-road crossings clear at both ends of each block.
    lane(-2.04,1.23,'quayTurf',.071);
    lane(-2.78,.18,'slabs',.071);
    for(const q of [-10.94,-11.16])lane(q,.108,'yellow',.064);
    for(const q of [-7.6,-14.4])for(let s=10;s<n-12;s+=10)
      strip([at(s,q),at(s+3,q)],.12,'line',.064);
    for(const q of [-3.16,-18.7]){
      lane(q,.098,'line',.064);
      for(let s=9;s<n-10;s+=6.25)strip([at(s,q),at(s,q+(q<-10?-1:1)*1.93)],.09,'line',.064);
    }
    quad(at(5,-21.4),at(5,-24.6),at(n-5,-21.4),at(n-5,-24.6),.068,'brick');
    quad(at(6,-24.6),at(6,-39),at(n-6,-24.6),at(n-6,-39),.049,'quayTurf');
  }
  if(near.has(key(260,-241)))for(const {at,length:n} of [turn,bend]){
    quad(at(1,-1.68),at(1,0),at(n-1,-1.68),at(n-1,0),.07,'grass');
    for(let i=6;i<n-4;i+=2.6)
      strip([at(i,5.64),at(i,10.5)],.092,'line',.063);
  }

}

export function portStreetFurniture({nearby,key,panel,beam,tree,P}){
  function lamp(at,d,r,reach,h){
    const pole=(s,y)=>P(at(d,r+s),y);
    beam(pole(0,.052),pole(0,.48),.148,0x999994);
    beam(pole(0,.48),pole(0,h),.069,0xd4d4cd);
    beam(pole(0,h-.75),pole(reach*.53,h-.38),.048,0xd1d6d3);
    beam(pole(reach*.53,h-.38),pole(reach,h-.33),.047,0x939c9e);
    beam(pole(reach*.86,h-.33),pole(reach*1.17,h-.32),.097,0x585e5e);
  }
  if(nearby.has(key(704,-166)))for(const [i,{at,length:n}] of westBlocks.entries()){
    // Keep both ends clear of stop bars, crossings and sight lines.
    for(const q of [-1.39,-20.65]){
      const sign=q< -10?-1:1;
      panel(at(5,q),at(n-6,q),.067,.126,.17,0xb6b0a7);
      const s=q-.68;
      for(let d=8+i*3;d<n-8;d+=i?12:10.4){
        tree(...at(d,s),.78+.16*Math.sin(d),.91);
        if(sign<0){
          panel(at(d-1.08,s),at(d+1.08,s),.11,.13,1.1,0xa1a18b);
          panel(at(d+1.1,s),at(d+4.7,s),.31,.49,.85,0x718b44);
        }
      }
      for(let d=16+(sign+1)*4;d<n-8;d+=31.2)lamp(at,d,s,-sign*2.45,7.25);
    }
  }
  if(nearby.has(key(704,-166))){
    // Low concrete garden edging, rose paving on its street side. Keep
    // clear of both corners and the official crossing on the side road.
    for(const [i,{at,length:n}] of westBlocks.entries()){
      panel(at(2,1.4),at(n-2,1.4),.119,.156,.15,0xbfbeb2);
      for(let d=i?11:8;d<n-12;d+=i?12:10.4){
        const a=at(d,-2.07);
        for(const side of [-1,1])beam(P(at(d+side*.72,-2.23),.1),P(a,1.54),.038,0x796346);
        if(i||d>n-40)panel(at(d+1,-2.04),at(d+6.9,-2.04),.282,.42,.81,0x647d3c);
      }
    }
    // The crossing node in the road centre locates the signal *phase*.
    // Its vertical support stands on the inland corner, not in the zebra.
    const p=(d,r,y)=>P(westBlocks[1].at(d,r),y);
    beam(p(2.7,-1.87,.075),p(2.7,-1.87,6.23),.155,0x7a8685);
    beam(p(2.7,-1.87,5.94),p(2.7,-8.56,5.94),.097,0x889391);
    beam(p(2.7,-1.87,4.92),p(2.7,-4.13,5.95),.069,0x7c8789);
    const arm=(d,r,q,y,h,c)=>panel(westBlocks[1].at(d,r),westBlocks[1].at(d,q),y,h,.16,c);
    arm(2.7,-5.25,-2.7,5.45,.78,0x365f87);
    arm(2.7,-8.03,-6.64,5.48,.48,0x24373b);
    for(const r of [-7.8,-7.34,-6.88])arm(2.56,r-.15,r+.15,5.5,.26,0x17201e);
    arm(2.7,-2.18,-1.59,3.31,.83,0x31433d);

    const east=westBlocks[0],s=east.length-6.6;
    const box=(a,b,y,h,q,w,c)=>panel(east.at(a,q),east.at(b,q),y,h,w,c);
    box(s,s+2,.165,.22,2.17,1.24,0xa39c8e);
    box(s+.12,s+1.88,.99,1.43,2.17,.88,0x818f86);
    for(let j=0;j<2;j++)for(let k=0;k<7;k++)
      box(s+.18+j*.84,s+.96+j*.84,.6+k*.115,.04,1.718,.035,0x4d5f62);
    const {at,length:n}=portSide;
    panel(at(1,.12),at(n-4,.12),.133,.144,.15,0xccc3b3);
    // The bicycle docks and planted ends facing C9 are modelled by
    // terminalC9Frontage. Continue the verge only up to that run.
    for(let d=13;d<n-70;d+=12.6){
      tree(...at(d,-3.45),.75+.09*Math.sin(d),.86);
      for(const side of [-1,1])beam(P(at(d+side*.8,-3.69),.09),P(at(d,-3.45),1.7),.044,0x715645);
      panel(at(d+1.2,-3.54),at(d+10.9,-3.54),.315,.49,1,0x68843e);
    }
    for(let d=18;d<n-12;d+=32)lamp(at,d,-3.82,-2.1,7.5);
  }
  if(nearby.has(key(266,-241))){
    for(const {at,length:n} of [turn,bend]){
      panel(at(2,-1.69),at(n-2,-1.69),.103,.19,.15,0xa29b8f);
      panel(at(2,4.15),at(n-2,4.15),.18,.28,.14,0xc7c4b7);
      for(const d of [5,15,26,37]){
        tree(...at(d,-.88),d===15?.88:.76,.79);
        panel(at(d+1,-.88),at(d+5,-.88),.33,.5,.87,0x739345);
      }
      lamp(at,9,-.88,-2.28,7.36);
    }
    // Four pale louvred doors, on the street face of the inland platform
    // clear of the nose, its paired rails and the passenger crossing.
    const {at}=frame([325.5,-194.47],[374.09,-170.85]);
    panel(at(5,-.32),at(8.45,-.32),1.26,2.28,.56,0xc9ced1);
    for(let i=0;i<4;i++){
      const d=5.06+i*.846;
      panel(at(d,-.61),at(d+.8,-.61),1.26,2.17,.046,0xe7e6e0);
      for(const h of [.4,1.72,1.91])panel(at(d+.1,-.638),at(d+.68,-.638),h,.049,.018,0xa1abae);
      panel(at(d+.66,-.65),at(d+.70,-.65),1.22,.13,.03,0x3d4a51);
    }
  }
  if(!nearby.has(key(70,-1325)))return;
  for(const [i,{at,length:n}] of bank.entries()){
    const post=d=>P(at(d,-1.77),.72);
    for(let d=1.75;d<n;d+=3.37){
      const p=at(d,-1.77);
      beam(P(p,.06),P(p,.74),.16,0xb5ada0);
      beam(P(p,.73),P(p,.86),.205,0xcac2ad);
      beam(P(p,.86),P(p,.98),.145,0xd9d3c8);
      if(d>4){
        const mid=P(at(d-1.685,-1.77),.51);
        beam(post(d),mid,.019,0x4e5151);
        beam(mid,post(d-3.37),.019,0x4e5151);
      }
    }
    panel(at(1,-2.44),at(n-1,-2.44),.26,.43,.86,0x677c41);
    for(let d=7;d<n-6;d+=i===0?12.4:14.7){
      if(i===1&&d>28)continue;
      tree(...at(d,4.78),1.38,1.24);
      panel(at(d-1.53,4.78),at(d+1.53,4.78),.105,.13,2.33,0x928871);
    }
    for(let d=9;d<n-4;d+=32)lamp(at,d,2.76,.78,4.36);
  }
  const {at}=bank[2];
  panel(at(3,6.4),at(10.7,6.4),.25,.36,1.35,0x5a625e);
  for(const [d,w,h] of [[3.35,1.2,1.37],[4.73,1.08,1.06],[6.0,2.3,1.58],[8.65,1.41,1.17]]){
    panel(at(d,6.4),at(d+w,6.4),.42+h/2,h,.76,0x959d98);
    panel(at(d-.07,6.4),at(d+w+.07,6.4),.43+h,.057,.89,0x767f79);
  }
}
