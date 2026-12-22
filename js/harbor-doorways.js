// Two existing GPX-side courts. Dimensions below are visual estimates.
// Local coordinates: right along the facade, depth OUT into the public court.
function facade(x,z,tx,tz){
  return (s,d)=>[x+tx*s+tz*d,z+tz*s-tx*d];
}
const mall=facade(1752,1565.41,.9643,-.2649);
const coral=facade(201.9,-976.74,.44721,-.89443);
export const harborDoors=[
  {id:'dreammall',label:'夢時代時代大道側大門',level:.067,
   line:[[1748.39,1558.31],mall(-.6,5.7),mall(0,3.48),mall(0,1.22)],
   note:'沿落客灣後方鋪面到時代大道側大門。入館後依指標前往 1 樓停車通道旁的廁所。'},
  {id:'coral',label:'珊瑚礁群一樓公廁',level:.112,
   line:[[192,-973],[195.52,-975],coral(0,4),coral(0,1.35)],
   note:'走一樓棚下六角磚廣場，在白色牆面公廁入口前停下。請留意開放時段。'}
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
    face(0,.10,3,16,.20,5.96,0x2b3b44);
    for(let i=-4;i<=4;i++){
      const u=i*1.56;
      face(u,.25,1.76,1.46,.12,3.36,i%2?0x354d56:0x455b62);
      face(u,.29,1.84,1.52,.10,.09,silver);
      face(u-.75,.31,1.81,.08,.12,3.44,silver);
      face(u,.31,4.85,1.5,.12,1.83,0x688089);
    }
    for(const u of [-4.68,0,4.68]){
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
  for(const [s,w] of [[0,2.98],[4.56,1.3]]){
    face(s,-1.32,1.39,w,.18,2.6,0x777470);
    for(const sign of [-1,1])face(s+sign*w/2,-.65,1.39,.12,1.34,2.6,0xa4a2a0);
    face(s,-.6,2.67,w,1.39,.1,0x82807b);
    face(s,-.65,.094,w,1.4,.048,0x474644);
  }
  for(const s of [-4.33,-1.53,1.52,3.9,5.23,6.32])face(s,.01,3.35,.021,.015,6.45,joint);
  for(const y of [2.71,4.62,6.59])face(1,.01,y,10.8,.018,.027,joint);
  for(const s of [-1.19,1.19])face(s,-1.203,1.26,.50,.059,2.28,0x3b3939);
  for(const y of [.49,.85,1.21,1.57,1.93,2.29])face(0,-1.207,y,1.84,.054,.012,0x93918c);
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#282f33';ctx.font='bold 69px sans-serif';
  ctx.textAlign='center';ctx.fillText('男女廁',128,93);
  const map=new THREE.CanvasTexture(canvas);
  const mat=new THREE.MeshBasicMaterial({map,transparent:true});
  mat.addEventListener('dispose',()=>map.dispose());
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.24,.62),mat);
  const [x,z]=coral(2.52,.036);sign.rotation.y=Math.atan2(-.89443,-.44721);
  sign.position.set(x,1.76,z);group(x,z).add(sign);
}