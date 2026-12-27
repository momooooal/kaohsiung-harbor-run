// Outside, keep the surveyed station roofs, glass walls, railings and signs.
// Partition only the opaque stair / elevator stand-ins. These stay intact
// when the independent public concourse isn't loaded, including legacy tours.
export function setMetroReplacement(scene,code,active){
  scene.traverse(o=>{
    if(o.userData.metroPlaceholder===code)o.visible=!active;
    if(o.userData.metroThreshold===code)o.visible=active;
  });
}

export function metroExterior(plan,THREE){
  const group=new THREE.Group();
  group.name=plan.code+' station forecourt';
  const entry=new THREE.Group();
  entry.userData.metroThreshold=plan.code;
  entry.visible=false;group.add(entry);
  const cube=new THREE.BoxGeometry(),stone=new THREE.MeshLambertMaterial();
  const pieces=new Map(),labels=new Set(),dummy=new THREE.Object3D();
  const steel=0x98a5a9,coal=0x39454a,cream=0xe6e6dc;
  function basis(p,angle){
    const c=Math.cos(angle),s=Math.sin(angle);
    const at=(r,h,d)=>[p.x+c*r+s*d,p.y+h,p.z-s*r+c*d];
    function box(parent,r,h,d,w,H,D,ink,pitch=0){
      if(!pieces.has(parent))pieces.set(parent,[]);
      dummy.position.set(...at(r,h,d));dummy.rotation.set(pitch,angle,0,'YXZ');
      dummy.scale.set(w,H,D);dummy.updateMatrix();
      pieces.get(parent).push([dummy.matrix.clone(),ink]);
    }
    function label(parent,r,h,d,w,H,paint){
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=160;
      paint(canvas.getContext('2d'));
      const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;map.anisotropy=4;
      const plate=new THREE.Mesh(new THREE.PlaneGeometry(w,H),new THREE.MeshBasicMaterial({map}));
      plate.position.set(...at(r,h,d));plate.rotation.y=angle;
      parent.add(plate);labels.add(plate);
    }
    return {box,label};
  }
  for(const e of plan.edges){
    if(e.kind!=='street'||!e.a.id.startsWith('out'))continue;
    const id=e.a.id.slice(3),portal=plan.info[id],theta=Math.PI-portal.bearing*Math.PI/180;
    const {box}=basis(e.a,theta);
    const w=plan.code==='R13'?[0,5.8,5.1,4,3.35][id]:3.3;
    // Surface aprons with stone joints and a narrow warning strip at the
    // exact threshold. Do not lay new surfaces over the park's sunken court.
    if(plan.code==='R9'&&id==='1')continue;
    box(entry,0,-.076,1.91,w,.139,3.82,0xadaaa0);
    for(let i=0;i<6;i++)box(entry,0,-.005,.6*i+.31,w-.04,.006,.584,i%2?0xc1bcb2:0xbab6ac);
    for(const s of [-1,1]){
      box(entry,s*(w/2-.075),-.001,1.9,.093,.012,3.8,0x716e65);
      box(entry,s*(w/2-.23),.002,1.9,.028,.012,3.8,cream);
    }
    box(entry,0,.009,.18,w-.27,.017,.29,0xd0ae64);
    for(let i=-Math.floor(w*4)+2;i<=Math.floor(w*4)-2;i++)
      for(const z of [.12,.24])box(entry,i*.125,.022,z,.055,.017,.058,0xfbdb86);
    // Open landings retain the street-side geometry while the stair model
    // takes over inside. The stair hall is a separate render pass.
    if(plan.code==='R13'){
      const r=w/2-.15;
      for(const s of [-1,1]){
        box(entry,s*r,.56,-1.72,.071,.79,3.48,steel,.05);
        box(entry,s*r,.99,-1.72,.095,.09,3.48,coal,.05);
        box(entry,s*r,1.05,-.1,.11,.108,.33,steel);
      }
      box(entry,0,1.41,-3.68,w,3.12,.06,0x263541);
      for(let i=0;i<3;i++)box(entry,0,2.49,-.49-.81*i,w*.48,.056,.107,0xfff5db);
      if(id==='4')box(entry,0,3.86,-5.15,4.5,.14,9.66,cream);
    }
  }
  for(const [key,l] of Object.entries(plan.lifts)){
    if(key==='P')continue;
    const {box}=basis({x:l.x,y:l.upper,z:l.z},Math.atan2(l.dx,l.dz));
    // Apron stops at the sill. Keep door travel and the chair path open.
    box(entry,0,-.068,2.67,3.34,.127,2.7,0xb4b1a7);
    for(const s of [-1,1]){
      box(entry,s*1.49,-.003,2.67,.101,.011,2.7,steel);
      box(entry,s*1.28,.003,2.67,.054,.011,2.7,cream);
    }
    for(let i=0;i<9;i++)box(entry,0,.002,1.51+i*.051,1.61,.014,.027,0x707773);
  }
  for(const [parent,parts] of pieces){
    const mesh=new THREE.InstancedMesh(cube,stone,parts.length);
    mesh.frustumCulled=false;
    const color=new THREE.Color();
    parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c).convertSRGBToLinear());});
    parent.add(mesh);
  }
  return {group,dispose(){
    group.parent?.remove(group);group.traverse(o=>{if(o.isInstancedMesh)o.dispose?.();});
    for(const o of labels){o.material.map.dispose();o.material.dispose();o.geometry.dispose();}
    cube.dispose();stone.dispose();
  }};
}
