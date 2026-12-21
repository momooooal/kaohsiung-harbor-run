import survey from '../data/preview-landmarks.js';
import river from '../data/preview-river.js';
import {heartBridgeLevel} from './heart-bridge.js';
import {surfaceTexture} from './daylight.js';
import {westLakeLowerPaving,westLakeLowerRail} from './west-lake-lower-bank.js';

const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
// OSM 753276554 from the stair apron to the west side of Boai Bridge.
// The motor bridge, the elevated curved skywalk and this ground path have
// different owners. S51 and S79 use the same shore in opposite directions.
const bank=[[1317,-4737.2],[1324.5,-4745.8],[1339,-4757.9],[1353.3,-4761.3],[1371.2,-4758.3],[1387.7,-4758.8]];
const lengths=[0];
for(let i=1;i<bank.length;i++)lengths.push(lengths[i-1]+span(bank[i-1],bank[i]));
function at(m,side=0){
  let i=1;while(i<bank.length-1&&lengths[i]<m)i++;
  const a=bank[i-1],b=bank[i],l=lengths[i]-lengths[i-1],p=mix(a,b,(m-lengths[i-1])/l);
  return [p[0]-side*(b[1]-a[1])/l,p[1]+side*(b[0]-a[0])/l];
}
// Five April 2025 cameras on the dark path, then two November 2025
// cameras at the square-paved entrance. Leave the intervening surface
// with its unspecified finish. The contrasting stone edges are flush.
export function westShoreSurface(line,width,finish,strip,quad){
  if(!line.some(p=>p[0]===1317&&p[1]===-4737.2)||line[0][0]!==1450.4)return false;
  const east=line.findIndex(p=>p[0]===1387.7&&p[1]===-4758.8);
  const west=line.findIndex(p=>p[0]===1317&&p[1]===-4737.2);
  if(east<1||west<=east)return false;
  const marks=[0,8,49.8,70.8,...lengths.slice(1)].sort((a,b)=>a-b);
  const shore=marks.map(m=>at(m)),start=east,end=start+marks.length-1;
  const path=[...line.slice(0,east),...shore.reverse(),...line.slice(west+1)];
  const traced=westLakeLowerPaving(line,west,width,finish,quad,strip);
  strip(traced?path.slice(0,end+1):path,width,i=>{
    if(i<start||i>=end)return finish;
    const m=(marks[end-i]+marks[end-i-1])*.5;
    return m>=70.8?'westShoreTiles':m>8&&m<49.8?'road':finish;
  },.069);
  // Miter each edging on the same alignment as the asphalt, including
  // the two sharpest corners. Do not overlay a second full-width strip.
  function edge(index,offset){
    const p=path[index],a=path[index-1],b=path[index+1],al=span(a,p),bl=span(p,b);
    const n=[-(p[1]-a[1])/al,(p[0]-a[0])/al],v=[-(b[1]-p[1])/bl,(b[0]-p[0])/bl];
    const nx=n[0]+v[0],nz=n[1]+v[1],k=offset/Math.max(.75,nx*v[0]+nz*v[1]);
    return [p[0]+nx*k,p[1]+nz*k];
  }
  for(let i=start;i<end;i++){
    if(marks[end-i]>49.81||marks[end-i-1]<7.99)continue;
    for(const side of [-1,1]){
      const inner=side*width/2,outer=inner+side*.23;
      quad(edge(i,inner),edge(i,outer),edge(i+1,inner),edge(i+1,outer),.069,'slabs');
    }
  }
  return true;
}

export function westLakeShore({nearby,key,group,beam,panel,P,tree}){
  westLakeLowerRail({nearby,key,beam,panel,P});
  if(!nearby.has(key(...bank[2])))return;
  // Shallow convex lawn between the lower path and upper bridge. Keep the
  // bypass around the terrace and the crossing at the road free of fill.
  const greens=[],uv=[];
  let previous;
  for(const [m,width,rise] of [[8,2.7,.10],[17,5.6,.37],[28,10.5,.73],[40,13.4,.92],[50,11.5,.74],[61,7.1,.47],[70,4.6,.22],[76,2.9,.09]]){
    const row=[0,.33,.7,1].map(f=>{
      const p=at(m,1.72+width*f);return [p[0],.059+rise*Math.sin(Math.PI*f),p[1]];
    });
    if(previous)for(let i=0;i<3;i++)for(const p of [previous[i],row[i],previous[i+1],previous[i+1],row[i],row[i+1]]){
      greens.push(...p);uv.push(p[0]*.17,p[2]*.17);
    }
    previous=row;
  }
  const turf=new THREE.BufferGeometry();turf.setAttribute('position',new THREE.Float32BufferAttribute(greens,3));
  turf.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));turf.computeVertexNormals();
  const grass=surfaceTexture('aerial_grass_rock.jpg');grass.wrapS=grass.wrapT=THREE.RepeatWrapping;
  const grassMat=new THREE.MeshLambertMaterial({map:grass,color:new THREE.Color(0xbac595).convertSRGBToLinear(),side:THREE.DoubleSide});
  grassMat.addEventListener('dispose',()=>grass.dispose());
  group(...bank[2]).add(new THREE.Mesh(turf,grassMat));
  // White capped lights stand in the lawn, not in the walkable strip.
  for(const [m,side] of [[13,2.15],[28,2.45],[42,2.1]]){
    const p=at(m,side);
    beam(P(p,.05),P(p,.62),.103,0xcccabc);
    beam(P(p,.49),P(p,.56),.109,0xa4a99d);
    beam(P(p,.57),P(p,.64),.113,0xe6e6d8);
  }
  const rocks=new THREE.DodecahedronGeometry(1,0),rockMaterial=new THREE.MeshLambertMaterial({color:new THREE.Color(0x666251).convertSRGBToLinear(),flatShading:true});
  for(const [m,side,w,h,l,angle] of [[21,-2.95,.92,.35,.61,.48],[27,-3.3,1.24,.53,.78,-.37],[34,-3.16,.82,.30,.66,.18]]){
    const p=at(m,side),o=new THREE.Mesh(rocks,rockMaterial);
    o.position.set(p[0],h*.42,p[1]);o.scale.set(w,h,l);o.rotation.set(.12,angle,.20);group(...p).add(o);
  }
  // A short overlook guard set back from the path at the mapped water
  // boundary. The November end of the path is open to the bridge landing.
  const shore=river.outer.find(r=>r.some(p=>p[0]===1331&&p[1]===-4760));
  if(shore){
    const n=shore.findIndex(p=>p[0]===1331&&p[1]===-4760);
    const north=shore[n+1],a=shore[n],b=mix(a,north,.65);
    for(let i=0;i<=6;i++){
      const p=mix(a,b,i/6);beam(P(p,.015),P(p,1.04),.053,0xd4d5ca);
    }
    for(const h of [.22,.42,.62,.82,1.02])beam(P(a,h),P(b,h),h>1?.043:.026,0xd0d4c9);
  }
  // The standalone sign, mature tree and bushes at the western foot of
  // the road crossing are visible in November 2025. Sign text is illegible.
  const sign=at(73,-2.0);
  panel(sign,[sign[0]+.1,sign[1]],.48,.85,.12,0x737c75);
  panel([sign[0]-.04,sign[1]-.35],[sign[0]+.05,sign[1]+.35],1.50,1.30,.11,0xb6b9ad);
  for(const [m,side,scale] of [[46,4.1,.84],[73,-3.20,.55]])tree(...at(m,side),scale);
  // South-facing view from the low path, Nov 2025. The mature tree
  // rises between the path and fascia, with its branches above the deck.
  const foot=at(65.4,2.02),fork=at(65.3,1.97);
  beam(P(foot,0),P(fork,7.78),.29,0x877f72);
  for(const d of [-1,1]){
    beam(P(fork,6.89),P(at(65.3+d*1.26,1.35),8.58),.14,0x766c5d);
    beam(P(foot,.58),P(at(65.4+d*.54,2.16),.09),.154,0x796b5a);
  }
  tree(...at(65.3,1.2),1.21,1.14,7.83,.5,true);

  // Rectangular concrete girders directly under the *existing* curved
  // skywalk (OSM 71001369), with bearings and piers on its grassy west
  // side. These are visual proportions, not a clearance measurement.
  const line=survey.features.heartWalk.line,positions=[];
  function vertex(i,side,bottom){
    const p=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=span(a,b);
    const top=.12+(i?heartBridgeLevel(i,1):heartBridgeLevel(1,0));
    return [p[0]+side*(b[1]-a[1])/l,Math.max(.075,top-(bottom ? .61 : .012)),p[1]-side*(b[0]-a[0])/l];
  }
  const face=(a,b,c,d)=>positions.push(...a,...b,...c,...a,...c,...d);
  for(let i=1;i<line.length;i++){
    for(const side of [-2.25,2.25])face(vertex(i-1,side,false),vertex(i,side,false),vertex(i,side,true),vertex(i-1,side,true));
    face(vertex(i-1,-2.25,true),vertex(i,-2.25,true),vertex(i,2.25,true),vertex(i-1,2.25,true));
  }
  // The low bank sees an abutment at the landing, not daylight all
  // the way through. Retain the open bays further east.
  for(let i=line.length-2;i<line.length;i++){
    const l=vertex(i-1,-1.92,true),r=vertex(i-1,1.92,true);
    const m=vertex(i,-1.92,true),s=vertex(i,1.92,true);
    const foot=p=>[p[0],.036,p[2]];
    for(const [a,b] of [[l,m],[s,r],...(i===line.length-2?[[r,l]]:[])])face(a,b,foot(b),foot(a));
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.computeVertexNormals();geo.computeBoundingBox();
  const girder=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:new THREE.Color(0xc7c6b8).convertSRGBToLinear(),side:THREE.DoubleSide}));
  girder.name='愛河之心景觀橋實腹橋梁';group(...line[Math.floor(line.length/2)]).add(girder);
  for(const i of [14,16]){
    const l=vertex(i,-1.8,true),r=vertex(i,1.8,true),y=l[1];
    const across=t=>mix([l[0],l[2]],[r[0],r[2]],t);
    panel(across(0),across(1),y-.22,.44,.94,0xb8b9ac);
    panel(across(.27),across(.73),(y-.43)/2,y-.43,1.03,0xbabbb0);
  }
}
