// Minsheng 2nd Rd, south side between Hedong and Shizhong. Street View
// June 2026: 14vDyXZf6V76MfvbNyXOpw, then east to 81Rh9VD6g0NBwofMEztOZA
// and west to p4Jo7Bptb-VW-xOhFFdmLw. Both directions show the column line.
// The four OSM outlines are roofs. Shops sit behind a covered footway.
// Setbacks and column dimensions are visual estimates.
const fronts=new Map([
  ['93,-1496',{wall:0xa67666,pier:0xa67566,canopy:0x8d6357,bays:4}],
  ['114,-1504',{wall:0xb28e72,pier:0xa37965,canopy:0xb09a77,bays:3}],
  ['130,-1510',{wall:0xb7afa0,pier:0xb4aba0,canopy:0x566f8a,bays:4}],
  ['155,-1518',{wall:0xb6b9b1,pier:0xb2b2a7,canopy:0x687375,bays:4}]
]);
export const hedongFrontage=ring=>fronts.get(ring[0].map(Math.round).join());

export function hedongShophouse(ring,height,profile){
  const [a,b,c,d]=ring,positions=[],colors=[],ink=new THREE.Color();
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/length,uz=(b[1]-a[1])/length;
  const local=(m,inset)=>[a[0]+ux*m-uz*inset,a[1]+uz*m+ux*inset];
  const vertex=(p,h)=>[p[0],h,p[1]];
  function quad(p,q,r,s,color){
    positions.push(...p,...q,...r,...p,...r,...s);ink.setHex(color).convertSRGBToLinear();
    for(let j=0;j<6;j++)colors.push(ink.r,ink.g,ink.b);
  }
  function wall(p,q,low,top,color){quad(vertex(p,low),vertex(q,low),vertex(q,top),vertex(p,top),color);}
  const strip=(from,to,depth,low,top,color)=>wall(local(from,depth),local(to,depth),low,top,color);
  const soffit=3.55,shopDepth=3.75,frontWall=profile.wall;
  for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])wall(p,q,soffit,height,frontWall);
  quad(vertex(a,height),vertex(b,height),vertex(c,height),vertex(d,height),0xacaa9c);
  quad(vertex(a,soffit),vertex(b,soffit),vertex(local(length,shopDepth),soffit),vertex(local(0,shopDepth),soffit),0xaaa18f);
  wall(c,d,.07,soffit,frontWall);wall(local(length,shopDepth),c,.07,soffit,frontWall);
  wall(d,local(0,shopDepth),.07,soffit,frontWall);
  strip(0,length,shopDepth,.07,soffit,0x776f61);
  for(let i=0;i<profile.bays;i++){
    const start=i*length/profile.bays,end=(i+1)*length/profile.bays;
    const left=local(start+.10,-.08),right=local(start+.52,-.08),backRight=local(start+.52,.38),backLeft=local(start+.10,.38);
    for(const [p,q] of [[left,right],[right,backRight],[backRight,backLeft],[backLeft,left]])wall(p,q,.07,soffit,profile.pier);
    strip(start+.35,end-.28,shopDepth-.03,.22,2.74,0x505e5f);
    strip((start+end)/2-.05,(start+end)/2+.05,shopDepth-.055,.22,2.76,0xa4a597);
    strip(start+.35,end-.28,shopDepth-.055,2.70,3.17,profile.canopy);
    for(let y=4.25;y+1.65<height;y+=2.9){
      strip(start+.54,end-.44,-.035,y,y+1.65,0x5f7275);
      strip((start+end)/2-.06,(start+end)/2+.06,-.06,y,y+1.65,profile.pier);
      strip(start+.44,end-.36,-.065,y-.12,y,0xb1aa99);
    }
  }
  strip(0,length,-.12,soffit-.14,soffit+.40,profile.canopy);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  return geometry;
}
