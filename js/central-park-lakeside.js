import {rainbowAxis,rainbowDeck} from '../data/central-park-lake.js';

// The 2015-11 connected park panoramas show shade at the northern fork,
// followed by a low planted bank. Trunks and crowns are approximate clusters.
// The temporary construction screen west of the path is deliberately omitted.
export function parkLakeside({beam,P,crown,group}){
  const northernGrove=[
    [910,-1778,8.8],[934,-1780,9.4],[946,-1773,7.6],[913,-1766,9.8],
    [942,-1758,8.2],[909,-1755,8.3],[897,-1752,9.3],[912,-1745,7.5],
    [918,-1741,8.4],[900,-1738,9.1],[919,-1735,6.8]
  ];
  for(const [i,[x,z,h]] of northernGrove.entries()){
    const fork=new THREE.Vector3(x+.33*Math.cos(i*2),h*.43,z+.42*Math.sin(i*2));
    beam(P([x,z],.08),fork,.22+h*.009,0x796e59);
    for(let j=0;j<4;j++){
      const angle=.7*i+j*1.58,width=(j===0?.34:.26)*h;
      const head=[x+width*Math.cos(angle),z+width*Math.sin(angle)];
      const height=h*(j%2?.85:.96);
      beam(fork,P(head,height-.54),.108,0x82765e);
      crown(head,height,h*.64,h*.40,angle,j%2?0xabc795:0xb8cda1);
    }
  }
  for(const [i,[x,z,h]] of [[915.4,-1727,1.55],[909,-1722.8,1.05],[906,-1716,1.05],[904,-1712,1.22],[901.8,-1707,1.26],[900,-1702,.82],[890,-1694,.83]].entries()){
    crown([x,z],h*.56,2.05*h,h,Math.PI*i*.41,0xafc385);
  }

  // Rainbow Bridge is seen across the lake. The recommended run follows the shore.
  // Its OSM footprint and axial footway are independent of the scene's running lane.
  const [a,b]=rainbowAxis,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const halfWidth=Math.hypot(rainbowDeck[1][0]-rainbowDeck[0][0],rainbowDeck[1][1]-rainbowDeck[0][1])/2;
  const point=(t,side)=>[a[0]+t*dx-dz/length*side,a[1]+t*dz+dx/length*side];
  const rise=t=>.14+1.18*Math.sin(Math.PI*t),pieces=18,verts=[];
  for(let i=0;i<pieces;i++){
    const t=i/pieces,u=(i+1)/pieces;
    for(const [s,h] of [[t,-halfWidth],[t,halfWidth],[u,-halfWidth],[u,-halfWidth],[t,halfWidth],[u,halfWidth]]){
      const v=point(s,h);verts.push(v[0],rise(s),v[1]);
    }
    for(const side of [-halfWidth,halfWidth]){
      const from=point(t,side),to=point(u,side),red=0xb75042,white=0xe5e5da;
      beam(P(from,rise(t)-.04),P(to,rise(u)-.04),.12,white);
      beam(P(from,rise(t)+1.22),P(to,rise(u)+1.22),.13,red);
      beam(P(from,rise(t)+.12),P(to,rise(u)+1.14),.085,white);
      beam(P(from,rise(t)+1.14),P(to,rise(u)+.12),.085,white);
      if(i===0||i===pieces-1)beam(P(from,rise(t)),P(from,rise(t)+1.2),.12,white);
    }
  }
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geom.computeVertexNormals();
  const mesh=new THREE.Mesh(geom,new THREE.MeshLambertMaterial({color:0xb1a997,side:THREE.DoubleSide}));
  mesh.name='中央公園彩虹大橋';mesh.receiveShadow=true;group(...a).add(mesh);
}
