import river from '../data/preview-river.js';

// Both shores belong to the same OSM water polygon as the rest of Love
// River. In the June 2026 views the river lies below the deck and the
// bank tops. Depth is illustrative; it is not a tide or clearance reading.
const ring=river.outer[0];
function shore(from,to){
  const first=ring.findIndex(p=>p[0]===from[0]&&p[1]===from[1]);
  const last=ring.findIndex(p=>p[0]===to[0]&&p[1]===to[1]);
  return ring.slice(first,last+1).sort((a,b)=>a[0]-b[0]);
}
const north=shore([303,-4423],[-390,-4440]),south=shore([-330,-4419],[271,-4377]);
function ordinate(line,x){
  const i=line.findIndex(p=>p[0]>=x),b=line[i],a=line[Math.max(0,i-1)];
  return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]||1);
}
const start=-316,end=270; // meet the Longxin channel at its exact end section
const positions=[...new Set([start,end,-285,-268,-70,-40,...north.concat(south).map(p=>p[0])])]
  .filter(x=>x>=start&&x<=end).sort((a,b)=>a-b);
const banks=positions.map(x=>[x,ordinate(north,x),ordinate(south,x)]);
const n=value=>value.toFixed(3);
const branches=banks.slice(1).map(([x,b,c],i)=>{
  const [u,d,e]=banks[i];
  return 'if(p.x<'+n(x)+'){vec2 banks=mix(vec2('+n(d)+','+n(e)+'),vec2('+n(b)+','+n(c)+'),(p.x-('+n(u)+'))/'+n(x-u)+');return p.y>banks.x&&p.y<banks.y;}';
}).join('\n');

function cut(material){
  const before=material.onBeforeCompile.bind(material),cache=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    before(shader,renderer);
    shader.vertexShader='varying vec2 visionRiverXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvisionRiverXZ=(modelMatrix*vec4(transformed,1.)).xz;');
    shader.fragmentShader='varying vec2 visionRiverXZ;\nbool insideVisionReach(vec2 p){if(p.x< -316.||p.x>=270.||p.y< -4510.||p.y> -4350.)return false;\n'+branches+'\nreturn false;}\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(insideVisionReach(visionRiverXZ))discard;');
  };
  material.customProgramCacheKey=()=>cache+'/vision-river';
}

export function visionRiverChannel(scene,points,water,park){
  if(!points.some(p=>p.x> -285&&p.x< -140&&p.z> -4550&&p.z< -4400))return;
  const wet=water.clone(),wetKey=water.customProgramCacheKey();
  wet.onBeforeCompile=water.onBeforeCompile;wet.customProgramCacheKey=()=>wetKey+'/vision-water-surface';
  const faces=[],walls=[];
  const quad=(v,a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);
  const section=([x,n,s])=>{
    const v=Math.max(0,Math.min(1,(x-start)/48,(end-x)/82)),depth=2.35*v*v*(3-2*v);
    return [[x,.024,n],[x,.024-depth,n],[x,.024-depth,s],[x,.024,s]];
  };
  let last=section(banks[0]);
  for(const b of banks.slice(1)){
    const row=section(b);
    quad(faces,last[1],last[2],row[2],row[1]);
    quad(walls,last[0],last[1],row[1],row[0]);
    quad(walls,last[2],last[3],row[3],row[2]);
    last=row;
  }
  const retaining=new THREE.MeshLambertMaterial({color:new THREE.Color(0x85867b).convertSRGBToLinear(),side:THREE.DoubleSide});
  const parts=[[faces,wet,'願景橋下水面'],[walls,retaining,'願景橋兩側河岸']].map(([vertices,material,name])=>{
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,material);mesh.name=name;scene.add(mesh);return mesh;
  });
  cut(water);cut(park);
  return {cutTerrain:cut,dispose(){for(const mesh of parts){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();}}};
}
