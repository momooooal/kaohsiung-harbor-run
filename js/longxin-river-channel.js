import river from '../data/preview-river.js';
import {bankBreaks,benchLevel,appendBankSection,cutBankMaterial,offUpperWalk} from './panhua-south-bank.js?v=bankwalk16';

// The two monotone shores between Longgu and Longxin are part of the same
// OSM river polygon. Use its vertices for both the terrain cut and bank mesh.
// Jan 2026 side views show an exposed retaining face below the park. The
// modelled water level is illustrative and changes with neither mode nor tide.
function bankStations(){
  const ring=river.outer[0];
  const section=(a,b)=>{
    const i=ring.findIndex(p=>p[0]===a[0]&&p[1]===a[1]);
    const j=ring.findIndex(p=>p[0]===b[0]&&p[1]===b[1]);
    return ring.slice(i,j+1).sort((p,q)=>p[0]-q[0]);
  };
  const north=section([1176,-4734],[229,-4401]);
  const south=section([266,-4376],[1164,-4689]);
  const ordinate=(line,x)=>{
    const i=line.findIndex(p=>p[0]>=x),a=line[Math.max(0,i-1)],b=line[i];
    return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]||1);
  };
  const xs=[...new Set([270,302,724,735,748,756,1028,1042,1053,1060,1130,1151,1164,...bankBreaks,...north.concat(south).map(p=>p[0])])];
  return xs.filter(x=>x>=270&&x<=1164).sort((a,b)=>a-b).map(x=>[x,ordinate(north,x),ordinate(south,x)]);
}

const stations=bankStations();
const literal=n=>n.toFixed(4);
const clipCode=stations.slice(1).map(([x,n,s],i)=>{
  const [px,pn,ps]=stations[i];
  return 'if(p.x<'+literal(x)+'){vec2 banks=mix(vec2('+literal(pn)+','+literal(ps)+'),vec2('+literal(n)+','+literal(s)+'),(p.x-'+literal(px)+')/'+literal(x-px)+');return p.y>banks.x&&p.y<banks.y;}';
}).join('\n');

function cutChannel(material){
  const existing=material.onBeforeCompile.bind(material);
  const baseKey=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    existing(shader,renderer);
    shader.vertexShader='varying vec2 shorePosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nshorePosition=(modelMatrix*vec4(transformed,1.)).xz;');
    shader.fragmentShader='varying vec2 shorePosition;\nbool inChannel(vec2 p){if(p.x<270.||p.x>=1164.||p.y< -4735.||p.y> -4350.)return false;\n'+clipCode+'\nreturn false;}\n'+
      shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(inChannel(shorePosition))discard;');
  };
  material.customProgramCacheKey=()=>baseKey+'/longxin-river';
}

function mesh(scene,positions,material,name){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.computeVertexNormals();
  if(material.map){
    const uv=[];for(let i=0;i<positions.length;i+=3)uv.push(positions[i],positions[i+2]);
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  }
  const part=new THREE.Mesh(geo,material);part.name=name;scene.add(part);return part;
}

export function longxinRiverChannel(scene,points,water,park){
  if(!points.some(p=>p.x>270&&p.x<1164&&p.z> -4735&&p.z< -4350))return null;
  const surface=water.clone();surface.onBeforeCompile=water.onBeforeCompile;
  const concrete=new THREE.MeshLambertMaterial({color:0x89877c,side:THREE.DoubleSide});
  const waterFaces=[],bankFaces=[],upperBank={ledge:[],slope:[],steps:[],risers:[]};
  const quad=(array,a,b,c,d)=>array.push(...a,...b,...c,...a,...c,...d);
  function crossSection([x,n,s]){
    const factor=Math.min(1,(x-270)/32,(1164-x)/23);
    const y=.024-factor*1.25,offset=factor*.64;
    return [[x,.024,n],[x,y,n+offset],[x,y,s-offset],[x,benchLevel(x),s]];
  }
  let prev=crossSection(stations[0]);
  for(const [i,st] of stations.slice(1).entries()){
    const next=crossSection(st);
    quad(waterFaces,prev[1],prev[2],next[2],next[1]);
    quad(bankFaces,prev[0],prev[1],next[1],next[0]);
    quad(bankFaces,prev[2],prev[3],next[3],next[2]);
    appendBankSection(stations[i],st,upperBank);
    prev=next;
  }
  const parts=[mesh(scene,waterFaces,surface,'龍心橋南岸河灣水面'),mesh(scene,bankFaces,concrete,'河灣兩岸擋土面')];
  for(const [name,polys,ink] of [['臨水下層平台',upperBank.ledge,0xa7a397],['園路與低岸之間的草坡',upperBank.slope,0x8d956b],
    ['臨河側階踏面',upperBank.steps,0xbdb6a8],['臨河側階立面',upperBank.risers,0x837c75]]){
    const finish=polys===upperBank.slope?park.clone():
      new THREE.MeshLambertMaterial({color:new THREE.Color(ink).convertSRGBToLinear(),side:THREE.DoubleSide});
    if(polys===upperBank.slope){
      // A cloned grass map was multiplied by a second dark tint. Keep its
      // detail but match the sunlit grass at the upper edge of the bank.
      finish.color.setHex(0xffffff);
      finish.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
          float grain=dot(diffuseColor.rgb,vec3(.24,.65,.11));
          diffuseColor.rgb=vec3(.173,.213,.095)*(.69+1.16*min(grain,.52));`);
      };
      finish.customProgramCacheKey=()=>'panhua-sunlit-bank';
    }
    parts.push(mesh(scene,polys,finish,name));
  }
  cutChannel(water);cutChannel(park);
  cutBankMaterial(park);
  return {cutTerrain(material){cutChannel(material);cutBankMaterial(material);},offUpperWalk,dispose(){
    for(const part of parts){scene.remove(part);part.geometry.dispose();part.material.dispose();}
  }};
}
