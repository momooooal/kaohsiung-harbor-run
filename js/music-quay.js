// The perpendicular axes follow the two mapped quay edges at the south
// corner, NOT the camera track. Metres inland from each waterline. February
// 2026 pedestrian views show two distinct promenades. Dimensions are visual.
export function quay(w,n){
  return [-143.9-.888*w+.46*n,-686.7-.46*w-.888*n];
}

export function musicApron(quad){
  const band=(a,b,c,d,type)=>quad(quay(a,c),quay(b,c),quay(a,d),quay(b,d),.083,type);
  band(.65,2.6,25,213,'slabs');
  band(2.6,17.5,14,25,'quayHex');
  band(2.6,21,25,120,'quayHex');
  band(21,45,99,120,'quayHex');
  band(2.6,33,120,148,'quayHex');
  band(2.6,23,148,187,'quayHex');
  band(2.6,15,187,212,'quayHex');
  band(2.6,9.5,212,231,'quayHex');
  // A separate working apron runs alongside the inland dotted walkway.
  // Preserve the openings from the waterside to the inshore path.
  band(17.5,150,.8,16,'quayApron');
  band(17.5,180,16,18,'path');
  band(17.5,21,18,25,'quayHex');
  band(21,180,18,27,'quayHex');
  for(let w=31;w<148;w+=16)quad(quay(w,1.6),quay(w+.095,1.6),quay(w,15.9),quay(w+.095,15.9),.087,'line');
}

export function musicQuay({P,panel,beam,tree}){
  const white=0xe3e7e4,grey=0x989999;
  const tube=(a,b,r,c)=>beam(P(quay(...a),a[2]),P(quay(...b),b[2]),r,c);
  const cap=(a,b,y,h,w,c)=>panel(quay(...a),quay(...b),y,h,w,c);
  // Curved mooring-side stanchions, a low pipe and slack rope between
  // posts. The tops curve toward the water. Leave the corner unobstructed.
  for(let n=27;n<=210;n+=3){
    tube([1.05,n,.1],[1.05,n,.78],.096,white);
    tube([1.05,n,.095],[1.05,n,.19],.15,grey);
    tube([1.05,n,.74],[.95,n,.95],.097,white);
    tube([.95,n,.93],[.76,n,1.03],.093,white);
    tube([.79,n,1.03],[.72,n,1.03],.11,grey);
    if(n>27){
      tube([.75,n-3,1.03],[.75,n-1.5,.91],.019,grey);
      tube([.75,n-1.5,.91],[.75,n,1.03],.019,grey);
    }
    if(n%6===0){
      tube([2.23,n,.09],[2.23,n,.32],.051,white);
      tube([2.23,n,.3],[2.23,n-6,.3],.072,white);
    }
  }
  for(const n of [45,117,183]){
    for(let i=0;i<16;i++){
      const pt=j=>[1.23,n+.35*Math.cos(j*Math.PI/8),.59+.35*Math.sin(j*Math.PI/8)];
      tube(pt(i),pt(i+1),.051,i%4===0?white:0xcc4924);
    }
  }
  // Recessed round lights in two rows along each arm, flush with paving.
  for(let n=32;n<202;n+=2.6)for(const w of [3.4,10.8]){
    tube([w,n,.081],[w,n,.092],.136,0xf6f4e8);
  }
  for(let w=21;w<178;w+=2.6)for(const n of [19.7,24]){
    tube([w,n,.081],[w,n,.092],.136,0xf6f4e8);
  }
  // An open area opposite the main doors breaks the row of seat planters.
  for(const [w,n,length] of [[17,53,6],[18,72,7],[17,93,9],[19,113,6],[16,151,6],[15,173,8],[14,190,7]]){
    const a=[w,n-length/2],b=[w,n+length/2];
    cap(a,b,.285,.43,2.86,0xa3a096);cap(a,b,.514,.09,3.1,0xc0bdb2);
    cap(a,b,.68,.35,2.4,0x718738);
    tree(...quay(w,n),.93,.9,.5);
    for(const side of [-1,1])tube([w+side,n+.78,.6],[w,n,3.3],.029,0x84785c);
  }
  // Short brick-lined beds, with access between beds. No festival
  // equipment or temporary fencing is used as a permanent obstacle.
  for(let w=32;w<=161;w+=14){
    const a=[w,17.3],b=[w+11.6,17.3];
    cap(a,b,.285,.42,1.46,0x865e4d);cap(a,b,.49,.09,1.56,0xa47860);
    cap(a,b,.645,.3,1.29,w%4===0?0x87933a:0x745449);
    for(let j=0;j<4;j++){
      const x=w+j*3;
      tube([x,19,.08],[x,19,.43],.085,0x313336);
      tube([x,19,.32],[x,19,.356],.091,0xd7d5bf);
    }
  }
  for(let w=32;w<148;w+=6)for(let i=0;i<8;i++){
    cap([w+i*.48,1.26],[w+(i+1)*.48,1.26],.245,.34,.41,i%2?0x272a2b:0xe3b74d);
  }
  for(const w of [40,56,88,110,134,147]){
    tube([w,28,.07],[w,28,3.46],.088,0x333638);
    tube([w,28,3.46],[w,28,4.56],.094,white);
    tree(...quay(w+3,32),.88,1.08);
  }
}

// West of the blacktop, the water's edge changes bearing twice. Distances
// inland are relative to the mapped edge, not to the runner or the camera.
// February 2026 sailing centre to Dayi. Furniture spacing is approximate.
function dock(w,d){
  const n=w<=257?0:w<=314?-(w-257)*1.5/57:-1.5-(w-314)*.014;
  return quay(w,n+d);
}

export function dayiApron(quad){
  function surface(a,b,lo,hi,material,height=.083){
    quad(dock(a,lo),dock(a,hi),dock(b,lo),dock(b,hi),height,material);
  }
  let start=150;
  for(const end of [180,257,314,334,470,501]){
    surface(start,end,.3,16,'dayiPavers');
    if(start>=180&&start<470)surface(start,end,16,start<334?22:18.4,'path');
    if(start<470)surface(start,end,1.48,1.61,'yellow',.087);
    start=end;
  }
}

export function dayiQuay({P,panel,beam}){
  const white=0xe6e8dd,steel=0xb7c0bb,iron=0x3b464b;
  const post=(w,d,y,z,r,c)=>beam(P(dock(w,d),y),P(dock(w,d),z),r,c);
  const wall=(a,b,d,y,h,width,c)=>panel(dock(a,d),dock(b,d),y,h,width,c);
  const ramps=[185,244,302];
  // White gantries and fenced gangways. Leave the landing on the water
  // side of the promenade and keep the marina outside navigable space.
  for(const w of ramps){
    panel(dock(w,1),dock(w,-15),-.04,.21,2.06,0x87877d);
    for(const side of [-1,1]){
      const a=w+side;
      post(a,1,.045,2.43,.114,white);
      post(a,.07,.05,2.43,.095,white);
      for(let i=0;i<8;i++){
        const d=1-2*i;
        post(a,d,.04,1.1,.045,white);
        for(const h of [.2,1.08])beam(P(dock(a,d),h),P(dock(a,d-2),h),.048,white);
        beam(P(dock(a,d),i%2?.2:1.08),P(dock(a,d-2),i%2?1.08:.2),.042,white);
      }
      post(a,-15,.04,1.1,.05,white);
    }
    wall(w-1.16,w+1.16,.52,2.4,.17,1.34,white);
    wall(w-1,w+1,1,1.05,.064,.065,steel);
    for(let i=-5;i<=5;i++)post(w+i*.175,1,.12,1.07,.024,steel);
    if(w!==185){
      wall(w-5.5,w-2,.77,.69,1.2,1.02,0xd1d5ce);
      wall(w-5.6,w-1.9,.77,1.32,.08,1.14,white);
      for(let k=0;k<5;k++)wall(w-5.24,w-2.28,1.30,.46+k*.078,.037,.054,0x7a8586);
    }
  }
  for(let w=150;w<445;w+=6){
    if(ramps.some(r=>w+4>r-(r===185?1.4:6)&&w<r+1.4))continue;
    for(let i=0;i<8;i++)wall(w+i*.49,w+(i+1)*.49,.85,.23,.30,.46,i%2?0x303335:0xe1b43d);
    if((w-150)%24===0){
      post(w+5,.95,.07,.49,.207,0x972d22);
      post(w+5,.95,.46,.59,.294,0xb93b29);
    }
  }
  for(let w=447;w<=507;w+=2.5){
    post(w,.75,.065,1.14,.056,white);
    if(w!==447){
      wall(w-2.5,w,.75,.22,.28,.32,white);
      wall(w-2.5,w,.75,1.12,.052,.064,white);
      for(let k=1;k<10;k++)post(w-.25*k,.75,.34,1.12,.022,white);
    }
  }
  // Inland side. Keep the full width of the access towards the tram
  // crossing and Dayi warehouses open between the last bed and the kiosk.
  for(const [a,b] of [[179,191],[195,211],[214,224],[246,262],[265,281],
    [285,297],[306,319],[333,349],[352,363],[368,383],[389,404],
    [408,419],[423,437],[442,459]]){
    wall(a,b,16.9,.29,.43,1.54,0x995f49);
    wall(a,b,16.9,.52,.1,1.71,0xd1b491);
    wall(a+.14,b-.14,16.9,.75,.43,1.43,0x738132);
    for(let w=a+.4;w<b-.3;w+=1.25){
      const h=.2+.1*Math.sin(w);
      wall(w,Math.min(w+1.25,b-.08),16.85,.91,h,1.28,0x96a348);
    }
  }
  for(let i=0;i<4;i++){
    const a=231+2.56*i;
    wall(a,a+2.45,16.86,.97,1.79,1.4,i%2?0x748275:0xc7c8b6);
    wall(a-.03,a+2.48,16.86,1.88,.08,1.54,white);
    for(const d of [.32,.53,1.42,1.63])wall(a+.19,a+2.2,16.14,d,.078,.06,iron);
  }
  for(const a of [330,487]){
    wall(a-1.38,a+1.38,16.55,2.77,5.4,2.68,0xd9d1bc);
    for(const y of [2.8,5.55]){
      wall(a-1.57,a+1.57,16.55,y,.21,3.09,white);
      for(const d of [15.18,17.92])wall(a-.95,a+.95,d,y-1.22,1.68,.09,0x657378);
      for(const x of [a-1.4,a+1.4])panel(dock(x,15.65),dock(x,17.45),y-1.22,1.68,.085,0x657378);
    }
  }
  for(const w of [182,242,300,321,390,440,470]){
    const d=w===470?18:15.56;
    post(w,d,.08,4.24,.095,iron);
    wall(w-.11,w+1.1,d,4.19,.12,.24,iron);
    wall(w+.42,w+1.06,d,4.1,.085,.2,white);
  }
}

// Fit the folded white screen to the existing 913343429 outline. Keep
// the side returns, roof profile and glazed base as one building.
export function musicScreen(a,b,height,{panel,beam,P,mix},entrance){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),cols=Math.max(1,Math.round(len/10));
  const outward=[(b[1]-a[1])/len,(a[0]-b[0])/len];
  function point(t,s){
    const p=mix(a,b,t);
    return [p[0]+s*outward[0],p[1]+s*outward[1]];
  }
  const rib=0xebeae1;
  for(let j=0;j<cols;j++){
    const l=j/cols,r=(j+1)/cols,h=height(mix(a,b,(l+r)/2));
    const rows=Math.max(2,Math.round(h/6)),rise=h/rows;
    panel(point(l,0),point(r,0),h/2,h,.18,0x364950);
    for(let k=0;k<rows;k++){
      const y=rise*k,z=y+rise,slant=k%2===0,door=entrance&&k===0;
      const depth=t=>.34+.8*(slant?t:1-t);
      const A=P(point(l,depth(0)),y),B=P(point(r,depth(0)),y);
      const C=P(point(l,depth(1)),z),D=P(point(r,depth(1)),z);
      beam(A,C,.22,rib);beam(C,D,.13,rib);
      if(j===cols-1)beam(B,D,.22,rib);
      if(door){
        for(let n=0;n<6;n++)beam(P(point(l+(r-l)*n/6,.19),.12),P(point(l+(r-l)*n/6,.19),z),.065,0x9eb0b3);
        panel(point(l,.67),point(r,.67),4.4,.3,1.28,0x939b9b);
        continue;
      }
      const mid=(slant?C:A).clone().lerp(slant?D:B,.5);
      beam(slant?A:C,mid,.125,rib);beam(mid,slant?B:D,.125,rib);
      const count=Math.ceil(rise/.52);
      for(let k=1;k<count;k++){
        const t=k/count;
        panel(point(l,depth(t)),point(r,depth(t)),y+t*rise,.098,.14,0xd3d1c6);
      }
    }
  }
}
