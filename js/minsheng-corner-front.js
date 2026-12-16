// Building on the east side of Guangfu 3rd St Lane 4 at Minsheng 2nd Rd.
// The June 2026 views H3oBJwVu_BKLhWGMlHq3XA, 5FwicbOFfmfTKv1w7f_StQ
// and 91EZLv_KuHRPK4OnHHApyQ show the front of this building behind a
// paved forecourt. The neighboring parking lot is west of the lane.
export const isMinshengCornerFront=ring=>ring[0][0]===708 && ring[0][1]===-1716.7;

// The infill outline crosses OSM 932299374, an open parking court visible
// in the orthophoto and both June 2026 views across the lane. Clip the
// front of that one shell to the parking lot's back boundary. Keep the
// building section behind the parking spaces.
export function behindMinshengParking(ring){
  if(ring[0][0]!==689||ring[0][1]!==-1707)return ring;
  return [[698.59,-1683.35],...ring.slice(2,5),[714.86,-1688.44]];
}

export function minshengCornerFront(ring,height){
  const origin=ring[0],middle=ring[1],span=Math.hypot(middle[0]-origin[0],middle[1]-origin[1]);
  const dx=(middle[0]-origin[0])/span,dz=(middle[1]-origin[1])/span;
  const at=(s,r,y)=>[origin[0]+s*dx-r*dz,y,origin[1]+s*dz+r*dx];
  const positions=[],colors=[],ink=new THREE.Color();
  const triangle=(a,b,c,tint)=>{
    positions.push(...a,...b,...c);ink.setHex(tint).convertSRGBToLinear();
    for(let i=0;i<3;i++)colors.push(ink.r,ink.g,ink.b);
  };
  const quad=(a,b,c,d,tint)=>{triangle(a,b,c,tint);triangle(a,c,d,tint);};
  const face=(s,t,r,y,h,tint)=>quad(at(s,r,y),at(t,r,y),at(t,r,h),at(s,r,h),tint);
  const stone=0xa78170,brown=0x625149,glass=0x46626a,paving=0xbab3a5;
  const worldToLocal=([x,z])=>[(x-origin[0])*dx+(z-origin[1])*dz,-(x-origin[0])*dz+(z-origin[1])*dx];
  const plan=ring.slice(0,-1).map(worldToLocal);
  // The building retains its mapped curved corner and back. Street views
  // looking along the lane and from Zhonghua show a forecourt before the
  // actual shopfront, and a canopy above the darker western shop.
  const upper=[[.9,2.1],[span,2.1],[22.1,3.3],...plan.slice(3)];
  const shops=[[1.0,4.5],[span,4.5],[21.5,5.45],...plan.slice(3)];
  function shell(outline,low,high,tint){
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length];
      quad(at(...a,low),at(...b,low),at(...b,high),at(...a,high),tint);
    }
  }
  function cap(outline,y,tint){
    const coords=outline.map(p=>new THREE.Vector2(...p));
    for(const face of THREE.ShapeUtils.triangulateShape(coords,[]))triangle(...face.map(i=>at(...outline[i],y)),tint);
  }
  shell(shops,.07,3.5,stone);shell(upper,3.5,height,stone);
  cap(upper,3.5,0xac9b89);cap(upper,height,0xb5afa1);
  // The corner's paved forecourt meets the inner face of the city's public
  // sidewalk. Its raised shop threshold is separate from the through path.
  const apron=[[.05,-.06],[span,-.06],plan[2],plan[3],[21.5,5.45],[span,4.5],[1.0,4.5]];
  cap(apron,.060,paving);
  face(1.0,10.4,4.47,.19,2.91,brown);
  face(1.40,9.95,4.45,.29,2.63,0x5c655e);
  for(const k of [1.4,3.35,5.45,7.7,9.82])face(k,k+.10,4.41,.30,2.67,0xa98e66);
  face(1.32,10.20,4.39,2.19,2.30,0xa98e66);
  quad(at(1.05,2.12,2.85),at(10.63,2.12,2.85),at(10.63,4.45,3.32),at(1.05,4.45,3.32),0x797d68);
  face(1.05,10.63,2.10,2.78,2.89,0x6b725d);
  face(11.2,18.95,4.46,.15,2.97,glass);
  for(const k of [11.36,13.3,15.3,17.0,18.78])face(k,k+.06,4.41,.15,2.95,0x9ca7a4);
  face(11.1,19.0,4.40,2.83,3.46,0xd1cbc1);
  // Only the road-facing openings in the views are detailed; maintain the
  // former height estimate. Dark frames and pink-beige cladding wrap the bend.
  for(let y=4.28;y+1.25<height;y+=2.83){
    for(let s=1.6;s+1.6<span;s+=3.0){
      face(s,s+2.12,2.07,y,y+1.37,glass);
      face(s+.99,s+1.07,2.04,y,y+1.37,0x75675f);
    }
    quad(at(span,2.09,y),at(22.12,3.27,y),at(22.12,3.27,y+1.39),at(span,2.09,y+1.39),glass);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();geometry.computeBoundingBox();
  return geometry;
}
