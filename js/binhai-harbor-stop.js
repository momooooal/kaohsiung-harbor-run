// West side of Binhai 2nd Road, looking north. June 2026 road panoramas
// show the dock row, brick apron, shelter and both gaps for parking access.
// The mapped subway tunnel and the opposite-side bus stop are separate.
export const binhaiStopFootprint='-2071,-1535';
const shelter=[-2070.50,-1533.15],dx=.106,dz=-.9944;
const at=(n,e)=>[shelter[0]+dx*n-dz*e,shelter[1]+dz*n+dx*e];
const roofY=e=>2.25+.65*Math.sqrt(Math.max(0,1-(e/.90)**2));
// West edge of way 25356220. The roadway bends toward Linhai Road at the
// north end; the curb and the rack row follow that bend, not a straight grid.
const edge=[[-2066.7,-1474],[-2068,-1493],[-2068.05,-1502.7],[-2066.2,-1519.1],[-2062.9,-1540.6],[-2061,-1549.6],[-2055.6,-1561.2]];
function fromRoad(z,west){
  const i=edge.findIndex((p,j)=>j>0&&p[1]<=z),a=edge[i-1],b=edge[i];
  const t=(z-a[1])/(b[1]-a[1]);
  return [a[0]+t*(b[0]-a[0])-west,z];
}

export function binhaiHarborStop({nearby,key,beam,panel,slab,P}){
  if(!nearby.has(key(...shelter)))return;
  const wall=(n1,n2,e,y,h,w,ink)=>panel(at(n1,e),at(n2,e),y,h,w,ink);
  const rod=(n,e,y,h,r,ink)=>beam(P(at(n,e),y),P(at(n,e),h),r,ink);
  // OSM way 1388687894 covers the seat and frame; the red curved fascia
  // projects over the boarding side. Nothing closes off the passage behind.
  for(let i=0;i<12;i++){
    const u=-Math.PI/2+Math.PI*i/12,v=u+Math.PI/12,left=.9*Math.sin(u),right=.9*Math.sin(v);
    const corners=[at(-1.96,left),at(1.96,left),at(1.96,right),at(-1.96,right)];
    const heights=[roofY(left),roofY(left),roofY(right),roofY(right)];
    slab([...corners,corners[0]],0,i%3===0?0xad443e:0xb94e45,p=>heights[corners.indexOf(p)]);
    for(const n of [-1.96,1.96])
      beam(P(at(n,left),heights[0]),P(at(n,right),heights[2]),.051,0x9c9890);
  }
  for(const e of [-.90,.90])wall(-1.97,1.97,e,2.21,.15,.055,0x9e433b);
  for(const n of [-1.67,1.67]){
    for(const e of [-.52,.43])rod(n,e,.11,roofY(e)-.08,.077,0xa19d91);
    panel(at(n,-.50),at(n,.40),1.00,1.71,.17,0xaaa699);
    panel(at(n,-.46),at(n,.26),.49,.24,.22,0x9c9080);
  }
  wall(-1.64,1.64,-.53,1.57,1.70,.12,0x676b61);
  for(const e of [-.33,-.16,.01,.18])wall(-1.62,1.62,e,.52,.085,.14,0xb5a28a);
  wall(-1.60,1.60,-.35,.91,.34,.10,0xab9b87);
  for(const n of [-1.35,-.42,.51,1.31]){
    const ink=n<0?0x769a90:0xbbb192;
    wall(n-.22,n+.22,-.43,1.78,.55,.025,ink);
  }
  const flag=[-2069.2,-1532.5]; // Stop node 2835097769 on the boarding side.
  beam(P(flag,.10),P(flag,2.20),.045,0x8a8d86);
  panel([flag[0],flag[1]-.14],[flag[0],flag[1]+.14],1.92,.50,.08,0x477281);
  // Unoccupied docks and the freestanding information board remain visible
  // independently of the number of public bikes present on a particular day.
  for(let i=0;i<29;i++){
    const z=-1481.7-i*1.12,p=fromRoad(z,4.94);
    const low=[p[0]-.24,z+.13],top=[p[0]+.19,z-.12];
    beam(P(low,.10),P(top,.72),.086,0xaeb3ab);
    panel([top[0]-.10,top[1]],[top[0]+.10,top[1]],.73,.12,.20,0xc6c8b4);
    panel([p[0]-.36,z],[p[0]+.25,z],.114,.065,.25,0x71776f);
  }
  const board=fromRoad(-1513.7,7.8),xx=board[0],zz=board[1];
  panel([xx,zz-.43],[xx,zz+.43],.27,.37,.55,0x635448);
  panel([xx,zz-.45],[xx,zz+.45],1.26,1.72,.30,0x584e49);
  panel([xx+.16,zz-.34],[xx+.16,zz+.34],1.34,1.03,.055,0xb29766);
  panel([xx,zz-.49],[xx,zz+.49],2.11,.14,.37,0xc09457);
  // Opposite the docks, the first-floor shopfronts are set back behind the
  // awnings. Keep the façade on the surveyed street edge of each existing
  // shell. The gaps between these four properties and the vehicle entries
  // remain open; no services or accessible entrances are inferred.
  const arcade=(start,end,finish,awning,posts)=>{
    const len=Math.hypot(end[0]-start[0],end[1]-start[1]);
    const tangent=[(end[0]-start[0])/len,(end[1]-start[1])/len];
    const p=(n,inset)=>[start[0]+tangent[0]*n-tangent[1]*inset,start[1]+tangent[1]*n+tangent[0]*inset];
    panel(p(0,-.85),p(len,-.85),3.07,.22,1.70,finish);
    if(awning)panel(p(.14,-1.69),p(len-.17,-1.69),2.91,.25,.24,awning);
    for(const f of posts){
      const n=len*f;panel(p(n-.16,-1.26),p(n+.16,-1.26),1.56,2.98,.38,finish);
    }
  };
  arcade([-2056,-1470],[-2056,-1485],0xc0b6a4,0x64876d,[.02,.49,.98]);
  arcade([-2053,-1492],[-2059,-1515],0xc1b4a1,0x5b826a,[.03,.41,.71,.97]);
  arcade([-2049,-1511],[-2049,-1521],0xb3a79b,0x846456,[.04,.52,.96]);
  arcade([-2048,-1531],[-2043,-1539],0xc6bbab,0x9b6e61,[.04,.52,.96]);
}

export function binhaiBrickApron(quad,strip){
  // Crossings of parking aisles 1388687893 / 775991494 stay clear. The
  // apron follows the harbor sidewalk only; neither access gate is a shortcut.
  for(const [south,north] of [[-1474.8,-1516.9],[-1523.4,-1540.9],[-1547.3,-1552.8]]){
    const zs=[south,...edge.map(p=>p[1]).filter(z=>z<south&&z>north),north];
    for(let i=1;i<zs.length;i++){
      const a=zs[i-1],b=zs[i];
      quad(fromRoad(a,3.65),fromRoad(a,10.4),fromRoad(b,3.65),fromRoad(b,10.4),.079,'binhaiBrick');
      strip([fromRoad(a,3.65),fromRoad(b,3.65)],.13,'slabs',.080);
      strip([fromRoad(a,8.62),fromRoad(b,8.62)],.38,'slabs',.080);
    }
  }
}
