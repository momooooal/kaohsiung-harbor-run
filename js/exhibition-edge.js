import {at} from './west-tram.js';

// Increasing s faces the library junction; +r faces the traffic lanes.
// The two crossings are distinct. The run only uses the southern one.
// Ranges and widths describe the model, not a clearance survey.
export const officeKey='930,86';
const railside=s=>14.97-(s-1640)*.015;
const brass=0xb7a16c,ink=0x384142,alloy=0xb3bab9,white=0xd9dbd1;
const east=(s,r=0)=>at(s,40.17+.0224*(s-1301)+Math.max(0,s-1530)*.003+r);
const lib=(d,r=0)=>[979+d*.943+r*.333,-2-d*.333+r*.943];

// P1532–1561. The recorded heading is right but the points clip the outer
// rail, its retaining edge and the control cabinets. Preserve point order
// and stay on the recorded side of the tracks. Do not route into the CPC
// driveway. March and June road views show a red-edged asphalt margin,
// not a signed footway. The two rail openings are about 53 m apart.
export function fitRailEdge(p){
  const s=(1514-p.x)*.3404+(1620-p.z)*.9403;
  const r=(p.x-1514)*.9403+(1620-p.z)*.3404;
  const t=Math.min(1,Math.max(0,(r-4)/9.4));
  const turn=Math.min(1,Math.max(0,(s-1640.5)/1.65));
  const along=s-2.35*t*(1-turn);
  const across=r+(railside(s)+1.99-r)*turn;
  const [x,z]=at(along,across);
  return p.set(x,0,z);
}
export const railMargin={
  name:'成功二路・展館北側道口',suggestedHoldModes:[],
  modes:Object.fromEntries(Object.entries({
    run:'請勿沿車道或軌道跑步，請改走現場指定人行通道。',
    walk:'請依號誌及現場指定的人行通道通行。',
    bike:'請在指定道口下車牽行，留意軌槽。',
    wheelchair:'電箱旁淨寬與路緣高差未確認，請另找無階通道。',
    cane:'請避開軌槽與排水格，改走現場指定人行通道。'
  }).map(([mode,action])=>[mode,{status:mode==='bike'?'dismount':'unverified',
    reason:'實跑線靠近車道，未確認有連續人行道。',action}]))
};

export function exhibitionGround(quad,finish,materials){
  // Small-block forecourt abutting the dark, white-edged cycle surface.
  finish('hallBlocks','concrete_pavement_02.jpg',0xb8afa4);
  const paving=materials.get('hallBlocks');
  paving.customProgramCacheKey=()=>'hallBlockCourses';
  paving.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 q=mat2(.9403,-.3404,-.3404,-.9403)*vUv*5./vec2(.24,.12);
      vec2 aa=fwidth(q);
      q.x+=mod(floor(q.y),2.)*.5;
      vec2 joint=smoothstep(.438-aa*.45,.499+aa*.45,abs(fract(q)-.5));
      float chip=fract(sin(dot(mod(floor(q),37.),vec2(1.58,36.66)))*496.5);
      diffuseColor.rgb*=1.+(.18*(chip-.5)-.43*max(joint.x,joint.y))*
        (1.-smoothstep(.3,1.1,max(aa.x,aa.y)));
    `);
  };
  const band=(a,b,l,r,y,mat)=>quad(at(a,l),at(a,r),at(b,l),at(b,r),y,mat);
  const length=(a,b,l,r,y,mat)=>quad(lib(a,l),lib(a,r),lib(b,l),lib(b,r),y,mat);
  // From south to north: an open paved arrival bay, the drop-off,
  // then the paved return to the tram. The crossing to the East Lobby
  // uses the existing service approach. Keep its surface level.
  for(const [a,b,left,right,material] of [
    [1440,1539,-27,-16,'xinguangGranite'],[1440,1539,-16,-9,'quayApron'],
    [1440,1539,-9,-6,'hallBlocks'],[1440,1536,-6,-4.1,'xinguangPavers'],
    [1440,1539,-4.1,2.43,'hallBlocks'],[1536,1539,-6,-4.1,'hallBlocks']
  ])band(a,b,left,right,material==='xinguangPavers' ? .091 : .089,material);
  for(const r of [-16,-9])band(1455,1532,r,r+.22,.093,'slabs');
  for(let s=1460;s<1532;s+=4.8)band(s,s+.07,-26,-16,.093,'bridgeLanding');
  for(const s of [1461,1476,1492,1509,1526]){
    band(s-.8,s+.8,-8.25,-6.64,.096,'grassBlock');
    for(const off of [-.84,.79])band(s+off,s+off+.065,-8.33,-6.53,.098,'road');
  }
  // Two parallel edge marks terminate at the two distinct track openings.
  for(const [a,b] of [[1457,1535],[1560,1596]]){
    band(a,b,6.26,6.49,.104,'slabs');
    for(let d=a+3;d<b-1;d+=13){
      band(d,d+.83,6.26,6.52,.108,'road');
      for(let j=0;j<7;j++)band(d+.034+.12*j,d+.062+.12*j,6.26,6.52,.11,'slabs');
    }
  }
  // June views looking west along the slow lane show the zebra,
  // parking edge and dashed lane divider separated by the planted median.
  for(const [a,b] of [[12,27],[44,71],[79,101],[109,123]]){
    length(a,b,-2.15,-2.04,.075,'line');
    for(let s=a;s<b;s+=5.68)length(s,s+.092,-4,-2.1,.075,'line');
  }

  band(1442,1454,-27,2.43,.104,'hallBlocks');
  band(1447,1456,2.43,6.3,.094,'hallBlocks');
  for(const [a,b] of [[1456,1536],[1544,1550]]){
    band(a,b,2.43,6.23,.097,'quayApron');
    for(const r of [2.55,5.94])band(a,b,r,r+.09,.10,'line');
    band(a,b,6.21,6.74,.09,'slabs');
  }
  for(const [a,b] of [[1447,1536],[1556,1632],[1641,1685]]){
    // The tram rail heads come from corridorDetails, without a second set.
    quad(at(a,6.8),at(a,railside(a)),at(b,6.8),at(b,railside(b)),.078,'grass');
  }
  band(1536,1544,-17,16,.08,'hallBlocks');
  band(1550,1556,1,16,.08,'bridgeLanding');
  band(1556,1597,-16,6.6,.093,'slabs');
  band(1597,1632,-1.2,6.65,.094,'bridgeLanding');
  band(1556,1632,2.01,4.62,.096,'quayApron');
  for(const s of [1569,1583,1595]){
    band(s-1,s+1,-2,.15,.099,'grassBlock');
    band(s-1.13,s+1.13,-2.1,-1.94,.103,'road');
  }
  // Distinct service-vehicle aprons at both ends of the office. No
  // invented zebra, cycle lane, or walking tiles on the roadward side.
  for(const [a,b] of [[1632,1641],[1685,1694]]){
    band(a,b,-2,15.7,.112,'hallBlocks');
    for(const r of [7.65,12.45])for(const sign of [-1,1])
      band(a,b,r+sign*.72-.055,r+sign*.72+.055,.123,'road');
    for(const r of [6.21,13.8])band(a,b,r,r+.3,.119,'tactileSand');
  }
  band(1641,1685,-2,5.86,.084,'quayApron');
  band(1654,1673,-2,5.86,.089,'xinguangGranite');
  const left=s=>at(s,railside(s));
  quad(left(1632),at(1632,20.1),left(1691),at(1691,20.1),.083,'road');
  quad(at(1641,18.40),at(1641,18.55),at(1685,17.74),at(1685,17.89),.089,'parkCurbRed');
  for(const s of [1646,1655,1664,1673,1681]){
    const r=railside(s)+1.14;
    band(s,s+1.08,r,r+.52,.092,'slabs');
    for(let i=0;i<8;i++)band(s+.08+i*.125,s+.149+i*.125,r+.08,r+.44,.098,'road');
  }
  band(1691,1697.8,12.96,18.05,.082,'slabs');
  band(1697.8,1702.8,12.65,18.05,.08,'bridgeLanding');
  band(1696.6,1701,18.05,45.8,.078,'road');
  band(1695.7,1709,46.2,51.3,.081,'slabs');
  // The hatched tapered refuge is in the centre of the road. The
  // red outer edge between the cabinets and traffic remains exposed.
  const hatch=(s,t)=>at(s,27.22+t*Math.max(.02,Math.min(1,(1687-s)/11,(s-1638)/9)));
  for(const u of [-1,1])for(const [a,b] of [[1638,1647],[1647,1676],[1676,1687]])
    quad(hatch(a,u),hatch(a,u+.12),hatch(b,u),hatch(b,u+.12),.079,'yellow');
  for(let s=1639;s<1684;s+=1.43)
    quad(hatch(s,-1),hatch(s+.22,-1),hatch(s+1.32,1),hatch(s+1.54,1),.079,'yellow');
  // Street-side granite posts and tactile approach at the head of the
  // planted strip. The through tread is on the landward side.
  length(149,157,-2.38,4.6,.086,'xinguangGranite');
  length(152.56,153.02,-2.3,4.6,.098,'tactileSand');
  for(const d of [150.92,154.19]){
    length(d,d+.57,-1.55,-.93,.102,'road');
    for(let k=0;k<6;k++)length(d+k*.095,d+k*.095+.039,-1.54,-.94,.106,'slabs');
  }
  // Xinguang forecourt strip. Break the curb at drives and the zebra.
  for(const [a,b] of [[5,27],[40,75],[91,139],[147,149],[164,171],[183,211]]){
    length(a,b,-1.37,-1.19,.081,'slabs');
    for(let s=a+.6;s<b-1;s+=10.5){
      length(s,s+1,-1.19,-.82,.085,'road');
      for(let j=0;j<7;j++)length(s+j*.14+.04,s+j*.14+.117,-1.19,-.82,.092,'bridgeLanding');
    }
  }
  // Opposite side. The tree strip follows the existing east sidewalk,
  // not the axis of the camera car. Keep the side street, zebra and lot
  // entrances open. Do not turn the June hoardings into permanent walls.
  for(const [a,b] of [[1305,1506],[1530,1549],[1557,1694]]){
    for(const [l,r,y,type] of [[-9.9,-4.42,.064,'road'],[-4.42,-1.36,.072,'grass'],[-1.36,1.62,.079,'slabs']])
      quad(east(a,l),east(a,r),east(b,l),east(b,r),y,type);
  }
  for(const [a,b] of [[1309,1499],[1534,1548],[1567,1588],[1618,1641],[1668,1694]])
    quad(east(a,-4.42),east(a,-4.27),east(b,-4.42),east(b,-4.27),.081,'parkCurbRed');
  // Planting along the site edge stops either side of each opening.
  for(const [a,b] of [[1311,1360],[1372,1503],[1531,1549],[1557,1593],[1612,1655],[1661,1692]])
    quad(east(a,1.62),east(a,7.9),east(b,1.62),east(b,7.9),.065,'grass');
  // Library side of the block. The garden border is continuous up to
  // each vehicle access, but the library forecourt itself remains open.
  for(const [a,b] of [[6,28],[42,73],[77,103],[108,126]]){
    length(a,b,2.22,7,.072,'grass');
    length(a,b,7,9.3,.073,'slabs');
    length(a,b,9.3,12.2,.075,'grass');
  }
  for(const [a,b] of [[28,42],[73,77],[103,108],[126,132]])
    length(a,b,2.22,12,.076,'slabs');
  for(const d of [144.3,148.9,151.9,156.1,159.5,162.4,165.1,168.0,171.3,174.2,177.2,180.2,183.2,186.2,189.2,192.2,195.2,198.2,201.2,204.2,207.2])
    length(d,d+.043,-1.2,1.27,.086,'bridgeLanding');
  for(const d of [182,199]){
    length(d-.4,d+.4,.27,.93,.092,'road');
    for(let j=0;j<11;j++)length(d-.35+j*.07,d-.31+j*.07,.31,.89,.098,'bridgeLanding');
  }
}

export function exhibitionEdge({nearby,key,tree,beam,P,panel}){
  if(![at(1480),at(1670),lib(106)].some(p=>nearby.has(key(...p))))return;
  const face=(s,t,r,y,h,w,c)=>panel(at(s,r),at(t,r),y,h,w,c);
  const post=(p,h,r=.07,c=alloy,base=.09)=>beam(P(p,base),P(p,h),r,c);
  function lamps(s,r,h){
    const p=at(s,r);
    post(p,h,.084,white);
    post(p,.45,.19,alloy);
    for(const l of [-1,1]){
      const q=at(s,r+l*.84);
      beam(P(p,h-.34),P(q,h),.044,white);
      panel(q,at(s,r+l*.32),h,.088,.29,ink);
      panel(q,at(s,r+l*.32),h-.05,.023,.24,white);
    }
  }
  // Keep all poles clear of the separately walkable East Lobby landing.
  for(const s of [1459,1480,1501,1522,1558])lamps(s,1.95,6.7);
  for(const s of [1486,1513,1531,1574,1596,1624])lamps(s,18.25-(s-1486)*.011,8.3);
  lamps(1664,railside(1664)+.15,8.3);
  // Ticket island edging, planter row, equipment enclosure and rain grilles.
  for(const s of [1569,1583,1595]){
    const p=at(s,-.85);
    post(p,2.3,.105,0x6e5c46);
    tree(...p,.83,1.04);
    post(at(s-1.15,-2),4.4,.048,white);
  }
  for(let s=1575;s<1630;s+=2.5){
    const r=5.97+.16*Math.cos(s);
    face(s,s+2.22,r,.37,.56,.76,0xc1c2b9);
    face(s-.05,s+2.27,r,.62,.11,.88,white);
    face(s+.03,s+2.18,r,.79,.29,.64,s%3<1?0x6a8249:0x536c3a);
    if(s%5<1)tree(...at(s+1.1,r),.115,1.1,.55);
  }
  face(1602,1619,-5.38,2.73,5.35,11.87,0xb4b3a9);
  face(1602,1619,.59,.35,.47,.16,0x797e77);
  face(1601.94,1619.12,-5.36,5.42,.16,12.03,0x939789);
  for(const [a,b] of [[1603,1607],[1613,1617]]){
    face(a,b,.64,1.73,3,.12,0x7c8580);
    for(let j=0;j<11;j++)face(a+.19,b-.19,.73,.41+j*.231,.12,.08,0xa9b1aa);
    face(a,b,.73,3.32,.12,.37,alloy);
  }
  face(1619,1634,-1.8,1.02,1.86,3.41,0x848580);
  face(1619,1634,-1.8,1.96,.1,3.52,0xbabcad);
  for(let s=1620;s<1634;s+=2.54)tree(...at(s,-1.76),.19,.97,1.78);
  for(const s of [1631,1641,1684,1694]){
    post(at(s,6),1.04,.052,ink);
    for(const y of [.48,.84])post(at(s,6),y,.058,brass,y-.14);
  }
  for(const r of [6.4,14.8]){
    for(const s of [1631.2,1642.1]){
      const p=at(s,r);
      post(p,3.64,.071,ink);
      for(let k=0;k<7;k++)post(p,.4+k*.28,.075,brass,.237+k*.28);
      face(s-.16,s+.16,r,3.12,.86,.52,ink);
    }
  }
  panel(at(1641,railside(1641)),at(1685,railside(1685)),.242,.32,.18,0x686966);
  for(const s of [1659,1677])post(at(s,railside(s)+.22),6.1,.083,alloy);
  // At the north driveway the paired poles sit against the retaining
  // curb, behind the face of the striped cabinet plinth. Continuing the
  // upstream lamp row here put its footing in the middle of the asphalt.
  for(const [s,h] of [[1683,6.8],[1684.14,5.9]]){
    const r=railside(s)+.15;
    const base=at(s,r);
    post(base,h,.099,alloy);
    for(let j=0;j<6;j++)post(base,.51+(j+1)*.151,.11,j%2?brass:ink,.51+j*.151);
    if(s===1683)beam(P(base,h-.18),P(at(s,r-2.1),h-.18),.055,alloy);
    else face(s-.29,s+.29,r,5.27,1.17,.17,0x697274);
  }
  for(const s of [1644,1645.45,1646.90,1678.65,1680,1681.5]){
    const r=railside(s)+.51;
    face(s-.68,s+.68,r,.28,.27,.98,ink);
    face(s-.64,s+.64,r,.84,.93,.84,0x8d9998);
    face(s-.67,s+.67,r,1.32,.062,.91,0xaeb4b1);
    for(const y of [.59,.67,.75])face(s-.47,s+.45,r+.434,y,.033,.033,0x485154);
    for(let i=-.55;i<.61;i+=.24)
      beam(P(at(s+i-.08,r+.495),.16),P(at(s+i+.08,r+.495),.38),.045,brass);
  }
  // Glass office on the single mapped footprint, 930,86. Not a second
  // building over the fallback solid extrusion. The street level recedes
  // behind granite piers and the white-capped beds seen from the access.
  const corners=[[930,86],[915,44],[938,36],[953,78]];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const n=Math.round(len/2.16),frame=(t,r=0)=>{
      const p=mix(a,b,t);return [p[0]+(b[1]-a[1])*r/len,p[1]-(b[0]-a[0])*r/len];
    };
    for(const [h,height,thick,c] of [[4.83,.75,1.9,0x616469],[24.51,.7,1.02,alloy],
      [24.96,.18,.62,0x9f4438],[25.22,.28,.6,white]])
      panel(a,b,h,height,thick,c);
    panel(frame(0,-1.6),frame(1,-1.6),2.26,4.47,.36,0x344044);
    for(let j=0;j<n;j++){
      const l=frame(j/n),r=frame((j+1)/n);
      panel(l,r,14.64,19.32,.18,[0x44616e,0x3c5866,0x527182,0x446577][(j*7+i)%4]);
      panel(frame(j/n-.001,.12),frame(j/n+.001,.12),14.7,19.6,.124,0x233842);
      if(j%3===0)panel(frame((j-.16)/n,-.43),frame((j+.16)/n,-.43),2.24,4.49,1.12,0x8c8782);
    }
    for(let y=5.44;y<24.2;y+=1.95)panel(frame(0,.12),frame(1,.12),y,.079,.079,0x2e3a40);
  }
  face(1641.7,1685,-14.92,24.87,.58,23.91,0x8b9192);
  for(const [a,b] of [[1642,1655],[1672,1683]]){
    face(a,b,-.85,.59,1.04,2.6,0x9d998c);
    face(a,b,-.85,1.11,.19,2.69,white);
    face(a,b,-.85,1.37,.36,1.18,0x697b40);
    for(let s=a+.73;s<b;s+=2.15)tree(...at(s,-.91),.19,1.16,1.13);
    face(a,b,5.81,.33,.52,.31,0x92978f);
    for(let s=a;s<b;s+=.24)post(at(s,5.81),1.43,.036,ink,.35);
    face(a,b,5.81,1.42,.065,.1,ink);
  }
  for(const s of [1639.9,1686.2]){
    post(at(s,5.8),2.93,.047,alloy);
    beam(P(at(s,5.71),2.5),P(at(s,5.89),2.5),.39,0x9a4e28);
    beam(P(at(s,5.69),2.5),P(at(s,5.905),2.5),.336,alloy);
  }
  // Xinguang corner: separate the refuge from the short turn into the
  // service carriageway. A clipped bed and steel posts stand *beside* it.
  for(const [s,r] of [[1703.72,46.4],[1705.8,46.48],[1708,46.45],[1709.4,47.1],[1709.6,49.3]]){
    post(at(s,r),.79,.105,0x999889);
    post(at(s,r),.66,.11,brass,.53);
  }
  for(const s of [1315,1329,1341,1352,1375,1384,1394,1407,1417,1428,1438,
    1454,1466,1478,1492,1502,1534,1544,1561,1573,1585,1619,1631,1642,1663,1675,1688]){
    const p=east(s,-2.8);
    const scale=s<1550?1.15+.16*Math.sin(s):.92+.1*Math.cos(s);
    tree(...p,scale,1.22,0,.45);post(p,scale*1.83,.134,0x574b39);
    if(s>1556)for(const h of [.44,.75,1.06]){
      for(const r of [-3.58,-2.02])panel(east(s-.77,r),east(s+.77,r),h,.16,.07,0x665043);
      for(const u of [-.77,.77])panel(east(s+u,-3.58),east(s+u,-2.02),h,.16,.07,0x665043);
    }
  }
  for(const s of [1321,1359,1404,1441,1496,1538,1578,1640,1676])lamps(s,39.1+(s-1450)*.021,7.39);
  for(const [a,b] of [[1311,1360],[1372,1503],[1531,1549]]){
    for(const y of [.39,1.91])panel(east(a,4.9),east(b,4.9),y,.054,.086,alloy);
    for(let s=a;s<b;s+=2.9)post(east(s,4.9),1.95,.052,alloy);
  }
  for(const [s,r] of [[1548,18.46],[1556.7,39.6],[1631,18.02],[1695,17.09],[1693,44.2]]){
    const sign=r<26?1:-1;
    post(at(s,r),6.65,.115,ink);
    panel(at(s,r),at(s,r+sign*6.5),6.35,.12,.15,ink);
    for(const n of [0,1]){
      const d=r+sign*(2.36+n*3.2);
      panel(at(s-.12,d),at(s+.12,d),6.06,.57,1.52,0x202525);
      for(const off of [-.46,0,.46])
        beam(P(at(s-.177,d+off),6.06),P(at(s+.177,d+off),6.06),.166,0x0d1517);
    }
  }
  // Mechanical housings on the east side of the line, and large trees
  // behind the north end of the office.
  for(const s of [1558,1560,1562]){
    face(s,s+1.86,15.92,1,.82,.79,0xa8b0a8);
    face(s,s+1.86,15.92,.34,.5,.84,0x616a64);
  }
  for(const [s,r] of [[1696,-20],[1697,-10],[1702,-4],[1711,-13],[1714,-1],[1731,-13]]){
    tree(...at(s,r),1.28,1.21);
    post(at(s,r),2.1,.17,0x655846);
  }
  for(const [a,b] of [[6,28],[42,73],[77,103],[108,126]]){
    panel(lib(a,3.1),lib(b,3.1),.37,.57,1.61,0x66822f);
    panel(lib(a,10.41),lib(b,10.41),.72,1.19,1.05,0x485d35);
    for(let d=a+1;d<b-1;d+=3.64){
      const edge=Math.min(b,d+3.58);
      panel(lib(d,3),lib(edge,3),.69+.044*Math.sin(d),.15,1.42,d%4>1.8?0x789440:0x829c36);
      if(edge-d>2)panel(lib(d+.12,3.42),lib(edge-.08,3.42),.762,.066,.59,0x799939);
      post(lib(d,2.19),.68,.023,0x486553);
    }
    for(const h of [.36,.61])panel(lib(a,2.19),lib(b,2.19),h,.022,.027,0x486553);
  }
  for(const d of [9,22,54,64,81,106,118]){
    const p=lib(d,5.96);
    tree(...p,1.05,1.13);post(p,2.56,.149,0x6a5c4a);
  }
  for(const d of [15,51,86,97,114]){
    const p=lib(d,8.93),q=lib(d,7.95);
    post(p,3.87,.057,alloy);
    beam(P(p,3.82),P(q,4.13),.046,alloy);
    panel(q,lib(d,7.48),4.12,.093,.34,alloy);
  }
  for(const d of [6,15,43,51,65,87,94,111,118]){
    const a=lib(d,4.56),b=lib(d+6.9,4.56);
    panel(a,b,.24,.27,.29,0xb0afa5);
    panel(a,b,.59,.47,1.2,d%2?0x748e42:0x89a452);
  }
  for(const d of [42,85,125,161,193,219]){
    const p=lib(d,-4.7);
    post(p,6.7,.078,alloy);
    post(p,.39,.19,ink);
    beam(P(p,6.34),P(lib(d,-5.84),6.85),.055,alloy);
    panel(lib(d,-6.42),lib(d,-5.77),6.87,.115,.27,alloy);
  }
  // Approach to the east entrance, March 2026. The trees frame
  // the paved arrival lane. Do not plant across the service turn.
  for(const s of [1461,1476,1492,1509,1526]){
    const p=at(s,-7.45);
    tree(...p,.86+.08*Math.sin(s),1.14);
    post(p,2.36,.113,0x665440);
    for(const d of [-1,1])beam(P(at(s+d*.82,-7.47),.08),P(p,1.8),.037,0x987654);
  }
  for(const s of [1469,1503,1518,1532]){
    post(at(s,-17.1),5.38,.069,0xa8b2b5);
    post(at(s,-17.1),5.5,.42,white,5.38);
  }
  // Cabinet and planter returns on the north edge of the hall.
  for(const s of [1602.1,1607.6,1612.1,1618.8]){
    face(s,s+.12,.658,2.57,4.87,.131,0x90908a);
  }
  for(const y of [1.35,2.65,4.1])
    for(const [a,b] of [[1602,1603],[1607,1613],[1617,1619]])face(a,b,.645,y,.039,.064,0x8c8a84);
  for(const r of [-10.55,-7.92,-5.2,-2.57,.11]){
    for(const s of [1601.97,1619.03])
      panel(at(s,r),at(s,r+.08),2.71,5.13,.072,0x868987);
  }
  // The opposite sidewalk has slatted tree guards and paired seats
  // south of the crossing. No construction hoarding or temporary signage.
  for(const s of [1649,1652]){
    panel(east(s-.86,.84),east(s+.86,.84),.514,.145,.54,0x9c8f7d);
    for(const l of [-.6,.6])
      panel(east(s+l-.09,.84),east(s+l+.09,.84),.29,.38,.44,0x80766d);
  }
  for(const s of [1631,1642,1663,1675,1688]){
    for(const r of [-3.59,-2.01])for(const d of [-.72,.72])
      post(east(s+d,r),1.17,.048,0x5a4c3d);
  }
  // The low guard and red-edge planter behind the library-bound
  // bus bay end before the paved forecourt.
  for(const d of [112.8,116.7,120.6,124.5]){
    post(lib(d,4.07),1.09,.048,0x708183);
    for(const h of [.39,.74,1.02])
      panel(lib(d,4.07),lib(Math.min(126,d+3.9),4.07),h,.05,.05,0x879a97);
  }
  // U6yNdw6zRmelF-Vr-t6_sw (June 2026). Four permanent posts on
  // the curb side and a hydrant. No gate through the private parcel.
  for(const d of [149.97,151.38,154.32,155.71]){
    const p=lib(d,-1.68);
    post(p,.77,.142,0x817e6d);
    post(p,.73,.148,0xbcb18d,.645);
  }
  const tap=lib(156.72,-1.26);
  post(tap,.84,.11,0xb0422e);
  post(tap,.79,.14,0xc6553b,.73);
  beam(P(lib(156.54,-1.26),.53),P(lib(156.90,-1.26),.53),.077,0xb14631);
  for(const [a,b] of [[144,149.1],[156.94,161.3]]){
    panel(lib(a,-1.78),lib(b,-1.78),.39,.60,1.11,0x648239);
    for(const y of [.29,.49,.71])panel(lib(a,-1.19),lib(b,-1.19),y,.035,.047,0x437055);
    for(const d of [a,b])post(lib(d,-1.19),.76,.037,0x436859);
  }
  // Unobstructed sightlines in both directions across the suspended library.
  // Small grilles and edges at the back of the forecourt, not a new door.
  for(const d of [157,167,188,197,211]){
    post(lib(d,5.81),3.8,.045,0x878d90);
    panel(lib(d-.15,5.81),lib(d+.15,5.81),3.82,.114,.3,white);
  }
}
