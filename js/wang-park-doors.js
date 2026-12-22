// Pedestrian views, 2025-11. The two walks have different street openings.
// The north gate leads along the old dormitories, then around the wall.
// The glass stair tower is only on the short route to the side of G.
// The old radius test missed the west end of both rows of cottages.
export const dormitory=(x,z)=>x===1895&&(z===708||z===723)||x===1897&&z===739;

export const parkDoors=[
  {
    id:'park-office-toilet',label:'王創辦人辦公室旁公廁',
    line:[[2014.6,693.3],[2011,698.4],[2007.9,703.4],[1992,709.4],[1970,717.65],
      [1955.3,723.2],[1952.2,715],[1947.8,716.5],[1943.6,717.9],[1919.1,726.6],
      [1896.2,734.3],[1895.7,742.1],[1885.7,746.6],[1840.3,763.1],
      [1843.4,767.6],[1847.15,780.36],[1850.55,778.9]],
    widths:[3.3,3.5,4,4,4,3.1,2.5,2.3,2.3,2.65,2.5,3,3.5,3.5,3.2,3,2],
    note:'由園區入口經宿舍巷，繞過矮牆，至辦公室旁低簷下。門檻待確認。'
  },
  {
    id:'park-g-toilet',label:'日月私饗旁洗手間',
    line:[[2033.6,719],[2031,722],[2025,724.3],[2016.35,727.5],[2014.9,731.9],
      [2012.5,733.1],[2005,735.9],[2003.3,736.7],[2004.95,742.86],[2006.45,742.32]],
    widths:[2.4,2.8,2.8,2.4,2.5,2.6,2.5,2.4,2.4,1.75],
    note:'經玻璃梯間旁步道繞到 G 棟側門。入口有高差，請留意扶手。',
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
  function frontage(x,z,dx,dz){
    const len=Math.hypot(dx,dz),tx=dx/len,tz=dz/len;
    const pos=(s,d)=>[x+s*tx-d*tz,z+s*tz+d*tx];
    const box=(s,d,y,w,depth,h,c)=>panel(pos(s-w/2,d),pos(s+w/2,d),y,h,depth,c);
    const rail=(s,d,y,t,e,h,r=.032)=>beam(P(pos(s,d),y),P(pos(t,e),h),r,steel);
    function sign(s,d,y,width){
      const c=document.createElement('canvas');c.width=384;c.height=128;
      const ctx=c.getContext('2d');ctx.fillStyle='#faf7ec';ctx.fillRect(0,0,384,128);
      ctx.textBaseline='middle';ctx.font='bold 72px sans-serif';ctx.fillStyle='#2b3836';
      ctx.fillText('洗手間',148,69);ctx.fillStyle='#3366a2';ctx.fillText('男',0,69);
      ctx.fillStyle='#b13f47';ctx.fillText('女',70,69);
      const texture=new THREE.CanvasTexture(c);texture.encoding=THREE.sRGBEncoding;
      const material=new THREE.MeshBasicMaterial({map:texture});
      material.addEventListener('dispose',()=>texture.dispose());
      const m=new THREE.Mesh(new THREE.PlaneGeometry(width,width/3),material);
      const p=pos(s,d);m.rotation.y=Math.atan2(-tz,tx);m.position.set(p[0],y,p[1]);group(...p).add(m);
    }
    return {box,rail,sign};
  }
  const a=frontage(1851,773,3,7);
  a.box(3.8,.09,1.5,7.64,.17,3,plaster);
  a.box(3.8,1.42,.06,8,3.12,.067,0xb2aca3);
  a.box(3.8,1.52,2.92,8.15,3.28,.17,0x483c37);
  for(const s of [.04,3.6,7.54])a.box(s,2.78,1.47,.16,.16,2.82,wood);
  for(let i=0;i<15;i++)a.box(i*.55,1.46,2.79,.074,3.24,.14,wood);
  for(const s of [1.15,5.38]){
    a.box(s,.19,1.24,1.65,.05,2.34,wood);
    a.box(s,.23,1.19,1.43,.045,2.24,0x433f37);
    a.box(s,.85,.105,1.52,1.04,.021,0x974031);
  }
  a.sign(6.82,.22,1.85,1.13);
  for(const s of [2.4,3.14,3.88]){
    a.box(s,1,.34,.44,.45,.49,0xebe6dc);
    a.box(s,1,.71,.56,.53,.36,0x55743a);
  }
  const g=frontage(2006.49,737.76,4.34,12.05);
  g.box(5.96,.14,1.62,11.7,.11,3.23,plaster);
  g.box(3.77,.207,1.46,1.76,.04,2.47,wood);
  g.box(3.77,.24,1.41,1.54,.04,2.36,0x423c34);
  for(let i=0;i<26;i++)g.box(4.92+i*.15,.21,1.39,.096,.07,2.64,wood);
  g.sign(5.92,.28,1.92,1.68);
  g.box(3.77,1.59,.062,2.58,1.0,.058,0xbbb7b1);
  g.box(3.77,.73,.143,2.5,1.21,.231,0xb2aba2);
  for(const s of [2.62,4.92]){
    for(const d of [.43,1.28])g.rail(s,d,.245,s,d,1.18);
    g.rail(s,.29,1.18,s,1.32,1.18);
    g.rail(s,.29,.78,s,1.32,.78);
  }

  // The tree sits in the dormitory lane. Leave the walk to its north.
  tree(1945,719.08,1.36);
  panel([1944.45,719.26],[1945.55,718.9],.14,.15,1.06,0x756b58);
  panel([1894.92,734.15],[1894.36,740.84],.48,.92,.28,0x9d9382);
  // Window and brick bays on the long side facing the former office.
  const hall=frontage(1849,755,43,-16);
  for(let i=0;i<10;i++){
    hall.box(2.31+i*4.55,.21,1.84,4.47,.42,3.6,0x9d5940);
    hall.box(2.31+i*4.55,.45,1.91,3.55,.08,2.56,0x597576);
    for(const t of [-1.75,0,1.75])hall.box(2.31+i*4.55+t,.5,1.91,.095,.1,2.56,0x463e34);
  }
}
