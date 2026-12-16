// S11 west of the grass tramway. The 2025-11 walking panoramas
// F8SMXvDG5wWXWKpE5e_omg, qwjIJnaoibdnjjx6MKl1yw and
// x2wJoiwSMWsi3sMIa6NjLA show the parking entrance from both directions.
// Distances are relative to the mapped promenade. The parking ramp
// remains outside the walking surface; its underground layout is unknown.
export function whaleParkingGround(at,quad) {
  const area=(a,b,near,far,kind,y)=>quad(at(a,near),at(a,far),at(b,near),at(b,far),y,kind);
  area(319.3,385.3,-1.95,-19,'road',.054);
  // Bays end on either side of a circulation aisle, with grass-block
  // surfacing beneath the parked vehicles rather than across the walkway.
  for(const [a,b,near,far] of [[322,348,-9,-14],[367.8,380.1,-2.1,-7.2]]) {
    area(a,b,near,far,'grassBlock',.059);
    for(let s=a;s<b-.2;s+=2.55)area(s,s+.095,near,far,'line',.064);
  }
  area(385.35,418,-1.95,-8.2,'grass',.055);
}

function signFace(at,group,s,west,y,width,height,text,normal) {
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=96;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#343d42';ctx.fillRect(0,0,256,96);
  ctx.fillStyle='#f4f1e4';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 64px "Microsoft JhengHei",sans-serif';ctx.fillText(text,128,47,230);
  const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshLambertMaterial({map});
  material.addEventListener('dispose',()=>map.dispose());
  const out=at(s+normal[0],west+normal[1]),base=at(s,west);
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
  mesh.position.set(base[0],y,base[1]);mesh.lookAt(out[0],y,out[1]);
  group(...base).add(mesh);
}

export function whaleParkingFixtures(at,{panel,beam,P,group}) {
  const steel=0x607076,pale=0xe1e1d9;
  const post=(s,side,lo,hi,r,col)=>beam(P(at(s,side),lo),P(at(s,side),hi),r,col);
  const strip=(s,r,t,v,y,h,w,col)=>panel(at(s,r),at(t,v),y,h,w,col);
  // The black uprights face the promenade. Omit the photographed tariff,
  // which is time-dependent.
  for(const s of [334.08,335.52])post(s,-3.31,.07,2.3,.044,steel);
  strip(333.91,-3.31,335.70,-3.31,1.34,1.87,.115,steel);
  strip(333.97,-3.24,335.64,-3.24,1.34,1.73,.015,0xe0e6de);
  strip(333.97,-3.223,335.64,-3.223,1.34,.64,.012,0x78b4c6);
  strip(334.65,-3.208,334.69,-3.208,1.34,.62,.012,pale);
  signFace(at,group,334.81,-3.211,1.94,1.61,.42,'P  停車場',[0,1]);

  // Across the vehicle entrance, ending at the edge of the pavers.
  // The former row ran lengthwise down the side of the promenade.
  for(let i=0;i<9;i++) {
    const side=-2.36-i*.70;
    post(385.22,side,.055,.70,.061,0xd6a445);
    for(const y of [.48,.58])post(385.22,side,y,y+.047,.063,pale);
  }
  // The overhead sign spans the vehicle lane. Its back is braced and
  // its supports sit wholly off the walking route.
  for(const side of [-8.13,-13.17]) {
    post(385.61,side,.04,3.18,.078,steel);
    beam(P(at(387.6,side),.11),P(at(385.60,side),2.73),.055,steel);
  }
  strip(385.60,-7.92,385.60,-13.36,2.96,.67,.16,0x424b50);
  signFace(at,group,385.51,-8.62,2.96,1.18,.48,'入口',[-1,0]);
  for(let k=0;k<5;k++) {
    const v=-8.10-k;
    beam(P(at(385.70,v),2.68),P(at(385.70,v-.96),3.22),.025,steel);
  }
  // Narrow grass strip between the public footpath and the retaining
  // edge of the descending drive. No pedestrian connection to the ramp.
  strip(385.7,-8.3,404,-8.55,.40,.72,.22,0xaaa89b);
  for(const y of [.87,1.03,1.19])strip(385.7,-8.3,404,-8.55,y,.037,.050,0xbac0bb);
  for(let s=386;s<404;s+=2.15)post(s,-8.3-(s-385.7)*.25/18.3,.74,1.20,.028,steel);
}
