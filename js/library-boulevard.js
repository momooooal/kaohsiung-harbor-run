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
// OSM 110041387 describes several blocks with one surface tag. Split the
// drawing at the observed vehicle aprons, planted verge and library forecourt.
// Distances run from the gym spur fork; these are scenery, not access ratings.
const frontageSections=[
  // Start, material, extent toward carriageway and toward the adjoining lot.
  [230,'slabs',2.1,1.7],[249,'slabs',2.0,1.6],[258,'grass',1.3,1.3],
  [264,'slabs',1.5,1.6],[275,'grass',1.3,1.3],[293,'slabs',2.6,2.0],
  [304,'slabs',3.2,2.1],[319,'slabs',2.2,1.7],[325,'grass',1.3,1.3],
  [372,'slabs',2.5,2.0],[385,'grass',1.3,1.3],
  [422,'slabs',2.4,1.9],[433,'grass',1.3,1.3],
  [460,'slabs',2.3,1.7],[475,'slabs',1.4,1.9],
  [485,'xinguangGranite',1.4,4.0],[493,'xinguangGranite',1.4,5.1],
  // Wide middle aisle through the planted forecourt, facing the suspended
  // library. Leave the tree beds either side of the central entrance intact.
  [525,'xinguangGranite',1.4,23],[546,'xinguangGranite',1.4,5.1],
  [598,'xinguangGranite',1.4,3.1],[601,'grass',1.3,1.3],
];
export function librarySidewalk(line,width,quad){
  // Shared miters keep the north-to-east turn and all seams closed.
  const stations=[0],sections=[],points=[line[0]],half=width/2;
  for(let i=1;i<line.length;i++)stations.push(stations[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
  const origin=stations[3]-139.0;
  const section=(d,edge)=>{
    if(d<230||d>=601)return [0,edge>=8&&edge<11?'slabs':'grass',half,half];
    return frontageSections.findLast(row=>row[0]<=d);
  };
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],lo=stations[i-1]-origin,hi=stations[i]-origin;
    const cuts=frontageSections.map(row=>row[0]).filter(d=>d>lo&&d<hi);
    let from=lo;
    for(const d of [...cuts,hi]){
      const t=(d-lo)/(hi-lo);
      points.push(d===hi?b:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
      sections.push(section((from+d)/2,i-1));from=d;
    }
  }
  const normal=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],s=Math.hypot(x,z)||1;return [-z/s,x/s];};
  const crossSection=points.map((p,i)=>{
    const a=normal(points[Math.max(0,i-1)],points[Math.max(1,i)]),
      b=normal(points[Math.min(i,points.length-2)],points[Math.min(i+1,points.length-1)]);
    const nx=a[0]+b[0],nz=a[1]+b[1],div=Math.max(.75,nx*b[0]+nz*b[1]);
    return offset=>[p[0]+offset*nx/div,p[1]+offset*nz/div];
  });
  sections.forEach(([,material,road,inland],i)=>{
    const a=crossSection[i],b=crossSection[i+1];
    // North frontage of the library, Xinguang south sidewalk only. The
    // vegetation strip is beside the paved path, not under the runner.
    if(material==='grass'&&points[i][0]>=978.9&&points[i+1][0]<=1319&&points[i][1]<0&&points[i+1][1]<0){
      quad(a(-road),a(-.93),b(-road),b(-.93),.069,'grass');
      quad(a(-.93),a(inland),b(-.93),b(inland),.069,'slabs');
    }else quad(a(-road),a(inland),b(-road),b(inland),.069,material);
  });
}

// The mapped approaches into the library start on this very sidewalk. Let
// the fitted forecourt own their first metres and start each continuation
// exactly at its inner edge, avoiding two coplanar floors in the doorway.
export function trimLibraryApproach(line){
  const [a,b]=line;
  const depth=a[0]===1139.6&&a[1]===-57.4?4:
    a[0]===1185.4&&a[1]===-73?23:a[0]===1247.9&&a[1]===-94.3?3.1:0;
  if(!depth||!b)return line;
  const dx=b[0]-a[0],dz=b[1]-a[1],t=depth/(dx*.327+dz*.945);
  return [[a[0]+dx*t,a[1]+dz*t],...line.slice(1)];
}

// Both arms of the north garden walk are grey paving. Its mapped U-shaped
// path is distinct from the longer path continuing under the library.
export function libraryGardenWalk(line,width,strip){
  const [x,z]=line[0];
  if(x===1165&&z===-66.1){
    strip(line,width,'xinguangGranite',.069);
    return true;
  }
  if(x===1185.4&&z===-73){
    const path=trimLibraryApproach(line);
    strip(path.slice(0,3),width,'xinguangGranite',.069);
    strip(path.slice(2),width,'path',.069);
    return true;
  }
  return false;
}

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
