import {store,square,track,parking,parkingStrip,basketball,soccer,boundary,eastSidewalk} from '../data/retail-forecourt.js';

// Each source extract rounds its first footprint corner independently.
export const retailBuildingKeys=['2017,1360','2018,1360','1651,1625','1652,1625'];
// u follows the south facade towards the playing courts. v faces the lawn.
const at=(u,v)=>[1923.8+.9418*u+.3364*v,1397.31-.3364*u+.9418*v];
const rectangle=(u0,v0,u1,v1)=>[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1),at(u0,v0)];
export const retailPaving=[
  {id:'zhonghua-east-6761',use:'sidewalk',surface:'paving_stones',ring:eastSidewalk},
  {id:'decathlon-square',use:'square',surface:'retailConcrete',grade:.074,ring:square},
  {id:'decathlon-court-lawn',use:'lawn',surface:'grass',grade:.054,ring:rectangle(-20,19.45,109.4,47.75)},
  {id:'decathlon-track-lawn',use:'lawn',surface:'grass',grade:.079,
    ring:[at(-8.5,11.6),at(-5,14.7),at(-1.3,16),at(12,15.8),at(29.8,10.7),at(28,7.1),at(13.9,8.8),at(-8.5,11.6)]}
];

export function retailPath(line){
  const [x,z]=line[0];
  if(x===1913&&z===1367.5)return 'track';
  if(x===1947.5&&z===1388.8)return 'door';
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
  const ctx=c.getContext('2d');ctx.fillStyle='#124582';ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#fff';ctx.font='italic bold 88px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('DECATHLON',384,65,700);
  const texture=new THREE.CanvasTexture(c);texture.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshLambertMaterial({map:texture});
  material.addEventListener('dispose',()=>texture.dispose());
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
  mesh.name='迪卡儂亞灣店外牆';mesh.rotation.y=angle;mesh.position.set(center[0],11.8,center[1]);
  group(...center).add(mesh);
}

export function decathlonForecourt({nearby,key,group,slab,panel,beam,P,tree}){
  if(!nearby.has(key(...store[9])))return;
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
