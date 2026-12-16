// Crown groups located on the PHOTO2 orthophoto, between the riverside walk
// and Tongmeng Road. Size is approximate. The walkway and park entrances
// keep their separately mapped geometry; this model describes the land side.
const crowns=[
  [508.4,-4522.3,9.3],[499,-4514.1,10.2],[494.6,-4530.6,8.8],
  [481.9,-4511.4,8.9],[474.2,-4498.2,10.1],[481.9,-4491.1,6.2],
  [464.3,-4491.1,8.3],[455.5,-4488.9,7.8],[447.2,-4476.8,6.5],
  [432.8,-4464.8,7.4],[424,-4459.3,6.5],[420.7,-4446.7,7.1],
  [410.8,-4443.9,7.8],[405.3,-4435.2,7.2],[397.5,-4443.4,7.4],
  [382.7,-4428.6,6.7],[379.3,-4417.6,5.8],[365,-4411,6.9],
  [351.2,-4402.8,6.7],[335.8,-4391.9,5.4],[320.3,-4384.2,5.4],
  [296.1,-4376.5,5.2],[251.9,-4361.1,4.8]
];

export function panhuaWestGrove({key,nearby,group,tree,beam,P,panel,slab}){
  if(!crowns.some(([x,z])=>nearby.has(key(x,z))))return;
  for(const [x,z,r] of crowns){
    const trunk=1.4+r*.10;
    beam(P([x,z],.06),P([x+.25,z],trunk),r*.026,0x807362);
    // Two spreading limbs make the park-side canopy legible when travelling
    // either way. Reuse the park tree atlas and existing grouped cylinders.
    const angle=(x+z)*.73;
    for(const side of [-1,1]){
      const dx=side*Math.sin(angle)*r*.27,dz=side*Math.cos(angle)*r*.27;
      beam(P([x+.25,z],trunk),P([x+dx,z+dz],r*.49),r*.017,0x827764);
      // The two crowns by Zhiping overhang the walk. Their trunk is
      // already modelled above. Start the sprite at the branching height.
      tree(x+dx,z+dz,r*.118,1.40,x===251.9?trunk:r*.11);
    }
  }

  // Wanying shrine, mapped node 2937042664. The road-facing lean-to and
  // temple sit inland. The photographed openings are not a through route.
  const x=389,z=-4426.7;
  const p=(right,front)=>[x+.82*right+.57*front,z-.57*right+.82*front];
  const block=(a,b,front,y,h,d,ink)=>panel(p(a,front),p(b,front),y,h,d,ink);
  block(-2.45,2.45,-.55,1.08,2.08,2.25,0xaa5447);
  block(-2.52,2.52,-.65,.29,.42,2.32,0x806d5c);
  // The Jan 2026 road-facing photographs show a green tiled pavilion over
  // the centre, with flatter shaded bays and white posts on its two sides.
  // Build the swept eaves and ribbed hips as independent roof surfaces.
  const pavilion=(side,t,rise)=>{
    const along=side%2?2.55:3.08,across=side%2?3.08:2.55;
    const span=along*(1-.91*rise),offset=across*(1-.95*rise);
    const u=(side===0?1:side===2?-1:0)*t*span+(side===1?1:side===3?-1:0)*offset;
    const v=(side===1?-1:side===3?1:0)*t*span+(side===0?1:side===2?-1:0)*offset;
    const height=2.84+1.61*rise*rise+.35*rise+.30*t**4*(1-rise)**2;
    return P(p(u,v-.23),height);
  };
  const roofPoints=[],roofColors=[],tint=new THREE.Color();
  for(let side=0;side<4;side++){
    for(let band=0;band<4;band++)for(let tile=0;tile<10;tile++){
      const t=tile/5-1,u=t+.2,r=band/4,s=r+.25;
      const corners=[pavilion(side,t,r),pavilion(side,u,r),pavilion(side,u,s),pavilion(side,t,s)];
      tint.setHex((band+tile)%3===0?0x69866a:0x577b60).convertSRGBToLinear();
      for(const i of [0,2,1,0,3,2]){
        const v=corners[i];roofPoints.push(v.x,v.y,v.z);roofColors.push(tint.r,tint.g,tint.b);
      }
      beam(corners[0],corners[3],.039,0x718668);
      if(!band)beam(corners[0],corners[1],.081,0x73866a);
      if(!tile)beam(corners[0],corners[3],.092,0x8f997d);
    }
  }
  const roof=new THREE.BufferGeometry();
  roof.setAttribute('position',new THREE.Float32BufferAttribute(roofPoints,3));
  roof.setAttribute('color',new THREE.Float32BufferAttribute(roofColors,3));
  roof.computeVertexNormals();
  group(x,z).add(new THREE.Mesh(roof,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  beam(P(p(-.20,-.23),4.78),P(p(.20,-.23),4.78),.16,0x839776);
  block(-1.05,1.05,.60,1.17,1.46,.11,0x51483a);
  for(const r of [-1.16,1.16])block(r-.11,r+.11,.61,1.10,1.88,.17,0xc15e49);
  for(const edge of [-1,1]){
    for(const front of [-1.68,1.83])for(const r of [2.44,4.18])
      beam(P(p(edge*r,front),.06),P(p(edge*r,front),2.87),.14,0xcac8c1);
    block(edge*2.36,edge*4.37,.08,2.92,.14,3.99,0xa9aaa0);
    block(edge*2.36,edge*4.37,2.04,2.84,.13,.11,0x807f72);
  }
  const apron=[p(-4.55,-2.04),p(4.55,-2.04),p(4.88,4.22),p(-4.72,4.22)];
  slab([...apron,apron[0]],.064,0xb3a99a);
}
