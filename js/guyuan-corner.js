// Southwest corner of Guyuan / Gushan 1st Rd. Road axes use OSM ways
// 60881241 and 205152895. The NLSC roof edge and the existing Overture
// rear outline locate the street faces. Heights and column sizes are visual.
export const guyuanRearKey='-1629,-1148';
const at=(along,inward)=>[-1612.1-.505*along-.863*inward,-1145+.863*along-.505*inward];
const front=[[13.4,5.1],[4.3,5.1],[3.84,5.19],[3.46,5.46],[3.21,5.87],[3.15,6.35],[3.15,15.6]];
const rear=[[6.36,15.95],[19.4,16.1],[19.1,8.04],[13.4,8.19]];

function tileFinish(){
  // Original repeating ceramic finish. Keep fine grout in a texture so
  // its mip levels also work on oblique views down either street.
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
  const g=canvas.getContext('2d');g.fillStyle='#858680';g.fillRect(0,0,128,128);
  const shades=['#c7c6bd','#c0c0b8','#c7c7bf','#c1c2bd','#cecec5'];
  for(let row=0;row<4;row++)for(let col=0;col<8;col++){
    g.fillStyle=shades[(17*row+7*col+col*row)%shades.length];
    g.fillRect(16*col+1,32*row+1,15,31);
  }
  const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  const material=new THREE.MeshLambertMaterial({map:texture,side:THREE.DoubleSide});
  material.addEventListener('dispose',()=>texture.dispose());return material;
}

export function guyuanCorner({nearby,key,group,panel,beam,P,slab,tree}){
  const center=at(8,8);
  if(!nearby.has(key(...center)))return;
  const limit=[...front,...rear,front[0]],ring=limit.map(p=>at(...p));
  const pos=[],uv=[];
  let distance=0;
  for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i],width=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const bottom=3.15,top=8.55;
    for(const [p,y,u] of [[a,bottom,0],[b,bottom,width],[b,top,width],[a,bottom,0],[b,top,width],[a,top,0]]){
      pos.push(p[0],y,p[1]);uv.push((distance+u)/.88,(y-bottom)/.92);
    }
    panel(a,b,3.17,.10,.12,0x88887d);
    panel(a,b,8.53,.15,.15,0xa5a59b);
    if(i>=front.length)panel(a,b,1.58,3.15,.14,0xa2a198);
    distance+=width;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
  const shell=new THREE.Mesh(geometry,tileFinish());shell.name='鼓元街西南角灰磚街屋';group(...center).add(shell);
  slab(ring,8.53,0x93948b);slab(ring,3.14,0xbfc1b6);
  // The shaded shop wall is set back from both roof faces. Column feet and
  // tree positions do not change the adopted route or grant entry to a shop.
  const returnWall=[[13.4,7.4],[5.48,7.4],[5.48,15.6]];
  for(let i=1;i<returnWall.length;i++)panel(at(...returnWall[i-1]),at(...returnWall[i]),1.52,3.03,.18,0x777a70);
  const wall=(t0,t1,r,y,h,d,ink)=>panel(at(t0,r),at(t1,r),y,h,d,ink);
  for(const [lo,hi] of [[5.95,8.95],[9.53,12.91]]){
    wall(lo,hi,7.25,1.54,2.73,.08,0x706e65);
    for(let y=.36;y<2.88;y+=.17)wall(lo,hi,7.18,y,.018,.045,0x53584f);
  }
  wall(9.44,13.15,6.50,2.93,.10,1.47,0x718777);
  for(const [t,r] of [[4.2,5.83],[8.9,5.65],[13.0,5.64],[3.72,10.27],[3.72,15.12]]){
    const p=at(t,r);beam(P(p,.12),P(p,3.16),.265,0xd5d4ca);
    for(const y of [.74,1.48,2.22,2.96])beam(P(p,y-.014),P(p,y+.014),.27,0x9da299);
  }
  for(const t of [7.9,9.43,11.03]){
    wall(t-.45,t+.45,5.065,6.10,2.66,.085,0x736e65);
    for(const y of [5.12,5.48,5.84,6.2,6.56,6.92,7.28])wall(t-.45,t+.45,5.01,y,.045,.046,0xa7aaa0);
  }
  for(const r of [8.5,11.48,14.05]){
    panel(at(3.09,r-.42),at(3.09,r+.42),6.13,2.5,.09,0x72746b);
    for(const y of [5.28,5.75,6.22,6.69,7.16])panel(at(3.025,r-.42),at(3.025,r+.42),y,.05,.04,0xaaaca2);
  }
  const shade=at(5.34,4.78);
  tree(...shade,1.06,1.02,.04);
  // Low planters cluster at the corner and under the recessed shopfront.
  // Keep these behind the main carriageway and use a single foliage mesh.
  const foliage=[],leafColour=[];
  for(const [t,r,h,spread] of [[4.3,6.28,.64,.42],[5.05,5.52,.44,.29],[6.12,4.92,.59,.34],
      [7.17,5.12,.80,.48],[8.31,5.11,.47,.32],[9.8,5.41,.96,.41],[12.0,5.57,.58,.35]]){
    const [x,z]=at(t,r),base=.27;
    beam(P([x,z],.035),P([x,z],base),spread*.65,0x847c68);
    for(let i=0;i<13;i++){
      const angle=i*2.4+t,top=base+h*(.55+.4*Math.cos(i*1.9+t)),rad=spread*(.46+.51*Math.abs(Math.sin(i+t)));
      const dx=Math.cos(angle)*rad,dz=Math.sin(angle)*rad,w=.12;
      foliage.push(x,base,z,x+dx*.5-dz*w,top+.09,z+dz*.5+dx*w,x+dx,top,z+dz);
      const c=new THREE.Color([0x657445,0x4a6641,0x87915a][i%3]).convertSRGBToLinear();
      for(let j=0;j<3;j++)leafColour.push(c.r,c.g,c.b);
    }
  }
  const leaves=new THREE.BufferGeometry();
  leaves.setAttribute('position',new THREE.Float32BufferAttribute(foliage,3));leaves.setAttribute('color',new THREE.Float32BufferAttribute(leafColour,3));leaves.computeVertexNormals();
  group(...center).add(new THREE.Mesh(leaves,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
}
