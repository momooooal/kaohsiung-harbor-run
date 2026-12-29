// #30–39, recorded run only. Use the frame of the host shell on each
// side of the turn. Offsets and the unmeasured finish dimensions are
// visual approximations. None of these markings is a new walkable link.
import {portLane as fish} from './fishing-port.js?v=east29';
import {linhaiPoint as lh} from './linhai-street.js?v=pier';
const apron=(s,x)=>[-2027.1-.045*s+x,-942.1-s];
const pier=(s,n)=>[-1964-.99451*s+.10468*n,-1081+.10468*s+.99451*n];
const north=(s,x)=>[-2040.88-.048*(s-1152)+x,-s];
const west=(s,x)=>[-2064.6-.051*(s-1265)+x,-s];
const corner=(x,z)=>[x+.046*(z+990),z];

export function ferryFinishGround({quad,strip}){
  const band=(p,a,b,r,t,y,m)=>quad(p(a,r),p(a,t),p(b,r),p(b,t),y,m);
  // 44–78 Binhai 1st Rd Lane 57 Alley 3, looking west. Short groups
  // of muted pavers across the grey flags, then the plain market apron.
  band(fish,239,368.8,-1.42,3.35,.086,'c9Grey');
  band(fish,239,368.8,3.27,4.56,.089,'quayApron');
  for(let s=239.2;s<368;s+=6.1){
    band(fish,s,Math.min(s+1.38,368.8),-.88,2.03,.089,'c9Rose');
    for(let i=0;i<4;i++){
      const a=s+1.525*i;
      if(a<368.8)band(fish,a,a+.022,-1.42,3.35,.091,'quayApron');
    }
  }
  for(const k of [-.88,.57,2.03])band(fish,239,368.8,k,k+.023,.091,'quayApron');
  // End of the pedestrian aisle at the actual bike docks. Preserve
  // the short zebra and the curved ends of the two parking islands.
  for(let z=-983;z<-964;z+=1.12)band(corner,-2003.91,-2002.31,z,z+.064,.093,'line');
  band(corner,-2003.98,-2003.91,-983,-964,.094,'line');
  // White circulation arrows go north on the east aisle, opposite to
  // the runner. Do not use the painted vehicle direction for navigation.
  const aisle=[[-2021.39,-957.6],[-2020.7,-954.8],[-2019.42,-952.56],
    [-2017.8,-950.91],[-2015.75,-949.9],[-2013.38,-949.46],[-2011.12,-949.7],
    [-2009.09,-950.46],[-2007.35,-951.99],[-2006,-953.97],[-2005.49,-956.3]];
  strip(aisle,.137,'line',.093);
  for(const k of [-1,1])strip([[-2005.76+k*.51,-955.16],aisle.at(-1)],.152,'line',.094);
  band(corner,-2006.89,-2006.7,-976.8,-971.1,.092,'line');
  quad(corner(-2007.46,-976.65),corner(-2006.13,-976.65),
    corner(-2006.84,-978.06),corner(-2006.75,-978.06),.093,'line');
  for(const x of [-2020,-2009])band(corner,x-.052,x+.052,-986,-959,.092,'line');
  for(let z=-982.46;z<-958;z+=4.48){
    band(corner,-2025.43,-2020,z,z+.024,.087,'quayApron');
    band(corner,-2009,-2002.61,z,z+.024,.087,'quayApron');
  }
  // The portico changes to the painted lane inside the arch. The
  // adjoining car gate and island remain entirely independent.
  band(apron,15.7,97,2,3.54,.09,'xinguangGranite');
  for(let s=16;s<97;s+=2.16)band(apron,s,s+.024,2.03,3.46,.094,'quayApron');
  quad(apron(97,2.02),apron(97,3.54),pier(67.68,24.94),pier(65.84,24.94),.091,'slabs');
  band(pier,65.84,67.68,22.93,24.95,.093,'slabs');
  // Red brick, narrow dark gutter and light headers on the street side
  // of the blocks. Clear of both the Gubo and Gunan crosswalks.
  for(const [a,b] of [[1152,1190],[1194,1222],[1226,1260]]){
    band(north,a,b,.08,.24,.096,'slabs');
    band(north,a,b,.24,.46,.095,'quayApron');
    for(let s=a+1.9;s<b-.5;s+=2.94)band(north,s,s+.04,.23,3.21,.099,'slabs');
  }
  // Keep the dock's broad, pale loading cuts between brick runs.
  for(const [a,b] of [[1270,1304],[1304,1326],[1347,1393],[1437,1467]]){
    band(west,a,b,.42,1.03,.086,'slabs');
    for(let s=a+1;s<b;s+=2.94)band(west,s,s+.04,1.03,5,.083,'slabs');
  }
  // Across from the school, parking and pedestrian strips stop at
  // different positions. Do not bridge the breaks at the side streets.
  for(const [a,b,l,r] of [[22,57,-11.38,-9.1],[74,126,-14.32,-9.45],
    [154,215,-13.9,-9.41],[241,267,-12.42,-9.21],[313,347,-12.23,-9.04],
    [351,381,-12.92,-9.4],[402,431,-13.01,-9.39],[434,463,-12.29,-9.05],
    [491,504,-10.8,-8.58],[506,528,-11.7,-8.92],[542,570,-12.5,-9]]){
    band(lh,a,b,r-.23,r,.101,'slabs');
    for(let s=a+.29;s<b;s+=2.18)band(lh,s,s+.031,l,r-.23,.1,'quayApron');
  }
  // The turning wedge stays painted. White arced edge of the corner
  // and diagonal joints on the north-side station forecourt.
  strip([[598,-10],[599.23,-13.24],[601.24,-15.55],[604.43,-16.3],[609,-16.53]].map(t=>lh(...t)),.118,'parkCurbRed',.098);
  for(let n=-52;n<-23;n+=2.69)band(lh,598.7,602.8,n,n+.052,.094,'quayApron');
}

export function ferryFinishObjects({panel,beam,P}){
  const wall=(p,a,b,r,y,h,w,c)=>panel(p(a,r),p(b,r),y,h,w,c);
  const rod=(p,s,r,h,t,n,y,w,c)=>beam(P(p(s,r),h),P(p(t,n),y),w,c);
  const white=0xe1e2d5,grey=0x828987,steel=0x555d5a,glass=0x3d5459;
  // Narrow and deep enclosures on the water face. The returns are
  // visible in reverse and the old row remains visible above and below.
  for(const [a,b,c] of [[246,253,0x985381],[263,267,0xad6983],[282,289,0x687eaf],
    [308,314,0x5977a5],[323,328,0xaf765d],[347,352,0x558d93]]){
    wall(fish,a,b,-.65,4.23,.14,1.4,c);
    wall(fish,a,b,-.65,6.15,.16,1.4,c);
    for(const u of [a,b]){
      for(const r of [-1.24,-.04])rod(fish,u,r,4.21,u,r,6.23,.061,c);
      for(const h of [4.77,5.25])rod(fish,u,-1.25,h,u,0,h,.033,c);
    }
    for(let s=a+.05;s<b;s+=.38)rod(fish,s,-.015,4.27,s,-.015,5.21,.022,c);
    for(const h of [4.54,5.22])wall(fish,a,b,-.012,h,.063,.069,c);
  }
  // Last gable facing the market. The alley runs west, then south past
  // this wall. Keep the entrance and the docked bikes on separate faces.
  const endFace=(r,k)=>fish(366+k,r);
  wall(endFace,-10.68,-1.58,.062,5.53,11.06,.16,0xd65589);
  for(const r of [-9.12,-5.67,-3.17]){
    for(const y of [1.64,5.49]){
      const h=y===1.64&&r===-5.67?2.97:1.41;
      wall(endFace,r-.8,r+.8,.18,y,h,.099,glass);
      wall(endFace,r-.94,r+.94,.34,y+h/2,.1,.59,0xb54471);
      for(let j=-3;j<=3;j++)wall(endFace,r+j*.205-.018,r+j*.205+.018,.242,y,h,.04,white);
    }
  }
  // Reveal the rolled metal roof and shadow line down the glazed
  // warehouse. Keep the lightwell and vehicle barrier open below.
  for(let i=0;i<22;i++){
    const s=4.49*i;
    wall(apron,s,s+4.49,2.87,5.45,.26,.19,0x52585c);
    wall(apron,s,s+4.49,2.88,5.66,.12,.22,white);
    rod(apron,s,1.83,4.55,s,2.84,5.34,.05,steel);
  }
  for(const r of [7.33,24.36]){
    for(let s=59.16;s<69.21;s+=.54)wall(pier,s,s+.026,r,6.46,5.28,.065,0xa85239);
    for(const s of [59.16,68.21])wall(pier,s,s+.8,r,1.96,3.75,.29,0xbc6e49);
  }
  // Long horizontal shelves run behind the white ferry waiting rails.
  for(const n of [2,4.47]){
    const p=(s,x)=>[-2053.84-.051*s+x,-1139.1-s];
    for(const h of [.66,1.06,2.61])wall(p,-49,-16.6,n,h,.085,.091,white);
    for(let s=-49;s< -17;s+=2.7)rod(p,s,n,.13,s,n,2.93,.047,white);
  }
  // The brick walk is on the east side before Gunan. Follow the
  // recessed upper-storey terraces without closing the turning gaps.
  for(const [x,a,len,c] of [[-2037.74,1193.4,9.8,0xd1bea5],[-2038.39,1203.4,8.6,0xbbbcb2],
    [-2040.18,1223.2,11,0xc7b98e],[-2041.65,1249,14.34,0xf1eee6]]){
    const p=(s,n)=>[x-.05*s+n,-a-s];
    wall(p,0,len,-.39,7.21,.24,1.37,c);
    for(let s=.27;s<len;s+=3.38){
      rod(p,s,-.8,4.28,s,-.8,7.15,.046,white);
      wall(p,s,Math.min(s+2.97,len),-.84,6.89,.18,.23,steel);
    }
  }
  for(const [a,b] of [[1266,1304.9],[1402,1426.9]]){
    for(let s=a;s<b-1;s+=2.38)wall(west,s,s+.049,.25,.43,.66,.04,grey);
    wall(west,a,b,.28,.71,.09,.1,white);
  }
  // Stone caps and verge separate the footway from the school hedges.
  for(const [a,b,r] of [[74,128,-15.7],[154.4,207,-14.2]]){
    wall(lh,a,b,r,.67,.083,.51,0xd1cec2);
    for(let m=a+.3;m<b-1;m+=3.98){
      wall(lh,m,m+.14,r,.48,.75,.54,0x98958c);
      wall(lh,m+.15,Math.min(m+3.98,b),r-.87,1.04,.53,1.24,(m%9<4?0x475a31:0x5c723e));
    }
  }
  // Undersides, transoms and set-back glazing follow the separate
  // polychrome awnings on both sides of the brick portico. No names
  // inferred from indistinct lettering.
  for(const [a,b,r] of [[240,247,-12.6],[248,257,-12.9],[257,263,-12.9],[263,268,-12.8],
    [287,294,-12.1],[294.5,301,-12.3],[401.7,410,-13.1],[410,415,-13.1],[416.2,422,-12.94],[422,431,-12.9]]){
    wall(lh,a+.22,b-.22,r+.12,1.58,2.87,.123,glass);
    wall(lh,a+.2,b-.2,r+.28,2.42,.08,.17,white);
    for(const x of [a+.26,(a+b)*.5,b-.35]){
      wall(lh,x,x+.078,r+.26,1.56,2.86,.13,grey);
      rod(lh,x,r+.14,3.15,x,r+2.6,3.15,.046,steel);
    }
    wall(lh,a+.09,b-.09,r+2.22,4.35,.11,.44,white);
  }
  // O1-2 forecourt, June road view. Small returns on the existing
  // short concrete bollards; open corners for the final crossing.
  for(const r of [-52.03,-48.51,-44.99,-41.47,-37.95,-34.43]){
    wall(lh,598.105,598.615,r,.804,.076,.514,0xd8d6c7);
    wall(lh,598.106,598.615,r,.69,.048,.507,grey);
  }
  for(const r of [-51.3,-46.63,-41.96,-37.29]){
    for(const dx of [-1.54,1.55])panel(lh(604.52+dx,r-2.28),lh(604.52+dx,r+2.28),3.7,.29,.183,white);
    for(let delta=-1.99;delta<2.3;delta+=.74)wall(lh,603,606.06,r+delta,3.60,.09,.08,0xb1b4ae);
  }
}
