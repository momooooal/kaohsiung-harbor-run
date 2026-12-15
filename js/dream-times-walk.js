import {dreamAvenuePaving,dreamBusKerb} from '../data/dream-times-walk.js';

// East to west along the north pavement, +r towards the open-air plaza.
// June 2026 ground imagery MRzpEyQqRJt0SSvpcE_bkg; city sidewalk polygons
// 6780, 7284, 7333 and NLSC PHOTO2 fix the paving edges and planting layout.
const origin=[1867.77671,1476.618675],end=[1545.353754,1592.839725];
const scale=Math.hypot(end[0]-origin[0],end[1]-origin[1]);
const dx=(end[0]-origin[0])/scale,dz=(end[1]-origin[1])/scale;
const at=(s,r)=>[origin[0]+dx*s-dz*r,origin[1]+dz*s+dx*r];
function local([x,z]){return [(x-origin[0])*dx+(z-origin[1])*dz,(z-origin[1])*dx-(x-origin[0])*dz];}
const edgeRings=dreamAvenuePaving.slice(1).map(area=>area.ring.map(local));

// Sample both surveyed kerbs on the same cross-section. In particular the
// asphalt shifts north into the vehicle bay between s≈241 and s≈322.
function curbAt(s,ring,side){
  const hits=[];
  for(let i=0;i<ring.length;i++){
    const [a,b]=[ring[i],ring[(i+1)%ring.length]];
    if(s>=Math.min(a[0],b[0])&&s<Math.max(a[0],b[0]))hits.push(a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0]));
  }
  return hits.length?(side===0?Math.min(...hits):Math.max(...hits)):(side===0?-1:-23);
}
const sections=[3,...new Set(edgeRings.flat().map(p=>p[0]).filter(s=>s>3&&s<337).sort((a,b)=>a-b)),337]
  .map(s=>[s,curbAt(s,edgeRings[0],0),curbAt(s,edgeRings[1],1)]);
export function dreamWestRoad(line,strip){
  const begin=line.findIndex(p=>p[0]===1871.1),finish=line.findIndex(p=>p[0]===1551);
  if(begin<0||finish<=begin)return false;
  const middle=sections.map(([s,north,south])=>at(s,(north+south)/2));
  const trace=[...line.slice(0,begin+1),...middle,...line.slice(finish)];
  const widths=[...line.slice(0,begin+1).map(([x])=>x>1886?20.1:22),...sections.map(([,north,south])=>north-south),...line.slice(finish).map(()=>22)];
  strip(trace,widths,'road',.050);return true;
}
export function dreamTimesFootway(p){
  return p[0][0]===1873.9&&p[0][1]===1474.2&&p.at(-1)[0]===1538.1;
}
export function dreamMallFootway(p,width,strip){
  if(p[0][0]===1549.4&&p[0][1]===1622.4&&p[1]?.[0]===1632.9){
    // The first part of OSM footway 443220175 crosses one continuous paved
    // plaza. Resume its standalone strip where the plaza ends between wings.
    const [a,b]=p.slice(1,3),x=1674.0;
    strip([[x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])],...p.slice(2)],width,'brick',.069);
    return true;
  }
  if(p[0][0]!==1882.7||p[0][1]!==1502.1||p.at(-1)[0]!==1549.4)return false;
  // The east tip continues outside city polygon 7333. The corner by the
  // crossing is part of the paved forecourt, not a separate brown footway.
  strip([p[0],[1870.68,1506.22]],width,'path',.069);
  return true;
}

// July 2026 road views and PHOTO2. Way 818852277 includes 177 m along the
// bus frontage before the actual Xingfa crossing. Keep its transverse legs.
export function dreamCrossing(line){
  const [a,b]=line;
  if(a[0]===1549.4&&a[1]===1622.4&&b[0]===1614.8&&b[1]===1787.6)return {line:line.slice(1),width:3};
  // Paint only between curb faces. The walking axis continues onto each apron.
  if(a[0]===1545.4&&a[1]===1592.8&&b[0]===1551)return {line:[[1545.8,1594.1],[1552.15,1611.65]],width:4.25};
  if(a[0]===1528&&a[1]===1630&&b[0]===1541.3)return {line:[[1528.1,1628.6],[1549.45,1620.9]],width:4.4};
  return null;
}

// On the mall block the original constant-width road falls short of the
// surveyed eastern kerb. Match that edge while preserving the rail-side edge.
export function dreamChenggongRoad(axis,quad){
  const half=19.1/2,normal=(a,b)=>{
    const x=a[1]-b[1],z=b[0]-a[0],len=Math.hypot(x,z);
    return [x/len,z/len];
  };
  const section=i=>{
    const p=axis[i],a=normal(axis[Math.max(0,i-1)],axis[i||1]),b=normal(axis[i===axis.length-1?i-1:i],axis[Math.min(axis.length-1,i+1)]);
    const x=a[0]+b[0],z=a[1]+b[1],factor=half/Math.max(.75,x*b[0]+z*b[1]);
    return [[p[0]-factor*x,p[1]-factor*z],[p[0]+factor*x,p[1]+factor*z]];
  };
  const across=normal(axis[1],axis[2]);
  const curbSection=east=>{
    const width=(east[0]-axis[2][0])*across[0]+(east[1]-axis[2][1])*across[1]+half;
    return [[east[0]-width*across[0],east[1]-width*across[1]],east];
  };
  const curb=[...dreamBusKerb,[1550.39,1619.20],[1550.22,1617.45]];
  const bands=[section(0),section(1),...curb.map(curbSection),...axis.slice(4).map((_,i)=>section(i+4))];
  for(let i=1;i<bands.length;i++)quad(...bands[i-1],...bands[i],.050,'road');
}
export function dreamPavementMaterial(material,plaza=false){
  material.customProgramCacheKey=()=>plaza?'dream-west-plaza':'dream-avenue';
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 pos=vUv*5.-vec2(1867.7767,1476.6187);
      vec2 orient=vec2(dot(pos,vec2(-.9407,.3391)),dot(pos,vec2(-.3391,-.9407)));
      vec2 cell=orient/vec2(.58,.57);
      vec2 pix=max(fwidth(cell),vec2(.002)),edge=.5-abs(fract(cell)-.5);
      vec2 seam=(1.-smoothstep(vec2(.011),vec2(.011)+pix,edge))*(1.-smoothstep(vec2(.20),vec2(.49),pix));
      float stripe=1.-smoothstep(.79,1.04,abs(mod(orient.x+3.7,8.)-4.));
      float grain=dot(diffuseColor.rgb,vec3(.21,.72,.07));
      vec3 tile=mix(vec3(.60,.484,.321),vec3(.36,.356,.321),stripe);
      ${plaza?`float radius=length(vUv*5.-vec2(1582.5,1646.8));
      float band=1.-smoothstep(.09,.20,abs(mod(radius+2.4,4.8)-2.4));
      tile=mix(vec3(.54,.48,.38),vec3(.41,.40,.36),band*(1.-smoothstep(21.,25.,radius)));`:''}
      // Successive blue-grey arcs on the rounded Chenggong/Shidai corner,
      // visible in the June 2026 north and July 2026 west ground views.
      float arc=length(vUv*5.-vec2(1548.5,1613.0));
      float rim=1.-smoothstep(.045,.13,abs(mod(arc+1.95,3.9)-1.95));
      tile=mix(tile,mix(vec3(.27,.355,.405),vec3(.71,.72,.69),rim),1.-smoothstep(13.4,13.54,arc));
      diffuseColor.rgb=tile*(.85+.32*clamp(grain,0.,1.))*(1.-.24*max(seam.x,seam.y));`);
  };
}

// PHOTO2 shows four interrupted planting beds east of the fan-shaped
// forecourt and three west of it. Their cross passages remain paved.
const nearBeds=[[7,28],[32,59],[64,91],[243,264],[269,293],[298,335]];
const rearBeds=[[6,92],[100,143],[150,180],[188,236],[243,335]];
export function dreamTimesGround(quad,strip){
  const curb=[1551.87,1623.26],tip=[1568.46,1669.57];
  const length=Math.hypot(tip[0]-curb[0],tip[1]-curb[1]),u=(tip[0]-curb[0])/length,v=(tip[1]-curb[1])/length;
  const bay=(south,roadward)=>[curb[0]+u*south-v*roadward,curb[1]+v*south+u*roadward];
  // The stop line belongs to northbound traffic; the narrow longitudinal box
  // opposite the shelter is for buses. Neither marking extends onto the walk.
  strip([bay(4.5,.5),bay(4.5,9.8)],.36,'line',.063);
  strip([bay(9.4,2.6),bay(35.2,2.6)],.11,'line',.063);
  for(const s of [9.4,35.2])strip([bay(s,.35),bay(s,2.65)],.11,'line',.063);
  const rect=(a,b,l,r,h,mat)=>quad(at(a,l),at(a,r),at(b,l),at(b,r),h,mat);
  rect(3,338,5,46,.051,'dreamAvenue');
  for(const [a,b] of nearBeds)rect(a,b,9.1,20.5,.070,'grass');
  for(const [a,b] of rearBeds)rect(a,b,28,38,.070,'grass');
  // The parking is set behind the promenade and its planted verge.
  rect(2,338,46,60,.048,'road');
  for(let s=6;s<335;s+=2.8)strip([at(s,47.1),at(s,52.3)],.12,'line',.059);
  strip([at(6,47.1),at(335,47.1)],.12,'line',.059);
  for(const r of [-16,-6.6])for(let s=6;s<336;s+=9)strip([at(s,r),at(s+3,r)],.12,'line',.062);
  for(const [a,b] of [[4,92],[235,334]])for(const r of [-11.4,-11.65])strip([at(a,r),at(b,r)],.115,'yellow',.063);
  // Recessed taxi / drop-off island in front of the opposite mall, kept
  // separate from the north-side waiting bay. No crossing is implied.
  rect(135,183,-27.4,-25.6,.07,'slabs');
  for(let i=1;i<sections.length;i++){
    const [a,n]=sections[i-1],[b,m]=sections[i];
    if(b-a>.01)strip([at(a,n),at(b,m)],.13,'parkCurbRed',.074);
  }
}

// Palm fronds are attached to their individual trunks in geographically
// bucketed, double-sided meshes. A batch has one material, also in reverse.
export function dreamTimesStructures({nearby,key,group,panel,beam,P,tree}){
  if(![[1850,1480],[1710,1534],[1550,1592]].some(p=>nearby.has(key(...p))))return;
  const crowns=new Map();
  function palm(s,r,height){
    const p=at(s,r);
    if(!nearby.has(key(...p)))return;
    beam(P(p,.08),P(p,.9),.29,0x969284);
    beam(P(p,.89),P(p,height-1.7),.195,0x96968a);
    beam(P(p,height-1.7),P(p,height),.235,0x929a6c);
    const g=group(...p);if(!crowns.has(g))crowns.set(g,[]);
    const vertices=crowns.get(g);
    for(let j=0;j<12;j++){
      const angle=j*Math.PI/6+s*.21,c=Math.cos(angle),d=Math.sin(angle);
      const reach=2.6+.86*Math.sin(j*1.7+s),rise=.92+.45*Math.cos(j*3.1);
      const point=(t,w,y)=>[p[0]+c*reach*t-d*w,height+rise*4*t*(1-t)-t*t*1.14+y,p[1]+d*reach*t+c*w];
      const mid=point(.53,0,.05);
      vertices.push(...point(0,0,0),...point(.39,.20,0),...mid,...mid,...point(.39,-.2,0),...point(0,0,0));
      for(let k=2;k<13;k++){
        const t=k/14,spread=.08+.38*Math.sin(Math.PI*t);
        for(const sign of [-1,1])vertices.push(...point(t-.12,0,.015),...point(t+.09,sign*spread,-.22),...point(t+.02,0,0));
      }
    }
  }
  // Rows along the two forecourts leave the central entrances open.
  for(const s of [11,22,34,46,58,70,82,94,110,123,136,187,200,213,226,243,256,270,284,297,310,323,334]){
    const r=s>99&&s<240?13+7*Math.sin((s-99)/141*Math.PI):s>=243&&s<=323?7.15:4.25;
    palm(s,r,10.9+1.15*Math.sin(s*.17));
  }
  for(const s of [12,27,42,57,72,87,104,119,135,153,170,185,202,219,237,252,268,284,300,317,333])
    palm(s,s>108&&s<216?-41:-29,11+.7*Math.cos(s*.12));
  // Looking toward the mall from the road, April 2024, PttwCNmkonsbpRby-VPktg
  // through iRafC4lufhJpJrIxc5Fjyw. Low interrupted kerb beds, palms set back
  // from the walking strip and branched lamps along the glass-fronted wing.
  for(const [a,b] of [[9,15],[22,31],[42,50],[58,64],[73,81],[88,96],[103,108]]){
    const r=-23.91;
    panel(at(a,r),at(b,r),.182,.16,1.26,0x989587);
    panel(at(a+.12,r),at(b-.12,r),.31,.20,1.09,0x616c37);
    for(let s=a+.35;s<b-.3;s+=.66)
      panel(at(s-.3,r),at(s+.3,r),.46+.05*Math.sin(s),.23,1.05,0x89944d);
  }
  for(const s of [18,53,85,112]){
    const r=-24.1,base=at(s,r);
    beam(P(base,.10),P(base,7.5),.094,0x86887d);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const tip=at(s+1.22*Math.cos(a),r+1.22*Math.sin(a));
      beam(P(base,6.45),P(tip,7.42),.049,0xc9c6ae);
      panel(at(s+.32*Math.cos(a),r+.32*Math.sin(a)),tip,7.39,.1,.31,0xe6dfc8);
    }
  }
  for(const s of [18,39,63,92])tree(...at(s,-33.8),.81,.94);
  for(const [beds,offset] of [[nearBeds,15.6],[rearBeds,33.1]]){
    for(const [a,b] of beds)for(let s=a+4;s<b-2;s+=13)tree(...at(s,offset),.73,.96);
  }
  for(const [g,pos] of crowns){
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:new THREE.Color(0x566f3d).convertSRGBToLinear(),side:THREE.DoubleSide}));
    g.add(mesh);
  }
  // Between the mall entrance and the north lay-by the plaza light has a
  // shallow radial head, visible from both directions along Shidai Boulevard.
  const plazaLight=at(104,10.5);
  if(nearby.has(key(...plazaLight))){
    const point=(r,angle)=>[plazaLight[0]+r*Math.cos(angle),plazaLight[1]+r*Math.sin(angle)];
    beam(P(plazaLight,.08),P(plazaLight,7.15),.105,0x92988e);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,b=(i+1)*Math.PI/5;
      beam(P(plazaLight,6.56),P(point(1.40,a),7.20),.041,0x859086);
      beam(P(point(1.4,a),7.20),P(point(1.4,b),7.20),.052,0xb8b7a7);
      panel(point(1.16,a),point(1.34,a),7.15,.1,.18,0xdfdabd);
    }
  }
  for(const s of [12,238,329]){
    const p=at(s,6.45),q=at(s,-.8);
    beam(P(p,.08),P(p,9.4),.1,0x778477);
    beam(P(p,9.35),P(q,9.1),.055,0x778477);
    panel(q,at(s,-1.7),9.04,.12,.26,0xb6b8ac);
  }
}
