import {streetPalms} from './street-palms.js';
import {chenggongC6} from './chenggong-c6.js?v=wharf24';

// Chenggong 2nd Rd looking north: the playing field and the CSC
// entrance lie east of traffic. The light rail is on the opposite side.
// OSM 292137712 (field), 198038582 (headquarters), 2532281873 (bus stop).
export const steelTowerKey='1235,587';
const center=[1229.75,561.85],axis=[.94264,-.33380];
const at=(u,v)=>[center[0]+axis[0]*u-axis[1]*v,center[1]+axis[1]*u+axis[0]*v];
const field=[[1368.7,895],[1308.7,913.6],[1343.5,1009.4],[1348.6,1016],[1355.3,1018.2],[1434.8,992.2],[1407.6,917.4],[1406.2,913.4],[1398,911.7],[1393.7,909.6],[1386.5,909.8],[1382.7,900],[1377.9,899.8]];
// East curb of Chenggong between the CSC junction and the exhibition crossing.
// Crown groups traced on NLSC PHOTO2; October 2024 and June 2026 road views
// place the mature trees on the traffic side of the pedestrian tread. The
// parcel behind them changed between views, so it is not enclosed here.
const exhibitionApproachTrees=[
  [1109.5,397.3,1.05],[1112.7,406.6,.92],
  [1116.4,417,1.1],[1121.3,430.3,1],[1125.1,441.3,1.1],
  [1128.8,451.4,1.04],[1133.9,464.2,1.15],[1137.3,473.2,.95],
  [1141.6,485.1,1.06],[1144.5,494.3,.9]
];
const arcadeFronts=[[[1290.8,885.7],[1281.5,860.3]],[[1279.4,854.4],[1269.8,827.7]]];
const cornerFront=[[1316.2,885.4],[1298.6,891.1],[1293.8,890],[1292.1,888.2],[1290.8,885.7]];
const cornerFaces=cornerFront.slice(1).map((b,i)=>[cornerFront[i],b]);
const fittedFaces=[...arcadeFronts,...cornerFaces];
const apartmentKeys=[arcadeFronts[0][1],arcadeFronts[1][0],cornerFront[0]];
const close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.8;
export function isChenggongShopFace(a,b){
  return fittedFaces.some(([p,q])=>(close(p,a)&&close(q,b))||(close(p,b)&&close(q,a)));
}
export function chenggongApartmentHeight(first){
  return apartmentKeys.some(p=>close(first,p))?37:null;
}

export function chenggongFrontage({nearby,key,group,slab,panel,beam,P,tree}){
  chenggongC6({nearby,key,group,slab,panel,beam,P,tree});
  for(const [x,z,crown] of exhibitionApproachTrees){
    if(!nearby.has(key(x,z)))continue;
    // The sprite's trunk meets the ground at 45% of its image width.
    const banyan=z>425&&z<489;
    tree(x,z,banyan?crown*1.31:crown,banyan?1.55:1.22,0,.45);
    if(banyan){
      // C7 east curb, 2024-10: spreading trunks and prop roots, not
      // more evenly spaced saplings or a billboard across the driveway.
      for(const dir of [-1,1]){
        const root=[x+.39*dir,z+.86*dir],fork=[x+.16*dir,z+.26*dir];
        beam(P(root,.09),P(fork,1.48),.203,0x655541);
        beam(P(fork,1.48),P([x+.79*dir,z+2.16*dir],3.44),.185,0x655541);
        beam(P([x+.72*dir,z+1.73*dir],.08),P([x+.7*dir,z+1.73*dir],3.07),.046,0x796249);
      }
    }
    beam(P([x,z],.08),P([x,z],1.7*crown),.115*crown,0x614e3b);
  }
  if(nearby.has(key(...field[1]))){
    slab([...field,field[0]],.04,0x769965);
    // The brick-red infield occupies the south-west corner, not the entire
    // pitch. Its boundary is visible in the NLSC orthophoto and June 2026
    // side views. Avoid inventing markings or turning it into a running lane.
    const infield=[[1345.5,1014.6],[1355.4,1017.7],[1369.7,1012.2],[1380.2,1006.2],[1385.7,1001],
      [1387.9,995.5],[1386.2,986.7],[1380.7,977.9],[1373.5,970.5],[1365,968.6],
      [1356.4,971.4],[1348.7,972.5],[1341.8,976],[1338.6,981.5],[1336.1,986.4]];
    slab([...infield,infield[0]],.077,0xb5806d);
    const a=field[1],b=field[2],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const p=(s,n=0)=>[a[0]+((b[0]-a[0])*s+(b[1]-a[1])*n)/len,a[1]+((b[1]-a[1])*s-(b[0]-a[0])*n)/len];
    for(let i=0;i<=22;i++){
      const q=p(len*i/22);
      beam(P(q,.13),P(q,3.9),.055,0x3e7058);
    }
    for(const h of [.34,1.64,3.82])beam(P(a,h),P(b,h),.035,0x5b8162);
    // Turn the field enclosure east, away from the landing of the
    // Chenggong crossing. Continue the low wall and open mesh, not a
    // solid facade across the corner. June '26 Sv3zxmVKNmz1r-YJSlzvhg.
    panel(a,b,.2,.32,.24,0x888e80);
    for(let i=2;i<=3;i++){
      const from=field[i],to=field[i+1];
      const pos=t=>P([from[0]+t*(to[0]-from[0]),from[1]+t*(to[1]-from[1])]);
      panel(from,to,.2,.32,.24,0x888e80);
      for(const h of [.34,1.64,3.82])beam(P(from,h),P(to,h),.04,0x45664d);
      for(let j=0;j<18;j++){
        const u=pos(j/18),v=pos((j+1)/18);
        beam(u.clone().setY(.31),v.clone().setY(3.82),.016,0x5b8162);
        beam(u.clone().setY(3.82),v.clone().setY(.31),.016,0x5b8162);
        if(j%6===0)beam(u.clone().setY(.26),u.setY(3.88),.061,0x365945);
      }
      beam(P(to,.26),P(to,3.88),.06,0x365945);
    }
    // Narrow diagonal mesh, clipped to the two ends of the surveyed edge.
    for(let i=-3;i<len;i+=.68)for(const direction of [-1,1]){
      const lo=Math.max(0,i),hi=Math.min(len,i+2.2);
      if(hi<=lo)continue;
      const h=s=>.36+(direction>0?(s-i)/2.2:1-(s-i)/2.2)*3.42;
      beam(P(p(lo),h(lo)),P(p(hi),h(hi)),.012,0x73987a);
    }
  }
  // Two shopfronts on either side of a lane. Only these photographed
  // street-facing ground floors are recessed. Preserve the side walls.
  for(const [a,b] of arcadeFronts){
    if(!nearby.has(key(...a)))continue;
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const p=(t,d)=>[a[0]+(b[0]-a[0])*t-(b[1]-a[1])*d/len,a[1]+(b[1]-a[1])*t+(b[0]-a[0])*d/len];
    const recess=2.7,ring=[p(0,0),p(1,0),p(1,recess),p(0,recess)];
    slab([...ring,ring[0]],3.78,0xab9586);
    slab([...ring,ring[0]],.11,0xa8a497);
    panel(a,b,3.72,.73,.48,0xa65e4d);
    for(let j=0;j<=6;j++){
      const t=.02+.96*j/6;
      panel(p(t-.011,.30),p(t+.011,.30),1.83,3.61,.58,0x984f3f);
      if(j===6)continue;
      const end=t+.16;
      panel(p(t,recess),p(end,recess),1.84,3.67,.22,0x62594f);
      panel(p(t+.012,recess-.13),p(end-.013,recess-.13),1.50,2.68,.11,j%3===0?0x7a8582:0x46595a);
      panel(p(t+.009,recess-.23),p(end-.009,recess-.23),2.96,.31,.16,0xd1c3aa);
    }
    for(const t of [0,1])panel(p(t,0),p(t,recess),1.84,3.68,.23,0xa49a88);
  }
  // The rounded corner belongs to the separate footprint south of the two
  // brick arcades. Keep the striped fascia and recessed bays on this shop.
  if(nearby.has(key(...cornerFront[2]))){
    const interior=[1304.1,881.2],back=cornerFront.map(p=>[p[0]*.68+interior[0]*.32,p[1]*.68+interior[1]*.32]);
    const soffit=[...cornerFront,...[...back].reverse(),cornerFront[0]];
    slab(soffit,3.76,0xe2ded3);slab(soffit,.092,0xb0aba0);
    for(const [i,[a,b]] of cornerFaces.entries()){
      for(const [y,h,ink] of [[3.35,.78,0xe6e1d5],[3.61,.10,0xd57a35],[3.42,.10,0x427f5b],[3.22,.09,0xb34e42]])
        panel(a,b,y,h,h>.7?.27:.31,ink);
      panel(back[i],back[i+1],1.64,3.16,.10,0x5e7271);
      const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4.3));
      for(let j=0;j<count;j++){
        const t=j/count,point=a.map((v,k)=>v+(b[k]-v)*t);
        if(count>1||i===2)panel(point,point.map((v,k)=>v+.22*(back[i][k]-a[k])),1.53,2.94,.43,0xd4d5c9);
      }
    }
    for(const i of [0,4])panel(cornerFront[i],back[i],1.58,3.14,.13,0xc3c3b6);
  }
  if(!nearby.has(key(...center)))return;
  // Four square tubes around a single core. Every eight storeys the
  // curtain wall changes angle. The architect documents the 12.5° turn.
  const pos=[],uv=[];
  function face(vertices,coords){
    for(const i of [0,1,2,0,2,3]){pos.push(...vertices[i]);uv.push(...coords[i]);}
  }
  for(const u of [-13.6,13.6])for(const v of [-14.3,15.1]){
    const levels=[4.4,37.0,70.0,103.0,134.15];
    const rings=levels.map((h,i)=>{
      const angle=(i%2)*12.5*Math.PI/180;
      return [[-9.5,-10.7],[9.5,-10.7],[9.5,10.7],[-9.5,10.7]].map(([x,z])=>{
        const [east,south]=at(u+x*Math.cos(angle)-z*Math.sin(angle),v+x*Math.sin(angle)+z*Math.cos(angle));
        return [east,h,south];
      });
    });
    for(let i=1;i<rings.length;i++)for(let j=0;j<4;j++){
      const n=(j+1)%4,lower=levels[i-1],upper=levels[i],width=j%2?21.4:19;
      face([rings[i-1][j],rings[i-1][n],rings[i][n],rings[i][j]],[[0,lower],[width,lower],[width,upper],[0,upper]]);
    }
    const roof=rings.at(-1).map(p=>[p[0],p[2]]);
    slab([...roof,roof[0]],levels.at(-1),0x63757a);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.computeVertexNormals();
  const glass=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});
  // The entire CSC curtain wall starts 4.4 m above the street. It never
  // needs the station aperture shader, even after visiting Shihjia.
  glass.userData.facadeOnly=true;
  glass.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 steelUV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nsteelUV=uv;');
    s.fragmentShader='varying vec2 steelUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 pane=steelUV/vec2(1.8,3.92);
      float glassTone=.80+.17*sin(floor(pane.x)*1.8+floor(pane.y)*.6)+.14*clamp(steelUV.y/100.,0.,1.);
      vec2 diagonal=(steelUV.x+vec2(steelUV.y,-steelUV.y)*.61)/4.8;
      vec2 edge=abs(fract(diagonal+.5)-.5);
      vec2 lattice=1.-smoothstep(vec2(.020),vec2(.039)+fwidth(diagonal),edge);
      vec3 curtain=vec3(.080,.157,.195)*glassTone;
      vec2 rim=abs(fract(pane+.5)-.5);
      curtain*=.63+.37*smoothstep(.00,.065,min(rim.x,rim.y));
      diffuseColor.rgb*=mix(curtain,vec3(.60,.65,.65),max(lattice.x,lattice.y));`);
  };
  group(...center).add(new THREE.Mesh(geometry,glass));
  panel(at(0,-14),at(0,16),65,130,11,0x59696e);
  // Glazed lobby set behind the projecting canopy and broad stair.
  panel(at(-5,-20),at(-5,20),2.26,4.52,20,0x526e77);
  for(const u of [-16,16])for(const v of [-17,17])beam(P(at(u,v),.14),P(at(u,v),4.5),.73,0x707878);
  for(const v of [-11,11])beam(P(at(-22,v),.15),P(at(-16,v),5.2),.40,0x9aabad);
  const canopy=[at(-25,-13),at(-13,-11),at(-13,13),at(-25,15)];
  slab([...canopy,canopy[0]],4.65,0x829c9c,p=>p===canopy[0]||p===canopy[3]?0:1.1);
  const apron=[at(-27,-19),at(-14,-19),at(-14,20),at(-27,20)];
  slab([...apron,apron[0]],.82,0xa5a49c);

  // June 2026. The broad stair begins near the curb and joins the
  // elevated apron. The two short lattice screens belong to the palm beds.
  for(let i=0;i<6;i++){
    const u=-49+i*1.27;
    panel(at(u,-27),at(u,27),.112+i*.056,.097+i*.112,1.28,0xb2ada4);
    panel(at(u-.625,-27),at(u-.625,27),.133+i*.112,.051,.072,0x635f56);
  }
  for(const v of [-24,24]){
    panel(at(-42,v),at(-27,v),.43,.74,9.2,0xb4b3ab);
    panel(at(-40,v),at(-33,v),2.38,3.29,1.27,0x33444a);
    for(let i=0;i<4;i++){
      const u=-40+1.75*i;
      for(const d of [-1,1]){
        beam(P(at(u,v+.67*d),.81),P(at(u+1.75,v+.67*d),4.06),.052,0xb3bdbc);
        beam(P(at(u+1.75,v+.67*d),.81),P(at(u,v+.67*d),4.06),.052,0xb3bdbc);
      }
    }
  }
  panel(at(-42,0),at(-27,0),.44,.74,38.86,0xb4b3ab);
  for(const v of [-19,-13,-7,-1,5,11,17])panel(at(-42,v),at(-27,v),.82,.02,.065,0x8c8e86);
  // Keep the projecting canopy legible against the dark, diagonally braced base.
  for(let v=-24;v<24;v+=4){
    if(v<10&&v>-13)continue;
    panel(at(-23,v),at(-23,v+4),2.56,3.8,.28,0x233138);
    for(const sign of [-1,1])beam(P(at(-23.2,v+2+sign*1.42),.84),P(at(-23.2,v+2-sign*1.42),4.5),.069,0xc3c9c3);
  }
  for(const v of [-11,11]){
    beam(P(at(-34,v-1),.86),P(at(-38,v-4),6.37),.24,0xb3bdc0);
    beam(P(at(-34,v-1),.86),P(at(-29,v+1),5.67),.27,0x9baeb2);
  }
  for(let v=-14;v<14;v+=2.8){
    const tip=at(-38.5,v);
    beam(P(tip,6.37),P(at(-25,v),4.68),.11,0xbbc7c7);
    beam(P(tip,6.37),P(at(-38.5,v+2.8),6.37),.133,0xbec8c8);
    const bay=[tip,at(-38.5,v+2.8),at(-25,v+2.8),at(-25,v)];
    slab([...bay,tip],4.68,0x7a9596,p=>p===bay[0]||p===bay[1]?1.69:0);
  }
  const palms=streetPalms({key,group,beam,P},'中鋼總部前庭棕櫚');
  for(const end of [-1,1]){
    for(const v of [24,28.5,33])palms.add(at(-23,end*v),6.3+(v-24)*.055);
  }
  palms.finish();
}
