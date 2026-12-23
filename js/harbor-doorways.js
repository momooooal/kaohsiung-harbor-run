// Two existing GPX-side courts. Dimensions below are visual estimates.
// Local coordinates: right along the facade, depth OUT into the public court.
function facade(x,z,tx,tz){
  return (s,d)=>[x+tx*s+tz*d,z+tz*s-tx*d];
}
const mall=facade(1752,1565.41,.9643,-.2649);
const coral=facade(201.9,-976.74,.44721,-.89443);
// Approach on the public walk between planters. Gate 1, then turn right
// beside the blue column into the passage next to STUDIO A. The green-zone
// multipurpose toilet is across the plaza, beyond three unmeasured sills.
const threshold=mall(0,1.95);
export const harborDoors=[
  {id:'dreammall',label:'夢時代藍鯨館 1 樓廁所通道口',level:.075,
   line:[[1748.39,1558.31],mall(-.6,5.7),mall(0,3.48),threshold,mall(0,-1.8),
     mall(0,-4.65),mall(-.3,-5.55),mall(-1.15,-6.08),mall(-2.2,-6.18),mall(-5.56,-6.18)],
   portal:threshold,pin:'通道口',modes:['walk','run','cane'],
   wheelStop:{end:threshold,label:'時代大道側藍 1 門外',pin:'大門外',modes:['wheelchair','bike'],
     note:'沿時代大道側前庭到藍 1 門外。前往綠區仍須跨館，門檻及通行淨寬未確認。'},
   note:'從時代大道側進入藍鯨館 1 樓，往右到 STUDIO A 旁的廁所通道口。請依館內指標入內。'},
  {id:'coral',label:'珊瑚礁群一樓公廁入口外',level:.112,pin:'入口外',
   line:[[192,-973],[195.52,-975],coral(0,4),coral(0,1.35)],
   note:'從一樓棚下六角磚廣場，走到白牆上有男女及輪椅圖示的入口外。金屬收邊高差及內側轉彎淨寬未確認。'}
];

export function harborDoorModels({nearby,key,panel,P,beam,group}){
  function frame(at){
    const face=(s,d,y,w,depth,h,c)=>panel(at(s-w/2,d),at(s+w/2,d),y,h,depth,c);
    const post=(s,d,b,t,r,c)=>beam(P(at(s,d),b),P(at(s,d),t),r,c);
    return {face,post};
  }
  if(nearby.has(key(...mall(0,0)))){
    // Keep both original rows of palms and the separate taxi island.
    const {face,post}=frame(mall),silver=0xb1ae9f;
    for(const k of [-1,1])face(k*4.76,.11,1.55,6.46,.20,2.99,0x2b3b44);
    face(0,.11,4.56,16,.2,3.05,0x2b3b44);
    for(let i=-4;i<=4;i++){
      const u=i*1.56;
      face(u,.31,4.85,1.5,.12,1.83,0x688089);
      if(Math.abs(i)<2)continue;
      face(u,.25,1.76,1.46,.12,3.36,i%2?0x354d56:0x455b62);
      face(u,.29,1.84,1.52,.10,.09,silver);
      face(u-.75,.31,1.81,.08,.12,3.44,silver);
    }
    for(const u of [-4.68,0,4.68]){
      if(!u){
        for(const k of [-1,1]){
          face(2.21*k,.41,1.55,1.37,.07,2.99,0x344951);
          face(2.21*k,.46,1.13,1.37,.06,.084,0x5496bb);
          face(1.52*k,.12,1.55,.092,.74,3.02,silver);
        }
        face(0,.28,3.1,3.21,.48,.2,silver);
        face(0,.16,.078,2.98,.29,.009,0x918c7f);
        continue;
      }
      face(u,.35,1.55,2.98,.14,2.96,0x1b2b33);
      for(const d of [-.71,.71]){
        face(u+d,.43,1.53,1.34,.06,2.78,0x425b62);
        face(u+d,.48,1.16,1.34,.045,.064,0x64889e);
      }
      face(u,.49,1.55,.05,.062,2.94,silver);
      face(u,.45,3.05,3.11,.16,.23,silver);
      face(u,.48,.095,3.1,.29,.044,0x81817d);
    }
    face(0,1.71,3.56,15.75,3.36,.15,0x889493);
    face(0,3.4,3.58,15.79,.14,.25,silver);
    for(const u of [-7.58,-3.84,3.84,7.58])post(u,3.22,.07,3.52,.097,silver);
    for(let i=-4;i<=4;i++)face(i*1.65,1.7,3.46,.066,3.36,.16,silver);
    for(const [s,w] of [[-11,10],[10.8,8.9]]){
      face(s,3.14,.246,w,2.56,.36,0x938a76);
      face(s,3.14,.49,w-.25,2.31,.31,0x707839);
    }
    // Public concourse. Floor guides locate the WC mouth, not the cubicles
    // beyond. The defunct 1F tax counter lettering is deliberately omitted.
    const side=(s,a,b,y,h,t,c)=>panel(mall(s,a),mall(s,b),y,h,t,c);
    const tile=0xede4cf,dark=0x635244,wall=0xe4dacf;
    face(0,-6.5,.041,20,13.4,.064,tile);
    face(0,-6.5,4.76,20,13.4,.22,0xf3ecd9);
    for(let i=-9;i<=9;i++)side(i,-13,-.58,.074,.002,.013,0xb1a594);
    for(let i=1;i<=12;i++)face(0,-i,.074,20,.014,.002,0xb1a594);
    // The entrance has distinct outer, curved and ribbed inner mats.
    // They are finishes. Do not derive a wheel crossing from the rendering.
    face(0,-.51,.077,2.94,.98,.008,0x454147);
    for(let i=0;i<9;i++){
      const t=(i+.5)/9;
      face(0,-1.01-t*.54,.077,2.94*Math.sqrt(1-t*t),.064,.008,0x454147);
    }
    face(0,-2.29,.077,3.73,1.25,.008,0x3e3b42);
    for(let i=0;i<11;i++)face(0,-1.73-i*.111,.082,3.65,.031,.003,0x58585a);
    for(const k of [-1,1]){
      // Keep the open passage clear. Metal stiles and pivot plates
      // sit beside, not across, the existing pedestrian walk.
      for(const d of [-1.03,-.2]){
        post(k*1.45,d,.081,3.05,.056,silver);
        post(k*1.33,d,.83,1.41,.022,0x4b5053);
        face(k*1.37,d,.083,.23,.29,.009,silver);
      }
      side(k*1.45,-1.04,.05,3,.12,.12,silver);
      side(k*1.45,-1.04,.05,.16,.115,.09,silver);
    }
    face(0,-.47,3.06,2.99,1.29,.15,0x7d817e);
    for(const d of [-4.79,-7.7])face(0,d,.078,19.8,.34,.007,dark);
    side(1.9,-12,-1.2,.078,.007,.30,dark);
    for(const d of [-1.3,-3.7,-6.1,-8.5,-11.6])for(const s of [-5,-1.5,2.8,6.3]){
      face(s,d,4.635,.39,.28,.027,0x948c79);face(s,d,4.612,.29,.19,.025,0xfffae5);
    }
    post(3.45,-5.24,.07,4.67,.69,0x76afbb);
    post(3.45,-5.24,.07,.26,.706,silver);
    // Inner face of the door bank, seen from the return walk.
    for(const sign of [-1,1]){
      for(let i=0;i<3;i++){
        const s=sign*(2.28+1.53*i);
        face(s,-.09,1.59,1.43,.066,3.04,0x677f85);
        face(s,-.144,1.12,1.43,.06,.086,0x64a7c4);
        face(s+sign*.74,-.16,1.59,.086,.13,3.05,silver);
        face(s+sign*.57,-.202,1.04,.04,.09,.54,0x393b39);
      }
      post(sign*6.34,-.45,.076,4.66,.46,tile);
    }
    face(0,-.084,3.78,12.4,.13,1.44,0x567581);
    face(0,-.156,3.13,12.46,.14,.16,silver);
    // Recessed passage on the right of the incoming pedestrian.
    const x=-6.7;
    side(x,-4.88,0,2.36,4.62,.26,wall);
    side(x,-8.82,-7.52,2.36,4.62,.26,wall);
    side(x,-7.52,-4.88,3.65,2.08,.26,wall);
    side(x+.165,-7.52,-4.88,2.64,.11,.085,silver);
    for(const d of [-4.91,-7.49]){
      face(-8.3,d,1.38,3.15,.12,2.65,0xb5ad9b);
      face(-8.3,d,.19,3.15,.15,.23,dark);
    }
    side(-9.84,-7.51,-4.89,1.36,2.7,.15,0x6c655d);
    face(-8.32,-6.19,2.76,3.25,2.58,.16,wall);
    for(let i=0;i<6;i++)side(-7.24-i*.45,-7.4,-5,.083,.014,.02,0x716754);
    // A dispatch ledge and fluted base, with a clear path to the sign.
    side(-4.49,-4.32,-1.1,.58,.99,.71,0xb59b78);
    side(-4.49,-4.32,-1.1,1.103,.09,.91,tile);
    side(-4.51,-4.38,-.88,2.65,.2,1.21,silver);
    for(let i=0;i<20;i++)side(-4.116,-1.14-i*.16,-1.19-i*.16,.55,.85,.025,0xd2bfa0);
    for(const [s,d] of [[-2.7,-2.02],[-2.7,-3.45]]){
      for(let i=-2;i<=2;i++)side(s+i*.115,d-.51,d+.51,.51,.1,.083,0xc58f5e);
      for(const k of [-1,1])face(s,d+k*.38,.28,.54,.10,.39,0x926949);
    }
    side(-6.38,-8.7,-7.96,1.19,2.18,.47,0xcebcaa);
    for(const d of [-8.47,-8.19])side(-6.12,d-.065,d+.065,1.46,.14,.04,0xbb412e);
    // Shop line across the transverse concourse. The glass corner is
    // offset from the toilet corridor and wraps around the display cases.
    face(0,-12.86,2.36,19.9,.25,4.64,0x928572);
    side(9.83,-13,0,2.36,4.65,.22,wall);
    for(let i=-3;i<=3;i++){
      const s=i*2.78;
      face(s,-10.97,1.79,2.73,.13,3.43,i<0?0x45575a:0x657472);
      face(s,-10.8,3.99,2.8,.44,1.32,i<0?0x242323:0xe2d1b5);
      face(s-1.37,-10.87,1.78,.055,.13,3.4,silver);
      face(s,-10.43,.566,2.13,.66,.95,i<0?0xe5dbcd:0xae9271);
      for(const delta of [-.62,0,.62]){
        face(s+delta,-10.36,1.23,.38,.08,.29,0x141f29);
        face(s+delta,-10.3,1.235,.34,.035,.25,0x7195aa);
      }
    }
    function nameplate(a,b,y,width,height,text,bg='#24252a',disc=false){
      const c=document.createElement('canvas');c.width=512;c.height=160;
      if(disc)c.width=160;
      const ctx=c.getContext('2d');ctx.fillStyle=bg;
      if(disc){ctx.beginPath();ctx.arc(80,80,78,0,2*Math.PI);ctx.fill();}
      else ctx.fillRect(0,0,512,160);
      ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold 85px sans-serif';
      ctx.fillText(text,c.width/2,110,disc?134:465);
      const texture=new THREE.CanvasTexture(c),material=new THREE.MeshBasicMaterial({map:texture,transparent:disc});
      material.addEventListener('dispose',()=>texture.dispose());
      const label=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
      label.rotation.y=Math.atan2(a[1]-b[1],b[0]-a[0]);
      label.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);
      group(label.position.x,label.position.z).add(label);
    }
    nameplate(mall(x+.172,-7.23),mall(x+.172,-5.13),3.14,2.07,.7,'男女廁');
    nameplate(mall(-3,-10.53),mall(-6,-10.53),3.9,2.8,.76,'STUDIO A');
    // Blue Gate 1. Mats on either side are separate from the metal joint.
    // A visible line on the paving is not a measured rise. Keep the
    // outside stop ahead of the mat, and leave the central swing clear.
    face(0,.77,.076,3.02,.84,.005,0x413e40);
    for(let i=0;i<9;i++)face(0,.4+i*.091,.079,3,.016,.002,0x615d5a);
    for(const k of [-1,1]){
      const s=k*2.19;
      nameplate(mall(s+.38,.51),mall(s-.38,.51),1.72,.54,.54,'藍 1','#15486d',true);
      nameplate(mall(s-.38,-.236),mall(s+.38,-.236),1.72,.54,.54,'藍 1','#15486d',true);
      post(1.67*k,.55,.87,1.4,.026,silver);
      for(const y of [.87,1.4])face(1.67*k,.502,y,.052,.108,.045,silver);
    }
    // Dark paving joints, not a pedestrian crossing over the taxi lane.
    for(let i=0;i<7;i++)face(-1,1.05+i*1.07,.071,9,.14,.005,0x766f65);
  }
  if(!nearby.has(key(...coral(0,0))))return;
  // FOCUS 13, ground floor only. The white core has an open, recessed
  // entrance facing the passage, flanked by the dark glass pavilions.
  const {face}=frame(coral),tile=0xdedad5,joint=0x827f7c;
  face(1,-4,7.14,10.8,8,1.12,tile);
  face(1,-.09,4.66,10.8,.18,3.96,tile);
  for(const [s,w] of [[-2.94,2.92],[2.71,2.46],[5.79,1.22]])
    face(s,-.09,1.39,w,.18,2.62,tile);
  for(const s of [-4.32,6.32])face(s,-4,3.35,.16,8,6.5,tile);
  face(1,-7.92,3.35,10.8,.16,6.5,tile);
  // Use the main recess bearing the three pictograms. The purpose of
  // the smaller adjacent door is unknown.
  for(const [s,w] of [[0,2.98],[4.56,1.3]]){
    face(s,-1.32,1.39,w,.18,2.6,0x898781);
    face(s,-.6,2.67,w,1.39,.1,0x82807b);
    face(s,-.65,.089,w,1.4,.048,0x474644);
    if(s){
      for(const sign of [-1,1])face(s+sign*w/2,-.65,1.39,.12,1.34,2.6,0xa4a2a0);
    }
  }
  for(const s of [-4.33,-1.53,1.52,3.9,5.23,6.32])face(s,.01,3.35,.021,.015,6.45,joint);
  for(const y of [2.71,4.62,6.59])face(1,.01,y,10.8,.018,.027,joint);
  // Metal strip between the hexagonal paving and darker interior tiles.
  // Stop both modes on the apron. No inferred sill height or cubicles.
  face(0,.024,.115,2.96,.055,.009,0xb9b8b2);
  // Left and right turn markers inside the recess. The outside
  // wheelchair pictogram does not identify either turn as step-free.
  for(const d of [-.34,-.74,-1.14])face(0,d,.115,2.89,.011,.004,0x646361);
  for(let n=-2;n<=2;n++)face(n*.51,-.618,.115,.009,1.19,.004,0x646361);
  for(const y of [.52,.94,1.36,1.78,2.2])face(0,-1.216,y,2.93,.016,.012,0xafaca6);
  for(let i=-2;i<=2;i++)face(i*.61,-1.216,1.36,.014,.016,2.48,0xafaca6);
  for(const k of [-1,1]){
    face(k*1.48,-.65,1.34,.1,1.31,2.44,k<0?0x604e39:0x423737);
    for(const d of [-1.18,-.11])face(k*1.4,d,1.36,.18,.093,2.49,0xe9e6dc);
    face(k*1.4,-.65,2.49,.18,1.16,.18,0xe9e6dc);
    const plaque=document.createElement('canvas');plaque.width=256;plaque.height=192;
    const ink=plaque.getContext('2d');ink.fillStyle='#181b22';ink.fillRect(0,0,256,192);
    ink.fillStyle='white';ink.textAlign='center';ink.font='bold 98px sans-serif';
    ink.fillText(k>0?'女':'男',128,132);
    const map=new THREE.CanvasTexture(plaque),mat=new THREE.MeshBasicMaterial({map});
    mat.addEventListener('dispose',()=>map.dispose());
    const board=new THREE.Mesh(new THREE.PlaneGeometry(.226,.174),mat);
    const [x,z]=coral(k*.934,-1.179);
    board.position.set(x,1.67,z);board.rotation.y=Math.atan2(-.89443,-.44721);
    group(x,z).add(board);
    face(k*1.108,-1.177,1.675,.05,.027,.131,0x24252a);
    face(k*1.108,-1.177,1.781,.039,.027,.039,0x24252a);
  }
  face(3.28,.065,2.05,.14,.12,.14,0xb95134);
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=196;
  const ctx=canvas.getContext('2d');ctx.fillStyle=ctx.strokeStyle='#20252a';
  function circle(x,y,r,stroke=false){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(stroke)ctx.stroke();else ctx.fill();
  }
  for(const x of [60,165])circle(x,32,18);
  ctx.fillRect(24,58,72,48);ctx.fillRect(32,102,23,77);ctx.fillRect(65,102,23,77);
  ctx.beginPath();ctx.moveTo(146,58);ctx.lineTo(184,58);ctx.lineTo(208,142);ctx.lineTo(122,142);ctx.fill();
  ctx.fillRect(149,141,12,38);ctx.fillRect(169,141,12,38);
  circle(267,30,18);ctx.lineWidth=15;circle(265,132,43,true);
  ctx.beginPath();ctx.moveTo(268,56);ctx.lineTo(277,109);ctx.lineTo(329,109);ctx.lineTo(352,159);
  ctx.lineTo(373,154);ctx.moveTo(269,75);ctx.lineTo(323,75);ctx.stroke();
  const map=new THREE.CanvasTexture(canvas);
  const mat=new THREE.MeshBasicMaterial({map,transparent:true});
  mat.addEventListener('dispose',()=>map.dispose());
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(.93,.475),mat);
  const [x,z]=coral(2.52,.036);sign.rotation.y=Math.atan2(-.89443,-.44721);
  sign.position.set(x,1.68,z);group(x,z).add(sign);
}