import {streetPalms} from './street-palms.js';

// Chenggong 2nd Rd looking north: the playing field and the CSC
// entrance lie east of traffic. The light rail is on the opposite side.
// OSM 292137712 (field), 198038582 (headquarters), 2532281873 (bus stop).
export const steelTowerKey='1235,587';
const center=[1229.75,561.85],axis=[.94264,-.33380];
const at=(u,v)=>[center[0]+axis[0]*u-axis[1]*v,center[1]+axis[1]*u+axis[0]*v];
const field=[[1368.7,895],[1308.7,913.6],[1343.5,1009.4],[1348.6,1016],[1355.3,1018.2],[1434.8,992.2],[1407.6,917.4],[1406.2,913.4],[1398,911.7],[1393.7,909.6],[1386.5,909.8],[1382.7,900],[1377.9,899.8]];
const arcadeFronts=[[[1290.8,885.7],[1281.5,860.3]],[[1279.4,854.4],[1269.8,827.7]]];
const close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.8;
export function isChenggongShopFace(a,b){
  return arcadeFronts.some(([p,q])=>(close(p,a)&&close(q,b))||(close(p,b)&&close(q,a)));
}
export function chenggongApartmentHeight(first){
  return close(first,arcadeFronts[0][1])||close(first,arcadeFronts[1][0])?37:null;
}

export function chenggongFrontage({nearby,key,group,slab,panel,beam,P}){
  if(nearby.has(key(...field[1]))){
    slab([...field,field[0]],.04,0x769965);
    const a=field[1],b=field[2],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const p=(s,n=0)=>[a[0]+((b[0]-a[0])*s+(b[1]-a[1])*n)/len,a[1]+((b[1]-a[1])*s-(b[0]-a[0])*n)/len];
    for(let i=0;i<=22;i++){
      const q=p(len*i/22);
      beam(P(q,.13),P(q,3.9),.055,0x3e7058);
    }
    for(const h of [.34,1.64,3.82])beam(P(a,h),P(b,h),.035,0x5b8162);
    // Narrow diagonal mesh, clipped to the two ends of the surveyed edge.
    for(let i=-3;i<len;i+=.68)for(const direction of [-1,1]){
      const lo=Math.max(0,i),hi=Math.min(len,i+2.2);
      if(hi<=lo)continue;
      const h=s=>.36+(direction>0?(s-i)/2.2:1-(s-i)/2.2)*3.42;
      beam(P(p(lo),h(lo)),P(p(hi),h(hi)),.012,0x73987a);
    }
    const bx=1314.7,bz=980.4,stop=(s,n)=>[bx+.34*s+.94*n,bz+.94*s-.34*n];
    panel(stop(-2.4,.22),stop(2.4,.22),2.55,.15,1.75,0x6e9690);
    for(const s of [-2.11,2.11])beam(P(stop(s,.7),.14),P(stop(s,.7),2.53),.065,0x527a72);
    panel(stop(-1.93,.69),stop(1.93,.69),1.31,1.36,.08,0xa3b9b3);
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
  for(let i=0;i<6;i++)panel(at(-29.3+i*.45,-19),at(-29.3+i*.45,20),.07+i*.066,.14+i*.132,.47,0x9e9d91);
  const palms=streetPalms({key,group,beam,P},'中鋼總部前庭棕櫚');
  for(const end of [-1,1]){
    for(const v of [24,28.5,33])palms.add(at(-23,end*v),6.3+(v-24)*.055);
  }
  palms.finish();
}
