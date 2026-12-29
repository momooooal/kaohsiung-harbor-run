// All distances use the same east/south frame as binhai-east-frontage.
// Market to Gubo (Jun 2026), footbridge (Nov 2025), landing and pavilion
// (Aug 2024), northern parking apron (Jun 2026). Visual heights only.
const pale=0xe3e1d4,metal=0x858b88,shadow=0x475150,glass=0x415559;
const bridge=(s,e=0)=>[-2053.84-.051*s+e,-1139.1-s];
const west=(n,d=0)=>[-2064.6-.051*(n-1265)+d,-n];
const pitSites=[
  [-2038.52,-1148],[-2037.91,-1160],[-2039.1,-1187],
  [-2040.54,-1205],[-2041.92,-1226],[-2042.82,-1239],[-2042.97,-1250],
  west(1288,1.4),west(1319,1.45),west(1328,9.16),west(1349,9.36),
  west(1362,2),west(1379,2.1),west(1424,1),west(1447,1.75),west(1460,1.55),
  [-2076.6,-1483],[-2076.71,-1503],[-2076.17,-1510],[-2075.58,-1538]
];

export function shorePaving(quad,strip){
  const rect=(x,z,w,d,h,type)=>quad([x-w/2,z-d/2],[x+w/2,z-d/2],
    [x-w/2,z+d/2],[x+w/2,z+d/2],h,type);
  // Bridge landing and bicycle bay, both facing the eastern brick path.
  strip([bridge(1),bridge(75)],4.58,'slabs',.072);
  strip([[-2036.78,-1150],[-2038.18,-1189]],3.09,'slabs',.077);
  strip([[-2036.12,-1149],[-2037.07,-1181]],1.18,'road',.079);
  strip([[-2041.87,-1176],[-2042.88,-1198]],2,'road',.074);
  for(const [x,z] of pitSites){
    const w=z>=-1250?.93:1.25;
    rect(x,z,w,1.37,.102,'slabs');
    rect(x,z,w-.22,1.15,.109,'grass');
  }
  // The OSM single centre strip does not fill the turning lane.
  // Complete the asphalt up to the two kerbs, below all crossing paint.
  const edges=[[1088,-2050,-2036.69],[1121,-2051.2,-2037.55],[1144,-2051.9,-2040],
    [1192,-2054.32,-2042.92],[1234,-2056.51,-2044.95],[1265,-2057.72,-2046.17],
    [1292,-2060.31,-2047.81],[1317,-2057.51,-2048.5],[1347,-2057.6,-2049.62],
    [1383,-2062.98,-2052.9],[1427,-2062.26,-2054.24],[1467,-2068.68,-2056.86]];
  for(let i=1;i<edges.length;i++){
    const [a,l,r]=edges[i-1],[b,u,v]=edges[i];
    quad([l,-a],[r,-a],[u,-b],[v,-b],.056,'road');
  }
  // Queue paint by the covered boarding lane. Other arms of the same
  // junction must not project over the kerbs at the street corners.
  strip([[-2048.39,-1090],[-2049.58,-1126]],2.87,'binhaiBrick',.072);
  for(const k of [-1.47,1.47])strip([[-2048.39+k,-1090],[-2049.58+k,-1126]],.104,'line',.08);
  for(const [x,z,l,w] of [[-2044.6,-1127.3,12.65,3.19],[-2053,-1286.15,12.64,2.93],
      [-2060,-1416.4,12.1,3.1],[-2062.35,-1443.8,10.8,3.2]]){
    const coords=(a,b)=>[[x+a,z-.054*a],[x+b,z-.054*b]];
    strip(coords(-l/2,l/2),w,'binhaiPaint',.087);
    for(let k=-l/2+.21;k+.5<l/2;k+=1.05)strip(coords(k,k+.49),w,'line',.093);
    rect(x,z+3.55,l*.85,.25,.086,'line');
  }
  // The pavement continues past two vehicle accesses, but the brick stops.
  for(const [x,z] of [[-2071.9,-1520.1],[-2070.1,-1544.1]])rect(x,z,7.4,6.62,.076,'slabs');
  for(const [x,z] of [[-2041.5,-1165],[-2043.5,-1201],[-2044.8,-1231],[-2045.9,-1254],
      [-2059.86,-1270],[-2060.38,-1294],[-2062.98,-1385],[-2067.6,-1457]]){
    rect(x,z,.41,.84,.102,'road');
    for(let i=-3;i<=3;i++)rect(x,z+i*.108,.37,.028,.109,'slabs');
  }
}

export function shoreFrontage({nearby,key,panel,beam,P,tree,slab}){
  const post=(p,b,t,r,c)=>beam(P(p,b),P(p,t),r,c);
  const rail=(a,b,y,h,r,c)=>beam(P(a,y),P(b,h),r,c);
  const front=(x,z,len,c,canopy,bays,upper=0)=>{
    const local=(s,n=0)=>[x-s*.05+n,-z-s];
    const band=(a,b,n,y,h,w,ink)=>panel(local(a,n),local(b,n),y,h,w,ink);
    band(0,len,-.32,3.13,.19,1.37,c);
    if(canopy)band(.04,len-.08,-1.02,2.88,.43,.25,canopy);
    const d=len/bays;
    for(let i=0;i<bays;i++){
      const a=i*d,b=a+d,f=i%2?0x3e484a:glass;
      band(a+.055,b-.055,.06,1.59,2.92,.18,f);
      band(a+.085,b-.085,-.058,2.29,.071,.071,metal);
      band(a+d*.69,a+d*.69+.069,-.06,1.5,2.86,.079,pale);
      band(a+.06,b-.06,-.07,.42,.46,.073,i%3?0x67655e:c);
      band(a,a+.18,-.75,1.59,3,.25,c);
      band(a+.03,b-.05,-.23,3.39,.41,.47,c);
      if(upper){
        band(a+.09,b-.08,.025,5.33,3.41,.21,c);
        band(a+.45,b-.52,-.103,5.26,1.92,.155,0x4e696e);
        for(let v=a+.51;v<b-.55;v+=.72)band(v,v+.055,-.217,5.26,1.93,.075,pale);
        band(a+.06,b-.09,-.39,4.24,.21,1.01,c);
        for(const h of [4.68,4.98])band(a+.12,b-.13,-.84,h,.048,.074,metal);
        for(let v=a+.12;v<=b;v+=.53)band(v,v+.034,-.84,4.6,.8,.039,metal);
        band(a,b,-.16,7.15,.21,.72,pale);
      }
    }
  };
  if(nearby.has(key(-2045,-1142))){
    // East of the green paint. Split the canopies at the delivery doors.
    front(-2033.87,1099,7.25,0xdbd0b5,0x982f33,2,1);
    front(-2034.32,1106.35,7.41,0xb8bab2,0x77945e,2,1);
    front(-2034.72,1113.84,7.11,0xd4ba92,0x417254,2,1);
    front(-2033.5,1124.15,8.4,0xd6c9b0,0x749564,2);
    for(const z of [-1098.6,-1114.3,-1128.2])tree(-2035.21,z,.82,.74);
    // Slatted ferry queue shelter on the other side. Retain the actual
    // terminal facade and all the ticket gates to its west.
    for(let j=0;j<6;j++){
      const a=bridge(-49+j*5.4,3.22),b=bridge(-43.6+j*5.4,3.22);
      panel(a,b,2.94,.13,3.12,0xb6c5c0);
      for(const side of [-1,1]){
        const p=[a[0]+1.38*side,a[1]];
        post(p,.12,2.95,.084,pale);
        rail(p,[b[0]+1.38*side,b[1]],2.78,2.78,.095,metal);
      }
    }
    // Independent elevated promenade. Stairs at the ferry, descending
    // ramp to the north; no walking line or access claim on this deck.
    const height=s=>.13+Math.min(1,s/10.5,(82-s)/48)*4.1;
    for(let i=0;i<25;i++)panel(bridge(i*.42),bridge((i+1)*.42),height((i+1)*.42)-.14,.28,3.15,0xc9c5b6);
    for(const [a,b] of [[10.5,34],[34,82]]){
      const left=bridge(a,-1.63),right=bridge(b,-1.63),end=bridge(b,1.63),start=bridge(a,1.63);
      slab([left,right,end,start,left],0,0xaaa79d,p=>height(p===left||p===start?a:b));
      for(const n of [-1.56,1.56])rail(bridge(a,n),bridge(b,n),height(a)-.17,height(b)-.17,.225,0xbab9ac);
    }
    for(const n of [-1.56,1.56]){
      for(let s=0;s<=82;s+=2)post(bridge(s,n),height(s)-.16,height(s)+1.07,.061,pale);
      for(const t of [.29,.65,1.04])for(const [a,b] of [[0,10.5],[10.5,34],[34,82]])
        rail(bridge(a,n),bridge(b,n),height(a)+t,height(b)+t,.044,pale);
    }
    for(const s of [11.5,20,31,43,54,65,74]){
      panel(bridge(s-.29),bridge(s+.29),height(s)*.5,height(s)-.12,2.28,0xb7b6a8);
      for(const n of [-1,1])rail(bridge(s,n),bridge(s+2,n),.21,height(s+2)-.23,.16,pale);
    }
    for(let z=1151;z<1181;z+=1.13){
      const x=-2036.21-.042*(z-1151);
      rail([x+.16,-z],[x-.17,-z-.04],.11,.88,.083,metal);
      panel([x-.27,-z],[x+.02,-z],.89,.18,.22,0xdec88d);
    }
    for(const z of [1146.85,1182,1235.9]){
      const x=z===1235.9?-2057.34:-2036.04;
      panel([x,-z],[x,-z-1.51],.68,1.18,.81,0x9daba9);
      for(let j=0;j<5;j++)panel([x-.43,-z-.16-j*.29],[x-.43,-z-.31-j*.29],.27,.29,.064,0xf4c449);
    }
  }
  if(nearby.has(key(-2049,-1315))){
    // Follow the surveyed frontage, not a second line of buildings.
    front(-2037.74,1193.4,9.8,0xd6beab,0x668a6c,2,1);
    front(-2038.39,1203.4,8.6,0xc1beb4,0x80898c,2,1);
    front(-2039.32,1213.6,8.55,0x9baaa7,0x577982,2,1);
    front(-2040.18,1223.2,11,0xcab58f,0x567c65,2,1);
    front(-2040.82,1234.56,14.17,0xbcae9c,0x937069,3,1);
    front(-2041.65,1249,14.34,0xd9d1c2,0,3,1);
    front(-2044.24,1284.82,10.38,0xb8ad94,0,2,1);
    front(-2044.67,1295.68,11,0xbebdb1,0x356659,2,1);
    front(-2045.15,1306.85,12,0xb08b72,0x628d6e,3);
    front(-2048.8,1321,7.52,0xb1b2a6,0x575a57,2);
    front(-2047.43,1329,14.84,0xc4b49f,0x6f8377,3,1);
    front(-2048.32,1344.4,10.26,0xb8aea2,0x657b89,2);
    front(-2050.82,1373.35,5.25,0xbdbeaf,0,1);
    front(-2050.17,1384.98,7.22,0xbcab9a,0x6f867c,2);
    front(-2051.04,1396.41,6.83,0xc0b9a6,0x506956,1);
    for(const [x,z] of [[-2047,-1310],[-2049.08,-1336],[-2051.36,-1351],[-2052.6,-1384],[-2055,-1409],[-2056.7,-1454],[-2057,-1476],[-2058.7,-1499]])tree(x,z,1.18,1.13);
    // Harbor edge changes from low coping to an open landing at
    // the shelter, and back to the pale parapet by the harbor mouth.
    for(const [start,end] of [[1228,1261],[1266,1305],[1402,1427]]){
      panel(west(start),west(end),.443,.7,.48,0xa4a398);
      panel(west(start),west(end),.81,.089,.61,0xc1c0af);
      for(let n=start;n<=end;n+=6.15)panel(west(n),west(n+.46),.55,.93,.57,0x8e918b);
    }
    for(const n of [1271,1300,1350,1391,1428,1468]){
      const p=west(n,1.1);
      post(p,.13,5.63,.078,pale);
      post(p,.11,.88,.14,metal);
      for(const sign of [-1,1])rail(p,[p[0]+sign*.89,p[1]],5.61,6.26,.056,pale);
      post(p,6.18,6.32,1.01,pale);
    }
    // Amber-red curb at the parking entrance and the row of steel hoops
    // along the part of the harbor used for mooring.
    for(const n of [1349,1358,1367,1376,1385]){
      const a=west(n,.28),b=west(n+6,.28);
      for(const p of [a,b])post(p,.08,1.04,.052,metal);
      for(const y of [.49,.96])rail(a,b,y,y,.044,pale);
    }
    // Slender trees and guards sit against the waterfront, not in
    // the boarding strip behind the red shelter and dock row.
    for(const [x,z] of pitSites){
      // The tree-photo trunk pivots past the edge of the narrow Gubo
      // sidewalk when the runner turns. Lock wood to its surveyed pit
      // and let only the crown face the camera, in either direction.
      if(z>=-1250){
        const p=[x,z];
        post(p,.104,2.56,.151,0x735946);
        for(const k of [-1,1]){
          const branch=[x+.17,z+k*.69];
          rail(p,branch,1.94,3.31,.09,0x725c4d);
          rail(branch,[x+.22,z+k*1.41],3.31,3.92,.061,0x78604a);
        }
        tree(x,z,1.15,1.14,2.78,.5,true);
      }else tree(x,z,z< -1300?.83:1.15,z< -1300?.8:1.14);
      if(z< -1300)for(const dx of [-.46,.46])rail([x+dx,z],[x+dx*.38,z],.12,1.51,.041,0x735845);
    }
  }
}
