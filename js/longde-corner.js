// Northwest corner of Bo'ai 1st Rd / Longde Rd. The two street elevations
// share one curved corner, with a recessed ground floor under the upper wall.
// Roof outline from NLSC PHOTO2; heights / facade proportions are estimates.
const roof=[
  [1336.6,-4961.0],[1371.3,-4966.5],[1375.9,-4935.2],
  [1376.0,-4933.2],[1375.6,-4931.0],[1374.6,-4929.0],[1372.7,-4927.0],
  [1340.2,-4921.5],[1336.6,-4961.0]
];

export function longdeCorner({nearby,key,group,panel,beam,P,slab}){
  if(!nearby.has(key(...roof[1])))return;
  const front=roof.slice(1,-1);
  const segments=[];
  let length=0;
  for(let i=1;i<front.length;i++){
    const a=front[i-1],b=front[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    segments.push({a,dx:dx/l,dz:dz/l,start:length,length:l});length+=l;
  }
  const at=(s,inset=0)=>{
    const e=segments.find(edge=>s<=edge.start+edge.length)||segments.at(-1);
    const d=s-e.start;
    return [e.a[0]+e.dx*d-e.dz*inset,e.a[1]+e.dz*d+e.dx*inset];
  };
  const vertices=[],colors=[],ink=new THREE.Color();
  const face=(a,b,c,tint)=>{
    ink.setHex(tint).convertSRGBToLinear();
    for(const point of [a,b,c]){vertices.push(...point);colors.push(ink.r,ink.g,ink.b);}
  };
  function quad(a,b,c,d,tint){face(a,b,c,tint);face(a,c,d,tint);}
  const xyz=(s,inset,y)=>{const [x,z]=at(s,inset);return [x,y,z];};
  function strip(a,b,base,top,inset,color){
    quad(xyz(a,inset,base),xyz(b,inset,base),xyz(b,inset,top),xyz(a,inset,top),color);
  }

  slab(roof,8.2,0x696c68);
  for(const [back,front,inside] of [[roof[0],roof[1],at(0,3.9)],[roof[0],roof.at(-2),at(length,3.9)]]){
    panel(back,front,5.56,5.28,.15,0xaaa99c);
    panel(back,inside,1.50,2.84,.15,0xa39f91);
  }
  // A close-spaced pair of dark uprights and horizontal slats turn both
  // street faces. Keep the tiled public walk clear outside the recessed piers.
  const bays=Math.round(length/5.0);
  const bars=[0,...segments.map(e=>e.start+e.length),...Array.from({length:bays},(_,i)=>length*i/bays)].sort((a,b)=>a-b);
  for(let i=1;i<bars.length;i++){
    const a=bars[i-1],b=bars[i];if(b-a<.005)continue;
    const inner=3.9,ap=a+.005,bp=b-.005;
    strip(a,b,.08,2.95,inner,0x335b60);
    strip(a,b,2.92,7.02,0,0xc8c5b9);
    quad(xyz(a,0,2.92),xyz(b,0,2.92),xyz(bp,inner,2.92),xyz(ap,inner,2.92),0x92938a);
    quad(xyz(a,.05,.078),xyz(b,.05,.078),xyz(bp,inner,.078),xyz(ap,inner,.078),0xaeaca2);
    for(const y of [3.1,5.72,6.95,7.15,7.36,7.56,7.76,7.96,8.18])panel(at(a,-.045),at(b,-.045),y,.085,.095,0x343e40);
  }
  for(let j=0;j<bays;j++){
    const a=length*j/bays,b=length*(j+1)/bays,m=(a+b)/2;
    // Curved casing above each narrow upstairs window.
    const sill=4.08,spring=5.11,half=.55;
    strip(m-half,m+half,sill,spring,-.042,0x596168);
    const center=xyz(m,-.042,spring);
    for(let k=0;k<12;k++){
      const arc=t=>[m-half*Math.cos(Math.PI*t),spring+half*Math.sin(Math.PI*t)];
      const [u,y]=arc(k/12),[v,z]=arc((k+1)/12);
      face(xyz(u,-.042,y),xyz(v,-.042,z),center,0x596168);
      beam(P(at(u,-.065),y),P(at(v,-.065),z),.046,0xb5a38c);
    }
    for(const k of [m-half,m,m+half])beam(P(at(k,-.065),sill),P(at(k,-.065),spring),.034,0xa49788);
    for(const k of [a+.07,a+.23])beam(P(at(k,-.075),2.98),P(at(k,-.075),8.25),.039,0x364044);
    const post=at(a+.35,3.0);
    beam(P(post,.10),P(post,2.91),.19,0x344042);
    beam(P(post,2.58),P(post,2.9),.28,0xaea99b);
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
  const mesh=new THREE.Mesh(geom,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  mesh.name='龍德路口・御宿博愛館';mesh.receiveShadow=true;group(...roof[1]).add(mesh);
}
