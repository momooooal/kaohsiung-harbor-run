import {b1,r9Azimuth,r9World} from '../data/r9-concourse.js?v=r9-5';

// Model coordinates: x across, s towards the park, h above B1. The same
// boxes used to draw solid partitions constrain the visitor and camera.
export function stationModel(scene,worldSpace=false,solids=[],paintQueue=null){
  const group=new THREE.Group(),origin=r9World(0,0);
  group.position.set(origin.x,b1,origin.z);
  group.rotation.y=r9Azimuth;
  if(worldSpace){group.position.set(0,0,0);group.rotation.y=0;}
  group.name='R9 中央公園站';
  scene.add(group);
  const cube=new THREE.BoxGeometry(),tube=new THREE.CylinderGeometry(1,1,1,10);
  const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);
  const materials={
    stone:new THREE.MeshLambertMaterial(),
    metal:new THREE.MeshPhongMaterial({specular:0x535d68,shininess:32}),
    glow:new THREE.MeshBasicMaterial({toneMapped:false}),
    glass:new THREE.MeshPhongMaterial({transparent:true,opacity:.24,depthWrite:false,shininess:80,specular:0x8a999c})
  };
  const sets=new Map(),textures=new Map();
  function push(geometry,color,kind){
    const id=geometry.id+kind;
    if(!sets.has(id))sets.set(id,{geometry,material:materials[kind],parts:[]});
    dummy.updateMatrix();
    sets.get(id).parts.push([dummy.matrix.clone(),color]);
  }
  function box(x,s,h,w,d,height,color,kind='stone',block=false,tilt=0){
    dummy.position.set(x,h,-s);dummy.rotation.set(tilt,0,0);dummy.scale.set(w,height,d);
    push(cube,color,kind);
    if(block)solids.push({x,s,h,w:w/2,d:d/2,y:height/2});
  }
  // Orientation and scale for repeated outdoor foliage, paving and benches.
  function instance(shape,x,y,z,w,h,d,angle,color,tilt=0){
    dummy.position.set(x,y,z);dummy.rotation.set(tilt,angle,0,'YXZ');
    dummy.scale.set(w,h,d);push(shape||cube,color,'stone');
  }
  function beam(a,b,r,color,kind='metal'){
    const p=new THREE.Vector3(a[0],a[2],-a[1]),q=new THREE.Vector3(b[0],b[2],-b[1]);
    dummy.position.copy(p).lerp(q,.5);
    dummy.scale.set(r,p.distanceTo(q),r);
    dummy.quaternion.setFromUnitVectors(up,q.sub(p).normalize());
    push(tube,color,kind);
  }
  function texture(name,width,height,paint){
    if(!textures.has(name)){
      const canvas=document.createElement('canvas');
      canvas.width=width;canvas.height=height;
      const map=new THREE.CanvasTexture(canvas);
      map.encoding=THREE.sRGBEncoding;map.anisotropy=4;
      map.wrapS=map.wrapT=THREE.RepeatWrapping;
      const draw=()=>{
        paint(canvas.getContext('2d'),width,height);
        map.needsUpdate=true;
        return map;
      };
      if(paintQueue)paintQueue.push(draw);
      else draw();
      textures.set(name,map);
    }
    return textures.get(name);
  }
  function mesh(geometry,material){
    const m=new THREE.Mesh(geometry,material);
    group.add(m);
    return m;
  }
  function tile(x,s,h,w,d,map,repeat,light){
    // Bake contact shadows and broad daylight into a single shared grid.
    // All patches sample the same coordinates at their common borders.
    const g=new THREE.PlaneGeometry(w,d,Math.ceil(w*2.5),Math.ceil(d*2.5)),uv=g.attributes.uv;
    const colors=new Float32Array(uv.count*3);
    for(let i=0;i<uv.count;i++){
      const u=x+(uv.getX(i)-.5)*w,v=s+(uv.getY(i)-.5)*d;
      uv.setXY(i,u/repeat,v/repeat);
      const shade=light(u,v);
      colors.fill(shade,i*3,i*3+3);
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const m=mesh(g,new THREE.MeshLambertMaterial({map,vertexColors:true}));
    m.rotation.x=-Math.PI/2;m.position.set(x,h,-s);
  }
  function poster(x,s,h,w,height,map,angle=0){
    const m=mesh(new THREE.PlaneGeometry(w,height),new THREE.MeshBasicMaterial({map,toneMapped:false}));
    m.position.set(x,h,-s);m.rotation.y=angle;
    return m;
  }
  function sign(x,s,h,w,height,title,subtitle='',angle=0,background='#272b30',ink='#ffca39'){
    const map=texture([title,subtitle,ink,background,w/height].join('|'),1024,
      Math.round(1024*height/w),(c,width,H)=>{
        c.fillStyle=background;c.fillRect(0,0,width,H);
        c.textAlign='center';c.textBaseline='middle';
        c.fillStyle=ink;c.font='bold '+Math.round(H*(subtitle?.53:.69))+'px "Microsoft JhengHei",sans-serif';
        c.fillText(title,512,H*(subtitle?.36:.53),966);
        if(subtitle){
          c.font='bold '+Math.round(H*.22)+'px sans-serif';
          c.fillText(subtitle,512,H*.81,940);
        }
      });
    return poster(x,s,h,w,height,map,angle);
  }
  function finish(){
    const c=new THREE.Color();
    for(const {geometry,material,parts} of sets.values()){
      const m=new THREE.InstancedMesh(geometry,material,parts.length);
      parts.forEach(([matrix,color],i)=>{
        m.setMatrixAt(i,matrix);m.setColorAt(i,c.setHex(color).convertSRGBToLinear());
      });
      m.frustumCulled=false;group.add(m);
    }
    sets.clear();
    group.traverse(o=>o.layers.set(1));
    group.updateMatrixWorld(true);
  }
  function blocked(x,s,h,radius){
    return solids.some(o=>h+.22<o.h+o.y&&h+1.65>o.h-o.y&&
      Math.hypot(Math.max(0,Math.abs(o.x-x)-o.w),Math.max(0,Math.abs(o.s-s)-o.d))<radius);
  }
  function cameraRange(p,dx,ds,dh,length){
    let range=length;
    for(const o of solids){
      let start=0,end=range;
      for(const [delta,speed,half] of [[o.x-p.x,dx,o.w],[o.s-p.s,ds,o.d],[o.h-p.h,dh,o.y]]){
        const a=(delta-half-.13)/(speed||1e-10),b=(delta+half+.13)/(speed||1e-10);
        start=Math.max(start,Math.min(a,b));end=Math.min(end,Math.max(a,b));
        if(end<start)break;
      }
      if(start<=end)range=start;
    }
    return range;
  }
  function dispose(drop=item=>item.dispose()){
    scene.remove(group);
    const geometry=new Set([cube,tube]),paints=new Set(Object.values(materials));
    group.traverse(o=>{
      if(!o.isMesh)return;
      if(o.isInstancedMesh&&o.dispose)drop(o);
      geometry.add(o.geometry);paints.add(o.material);
    });
    for(const item of [...geometry,...paints,...textures.values()])drop(item);
  }
  return {group,box,beam,instance,mesh,texture,tile,poster,sign,blocked,cameraRange,finish,dispose};
}
