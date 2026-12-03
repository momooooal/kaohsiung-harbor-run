// Binhai 2nd Rd, east side. NLMA SIDEWALK_202606 polygons 10797/10995
// and NLSC PHOTO2 fix the street edge. Google Street View (June 2026
// ms67dFT5ULNgpAnSDDOZTA, CBzUD5FwTTb0eghQUESE9g; November 2025
// F55r79tJRKVFvg9o4YOPUA, 3dsefvv150cK4ZoUcVOb3Q) distinguishes the
// painted approach, recessed shops, triangular parking lot and brick walk.
// The eastern/back edges of all four existing buildings are retained.
const footprints=new Map([
  ['-2039,-1099',[[-2034.2,-1099.3],[-2022,-1100],[-2024,-1122],[-2034.9,-1121.2]]],
  ['-2040,-1124',[[-2033.4,-1123.7],[-2023,-1124],[-2010,-1143],[-2027,-1154],[-2032.7,-1134.2],[-2033.6,-1130.1]]],
  ['-2032,-1194',[[-2032,-1194],[-2032,-1213],[-2038.6,-1212.4],[-2037.7,-1193.2]]],
  ['-2045,-1222',[[-2039.5,-1222.3],[-2020,-1223],[-2020,-1215],[-2039.1,-1213.5]]]
]);
const tenthMetreCorners=new Map([['-2040,-1123','-2040,-1124'],['-2044,-1222','-2045,-1222']]);
export function binhaiStreetShell(record){
  const key=record[1][0].map(Math.round).join();
  const corrected=footprints.get(tenthMetreCorners.get(key)??key);
  return corrected?[record[0],corrected,...record.slice(2)]:record;
}

// Longitude varies through the rounded south corner. Keep the red curb at
// the carriageway edge and the shop doors behind the sidewalk. Rows are
// [south coordinate, street edge, landward edge] in scene metres.
const painted=[
  [-1087.9,-2036.67,-2035.80],[-1092,-2036.71,-2035.45],
  [-1102,-2037.04,-2035.84],[-1119.3,-2037.55,-2036.37],
  [-1121.6,-2037.45,-2036.38]
];
const brick=[
  [-1143.1,-2039.83,-2038.52],[-1145.3,-2040.36,-2037.11],
  [-1152,-2040.88,-2037.29],[-1168,-2041.73,-2038.11],
  [-1212,-2043.86,-2040.35],[-1260,-2046.14,-2042.78],
  [-1264,-2046.18,-2042.99],[-1267.3,-2045.84,-2043.18],
  [-1269.3,-2044.85,-2043.1]
];
const junction=[
  [-1121.6,-2037.45,-2035.52],[-1124.3,-2037.23,-2034.23],
  [-1128.9,-2037.58,-2034.46],[-1133.2,-2038.25,-2034.4],
  [-1134.7,-2038.17,-2035.81]
];
// West quay, from the Gunan crossing to the existing dock/shelter apron.
// The sidewalk inventory's street edge curves around the loading bays. The
// NLSC orthophoto separates red brick, the grey driveway and the northern brick.
const quayRows=[
  [-1264.6,-2064.6,-2057.3],[-1277,-2065.5,-2059.6],[-1292,-2066.2,-2060.3],
  [-1302,-2066.7,-2059.4],[-1317,-2067.4,-2057.5],[-1332,-2068.1,-2056.8],
  [-1347,-2068.8,-2057.6],[-1367,-2069.8,-2060.5],[-1382,-2070.5,-2062.9],
  [-1394,-2071.1,-2063.5],[-1407,-2071.8,-2062.8],[-1427,-2072.7,-2062.3],
  [-1437,-2073.2,-2063.4],[-1452,-2073.9,-2066],[-1467,-2074.7,-2068.7],
  [-1474.8,-2075.1,-2069.6]
];
export function binhaiEastGround(quad,strip){
  for(const [rows,material] of [[painted,'binhaiPaint'],[junction,'slabs'],[brick,'binhaiBrick']]){
    for(let i=1;i<rows.length;i++){
      const [z0,l0,r0]=rows[i-1],[z1,l1,r1]=rows[i];
      quad([l0,z0],[r0,z0],[l1,z1],[r1,z1],.087,material);
      strip([[l0,z0],[l1,z1]],.105,'parkCurbRed',.089);
    }
  }
  for(let i=1;i<quayRows.length;i++){
    const [z0,l0,r0]=quayRows[i-1],[z1,l1,r1]=quayRows[i];
    const driveway=z0<=-1394&&z0>-1437;
    quad([l0,z0],[r0,z0],[l1,z1],[r1,z1],.075,driveway?'slabs':'binhaiBrick');
  }
  const crossings=[
    [[-2047.15,-1081.5],[-2035.35,-1085.68],3.4],
    [[-2037.45,-1134.35],[-2038.46,-1143.47],2.5],
    [[-2044.9,-1265.23],[-2057.94,-1264.71],3.0]
  ];
  for(const [a,b,width] of crossings){
    strip([a,b],width,'binhaiPaint',.093);
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const n=Math.max(2,Math.round(length/1.12));
    const at=t=>[a[0]+t*dx,a[1]+t*dz];
    for(let j=0;j<n;j++)strip([at((j+.18)/n),at((j+.63)/n)],width,'line',.097);
  }
}

// Red barrel-roof harbor pavilion. Compare the NLSC roof corners with
// 2024-08 views EDUl0QnV_2tciDvHMcCjjA and 8eChvj6ZaiSA5rH7-IWo0A.
// The landward lane remains outside the supports. Heights are visual estimates.
export function binhaiQuayPavilion({nearby,key,panel,beam,P,slab}){
  if(!nearby.has(key(-2065,-1337)))return;
  const run=19.0,width=4.95;
  const site=(n,e)=>[-2067.45-.058*n+.998*e,-1327.30-.998*n-.058*e];
  const cross=e=>3.12+1.02*Math.sqrt(Math.max(0,1-(2*e/width-1)**2));
  for(let i=0;i<12;i++){
    const e0=width*i/12,e1=width*(i+1)/12;
    const corners=[site(0,e0),site(run,e0),site(run,e1),site(0,e1)];
    slab([...corners,corners[0]],0,i===0||i===11?0x96524b:0xb36c62,
      p=>corners.indexOf(p)<2?cross(e0):cross(e1));
  }
  const pad=[site(-.48,-.27),site(run+.48,-.27),site(run+.48,width+.27),site(-.48,width+.27)];
  slab([...pad,pad[0]],.083,0xaaa99e);
  for(const e of [.32,width-.32]){
    panel(site(0,e),site(run,e),3.12,.16,.14,0x8f8e85);
    for(const n of [.5,6.5,12.5,18.5]){
      beam(P(site(n,e),.09),P(site(n,e),3.1),.21,0xcbc6b6);
      beam(P(site(n,e),.09),P(site(n,e),.8),.25,0xacada3);
    }
  }
}
