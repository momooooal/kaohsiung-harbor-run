// Additional layers seen looking out from both levels of the heart walk.
// KHH Travel aerial 18372 and ground views 18373, 18375, 14101: broad
// open lawns along the inner loop, groups of shrubs, small white lighting,
// and individual trees in the tiled forecourts. Nov 2025 Bo'ai and Jan
// 2026 Xinde views set the crossing context. Heights and spacing estimated.
// All positions are metres east/south. Scenery only.
import {eastSurface} from './east-lake.js';

const between=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const gray=0xb9b7a8,metal=0x8f9994,ivory=0xe2e1d8;

export function lakeFringe(kit){
  if(!kit.nearby.has(kit.key(1385,-4751)))return;
  const plants=foliage(kit);
  westApproach(kit,plants);
  southBank(kit,plants);
  eastLanding(kit,plants);
  roofDetails(kit);
  xindeBanks(kit,plants);
  plants.finish();
}

// Small rounded clumps and bent leaves, sharing a coloured mesh per
// spatial cell. No alpha cards, extra texture loads, or per-leaf draws.
function foliage({key,nearby,group}){
  let seed=25719;
  function rnd(){
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  const cells=new Map(),tint=new THREE.Color();
  const palettes=[
    [0x617b3e,0x586d39,0x6f843e,0x839447],
    [0x425d39,0x597240,0x69814c,0x648941],
    [0x6a752a,0x819038,0x9aa643,0x8fa848]
  ];
  function bush([x,z],rad,base,h,palette){
    const id=key(x,z);
    if(!nearby.has(id))return;
    if(!cells.has(id))cells.set(id,{x,z,pos:[],rgb:[]});
    const {pos,rgb}=cells.get(id);
    const inks=palettes[palette];
    const face=(a,b,c,light)=>{
      tint.setHex(inks[Math.floor(rnd()*4)]).convertSRGBToLinear();
      for(const v of [a,b,c]){
        pos.push(...v);
        const k=light*(.65+.38*(v[1]-base)/h);
        rgb.push(k*tint.r,k*tint.g,k*tint.b);
      }
    };
    const spin=rnd()*6.28;
    const at=(t,r,f)=>[x+Math.cos(t)*rad*r,base+h*f,z+Math.sin(t)*rad*r];
    const peak=at(spin,.17,.97);
    // The far bank is seen across the water. Cull its fine tips in the
    // mesh itself instead of paying for an extra dynamic LOD pass.
    const distant=(z< -4780&&(x<1360||x>1450))||x>1475||z> -4651&&x<1237;
    const sides=distant?5:6;
    const low=[],mid=[],top=[];
    for(let k=0;k<sides;k++){
      const t=spin+k*Math.PI*2/sides;
      low.push(at(t,.84,-.035));
      mid.push(at(t+.19,.99+rnd()*.16,.53+rnd()*.13));
      top.push(at(t,.58+rnd()*.17,.81+rnd()*.21));
    }
    for(let k=0;k<sides;k++){
      const j=(k+1)%sides;
      if(distant){
        face(low[k],low[j],mid[k],.64);face(mid[k],low[j],mid[j],.82);
        face(mid[k],mid[j],peak,1);
        continue;
      }
      face(low[k],low[j],mid[k],.64);face(mid[k],low[j],mid[j],.80);
      face(mid[k],mid[j],top[k],.87);face(top[k],mid[j],top[j],1);
      face(top[k],top[j],peak,1.06);
      const t=spin+k*Math.PI*2/sides;
      // Projecting leaf clusters break up the silhouette along the top.
      face(at(t,.31,.76),at(t+.35,.65,.71),at(t+.19,.82+rnd()*.46,.91+rnd()*.32),1.27);
    }
  }
  function bed(a,b,rise=.68,width=.55,base=.038,palette=0){
    const n=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/(1.51*width)));
    for(let i=0;i<n;i++){
      const p=between(a,b,(i+.48)/n);
      bush(p,width*(.88+.26*rnd()),base,rise*(.83+.32*rnd()),palette);
    }
  }
  function finish(){
    for(const {x,z,pos,rgb} of cells.values()){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      geo.computeVertexNormals();
      const shrub=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
      shrub.name='愛河之心・雙湖岸邊植栽';
      group(x,z).add(shrub);
    }
  }
  return {bed,finish};
}

function lamps({panel,P,beam},points){
  for(const [x,z,h=3.54,base=.042] of points){
    const p=[x,z];
    beam(P(p,base),P(p,base+.31),.111,metal);
    beam(P(p,base+.28),P(p,base+h),.053,ivory);
    panel([x-.3,z],[x+.57,z],base+h,.081,.365,ivory);
    panel([x-.22,z],[x+.44,z],base+h-.069,.062,.248,0xd4d3bf);
  }
}

// Looking south from the bridge, keep the flyover visible through the
// open strip. Cap the existing kerb planting, leave the crossings open.
function westApproach(kit,{bed}){
  const {beam,P,panel,tree}=kit;
  for(const d of [11,19,29,40,51,59,69,79,93]){
    const x=1389-d*.049,z=-4758+d;
    const a=[x,z-3],b=[x-.29,z+2.9];
    panel(a,b,.125,.213,1.83,0x988e81);
    panel([x-.92,z-3],[x-1.21,z+2.9],.201,.08,.108,0xbdb9a5);
    bed(a,b,.405,.72,.365,1);
  }
  // Inset planters on the park side of the pavement stop well short
  // of the bend and do not join the ramp under the bridge.
  for(const [a,b] of [[[1381.5,-4741.7],[1381.19,-4735.3]],
    [[1380.4,-4724],[1379.94,-4715.4]],[[1379.8,-4708],[1379.36,-4700]],
    [[1378.7,-4686.1],[1378.25,-4679.1]]]){
    panel(a,b,.141,.236,.98,0xa89d8f);
    bed(a,b,.435,.485,.234,2);
  }
  bed([1369.2,-4737.9],[1373.3,-4730.1],.98,1.24,.042,1);
  bed([1368.8,-4717.9],[1374.1,-4709.15],1.22,1.32,.042,1);
  bed([1366.36,-4709.6],[1372.81,-4705.3],.78,.72,.043,2);
  for(const [x,z,k] of [[1375,-4729,1.11],[1369.9,-4716.9,1.24],
    [1375.2,-4707.5,.98],[1363.9,-4710.1,1.13],[1373.02,-4673.5,.84]]){
    const fork=P([x,z],2.4);
    beam(P([x,z],.043),fork,.127,0x756553);
    for(const s of [-1,1])beam(fork,P([x+.86*s, z+.39*s],3.5),.078,0x71624d);
    tree(x,z,k,1.09,2.82,.5,true);
  }
  lamps(kit,[[1381.94,-4744.88],[1380.56,-4727],[1379.71,-4711.45],
    [1378.85,-4689.36],[1377.8,-4673.64]]);
  // Short runs of stone edging. They follow the changing path tangent.
  const edge=[[1385.9,-4754],[1384.2,-4725],[1383,-4691],[1381.75,-4663.3]];
  for(let i=1;i<edge.length;i++){
    const side=(p,w)=>[p[0]-w,p[1]];
    const a=edge[i-1],b=edge[i];
    panel(side(a,2.5),side(b,2.5),.082,.055,.231,0x9c948b);
    panel(side(a,2.23),side(b,2.23),.083,.015,.086,0xb5a092);
  }
}

// This is the outer promenade on the Tongmeng side, above the smaller
// lake-edge path. Keep a clear gap at the public toilet detour.
function southBank(kit,{bed}){
  const {panel,beam,P,tree}=kit;
  const path=[[1367.4,-4655.1],[1336.7,-4644.1],[1300.7,-4637.2],[1281.9,-4636.7],
    [1264.6,-4644],[1250.3,-4652.9]];
  const width=[2,2,1.85,1.85,1.85,1.75];
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const at=(t,d)=>{
      const [x,z]=between(a,b,t);
      const f=(width[i-1]+t*(width[i]-width[i-1]))*d/len;
      return [x+dz*f,z-dx*f];
    };
    for(const side of [-.94,.94]){
      panel(at(0,side),at(1,side),.083,.011,.145,0xb9ae9f);
      panel(at(0,side*.94),at(1,side*.94),.083,.009,.047,0x928776);
    }
    for(let j=1;j<len/2.34;j++){
      const t=j*2.34/len;
      panel(at(t,-.9),at(t,.9),.084,.011,.024,0xa79e8f);
    }
  }
  for(const [a,b] of [[[1360,-4659.2],[1352,-4654.25]],[[1352,-4654.25],[1344.1,-4650.6]],
    [[1330.3,-4646.28],[1323,-4644.84]],[[1323,-4644.84],[1313,-4642.66]],
    [[1313,-4642.66],[1302,-4640.7]]]){
    bed([a[0],a[1]+.55],[b[0],b[1]+.55],.33,.43,.39,1);
  }
  for(const [a,b] of [[[1366,-4650.15],[1355.21,-4646.17]],[[1348.4,-4643.9],[1336.5,-4640.8]],
    [[1332.4,-4639.88],[1315.7,-4636.43]],[[1306.35,-4634.5],[1295,-4633.23]],
    [[1272.22,-4636.8],[1261.5,-4639.93]],[[1257,-4642.8],[1244.4,-4651.07]]]){
    bed(a,b,.53,.72,.043,0);
  }
  lamps(kit,[[1369.49,-4652.31],[1353.8,-4646.9],[1334.6,-4640.13],
    [1312.3,-4636.22],[1296.6,-4634.1],[1264.5,-4640.25],[1248.1,-4650.4]]);
  // Tree line and long kerb seen across the open median from the bridge.
  for(const [a,b] of [[[1372,-4629],[1344,-4619.79]],[[1344,-4619.79],[1306.4,-4607.6]],
    [[1293.1,-4604.48],[1252.3,-4591.92]]]){
    const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/12.7);
    panel(a,b,.147,.207,1.16,gray);
    for(let j=0;j<n;j++){
      const q=between(a,b,(j+.39)/n);
      tree(...q,1.07+.18*Math.cos(j*3.28),1.17,.25);
    }
  }
  // Silver mast, back of the control cabinet and louvred grille facing
  // the crossing rather than a machine in the centre of the path.
  panel([1364.9,-4648],[1366,-4648],.774,1.448,.694,0x597168);
  panel([1364.83,-4648],[1366.07,-4648],1.537,.071,.778,0x909995);
  for(let i=0;i<7;i++)panel([1365.18,-4648.35],[1365.84,-4648.35],.76+i*.058,.027,.041,0x354441);
  beam(P([1366.45,-4648],.06),P([1366.45,-4648],5.56),.085,metal);
  // Low tree forms seen behind the original red timber bridge.
  bed([1240.28,-4650.48],[1232.62,-4650.13],.973,1.17,.038,1);
  bed([1222.92,-4659.64],[1211.9,-4664.9],1.09,1.26,.042,0);
  bed([1197.6,-4671.3],[1182.87,-4677.89],.88,1.10,.042,1);
}

// The near terrace sits on a sloping fill. Use its height, not the
// lip of the lower pond. Preserve the opening to the second white span.
function eastLanding(kit,{bed}){
  const {panel,P,beam,tree}=kit;
  for(const [a,b] of [[[1426,-4709.2],[1430.2,-4712.35]],[[1430.2,-4712.35],[1435.12,-4715.06]],
    [[1435.12,-4715.06],[1441,-4716.2]],[[1441,-4716.2],[1446.1,-4715.39]],
    [[1446.1,-4715.39],[1450.67,-4712.79]],[[1450.67,-4712.79],[1455.36,-4709.24]]]){
    for(let i=0;i<4;i++){
      bed(between(a,b,i/4),between(a,b,(i+1)/4),.42,.515,eastSurface(between(a,b,(i+.5)/4))+.106,0);
    }
  }
  bed([1463,-4718.43],[1465.6,-4714.83],.33,.44,eastSurface([1463]),2);
  bed([1468,-4725.9],[1471,-4721.39],.77,.926,.048,1);
  bed([1474.76,-4708.9],[1470.71,-4705.12],.723,.81,.033,0);
  bed([1427.6,-4737.16],[1433.11,-4732.94],.77,1.04,.041,1);
  bed([1469.4,-4735.94],[1477.6,-4729.34],.86,.99,.041,1);
  bed([1450.17,-4671.45],[1466.08,-4669.16],.82,1.05,.035,0);
  // Low inlet trees and shrubs beyond the white bridge, inside the park.
  for(const [x,z,k] of [[1500.5,-4680.1,1.19],[1522.4,-4683.13,1.37],
    [1543.7,-4715.15,1.45],
    [1444.34,-4693.28,1.21],[1462.8,-4670.22,1.17],[1431.7,-4738.17,1.09]]){
    tree(x,z,k,1.14,.08);
  }
  lamps(kit,[[1478.1,-4715.79],[1475.39,-4703.94],[1473,-4728.16],
    [1434.1,-4724.6,3.15,eastSurface([1434.1])],[1427.6,-4734.69]]);
  // Stop the white side lights before the pavement joins Bo'ai Road.
  for(const d of [0,2.8,5.6,8.4]){
    const p=[1425.56+.041*d,-4722.82-d];
    beam(P(p,.08),P(p,.664),.113,0x858a83);
    beam(P(p,.664),P(p,.773),.118,ivory);
  }
  // The flat dark shade below the head of the balustrade is on the
  // exposed front of the stair, above the lower landing.
  panel([1460.14,-4696.37],[1465.22,-4695.24],.136,.073,.212,0x998f80);
}

// Xinde north abutment. Both road mouths remain open: angle the planted
// strip with the narrow lane on the west, not across the showroom court.
function xindeBanks(kit,{bed}){
  const {beam,P,panel,tree}=kit;
  for(const [a,b] of [[[1378.2,-4805.4],[1356.7,-4805.12]],[[1352.5,-4805.62],[1321,-4803.89]],
    [[1318,-4803.26],[1293.3,-4801.67]],[[1430.33,-4810.89],[1447.56,-4809.16]],
    [[1451.21,-4808.75],[1472.81,-4806.23]],[[1478.5,-4805.72],[1492.1,-4803.84]]]){
    panel(a,b,.149,.214,1.48,gray);
    bed(a,b,.51,.71,.241,1);
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/9.6);
    for(let j=0;j<n;j++){
      const q=between(a,b,(j+.28)/n);
      beam(P(q,.224),P(q,3.41),.121,0x746452);
      for(const s of [-1,1])beam(P(q,2.34),P([q[0]+s*.72,q[1]+s*.32],3.59),.074,0x67584b);
      tree(...q,.91+.17*Math.sin(q[0]),1,2.56,.5,true);
    }
  }
  // Tree wells and shaded garden on the far side of the narrow bridge
  // approach. Leave a clear lane directly behind the rail.
  for(const [x,z,k] of [[1343.93,-4816,1.31],
    [1321.4,-4814.12,1.24],[1293.4,-4813.18,1.06],
    [1264.18,-4790.2,1.26],[1223.4,-4775,1.22],
    [1190.86,-4753.27,1.13]])tree(x,z,k,1.24,.042);
  bed([1344,-4815.12],[1313.5,-4814.32],1.02,1.31,.033,1);
  bed([1294.6,-4797.2],[1252.8,-4787.26],.98,1.41,.036,0);
  // Kerb-side junction equipment, with lenses dark rather than fixed to
  // a permanent crossing phase. South heads face back towards the bridge.
  for(const [x,z,s,d] of [[1388.9,-4804.33,1,5.38],[1422.09,-4802.67,-1,5.87]]){
    const p=(v,y,u=0)=>P([x+s*v,z+u],y);
    beam(p(0,.083),p(0,6.43),.106,0x6d7875);
    beam(p(0,6.21),p(d,6.21),.079,metal);
    beam(p(0,5.02),p(d*.56,6.21),.063,metal);
    for(let j=0;j<6;j++)beam(p(0,.383+j*.27),p(0,.514+j*.27),.112,0xd2ad45);
    panel([x+s*(d-1.4),z],[x+s*d,z],5.98,.538,.34,0x38413f);
    for(const q of [.27,.70,1.13]){
      beam(p(d-q,5.99,.17),p(d-q,5.99,.29),.165,0x1c2426);
      beam(p(d-q,5.98,-.17),p(d-q,5.98,-.265),.156,0x2a3031);
    }
    panel([x-.28,z],[x+.28,z],2.64,.78,.323,0x323d3e);
  }
  // Standing drains, stop bar and outer white stripe. Do not cover the
  // painted crossing or place street furniture in the return lane.
  panel([1405.1,-4802.44],[1421.9,-4802.82],.121,.008,.384,0xebe5d5);
  panel([1420.81,-4832.64],[1412.19,-4832.09],.073,.01,.33,0xdbd9ca);
  for(const [x,z] of [[1422.17,-4810.43],[1422.18,-4827.15],[1388.27,-4825.12]]){
    panel([x-.44,z],[x+.44,z],.079,.014,.447,0x3c4949);
    for(let j=0;j<7;j++){
      const p=x-.368+j*.123;
      panel([p,z-.21],[p,z+.21],.092,.012,.036,0x92958f);
    }
  }
  // Glazed service frontage: preserve the Volvo showroom and angled
  // workshop wall. Insets project slightly past the mapped fascia only.
  const returnAt=(s,d)=>[1435.1+s,-4827.41+.143*s+d];
  for(const i of [1,3,5,7,25,29,33,37,41,45,49]){
    const a=returnAt(i-.86,.178),b=returnAt(i+.86,.178);
    panel(a,b,3.64,.086,.247,0x707978);
    panel(a,b,1.12,.043,.071,0xb8c8c5);
  }
  for(const x of [1428.78,1433.48]){
    panel([x-.26,-4828.21],[x+.26,-4828.21],.362,.586,.576,0x93968d);
    for(let i=0;i<4;i++)beam(P([x,-4828.21],.77+.22*i),P([x,-4828.21],.883+.22*i),.13,0xd3b344);
  }
  // North-west corrugated frontage and shutter rails below the dark sign.
  const wall=(s,r)=>[1380+s*.065+r,-4900+s];
  for(let j=0;j<5;j++){
    const s=66.1+j*4.204;
    panel(wall(s,-3.94),wall(s+.127,-3.94),1.59,3.076,.216,0x676e6a);
    beam(P(wall(s,-3.83),.136),P(wall(s,-3.83),3.02),.042,0x9b9b95);
    panel(wall(s,-3.87),wall(s+.15,-3.87),.331,.49,.383,gray);
  }
  for(let j=0;j<6;j++){
    const t=66.04+j*2.83;
    beam(P(wall(t,-3.884),5.59),P(wall(t+2.86,-3.884),7.87),.042,metal);
    beam(P(wall(t,-3.884),7.87),P(wall(t+2.86,-3.884),5.59),.042,metal);
  }
}

// The north face of Tongmeng's corner tower appears directly behind the
// crossing in KHH Travel 18370. Recess the darker grilles behind the three
// upper frames. Preserve the original parapet and the lantern beside them.
function roofDetails({beam,P,panel}){
  const face=(t,d=0)=>[1422.2+t,-4633.1+t*.051+d];
  for(const start of [8.94,16.34,23.74]){
    const end=start+6.07;
    panel(face(start),face(end),79.51,3.97,.26,0xb5a594);
    panel(face(start+.66,-.16),face(end-.66,-.16),79.55,2.95,.175,0x444a4d);
    for(let j=0;j<4;j++){
      panel(face(start+.59,-.34),face(end-.59,-.34),78.62+j*.52,.119,.17,0x797875);
    }
    for(const d of [start,end]){
      panel(face(d-.221,-.52),face(d+.221,-.52),79.32,4.54,.79,0xd7c7b5);
    }
    panel(face(start-.42,-.17),face(end+.42,-.17),81.49,.44,1.35,0xccbba9);
  }
  for(let i=0;i<8;i++){
    const t=i*Math.PI/4;
    const u=[1426+2.71*Math.sin(t),-4629+2.71*Math.cos(t)];
    beam(P(u,79.88),P(u,82.93),.18,0xede4d4);
  }
  beam(P([1426,-4629],82.91),P([1426,-4629],83.14),3,0xbfb6aa);
  // Return depth on the ground-storey windows along the north face.
  for(let i=0;i<7;i++){
    const d=(i+.5)*31.2/7;
    for(const h of [2.63,5.96])panel(face(d-1.6,-1.09),face(d+1.6,-1.09),h,.096,.2,metal);
    panel(face(d-.058,-1.09),face(d+.058,-1.09),4.81,6.78,.174,0x7b807b);
    panel(face(d-1.9,-1.59),face(d+1.9,-1.59),3.51,.171,1.41,0xb4ab95);
  }
}
