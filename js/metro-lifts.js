// Doors and car travel in the same world frame as the walking graph.
export function liftModels(THREE,room,cars){
  const group=new THREE.Group(),parts=[],geometry=new THREE.BoxGeometry(),mats=new Map();
  const steel=0xc8cfd0,jamb=0x475661,white=0xf5f5ee,bronze=0x968780;
  function box(parent,x,y,z,w,h,d,c){
    if(!mats.has(c))mats.set(c,new THREE.MeshLambertMaterial({color:c}));
    const m=new THREE.Mesh(geometry,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  }
  const textures=[];
  function sign(g,y,text){
    const c=document.createElement('canvas');c.width=640;c.height=100;
    const ctx=c.getContext('2d');ctx.fillStyle='#103854';ctx.fillRect(0,0,640,100);
    ctx.fillStyle='white';ctx.font='bold 59px sans-serif';ctx.textAlign='center';ctx.fillText(text,320,73,620);
    const map=new THREE.CanvasTexture(c);map.encoding=THREE.sRGBEncoding;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2.85,.45),new THREE.MeshBasicMaterial({map}));
    mesh.position.set(0,y+2.62,1.44);g.add(mesh);textures.push(mesh);
  }
  for(const c of Object.values(cars)){
    if(c.parkTower)continue; // the glass R9 shaft includes its own car and doors
    const shaft=new THREE.Group(),car=new THREE.Group(),doors=[];
    shaft.position.set(c.x,0,c.z);shaft.rotation.y=Math.atan2(c.dx,c.dz);
    group.add(shaft);shaft.add(car);
    box(car,0,-.055,0,2.58,.11,2.63,0x6e777e);
    box(car,0,2.5,0,2.6,.1,2.66,white);
    if(!c.through){
      box(car,0,1.24,-1.25,2.58,2.5,.11,steel);
      box(car,0,.83,-1.1,2.3,.06,.06,bronze);
    }
    for(let i=-2;i<=2;i++)box(car,i*.43,2.426,0,.14,.02,2.1,0xfff6df);
    for(const s of [-1,1]){
      box(car,1.27*s,1.25,0,.09,2.5,2.58,steel);
      box(car,1.1*s,.83,0,.06,.065,2.18,bronze);
      box(car,1.204*s,1.27,.64,.04,1.17,.49,jamb);
      for(let i=0;i<4;i++)box(car,1.17*s,1.53-i*.16,.64,.04,.09,.21,i===2?0xfbba37:white);
      box(shaft,1.52*s,(c.upper+c.lower+3.15)/2,0,.14,c.upper-c.lower+3.2,2.68,jamb);
    }
    // Cabin leaves travel with the car. Landing leaves only slide on
    // their own floor. A through-car never opens both ends together.
    for(const face of (c.through?[1,-1]:[1]))for(const s of [-1,1]){
      const leaf=new THREE.Group();
      car.add(leaf);leaf.position.set(s*.41,1.19,face*1.127);
      box(leaf,0,0,0,.82,2.38,.048,steel);
      box(leaf,-s*.388,0,-face*.026,.031,2.38,.007,jamb);
      box(leaf,0,.23,-face*.028,.31,1.16,.01,0x657782);
      box(leaf,0,.23,-face*.035,.256,1.106,.01,0x304357);
      box(leaf,0,-.76,-face*.028,.815,.058,.009,bronze);
      doors.push({leaf,s,face});
    }
    if(c.through){
      // R7 exit 3: north landing outdoors, south at B1. A closed shaft
      // remains behind the car at both stops and on both sides in transit.
      box(shaft,0,(c.upper+c.lower+5.55)/2,-1.4,3.12,c.upper-c.lower+.85,.12,jamb);
      box(shaft,0,c.lower+1.25,1.28,3.1,2.53,.10,jamb);
    }else box(shaft,0,(c.upper+c.lower+3.15)/2,-1.4,3.12,c.upper-c.lower+3.2,.12,jamb);
    box(shaft,0,c.upper+3.16,0,3.28,.18,2.95,steel);
    box(shaft,0,(c.upper+c.lower+2.5)/2,1.28,3.1,c.upper-c.lower-2.5,.1,jamb);
    for(const height of [c.upper,c.lower]){
      const side=new THREE.Group();
      if(c.through&&height===c.lower)side.rotation.y=Math.PI;
      shaft.add(side);
      box(side,0,height+2.74,1.25,3.1,.78,.2,steel);
      box(side,0,height-.035,1.95,3.2,.061,1.37,bronze);
      sign(side,height,c.title+'  '+(c.key==='P'?'B1 ↕ B2':'1F ↕ B1'));
      for(const s of [-1,1]){
        box(side,1.16*s,height+1.19,1.3,.73,2.38,.16,steel);
        box(side,.82*s,height+1.19,1.37,.07,2.38,.12,jamb);
        const leaf=new THREE.Group();side.add(leaf);
        leaf.position.set(s*.41,height+1.19,1.205);
        box(leaf,0,0,0,.82,2.38,.08,0x98aaa8);
        box(leaf,-s*.397,0,.044,.021,2.36,.009,jamb);
        box(leaf,-s*.06,.23,.048,.29,1.19,.025,steel);
        box(leaf,-s*.06,.23,.064,.237,1.13,.014,0x243c53);
        box(leaf,-s*.116,.23,.075,.035,1.11,.009,0x577284);
        box(leaf,0,-.68,.049,.817,.052,.013,bronze);
        doors.push({leaf,height,s});
      }
      box(side,1.17,height+1.19,1.409,.22,.62,.04,jamb);
      box(side,1.17,height+1.15,1.439,.12,.13,.04,0xffc349);
      for(let j=-3;j<=3;j++)box(side,j*.14,height+.009,2.48,.08,.012,.28,0xffcb57);
    }
    parts.push({car,c,doors});
  }
  room.add(group);
  return {update(world,activeCars=cars){
    if(group.parent!==world)world.add(group);
    for(const {car,c:initial,doors} of parts){
      const c=activeCars[initial.key]??initial;
      car.position.y=c.y;
      for(const {leaf,height,s,face} of doors){
        const aligned=face?(!c.through||face===(c.y===c.upper?1:-1)):c.y===height;
        leaf.position.x=s*(.41+(aligned?c.open:0)*.82);
      }
    }
  },dispose(drop=item=>item.dispose()){
    group.parent?.remove(group);drop(geometry);for(const m of mats.values())drop(m);
    for(const m of textures){drop(m.geometry);drop(m.material.map);drop(m.material);}
  }};
}
