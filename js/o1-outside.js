// O1 street connections. Linhai coordinates continue hamasen-apron.js.
// The transit platform edges come from station-surroundings.js (OSM).
// KRTC O1 exit guide, KCG MRT Bureau C14 station gallery (4c853df7-
// d44e-4143-91ab-01fd839a23a7), khh.travel/image/37496/1024x768 and
// 2024/12/15 museum forecourt photos inform the silhouettes, not a survey.
import {linhaiPoint as lh} from './linhai-street.js?v=pier';
import {exitPoint,stationExits} from '../data/station-exits.js';

// These are open railway shelters, not eight-metre opaque buildings.
// Leave the old station, both MRT entrances and both mapped LRT decks in place.
export const o1ShelterKeys=['-1459,-1343','-1459,-1297','-1441,-1314'];
// The stair on the printed plan at O1-1 points to the west end of
// the station, not through the glazed wall facing Linhai Road. Rotate
// just this 3D aperture about its centre; keep the same physical bounds.
export const o1StationExits=stationExits.map(e=>e.id==='O1-1'?
  {...e,front:(e.front+270)%360,length:e.width,width:e.length,o1Passage:true}:
  e.id==='O1-2'?{...e,o1Passage:true}:e);
const one=o1StationExits.find(e=>e.id==='O1-1'),two=o1StationExits.find(e=>e.id==='O1-2');
const width=2.36;
const rail=(s,r)=>[-1468.43424+.37595122*s+.92663946*r,-1268.17618-.92663946*s+.37595122*r];
const xyz=([x,z],y)=>[x,y,z];
// The fixed flight is on the pedestrian half of both street apertures.
// Leave a real level landing between the curved granite and the descent.
export const o1Portals=[one,two].map(e=>{
  const top=e.length/2;
  const foot=(s,f,y=.64)=>xyz(exitPoint(e,s,top-f),y);
  const stair=e===one?-1.75:1.75;
  return {exit:e,foot,threshold:foot(stair,1),crest:foot(stair,2),base:foot(stair,14,-5.36)};
});
export const o1WestLift=xyz(exitPoint(one,-12,1),.1);
export const o1LiftWalk=[xyz(exitPoint(one,-12,3.6),.1),o1WestLift];

// stationEntrance's four curved granite risers. Approach the pedestrian
// half of the portal, clear of the centre handrail and escalator cheeks.
function landing(e){
  const top=e.length/2;
  return [[2.5,.10],[2.11,.16],[1.78,.32],[1.45,.48],[1.12,.64],[-.6,.64]]
    .map(([rise,y])=>xyz(exitPoint(e,e===one?-1.75:1.75,top+rise),y));
}
const stair2=landing(two);
export const o1Approaches={
  1:[...[[399.5,-9.94],[399.5,5.76],[399.5,13.5],[401.08,18.6],[401.18,22.7]]
    .map(p=>xyz(lh(...p),.10)),...landing(one)],
  2:[[-1503.9087923851514,.16,-1288.4682786452563],
     xyz(exitPoint(two,4.1,13.48),.1),xyz(exitPoint(two,1.75,13.53),.1),...stair2]
};

// Local 3D metres only. Follow the curved right-hand step nosing, clear
// the museum corner, then stay on the museum side of the existing rail at
// lh(*,-55.13). Turn along the near platform without crossing live tracks.
export const o1Transfer=[
  ...stair2.slice(2).reverse(),
  ...[[613.5,-55.93,.32],
    [614.8,-55.99,.32],[616.08,-56.12,.16],[617.9,-56.04,.11],
    [621,-56.04,.11],[625,-56.66,.13],[634,-56.66,.13],
    [640.25,-56.66,.13],[642.1,-56.66,.22],[643.72,-56.77,.34]]
    .map(([m,r,y])=>xyz(lh(m,r),y)),
  // End just past the threshold, leaving the C14 board in the mobile view.
  xyz(rail(.25,0),.37),xyz(rail(1.075,0),.37)
];
// Stay on the flat museum forecourt around the rear of the relief instead
// of crossing two curved granite risers on the direct transfer walk.
export const o1LevelTransfer=[
  o1Approaches[2][2],xyz(lh(613,-57.68),.10),xyz(lh(623.25,-57.68),.10),o1Transfer[9]
];

export function o1Outside(kit){
  const {panel,beam,P,group,key,nearby,slab,tree}=kit;
  const steel=0x899490,silver=0xb5c0bd,white=0xedece1,shadow=0x374441,
    stone=0xafa89e,teal=0x1e775e,terracotta=0xb86c59,glass=0x7599a2;
  const near=p=>nearby.has(key(...p));
  const post=(pt,a,b,r,c=steel)=>beam(P(pt,a),P(pt,b),r,c);
  const line=(at,a,b,r,y,h,d,c)=>panel(at(a,r),at(b,r),y,h,d,c);
  const across=(at,s,a,b,y,h,d,c)=>panel(at(s,a),at(s,b),y,h,d,c);
  const tile=(a,b,c,d,y,ink,h=0)=>slab([a,b,c,d,a],y,ink,p=>p===b||p===c?h:0);
  const rod=(a,b,h,k,r,color)=>beam(P(a,h),P(b,k),r,color);
  // Small wayfinding faces, independent from the existing station pylons.
  function sign(p,to,y,w,h,title,english,bg='#185841'){
    if(typeof document==='undefined'||!near(p))return;
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=192;
    const c=canvas.getContext('2d');if(!c)return;
    c.fillStyle=bg;c.fillRect(0,0,768,192);
    c.fillStyle='#fffefa';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 94px "Microsoft JhengHei",sans-serif';c.fillText(title,384,66,734);
    c.font='43px sans-serif';c.fillText(english,384,152,726);
    const tex=new THREE.CanvasTexture(canvas);tex.encoding=THREE.sRGBEncoding;
    const mat=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});
    mat.addEventListener('dispose',()=>tex.dispose());
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
    mesh.position.copy(P(p,y));mesh.lookAt(P(to,y));group(...p).add(mesh);
  }

  if(near(one.center)){
    // Coral wave canopy, mouldings, flared white supports, vent screens
    // and radial stone pedestals. Retain stationEntrance's existing stair.
    const at=(s,f)=>exitPoint(one,s,f);
    const crest=s=>4.65+.35*Math.sin((s/22+.5)*Math.PI*3);
    for(let j=0;j<24;j++){
      const a=-11+j*22/24,b=a+22/24;
      for(const dy of [-.17,.07])rod(at(a,9.3),at(b,9.3),crest(a)+dy,crest(b)+dy,.054,terracotta);
      if(j%3===0)across(at,a,3.68,9.29,crest(a)-.1,.11,.087,0x9e5441);
    }
    for(const d of [-1,1]){
      const x=d*5.82;
      const pedestal=at(x,9.5);
      post(pedestal,.16,.93,.42,stone);
      post(pedestal,.92,1.01,.47,0xcac4b9);
      const c=at(x,8.56);
      post(c,.58,crest(x)-.1,.123,white);
      for(let j=0;j<7;j++)post(c,crest(x)-1.54+.2*j,crest(x)-1.33+.2*j,.12+.026*j,white);
      line(at,x-3.19,x+3.19,3.49,7.76,5.27,.09,0x544e4d);
      for(let j=0;j<21;j++)line(at,x-3.1,x+3.1,3.56,5.28+j*.246,.06,.08,0x706560);
      post(at(d*3.56,9.59),.32,1.32,.046);
      post(at(d*3.56,7.57),.64,1.65,.046);
      rod(at(d*3.56,9.8),at(d*3.56,7.37),1.26,1.7,.047,silver);
    }
    for(let n=0;n<=8;n++)line(at,-3.35,3.35,8.21+n*.066,.649,.014,.025,0xb3a266);
    line(lh,398.45,404.4,17.36,.068,.049,12.66,0xafa89b);
    // Street-facing station marker; the stair remains round the corner.
    for(const m of [409.22,414.78])post(lh(m,15.39),.1,3.36,.067);
    line(lh,409.11,414.89,15.39,3.31,.61,.16,shadow);
    sign(lh(412,15.25),lh(412,12),3.31,5.55,.58,'O1 哈瑪星站  1 號出口  →','Hamasen Station  ·  Exit 1','#344448');
  }

  if(!near(two.center))return;
  const at=(s,f)=>exitPoint(two,s,f);
  // Raised glass ridge on the white metal roof, seen over the end wall.
  for(const d of [-1,1]){
    tile(at(0,-9.96),at(d*7.4,-9.96),at(d*7.4,10.57),at(0,10.57),5.97,0xdedfd9,-1.28);
    tile(at(0,-5.88),at(d*3.03,-5.88),at(d*3.03,4.9),at(0,4.9),6.49,glass,-.98);
    for(let f=-9.9;f<10.7;f+=1.27)rod(at(0,f),at(d*7.4,f),6,4.72,.033,white);
    for(let f=-5.8;f<5;f+=1.35)rod(at(0,f),at(d*3.05,f),6.51,5.53,.043,white);
    for(const f of [10.54,-9.98]){
      rod(at(0,f),at(d*7.42,f),5.92,4.62,.08,silver);
      for(let i=0;i<12;i++){
        const x=d*(i+.5)*.62,top=5.87-(i+.5)*.104;
        line(at,x-.315,x+.315,f,(4.4+top)/2,top-4.4,.08,white);
      }
    }
  }
  // The glass portico faces Gushan Rd on the existing Takao museum.
  for(const s of [19.8,24.2]){
    post(rail(s,-34.4),.08,3.18,.115,0x674436);
    across(rail,s,-34.41,-31.06,3.06,.19,.18,0x664336);
    for(const r of [-34.39,-31.1])rod(rail(s,r),rail(22,r),3.1,4.19,.132,0x755343);
    tile(rail(s,-34.73),rail(22,-34.73),rail(22,-31.1),rail(s,-31.1),3.19,0x7d9fa4,1.13);
  }
  line(rail,20.48,23.52,-31.56,1.48,2.86,.26,0x48514e);
  for(const s of [21.36,22.64])line(rail,s-.56,s+.56,-31.72,1.43,2.42,.12,0x879b91);
  sign(rail(22,-31.77),rail(22,-33),3.19,3.55,.82,'舊打狗驛故事館','Takao Railway Museum','#443c33');
  // Forecourt beside the gable, as seen in the 26 October walk photos.
  const trunk=rail(26.44,-34.81);
  tree(...trunk,1.23,1.07,3.28,.5,true);
  post(trunk,.1,4.65,.26,0x655543);
  for(const d of [-1,1]){
    rod(trunk,rail(26.44+d*1.8,-34.89),2.55,4.46,.12,0x655543);
    for(let i=1;i<=6;i++)post(rail(26.44+d*i*.28,-34.86-i*.04),2.67+Math.sin(i*2)*.5,4.54,.016,0x624b36);
  }
  for(const s of [29.35,35.87]){
    post(rail(s,-38.17),.08,3.39,.12,silver);
    across(rail,s,-38.2,-31.27,3.28,.27,.14,steel);
  }
  for(const r of [-38.17,-31.96])line(rail,29.3,35.89,r,3.27,.25,.18,silver);
  line(rail,29.3,35.89,-35.07,3.39,.12,6.39,0x798383);
  line(rail,29.3,35.89,-31.96,1.78,1.35,.15,0xb5b09c);
  // Continuous plaza to the heritage siding and transverse timber deck.
  line(lh,602,623.5,-59.1,.078,.039,7,0xb6b2a7);
  line(lh,618.54,625,-54.27,.077,.04,4.03,0xb6b2a7);
  for(let a=603;a<623;a+=1.42)across(lh,a,-61.9,-55.65,.101,.008,.021,0x8e8f88);
  for(let s=-59.84;s<-55.48;s+=1.13)line(lh,603,623,s,.101,.007,.024,0x90918a);
  // Bas-relief beneath the museum windows, and the planted verge on
  // the opposite side of the transfer walk. Keep the apron unobstructed.
  line(lh,613.74,622.53,-56.72,.71,1.2,.23,0x868379);
  for(let i=0;i<9;i++){
    const a=613.82+i*.96;
    line(lh,a,a+.91,-56.575,.77,.93,.076,i%2?0xa19a88:0xa6a08e);
    line(lh,a+.09,a+.85,-56.519,.54,.11,.035,0xc1b8a4);
    line(lh,a+.19,a+.76,-56.52,.73,.28,.037,0xb5ac99);
    for(const s of [.25,.42,.59])line(lh,a+s,a+s+.08,-56.49,.77,.16,.027,0x88806d);
  }
  line(lh,618.14,638,-54.61,.276,.39,.69,0x8c8b7c);
  for(let m=618.43;m<637.8;m+=.67)
    line(lh,m-.34,m+.34,-54.63,.568,.63+.09*Math.sin(m*2),.79,m%2<1?0x59843f:0x6a8849);
  const timber=[0x8d6d58,0x94715c,0x957761,0x906e59];
  const ramp=m=>.134+.236*Math.min(1,Math.max(0,(m-640.1)/4.85));
  for(let k=0;k<115;k++){
    const m=623.18+k*.202;
    across(lh,m,-56.66-width/2,-56.66+width/2,ramp(m)-.033,.066,.161,timber[k%4]);
  }
  line(lh,623,645.96,-56.66,.103,.014,width,0x594538);
  // The passenger route bends onto the west platform before the tracks.
  line(rail,-.25,1.1,.1,.327,.075,2.6,0xa6a69f);
  across(rail,.42,-1.28,1.24,.382,.024,.184,0xdfad3c);

  historicPlatform();
  tramStop();

  function historicPlatform(){
    // The two heritage tracks flank the original open-sided platform.
    const iron=0x554d44,brown=0x574739;
    line(rail,3.81,72.9,-14.53,.259,.35,8.34,0xb1a899);
    for(const d of [-1,1]){
      const r=-14.53+d*5.12;
      tile(rail(2.39,r),rail(2.39,-14.53),rail(73.02,-14.53),rail(73.02,r),3.67,0x736e65,.94);
      line(rail,2.39,73,r,3.61,.20,.14,iron);
      for(let s=4;s<=72;s+=6.04){
        post(rail(s,-14.53+d*2.23),.41,4.19,.118,0x797469);
        rod(rail(s,-14.53+d*2.23),rail(s,r),2.89,3.53,.065,iron);
        rod(rail(s,r),rail(s,-14.53),3.56,4.49,.065,iron);
      }
    }
    for(const r of [-7.14,-3.31]){
      for(const n of [-.56,.56])line(rail,-1.9,72,r+n,.096,.057,.073,brown);
      for(let s=3.1;s<72;s+=1.45)across(rail,s,r-1.07,r+1.07,.067,.045,.25,brown);
    }
    // Static exhibits sit north of the timber link, not on the light rail.
    line(rail,5.65,16.1,-7.14,1.76,2.29,2.42,0x242a29);
    line(rail,5.54,16.21,-7.14,3.03,.31,2.6,0x303635);
    for(const r of [-7.96,-6.32])across(rail,5.62,r-.34,r+.34,2.27,.75,.09,0x485458);
    for(let i=0;i<3;i++)for(const d of [-1,1])
      rod(rail(5.54,-7.14+d*.06),rail(5.54,-7.14+d*1.07),.69+i*.36,1.54+i*.36,.09,0xd68b34);
    for(const s of [7,9,13,15])rod(rail(s,-8.31),rail(s,-5.97),.51,.51,.457,iron);
    for(const r of [-7.92,-6.36])rod(rail(5.48,r),rail(5.66,r),1.18,1.18,.144,0xa13a29);
    line(rail,20,33,-3.32,.96,.72,2.62,0x3c403e);
    rod(rail(20,-3.32),rail(30,-3.32),2.07,2.07,.894,0x343836);
    post(rail(21.39,-3.32),2.76,3.67,.239,iron);
    line(rail,29,33,-3.32,2.37,2.57,2.57,0x2b3331);
    line(rail,28.74,33.18,-3.32,3.69,.16,2.83,0x424a45);
    for(let s=21;s<32;s+=1.75)rod(rail(s,-4.61),rail(s,-2.04),.68,.68,.634,0x403d39);
  }

  function tramStop(){
    // Both sides retain the mapped platforms and station signs from
    // mappedTransit. The turf ribbons curl down at opposite ends.
    for(const [r,d] of [[0,-1],[9.473,1]]){
      const rim=r+d*1.51;
      line(rail,1,39.4,r,3.61,.106,3.75,silver);
      for(const side of [-1,1]){
        line(rail,1,39.4,r+side*1.33,3.71,.12,.94,0x709146);
        for(const off of [.84,1.84])line(rail,1,39.4,r+side*off,3.7,.21,.081,white);
      }
      for(let j=0;j<8;j++){
        const a=1+j*4.8;
        line(rail,a,a+4.78,r,3.685,.06,1.62,j%2?0x85989e:0x9aacae);
      }
      for(let s=2;s<39;s+=4.05){
        post(rail(s,rim),.36,3.59,.086,white);
        across(rail,s,r-1.8,r+1.8,3.38,.12,.16,white);
        if(s>7&&s<32)across(rail,s,r,rim,3.26,.049,.16,0xfdf5d5);
      }
      const start=d<0?1:39.4;
      // Single indexed strip per end, instead of one mesh per rib.
      const positions=[],colors=[],indices=[],tints=[white,0x7e9a41,white,0x91a1a0,white,0x7e9a41,white];
      const edges=[-1.88,-1.78,-.87,-.8,.8,.87,1.78,1.88];
      for(let j=0;j<=18;j++){
        const t=j/18,s=start+d*t*10.54,y=3.75-3.46*(3*t*t-2*t*t*t);
        for(let i=0;i<7;i++){
          const color=new THREE.Color(tints[i]).convertSRGBToLinear();
          const k=positions.length/3;
          for(let n=0;n<2;n++){
            const [x,z]=rail(s,r+edges[i+n]);
            positions.push(x,y,z);colors.push(color.r,color.g,color.b);
          }
          if(j)indices.push(k-14,k-13,k,k-13,k+1,k);
        }
        if(j)for(const side of [-1,1])rod(rail(s-d*10.54/18,r+1.84*side),rail(s,r+1.84*side),
          3.64-3.46*((t-1/18)**2*(3-2*(t-1/18))),y-.11,.117,white);
      }
      const geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geom.setIndex(indices);geom.computeVertexNormals();
      group(...rail(start,r)).add(new THREE.Mesh(geom,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
      for(const s of [4.3,29.4]){
        line(rail,s-.24,s+.24,r+d*1.15,1.17,1.61,.38,teal);
        line(rail,s-.2,s+.2,r+d*.91,1.58,.38,.1,shadow);
        line(rail,s-.17,s+.17,r+d*.86,1.41,.08,.025,0xe5be4e);
      }
      for(const s of [8.16,24.36]){
        line(rail,s,s+3.92,rim,1.23,1.75,.1,0xa2b7b8);
        for(let i=0;i<4;i++)post(rail(s+i*1.3,rim),.35,3.52,.049,white);
      }
    }
    // A visible counterpart to the transfer action, mounted at the
    // pedestrian entrance without obstructing either approach.
    const p=rail(.59,-1.51);
    post(p,.19,3.51,.097,white);
    line(rail,.42,.65,-1.49,2.3,.62,.19,shadow);
    across(rail,.54,-1.4,1.33,3.06,.61,.1,teal);
    sign(rail(.473,0),rail(-1,0),3.06,2.66,.57,'C14 哈瑪星','Hamasen  •  Light Rail');
    line(rail,2.53,23,4.73,3.88,.09,.12,silver);
    for(const s of [2.53,8.1,14.05,20.03])across(rail,s,1.78,7.68,3.76,.17,.24,white);
  }
}
