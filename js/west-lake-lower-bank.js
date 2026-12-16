// Inner peninsula south of the main stair. Source positions are NLSC PHOTO2
// outlines in east/south scene metres. Width and height are model estimates.
// The April 2025 ground panoramas CIABIhAGbyfQgiyI0GfxjEUACT-A,
// CIABIhAGbyfQgiyI0GfxjEUACT8v, CIABIhAGbyfQgiyI0GfxjEUACT83 and
// CIABIhAIN0uG5TlP7mfxjEkAC4rB show the outer white rail and inset planting.
// The OSM route on top of the peninsula still uses the stair and the long bridge.
const sections=[
  [[1317.0,-4737.3],[1323.0,-4735.3]],[[1317.3,-4732.1],[1323.8,-4730.6]],
  [[1318.0,-4726.5],[1323.2,-4726.5]],[[1319.1,-4720.5],[1324.2,-4721.4]],
  [[1321.2,-4715.2],[1325.7,-4717.3]],[[1324.2,-4709.8],[1328.2,-4713.8]],
  [[1328.0,-4705.9],[1331.3,-4710.5]],[[1331.0,-4703.9],[1333.9,-4708.5]],
  [[1334.7,-4701.5],[1337.1,-4705.8]],[[1338.6,-4700.0],[1339.7,-4703.6]],
  [[1343.3,-4699.3],[1343.5,-4702.7]],[[1347.2,-4699.5],[1346.9,-4702.7]],
  [[1351.6,-4700.3],[1351.2,-4703.8]],[[1356.2,-4701.7],[1354.5,-4705.0]],
  [[1360.0,-4703.6],[1357.5,-4706.2]],[[1363.0,-4704.2],[1361.6,-4707.3]],
  [[1365.9,-4703.5],[1366.5,-4706.8]],[[1368.5,-4701.5],[1370.7,-4703.5]],
  [[1370.0,-4698.5],[1372.9,-4700.3]],[[1371.0,-4695.9],[1373.9,-4696.4]],
  [[1370.7,-4693.2],[1374.2,-4693.2]],[[1369.8,-4690.0],[1373.3,-4689.4]],
  [[1368.3,-4685.8],[1371.8,-4684.6]],[[1366.8,-4681.4],[1370.1,-4679.4]],
  [[1364.1,-4676.2],[1367.7,-4673.8]]
];
const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
const centre=pair=>mix(...pair,.5);
// Stone revetment projects into the lake. The water limit is independent of
// both the guard rail and the footpath centre. The north tie point remains
// the original shore beyond the formal stair approach.
const waterEdge=[
  [1349,-4666],[1355.3,-4668.5],[1360,-4673.1],[1364.2,-4680.3],
  [1367.3,-4687.0],[1368.2,-4693.4],[1366.8,-4697.2],[1364.4,-4699.8],
  [1361.9,-4700.0],[1357.9,-4698.6],[1351.5,-4696.4],[1345.5,-4695.8],
  [1340.1,-4695.9],[1334.2,-4697.1],[1328.3,-4700.9],[1324.3,-4704.0],
  [1319.5,-4710.3],[1316.9,-4716.2],[1314.7,-4724.3],[1313.8,-4731.9],
  [1313.6,-4737.6],[1313.6,-4741.4],[1312,-4745]
];
export function westLakeWaterline(ring){
  const start=ring.findIndex(([x,z])=>x===1349&&z===-4666);
  if(start<0)return ring;
  const last=ring.findIndex(([x,z],i)=>i>start&&x===1312&&z===-4745);
  return last<0?ring:[...ring.slice(0,start),...waterEdge,...ring.slice(last+1)];
}

function toeOfBank(p){
  let nearest=null,distance=Infinity;
  for(let i=1;i<waterEdge.length;i++){
    const a=waterEdge[i-1],b=waterEdge[i],dx=b[0]-a[0],dz=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));
    const point=mix(a,b,t),gap=Math.hypot(point[0]-p[0],point[1]-p[1]);
    if(gap<distance){distance=gap;nearest=point;}
  }
  return nearest;
}

export function westLakeLowerPaving(line,west,width,finish,quad,strip){
  const resume=line.findIndex(([x,z],i)=>i>west&&x===1352.2&&z===-4662.4);
  if(resume<0)return false;
  for(let i=1;i<sections.length;i++){
    const [a,b]=sections[i-1],[c,d]=sections[i];
    // Stone between the rail and the visible water edge, including the
    // recessed bay south of the secondary stair. This is outside the path.
    quad(toeOfBank(a),a,toeOfBank(c),c,.035,'gravel');
    quad(a,b,c,d,.069,'slabs');
    // The darker edging is flush with the water-side stone.
    quad(a,mix(a,b,.065),c,mix(c,d,.065),.071,'path');
  }
  // Old centreline runs almost along the water rail. Start at the actual
  // stair apron and blend back to it only at the downstream, untraced end.
  const outer=sections[0][0],inner=sections[0][1],foot=line[west];
  quad([foot[0]-width/2,foot[1]],[foot[0]+width/2,foot[1]],outer,inner,.069,finish);
  strip([centre(sections.at(-1)),...line.slice(resume)],width,finish,.069);
  return true;
}

export function westLakeLowerRail({key,nearby,panel,beam,P}){
  if(!nearby.has(key(...sections[10][0])))return;
  let chain=0,nextPost=.65;
  for(let i=2;i<sections.length;i++){
    const [a,b]=sections[i-1],[c,d]=sections[i],len=Math.hypot(c[0]-a[0],c[1]-a[1]);
    const outward=(p,q,offset)=>{const w=Math.hypot(q[0]-p[0],q[1]-p[1]);
      return [p[0]+(p[0]-q[0])*offset/w,p[1]+(p[1]-q[1])*offset/w];};
    const p=outward(a,b,.07),q=outward(c,d,.07);
    panel(p,q,.104,.12,.24,0x88887e);
    for(const h of [.28,.45,.62,.79,1.05])
      beam(P(p,h),P(q,h),h===1.05?.056:.021,0xd6d9cf);
    while(nextPost<=chain+len){
      const t=(nextPost-chain)/len,base=mix(p,q,t),inside=mix(b,d,t);
      const top=outward(base,inside,.08);
      beam(P(base,.12),P(top,1.04),.047,0xc5ccc2);
      nextPost+=1.98;
    }
    chain+=len;
    // Two planter walls curve away from the walking surface. Keep the
    // opening from the southern secondary stair clear of concrete and hedge.
    if(i>=3&&i<=7||i>=14&&i<=18||i>=22){
      const ib=outward(b,a,.17),id=outward(d,c,.17);
      panel(ib,id,.38,.69,.32,0x97978c);
      const hb=outward(ib,a,.37),hd=outward(id,c,.37);
      panel(hb,hd,.82,.49,.67,0x59684b);
      // An exposed concrete wall stands behind the lower planted rim.
      // Leave the openings at both ends of this curved bed.
      const ub=outward(ib,a,1.52),ud=outward(id,c,1.52);
      panel(ub,ud,.91,1.72,.31,0xa39f91);
    }
  }
}
