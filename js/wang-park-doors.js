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
export const parkDoors=[
  {
    id:'park-office-toilet',label:'王創辦人辦公室旁公廁',
    line:[[2014.6,693.3],[2011,698.4],[2007.9,703.4],[1992,709.4],[1970,717.65],
      [1955.3,723.2],[1952.2,715],[1947.8,716.5],[1943.6,717.9],[1919.1,726.6],
      [1896.2,734.3],[1895.7,742.1],[1885.7,746.6],[1840.3,763.1],
      [1843.4,767.6],[1847.15,780.36],office.pos(5.38,4.15)],
    widths:[3.3,3.5,4,4,4,3.1,2.5,2.3,2.3,2.65,2.5,3,3.5,3.5,3.2,3,2],
    pin:'木平台前',
    note:'由園區入口經宿舍巷，繞過矮牆，至辦公室旁的木平台前。平台邊緣有高差，無階入口待確認。'
  },
  {
    id:'park-g-toilet',label:'日月私饗旁洗手間',
    line:[[2033.6,719],[2031,722],[2025,724.3],[2016.35,727.5],[2014.9,731.9],
      [2012.5,733.1],[2005,735.9],[2003.3,736.7],
      gallery.pos(5.3,2.76),gallery.pos(7,2.45),gallery.pos(7.05,1.25),gallery.pos(6.33,1.18)],
    widths:[2.4,2.8,2.8,2.4,2.5,2.6,2.5,2.4,2.4,1.9,1.65,1.65],pin:'階梯前',
    note:'經玻璃梯間旁步道，繞到 G 棟西側扶手旁的階梯前。',
    wheelLimit:'園區圖標有無障礙廁所。西側入口有階梯，南側坡道通往另一扇門，能否通到廁所請洽園方。',
    modes:['walk','run','bike','cane']
  }
];

export function parkDoorGround(strip){
  for(const door of parkDoors)strip(door.line,door.widths,'slabs',.092);
}


// Local frames on the west walls. Distances are scene estimates. The
// waypoints end on the existing outdoor pavement before either threshold.
export function parkDoorModels({nearby,key,panel,group,beam,tree,P}){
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
        ctx.fillStyle='#273537';ctx.fillRect(76,110,232,6);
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
  for(const s of [.04,3.6,7.54])a.box(s,2.78,1.47,.16,.16,2.82,wood);
  for(let i=0;i<15;i++)a.box(i*.55,1.46,2.79,.074,3.24,.14,wood);
  for(const s of [1.15,5.38]){
    a.box(s,.19,1.24,1.65,.05,2.34,wood);
    a.box(s,.23,1.19,1.43,.045,2.24,0x433f37);
    for(const d of [3.22,3.42])a.box(s,d,.101,1.65,.107,.009,0x9d382c);
  }
  a.sign(6.82,.22,1.85,1.13);
  a.box(3.24,1.46,.84,2.08,.18,1.33,0xcec9b8);
  a.box(3.24,1.56,1.14,2.09,.025,.12,0x699d95);
  for(const s of [2.45,3.24,4.03]){
    a.box(s,1.93,.265,.36,.36,.14,0x739685);
    a.box(s,1.93,.54,.46,.46,.415,0xf7f2e9);
    a.box(s,1.93,.726,.49,.49,.09,0x769985);
    a.box(s,1.93,.823,.53,.53,.11,0xf7f1e4);
    a.box(s,1.93,.981,.5,.5,.26,0x55743a);
  }
  const g=frontage(gallery);
  g.box(5.96,.14,1.62,11.7,.11,3.23,plaster);
  g.box(3.77,.207,1.46,1.76,.04,2.47,wood);
  g.box(3.77,.24,1.41,1.54,.04,2.36,0x423c34);
  for(let i=0;i<26;i++)g.box(4.92+i*.15,.21,1.39,.096,.07,2.64,wood);
  g.sign(5.92,.28,1.92,1.68,true);
  g.box(1.44,.21,.54,2.48,.15,.92,0x97563b);
  g.box(1.44,.23,1.9,2.4,.08,1.8,0x577375);
  for(const s of [.26,.85,1.44,2.03,2.62])g.box(s,.295,1.9,.053,.07,1.84,wood);
  for(const y of [1.03,1.93,2.8])g.box(1.44,.295,y,2.41,.08,.06,wood);
  // Stairs approach parallel to the screen. Don't route through the rail
  // or assume the separate ramp to the south opens into this vestibule.
  g.box(4.47,1.54,.06,5.9,2.78,.066,0xb5b2a7);
  g.box(3.57,1,.242,2.13,1.56,.34,0xb2aba2);
  for(let i=0;i<2;i++)g.box(4.8+i*.36,1,.186-i*.053,.36,1.56,.235-i*.106,0xbdb9b1);
  for(const [s,y] of [[2.57,.41],[4.59,.41],[5.53,.092]])g.rail(s,1.72,y,s,1.72,y+.88);
  for(const h of [.59,.88]){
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
