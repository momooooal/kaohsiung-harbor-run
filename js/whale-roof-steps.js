// November 2025 ground panoramas of the three northern Whale Halls, looking
// from the east. The stair is on the sloping NORTH side of each roof. These
// architectural details have no effect on the ground-level running route.
export function steppedWhaleRoof(ring,h,{group,mesh}){
  const outline=ring.slice(0,-1);
  const corners=outline.map(([x,z])=>new THREE.Vector2(x,z));
  const triangles=THREE.ShapeUtils.triangulateShape(corners,[]).flat();
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(outline.flatMap(p=>[p[0],h(p),p[1]]),3));
  geometry.setIndex(triangles);geometry.computeVertexNormals();
  const turf=new THREE.MeshLambertMaterial({color:new THREE.Color(0x728750).convertSRGBToLinear(),side:THREE.DoubleSide});
  turf.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 roofPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nroofPoint=position;');
    shader.fragmentShader='varying vec3 roofPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
      float seam=abs(fract(roofPoint.y/.83)-.5);
      float grain=sin(roofPoint.x*1.28+roofPoint.z*.76)*cos(roofPoint.z*1.7);
      diffuseColor.rgb*=.94+.065*grain+.04*sin(roofPoint.z*.6+roofPoint.x);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.18,.13),.65*smoothstep(.46,.495,seam));`);
  };
  group(...ring[0]).add(new THREE.Mesh(geometry,turf));

  const edge=[ring[4],ring[3],ring[2],ring[1]],total=[0];
  for(let i=1;i<edge.length;i++)total.push(total[i-1]+Math.hypot(edge[i][0]-edge[i-1][0],edge[i][1]-edge[i-1][1]));
  const length=total.at(-1);
  function point(d,width){
    let i=1;while(i+1<total.length&&d>total[i])i++;
    const a=edge[i-1],b=edge[i],dx=b[0]-a[0],dz=b[1]-a[1],len=total[i]-total[i-1],t=(d-total[i-1])/len;
    return [a[0]+dx*t+dz/len*width,a[1]+dz*t-dx/len*width];
  }
  // Inset into the roof's polygon, following the shape around its shoulders.
  const count=Math.max(1,Math.ceil((h(edge.at(-1))-h(edge[0]))/.17));
  const xyz=(p,y)=>[p[0],y,p[1]];
  for(let i=0;i<count;i++){
    const a=point(length*i/count,.23),b=point(length*i/count,1.96);
    const c=point(length*(i+1)/count,1.96),d=point(length*(i+1)/count,.23);
    const low=Math.max(h(a),h(b))+.018,high=Math.max(h(d),h(c))+.018;
    mesh.quad(xyz(a,high),xyz(d,high),xyz(c,high),xyz(b,high),i%3===0?0xb7b3a5:0xbab6a8);
    mesh.quad(xyz(a,low),xyz(a,high),xyz(b,high),xyz(b,low),0x8d8c83);
  }
}
