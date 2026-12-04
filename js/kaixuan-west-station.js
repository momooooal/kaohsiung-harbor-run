import {kaixuanRoadCrossing,toNorthPlatform} from '../data/kaixuan-station-walk.js';
import {kaixuanStationPoint as station} from './kaixuan-road-fork.js';

// Zhongshan west slow lane, Shidai to the C3 island. The station forecourts
// are wider than the adjoining municipal sidewalk. Their measured roof
// openings stay clear; the shelter and staircase are separate station models.
const scooterRows=[[109,119],[123,143],[150,162],[168,183],[189,202],[208,219],[226,234]];
const plantedBeds=[[109,120],[122,145],[149,164],[166,183],[187,204],[211,226],[230,236]];
export function westStationGround(quad,strip){
  const band=(s,t,r,q,type,h)=>quad(station(s,r),station(s,q),station(t,r),station(t,q),h,type);
  // Street/parking pockets under the independently surveyed sidewalk edge.
  band(1,314,40,51.3,'road',.053);
  for(let i=8;i<303;i+=10)strip([station(i,38.7),station(i+3.5,38.7)],.11,'line',.063);
  band(8,74,57.2,70,'grass',.054);
  band(75,82.5,53.2,69.5,'westLanding',.079);
  band(82.5,104.4,51.1,53.5,'zhongshanPavers',.076);
  band(82.5,104.4,64.6,69.8,'zhongshanPavers',.076);
  band(104.4,238.8,50.6,69.6,'zhongshanPavers',.076);
  band(239,266.2,51,91,'zhongshanPavers',.076);
  band(266.2,287.7,51,68.4,'zhongshanPavers',.076);
  band(266.2,287.7,79.3,93,'zhongshanPavers',.076);
  band(287.7,314.8,51,94,'zhongshanPavers',.076);
  band(289,311,94,102,'zhongshanPavers',.076);
  // Field edge behind the planted strip. The western end is oblique by
  // the gabled frontage; the returning skyway approaches the southeast end.
  quad(station(75.2,70.1),station(48.8,145),station(239,70.1),station(239,145),.039,'grass');
  // Boundary and white stall divisions around the inset paved scooter bays.
  for(const [a,b] of scooterRows){
    band(a,b,46.7,49,'slabs',.0755);
    strip([station(a,46.8),station(b,46.8)],.09,'line',.081);
    const n=Math.round((b-a)/1.14);
    for(let j=0;j<=n;j++){const s=a+(b-a)*j/n;strip([station(s,46.8),station(s,48.8)],.065,'line',.081);}
  }
  for(const [a,b,r] of [[8,35,47.4],[59,76,48.9],[109,236,46.6],[249,276,46.8],[283,308,50.7]]){
    strip([station(a,r),station(b,r)],.10,'parkCurbRed',.082);
  }
  // Two blue-edged bays at the exit 1 side of the broad forecourt.
  for(const s of [251,254.5,262.8,266.3])strip([station(s,46.9),station(s,51)],.11,'line',.082);
  for(const s of [251,262.8])strip([station(s,50.9),station(s+3.5,50.9)],.10,'line',.082);
  // Circular inlaid bands in the open southeast plaza. No raised curb.
  for(const r of [2.7,4.6]){const ring=[];for(let j=0;j<=40;j++){
    const a=j*Math.PI/20;ring.push(station(300.4+r*Math.cos(a),63.3+r*Math.sin(a)));
  }strip(ring,.27,'slabs',.078);}
  // The existing mapped C3 island footway ends before the platform stairs.
  // Perpendicular zebra at the west leg of the intersection, not over rails.
  const world=([lat,lon])=>[(lon-120.29)*102820,(22.61-lat)*110750];
  const crossing=kaixuanRoadCrossing.map(world),island=toNorthPlatform.map(world);
  strip(island,2.85,'zhongshanPavers',.077);
  // Kaisyuan Fourth Road narrows against the platform island. The concrete
  // track crossing is east of the pedestrian zebra; their axes are distinct.
  quad(station(317.8,52),station(331.2,52),station(317.9,100),station(332.9,100),.054,'road');
  quad(station(317.9,100),station(332.9,100),station(319.4,140),station(330.8,140),.054,'road');
  band(330.1,333.6,60,82,'slabs',.064);
  band(334.2,341.7,60.5,82,'grass',.064);
  band(334.4,341.3,34,60.5,'cornerTactile',.060);
  for(const railS of [334.8,336.3,339.1,340.6])strip([station(railS,35),station(railS,60.3)],.10,'slabs',.068);
  // Staggered southbound bus bay limits beside the covered stop.
  for(const offset of [44.15,47.10])strip([station(20,offset),station(67,offset)],.12,'line',.069);
  for(const s of [20,42.8,67])strip([station(s,44.15),station(s,47.1)],.12,'line',.069);
  band(333.8,337.7,63,81.5,'grass',.061);
  const a=crossing[0],b=crossing.at(-1),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  for(let v=.33;v+.5<l;v+=1.13)strip([[a[0]+dx*v/l,a[1]+dz*v/l],[a[0]+dx*(v+.5)/l,a[1]+dz*(v+.5)/l]],3.3,'line',.085);
}

export function westStationFrontage({nearby,key,group,panel,beam,P,tree,slab}){
  if(!nearby.has(key(...station(160,54))))return;
  const box=(a,b,r,y,h,w,c)=>panel(station(a,r),station(b,r),y,h,w,c);
  const post=(s,r,h,c,radius)=>beam(P(station(s,r),.09),P(station(s,r),h),radius,c);
  // Crown centres, hedge separations and building footprints follow PHOTO2.
  // July 2026 west-facing road views separate tree pits, parked-vehicle bays,
  // low clipped planting and the station's heavier ventilation structures.
  const crowns=[[14,59],[26,61],[38,62],[47,62],[57,63],[75,53],[77,63],[91,48.8],
    [108,47.6],[118,65],[125,48.7],[130,65],[148,49.1],[161,49.1],[178,49.2],
    [190,49.1],[203,49.4],[216,47.9],[225,65],[235,48.3],[241,62],[247,47.8],
    [249,73],[257,77],[260,61],[268,62],[279,60.0],[289,61]];
  for(const [s,r] of crowns){
    tree(...station(s,r),s<100||s>250?.89:1.02,1);
    if(r<54||s>247&&r<75){
      box(s-.72,s+.72,r,.17,.27,1.47,0x77746a);
      box(s-.60,s+.60,r,.33,.28,1.22,0x53663b);
    }
  }
  for(const [a,b] of plantedBeds){
    box(a,b,54.8,.20,.40,2.16,0x77796f);
    box(a+.12,b-.12,54.8,.54,.33,1.94,0x657c3d);
    box(a+.18,b-.18,55.25,.75,.19,.76,0x8a943b);
  }
  // Distinct utility boxes on the inner, planted side. The lower green units
  // and the higher stone-screened vent are visible above the hedge.
  for(const [a,b,r,h,ink] of [[130,137,62.3,2.3,0x65755c],[140,150,62.3,2.6,0x647361],[153,170,62.8,3.24,0xa29b84]]){
    box(a,b,r,h/2,h,5.1,ink);
    const top=h+.7;box(a+1,b-1,r,top,.98,3.8,0x5b6e5b);
    for(let y=top-.39;y<top+.49;y+=.17)box(a+1,b-1,r-1.92,y,.068,.09,0x475646);
  }
  // Station-side bus waiting bay. The fixed canopy, display and bench sit
  // at the curb; the continuous through sidewalk passes behind the shelter.
  box(39.2,44.1,51.9,2.58,.13,2.12,0xa7aaa2);
  for(const s of [39.55,43.8])box(s-.08,s+.08,51.62,1.32,2.62,.16,0x78817b);
  box(39.7,43.65,51.77,1.45,1.37,.14,0x6e858a);
  box(40.1,43.02,51.2,.46,.13,.48,0xbec1b7);
  for(const s of [40.5,42.7])box(s-.055,s+.055,51.2,.24,.46,.11,0x8c928a);
  // White pedestrian lamps along the curb, including the broad exit 1 plaza.
  for(const [s,r] of [[7,50.1],[35,50.3],[70,50.6],[98,48.25],[115,49.7],[142,49.7],[169,49.7],
    [196,49.8],[224,49.8],[249,50.2],[275,50.3],[304,52],[301,79],[281,87]]){
    post(s,r,4.4,0xd8dbd1,.086);
    box(s-.06,s+.58,r,4.35,.13,.24,0xb5bbb2);
  }
  // Low retaining edges and the diamond of lawn behind the junction, which
  // remains outside the entry stairs and the designated crossing.
  for(const [a,b,r] of [[264,276,85],[279,292,85]]){
    box(a,b,r,.21,.39,3.85,0x787b6d);
    box(a+.18,b-.18,r,.61,.47,3.47,0x738244);
  }
  for(const [s,r] of [[309.2,53],[312.4,56],[313.5,60.7],[314,70],[314,76],[314,82.2]]){
    post(s,r,.53,0x787e76,.20);
    beam(P(station(s,r),.39),P(station(s,r),.44),.208,0xb9af73);
  }
  // PHOTO2 and the westward July view at the four-lane crossing show
  // the platform fence continuing down beside the ramp, leaving its
  // eastern end open. Access between the two platforms crosses the track
  // further east; that separate path does not form part of the running line.
  const low=[2635.28,1580.21],high=[2628.47,1586.17],dx=high[0]-low[0],dz=high[1]-low[1],len=Math.hypot(dx,dz);
  const access=(t,r)=>[low[0]+(dx*t-dz*r)/len,low[1]+(dz*t+dx*r)/len];
  const sloped=[access(0,-1.1),access(len,-1.1),access(len,1.1),access(0,1.1)];
  slab([...sloped,sloped[0]],.08,0xa7a49b,p=>(p===sloped[1]||p===sloped[2]) ? .28 : 0);
  for(const r of [1.14,-1.14]){
    for(const h of [.51,.90])beam(P(access(0,r),h+.08),P(access(len,r),h+.36),.038,0xb6bcb7);
    for(let n=0;n<=4;n++){const p=access(len*n/4,r),grade=.08+.28*n/4;beam(P(p,grade),P(p,.90+grade),.038,0xa7aea8);}
  }
  // Low ventilation buildings behind exit 1 are separate from the stair
  // canopy and the glass lift on its street-facing flank.
  for(const [a,b,r,h] of [[278,290,84,2.84],[293,300,84.2,2.45]]){
    box(a,b,r,h/2,h,4.25,0xa6aa9d);
    box(a+.15,b-.15,r,h+.06,.15,4.40,0xb0b4a8);
    for(let y=1.2;y<h-.16;y+=.18)box(a+.7,b-.7,r-2.14,y,.07,.10,0x7b8979);
  }
  // A one-storey pitched frontage sits back from the 3-exit checker paving.
  // It faces the road obliquely. Draw the gabled ends and longitudinal ribs
  // in the building's own frame rather than rotating the surrounding street.
  const local=(x,d)=>station(41.6+x*.954-d*.299,73.8+x*.299+d*.954);
  const w=26.7,length=49.2,eave=4.0,ridge=6.45,p0=local(0,0),p1=local(w,0);
  for(const d of [0,length]){
    panel(local(0,d),local(w,d),2,4,.30,0xc6b58c);
    const shape=new THREE.BufferGeometry();
    shape.setAttribute('position',new THREE.Float32BufferAttribute([
      ...P(local(0,d),eave).toArray(),...P(local(w,d),eave).toArray(),...P(local(w/2,d),ridge).toArray()
    ],3));shape.computeVertexNormals();
    group(...p0).add(new THREE.Mesh(shape,new THREE.MeshLambertMaterial({color:0xb2a383,side:THREE.DoubleSide})));
  }
  for(const x of [0,w])panel(local(x,0),local(x,length),2,4,.26,0x989381);
  // The avenue sees the long flank of this same footprint across the car
  // park (July 2026 hdI9dc8rf1JB24v8sj2Fiw, north-side June 2026
  // OoLEcbhNfHFdh7ZleEeMWQ). Keep indistinct calligraphy unlettered.
  panel(local(-.175,.15),local(-.175,length-.15),1.91,3.72,.075,0xc7b994);
  panel(local(-.35,-.35),local(-.35,length+.35),3.84,.33,.88,0x57534a);
  panel(local(-.215,0),local(-.215,length),.28,.42,.12,0x948678);
  for(let d=1.1;d<length-.4;d+=3.4){
    panel(local(-.235,d-.06),local(-.235,d+.06),1.98,3.35,.09,0xa79779);
  }
  const emblemAt=local(-.29,length*.48),outside=local(-1.29,length*.48);
  const emblem=new THREE.Mesh(new THREE.RingGeometry(1.03,1.27,40),new THREE.MeshLambertMaterial({color:0x363530}));
  emblem.position.set(emblemAt[0],2.02,emblemAt[1]);emblem.lookAt(outside[0],2.02,outside[1]);group(...emblemAt).add(emblem);
  const d0=length*.48;
  for(const [a,y,b,h] of [[0,2.98,.82,2.04],[.82,2.04,0,1.10],[0,1.10,-.82,2.04],[-.82,2.04,0,2.98]]){
    beam(P(local(-.31,d0+a),y),P(local(-.31,d0+b),h),.14,0x363530);
  }
  for(const x of [0,w]){
    const near=local(w/2,-.6),far=local(w/2,length+.65),v=local(x+(x?1:-1),-.6),z=local(x+(x?1:-1),length+.65);
    slab([v,z,far,near,v],eave,0x494b47,p=>p===far||p===near?ridge-eave:0);
  }
  panel(local(2,-.2),local(w-2,-.2),1.43,2.57,.10,0x405451);
  for(let x=2.1;x<w-1.8;x+=1.68){
    panel(local(x-.04,-.31),local(x+.04,-.31),1.43,2.55,.065,0x8c9188);
  }
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#b7a887';ctx.fillRect(0,0,384,128);
  ctx.font='bold 89px sans-serif';ctx.textAlign='center';ctx.fillStyle='#49352e';ctx.fillText('KURA',192,96);
  const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide});mat.addEventListener('dispose',()=>map.dispose());
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.45),mat),at=local(w/2,-.26);
  sign.position.set(at[0],4.62,at[1]);sign.rotation.y=Math.atan2(p1[0]-p0[0],p1[1]-p0[1])+Math.PI/2;group(...at).add(sign);
}
