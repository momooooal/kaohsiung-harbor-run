// November 2025 pedestrian views follow Poyu Road beside the C13 grass track.
// Positions use the OSM ways, not the panorama vehicle's recorded coordinates.
const street1=[-1014.6,-1134.8],street2=[-1108.5,-1177.8];
// OSM 1056803930 and 1056803931 describe the shelter outlines at C13.
export const penglaiShelters=[
  [[-1052.3,-1163.2],[-1054.3,-1159.2],[-1039.3,-1151.8],[-1037.3,-1155.8]],
  [[-1049.3,-1169.4],[-1051.3,-1165.5],[-1036.3,-1158.1],[-1034.3,-1162]]
];
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function along(a,b,at,side=0){
  const len=length(a,b),p=lerp(a,b,at/len);
  return [p[0]-side*(b[1]-a[1])/len,p[1]+side*(b[0]-a[0])/len];
}
// Both source ways start at the northwest end. Split at the projections of
// the first/last walking-camera positions, preserving unobserved ends.
function fraction(p,a,b){
  return Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/length(a,b)**2));
}
const firstCamera=[-925.2,-1096.8],lastCamera=[-1097.8,-1180.2];
export function penglaiSurface(line,strip,w,original){
  const a=line[0],b=line.at(-1);
  if(same(a,[-1064.8,-1158])&&same(b,[-1054.7,-1179.3])){
    // C13 west crossing. Flush, with a warning band on each approach.
    strip(line,3.06,'slabs',.091);
    for(const d of [3.05,18.65]){
      strip([along(a,b,d-.22),along(a,b,d+.22)],2.95,'yellow',.096);
      for(let i=-5;i<=5;i++)strip([along(a,b,d-.22,i*.26),along(a,b,d+.22,i*.26)],.044,'path',.098);
    }
    return true;
  }
  let surveyed;
  if(same(a,street1)&&same(b,[-860,-1059.4])){
    const cut=lerp(a,b,fraction(firstCamera,a,b));
    strip([cut,b],w,original,.069);
    surveyed=[a,cut];
  }else if(same(a,street2)&&same(b,street1)){
    const cut=lerp(line[2],line[3],fraction(lastCamera,line[2],line[3]));
    strip([...line.slice(0,3),cut],w,original,.069);
    surveyed=[cut,...line.slice(3)];
  }else return false;
  strip(surveyed,3.55,'road',.069);
  let chain=0;
  for(let i=1;i<surveyed.length;i++){
    const u=surveyed[i-1],v=surveyed[i],len=length(u,v);
    // Source vertex order is opposite the run. Narrow grass/tree strip at the
    // car park and broader lawn at the tracks, ending at the station gates.
    if(len>5){
      const verge=(side,width)=>strip([along(u,v,1.4,side),along(u,v,len-1.4,side)],width,'grass',.043);
      verge(2.63,1.68);
      if(same(a,street1)||i===1)verge(-4.2,4.78);
    }
    for(let d=-(chain%4.8);d<len;d+=4.8){
      const start=Math.max(0,d),end=Math.min(len,d+1.8);
      if(end>start)strip([along(u,v,start),along(u,v,end)],.09,'yellow',.079);
    }
    chain+=len;
  }
  return true;
}

// South of the level junction the camera is in the street. Double yellow
// paint replaces the generic dashed divider only through the June 2026 views.
const streetCut=[-1144.65,-1111.22],junctionCut=[-1113.68,-1175.27];
export function penglaiCarriageway(line,strip,width,lanes){
  if(!same(line[0],[-1173.8,-1059.1])||!same(line.at(-1),[-1099.6,-1202.7]))return false;
  const start=lerp(line[1],line[2],fraction(streetCut,line[1],line[2]));
  const end=lerp(line[2],line[3],fraction(junctionCut,line[2],line[3]));
  strip([line[0],line[1],start],width,'road',.05,lanes);
  strip([start,line[2],end],width,'road',.05);
  strip([end,...line.slice(3)],width,'road',.05,lanes);
  for(const side of [-.125,.125]){
    const a=along(start,line[2],0,side),b=along(line[2],end,0,side);
    strip([a,b,along(line[2],end,length(line[2],end),side)],.10,'yellow',.065);
  }
  return true;
}

// Shrub line on the LRT side and shade trees on the car park side. Keep the
// junction at each end and the lateral path to the tracks open. Spacing is approximate.
export function penglaiMargins({nearby,key,tree,panel,group,beam,P,slab}){
  if(!nearby.has(key(...street1)))return;
  // Side rails terminate before the crossing. The north entrance on
  // 2025-11 imagery has white uprights and two short striped posts.
  const north=[-1054.7,-1179.3],south=[-1064.8,-1158];
  const at=(d,s)=>along(north,south,d,s);
  for(const [d,side] of [[2.62,-1],[2.62,1],[20.81,-1],[20.81,1]]){
    const end=side===-1?12.8:6.25;
    for(const y of [.21,1.12])beam(P(at(d,side*1.92),y),P(at(d,side*end),y),.038,0xe0e2da);
    for(let k=1.93;k<=end;k+=.22){
      const s=side*k;
      beam(P(at(d,s),.15),P(at(d,s),1.12),.014,0xe7e7e2);
    }
    const post=at(d+.55*(d<5?1:-1),side*1.44);
    beam(P(post,.12),P(post,1.03),.059,0xe0ae46);
    for(const h of [.39,.60,.81])beam(P(post,h),P(post,h+.10),.061,0x343633);
  }
  // Low clipped planting parallel to the grass tracks west of the crossing.
  for(const [a,b] of [[5,13],[13.1,26.4]]){
    panel(at(3.8,a),at(3.8,b),.34,.52,1.22,0x688141);
    panel(at(3.8,a),at(3.8,b),.63,.14,1.18,0x91a359);
  }
  const southeast=lerp(street1,[-860,-1059.4],fraction(firstCamera,street1,[-860,-1059.4]));
  for(const [a,b,hedge] of [[southeast,street1,true],[street1,[-1064.8,-1158],false],[[-1064.8,-1158],[-1098,-1172.8],true]]){
    const len=length(a,b);
    for(let d=4;d<len-3;d+=11.3){const p=along(a,b,d,-2.95);tree(...p,.77,.82);}
    if(hedge){
      for(let d=3;d<len-3;d+=3){
        const end=Math.min(d+3,len-3);
        panel(along(a,b,d,2.72),along(a,b,end,2.72),.35,.55,.77,0x728744);
        panel(along(a,b,d,2.72),along(a,b,end,2.72),.63,.06,.80,0x96a659);
      }
    }
  }
  for(const [i,ring] of penglaiShelters.entries()){
    const [a,b,c,d]=ring;
    slab([...ring,a],3.55,0xd6d5c9);
    for(const [u,v] of [[a,d],[b,c]])panel(u,v,3.50,.18,.12,0xb1bab3);
    // The glazing at the rear of the near shelter is visible from the footway.
    // The track-facing side and both ends stay open.
    const rear=i===0?[b,c]:[a,d],span=length(...rear);
    for(let j=0;j<=7;j++){
      const u=lerp(...rear,j/7);
      beam(P(u,.33),P(u,3.48),.048,0xa8b5ad);
      if(j===7||i!==0)continue;
      const v=lerp(...rear,(j+1)/7);
      panel(u,v,2.76,.061,.075,0x8c9990);
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(span/7-.08,2.43),new THREE.MeshLambertMaterial({
        color:0x9cafaa,transparent:true,opacity:.31,depthWrite:false,side:THREE.DoubleSide
      }));
      gl.position.set((u[0]+v[0])/2,1.68,(u[1]+v[1])/2);
      gl.rotation.y=-Math.atan2(v[1]-u[1],v[0]-u[0]);group(...u).add(gl);
    }
  }
  const u=along(street1,[-1064.8,-1158],0,-4.5),v=along(street1,[-1064.8,-1158],51,-4.5);
  for(let j=0;j<=17;j++){
    const post=lerp(u,v,j/17);
    beam(P(post,.09),P(post,2.14),.035,0x8c8270);
  }
  for(const h of [.16,1.06,2.08])beam(P(u,h),P(v,h),.024,0x918876);
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(length(u,v),1.9),new THREE.ShaderMaterial({
    uniforms:{span:{value:length(u,v)}},side:THREE.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float span;varying vec2 tex;void main(){
      vec2 p=tex*vec2(span,1.9)*12.;vec2 wire=vec2(p.x+p.y,p.x-p.y);
      vec2 edge=abs(fract(wire)-.5);vec2 smoothWidth=max(fwidth(wire),vec2(.015));
      vec2 line=1.-smoothstep(vec2(.025),vec2(.025)+smoothWidth,edge);
      float nearGrid=1.-smoothstep(.2,1.,max(smoothWidth.x,smoothWidth.y));
      gl_FragColor=vec4(.29,.30,.27,mix(.05,.60*max(line.x,line.y),nearGrid));}`
  }));
  mesh.position.set((u[0]+v[0])/2,1.09,(u[1]+v[1])/2);mesh.rotation.y=-Math.atan2(v[1]-u[1],v[0]-u[0]);
  group(...u).add(mesh);
}

// Use only the mapped C13 tracks inside the segment seen from the footway.
// Two mapped transverse paths and the Poyu road crossing remain bare.
const trackIds=new Set(['w1559431728','w1559431729','w1559431730','w1559431731','w224343174','w435657350']);
export function penglaiGrassTrack(id,a,b,panel){
  if(!trackIds.has(id))return;
  const len=length(a,b),pieces=Math.ceil(len/2.6);
  for(let j=0;j<pieces;j++){
    const p=lerp(a,b,j/pieces),q=lerp(a,b,(j+1)/pieces),center=lerp(p,q,.5);
    const [x,z]=center;
    if(x< -1081||x> -917||z< -1192||z> -1105)continue;
    if(Math.hypot(x+1055.5,z+1177.5)<3||Math.hypot(x+1007,z+1152)<3)continue;
    panel(p,q,.075,.02,3.13,0x8fa452);
  }
}
