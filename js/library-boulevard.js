// Along the library frontage, in east/south metres. Twenty-four linked June
// 2026 views follow the side carriageway, not the official running sidewalk.
const start=[1200.5,-88.7],end=[977.5,-9.5];
const length=Math.hypot(end[0]-start[0],end[1]-start[1]);
const dx=(end[0]-start[0])/length,dz=(end[1]-start[1])/length;
const at=(d,s)=>[start[0]+dx*d+dz*s,start[1]+dz*d-dx*s];
const chain=p=>(p[0]-start[0])*dx+(p[1]-start[1])*dz;
const side=p=>(p[0]-start[0])*dz-(p[1]-start[1])*dx;
const clip=x=>Math.min(1,Math.max(0,x));
function weight(d){return Math.min(clip((d+14)/14),clip((length+7-d)/7));}
export function libraryCarriageway(line){
  const left=line[0],right=line.at(-1);
  const service=left[0]===959.1&&left[1]===.6&&right[0]===1328.7;
  const through=left[0]===956.5&&left[1]===-7&&right[0]===1315.2;
  if(!service&&!through)return null;
  const alignment=[],widths=[];
  function insert(p){
    const d=chain(p),s=side(p),w=weight(d);
    alignment.push(at(d,s+((service?.15:-7.65)-s)*w));widths.push(6+((service?4.9:6.65)-6)*w);
  }
  for(let i=0;i<line.length;i++){
    if(i){
      const a=line[i-1],b=line[i],u=chain(a),v=chain(b);
      const cuts=[-14,0,length,length+7].filter(d=>(d-u)*(d-v)<0).map(d=>(d-u)/(v-u)).sort((a,b)=>a-b);
      for(const t of cuts)insert([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
    }
    insert(line[i]);
  }
  return {alignment,widths};
}
export const isLibrarySidewalk=line=>line[0][0]===1196.7&&line[0][1]===109.3;
export const librarySidewalkSurface=edge=>edge>=8&&edge<11?'slabs':'grass';

// Some map rows are inside the carriageway in the June panorama. Preserve
// their longitudinal spacing and place them on the observed planted divider.
const innerTreeRows=[[980.8,-10.3],[1156.3,-73.6]];
const frontageRows=[...innerTreeRows,[981.3,-4.8],[973.9,-19.3],[971.9,-23.1],[1151.6,-81.3],[1151.1,-84.9],[1158.8,-68.1]];
const matches=(a,p)=>a.some(t=>Math.abs(t[0]-p[0])<.55&&Math.abs(t[1]-p[1])<.55);
export const isLibraryFrontageRow=p=>matches(frontageRows,p);
export function libraryTreePosition(row,p){
  const d=chain(p),s=side(p);
  const plantedSide=matches(innerTreeRows,row)?s+(-3.25-s)*weight(d):s;
  // The mapped row has no individual trunk locations. The 2026 crossing
  // and shelter landing are open, with the nearest trees to either side.
  const plantingD=d>81.5&&d<92.5?(d<87?81.5:92.5):d;
  return at(plantingD,plantedSide);
}
export function libraryCrossing(line,strip,quad){
  if(line[0][0]!==1122.6||line[0][1]!==-52)return false;
  const d=chain(line[0]);
  quad(at(d-2.6,-4.32),at(d+2.6,-4.32),at(d-2.6,-2.24),at(d+2.6,-2.24),.068,'slabs');
  quad(at(d-2.5,2.6),at(d+2.5,2.6),at(d-2.5,9.15),at(d+2.5,9.15),.068,'slabs');
  // Zebra bars stop at the refuge and restart beyond it on the main road.
  for(const [a,b] of [[-10.85,-4.37],[-2.24,2.52]]){
    for(let s=a+.1;s+.43<b;s+=.98)strip([at(d-1.50,s),at(d+1.50,s)],.43,'line',.084);
  }
  return true;
}
export function libraryBoulevard({nearby,key,beam,panel,P}){
  if(!nearby.has(key(1106,-55)))return;
  function hedge(a,b,s,width=.82){
    // The clipped shrubs form a low continuous bed, split at openings.
    panel(at(a,s),at(b,s),.16,.23,width+.20,0xa49e8e);
    panel(at(a+.17,s),at(b-.17,s),.48,.53,width,0x719047);
    for(let d=a+.2;d<b-.2;d+=2.5){
      const to=Math.min(d+2.5,b-.18),r=s+.04*Math.sin(d*.73);
      panel(at(d,r),at(to,r),.73+.035*Math.sin(d*.31),.14,width-.13,Math.round(d)%3?0x819c51:0x899f54);
    }
  }
  // The right-hand green divider is interrupted by the pedestrian crossing,
  // its waiting island and the stop. The plaza opens toward the left.
  for(const [a,b] of [[1,76],[104,145],[152,228]])hedge(a,b,-3.25);
  for(const [a,b] of [[32,47],[50,76],[99,139],[159,168],[182,205],[215,229]])hedge(a,b,5.75,.91);
  const stopD=100.1,stopS=-3.25;
  const a=at(stopD-1.7,stopS),b=at(stopD+1.7,stopS);
  panel(a,b,.16,.19,1.68,0xb9b5a7);
  for(const t of [-1.43,1.43]){
    const p=at(stopD+t,stopS-.53);beam(P(p,.23),P(p,2.67),.088,0x879696);
  }
  panel(a,b,2.70,.16,1.60,0x4585a2);
  panel(at(stopD-1.69,stopS+.75),at(stopD+1.69,stopS+.75),2.57,.17,.12,0x426589);
  panel(at(stopD-1.31,stopS-.52),at(stopD+1.31,stopS-.52),1.47,1.74,.085,0xb6c0bc);
  panel(at(stopD-1.17,stopS-.18),at(stopD+1.17,stopS-.18),.53,.095,.45,0x7f8b89);
  const cabinet=83.2;
  panel(at(cabinet-.37,-3.12),at(cabinet+.37,-3.12),.77,1.22,.55,0x768c7d);
  panel(at(cabinet-.42,-3.12),at(cabinet+.42,-3.12),1.40,.07,.61,0x657e75);
  for(const d of [80.2,81.7]){
    const p=at(d,-2.84);beam(P(p,.10),P(p,.83),.059,0xb1aaa0);
  }
}
