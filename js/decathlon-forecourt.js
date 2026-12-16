import {store,square,track,parking,parkingStrip,basketball,soccer,boundary,eastSidewalk} from '../data/retail-forecourt.js';

// Each source extract rounds its first footprint corner independently.
export const retailBuildingKeys=['2017,1360','2018,1360','1651,1625','1652,1625'];
// u follows the south facade towards the playing courts. v faces the lawn.
const at=(u,v)=>[1923.8+.9418*u+.3364*v,1397.31-.3364*u+.9418*v];
const rectangle=(u0,v0,u1,v1)=>[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1),at(u0,v0)];
// Keep the original finish farther up Zhonghua, outside the reviewed frontage.
function frontageSidewalk(south){
  const cut=1377.5,out=[],inside=p=>south?p[1]>=cut:p[1]<cut;
  for(let i=1;i<eastSidewalk.length;i++){
    const a=eastSidewalk[i-1],b=eastSidewalk[i];
    if(inside(a))out.push(a);
    if(inside(a)!==inside(b))out.push([a[0]+(cut-a[1])*(b[0]-a[0])/(b[1]-a[1]),cut]);
  }
  return [...out,out[0]];
}
export const retailPaving=[
  {id:'zhonghua-east-6761',use:'sidewalk',surface:'retailSidewalk',ring:frontageSidewalk(true)},
  {id:'zhonghua-east-6761-north',use:'sidewalk',surface:'paving_stones',ring:frontageSidewalk(false)},
  {id:'decathlon-square',use:'square',surface:'retailConcrete',grade:.074,ring:square},
  {id:'decathlon-court-lawn',use:'lawn',surface:'grass',grade:.054,ring:rectangle(-20,19.45,109.4,47.75)},
  {id:'decathlon-track-lawn',use:'lawn',surface:'grass',grade:.079,
    ring:[at(-8.5,11.6),at(-5,14.7),at(-1.3,16),at(12,15.8),at(29.8,10.7),at(28,7.1),at(13.9,8.8),at(-8.5,11.6)]}
];

export function retailPath(line,width,strip){
  const [x,z]=line[0];
  if(x===1913&&z===1367.5)return true; // The winding rubber track has its own markings.
  if(x===1947.5&&z===1388.8){
    strip(line,width,'retailConcrete',.069);
    return true;
  }
  // A second four-vertex path skirts the outside of this same corner.
  // Its first three vertices are on the light-grey dropped kerb. The
  // coloured squares resume east of its junction with the survey boundary.
  if(x===1917.5&&z===1449.6&&line.at(-1)[0]===1927.9){
    // The rounded survey boundary and the red-paver strip meet at slightly
    // different angles. Carry the grey footway beneath that joint only.
    const joint=line[2],to=(p,t)=>joint.map((c,i)=>c+(p[i]-c)*t);
    strip([to(line[1],.22),joint,to(line[3],.18)],width,'retailSidewalk',.064);
    strip(line.slice(2),width,'westLanding',.069);
    return true;
  }
  // One OSM sidewalk turns from Shidai onto Zhonghua. Between the corner
  // and the shop's north frontage the visible surface is the municipal
  // stone apron (6761), not the herringbone material of the avenue.
  if(x!==2433.6||z!==1270.7)return false;
  const corner=line.findIndex(p=>p[0]===1917.5&&p[1]===1449.6);
  const north=line.findIndex(p=>p[0]===1891.9&&p[1]===1377.5);
  if(corner<1||north<=corner)return false;
  // Intersection of the OSM centreline and the east edge of polygon 6761.
  strip([...line.slice(0,corner),[1921.045,1451.475]],width,'brick',.069);
  strip(line.slice(north),width,'brick',.069);
  return true;
}

export function retailMedianPalm(rowStart,[x,z]){
  if(rowStart[0]!==1903.2||rowStart[1]!==1453.1)return false;
  const along=(x-1923.8)*.3364+(z-1397.31)*.9418;
  return along>=-62&&along<=47;
}

export function forecourtGround(strip){
  // This narrow red loop is visible in the PHOTO2 orthophoto and both dated
  // street views. The public approach crosses it and continues to the glass door.
  strip(track,1.65,'parkCurbRed',.092);
  // Two narrow lanes wind around the grass. Markings belong only to the
  // rubber surface, including its fork beside the playing court.
  strip(track,.052,'line',.096);
  for(const side of [-.76,.76]){
    const stripe=track.map(([x,z],i)=>{
      const a=track[Math.max(0,i-1)],b=track[Math.min(track.length-1,i+1)];
      const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      return [x-side*dz/len,z+side*dx/len];
    });
    strip(stripe,.043,'line',.096);
  }
}

export function decathlonFence({beam,panel,P}){
  const [a,b]=boundary;
  const fence=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  // Low masonry plinth, wire courses and pale posts curving away from the
  // running track, visible in the August 2021 entrance panorama.
  panel(a,b,.27,.43,.26,0xbcb9a9);
  panel(a,b,.51,.08,.31,0xd4d2c3);
  const fenceOffset=(p,depth)=>[p[0]+.3364*depth,p[1]+.9418*depth];
  for(const h of [.64,.95,1.26,1.58,1.89,2.19])beam(P(a,h),P(b,h),.018,0xc6c7bb);
  const top=.27;
  beam(P(fenceOffset(a,top),2.46),P(fenceOffset(b,top),2.46),.022,0xcdcec3);
  for(let i=0;i<=58;i++){
    const p=fence(i/58),knee=P(fenceOffset(p,.065),2.31);
    beam(P(p,.53),P(p,2.16),.039,0xb7bdaf);
    beam(P(p,2.16),knee,.039,0xb7bdaf);
    beam(knee,P(fenceOffset(p,top),2.46),.039,0xb7bdaf);
  }
}

function nameplate(group,center,angle,width,height){
  const c=document.createElement('canvas');c.width=768;c.height=126;
  const ctx=c.getContext('2d');ctx.fillStyle='#183887';ctx.fillRect(0,0,c.width,c.height);
  // The renewed sign has a separate white orbit before the upright wordmark.
  ctx.save();ctx.translate(101,63);ctx.rotate(-.35);
  ctx.strokeStyle='#fff';ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(0,0,37,17,0,.35,Math.PI*1.92);ctx.stroke();
  ctx.restore();ctx.fillStyle='#fff';ctx.font='bold 75px Arial, sans-serif';ctx.textBaseline='middle';
  ctx.fillText('DECATHLON',157,67,559);
  const texture=new THREE.CanvasTexture(c);texture.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshLambertMaterial({map:texture});
  material.addEventListener('dispose',()=>texture.dispose());
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
  mesh.name='迪卡儂亞灣店外牆';mesh.rotation.y=angle;mesh.position.set(center[0],11.8,center[1]);
  group(...center).add(mesh);
}

// Zhonghua fast lane, July 2026 (kPlYe3_nnT-tNW1uEeAVKA), and frontage
// lane, October 2024 (7iJ7fcRmFx_Lb1e3KTiHBA). PHOTO2 supplies the planter
// outlines and gaps, independent of the photographed carriageway position.
function zhonghuaFrontage({group,slab,panel,beam,P}){
  const median=[[-39.8,-69],[-33.7,-69],[-33.7,42.7],[-34.1,44.1],
    [-35.1,45.4],[-36.65,45.9],[-38.3,45.45],[-39.45,44.2],[-39.8,42.7]];
  function planter(ring,turf){
    const outline=[...ring,ring[0]].map(([u,v])=>at(u,v));
    slab(outline,.198,turf);
    for(let i=1;i<outline.length;i++)panel(outline[i-1],outline[i],.14,.19,.18,0xaaaca2);
  }
  planter(median,0x97976b);
  // Low beds sit on the parking side of the walking strip. Leave the apron
  // open between them for the crossing from the street to the shop square.
  for(const [begin,end] of [[-63,-39],[-37,-15],[-13,1.1],[18.8,25.9],[29.5,36.9]]){
    planter([[-26.35,begin],[-25.35,begin],[-25.35,end],[-26.35,end]],0x786a4f);
    panel(at(-25.88,begin+.29),at(-25.88,end-.29),.36,.35,.70,0x70814b);
  }
  const vertices=[],inks=[];
  const put=(p,tint)=>{vertices.push(...p);inks.push(tint);};
  const bark=0x8d7961,colors=[0x74874b,0x5e793e,0x78915a];
  // The palm crowns have pleated fans with separate hanging tips. Batch
  // their small faces together so these roadside plants add one draw call.
  for(const [i,v] of [-57,-49,-41,-32,-25,-17,-9,-1,7,15,26].entries()){
    const [x,z]=at(-36.6+(i%3-1)*.35,v);
    const h=2.55+(i%4)*.20;
    beam(P([x,z],.20),P([x,z],h),.24,bark);
    for(let n=0;n<13;n++){
      const a=i*.8+n*2.39996,dx=Math.cos(a),dz=Math.sin(a),r=.72+(n%4)*.10;
      const pt=(length,side,y)=>[x+dx*length-dz*side,h+y,z+dz*length+dx*side];
      const stem=pt(.03,0,.04),base=pt(r,0,.77+(n%3)*.17);
      const p0=new THREE.Vector3(...stem),p1=new THREE.Vector3(...base);
      beam(p0,p1,.038,0x8c9257);
      for(let j=-4;j<4;j++){
        const edge=k=>pt(r+1.03-.21*Math.abs(k)/4,k*.105,.30-.32*Math.abs(k)/4);
        const ridge=pt(r+1.10-.18*Math.abs(j+.5)/4,(j+.5)*.105,.42-.30*Math.abs(j+.5)/4);
        for(const [a,b,tint] of [[edge(j),ridge,colors[n%3]],[ridge,edge(j+1),colors[(n+1)%3]]]){
          put(base,tint);put(a,tint);put(b,tint);
        }
      }
    }
  }
  const geo=new THREE.BufferGeometry(),color=new THREE.Color();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(inks.flatMap(c=>color.setHex(c).convertSRGBToLinear().toArray()),3));
  geo.computeVertexNormals();
  group(...at(-36.6,-11)).add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
}

export function decathlonForecourt({nearby,key,group,slab,panel,beam,P,tree}){
  if(!nearby.has(key(...store[9])))return;
  zhonghuaFrontage({group,slab,panel,beam,P});
  const face=(a,b,v,y,height,depth,color)=>panel(at(a,v),at(b,v),y,height,depth,color);
  const side=(u,a,b,y,height,depth,color)=>panel(at(u,a),at(u,b),y,height,depth,color);
  const blue=0x1962a4,ivory=0xe4e1cf,glass=0x526772,steel=0x9aabae;

  // Recess the ground-floor entrance behind its canopy. An extruded solid
  // wall along the roof outline would close the shop's real public approach.
  for(let i=10;i<store.length;i++)panel(store[i-1],store[i],6.6,13.2,.28,ivory);
  slab(store,13.24,0xc9cac2);
  face(35.5,101,-4.12,6.6,13.2,.25,ivory);
  face(0,35.5,-2.75,2.85,5.7,.19,ivory);
  face(0,35.5,0,11,10.3,.35,ivory);
  side(.06,-15.6,-.04,7.98,15.95,.48,blue);
  face(0,2.35,.03,8,16,.35,blue);
  face(32.5,35.6,.03,10.96,10.3,.35,blue);
  slab(rectangle(0,-15.7,35.6,.06),16.15,0xc8c9c3);
  slab(rectangle(0,-3.6,35.6,1.65),5.86,ivory);
  face(0,35.6,1.65,5.98,.56,.19,blue);
  face(5.6,8.5,-2.59,1.57,3.05,.09,0xcfd3cc);
  face(10.1,21.45,-2.57,2.13,2.17,.12,glass);
  face(24.1,30.4,-2.57,2.45,4.89,.16,0x405360);
  for(const u of [10.2,12.95,15.72,18.5,21.4])face(u-.05,u+.05,-2.48,2.13,2.18,.09,steel);
  for(const u of [24.15,26.15,28.38,30.32])face(u-.055,u+.055,-2.46,2.43,4.85,.09,0x8799a1);
  face(24.1,30.4,-2.45,3.23,.11,.08,steel);
  face(24.1,30.4,-2.46,4.84,.12,.12,steel);
  // Sliding door leaves below the transom: narrow meeting stiles, bottom
  // rail and shallow sill; these do not extend into the public forecourt.
  for(const u of [25.1,27.25,29.36])face(u-.03,u+.03,-2.39,1.55,2.98,.09,0x394851);
  face(24.1,30.4,-2.39,.19,.12,.11,0x687578);
  // Narrow vertical ribs on the light cladding under the entrance canopy.
  for(const [lo,hi] of [[.4,5.4],[8.7,9.95],[21.6,23.9],[30.6,32.75]]){
    for(let u=lo;u<hi;u+=.22)face(u,u+.032,-2.61,2.76,5.45,.043,0xbfc3b9);
  }
  face(10.1,21.45,-2.46,1.04,.13,.19,ivory);
  for(const u of [5.55,8.55])face(u-.045,u+.045,-2.52,1.56,3.1,.08,steel);
  face(5.5,8.59,-2.52,3.1,.095,.08,steel);
  face(8.05,8.29,-2.49,1.03,.055,.10,steel);
  face(33,36,-2.55,7.27,14.5,.15,0x68959e);
  for(let y=3.6;y<15;y+=3.6)face(33,36,-2.43,y,.11,.10,steel);
  for(const u of [14.9,22.7])beam(P(at(18.8,.85),.1),P(at(u,1.2),5.82),.23,0xe0e0d6);
  for(const u of [4,9.4,14.8,20.2,25.6,31])beam(P(at(u,.72),5.78),P(at(u,.72),5.83),.12,0xffefca);
  // Open-sided upper parking floor along the Zhonghua and court elevations.
  for(let v=-68;v<-16;v+=8.1)side(-.23,v,v+6.5,9.65,2.65,.15,0x455255);
  for(let u=38;u<97;u+=7.4)face(u,u+5.8,-3.91,9.65,2.65,.12,0x455255);
  side(-.27,-14.65,-1.2,2.15,3.85,.16,0x566978);
  nameplate(group,at(-.34,-7.6),Math.atan2(-.9418,.3364),11.8,3.4);
  nameplate(group,at(16.9,.25),Math.atan2(.3364,.9418),18.7,3.05);

  slab(parking,.073,0x9a9c95);slab(parkingStrip,.073,0x999c95);
  for(let v=-66;v<-36;v+=1.18)face(-8.3,-5.8,v,.078,.023,.07,0xe3ded2);
  slab(basketball,.08,0x7badaa);slab(soccer,.08,0x82a28c);
  for(const court of [basketball,soccer])for(let i=1;i<court.length;i++)panel(court[i-1],court[i],.089,.015,.095,0xe6e7d7);
  for(const v of [-1.8,.7,3.2,5.5,9.6,12.2,14.7]){
    const p=at(-9.9,v);
    beam(P(p,.09),P(p,.97),.08,steel);
  }
  // Two tension sails shelter the west-side edge, set back from the route.
  for(const v of [-16,-25]){
    const sail=[at(-8.5,v-2),at(-.8,v-6),at(-.8,v+4),at(-8.5,v+7),at(-8.5,v-2)];
    slab(sail,3.75,0xdec896,p=>(p===sail[0]||p===sail[2]) ? .74 : 0);
    for(const p of sail.slice(0,4))beam(P(p,.08),P(p,4.48),.048,steel);
  }
  for(const [u,v] of [[-15.6,-19],[-16,-33],[-16.4,-48],[-16.1,-61],[-16.9,23.4],[-17.6,39]])tree(...at(u,v),.73,.84);
  for(const [u,v] of [[4.6,13.5],[16,12.2]])tree(...at(u,v),.54,.58);
}
