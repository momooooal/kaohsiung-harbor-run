import {southBankPosts} from './panhua-south-bank.js';

// Crown groups digitised from NLSC PHOTO2. Keep the open south-bank meadow
// between the two groups and the running path along the outside of the bend.
// Width and height are visual approximations, independent of mobility data.
const groves=[
  [687.1,-4654.5,5],[704.8,-4655.6,5],[680.5,-4638,8],[710.8,-4628.7,8],
  [736.2,-4635.3,9],[757.7,-4626.5,9],[781.4,-4614.5,8],[814,-4615.6,8],
  [835.5,-4600.2,10],[857.6,-4588.7,8],[883.5,-4571.1,7],[902.8,-4569,7],
  [923.2,-4569.5,8],[945.3,-4560.7,8],[967.9,-4561.8,10],[989.4,-4566.2,7],
  [1010.3,-4576.1,6],[1032.4,-4574.4,8],[1049.5,-4582.7,7],
  [672.2,-4579.4,7],[691.5,-4597.5,8],[736.2,-4582.1,6],[775.9,-4597.5,8],
  [805.7,-4593.6,8],[827.2,-4571.1,11],[850.4,-4562.4,9],
  // Dense trees behind the north lane, with separate gaps for the entrances.
  [728.5,-4726.9,8],[747.8,-4736.7,11],[759.4,-4717.5,8],[769.3,-4735.1,10],
  [779.2,-4715.9,8],[788.6,-4723,8],[790.8,-4748.8,11],[804,-4733.4,10],
  [804.6,-4702.2,9],[821.7,-4692.9,8],[832.7,-4689,8],[846.5,-4680.3,8],
  [855.3,-4698.3,8],[868.6,-4694.5,9],[880.2,-4678.6,11],[891.2,-4701.6,9],
  [906.6,-4709.9,12],[922.1,-4706,13],[932.6,-4719.7,10],[937.5,-4696.7,11],
  [944.1,-4679.7,11],[954.6,-4663.3,9],[961.2,-4647.4,8],[970.1,-4636.4,8],
  [976.7,-4649.5,8],[991.6,-4636.9,6],[994.9,-4749.3,9],[1023.6,-4752.1,9],
  [1044,-4718.6,9]
];

// Only the stretches of the north lane with a visible inland retaining wall.
// The Jan 2026 side views from Lane 433 look over the water to the running
// path; their walls and planting must stay on the camera's own bank.
const northWalls=[
  [[800,-4689.9],[809.5,-4685.7],[818.7,-4681.2],[827.7,-4676.1],
   [836.6,-4671.1],[845.4,-4665.8],[854.4,-4660.5],[863.2,-4654.8],[871.9,-4649.2]],
  [[926.9,-4626.2],[936.7,-4624.5],[946.9,-4623.7],[956.9,-4623.5],[966.9,-4624.3]]
];

function foliage(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  // Paint a repeatable, original cutout for small groups of leaves. Wrap dots
  // across the atlas edges so opposite sides of each crown also join.
  let seed=1473;
  const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<640;i++){
    const x=next()*128,y=next()*128,r=2+next()*5;
    const tone=Math.round(115+next()*135);ctx.fillStyle='rgb('+tone+','+tone+','+tone+')';
    for(const dx of [-128,0,128])for(const dy of [-128,0,128]){
      if(x+dx< -r||y+dy< -r||x+dx>128+r||y+dy>128+r)continue;
      ctx.beginPath();ctx.ellipse(x+dx,y+dy,r,r*.55,Math.sin(i)*1.4,0,Math.PI*2);ctx.fill();
    }
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(3,2);
  return texture;
}

export function longxinRiverBend({nearby,key,panel,beam,P,tree,group}){
  if(nearby.has(key(785,-4647)))southBankPosts({P,beam,panel});
  const clusters=new Map();
  for(const [x,z,radius] of groves){
    if(!nearby.has(key(x,z)))continue;
    const crownBase=radius*.30;
    beam(P([x,z],.06),P([x,z],crownBase+.40),radius*.038,0x807466);
    const angle=(x-z)*.16;
    const tile=group(x,z);
    if(!clusters.has(tile))clusters.set(tile,[]);
    clusters.get(tile).push({x,z,radius,angle});
    for(const side of [-1,1]){
      const tip=[x+side*Math.cos(angle)*radius*.24,z+side*Math.sin(angle)*radius*.24];
      beam(P([x,z],crownBase*.62),P(tip,crownBase+.50),radius*.019,0x897968);
      tree(...tip,radius*.10,1.48,crownBase*.8);
    }
  }
  // Low overhanging broadleaf crowns have volume when viewed from either
  // bank. Batch the foliage by the same spatial tiles as the other scenery.
  if(!clusters.size)return;
  const shape=new THREE.IcosahedronGeometry(1,2);
  const coords=shape.getAttribute('position');
  for(let i=0;i<coords.count;i++){
    const x=coords.getX(i),y=coords.getY(i),z=coords.getZ(i);
    const r=1+.13*Math.sin(8*x+5*z)*Math.cos(7*y-3*x)+.065*Math.sin(15*z+11*y);
    coords.setXYZ(i,x*r,y*r,z*r);
  }
  shape.computeVertexNormals();
  const texture=foliage();
  const mat=new THREE.MeshLambertMaterial({map:texture,alphaTest:.42,side:THREE.DoubleSide});
  let remaining=clusters.size;
  for(const [tile,rows] of clusters){
    const canopy=new THREE.InstancedMesh(shape,mat,rows.length*4);
    canopy.addEventListener('dispose',()=>{if(--remaining===0){shape.dispose();mat.dispose();texture.dispose();}});
    canopy.name='南北岸樹冠';const pose=new THREE.Object3D(),tint=new THREE.Color();let index=0;
    for(const {x,z,radius,angle} of rows)for(let i=0;i<4;i++){
      const heading=angle+i*2.1,offset=i===3?0:radius*.37;
      pose.position.set(x+Math.cos(heading)*offset,radius*(i===3?.96:.76),z+Math.sin(heading)*offset);
      pose.rotation.y=heading;pose.scale.set(radius*.58,radius*(i===3?.32:.38),radius*.52);
      pose.updateMatrix();canopy.setMatrixAt(index,pose.matrix);
      tint.setHex([0x6e8654,0x7e905b,0x667c51,0x819568][i]).convertSRGBToLinear();
      canopy.setColorAt(index++,tint);
    }
    // Tile groups are culled by their full bounds. The underlying mesh has
    // world-space instances and must not be culled at its local origin.
    canopy.frustumCulled=false;tile.add(canopy);
  }
  for(const line of northWalls){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i];
      if(!nearby.has(key(...a))&&!nearby.has(key(...b)))continue;
      panel(a,b,.64,1.2,.27,0x908f7d);
      panel(a,b,1.25,.065,.32,0xa6a590);
      const behind=[(a[0]+b[0])/2+1.1,(a[1]+b[1])/2-2.4];
      tree(...behind,.53,1.55,.94);
    }
  }
}
