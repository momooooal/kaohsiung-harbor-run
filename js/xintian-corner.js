// Zhongshan 2nd Rd / Xintian Rd, southwest corner. The rounded apron and
// its street/building sides follow the NLSC orthophoto. Street View June
// 2026 cameras jGYOTZaWUt7PX0uQ0K51iw, jOnGYl6Arb7ptzm8maVVfA and
// I-nJy1QqHueD310WEejJ3g show grey paving, a red-framed ventilated screen
// with a low hedge, and the red turning kerb. No entrance height surveyed.
const origin=[1175.4,-1261.6],south=[1226.6,-1120.4];
const length=Math.hypot(south[0]-origin[0],south[1]-origin[1]);
const dx=(south[0]-origin[0])/length,dz=(south[1]-origin[1])/length;
const at=(m,street=0)=>[origin[0]+dx*m+dz*street,origin[1]+dz*m-dx*street];
const rows=[
  [[1168.4,-1266.3],[1173.4,-1267.5]],
  [[1168.1,-1264.2],[1178.3,-1266]],
  [[1169.5,-1262.0],[1180.8,-1264.3]],
  [[1173.4,-1257.7],[1182.4,-1261.9]],
  [[1175.1,-1250.3],[1184.8,-1254.6]],
  [[1177.5,-1241.9],[1187.8,-1246.2]],
  [[1179.2,-1236.1],[1189.8,-1240]],
  [at(29,-4.95),at(29,5.75)]
];

export function xintianCornerPaving(line,quad,strip,width){
  // Replace precisely the part of native sidewalk way 1319646089 inside
  // the apron. Both surfaces meet on the same cut, without a second strip.
  if(line[0][0]!==1169.7||line[0][1]!==-1263.6||line[1]?.[0]!==1175.4)return false;
  for(let i=1;i<rows.length;i++)quad(...rows[i-1],...rows[i],.069,'zhongshanPavers');
  strip([at(29),...line.slice(2)],width,'path',.069);
  strip(rows.slice(0,5).map(r=>r[1]),.13,'parkCurbRed',.074);
  return true;
}

export function xintianCornerScreen({nearby,key,panel,beam,P}){
  if(!nearby.has(key(...origin)))return;
  // Two oblique road views intersect near (1182.3,-1248.7). The screen is
  // on the curb side of the through path. Only visible fixed parts are drawn.
  const begin=12.15,end=16.85,side=2.10;
  const face=(a,b,s,h,depth,height,ink)=>panel(at(a,s),at(b,s),h,height,depth,ink);
  face(begin,end,side, .74,.64,1.24,0x81837b);
  for(let s of [side-.335,side+.335]){
    for(let i=0;i<11;i++)face(begin,end,s,.25+i*.094,.035,.030,0xa2a29a);
    face(begin-.04,end+.04,s,1.39,.09,.10,0x92534b);
    for(let i=0;i<=3;i++){
      const pt=at(begin+(end-begin)*i/3,s);
      beam(P(pt,.12),P(pt,1.42),.046,0x8c4942);
    }
  }
  face(begin-.18,end+.18,side+.56,.37,.56,.60,0x7e9053);
  face(begin-.25,end+.25,side+.56,.135,.65,.16,0xada79b);
}
