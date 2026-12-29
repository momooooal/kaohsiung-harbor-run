// Reuse the Linhai survey axes. s grows from the tunnel toward O1-2,
// r < 0 is the school side. Dimensions are visual, not kerb measurements.
import {linhaiPoint as at} from './linhai-street.js?v=pier';

// These survey points are road-axis signal nodes. Put the signal heads
// on arms from the actual corners, never a pole in the traffic lane.
const signalNodes=new Set(['-1780.9,-1392.6','-1853.1,-1437.1','-1990.9,-1521.7',
  '-1637.6,-1305.2','-1922.4,-1479.5','-1713.3,-1351.4','-1535.3,-1263.7',
  '-1529.4,-1238.4','-1557,-1256.2','-1551.5,-1235.8']);
export const linhaiSignal=p=>signalNodes.has(p.join());

export function hamasenWalk(quad,strip){
  const patch=(a,b,r,t,y,ink)=>quad(at(a,r),at(a,t),at(b,r),at(b,t),y,ink);
  const edge=(line,w,ink,y)=>strip(line.map(([m,r])=>at(m,r)),w,ink,y);
  // Two separate green shoulders; the double yellow ends before the
  // stop bar. The parking apron is outside the shoulder.
  patch(-64,-16,-13.65,4.32,.078,'road');
  patch(-54,-22,4.29,12.45,.08,'slabs');
  for(const r of [-4.96,-4.64])patch(-59,-23.2,r-.055,r+.055,.086,'yellow');
  patch(-23.33,-22.99,-4.64,1.97,.088,'line');
  for(const m of [-51,-48.2,-45.4,-42.6,-39.8,-37,-34.2,-31.4,-28.6,-25.8]){
    patch(m,m+.09,5.42,10.08,.085,'line');
    patch(m,m+2.8,10,10.08,.085,'line');
  }
  for(const [a,b,r,t] of [[-57,-23.1,-13.62,-11.52],[-56,-22.6,2.04,4.11]]){
    patch(a,b,r,t,.091,'binhaiPaint');
    for(const y of [r,t])patch(a,b,y-.055,y+.055,.094,'line');
  }
  // Round the brick lip from the northbound stop, with pavement at
  // both landings and white stripes that stop at the green margins.
  edge([[-14.9,14.6],[-18.66,8.41],[-20.6,5.06],[-22.44,3.26]],4.92,'binhaiBrick',.087);
  edge([[-12.7,13.6],[-16.4,7],[-17.98,4.19],[-20.18,2.36],[-22.6,2.09]],.15,'parkCurbRed',.09);
  patch(-29.5,13,-16,-11.1,.089,'slabs');
  patch(-57,-29.5,-15,-13.56,.089,'path');
  edge([[-56.8,-11.45],[-23.1,-11.45]],.107,'parkCurbRed',.096);
  edge([[-23,-11.55],[-22.56,-11.92],[-22.38,-12.31],[-22.38,-15.29]],.106,'parkCurbRed',.097);
  edge([[-53,2.14],[-55,2.42],[-56.28,3.08],[-57.42,4.28],[-58.07,6.4]],1.87,'binhaiPaint',.092);
  edge([[-23.1,2.04],[-52.86,2.04],[-54.9,2.26],[-56.28,2.98],[-57.47,4.22],[-58.17,6.36]],.115,'parkCurbRed',.096);
  for(let m=-55.8;m<-29.6;m+=1.64)patch(m,m+.021,-14.83,-13.68,.092,'quayApron');
  for(const m of [-52.2,-44.12,-30.54]){
    patch(m,m+.58,-13.96,-13.67,.095,'quayApron');
    for(let i=0;i<6;i++)patch(m+i*.094,m+i*.094+.031,-13.96,-13.67,.096,'slabs');
  }
  for(let r=-10.89;r<=1.84;r+=1.06)patch(-21.42,-17.83,r,r+.51,.094,'line');
  // The side road interrupts the north footway, not the entire block.
  patch(-14.1,.42,-16.1,-10.98,.092,'road');
  for(let m=-13.9;m<-.32;m+=1.13)patch(m,m+.47,-13.94,-10.98,.096,'line');
  for(let j=0;j<4;j++){
    const a=-13.95+3.29*j,b=-10.78+3.29*j;
    edge([[a,-10.07],[b,-5.49],[a,-.91],[b,3.67],[a,8.24]],.09,'yellow',.08);
    edge([[b,-10.07],[a,-5.49],[b,-.91],[a,3.67],[b,8.24]],.09,'yellow',.08);
  }
  edge([[10,-12.04],[13.2,-11.84],[20.4,-10.22],[21.1,-10.19]],3.05,'slabs',.089);
  // Unlike the yellow-box junction, the shops have recessed thresholds
  // and gaps for driveways. Do not stripe every break in the kerb.
  for(const [a,b,r,t] of [[1,14,7.6,14.4],[14,60,4.4,12.1],[78,105,4.36,8.1],
    [151,207,4.38,7.56],[240,304,4.35,6.9],[318,363,4.39,7.31],
    [355,382,-13.2,-12.4],[433,456,-20.41,-12.2]]){
    patch(a,b,r,t,.072,'slabs');
  }
  for(const [a,b,r] of [[58.62,73.08,-10.21],[216,240,-10.21],[301.5,312,-10.6],
    [348,349,-10.81],[382,401,-10.28],[465,490,-9.18],[529,541,-9.51]]){
    patch(a,b,r-2.5,r+2.5,.078,'road');
  }
  for(const [m,n,r] of [[60.1,71.5,-10.1],[221,237.5,-10.3]]){
    for(let j=m;j<n-.4;j+=1.09)patch(j,j+.51,r-1.46,r+1.46,.088,'line');
  }
  // Forecourt and station corner: reuse the city's mapped, angled zebra
  // edges (including their midpoint). Leave the bus loading lane outside.
  patch(544.9,579.1,-51,-9.1,.081,'retailConcrete');
  patch(545.4,547,-38,-12.6,.084,'westShoreTiles');
  patch(566.95,578.64,-17.74,-13.78,.085,'grass');
  patch(571,580.2,-13.78,-8.8,.09,'slabs');
  edge([[567,-8.69],[575.3,-8.69],[578.1,-9.63],[579.73,-11.7],[580.14,-14.8]],.16,'parkCurbRed',.095);
  patch(579.85,597.89,-55.4,-9.6,.077,'road');
  patch(579.85,600.13,-9.6,9.46,.077,'road');
  patch(597.9,601.67,-17.65,-9.6,.077,'road');
  edge([[600.28,-23],[600.31,-19.92],[602.4,-17.93],[610.7,-16.93],[615.9,-17.07]],.15,'slabs',.084);
  // A signalized intersection with a painted wedge, not a planted
  // island blocking the last metres of the pedestrian crossing.
  for(let m=580.48;m<587.83;m+=.91){
    const span=(588-m)*.69;
    edge([[m,-15.73],[m+span,-15.73-span*.36]],.27,'line',.086);
  }
  edge([[582,-20],[590.77,-21.56],[597.43,-22.78]],.21,'line',.086);
  for(let m=584;m<597;m+=2.8)edge([[m,-11.55],[m+1.36,-11.85]],.14,'line',.085);
  patch(599,625,-26.57,-19.1,.083,'slabs');
  patch(608.9,621,-21.53,-19.44,.085,'grass');
  patch(597.9,605.1,-56.53,-18.98,.09,'slabs');
  patch(600.02,608.15,-19.1,-15.7,.089,'slabs');
  for(let j=-54;j<=-23;j+=2.68)patch(598,603,j,j+.026,.093,'path');
  for(const [a,b] of [[-55,-43],[-40,-30],[-28,-22]])patch(597.64,597.89,a,b,.094,'westShoreTiles');
  for(const m of [594,597.4])patch(m,m+.1,-46,-26,.083,'line');
  for(const r of [-45.96,-25.95])patch(594,597.4,r,r+.11,.083,'line');
  for(const r of [-41,-38.8,-32.7])patch(598.71,599.48,r,r+1.3,.096,'path');
}

export function hamasenFrontage({nearby,key,panel,beam,P,tree,group}){
  const active=m=>nearby.has(key(...at(m,0)));
  const face=(a,b,r,y,h,d,c)=>panel(at(a,r),at(b,r),y,h,d,c);
  const side=(m,a,b,y,h,d,c)=>panel(at(m,a),at(m,b),y,h,d,c);
  const post=(m,r,y,h,w,c)=>beam(P(at(m,r),y),P(at(m,r),h),w,c);
  const chalk=0xeee9da,alloy=0x818782,slate=0x475251,glass=0x49626a;
  function plate(text,m,r,y,width,h,bg,ink,flip=false){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=100;
    const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,100);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 62px "Microsoft JhengHei",sans-serif';
    ctx.fillStyle=ink;ctx.fillText(text,384,51,728);
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const mat=new THREE.MeshLambertMaterial({map});
    mat.addEventListener('dispose',()=>map.dispose());
    const center=at(m,r),mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,h),mat);
    mesh.position.set(center[0],y,center[1]);mesh.rotation.y=-Math.atan2(.5228,.8525)+(flip?Math.PI:0);
    group(...center).add(mesh);
  }
  // Cornice, shop fascia, vertical channel and awning returns. The signed
  // setback keeps every canopy on the outside of its own building.
  function shop(a,b,r,ink,h,projection){
    const dir=Math.sign(r),lip=r-dir*projection;
    face(a,b,r,h+.32,.65,.18,ink);
    face(a,b,(r+lip)/2,h,.1,projection,ink);
    face(a,b,lip,h-.09,.25,.07,ink);
    for(const m of [a+.08,b-.08]){
      side(m,r,lip,h-.1,.16,.086,alloy);
      beam(P(at(m,r),h+1.06),P(at(m,lip),h),.029,alloy);
    }
    for(let m=a+.2;m<b-.05;m+=1.3)side(m,r,lip,h-.067,.044,.062,slate);
  }
  for(const [m,r,reach] of [[58.1,-8.21,4.11],[143.4,-8.28,3.15],
    [219.2,-8.09,4.3],[313.98,-8.1,4.36],[381.67,-8.1,4.24],
    [464.1,-7.56,3.68],[602.4,-19.32,4.21],[599.3,11.63,-5.45],[578.3,10.13,-4.1]]){
    if(!active(m))continue;
    const t=r+reach;
    post(m,r,.1,5.42,.097,alloy);
    for(const y of [.23,.6,.97])post(m,r,y,y+.18,.105,0xd59934);
    beam(P(at(m,r),4.38),P(at(m,r+reach*.59),5.31),.046,alloy);
    side(m,r,t,5.31,.136,.15,alloy);
    side(m,t-.59,t+.59,4.99,.41,.38,0x364840);
    for(const z of [t-.37,t,t+.37])face(m-.25,m+.25,z,4.98,.23,.23,0x252d29);
    side(m,r-.21,r+.21,2.95,.71,.32,slate);
  }
  if(active(-26)){
    // Harbour office on the north edge, set back from the painted walk.
    // Keep a recess between the two stone beds. The sign projects
    // over the doors, not over a continuous plinth across the opening.
    face(-46.82,-36.8,-14.07,3.68,.92,1.36,0x352f27);
    plate('臺灣港務股份有限公司高雄港務分公司',-41.81,-13.367,3.68,9.84,.85,'#302b22','#eed49b');
    for(const m of [-43.51,-42.38,-41.25,-40.12]){
      face(m-.544,m+.544,-14.61,1.68,3.02,.09,0x2c3838);
      post(m-.56,-14.53,.1,3.22,.042,alloy);
      face(m-.54,m+.54,-14.54,1.11,.054,.07,alloy);
      face(m-.54,m+.54,-14.54,2.67,.057,.07,alloy);
      post(m+(m < -41.82 ? .43 : -.43),-14.47,.91,1.5,.025,alloy);
    }
    for(const m of [-44.38,-39.25])face(m-.33,m+.33,-14.19,1.66,3.13,.93,0x3c3631);
    // Paired transformer poles on the lane corner, clear of the turn.
    for(const m of [-25.9,-24.7]){
      post(m,-14.59,.08,9.25,.163,0xb3a997);
      side(m,-15.06,-14.06,1.32,2.57,.79,slate);
      for(let y=.18;y<2.31;y+=.44)beam(P(at(m-.36,-14),y),P(at(m+.36,-14),y+.46),.084,0xeeb93c);
      side(m,-15.49,-13.68,8.52,.14,.16,alloy);
      post(m,-14.18,5.17,6.37,.33,0x416573);
    }
    for(const h of [5.14,6.51,8.16])face(-26.3,-24.32,-14.43,h,.12,.65,slate);
    // Cast-iron drainage and the end post at the parking side.
    side(-23.3,4.88,7.16,.098,.02,.44,slate);
    for(let k=0;k<14;k++)face(-23.51,-23.08,5+k*.15,.117,.027,.042,alloy);
    post(-21.63,5.84,.1,4.4,.078,alloy);
    for(const m of [-20.9,1.62]){
      post(m,-14.1,.1,5.18,.107,alloy);
      face(m-1.42,m+1.42,-14.14,4.52,.58,.1,0x267153);
      plate('臨海二路',m,-14.055,4.52,2.69,.52,'#195f45','#fff');
    }
  }
  if(active(74)){
    // Corner: alternating covered recesses and the three bands below
    // the convenience-store fascia, before the school wall begins.
    shop(22.84,34.82,-11.03,0x485651,3.06,1.78);
    shop(44.8,50.5,-10.17,0x476a59,3.18,1.52);
    for(const [h,c] of [[3.05,0x328560],[3.22,0xd45036],[3.42,0xec922f]]){
      face(50.51,58.67,-9.04,h,.14,.19,c);
      side(58.64,-14.6,-9.04,h,.14,.13,c);
    }
    face(50.48,58.75,-9.64,3.27,.77,1.02,chalk);
    for(const [a,b,r,c] of [[14,20,12.15,0xb39372],[43.2,52,10.91,0x78766c],
      [52.15,59.55,10.91,0x547566],[68.8,76.8,5.02,0xa36e53],
      [88.4,97,7.3,0xa43332],[97.2,105.3,7.24,0x484e51],
      [149.7,157.3,6.5,0x7e503c],[164,173,7.21,0x305e78],
      [174.2,181,7.37,0x997865],[199,206,7.7,0x727366]]){
      shop(a,b,r,c,3.21,1.53);
    }
    // Workshop with striped awning across from the school.
    for(let m=88.45;m<96.7;m+=.59)face(m,m+.24,6.54,3.272,.025,1.61,chalk);
    plate('SYM',92.64,7.18,3.54,4.9,.55,'#aa202b','#fafafa',true);
    for(const [a,b] of [[88.4,97],[97.2,105.3]]){
      face(a,b,7.48,1.6,2.95,.23,0x383a37);
      face(a,b,7.8,4.18,8.1,.4,0xc3baac);
      face(a+.4,b-.4,7.5,5.13,1.87,.21,glass);
      for(let m=a+.18;m<b;m+=1.42)post(m,7.35,4.26,6.08,.047,alloy);
    }
  }
  if(active(319)){
    shop(232.9,248.5,7.44,0x9c8277,3.33,1.7);
    shop(252.4,263,8.48,0x6b756a,3.23,1.88);
    shop(273,286.96,6.1,0xb4997c,3.21,1.46);
    shop(288.55,303.5,6.24,0x7a644c,3.48,1.28);
    // Paneled market wall, utility cabinets and round colonnade.
    // The columns stand behind the painted curb, not on the crossing.
    // The curved upper screen wraps the corner; beneath it the return
    // sits back from the side lane. Keep the lane and shutter recess open.
    face(313.5,345.7,-20.48,3.55,7.03,12.79,0xbba995);
    face(313.4,345.7,-13.68,2.24,4.31,.47,0xc7b59f);
    side(313.36,-26.85,-13.53,2.01,3.94,.28,0xbba994);
    for(const r of [-17.4,-22.36]){
      side(313.17,r-2.16,r+2.16,1.83,3.36,.15,0x646861);
      for(let y=.63;y<3.39;y+=.3)side(313.07,r-2.13,r+2.13,y,.064,.09,0x939283);
      side(312.79,r-2.24,r+2.24,3.62,.25,1.1,0x567969);
    }
    side(312.52,-26.91,-15.57,5.63,2.94,.32,0xd4c8b0);
    for(let r=-26.44;r< -16;r+=3.49)post(312.29,r,4.14,7.23,.087,alloy);
    for(let j=0;j<6;j++){
      const edge=k=>at(315.34-2.98*Math.cos(k*Math.PI/12),-15.58+2.98*Math.sin(k*Math.PI/12));
      panel(edge(j),edge(j+1),5.59,2.94,.21,0xdaceb6);
      for(const h of [4.15,7.09])panel(edge(j),edge(j+1),h,.16,.26,alloy);
    }
    for(const r of [-23.6,-18.3])side(345.78,r-2.03,r+2.03,4.78,1.77,.16,glass);
    for(const m of [334.4,336.1,337.8,339.5,341.2,342.9,344.6]){
      face(m-.63,m+.63,-11.93,.35,.48,.6,0xc2baa4);
    }
    for(let h=.44;h<3.94;h+=.34)face(313.55,345.6,-13.42,h,.032,.03,0xa69781);
    for(const m of [316.1,321.4,326.7,332,337.3,342.6]){
      face(Math.max(m-2.56,315.34),m+2.57,-12.97,5.61,2.89,.62,0xdfd2bb);
      if(m>317)post(m-2.55,-12.62,4.12,7.28,.089,alloy);
      for(let n=-2;n<=2;n++)if(m+n>315.33)face(m+n-.04,m+n+.04,-12.61,5.58,2.61,.047,0xc2b6a4);
    }
    face(313.42,345.4,-12.48,4.03,.32,2.06,0xdccebb);
    for(const m of [332.15,336.28,340.41,344.54]){
      post(m,-12.36,.12,4.04,.31,chalk);
      for(const y of [.27,3.74])post(m,-12.36,y,y+.26,.42,0xaaa494);
    }
    for(const m of [317,318.46,321.78,323.04,324.3,325.56,326.82,328.08]){
      face(m-.58,m+.58,-12.37,.85,1.53,.73,m<320?0x4e796e:0xc1c2b9);
      face(m-.61,m+.61,-12.35,1.63,.069,.78,alloy);
      face(m-.53,m+.53,-11.99,.18,.18,.12,slate);
      for(let h=.86;h<1.22;h+=.078)face(m-.37,m+.3,-11.99,h,.034,.06,alloy);
    }
    shop(353,359.3,-12.41,0xb2aa91,3.58,2.03);
    shop(365.4,372.8,-11.43,0x31658e,3.35,1.83);
    shop(373.1,381.44,-11.51,0x97734e,3.29,1.4);
    shop(456.95,465.7,-10.51,0x796859,3.1,1.32);
    shop(490,503.94,-11.14,0x566560,3.25,1.57);
    shop(516.5,529.2,-10.24,0x818579,3.37,1.41);
  }
  if(active(564)){
    // Open pump islands with blue fascias. No solid shop across the drive.
    side(545.24,-49.6,-13.62,1.23,2.33,.19,0x8c8275);
    for(let r=-48;r<=-14;r+=2.75)post(545.33,r,.1,2.65,.056,slate);
    face(545.6,567.2,-50.31,2.48,4.89,6.31,0xb1b5ab);
    face(546,567.1,-47.1,2.36,2.91,.11,glass);
    for(const [a,b,m] of [[-36.4,-14.35,558.46],[-44.46,-37.2,554.32]]){
      const mid=(a+b)/2;
      side(m,a,b,5.48,.49,8.73,chalk);
      for(const [y,h,c] of [[5.62,.67,0x2861ad],[6.03,.15,chalk],[6.21,.23,0xcb402b]]){
        face(m-4.42,m+4.42,b,y,h,.19,c);
        face(m-4.42,m+4.42,a,y,h,.19,c);
        for(const t of [m-4.42,m+4.42])side(t,a,b,y,h,.16,c);
      }
      side(m,a+.85,b-.79,.18,.2,2.22,0xb49e87);
      for(const r of [mid,...(b-a>10?[a+3.07,b-3.07]:[])]){
        post(m,r,.25,5.32,.46,0xd6c5aa);
        face(m-.8,m+.8,r+1.51,1.38,2.29,.73,0xe4e2cb);
        face(m-.65,m+.65,r+1.89,1.75,.73,.062,slate);
        face(m-.75,m+.75,r+1.9,.49,.36,.054,0xb54837);
        for(const x of [m-.92,m+.92])post(x,r+1.43,.3,2.41,.044,slate);
      }
    }
    face(567.35,578.49,-14.05,.36,.64,.41,0xada697);
    face(567.6,578.22,-14.82,.69,.73,1.24,0x758241);
    tree(...at(574.71,-16.54),.73,.72);
    // End wall behind the south landing and its pair of planter lips.
    face(606.25,620.98,-24.7,.68,1.24,.5,0x999b91);
    face(606.25,620.98,-24.72,1.41,.26,.73,0x484d4e);
    for(const m of [609.54,616.72])tree(...at(m,-20.43),.72);
    for(const m of [607.1,609.84,612.57])post(m,-18.56,.1,.81,.145,slate);
    post(578.04,-15.05,.12,5.44,.11,alloy);
    side(578.04,-15,-10.6,5.33,.14,.17,alloy);
    side(578.04,-11.93,-10.8,4.96,.37,.42,slate);
    // Roadside row, kerbside stop, stone parapet and roof returns of O1-2.
    for(const r of [-52.03,-48.51,-44.99,-41.47,-37.95,-34.43]){
      side(598.36,r-.24,r+.24,.43,.71,.48,0xc8c2b2);
    }
    for(const r of [-46.17,-30.53])post(598.22,r,.1,4.82,.084,alloy);
    post(598.61,-39.9,.1,2.84,.075,slate);
    side(598.61,-40.83,-38.97,2.87,.102,.88,0x3c7294);
    side(598.68,-40.48,-39.39,1.68,1.55,.17,0x45647d);
    side(598.79,-40.37,-39.49,1.68,1.31,.064,chalk);
    side(603.63,-53.16,-34.89,.67,1.14,.43,0x7e807a);
    for(const r of [-51.4,-47.98,-44.56,-41.14,-37.72]){
      side(603.83,r-.16,r+.16,2.31,2.51,.53,0xcecbc1);
    }
    for(const r of [-51.3,-46.63,-41.96,-37.29]){
      side(604.52,r-2.24,r+2.24,3.74,.14,3.29,0xe5e0cd);
    }
  }
}
