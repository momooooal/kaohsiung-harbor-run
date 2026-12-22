import {mallStreetCorner,mallStreetFacade,mallStreetGarden,mallNorthName} from './dream-mall-west.js';

// OSM way 205030322 (outline) and node 6141419166 (wheel). The north wing,
// light court and roof axis also follow the NLSC orthophoto. Northeast and
// east facades: July / June 2026, panos wSEXX5ZqJ99Tyg9mAYtQjg and
// yl_S9pMPiF_JTq5rrW2Clg. KHH Travel attraction 192 gives the 50 m wheel
// diameter and 102.5 m top elevation. Other building heights are approximate.
const northGlass=[[1651.5,1625.1],[1651.5,1601.9],[1676.7,1597.7],[1694.3,1594.7],
  [1715.7,1581.8],[1738.2,1569.2],[1761.5,1562.8],[1781,1559.3],[1793.3,1578.7],
  [1776.8,1590.5],[1770.7,1594.3],[1753,1604],[1733,1612],[1717,1616],
  [1701,1620],[1681,1625.6],[1673.7,1624.3]];
const southStone=[[1653.4,1645.2],[1674.4,1648.6],[1702,1639],[1730,1631],
  [1766,1617],[1782.6,1609.9],[1794,1614.1],[1797.8,1597.3],[1820,1589],
  [1820.4,1579.1],[1872.4,1575.3],[1889.9,1635],[1871.7,1641.2],[1882.6,1669.7],
  [1708.7,1732.4],[1683.1,1741.6],[1673.9,1716.8],mallStreetCorner.south,mallStreetCorner.north,[1651,1658.1]];
const hub=[1745.12,77.5,1666.93];
const nearBounds=[1572,1559,1890,1751];

export function isDreamMallFootprint(ring){
  return ring?.length>=24&&ring.some(([x,z])=>Math.abs(x-1651.49)<1&&Math.abs(z-1625.07)<1);
}

function distanceToMall(p){
  return Math.hypot(Math.max(nearBounds[0]-p.x,0,p.x-nearBounds[2]),Math.max(nearBounds[1]-p.z,0,p.z-nearBounds[3]));
}

// Near facades retain their contrast, the skyline takes on the colour of the
// sky gradually. The short fog range used by street furniture would obscure
// the actual roof attraction from across the boulevard.
function mallMaterial(){
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false});
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying float mallDistance;')
      .replace('#include <project_vertex>','#include <project_vertex>\nmallDistance=length(mvPosition.xyz);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float mallDistance;')
      .replace('#include <fog_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.76,.82,.84),.59*smoothstep(95.,1470.,mallDistance));');
  };
  return material;
}

function buildMall(){
  const positions=[],colours=[],paint=new THREE.Color(),up=new THREE.Vector3(0,1,0);
  const at=(p,y)=>[p[0],y,p[1]];
  function triangle(a,b,c,colour){
    positions.push(...a,...b,...c);paint.setHex(colour).convertSRGBToLinear();
    for(let i=0;i<3;i++)colours.push(paint.r,paint.g,paint.b);
  }
  function quad(a,b,c,d,colour){triangle(a,b,c,colour);triangle(a,c,d,colour);}
  function roof(ring,y,colour){
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[])){
      triangle(at(ring[a],y),at(ring[c],y),at(ring[b],y),colour);
    }
  }
  function plainWalls(ring,bottom,top,wall,cap){
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      if(ring===northGlass&&i===5){
        // Gate 1 only. The recessed frame and interior are in harbor-doorways.
        const length=Math.hypot(b[0]-a[0],b[1]-a[1]),centre=(1752-a[0])/(b[0]-a[0]);
        wallPanel(a,b,0,centre-1.52/length,bottom,top,wall);
        wallPanel(a,b,centre+1.52/length,1,bottom,top,wall);
        wallPanel(a,b,centre-1.52/length,centre+1.52/length,3.04,top,wall);
      }else quad(at(a,bottom),at(a,top),at(b,top),at(b,bottom),wall);
    }
    roof(ring,top,cap);
  }
  // Points follow the exterior clockwise in map view. Panels occupy their
  // own areas of each wall, including its reverse-facing courtyard elevation.
  function wallPanel(a,b,f0,f1,low,high,colour){
    const along=(f,y)=>[a[0]+(b[0]-a[0])*f,y,a[1]+(b[1]-a[1])*f];
    quad(along(f0,low),along(f0,high),along(f1,high),along(f1,low),colour);
  }
  // Recessed upper-floor shop directories stand proud of the main cladding.
  function directory(a,b,low,high){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=dz/length,nz=-dx/length;
    const out=(p,n)=>[p[0]+nx*n,p[1]+nz*n];
    wallPanel(out(a,.23),out(b,.23),.12,.86,low,high,0x354e58);
    const boards=[0x897563,0x754d48,0xb7b4a2,0x9d664e,0x5f7470];
    boards.forEach((c,i)=>wallPanel(out(a,.26),out(b,.26),.15+.137*i,.276+.137*i,low+.48,high-.48,c));
  }
  const glazing=[0x416e83,0x456f84,0x416e84,0x487589];
  function glassWalls(ring,bottom,top,edgeHeights){
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length],bays=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/3.5));
      const floors=Math.max(1,Math.round((top-bottom)/4.2)),floorHeight=(top-bottom)/floors;
      const maxA=edgeHeights?.[i]??top,maxB=edgeHeights?.[(i+1)%ring.length]??top;
      function panel(f0,f1,low,high,colour){
        const vertex=(f,y)=>[a[0]+(b[0]-a[0])*f,Math.min(y,maxA+(maxB-maxA)*f),a[1]+(b[1]-a[1])*f];
        if(low>=Math.max(maxA,maxB))return;
        quad(vertex(f0,low),vertex(f0,high),vertex(f1,high),vertex(f1,low),colour);
      }
      for(let floor=0;floor<floors;floor++){
        const y=bottom+floor*floorHeight;
        panel(0,1,y,y+.28,0x486170);
        for(let bay=0;bay<bays;bay++){
          panel(bay/bays,(bay+.955)/bays,y+.28,y+floorHeight,glazing[(i+floor+bay)%4]);
          panel((bay+.955)/bays,(bay+1)/bays,y+.28,y+floorHeight,0x8298a2);
        }
      }
    }
  }

  // North wing: a blue, bowed first-storey arcade and sloping nose wrap
  // around a separate roof. The court remains open below the two skybridges.
  plainWalls(northGlass,.03,6.1,0x3c555e,0x81979a);
  const shoulder=northGlass.map(([x])=>34-13.2*Math.pow(Math.max(0,(1712-x)/60.5),1.68));
  glassWalls(northGlass,6.1,34,shoulder);
  const top=northGlass.map(([x,z])=>[1723+(x-1723)*.965,1592+(z-1592)*.89]);
  for(let i=0;i<top.length;i++){
    const j=(i+1)%top.length;
    quad(at(northGlass[i],shoulder[i]),at(top[i],shoulder[i]+4.2),at(top[j],shoulder[j]+4.2),at(northGlass[j],shoulder[j]),glazing[i%4]);
  }
  for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(top.map(p=>new THREE.Vector2(...p)),[])){
    triangle(at(top[a],shoulder[a]+4.2),at(top[c],shoulder[c]+4.2),at(top[b],shoulder[b]+4.2),0x879599);
  }
  for(const i of [7,8])directory(northGlass[i],northGlass[i+1],14.4,18);

  for(let i=0;i<southStone.length;i++){
    const a=southStone[i],b=southStone[(i+1)%southStone.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(a===mallStreetCorner.south||a===mallStreetCorner.north){
      mallStreetFacade(a,b,a===mallStreetCorner.north?'north':'west',quad);
      continue;
    }
    const bays=Math.max(1,Math.round(length/12));
    let bottom=.03;
    for(let floor=0;floor<9;floor++){
      const top=5.24*(floor+1);
      const stone=[0xad8870,0xa48069,0xac8a71][(i+floor)%3];
      wallPanel(a,b,0,1,bottom,bottom+1.2,stone);
      wallPanel(a,b,0,1,bottom+1.2,bottom+1.35,0x92715d);
      wallPanel(a,b,0,1,bottom+1.35,top-2.4,stone);
      for(let k=0;k<bays;k++){
        const glass=floor===0 || (floor>1&&(k+i)%4===1) || (i===9&&floor>=4&&floor<=6&&k%4<3);
        wallPanel(a,b,k/bays,(k+.82)/bays,top-2.4,top-.44,glass?0x4b6266:stone);
        wallPanel(a,b,(k+.82)/bays,(k+1)/bays,top-2.4,top-.44,stone);
      }
      wallPanel(a,b,0,1,top-.44,top,0x94705b);
      bottom=top;
    }
    if(i===9||i===10)directory(a,b,13.4,18.2);
  }
  roof(southStone,47.16,0x958d7d);
  // The east corner has a stacked, round glazed lobby between the two wings.
  const rotunda=Array.from({length:28},(_,i)=>{const a=i*Math.PI/14;return [1795+Math.cos(a)*12,1610+Math.sin(a)*13];});
  glassWalls(rotunda,0,47.6);roof(rotunda,47.6,0x77959a);
  for(const deck of [
    [[1663,1621],[1673,1621],[1676,1652],[1665,1652]],
    [[1767,1593],[1777,1588],[1790,1614],[1780,1618]]
  ]){
    plainWalls(deck,18,19.4,0xb7b9b1,0xb9bcb4);glassWalls(deck,19.4,28.4);roof(deck,28.4,0x9a9990);
  }
  const skylight=[[1655,1672],[1783,1627],[1787,1638],[1660,1683]];
  plainWalls(skylight,47.16,50.5,0x668087,0x77939a);
  // Platforms remain below the wheel. Axis follows the long roof in plan.
  const tangent=new THREE.Vector3(.942,0,-.336).normalize(),normal=new THREE.Vector3(-tangent.z,0,tangent.x);
  const wheelPoint=(along,y,across)=>[hub[0]+along*tangent.x+across*normal.x,y,hub[2]+along*tangent.z+across*normal.z];
  const platform=[[-19,-7],[19,-7],[19,7],[-19,7]].map(([u,v])=>{const [x,,z]=wheelPoint(u,0,v);return [x,z];});
  plainWalls(platform,47.16,51,0xa6a096,0xb0a69c);
  function rod(a,b,r,colour,sides=6){
    const start=new THREE.Vector3(...a),axis=new THREE.Vector3(...b).sub(start).normalize();
    const first=new THREE.Vector3().crossVectors(axis,Math.abs(axis.y)>.93?tangent:up).normalize().multiplyScalar(r);
    const second=new THREE.Vector3().crossVectors(axis,first);
    const vertex=(p,i)=>{const angle=2*Math.PI*i/sides,co=Math.cos(angle),si=Math.sin(angle);
      return [p[0]+first.x*co+second.x*si,p[1]+first.y*co+second.y*si,p[2]+first.z*co+second.z*si];};
    for(let i=0;i<sides;i++)quad(vertex(a,i),vertex(a,i+1),vertex(b,i+1),vertex(b,i),colour);
  }
  const rim=(angle,r,across)=>wheelPoint(Math.cos(angle)*r,hub[1]+Math.sin(angle)*r,across);
  mallStreetGarden({plainWalls,triangle,rod});
  const cabins=36,step=Math.PI*2/cabins,outerRim=24.80; // Outside of the 0.23 m tube reaches y=102.5 m.
  for(let i=0;i<cabins;i++){
    const angle=i*step,next=angle+step;
    for(const side of [-1.15,1.15]){
      rod(rim(angle,outerRim,side),rim(next,outerRim,side),.23,0xd4b5bd);
      rod(rim(angle,23.6,side),rim(next,23.6,side),.14,0xc5a3ae);
      rod(rim(angle,outerRim,side),rim(next,23.6,side),.13,0xc7a7b1);
      rod(rim(angle,1.2,side*2.0),rim(angle,23.6,side),.13,0xcbafb9);
    }
    rod(rim(angle,outerRim,-1.15),rim(angle,outerRim,1.15),.18,0xa699a5);
    const u=Math.cos(angle)*24.55,y=hub[1]+Math.sin(angle)*24.55;
    const pod=[[-.8,-1.35],[.8,-1.35],[1.1,-.8],[1.1,.8],[.8,1.35],[-.8,1.35],[-1.1,.8],[-1.1,-.8]]
      .map(([du,v])=>{const [x,,z]=wheelPoint(u+du,0,v);return [x,z];});
    plainWalls(pod,y-2.5,y-1.8,[0xad9c92,0xb6857c,0x819c9d][i%3],0xccccbc);
    plainWalls(pod,y-1.8,y-.75,0x536b70,0x9b9da1);
    rod(wheelPoint(u,y-.74,0),wheelPoint(u,y,0),.14,0x817d81);
  }
  for(const side of [-8,8])for(const foot of [-15,15]){
    rod(wheelPoint(foot,50.6,side),wheelPoint(0,hub[1],Math.sign(side)*2),.77,0xbeb2b4,8);
  }
  rod(wheelPoint(0,hub[1],-3.3),wheelPoint(0,hub[1],3.3),1.5,0xbd9ea8,14);

  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new THREE.Mesh(geo,mallMaterial());mesh.name='夢時代北館、南館與屋頂摩天輪';
  mesh.add(mallNorthName(southStone[southStone.length-1]));
  return mesh;
}

export function dreamMall(scene,route){
  if(!route.some(p=>distanceToMall(p)<1570))return null;
  let mesh;
  return {update(p){
    const range=distanceToMall(p);
    if(!mesh&&range<1490){mesh=buildMall();scene.add(mesh);}
    if(mesh)mesh.visible=range<(mesh.visible?1570:1490);
  },dispose(){
    if(!mesh)return;
    scene.remove(mesh);
    for(const part of mesh.children){part.geometry.dispose();part.material.map?.dispose();part.material.dispose();}
    mesh.geometry.dispose();mesh.material.dispose();mesh=null;
  }};
}
