import {streetPalms} from './street-palms.js';

// Zhonghua 3rd, east service road looking south and back, Jun 2026.
// XOjEV87c7ZXnVeg9EkTWBw → 97qRbLSEjfCPGJ2ALCV89Q → 8Zoj6kjnpYeQB_R-FX_Q0g
// → by3yqUCRaV4ToEKVDOaOHA → lOnNv_k2Zx4lqraeR6QEqw → -1IUecQJ1zMPIidS8ms2WQ
// → z4VYV8UpIVxoUQZE-Mterw → uh-w75n30OMrlYUsL2dqFQ → N1hq8D4NSAQIIMlqoAa1Hw.
// Never use the bus island/platform as the runner's sidewalk.
const avenue=[[853.7,-1512.3],[876.4,-1445.3]];
const bend=[[876.4,-1445.3],[876.8,-1440.5],[875,-1435.8],[877.6,-1433],
  [888.4,-1434.3],[896.7,-1433.3],[906.3,-1430.7],[915.8,-1427.1],
  [922.1,-1423.8],[931,-1415.8],[935.3,-1411.4],[940.2,-1404.9]];
const kerb=[[884,-1426.7],[896.8,-1424.8],[907.4,-1421.3],[916,-1417.7],
  [925.6,-1413.1],[932.8,-1407.7],[937.1,-1403.6]];
const towne=[[940.2,-1404.9],[1002.91,-1426.9]];
const zone=(a,b)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  return (s,d)=>[a[0]+(s*dx-d*dz)/len,a[1]+(s*dz+d*dx)/len];
};
const north=zone(...avenue),east=zone(...towne);
const island=zone([839.4,-1505.5],[861.4,-1445.2]);
const palms=[[908.5,-1422.2,7.9],[913.1,-1420.3,8.4],[917.7,-1418.3,7.6],
  [921.7,-1416.2,8.2],[925.9,-1413.8,7.4]];
const panels=[[888.2,-1428.5],[895.7,-1427.5],[903.1,-1425.6]];
const railStart=43;
export const curbPlantEnd=railStart;
// Louvres follow the kerb beside the first tree, not the middle of the
// pale square paving at the park entrance. The others turn with the slip road.
const vents=[[north(-.9,4.25),north(.1,4.25)],[[884.4,-1429.1],[888,-1428.4]],[[933.3,-1408.9],[935,-1407]]];
export const cornerFixtures=[...panels,...palms,...vents.map(([p])=>p),
  [873.4,-1437.9],[938.8,-1402.6],[952,-1415],[980,-1425.7]];
// The generic three-storey default is inconsistent with the low glazed
// park pavilion. Keep its mapped outline and actual entrance setback.
export const pavilion=ring=>ring[0][0]===926.1&&ring[0][1]===-1498.4;
export function edgeShell(entry){
  return pavilion(entry[1])?[4.65,...entry.slice(1)]:entry;
}

export function southwestGround({strip,quad}){
  // Keep the original crossing cut-outs at the minor road and the end of
  // the turn. The shelter for route n1305101272 sits on a separate island.
  strip([north(-10,1),north(66,1),north(70,1)],7.2,'slabs',.072);
  strip([north(-9,4.7),north(68,4.7)],.21,'slabs',.085);
  for(const d of [0,4.4,9.1,14,18.8,23.4,28.1,32.8,37.4,42,46.6,51.4,56.2,61.1,65.8])
    strip([north(d,-2.55),north(d,4.43)],.13,'path',.075);
  for(const [start,end] of [[1,17],[21,36],[44,60]]){
    for(let s=start;s<end;s+=1.15)strip([north(s,4.83),north(s+.6,6.46)],.066,'line',.059);
    strip([north(start,6.5),north(end,6.5)],.104,'line',.059);
  }
  strip([island(railStart,-.01),island(72,-.01)],2.41,'slabs',.144);
  strip(bend,[5,5,4,5.2,7.2,8.5,8.9,9,8,6.1,4.4,4.1],'slabs',.073);
  strip(kerb,.19,'slabs',.085);
  strip([east(.1,.6),east(68,.6)],7.1,'brick',.072);
  for(let s=4;s<68;s+=5.5)
    strip([east(s,-2.94),east(s,4)],.14,'slabs',.076);
  for(const s of [-2.07,2.1])strip([east(0,s),east(66,s)],.22,'slabs',.076);
  // Stone forecourt, grass on either side. This is not a path to the lake.
  quad([904,-1432],[924,-1422],[915,-1459],[941,-1448],.062,'slabs');
  strip([[879.7,-1435.7],[895,-1438],[901,-1437.7],[911,-1433.6]],3.7,'slabs',.066);
  for(let s=0;s<6;s++)strip([[908+s*3,-1431+s*1.5],[917+s*3,-1453+s*1.5]],.24,'slabs',.067);
}

function waitingIsland({panel,beam,P}){
  const bar=(a,b,d,y,h,w,c)=>panel(island(a,d),island(b,d),y,h,w,c);
  for(const s of [43,45,47,49,51,53,55,57,59,61,63,65,67,69,71])
    beam(P(island(s,-1.05),.15),P(island(s,-.97),1.15),.048,0x99a2a1);
  for(const y of [.36,.59,.86,1.15])
    bar(43,71,-1.02,y,.055,.056,0xb6bdbb);
  bar(62.5,67.7,0,2.72,.14,2.26,0x566860);
  bar(62.44,67.76,-1.08,2.69,.23,.174,0x346853);
  for(const s of [62.53,63.51,64.64,65.68,67.55]){
    bar(s-.13,s+.13,-.86,1.46,2.64,.24,0x65463e);
    bar(s-.084,s+.084,-.99,1.46,2.64,.03,0x80564a);
  }
  bar(62.49,62.63,-.08,1.47,2.48,1.61,0x445953);
  bar(62.63,62.67,-.08,1.51,1.78,1.29,0xcacbcc);
  bar(64.21,66.68,-.57,.55,.11,.55,0x8e8e7e);
  for(const d of [64.43,66.45])bar(d,d+.1,-.57,.33,.4,.34,0x71716b);
  for(const d of [10,40]){
    const here=(l,h)=>P(island(d,l),h);
    beam(here(0,.15),here(0,8.4),.11,0xdddcd3);
    for(const side of [-1,1]){
      beam(here(0,7.88),here(side*1.78,8.42),.06,0xdddcd3);
      beam(here(side*1.75,8.42),here(side*2.57,8.46),.114,0xb8c2c7);
    }
  }
}

// Turning lane from west: Apr 2024 J3w9rz8p1OtSA6kmibomyQ →
// 76vRsBL7HZAp8uvJb0SKTg → 9iMikiyLtifeRB71DeDK4A → RvdLVoqNQKjZt7rCfDr5Jw
// → P3Ck6N9yHHitXYDX2Zai8w → -des2UhlKMNM_hqlJ4miNQ.
// Jun 2026 views N1hq8D4NSAQIIMlqoAa1Hw and cxg3lIoYF3HHl0PMIdY2Mw
// → 80c1T3RVWULS6HaJVObrog → ITYDtkrkGT8yF_ijNtDqEw show the same
// fixed tall fins, arch and interrupted planting. Omit temporary banners.
function gallery({panel,beam,P,group,key}){
  const crowns=streetPalms({key,group,beam,P},'五福轉角棕櫚');
  for(const [x,z,h] of palms)crowns.add([x,z],h);
  crowns.finish();
  for(const [x,z] of panels){
    const a=zone([x,z],[x+3,z+1]);
    panel(a(-.37,0),a(.37,0),2.74,5.38,.56,0x343f44);
    for(const [y,h,color] of [[.93,1.4,0x758640],[2.18,1.05,0x287195],[3.4,1.21,0xa4b99f],[4.6,1.1,0xdc8644]])
      for(const side of [-.286,.286])panel(a(-.32,side),a(.32,side),y,h,.04,color);
  }
  for(const [p,q] of vents){
    const h=zone(p,q);
    panel(h(-1,0),h(1,0),.81,1.48,1,0x404e4c);
    for(let i=0;i<10;i++)for(const s of [-1,1])
      panel(h(-1.16,s*.63),h(1.16,s*.63),.24+i*.155,.051,.11,0x8e9995);
  }
  // The curved truss and coloured partition stand inside the park, off
  // the route. Keep the opening between the panels at the covered court.
  const a=zone([967,-1420.1],[997,-1431.7]);
  const rib=(t,s)=>a(12.6*Math.cos(t),-8.2+s);
  const arch=(i,s)=>P(rib(Math.PI*i/20,s),.13+8.57*Math.sin(Math.PI*i/20));
  const skin=[];
  for(let i=0;i<20;i++){
    for(const s of [-.57,.57])beam(arch(i,s),arch(i+1,s),.105,0xe7e6d9);
    beam(arch(i,i%2?.57:-.57),arch(i+1,i%2?-.57:.57),.068,0xe7e6d9);
    if(i>3&&i<16){
      const v=(j,q)=>[...rib(Math.PI*j/20,q),.11+8.57*Math.sin(Math.PI*j/20)];
      for(const [x,z,y] of [v(i,0),v(i+1,0),v(i,-7.4),v(i+1,0),v(i+1,-7.4),v(i,-7.4)])
        skin.push(x,y,z);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(skin,3));
  geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0xe8e1cf,side:THREE.DoubleSide}));
  mesh.name='城市光廊西側棚架';
  group(...a(0,0)).add(mesh);
  for(const [start,end,color] of [[-18,-13,0x8a9384],[-13,-8,0x416676],[-5.8,-.1,0x809783],[0,4.25,0x516962],[4.42,8.8,0x629393]]){
    panel(a(start,.02),a(end,.02),1.32,2.45,.21,color);
    for(const t of [start,end])panel(a(t,0),a(t+.11,0),1.34,2.58,.26,0x485c58);
  }
}

function glazedFront({panel,beam,P}){
  const a=zone([914.4,-1471.4],[937.9,-1459.3]);
  // Forecourt side of the same footprint, facing the row of palms.
  panel(a(-1,1),a(27.2,1),4.17,.39,2.81,0xc4c3b7);
  panel(a(-1,2.42),a(27.2,2.42),4.48,.18,.13,0x7b8279);
  for(let i=0;i<10;i++){
    const d=i*2.62;
    panel(a(d,.14),a(d+2.62,.14),2.06,3.74,.24,0x394e49);
    panel(a(d,.28),a(d+.16,.28),2.06,3.74,.18,0xbab8aa);
    panel(a(d,.28),a(d+2.62,.28),3.54,.16,.13,0x888e87);
    if(i%2===0)beam(P(a(d,1.96),.08),P(a(d,1.96),4.08),.107,0xcacabe);
  }
}

export function southwestFeatures(ctx){
  const {nearby,key,panel,beam,P,tree}=ctx;
  if(!nearby.has(key(875,-1436)))return;
  waitingIsland(ctx);
  glazedFront(ctx);
  gallery(ctx);
  // Both edges of the walk have trees. At the crossing to the north,
  // keep the signal landing and the path to the public lawn open.
  for(const [s,q,k] of [[-3,3.68,1.3],[6.5,3.62,1.22],[16.3,4,1.32],
    [23.7,3.76,1.28],[34.5,3.6,1.34],[43.9,4,1.37],[55.4,3.7,1.16],[64,4,1.33],
    [6.4,-5.6,1.28],[17.8,-4.3,1.34],[29.5,-4,1.21],[37.5,-4.7,1.38],
    [53,-5.2,1.26],[67.6,-3.8,1.18]]){
    const p=north(s,q);
    tree(...p,k,1.24);
    panel(north(s-.81,q),north(s+.81,q),.078,.021,1.62,0x726044);
  }
  for(const [x,z,h] of [[881,-1438.6,1.3],[887.4,-1441,1.35],[901.4,-1444,1.22],
    [884,-1457,1.38],[895.7,-1450.1,1.36],[889.1,-1480,1.28],[877,-1492,1.31],
    [916.3,-1433.1,1.19],[937.6,-1415.5,1.26],[941.6,-1410.2,1.16],
    [952,-1415,1.29],[965.2,-1422.3,1.22],[980,-1425.7,1.4],[993,-1428,1.24]])
    tree(x,z,h,1.18);
  for(const [s,d] of [[2,16],[44,61]])panel(north(s,-7.4),north(d,-7.4),.43,.75,1.46,0x638046);
  for(const [a,b] of [[[886,-1427.8],[901.8,-1425.1]],[[915,-1419.7],[927,-1413.5]],
    [east(2,5.36),east(10.4,5.36)],[east(13.1,5.36),east(21,5.36)]]){
    panel(a,b,.32,.52,1.15,0x697939);
  }
  for(const [x,z] of [[873.4,-1437.9],[938.8,-1402.6]]){
    const post=y=>P([x,z],y);
    beam(post(.04),post(4.85),.095,0x888e8c);
    for(let j=0;j<5;j++)beam(post(.13+j*.31),post(.282+j*.31),.103,0xe6b645);
    panel([x-.17,z],[x+.17,z],2.71,.75,.38,0x303732);
  }
  for(const d of [12,35,57]){
    const a=t=>north(d+t,3.71);
    beam(P(a(0),.08),P(a(0),6.4),.082,0xd4d2c6);
    beam(P(a(0),6.07),P(a(1.45),6.53),.057,0xd4d2c6);
    beam(P(a(1.45),6.51),P(a(2.07),6.52),.126,0x696d62);
  }
}
