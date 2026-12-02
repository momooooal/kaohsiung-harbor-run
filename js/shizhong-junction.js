// Shizhong 1st Rd at Guangfu 2nd St. The three surveyed crossing footways
// locate the kerbs around this bend. Painted extents and widths are approximate.
const roadProfiles={
  '198.9,-1554.5':[[227.7,-1471,9],[243.8,-1424.1,16],[252,-1399.6,18],[253.8,-1393.9,18],[247.3,-1380.2,18],[209.4,-1299.9,9]],
  '253.8,-1393.9:97.3,-1336.3':[[253.8,-1393.9,10],[97.3,-1336.3,6]],
  '253.8,-1393.9:263.7,-1397.4':[[253.8,-1393.9,11],[263.7,-1397.4,11],[288.9,-1406.3,7]]
};
export function shizhongWidths(line,usualWidth){
  const profile=roadProfiles[line[0].join()]||roadProfiles[line[0].join()+':'+line[1]?.join()];
  if(!profile)return null;
  return line.map(([x,z])=>profile.find(p=>p[0]===x&&p[1]===z)?.[2]??usualWidth);
}

// Ground markings sit on the road surface in the existing street batch.
// Stop the centre lines short of each crosswalk; paint never implies a footpath.
export function shizhongPaint(strip){
  const stripe=(a,b,d,width,type)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
    strip([[a[0]-dz*d/n,a[1]+dx*d/n],[b[0]-dz*d/n,b[1]+dx*d/n]],width,type,.064);
  };
  for(const side of [-.14,.14]){
    stripe([244.0,-1423.7],[250.6,-1403.9],side,.11,'yellow');
    stripe([245.4,-1376.2],[223.8,-1330.4],side,.11,'yellow');
  }
  // Stop bars on the inbound halves of this right-hand-traffic intersection.
  stripe([245.4,-1376.2],[253.2,-1372.5],0,.35,'line');
  stripe([250.6,-1403.9],[242.6,-1401.2],0,.35,'line');
}

export function isShizhongJunctionSignal(p){
  return p[0]===253.8&&p[1]===-1393.9;
}

export function shizhongStreetCorner({tree,panel,beam,P,key,nearby}){
  if(!nearby.has(key(254,-1392)))return;
  // Trees stand in the northeast green strip beyond the crossings, beside
  // the school boundary and the Guangfu 2nd St junction.
  for(const [x,z,scale] of [[269,-1408,1.22],[278,-1412,1.15],[275,-1420,1.12],[259,-1420,1.2],[253,-1440,1.18],[249,-1452,1.07]])tree(x,z,scale,1.09);
  // In the dated street views these poles curve over the roadway. Leave
  // the crossing landings open, including the accessible clearance unknowns.
  for(const [foot,elbow,tip] of [[[264.4,-1407.1],[263,-1406.6],[260.4,-1405.7]],[[237.4,-1381.4],[238.6,-1381.9],[240.8,-1382.8]]]){
    beam(P(foot,.1),P(foot,5.6),.112,0x87999a);
    beam(P(foot,5.4),P(elbow,6.12),.095,0x87999a);
    beam(P(elbow,6.12),P(tip,6.32),.078,0x87999a);
    beam(P(tip,6.32),P([tip[0]-.62,tip[1]+.22],6.28),.14,0xa4a6a1);
    // The OSM signal node marks the controlled junction. The photos show
    // its masts at the sides with the lamp heads on arms above traffic.
    const socket=[foot[0]+(tip[0]-foot[0])*.75,foot[1]+(tip[1]-foot[1])*.75];
    beam(P(foot,4.75),P(socket,4.82),.069,0x748e87);
    panel([socket[0]-.65,socket[1]+.18],[socket[0]+.65,socket[1]-.18],4.65,.36,.29,0x3f4f49);
  }
}
