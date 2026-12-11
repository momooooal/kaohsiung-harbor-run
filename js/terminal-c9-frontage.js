// C9, inland edge of Haibian Road. The June 2026 road panoramas show two
// planted ends and a row of fixed bike docks between them. Furniture height
// and spacing are approximate. Rental bikes themselves are moveable.
// The landmark extract extrudes the two open platform roofs as 9.3 m blocks.
// Match only those footprints. OSM platform ways 487774560/1 and shelter
// roofs 1056803924/5 distinguish the two sides of the railway.
export const terminalRoofKeys=['336,-188','336,-180'];
// Thirteen-storey apartment block across the railway from the whale halls.
// The rounded walking layer and the finer street outline describe one block.
export const haibianArcadeKey='267,-577';
const arcadeRing=[[266.9,-577.2],[280.5,-605.5],[308.1,-592.3],
  [303.1,-580.9],[289.7,-587],[280.9,-569.4],[266.9,-577.2]];
const platforms=[
  [[320.24,-183.77],[320.98,-185.26],[321.68,-186.68],[370.28,-163.07],[369.49,-161.48],[368.85,-160.16]],
  [[324.08,-191.58],[324.76,-192.96],[325.50,-194.47],[374.09,-170.85],[373.48,-169.62],[372.67,-167.96]]
];
const canopies=[
  [[342.20,-178.11],[340.37,-174.40],[358.40,-165.64],[360.23,-169.36]],
  [[342.21,-185.98],[340.39,-182.26],[358.41,-173.51],[360.24,-177.23]]
];
export function terminalC9Frontage({nearby,key,panel,beam,P,tree,slab}) {
  const curb=[386.82,-181.08],end=[328.53,-210.03];
  if(!nearby.has(key(...curb))&&!nearby.has(key(...end)))return;
  const length=Math.hypot(end[0]-curb[0],end[1]-curb[1]);
  const dx=(end[0]-curb[0])/length,dz=(end[1]-curb[1])/length;
  const at=(s,inland)=>[curb[0]+dx*s-dz*inland,curb[1]+dz*s+dx*inland];
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  for(const [i,ring] of platforms.entries()){
    const roof=canopies[i],base=.34,top=3.48;
    slab([...ring,ring[0]],base,0xa4a5a0);
    for(let j=0;j<ring.length;j++)panel(ring[j],ring[(j+1)%ring.length],.19,.3,.09,0x878b88);
    slab([...roof,roof[0]],top,0xe8e6dd);
    for(let j=0;j<roof.length;j++)panel(roof[j],roof[(j+1)%roof.length],top-.09,.18,.12,0xb5bebd);
    // The outer swept white cheek and blue-grey diagonal fins face the
    // street on the inland platform, away from the boarding edge.
    const street=i===1;
    const edge=street?[roof[0],roof[3]]:[roof[1],roof[2]];
    for(let j=0;j<14;j++){
      const t=(j+.5)/14;
      panel(mix(...edge,.24-.20*t),mix(...edge,.68+.24*t),base+(top-base)*t,(top-base)/14+.003,.13,0xe4e5e0);
    }
    for(const u of [.06,.11,.17,.78,.84,.90]){
      const shift=u<.5?-.16:.11;
      beam(P(mix(...edge,u),base+.04),P(mix(...edge,Math.max(0,Math.min(1,u+shift))),top-.1),.075,0x748d98);
    }
    // Leave the platform edge and both ends open. The support pairs lean
    // outwards under the light roof as seen from the opposite sidewalk.
    for(const t of [.09,.48,.91]){
      const a=mix(roof[0],roof[3],t),b=mix(roof[1],roof[2],t);
      const foot=mix(a,b,.5);
      beam(P(foot,base),P(mix(a,b,.12),top-.1),.10,0xa5b0af);
      beam(P(foot,base),P(mix(a,b,.88),top-.1),.10,0xa5b0af);
    }
  }
  for(const [start,finish] of [[0,4.5],[7.2,14.0],[42.0,48.4],[51.8,58.7]]) {
    panel(at(start,.42),at(finish,.42),.16,.22,.71,0x7c8470);
    panel(at(start+.12,.42),at(finish-.12,.42),.44,.47,.64,0x5c8048);
    panel(at(start+.17,.42),at(finish-.17,.42),.65,.07,.61,0x819359);
  }
  for(const s of [5.8,26.7,50.2])tree(...at(s,.49),.59,.69);
  for(const [start,count] of [[14.8,8],[28.0,9]])for(let i=0;i<count;i++){
    const s=start+i*1.35;
    panel(at(s-.22,.36),at(s+.22,.36),.12,.12,.65,0x747b7c);
    beam(P(at(s,.21),.13),P(at(s,.43),.78),.082,0xc0c7c5);
    panel(at(s-.14,.45),at(s+.14,.45),.75,.17,.23,0x728c8e);
    panel(at(s-.10,.48),at(s+.10,.48),.85,.04,.15,0x404e51);
  }
}

// June 2026, street-level views 7YUfDrbpcnzXUb6wPUi7LQ and rrsHmJIZQlmElVeC-S7mOA.
// Preserve the mapped 13 floors. Only the observed road elevation gets the
// brick tile, storefront recess and column line; no invented shop names.
export function haibianArcade({nearby,key,panel,slab}) {
  const [a,b]=arcadeRing;
  if(!nearby.has(key(...a)))return;
  const height=40.95,soffit=3.55,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const at=(d,inset=0)=>[a[0]+(dx*d-dz*inset)/length,a[1]+(dz*d+dx*inset)/length];
  const wall=(start,end,inset,y,h,width,color)=>panel(at(start,inset),at(end,inset),y,h,width,color);
  slab(arcadeRing,soffit,0xb6a99e);
  slab(arcadeRing,height,0x988e88);
  for(let i=1;i<arcadeRing.length-1;i++)panel(arcadeRing[i],arcadeRing[i+1],height/2,height,.16,0xb4988e);
  wall(0,length,0,(height+soffit)/2,height-soffit,.14,0xb69589);
  wall(.10,length-.10,2.65,soffit/2,soffit,.12,0x414643);
  for(const d of [.45,7.1,14.4,22.7,length-.48]){
    wall(d-.38,d+.38,.30,soffit/2,soffit,.65,0x947b72);
    wall(d-.42,d+.42,.28,.33,.53,.7,0x77716a);
  }
  for(const [s,e,color] of [[1.1,6.3,0x637e88],[15.1,20.2,0xaf5875],[20.5,22,0x548796]]){
    wall(s,e,-.12,3.78,.63,.13,color);
  }
  const floor=(height-soffit)/12;
  for(let level=0;level<12;level++){
    const sill=soffit+level*floor+.52;
    for(const [start,end] of [[.74,5.1],[6.12,9.87],[11.52,15.02],[16.1,19.65],[21.38,25.15],[26.49,length-.86]]){
      wall(start,end,-.09,sill+.70,1.36,.08,level%3===1?0x718989:0x84938f);
      wall((start+end)/2-.035,(start+end)/2+.035,-.15,sill+.7,1.36,.06,0xacaba2);
    }
    wall(0,length,-.08,sill-.08,.09,.17,0x998477);
  }
}
