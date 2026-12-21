// Two distinct mouths on the same raised plaza. Only the timber bridge
// has a folded metal screen with a blue-green transition. The west end
// of the high crossing starts between two splayed, capped side walls.
// Surface coordinates and rises come from the actual deck, not the photo.
export function cheekPairs({group,origin,name}){
  const pos=[],rgb=[];
  function quad(a,b,c,d,ink){
    const colour=new THREE.Color(ink).convertSRGBToLinear();
    for(const p of [a,b,c,a,c,d]){
      pos.push(p.x,p.y,p.z);rgb.push(colour.r,colour.g,colour.b);
    }
  }
  function section(at,t,side,w,h,thick,foot,ink,cap,end){
    const a=at(t,side*w,foot),b=at(t,side*(w+thick),foot);
    const c=at(t,side*(w+thick),h-.24),d=at(t,side*(w+thick*.66),h);
    const e=at(t,side*w,h),f=at(t,side*w,h-.24);
    if(end){quad(a,b,c,f,ink);quad(f,c,d,e,cap);}
    return [a,b,c,d,e,f];
  }
  function wall(at,side,profiles){
    let prev=null;
    for(const [t,w,h,width,foot,ink,cap] of profiles){
      const row=section(at,t,side,w,h,width,foot,ink,cap,!prev||t===profiles.at(-1)[0]);
      if(prev)for(let i=0;i<row.length;i++){
        const j=(i+1)%row.length;
        quad(prev[i],prev[j],row[j],row[i],i===2||i===3?cap:ink);
      }
      prev=row;
    }
  }
  function finish(){
    if(!pos.length)return;
    const geo=new THREE.BufferGeometry();
    for(const [key,b] of [['position',pos],['color',rgb]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(b,3));
    geo.computeVertexNormals();
    const obj=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}));
    obj.name=name;group(...origin).add(obj);
  }
  return {wall,finish};
}
