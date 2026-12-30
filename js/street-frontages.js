import {mappedBuilding,mappedHeight,mappedColour} from './mapped-building.js';
// These four old shed footprints are now the open north verge and the
// outer walk by C8. Newer reverse views EQa4lDfF3sM1r2iZ_oa1Mw (2025-11)
// and CIABIhDpoRnXVSUtpQosRBMu1qhx (2026-03); keep the source rings.
const c8FormerSheds=new Set(['758,-23','747,-31','755,-20','775,-12']);
// CIHM0ogKEICAgIDv08b7CQ (2024-12) looks across marked parking
// bays towards the exhibition hall, not occupied retail buildings.
const pier21Lot=new Set(['566,-16','531,-16','551,-45','536,-62','551,20']);
// Open apron of piers 16/17. The old infill extract interprets parked
// objects as masonry shops. Use only the surveyed lot, never a buffer
// around the runner. Views i-FrgFAPx40Wpx6anR3OoA (2025-11) and the
// waterfront looking inland CIABIhC4JPqQj7f8o-YE4hsmofMY (2026-03).
const quayApron=new Set([
  '134,-204','54,-276','91,-290','61,-256','80,-295','84,-368','147,-231',
  '75,-238','123,-267','79,-272','109,-280','82,-280','93,-285','119,-313',
  '103,-319','109,-219','76,-367','108,-235','101,-368','64,-301','209,-224',
  '100,-337','69,-237','106,-238','61,-263','69,-324'
]);
import footprints from '../data/route-infill.js';
import {behindMinshengParking} from './minsheng-corner-front.js';
import {remainingGarage} from './marathons-world-front.js';
import {formerPlantFootprints} from '../data/shihjia-zhongshan-aprons.js';

// Additional measured footprints. Storeys and storefront finishes are interpreted.
// A cell shares two draw calls. No Google imagery is used for the facade atlas.
export function streetFrontages(parent, routePoints, replaced) {
  const cells = new Map(), nearby = new Set(), size = 85;
  const cellKey = (x,z) => Math.floor(x/size)+','+Math.floor(z/size);
  for(let i=0;i<routePoints.length;i++){
    const a=routePoints[i],b=routePoints[i+1]||a,n=Math.max(1,Math.ceil(a.distanceTo(b)/size));
    for(let k=0;k<n;k++)for(let dx=-4;dx<=4;dx++)for(let dz=-4;dz<=4;dz++)nearby.add(cellKey(a.x+(b.x-a.x)*k/n+dx*size,a.z+(b.z-a.z)*k/n+dz*size));
  }
  const atlas=document.createElement('canvas');atlas.width=256;atlas.height=256;
  const ctx=atlas.getContext('2d');
  const fill=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h);};
  fill(0,0,256,256,'#e0d8c8');
  for(let x=0;x<256;x+=16){fill(x,0,1,126,'#c2b9a7');}
  for(let y=0;y<128;y+=16){fill(0,y,256,1,'#c2b9a7');}
  for(const x of [18,145]){
    fill(x,12,93,87,'#6c665c');fill(x+4,18,85,72,'#52656c');fill(x+7,21,35,28,'#95a6a8');
    fill(x+7,55,35,31,'#74898c');fill(x+46,20,35,66,'#809393');fill(x-3,99,99,6,'#a69988');
  }
  fill(0,128,256,128,'#555852');fill(12,145,224,107,'#36484c');
  for(const x of [18,84,150,210]){fill(x,155,40,85,'#687d80');fill(x+4,159,34,12,'#889a9b');fill(x+5,204,31,29,'#505e5b');}
  fill(0,128,256,16,'#ae9e86');fill(0,144,256,5,'#49443a');fill(0,149,12,107,'#bdb7a5');fill(246,149,10,107,'#9d978a');
  const texture=new THREE.CanvasTexture(atlas);texture.encoding=THREE.sRGBEncoding;texture.wrapS=THREE.RepeatWrapping;
  const walls=new THREE.MeshLambertMaterial({map:texture,vertexColors:true,side:THREE.DoubleSide});
  const solids=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  // No paving in these batches. A late block on Zhongshan used to pay
  // for every stairwell cut the first time its windows entered view.
  walls.userData.facadeOnly=solids.userData.facadeOnly=true;
  const color=new THREE.Color();
  function tri(batch,a,b,c,tint,uv) {
    batch.pos.push(...a,...b,...c);color.setHex(tint).convertSRGBToLinear();
    for(let j=0;j<3;j++)batch.rgb.push(color.r,color.g,color.b);
    if(uv)batch.uv.push(...uv);
  }
  function panel(batch,a,b,low,high,tint,upper) {
    const rep=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/5));
    const t=upper ? .998 : .498,bt=upper ? .503 : .002;
    const A=[a[0],low,a[1]],B=[b[0],low,b[1]],C=[b[0],high,b[1]],D=[a[0],high,a[1]];
    tri(batch,A,B,C,tint,[0,bt,rep,bt,rep,t]);tri(batch,A,C,D,tint,[0,bt,rep,t,0,t]);
  }
  // The roof over the open forecourt at 536 and the two inferred street
  // blocks now have site-specific envelopes. Do not extrude them twice.
  const boai=routePoints.some(p=>p.z < -4800 && p.x>1300);
  const boaiReplacements=new Set(['1420,-5056','1429,-5041','1391,-5133']);
  for (const footprint of footprints) {
    if(replaced?.has(footprint[0].join()))continue;
    if(boai && boaiReplacements.has(footprint[0].join()))continue;
    if(formerPlantFootprints.has(footprint[0].join())||c8FormerSheds.has(footprint[0].join())||pier21Lot.has(footprint[0].join())||quayApron.has(footprint[0].join()))continue;
    // Only the northern wing of this inferred block reaches through
    // the low, chamfered street wall at 437 Dashun. The two returns
    // and the Marathons World garage behind them keep their own shape.
    const dashun=boai&&footprint[0].join()==='1400,-5090'&&footprint[2]?.join()==='1429,-5121';
    const retained=dashun?[[1400,-5090],[1404.8,-5093.7],[1438,-5097],...footprint.slice(3)]:footprint;
    const ring=remainingGarage(behindMinshengParking(retained));
    // This inferred four-storey shell falls within Pier 22's open paved
    // northern apron in the NLSC orthophoto. The occupied circular terrace
    // farther south and the two waterfront lots have their own surveyed model.
    if(ring[0][0]===672&&ring[0][1]===372&&ring[2]?.[0]===685&&ring[2][1]===360)continue;
    const cx=ring.reduce((a,p)=>a+p[0],0)/ring.length,cz=ring.reduce((a,p)=>a+p[1],0)/ring.length;
    const key=cellKey(cx,cz);if(!nearby.has(key)&&!ring.some(p=>nearby.has(cellKey(...p))))continue;
    if(!cells.has(key))cells.set(key,{bounds:new THREE.Box2(),wall:{pos:[],rgb:[],uv:[]},roof:{pos:[],rgb:[]},objects:[]});
    const c=cells.get(key),seed=Math.abs(Math.round(cx+cz));
    for(const p of ring)c.bounds.expandByPoint(new THREE.Vector2(...p));
    const area=Math.abs(ring.reduce((s,a,i)=>{const b=ring[(i+1)%ring.length];return s+a[0]*b[1]-a[1]*b[0];},0))/2;
    const record=mappedBuilding(ring[0]);
    const estimatedFloors=area<50?2:area<270?3+seed%2:5+seed%3;
    const height=mappedHeight(record,3.8+(estimatedFloors-1)*3.1);
    const ground=Math.min(height,3.8),floors=Math.max(1,Math.round((height-ground)/3.1)+1),step=(height-ground)/Math.max(1,floors-1);
    const tint=mappedColour(record?.['building:colour'],[0xf1e8d8,0xd6cbbb,0xe1d4c8,0xd3d7cf,0xd0c0af][seed%5]);
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];panel(c.wall,a,b,0,ground,tint,false);
      for(let floor=1;floor<floors;floor++)panel(c.wall,a,b,ground+(floor-1)*step,ground+floor*step,tint,true);
    }
    const contour=ring.map(([x,z])=>new THREE.Vector2(x,z));
    for(const ids of THREE.ShapeUtils.triangulateShape(contour,[])){
      const [a,b,d]=ids.map(i=>[ring[i][0],height,ring[i][1]]);tri(c.roof,a,b,d,mappedColour(record?.['roof:colour'],0x9f9c8e));
    }
  }
  function mount(c){
    for(const [batch,material] of [[c.wall,walls],[c.roof,solids]]){
      if(!batch.pos.length)continue;
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(batch.pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(batch.rgb,3));
      if(batch.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uv,2));
      g.computeVertexNormals();const mesh=new THREE.Mesh(g,material);parent.add(mesh);c.objects.push(mesh);
    }
  }
  function release(c){for(const o of c.objects){parent.remove(o);o.geometry.dispose();}c.objects.length=0;}
  const eye=new THREE.Vector2();
  return {update(p,warm){
    eye.set(p.x,p.z);
    for(const c of cells.values()){
      const d=c.bounds.distanceToPoint(eye);
      if(!c.objects.length&&d<(warm?365:305)){
        mount(c);
        for(const o of c.objects){
          o.visible=d<305;
          if(!o.visible)warm.queue(o);
        }
      }else if(c.objects.length&&d>365)release(c);
      else if(d<305&&c.objects[0]?.visible===false)for(const o of c.objects)o.visible=true;
    }
  },
    dispose(){for(const c of cells.values())release(c);texture.dispose();walls.dispose();solids.dispose();}};
}

