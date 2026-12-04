// Existing cycleway centre lines, in local east/south metres. At C3 the
// road, ground-level platform and elevated cycle bridge are separate layers.
// July 2026 street-side views and PHOTO2 set the silhouette; heights are approximate.
export function cianjhenCycleBridge(scene,lines){
  const spans=lines.filter(line=>line[0].join()!==line.at(-1).join());
  const hub=lines.find(line=>line[0].join()===line.at(-1).join());
  const root=new THREE.Group();
  root.name='前鎮之星自行車橋';
  const positions=[],colors=[],members=[],up=new THREE.Vector3(0,1,0);
  const deck=5.75,steel=0xd5d9d5,rail=0xc0c7c2,soffit=0xb7bbb3;
  function face(a,b,c,color){
    const tint=new THREE.Color(color).convertSRGBToLinear();
    for(const v of [a,b,c]){positions.push(v.x,v.y,v.z);colors.push(tint.r,tint.g,tint.b);}
  }
  function quad(a,b,c,d,color){face(a,b,c,color);face(c,b,d,color);}
  function tube(a,b,r,color){
    const delta=b.clone().sub(a),length=delta.length();
    if(length<.001)return;
    const rotation=new THREE.Quaternion().setFromUnitVectors(up,delta.multiplyScalar(1/length));
    const matrix=new THREE.Matrix4().compose(a.clone().lerp(b,.5),rotation,new THREE.Vector3(r,length,r));
    members.push({matrix,color});
  }
  const vertex=(p,y)=>new THREE.Vector3(p[0],y,p[1]);
  for(const line of spans){
    const curve=new THREE.CatmullRomCurve3(line.map(p=>vertex(p,0)));
    const length=curve.getLength(),north=line.at(-1)[1]<line[0][1];
    function at(m,side,y){
      const t=THREE.MathUtils.clamp(m/length,0,1),p=curve.getPointAt(t),dir=curve.getTangentAt(t);
      const rise=Math.min(1,(1-t)*length/64);
      p.x+=side*dir.z;p.z-=side*dir.x;
      p.y=.13+(deck-.13)*rise*rise*(3-2*rise)+y;
      return p;
    }
    for(let m=0;m<length;m+=2){
      const end=Math.min(length,m+2);
      quad(at(m,-2.35,0),at(m,2.35,0),at(end,-2.35,0),at(end,2.35,0),0x908e86);
      quad(at(m,-1.75,-.59),at(m,1.75,-.59),at(end,-1.75,-.59),at(end,1.75,-.59),soffit);
      for(const side of [-1,1]){
        quad(at(m,side*2.35,0),at(m,side*1.75,-.59),at(end,side*2.35,0),at(end,side*1.75,-.59),soffit);
        for(const h of [.28,.67,1.12])tube(at(m,side*2.19,h),at(end,side*2.19,h),h>1?.046:.024,rail);
      }
    }
    for(let m=.65;m<length;m+=2.85){
      for(const s of [-1,1])tube(at(m,s*2.04,0),at(m+.22,s*2.22,1.17),.056,steel);
    }
    // Supports on the landscaped landing / island, clear of the LRT crossing.
    const pierDistance=north?53:25;
    const foot=at(pierDistance,0,0);foot.y=.12;
    for(const sign of [-1,1])tube(foot,at(pierDistance+sign*4.2,0,-.5),.34,soffit);
    // Across the northern carriageway the ribs bow outside the parapets.
    // Overlapping shade panels occupy the upper arc, leaving the sides open.
    const covered=north?47:29;
    function rib(m,t){
      const twist=.50*Math.sin(m/covered*Math.PI);
      return at(m,-2.20*Math.cos(t)-.60*Math.sin(2*t),.76+2.95*Math.sin(t)+twist*Math.cos(t));
    }
    for(let m=2;m<=covered;m+=2.85){
      let a=rib(m,0);
      for(let j=1;j<=12;j++){const b=rib(m,Math.PI*j/12);tube(a,b,.082,steel);a=b;}
    }
    for(let m=1.8;m<covered;m+=1.4){
      const end=Math.min(covered,m+1.29);
      const angle=north?1.05-.52*Math.sin(m/covered*Math.PI):.91;
      for(let j=0;j<5;j++){
        const a=angle+.22*j,b=a+.22;
        quad(rib(m,a),rib(m,b),rib(end,a),rib(end,b),0xbfc1b7);
      }
    }
  }
  // The three arms share a paved junction with a circular upper lookout.
  const center=[2602,1635],rim=hub.slice(0,-1);
  for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];
    face(vertex(center,deck),vertex(a,deck),vertex(b,deck),0x99968d);
    face(vertex(center,deck-.63),vertex(b,deck-.63),vertex(a,deck-.63),soffit);
  }
  function round(angle,r,y){
    return new THREE.Vector3(center[0]+Math.cos(angle)*r,y,center[1]+Math.sin(angle)*r);
  }
  for(let i=0;i<40;i++){
    const a=i*Math.PI/20,b=(i+1)*Math.PI/20;
    face(round(0,0,10.15),round(a,6.05,10.15),round(b,6.05,10.15),0xadae9f);
    quad(round(a,6.05,10.15),round(a,5.35,9.72),round(b,6.05,10.15),round(b,5.35,9.72),steel);
    for(const h of [10.56,11.23])tube(round(a,5.96,h),round(b,5.96,h),.046,rail);
    if(i%2===0)tube(round(a,5.81,10.13),round(a,5.96,11.26),.045,steel);
    if(i%5===0){
      tube(round(a,1.35,.13),round(a,1.7,4.45),.30,soffit);
      tube(round(a,1.7,4.45),round(a,4.9,9.76),.21,steel);
    }
    // A small parasol above the lookout has open sides and radial stays.
    face(round(0,0,14.26),round(a,4.0,13.95),round(b,4.0,13.95),0xd7d5c6);
    quad(round(a,4.0,13.95),round(a,4.9,13.47),round(b,4.0,13.95),round(b,4.9,13.47),0xd7d5c6);
    if(i%4===0)tube(round(a,.34,11.82),round(a,4.58,13.50),.072,steel);
  }
  tube(round(0,0,10.14),round(0,0,14.15),.24,steel);
  // July 2026 views GjLt5_CRta_PYk6td43HgA and WXH9bHXksbR7VYkg2xkznA:
  // the glass tower is on the MRT forecourt, east of the cycle ramp.
  // The observer is on Kaisyuan Rd. The ground crossing stays east of both.
  function tower(angle,r,y){
    return new THREE.Vector3(2598+Math.cos(angle)*r,y,1569+Math.sin(angle)*r);
  }
  const slices=24;
  for(let i=0;i<slices;i++){
    const a=i*2*Math.PI/slices,b=(i+1)*2*Math.PI/slices;
    quad(tower(a,1.64,.14),tower(a,1.64,10.45),tower(b,1.64,.14),tower(b,1.64,10.45),i%4===0?0x516167:0x384953);
    face(tower(0,0,10.45),tower(a,1.64,10.45),tower(b,1.64,10.45),0x697779);
    if(i%3===0){
      tube(tower(a,1.74,.16),tower(a,1.74,9.35),.13,steel);
      tube(tower(a,1.74,9.35),tower(a,2.13,10.3),.13,steel);
      tube(tower(a,2.13,10.3),tower(a,2.91,10.92),.115,steel);
      tube(tower(a,2.91,10.92),tower(a,3.34,10.98),.10,steel);
    }
  }
  // Balcony between the tower and the north arm; the outer edge curves
  // around the glass. Kept above plaza level, separate from the running line.
  const entryAngle=2.46,bridgeJoint=vertex([2591.5,1573.6],5.69);
  const inner=tower(entryAngle,1.82,5.69),outer=tower(entryAngle,3.30,5.69);
  const gap=bridgeJoint.clone().sub(inner);
  quad(inner,outer,bridgeJoint,outer.clone().add(gap),0x9d9c92);
  for(let i=0;i<28;i++){
    const a=entryAngle+i*.15,b=a+.15;
    quad(tower(a,1.77,5.69),tower(a,3.3,5.69),tower(b,1.77,5.69),tower(b,3.3,5.69),0xa4a397);
    quad(tower(a,3.3,5.69),tower(a,3.16,5.38),tower(b,3.3,5.69),tower(b,3.16,5.38),soffit);
    for(const y of [6.07,6.43,6.81])tube(tower(a,3.24,y),tower(b,3.24,y),.032,rail);
    if(i%3===0)tube(tower(a,3.17,5.7),tower(a,3.24,6.81),.044,rail);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const surface=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  root.add(surface);
  const metal=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,6),new THREE.MeshLambertMaterial(),members.length);
  members.forEach(({matrix,color},i)=>{metal.setMatrixAt(i,matrix);metal.setColorAt(i,new THREE.Color(color).convertSRGBToLinear());});
  metal.frustumCulled=false;root.add(metal);scene.add(root);
  const bounds=new THREE.Box2();for(const line of lines)for(const [x,z] of line)bounds.expandByPoint(new THREE.Vector2(x,z));
  const eye=new THREE.Vector2();
  return (x,z)=>{root.visible=bounds.distanceToPoint(eye.set(x,z))<(root.visible?460:420);};
}
