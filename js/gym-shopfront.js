import {gymMedianHedge} from './gym-approach-ground.js';

// Sign centre triangulated from the two June 2026 Zhonghua 4th Road
// panoramas in docs/gym-spur-surface-review.md. Local east/south metres.
// The frontage position is approximate; routes still end at the sidewalk.
const tx=.37,tz=.929;
export const gymBay=(along,inside)=>[1294+along*tx+inside*tz,-278.8+along*tz-inside*tx];
const at=gymBay;
export function gymFrontEdge(a,b){
  return a[0]===1293&&a[1]===-278&&b[0]===1298&&b[1]===-281||
    a[0]===1298&&a[1]===-271&&b[0]===1293&&b[1]===-278;
}

export function gymShopfront({nearby,key,group,panel}){
  if(!nearby.has(key(1294,-279)))return;
  gymMedianHedge(panel);
  const face=(from,to,depth,y,height,thickness,color)=>panel(at(from,depth),at(to,depth),y,height,thickness,color);
  const stone=0x4e4442,frame=0x343d3d,glass=0x546863;
  const bays=[[-3.3,3.3,stone],[3.3,7.25,0xd4d0c6],[7.25,13.6,0xb76c45]];
  for(const [a,b,finish] of bays){
    face(a,b,.12,5.22,4.44,.28,finish);
    face(a,b,1.25,2.96,.12,2.5,0xaaa398);
    face(a,b,2.55,1.49,2.94,.14,glass);
    for(const x of [a+.15,(a+b)/2,b-.15])face(x-.047,x+.047,2.45,1.5,2.85,.075,frame);
    face(a,b,2.43,2.37,.095,.09,frame);
  }
  // Side piers and the square middle column shelter the recessed glass entry.
  for(const u of [-3.12,.05,3.12,7.40,12.9]){
    const ink=u<=3.12?stone:0x353d3e;
    face(u-.22,u+.22,.12,1.55,3.0,.55,ink);
    face(u-.225,u+.225,.105,.35,.61,.58,0x353536);
  }
  for(const [a,b] of [[-3.05,-.13],[.22,3.03],[3.62,6.96]]){
    face(a,b,-.035,5.47,1.01,.07,glass);face(a,b,-.083,4.96,.09,.13,frame);
    face((a+b)/2-.034,(a+b)/2+.034,-.085,5.47,1,.10,frame);
  }
  // Draw the two shop names directly, on their separate street signs. The
  // original pixels and proprietary logos are not used.
  for(const [a,b,height,h,ink,paper,name] of [
    [-2.90,2.91,3.88,1.20,'#353335','#e9e7df','泓荒之力'],
    [7.75,13.2,5.28,.91,'#e5bb8a','#b76c45','AD SPA']
  ]){
    const c=document.createElement('canvas');c.width=512;c.height=112;
    const ctx=c.getContext('2d');ctx.fillStyle=paper;ctx.fillRect(0,0,c.width,c.height);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
    ctx.font=name==='AD SPA'?'46px sans-serif':'60px "Microsoft JhengHei", sans-serif';
    ctx.fillText(name,256,name==='AD SPA'?56:51);
    if(name!=='AD SPA'){ctx.font='13px sans-serif';ctx.fillText('Fitness Studio',256,93);}
    const texture=new THREE.CanvasTexture(c);texture.encoding=THREE.sRGBEncoding;
    const material=new THREE.MeshLambertMaterial({map:texture});
    material.addEventListener('dispose',()=>texture.dispose());
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(b-a,h),material);
    const p=at((a+b)/2,-.13);sign.rotation.y=Math.atan2(-tz,tx);sign.position.set(p[0],height,p[1]);
    group(...p).add(sign);
  }
}
