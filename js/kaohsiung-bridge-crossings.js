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

// Lower end follows the mapped east-bank walk. The SE bridgehead fans out
// between the parapet and the crossing. NLSC PHOTO2 fixes the outline;
// the on-foot Nov 2025 view S7TU3asFD95Uh0q3h8ZYKQ resolves the grey
// paving and dispersed dark inset blocks under the roadway camera's sightline.
export function bridgeLandingPaving(line,width,strip,quad){
  const last=line.at(-1);
  if(last[0]!==78.9||last[1]!==-1171.7)return false;
  const join=line.findIndex(([x,z])=>x===83.5&&z===-1147.7);
  if(join<1)return false;
  strip(line.slice(0,join+1),width,'brick',.069);
  const axis=line[join],previous=line[join-1],dx=axis[0]-previous[0],dz=axis[1]-previous[1];
  const offset=width/(2*Math.hypot(dx,dz));
  const grade=p=>.069+.071*Math.max(0,Math.min(1,(axis[1]-p[1])/19.5));
  let left=[axis[0]+dz*offset,axis[1]-dx*offset],right=[axis[0]-dz*offset,axis[1]+dx*offset];
  for(const [z,x0,x1] of [[-1154,81.4,84.25],[-1158,80.7,84.2],
    [-1161.9,79.1,84.1],[-1163.3,77.45,83.9],[-1165.2,76.85,83.1],
    [-1167.3,76.5,82.1],[-1171.7,76.53,80.2],[-1173.2,76.54,78.55]]){
    const nextLeft=[x0,z],nextRight=[x1,z];
    quad(left,right,nextLeft,nextRight,grade,'bridgeLanding');
    left=nextLeft;right=nextRight;
  }
  return true;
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
