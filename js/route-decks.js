import {dolphinPlazaY,westRampGrilles} from './dolphin-landing.js';
import {bridgeLevel} from './chenggong-path.js';
import {cheekPairs} from './lake-parapets.js';
import {deckWays} from '../data/route-decks.js';
import {c6WestPath} from '../data/chenggong-c6-access.js';
import {kaohsiungSideDeck} from './kaohsiung-bridge-deck.js';
import {visionDeckEdge} from './vision-bridge.js';
import {terraceHeight} from './west-lake-terrace.js';
import {hasLowerGallery,westLakeGallery,woodRailEnd} from './west-lake-long-bridge.js';

// Visual heights above the local scene datum. These are not measurements or
// access grades. The two junctions of the Dolphin Walk share deck levels.
const platform=4.4,westJunction=3.35;
function level(way,d,length){
  switch(way){
    // The C6 water crossing meets the greenway surface at both ends.
    // No measured longitudinal grade is available.
    case '472258210': return bridgeLevel-.14;
    case '71001367': return terraceHeight*(1-d/length)+1.05*Math.sin(Math.PI*d/length);
    case '1019915767': return platform*(1-d/length);
    case '1019915766': return westJunction;
    case '1253266020': return westJunction*(1-d/length);
    case '1019915763': {
      const shore=spans.get(way).chain,first=shore[28],second=shore[29];
      if(d<first)return Math.min(platform,platform*d/75);
      if(d<second)return platform+(westJunction-platform)*(d-first)/(second-first);
      // The mesh and actor both add .14 to the deck profile. Finish on
      // the plaza surface, not .14 above the datum at the last post.
      return westJunction+(dolphinPlazaY-.14-westJunction)*(d-second)/(length-second);
    }
  }
}
const spans=new Map(),edges=[];
const c6Bridge=c6WestPath.slice(1,3).map(([lat,lon])=>[(lon-120.29)*102820,(22.61-lat)*110750]);
// The mapped south branch stops before the end of the rails. The
// 2025-11 walk exits onto the hexagonal plaza between panoramas
// EthlGzWGnoHRhyr1oiUm1A and Aw1APnvQWBDMmKm-v2CluQ. The 2026-02
// reverse view and P3022–3029 locate this turn beside the white forks.
// Extend only the scene deck. Do not change the mapped source way.
for(const [id,mapped] of [...Object.entries(deckWays),['472258210',c6Bridge]]){
  const line=id==='1019915763'?[...mapped,[-65.4,-979.2],[-71.5,-977.9]]:mapped;
  const chain=[0],width=id==='71001367'?3.6:id==='1019915763'?3.4:id==='472258210'?3:2.5;
  const directions=line.slice(1).map((p,i)=>{
    const dx=p[0]-line[i][0],dz=p[1]-line[i][1],len=Math.hypot(dx,dz);
    chain.push(chain.at(-1)+len);return [dx/len,dz/len];
  });
  const normals=line.map((_,i)=>{
    const before=directions[Math.max(0,i-1)],after=directions[Math.min(i,directions.length-1)];
    const divisor=Math.max(.65,1+before[0]*after[0]+before[1]*after[1]);
    return [-(before[1]+after[1])/divisor,(before[0]+after[0])/divisor];
  });
  const span={id,line,chain,width};spans.set(id,span);
  for(let i=0;i<line.length-1;i++){
    const a=line[i],b=line[i+1],len=chain[i+1]-chain[i];
    const point=(t,side=0)=>[0,1].map(k=>a[k]+(b[k]-a[k])*t+(normals[i][k]+(normals[i+1][k]-normals[i][k])*t)*side);
    const height=t=>level(id,chain[i]+t*len,chain.at(-1));
    edges.push({span,a,b,i,len,point,height,dx:directions[i][0],dz:directions[i][1]});
  }
}
// Use these very edges for the mesh, guide, height and lateral limit.
export const dolphinDescent=edges.filter(e=>e.span.id==='1019915763'&&e.i>=29);
function near(p,q){return Math.hypot(p.x-q[0],p.z-q[1])<.20;}
// Elevate an avatar only on an adopted pair of deck vertices. A nearby path
// can pass underneath the same x/z position.
export function bindRouteDecks(raw,project,rawIndices,laneIndices){
  const result=[];let previous=project(raw[0]);
  for(let i=1;i<raw.length;i++){
    const current=project(raw[i]);
    const edge=edges.find(e=>near(previous,e.a)&&near(current,e.b)||near(previous,e.b)&&near(current,e.a))
      ||visionDeckEdge(previous,current)||kaohsiungSideDeck(previous,current);
    if(edge)for(let j=laneIndices[rawIndices[i-1]];j<laneIndices[rawIndices[i]];j++)result[j]=edge;
    previous=current;
  }
  return result;
}
export function deckHeight(edge,x,z){
  if(!edge)return 0;
  const t=((x-edge.a[0])*edge.dx+(z-edge.a[1])*edge.dz)/edge.len;
  return edge.height(Math.max(0,Math.min(1,t)));
}
function jointOpening(edge,p,y){
  if(edge.span.id==='71001367')return false;
  return edges.some(other=>{
    if(other.span===edge.span)return false;
    const t=((p[0]-other.a[0])*other.dx+(p[1]-other.a[1])*other.dz)/other.len;
    if(t<-.1||t>1.1)return false;
    const at=Math.max(0,Math.min(1,t)),q=other.point(at);
    return Math.abs(other.height(at)-y)<.45&&Math.hypot(q[0]-p[0],q[1]-p[1])<other.span.width*.55;
  });
}
export function buildRouteDecks({harbor,nearby,key,group,beam,panel,P}){
  const materials=new Map();
  // The folded end screens belong to the long lake bridge only. Double
  // sided for the low bank view. Fade subpixel perforations in the distance.
  const grilles=westRampGrilles(group);
  const screens=[],screenUV=[];
  function screen(points){
    for(const i of [0,1,2,2,1,3]){
      screens.push(...points[i].toArray());
      screenUV.push(i%2,i<2?0:1);
    }
  }
  if(nearby.has(key(1300,-4689)))westLakeGallery({edges,group,beam,panel,P});
  const surface=(id,wood)=>{
    if(materials.has(id))return materials.get(id);
    const color=wood?new THREE.Color(0x885749).convertSRGBToLinear():id==='canal'?new THREE.Color(0x9a9387).convertSRGBToLinear():0xc7c4b9;
    const mat=new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide});
    mat.customProgramCacheKey=()=> 'deck-surface-'+id;
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec2 deckUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndeckUv=uv;');
      // Fine rectangular metal grate, faded to its average tone beyond
      // pixel resolution. Keep the original ramp datum and all deck UVs.
      if(id==='dolphin'){
        s.fragmentShader='varying vec2 deckUv;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          vec2 grid=deckUv*vec2(17.,9.);
          vec2 filterWidth=fwidth(grid);
          vec2 openCell=smoothstep(vec2(.10),vec2(.18)+filterWidth,abs(fract(grid)-.5));
          float holes=mix(openCell.x*openCell.y,.35,smoothstep(.1,.6,max(filterWidth.x,filterWidth.y)));
          float panelJoint=1.-smoothstep(.006,.011+fwidth(deckUv.y)*.38,abs(fract(deckUv.y/2.+.5)-.5));
          float gutter=smoothstep(1.39,1.41,abs(deckUv.x));
          diffuseColor.rgb=mix(vec3(.62,.65,.65)*(1.-.71*holes),vec3(.265,.30,.303),gutter)
              *(1.-.35*panelJoint*(1.-smoothstep(.18,.5,fwidth(deckUv.y))));`);
        return;
      }
      const period=wood?'.16':id==='canal'?'.29':'2.4';
      s.fragmentShader='varying vec2 deckUv;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float d=deckUv.y/${period};
        float gap=abs(fract(d+.5)-.5);
        float shade=1.-smoothstep(.015,.025+fwidth(d),gap);
        float detail=1.-smoothstep(.15,.7,fwidth(d));
        diffuseColor.rgb*=1.-.25*shade*detail;
        ${wood?'float board=fract(sin(floor(d+.5)*37.27)*1701.6);diffuseColor.rgb*=1.+(board-.5)*.12*detail;':''}`);
    };materials.set(id,mat);return mat;
  };
  for(const e of edges){
    const {span,i,len,point,height}=e,wood=span.id==='71001367',half=span.width/2;
    if(![e.a,e.b,point(.5)].some(p=>nearby.has(key(...p))))continue;
    const n=Math.ceil(len/(wood?1.16:2.3)),verts=[],uv=[];
    const rockEnd=wood&&i===0 ? 3/n : 0;
    if(rockEnd){
      const cheeks=cheekPairs({group,origin:e.a,name:'西湖長橋・平台端石護欄'});
      const at=(t,side,h)=>P(point(t,side),height(t)+.14+h);
      for(const side of [-1,1]){
        const end=rockEnd*.69;
        cheeks.wall(at,side,[
          [0,1.51,.86,.46,-.25,0xb3afa3,0xdddcd1],
          [end/2,1.51,.97,.46,-.25,0xb8b4a7,0xe1dfd1],
          [end,1.51,1.02,.46,-.25,0xb3afa3,0xdddcd1],
          [rockEnd,1.65,1.08,.27,-.20,0x78a5a4,0xaccac4]
        ]);
        beam(at(0,side*1.515,.36),at(end,side*1.515,.36),.013,0x65675e);
        for(const t of [end/2,end])beam(at(t,side*1.51,.01),at(t,side*1.51,.89),.014,0x817e71);
        beam(at(end,side*1.65,1.02),at(rockEnd,side*1.75,1.08),.042,0xd8dad6);
      }
      cheeks.finish();
    }
    for(let j=0;j<n;j++){
      const lo=j/n,hi=(j+1)/n;
      for(const [t,s] of [[lo,-half],[lo,half],[hi,-half],[hi,-half],[lo,half],[hi,half]]){
        const p=point(t,s);verts.push(p[0],.14+height(t),p[1]);uv.push(s,span.chain[i]+t*len);
      }
      for(const sign of [-1,1]){
        const side=sign*(half-.08),mid=(lo+hi)/2;
        const edgeSide=sign*half,depth=wood?.16:.34;
        const p=point(lo,edgeSide),q=point(hi,edgeSide),y=height(lo)+.14,h=height(hi)+.14;
        for(const [v,top] of [[p,y],[q,h],[p,y-depth],[p,y-depth],[q,h],[q,h-depth]]){
          verts.push(v[0],top,v[1]);uv.push(v===p?0:1,top);
        }
        // The local handrails continue along the two sloping approaches.
        if(span.id==='472258210')continue;
        if(jointOpening(e,point(mid,side),height(mid)))continue;
        // The long bridge's southern split opens toward the lower deck.
        if(wood&&sign===-1&&hasLowerGallery(e,point(mid)[0]))continue;
        const end=wood?woodRailEnd(e,side,lo,hi):hi;
        if(end-lo<.001)continue;
        const at=(t,s,h)=>P(point(t,s),height(t)+.14+h);
        const base=at(lo,side,0),top=at(lo,side+sign*(wood?.12:0),1.08);
        if(lo<rockEnd)continue;
        if(wood){
          const elbow=at(lo,side+sign*.20,.75);
          beam(base,elbow,.057,0xe2e3d9);beam(elbow,top,.069,0xe7e8df);
          const rail=(t,h)=>at(t,side+sign*(h<=.75?h*.20/.75:.20-(h-.75)*.08/.33),h);
          const x=point(mid)[0];
          if(x<1249.5||x>1318.9){
            for(const [u,v] of [[.11,.75],[.75,1.03]])screen([rail(lo,u),rail(end,u),rail(lo,v),rail(end,v)]);
            beam(rail(lo,.11),rail(end,.11),.035,0xabb5b7);
          }else{
            for(const h of [.2,.37,.54,.71,.88])beam(rail(lo,h),rail(end,h),.016,0xbec3c2);
          }
          beam(top,rail(end,1.08),.068,0xf1eee3);
          beam(at(lo,side,-.19),at(end,side,-.19),.11,0xacb5b7);
          if(j%2===0)beam(at(lo,side,-.18),at(lo,side-sign*.63,-.48),.064,0xbec5c1);
          beam(at(lo,side-sign*.63,-.48),at(end,side-sign*.63,-.48),.083,0x939d9c);
          continue;
        }else beam(base,top,.045,0x7c8282);
        // Keep the existing side openings clear at the two bridge junctions.
        // The mesh spans are attached to the posts, not the path centre.
        if(harbor&&span.id==='1019915763'){
          beam(at(lo,side,-.14),at(hi,side,-.14),.085,0xabb7b8);
          beam(base,at(lo,side,.16),.083,0x677177);
          if(i<29){
            beam(at(lo,side,.11),at(hi,side,.11),.046,0x7a898a);
            for(const h of [.225,.31,.509,.609,.82,.92])
              beam(at(lo,side,h),at(hi,side,h),.009,0x738385);
            beam(at(mid,side,.11),at(mid,side,1.08),.019,0x97a8a9);
          }
        }
        if(span.id==='1019915763'&&i>=29){
          // Low kick rail and inclined handrail seen from the landing.
          const out=side+sign*.16;
          beam(at(lo,out,1.31),at(hi,out,1.31),.036,0xa0a5a4);
          beam(top,at(lo,out,1.31),.033,0x787d7c);
          beam(at(lo,side,.12),at(hi,side,.12),.06,0x878e8e);
          grilles.span(at,side,lo,hi,(hi-lo)*len);
          beam(at(lo,side,.69),at(hi,side,.69),.042,0x838785);
          for(const h of [.8,.9,1,1.1]){
            const rail=side+(out-side)*(h-.69)/.62;
            beam(at(lo,rail,h),at(hi,rail,h),.012,0x656a6c);
          }
          if(e===dolphinDescent.at(-1)&&j===n-1){
            beam(at(hi,side,0),at(hi,side,1.08),.05,0x7c8282);
            beam(at(hi,side,1.08),at(hi,out,1.31),.04,0x787d7c);
            // Metal nosing follows the last slope segment and ends with it.
            if(sign>0){
              const strip=1-.10/len;
              for(const [t,s] of [[strip,-half],[strip,half],[1,-half],[1,-half],[strip,half],[1,half]]){
                verts.push(...at(t,s,.002).toArray());uv.push(1.59,span.chain[i]+t*len);
              }
            }
          }
          continue;
        }
        for(const h of [.41,.71,1.08]){
          beam(at(lo,side,h),at(end,side,h),h===1.08?.055:.025,0x858b89);
        }
      }
    }
    // Solid structural web behind the outboard tubular edging, visible
    // from the low lakeside walk. Never make the web a second walk surface.
    if(wood){
      const web=[],corner=(t,s,h)=>P(point(t,s),height(t)+h).toArray();
      for(const [[s,h],[u,k]] of [[[-1.25,.04],[-.89,-.68]],[[-.89,-.68],[.89,-.68]],[[.89,-.68],[1.25,.04]]]){
        const a=corner(0,s,h),b=corner(1,s,h),c=corner(1,u,k),d=corner(0,u,k);
        web.push(...a,...b,...c,...a,...c,...d);
      }
      const geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.Float32BufferAttribute(web,3));geom.computeVertexNormals();
      const grey=new THREE.Color(0x939690).convertSRGBToLinear();
      group(...point(.5)).add(new THREE.Mesh(geom,new THREE.MeshLambertMaterial({color:grey,side:THREE.DoubleSide})));
    }
    // Shore-side views below the main deck show forked white columns in the
    // plaza and a broad concrete pier near the water. Spacing is approximate.
    if(span.id==='1019915763'&&[19,21,23,26].includes(i)){
      const p=point(0),fork=P(p,2),deck=height(0)-.18;
      panel(point(0,-.40),point(0,.40),.18,.25,.77,0xb1afa7);
      beam(P(p,.27),fork,.20,0xe3e2d8);
      for(const side of [-1,1])beam(fork,P(point(.05,side*(half-.29)),deck),.145,0xe3e2d8);
    }else if(span.id==='1019915763'&&i===28){
      const h=height(0)-.20;
      panel(point(0,-1.08),point(0,1.08),h/2,h,1.15,0xaaa9a2);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,surface(wood?'wood':span.id==='472258210'?'canal':harbor&&span.id==='1019915763'?'dolphin':'slab',wood));mesh.name='route-deck-'+span.id;mesh.userData.walkingSurface=true;mesh.receiveShadow=true;
    group(...point(.5)).add(mesh);
  }
  grilles.finish(dolphinDescent.at(-1).a);
  if(screens.length){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(screens,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(screenUV,2));geo.computeVertexNormals();
    const material=new THREE.MeshLambertMaterial({color:0xe8ebe4,side:THREE.DoubleSide});
    material.onBeforeCompile=s=>{
      s.vertexShader='varying vec2 holes;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nholes=uv*vec2(17.,10.);');
      s.fragmentShader='varying vec2 holes;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float detail=1.-smoothstep(.15,.55,length(fwidth(holes)));
        if(length(fract(holes)-.5)<.27*detail)discard;
        diffuseColor.rgb*=mix(.79,1.,detail);`);
    };
    const mesh=new THREE.Mesh(geo,material);mesh.name='西湖長橋兩端折板';
    group(1286,-4682).add(mesh);
  }
}
