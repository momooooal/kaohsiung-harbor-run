// Kaohsiung Bridge, east end. June 2026 and April 2024 views distinguish
// the western bike strip from the adjacent pedestrian zebra crossing.
export function bridgeCrossingType(line){
  const [x,z]=line[0];
  if((x===82.2&&z===-1196.3)||(x===113.2&&z===-1197.1))return 'diagonal';
  if(x===81.7&&z===-1165.7)return 'cycle';
  return 'zebra';
}

export function drawBridgeCycleStrip(line,strip){
  const edge=offset=>line.map((p,i)=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    return [p[0]-dz*offset/len,p[1]+dx*offset/len];
  });
  for(const s of [-1.30,1.30])strip(edge(s),.10,'line',.085);
}

const signalApproaches=new Set(['73.7,-1176.4','98.5,-1157.7','96.4,-1205.1','121.5,-1188.4']);
export const bridgeSignalApproach=p=>signalApproaches.has(p.join());
export function drawBridgeSignalCorners({nearby,key,beam,panel,P}){
  if(!nearby.has(key(97,-1181)))return;
  // Two bank-side kerbs seen from both ends of the bridge ramp. The four
  // centreline nodes denote controlled approaches, not poles in the street.
  for(const [x,z,direction] of [[78,-1163,1],[77.7,-1197.5,-1]]){
    const foot=[x,z],top=[x,z-direction*1.2],tip=[x,z-direction*5.5];
    beam(P(foot,.1),P(foot,5.4),.113,0x909997);
    beam(P(foot,5.2),P(top,5.75),.091,0x8f9894);
    beam(P(top,5.75),P(tip,5.7),.073,0x8f9894);
    panel([x,z-direction*4.2],tip,5.42,.32,.29,0x404845);
    // Smaller pedestrian housing faces across the perpendicular crossing.
    panel([x+.04,z+.12],[x+.35,z+.12],2.76,.49,.22,0x424745);
  }
}
