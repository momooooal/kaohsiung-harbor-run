import survey from '../data/preview-landmarks.js';
import {southBridgeEntry,southBridgeTurn} from '../data/ground-passages.js';
import {surfaceTexture} from './daylight.js';

// Deck boundary: OSM 1016085105. Both one-way roads and the two foot/cycle
// ways are on layer 1. Coordinates below stay in the route's east/south grid.
const [nw,ne,se,sw]=survey.features.cityBridge.line;
const west=(nw[0]+sw[0])/2,east=(ne[0]+se[0])/2,length=east-west;
const southeast=[southBridgeEntry,southBridgeTurn].map(([lat,lon])=>[(lon-120.29)*102820,(22.61-lat)*110750]);
const mix=(a,b,t)=>a+(b-a)*t;
function section(d,side){
  const t=d/length,n=nw.map((v,i)=>mix(v,ne[i],t)),s=sw.map((v,i)=>mix(v,se[i],t));
  const f=.5+side/Math.hypot(s[0]-n[0],s[1]-n[1]);
  return n.map((v,i)=>mix(v,s[i],f));
}
function height(x){
  const t=Math.max(0,Math.min(1,(x-west)/length));
  // Low visual crown above the river datum. Not a surveyed grade or clearance.
  return 1.85*4*t*(1-t);
}
function sidewalkHeight(x){
  return height(x)+.11*Math.max(0,Math.min(1,(east-x)/4,(x-west)/4));
}
function innerLimit(sign,d){
  if(sign<0)return -12.8;
  const centre=section(d,0),normal=section(d,1),[a,b]=southeast;
  const z=a[1]+(centre[0]-a[0])*(b[1]-a[1])/(b[0]-a[0]);
  return (z-centre[1])/(normal[1]-centre[1])-1.65;
}
export function kaohsiungSideDeck(a,b){
  // The central loop turns farther along the same south-side pedestrian deck.
  const [entry,turn]=southeast;
  // The revised itinerary starts the ascending edge at the landing kerb,
  // 1.18 m east of the deck outline. Include that ground end of the edge or
  // the avatar remains at ground level for the first 34 m in both directions.
  const onWalk=v=>v.x>=west&&v.x<=Math.max(east,entry[0])&&Math.abs(v.z-entry[1]-(v.x-entry[0])*(turn[1]-entry[1])/(turn[0]-entry[0]))<.21;
  if(!onWalk(a)||!onWalk(b))return null;
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.05)return null;
  return {span:{id:'683896241',width:3.3},a:[a.x,a.z],dx:dx/len,dz:dz/len,len,height:t=>sidewalkHeight(mix(a.x,b.x,t))};
}

export function drawKaohsiungTrafficDeck({nearby,key,group,beam,panel,P}){
  if(!nearby.has(key(20,-1181)))return;
  const chunks=44,tops=new Map();
  const add=(name,l,r,from,to,offset=0)=>{
    if(!tops.has(name))tops.set(name,{v:[],uv:[]});
    const {v,uv}=tops.get(name),n=Math.max(1,Math.ceil((to-from)/3));
    for(let k=0;k<n;k++){
      const u=mix(from,to,k/n),w=mix(from,to,(k+1)/n);
      for(const [d,s] of [[u,l],[u,r],[w,l],[w,l],[u,r],[w,r]]){
        const side=typeof s==='function'?s(d):s;
        const p=section(d,side);v.push(p[0],height(p[0])+.14+offset,p[1]);uv.push(d/4.5,side/4.5);
      }
    }
  };
  add('road',-12.8,d=>innerLimit(1,d),0,length);
  // The striped taper belongs to the vehicle surface, inside the red kerb.
  // East-head views: S7TU3asFD95Uh0q3h8ZYKQ (Nov 2025), Haibian/Wufu
  // crossing (Jun 2026). The short walking return stays on the south deck.
  const throat=d=>innerLimit(1,d)-.14;
  add('white',d=>throat(d)-1.43,d=>throat(d)-1.31,length-17,length,.016);
  for(let end=length-.24;end>length-16;end-=1.38){
    const s=end-.92;
    add('white',d=>throat(d)-.11-1.10*(d-s)/.92-.12,
      d=>throat(d)-.11-1.10*(d-s)/.92+.10,s,end,.017);
  }
  // The low dark granite name stone terminates the river-facing parapet.
  // Place the mass on its surveyed outside edge, clear of the turn and kerb.
  const corner=se,mark=(x,z)=>[corner[0]+x,corner[1]+z];
  panel(mark(-2.65,-.14),mark(.45,-.14),.30,.37,.94,0x45484b);
  panel(mark(-2.51,-.14),mark(-.27,-.14),1.06,1.25,.76,0x515559);
  panel(mark(-.27,-.14),mark(.35,-.14),.94,1.02,.70,0x626565);
  panel(mark(-2.58,-.14),mark(-.24,-.14),1.73,.12,.82,0x464a4b);
  for(let k=0;k<12;k++){
    const x=-2.49+k*.182;
    panel(mark(x,-.534),mark(x+.182,-.534),1.04+.14*Math.sin(k*.43),.23,.021,0x989c9a);
  }
  const plaque=document.createElement('canvas');plaque.width=72;plaque.height=192;
  const ink=plaque.getContext('2d');ink.fillStyle='#cbc9bc';ink.fillRect(0,0,72,192);
  ink.textAlign='center';ink.textBaseline='middle';ink.fillStyle='#927039';ink.font='bold 42px serif';
  [...'高雄橋'].forEach((c,i)=>ink.fillText(c,36,40+i*54));
  const texture=new THREE.CanvasTexture(plaque);texture.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshLambertMaterial({map:texture});material.addEventListener('dispose',()=>texture.dispose());
  const inscription=new THREE.Mesh(new THREE.PlaneGeometry(.32,.89),material);
  const plaqueFace=mark(.38,-.14);
  inscription.position.set(plaqueFace[0],.95,plaqueFace[1]);inscription.rotation.y=Math.PI/2;
  inscription.name='高雄橋東南橋頭名牌';
  group(...corner).add(inscription);
  for(const sign of [-1,1]){
    const edge=d=>{
      const t=d/length,b=nw.map((v,i)=>mix(v,ne[i],t)),a=sw.map((v,i)=>mix(v,se[i],t));
      return sign*Math.hypot(a[0]-b[0],a[1]-b[1])/2;
    };
    const at=(d,s,h)=>{const p=section(d,s);return P(p,height(p[0])+.14+h);};
    // The June 2026 cross-views UcYtuBDL7BLg3S8Tc8NoCg through
    // a3-Hnnd5uEj8kfy-h2O2qQ show the paired white lamps on the fascia.
    // Use the same crown as the rail. Keep the walking band unobstructed.
    for(const setback of [12,43,74]){
      const d=length-setback,s=edge(d)-sign*.27;
      const base=(side,y)=>at(d,s-sign*side,y+.11);
      beam(base(0,0),base(0,.5),.16,0xcfcfc5);
      beam(base(0,.5),base(0,5.48),.072,0xe7e6dc);
      beam(base(0,4.65),base(.75,5.16),.042,0xdddcd2);
      beam(base(.75,5.16),base(1.61,5.32),.046,0xe4e2d8);
      beam(base(1.47,5.3),base(1.98,5.36),.106,0x48535a);
    }
    for(let j=0;j<chunks;j++){
      const u=length*j/chunks,v=length*(j+1)/chunks,e0=edge(u),e1=edge(v);
      // Sidewalk width changes with the mapped bridge footprint.
      const finish='stone';if(!tops.has(finish))tops.set(finish,{v:[],uv:[]});
      const batch=tops.get(finish),c0=innerLimit(sign,u),c1=innerLimit(sign,v);
      for(const [d,s] of [[u,c0],[u,e0],[v,c1],[v,c1],[u,e0],[v,e1]]){
        const p=section(d,s);batch.v.push(p[0],sidewalkHeight(p[0])+.14,p[1]);batch.uv.push(d/4.5,s/4.5);
      }
      const edgeAt=(d,inset)=>section(d,edge(d)-sign*inset);
      const outside=[edgeAt(u,.14),edgeAt(v,.14)],midY=height((outside[0][0]+outside[1][0])/2)+.14;
      // From the river, the side girder is dark below a continuous pale fascia.
      panel(...outside,midY-.19,.40,.42,0xb6b5a9);
      panel(...outside,midY-.62,.47,.35,0x536463);
      // Street View shows rectangular piers, a solid coping and a field
      // of pale narrow uprights; the old two metal tubes have been removed.
      const q=edgeAt(u,.19),q1=edgeAt(v,.19);
      beam(at(u,e0-sign*.19,.11),at(u,e0-sign*.19,1.11),.16,0xa29e91,.18);
      panel(q,q1,midY+1.10,.15,.31,0x817b70);
      panel(q,q1,midY+.27,.14,.21,0xcecec2);
      for(let k=1;k<=7;k++){
        const d=mix(u,v,k/8),s=edge(d)-sign*.19;
        beam(at(d,s,.30),at(d,s,1.03),.041,0xd5d5c8);
      }
      const ps=section(u,c0),pe=section(v,c1);
      const kerb=sidewalkHeight((ps[0]+pe[0])/2)-height((ps[0]+pe[0])/2);
      if(kerb>.008)panel(ps,pe,height((ps[0]+pe[0])/2)+.14+kerb/2,kerb,.11,0xa34d47);
    }
    add('yellow',sign*.14-.07,sign*.14+.07,0,length,.012);
    add('white',sign*8.05-.07,sign*8.05+.07,0,length,.012);
    for(let d=3;d<length;d+=9)add('white',sign*3.65-.065,sign*3.65+.065,d,Math.min(length,d+3.4),.012);
  }
  const finishes={road:[0xa09c95,'asphalt_02.jpg'],stone:[0xd0c8b5,'concrete_pavement_02.jpg'],white:[0xeee8d8],yellow:[0xe2b552]};
  for(const [name,{v,uv}] of tops){
    const [c,file]=finishes[name],map=file?surfaceTexture(file):null;
    if(map)map.wrapS=map.wrapT=THREE.RepeatWrapping;
    const mat=new THREE.MeshLambertMaterial({map,color:new THREE.Color(c).convertSRGBToLinear(),side:THREE.DoubleSide});
    // Dedicated deck materials, never part of a station apron.
    mat.userData.awayFromStation=true;
    if(map)mat.addEventListener('dispose',()=>map.dispose());
    if(name==='stone')mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec2 tile=vUv*vec2(9.,14.);tile.x+=.5*mod(floor(tile.y),2.);
        float seam=max(abs(fract(tile.x)-.5),abs(fract(tile.y)-.5));
        diffuseColor.rgb*=1.-.26*smoothstep(.425,.49,seam)*(1.-smoothstep(.14,.5,max(fwidth(tile.x),fwidth(tile.y))));`);
    };
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,mat);mesh.name='kaohsiung-bridge-'+name;mesh.userData.walkingSurface=true;
    group(20,-1181).add(mesh);
  }
}
