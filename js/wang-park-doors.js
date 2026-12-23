// Pedestrian views, 2025-11. The two walks have different street openings.
// The north gate leads along the old dormitories, then around the wall.
// The glass stair tower is only on the short route to the side of G.
// The old radius test missed the west end of both rows of cottages.
export const dormitory=(x,z)=>x===1895&&(z===708||z===723)||x===1897&&z===739;

// Positive s runs along the wall toward the south, d out into the garden.
// The stop and the platform are measured in the same local frame.
function wall(x,z,dx,dz){
  const len=Math.hypot(dx,dz),tx=dx/len,tz=dz/len;
  return {tx,tz,pos:(s,d)=>[x+s*tx-d*tz,z+s*tz+d*tx]};
}
const office=wall(1851,773,3,7),gallery=wall(2006.49,737.76,4.34,12.05);
// This apron is outside the railing. The glass door to the north and
// the timber door to the south are not alternate WC entrances.
const signStop=gallery.pos(5.3,2.92);
export const parkDoors=[
  {
    id:'park-office-toilet',label:'王創辦人辦公室旁公廁',
    line:[[2014.6,693.3],[2011,698.4],[2007.9,703.4],[1992,709.4],[1970,717.65],
      [1955.3,723.2],[1952.2,715],[1947.8,716.5],[1943.6,717.9],[1919.1,726.6],
      [1896.2,734.3],[1895.7,742.1],[1885.7,746.6],[1840.3,763.1],
      [1843.4,767.6],[1847.15,780.36],office.pos(5.98,4.15)],
    widths:[3.3,3.5,4,4,4,3.1,2.5,2.3,2.3,2.65,2.5,3,3.5,3.5,3.2,3,2],
    pin:'木平台前',
    note:'由園區入口經宿舍巷，繞過矮牆，至辦公室旁的木平台前。兩組紅色鋪面都在木緣下方，平台有高差，請先向園方確認無階入口。'
  },
  {
    id:'park-g-toilet',label:'日月私饗旁洗手間',
    line:[[2033.6,719],[2031,722],[2025,723.14],[2016.35,726.45],[2014.9,731.9],
      [2012.5,733.1],[2005,735.9],[2003.3,736.7],
      signStop,gallery.pos(7,2.45),gallery.pos(7.05,1.25),gallery.pos(6.33,1.18)],
    widths:[2.4,2.8,2.8,2.4,2.5,2.6,2.5,2.4,2.4,1.9,1.65,1.65],pin:'階梯前',
    note:'經玻璃梯間旁步道，繞到 G 棟西側扶手旁的階梯前。',
    wheelStop:{end:signStop,label:'G 棟西側洗手間指標前',pin:'指標前',
      note:'沿玻璃梯間外側平路到西側洗手間指標前，停在白扶手外。入口有階梯。南側坡道接木門，北側坡道接玻璃門。門後能否通往廁所，請先洽園方。'},
    modes:['walk','run','bike','cane']
  }
];

export function parkDoorGround(strip){
  for(const door of parkDoors)strip(door.line,door.widths,door.id==='park-g-toilet'?'restroomConcrete':'slabs',.092);
  // The strip around the corner meets the facade drain, not a grass verge.
  const glass=wall(2026,726,-8,3).pos;
  strip([glass(0,1.53),glass(8.71,1.53)],2.9,'restroomConcrete',.090);
  const p=wall(2020,733,-14,5).pos;
  strip([p(0,1.55),p(14.85,1.55)],2.7,'restroomConcrete',.091);
  for(let i=1;i<21;i++)strip([p(i*.7,.42),p(i*.7,2.8)],.018,'gravel',.094);
}


// Local frames on the west walls. Distances are scene estimates. The
// waypoints end on the existing outdoor pavement before either threshold.
export function parkDoorModels({nearby,key,panel,group,beam,tree,P,slab}){
  if(!nearby.has(key(2010,696)))return;
  const wood=0x604536,plaster=0xe3ded0,steel=0xc9d1cd;
  function frontage({tx,tz,pos}){
    const box=(s,d,y,w,depth,h,c)=>panel(pos(s-w/2,d),pos(s+w/2,d),y,h,depth,c);
    const rail=(s,d,y,t,e,h,r=.032)=>beam(P(pos(s,d),y),P(pos(t,e),h),r,steel);
    function sign(s,d,y,width,left=false){
      const c=document.createElement('canvas');c.width=384;c.height=128;
      const ctx=c.getContext('2d');ctx.fillStyle='#faf7ec';ctx.fillRect(0,0,384,128);
      ctx.textBaseline='middle';ctx.font='bold 72px sans-serif';ctx.fillStyle='#2b3836';
      ctx.fillText('洗手間',148,69);ctx.fillStyle='#3366a2';ctx.fillText('男',0,69);
      ctx.fillStyle='#b13f47';ctx.fillText('女',70,69);
      if(left){
        ctx.fillStyle='#bd3931';ctx.fillRect(76,110,232,6);
        ctx.beginPath();ctx.moveTo(59,113);ctx.lineTo(95,99);ctx.lineTo(95,127);ctx.fill();
      }
      const texture=new THREE.CanvasTexture(c);texture.encoding=THREE.sRGBEncoding;
      const material=new THREE.MeshBasicMaterial({map:texture});
      material.addEventListener('dispose',()=>texture.dispose());
      const m=new THREE.Mesh(new THREE.PlaneGeometry(width,width/3),material);
      const p=pos(s,d);m.rotation.y=Math.atan2(-tz,tx);m.position.set(p[0],y,p[1]);group(...p).add(m);
    }
    return {box,rail,sign};
  }
  const a=frontage(office);
  a.box(3.8,.09,1.5,7.64,.17,3,plaster);
  // The red strips are on the apron in front of the raised timber, not
  // entrance mats. Heights are for depiction, not a measured step height.
  a.box(3.8,3.82,.062,8,1.85,.066,0xacaaa0);
  a.box(3.8,1.53,.123,8,2.97,.11,0x654734);
  for(let i=0;i<20;i++)a.box(3.8,.12+i*.15,.185,8,.138,.018,[0x855e42,0x896646,0x966f53][i%3]);
  a.box(3.8,1.52,2.92,8.15,3.28,.17,0x483c37);
  for(const s of [.04,2.21,4.72,7.54])a.box(s,2.78,1.47,.16,.16,2.82,wood);
  for(let i=0;i<15;i++)a.box(i*.55,1.46,2.79,.074,3.24,.14,wood);
  // Two entries around a common screen. The dark openings in the
  // facade sit behind the pots. The red tiles lead up to the flanks.
  const jade=0x355952;
  for(const s of [3.11,3.97]){
    a.box(s,.19,1.28,.84,.05,2.21,jade);
    a.box(s,.23,1.19,.73,.045,1.98,0x343a36);
    a.box(s,.27,2.22,.74,.02,.11,0x51665d);
  }
  for(const s of [1.48,5.54]){
    a.box(s,.22,1.81,1.16,.12,.88,jade);
    for(const t of [-.37,0,.37])a.box(s+t,.291,1.81,.316,.04,.735,0x334343);
  }
  for(const s of [1.15,5.98]){
    // Two side-by-side red panels end before the exposed timber lip.
    for(const k of [-1,1])a.box(s+.46*k,3.32,.101,.82,.48,.009,0xb84a42);
    a.box(s,2.92,.197,.33,.087,.006,0xe8bd4a);
  }
  a.box(3.8,3.012,.145,8,.023,.089,0x503426);
  for(const s of [2.28,4.77])a.box(s,.22,1.73,.16,.05,.24,0xf6f0de);
  a.box(3.46,2.72,.81,2.42,.18,1.23,0xcec9b8);
  a.box(3.46,2.82,1.05,2.39,.025,.071,0x699d95);
  for(const s of [2.47,3.46,4.45]){
    a.box(s,3.339,.265,.36,.36,.14,0x739685);
    a.box(s,3.339,.54,.46,.46,.415,0xf7f2e9);
    a.box(s,3.339,.726,.49,.49,.09,0x769985);
    a.box(s,3.339,.823,.53,.53,.11,0xf7f1e4);
    a.box(s,3.339,.981,.5,.5,.26,0x55743a);
  }
  // Two different sloped approaches, neither used by the service walk.
  // Orient from the shell, not the street-view camera (offset on the lane).
  // Thickness, rise and rail proportions are visual estimates only.
  function landing(f,base,run,depth,top){
    const {pos,tx,tz}=base,edge=.22+depth;
    const a=pos(.2,.22),b=pos(run,.22),c=pos(run,edge),d=pos(.2,edge);
    const rise=(top-.092)/(run-.2);
    slab([a,b,c,d,a],.092,0xb4b2a8,([x,z])=>((x-a[0])*tx+(z-a[1])*tz)*rise);
    // Close the two wedge faces down to the paving. Never use the sloped
    // visual surface as a navigation link through either unverified door.
    for(const [i,j] of [[a,b],[d,c]]){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute([i[0],.092,i[1],j[0],.092,j[1],j[0],top,j[1]],3));
      geo.computeVertexNormals();
      group(...i).add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0x88877d,side:THREE.DoubleSide})));
    }
    f.box(run+1.04,.22+depth/2,(top+.074)/2,2.08,depth,top-.074,0xbfbcb1);
    for(const t of [.22,edge]){
      for(let i=0;i<=4;i++){
        const s=.2+i*(run-.2)/4,y=.092+(s-.2)*rise;
        f.rail(s,t,y,s,t,y+.92);
      }
      for(const y of [.33,.66,.92]){
        f.rail(.2,t,.092+y,run,t,top+y);
        if(t===edge)f.rail(run,t,top+y,run+2.07,t,top+y);
      }
    }
    f.rail(run+2.07,edge,.074,run+2.07,edge,top+.92);
    for(let i=0;i<2;i++){
      const h=(top-.074)*(2-i)/3;
      f.box(run+2.28+i*.37,.22+depth/2,.074+h/2,.38,depth,h,0xa9aaa5);
    }
  }
  const north=wall(2026,726,-8,3),n=frontage(north);
  n.box(4.28,.117,3.65,8.55,.19,7.22,0x405463);
  for(let k=0;k<=6;k++)n.box(.055+1.41*k,.225,3.65,.048,.05,7.2,steel);
  for(const h of [3.47,6.64])n.box(4.28,.225,h,8.51,.055,.051,steel);
  for(const s of [5.47,6.33]){
    n.box(s,.29,1.79,.84,.121,2.5,plaster);
    n.box(s,.36,1.79,.72,.041,2.29,0x263d49);
  }
  landing(n,north,4.86,1.35,.54);
  const south=wall(2011,750,29,-10),southDoor=frontage(south);
  landing(southDoor,south,8.2,1.56,.51);
  // South double door with a separate transom, between concrete returns.
  // Retain the steps at the east end of the shared landing.
  const f=southDoor;
  f.box(9.21,.125,1.91,1.84,.18,2.82,wood);
  f.box(9.21,.249,2.92,1.73,.06,.61,0x758181);
  for(let i=-1.5;i<=1.5;i++)f.box(9.21+i*.35,.294,2.92,.032,.04,.64,wood);
  for(const s of [8.77,9.65]){
    f.box(s,.23,1.02,.81,.06,.93,0x704736);
    for(let j=0;j<3;j++)for(let k=0;k<2;k++)
      f.box(s-.195+k*.39,.263,1.715+j*.316,.334,.036,.258,0x344244);
  }
  f.box(9.21,.255,1.55,.036,.048,2.04,0x392e28);
  f.box(9.29,.318,1.4,.059,.08,.175,steel);
  f.box(9.19,.365,3.56,4.35,.9,.46,0xb1ab9e);
  for(const s of [7.12,11.22])f.box(s,.303,1.72,.32,.64,3.3,0xa8a399);
  f.box(7.88,.169,2.18,.32,.115,.19,wood);
  f.box(10.5,.169,1.95,.112,.115,.216,0x883e32);
  for(const d of [.22,1.78]){
    f.rail(10.27,d,1.43,11.07,d,1.012);
    f.rail(11.07,d,1.012,11.07,d,.092);
  }
  f.rail(10.27,.22,.51,10.27,.22,1.43);
  for(const s of [2,4,6]){
    southDoor.box(s,.39,2.65,1.39,.61,.63,0xbbbcb7);
    for(let i=0;i<8;i++)southDoor.box(s,.71,2.41+.066*i,1.17,.03,.029,0x5e6664);
  }
  // Brick plinth and recessed lights along the lawn-facing return.
  const flank=frontage(wall(2020,733,-14,5));
  for(let i=0;i<4;i++){
    const u=1.86+3.7*i;
    flank.box(u,.17,.78,3.66,.17,1.24,0x935543);
    flank.box(u,.18,2.12,3.64,.15,1.44,0x443e39);
    for(let j=-2;j<=2;j++)flank.box(u+.68*j,.274,2.14,.59,.047,1.16,0x596469);
    flank.box(u,.38,.113,3.67,.19,.026,0x626968);
  }
  const g=frontage(gallery);
  g.box(5.96,.14,1.62,11.7,.11,3.23,plaster);
  // The west WC is open at the head of the stairs. Model only the
  // visible recess, not a doorway through to the south ramp.
  g.box(3.69,.213,1.56,1.52,.03,2.32,0x655f56);
  g.box(3.96,.24,1.49,.69,.05,2.09,0x373731);
  for(const s of [3.57,4.34])g.box(s,.263,1.52,.062,.05,2.24,plaster);
  for(const s of [2.78,4.62]){
    g.box(s,.439,1.55,.44,.6,2.43,0xb6afa2);
    g.box(s+(s<3?.255:-.255),.45,1.54,.076,.59,2.26,plaster);
  }
  g.box(3.7,.439,2.93,2.28,.6,.54,0xb6afa2);
  g.box(3.7,.45,2.68,1.48,.62,.09,plaster);
  g.box(3.7,.495,.417,1.35,.57,.015,0x524f49);
  for(const s of [3.41,3.92])g.box(s,.5,.427,.009,.53,.004,0x8f8c80);
  g.box(3.7,.765,.426,1.35,.041,.015,steel);
  g.box(4.6,.774,2.58,.062,.08,.084,0xb53c31);
  for(let i=0;i<26;i++)g.box(4.92+i*.15,.25,1.39,.103,.084,2.64,i%2?wood:0x764e38);
  g.sign(6.07,.36,1.81,1.34,true);
  // White pipes over the timber screen stop short of the stair opening.
  for(let i=0;i<3;i++){
    const s=6.68+i*.15;
    g.rail(s,.27,2.74,s,.27,3.32+i*.12);
    g.rail(s,.27,3.32+i*.12,s-.28,.27,3.32+i*.12);
    g.rail(s-.28,.27,3.32+i*.12,s-.28,.27,4.5);
  }
  g.box(1.44,.21,.54,2.48,.15,.92,0x97563b);
  g.box(1.44,.23,1.9,2.4,.08,1.8,0x577375);
  for(const s of [.26,.85,1.44,2.03,2.62])g.box(s,.295,1.9,.053,.07,1.84,wood);
  for(const y of [1.03,1.93,2.8])g.box(1.44,.295,y,2.41,.08,.06,wood);
  // Stairs approach parallel to the screen. Don't route through the rail
  // or assume the separate ramp to the south opens into this vestibule.
  g.box(4.47,2.02,.06,5.9,3.74,.066,0xb5b2a7);
  for(let i=0;i<9;i++)g.box(1.85+i*.65,2.81,.095,.015,2.11,.003,0x8d877a);
  for(let i=0;i<5;i++)g.box(4.47,1.96+i*.42,.095,5.9,.014,.003,0x8d877a);
  g.box(4.47,3.97,.082,5.9,.16,.034,0xebe9dc);
  g.box(7.99,2.85,.24,.89,2,.32,0xa9a698);
  g.box(7.99,2.85,1,.71,1.89,1.2,0xbfb9ac);
  for(let i=0;i<9;i++)g.box(7.605,2.85,.55+i*.11,.049,1.76,.07,0x505653);
  g.box(3.57,1,.242,2.13,1.56,.34,0xb2aba2);
  for(let i=0;i<2;i++)g.box(4.8+i*.36,1,.186-i*.053,.36,1.56,.235-i*.106,0xbdb9b1);
  for(const [s,y] of [[2.57,.41],[4.59,.41],[5.53,.092]])g.rail(s,1.72,y,s,1.72,y+.88);
  // Folded handhold returns towards the post, parallel to the stair.
  g.rail(5.53,1.72,.755,5.665,1.72,.711);
  g.rail(5.665,1.72,.711,5.665,1.72,.54);
  g.rail(5.665,1.72,.54,5.53,1.72,.492);
  for(const h of [.4,.655,.88]){
    g.rail(2.55,1.72,.41+h,4.59,1.72,.41+h);
    g.rail(4.59,1.72,.41+h,5.53,1.72,.092+h);
  }

  // The tree sits in the dormitory lane. Leave the walk to its north.
  tree(1945,719.08,1.36);
  panel([1944.45,719.26],[1945.55,718.9],.14,.15,1.06,0x756b58);
  panel([1894.92,734.15],[1894.36,740.84],.48,.92,.28,0x9d9382);
  // Window and brick bays on the long side facing the former office.
  const hall=frontage(wall(1849,755,43,-16));
  for(let i=0;i<10;i++){
    hall.box(2.31+i*4.55,.21,1.84,4.47,.42,3.6,0x9d5940);
    hall.box(2.31+i*4.55,.45,1.91,3.55,.08,2.56,0x597576);
    for(const t of [-1.75,0,1.75])hall.box(2.31+i*4.55+t,.5,1.91,.095,.1,2.56,0x463e34);
  }
}
