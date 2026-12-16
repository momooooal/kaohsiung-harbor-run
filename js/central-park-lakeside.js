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
  // The Tourism Bureau's bridge-deck photograph shows transverse wood boards,
  // a nearly level walking/handrail profile and a separate pair of red arches.
  // Arch height and plank spacing below are visual approximations.
  const rise=t=>.16+.35*Math.sin(Math.PI*t),arch=t=>rise(t)+.73+2.02*Math.sin(Math.PI*t);
  const pieces=26,verts=[],colors=[],ink=new THREE.Color();
  const vertex=(t,s,y)=>{const [x,z]=point(t,s);return [x,y,z];};
  function quad(A,B,C,D,color){
    ink.setHex(color).convertSRGBToLinear();
    for(const p of [A,B,C,A,C,D]){verts.push(...p);colors.push(ink.r,ink.g,ink.b);}
  }
  const boards=Math.ceil(length/.22),timber=[0x9a9083,0xaca091,0x9c9489,0xa59b8b,0xa5998b];
  for(let j=0;j<boards;j++){
    const t=j/boards,u=(j+1)/boards,seam=t+(u-t)*.94;
    function board(a,b,color){quad(vertex(a,-halfWidth,rise(a)),vertex(a,halfWidth,rise(a)),vertex(b,halfWidth,rise(b)),vertex(b,-halfWidth,rise(b)),color);}
    board(t,seam,timber[(j*11+Math.floor(j/4))%timber.length]);board(seam,u,0x615e56);
  }
  for(let i=0;i<pieces;i++){
    const t=i/pieces,u=(i+1)/pieces;
    for(const sign of [-1,1]){
      const side=sign*halfWidth,inner=side-sign*.16,outer=side+sign*.15,white=0xe5e5dc;
      const from=point(t,side),to=point(u,side);
      const face=(s,h,v)=>vertex(v,s,arch(v)+h);
      quad(face(inner,0,t),face(outer,0,t),face(outer,0,u),face(inner,0,u),0xb8574f);
      for(const s of [inner,outer])quad(face(s,-.32,t),face(s,0,t),face(s,0,u),face(s,-.32,u),0xad5049);
      quad(face(inner,-.32,t),face(outer,-.32,t),face(outer,-.32,u),face(inner,-.32,u),0x873c36);
      beam(P(from,rise(t)-.04),P(to,rise(u)-.04),.09,white);
      if(i%2===0)beam(P(from,rise(t)+.03),P(to,arch(u)-.25),.08,white);
      else beam(P(from,arch(t)-.25),P(to,rise(u)+.03),.08,white);
      const hi=point(t,inner-sign*.08),hj=point(u,inner-sign*.08);
      for(const h of [.18,.36,.54,.72,.90])beam(P(hi,rise(t)+h),P(hj,rise(u)+h),.027,white);
      beam(P(hi,rise(t)+1.035),P(hj,rise(u)+1.035),.061,0x60534c);
      if(i%2===0||i===pieces-1)beam(P(hi,rise(t)),P(hi,rise(t)+1.04),.048,white);
    }
  }
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
  const mesh=new THREE.Mesh(geom,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  mesh.name='中央公園彩虹大橋';mesh.receiveShadow=true;group(...a).add(mesh);
}
