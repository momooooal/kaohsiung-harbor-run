// Oct 2024: E6AoMR-CtMP4vnUiaDggpQ, VZ3znPNoaKK8fsSR3VrJhQ,
// jTCs04THtDJyH2qHWrNoow. Independent bearings at the concrete bollard
// are 261.29, 298.31 and 220.47 degrees. Absolute positions are about
// 1–2 m estimates. The Jun 2026 view beyond the cabinet cannot resolve it.
const bollard=[47.19,-1471.71],wayfinder=[47.43,-1469.11],signal=[47.32,-1474.48];
export function landingPlanting(point){
  // The former regularly spaced raised planter crossed this open turn.
  return Math.hypot(point[0]-38.77,point[1]+1467.41)<.9;
}
export function hedongLanding({nearby,key,slab,panel,beam,P,tree}){
  if(!nearby.has(key(...bollard)))return;
  function surface(ring,y,color){slab([...ring,ring[0]],y,color);}
  // Low, unkerbed planting patches on either side of the hard opening.
  // Only model the near gate. The riverside promenade supplies the far end.
  surface([[38.1,-1467.8],[43.1,-1468.3],[47.5,-1469.6],[49,-1464.7],[40.2,-1463.5]],.105,0x9b9672);
  surface([[38.4,-1474.1],[43.2,-1473.5],[47.3,-1473.9],[45.7,-1480.1],[39,-1479.4]],.105,0x938e6e);
  surface([[34.8,-1467.1],[38.1,-1467.8],[43.1,-1468.3],[47.5,-1469.6],[48.5,-1469.7],
    [48.0,-1474.0],[47.3,-1473.9],[43.2,-1473.5],[38.4,-1474.1],[33.2,-1472.8]],.108,0xb4b0a1);
  beam(P(bollard,.108),P(bollard,.61),.16,0x908d80);
  beam(P(bollard,.60),P(bollard,.69),.14,0x949183);
  panel([wayfinder[0]-.09,wayfinder[1]],[wayfinder[0]+.09,wayfinder[1]],1.44,2.68,.13,0xe4e3d9);
  panel([wayfinder[0],wayfinder[1]],[wayfinder[0]-.36,wayfinder[1]+.43],2.74,.15,.11,0xe0ded3);
  beam(P(signal,.105),P(signal,2.89),.058,0xb4aaa0);
  for(const y of [.44,.80,1.16])beam(P(signal,y),P(signal,y+.13),.061,0xb99549);
  panel([signal[0]-.13,signal[1]],[signal[0]+.13,signal[1]],2.74,.46,.16,0x424743);
  for(const [x,z] of [[43.1,-1464.9],[43.5,-1475.6]]){
    const p=[x,z];
    beam(P(p,.105),P(p,3.20),.19,0x786e5e);
    tree(x,z,1.10,1.05);
  }
}
