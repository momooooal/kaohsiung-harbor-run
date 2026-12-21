// West lake peninsula, not the road bridge. OSM 914568045 runs from the
// lower lakeside to 914568044 on the landing. The April 2025 lower view
// and November upper view establish separate levels, not measured gradients.
export const terraceHeight=1.92;
const base=[1317,-4737.2],head=[1332.4,-4730.7],fork=[1342,-4721.3];
const lookout=[1344.2,-4727.6],longBridge=[1337.1,-4708.2],eastHead=[1344.7,-4705.9];
const raised=[[head,fork],[fork,lookout],[fork,longBridge],[fork,eastHead]];
// Outline traced on NLSC PHOTO2, checked from the top on 2025-11
// (nkjAACADWkI8LIz7lNJF7A and ubXowjz7atAUge5RXDbx_g). The two
// flights and the two bridge mouths meet one upper paved fan.
export const westLakePlaza={
  id:'west-lake-upper-plaza',use:'terrace',surface:'westLakeFan',grade:terraceHeight+.13,
  ring:[[1333.01,-4732.16],[1334.1,-4732.7],[1337.1,-4731.7],[1341.8,-4728.3],
    [1343.5,-4729.2],[1346.3,-4727.8],[1345.8,-4726.4],[1346.5,-4724.8],
    [1349.5,-4723.9],[1352.1,-4722.4],[1354.8,-4717.0],[1352.4,-4714.8],
    [1350.7,-4712.7],[1351.87,-4709.44],[1344.93,-4707.96],[1342.7,-4707.4],
    [1339.4,-4708.5],[1338.6,-4706.7],[1335.3,-4708.8],[1335.9,-4710.6],
    [1334.1,-4711.7],[1331.8,-4714.5],[1330.1,-4718.2],[1329.2,-4722.0],
    [1329.7,-4725.5],[1330.4,-4728.5],[1331.79,-4729.24]]
};
export function westLakeFanFinish(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 p=vUv*5.-vec2(1344.,-4719.4);
    float radius=length(p),angle=atan(p.y,p.x);
    float row=floor(radius/.36),count=max(8.,floor(6.283185*(row+.5)));
    vec2 cell=vec2((angle/6.283185+.5)*count,row);
    float tileAngle=(floor(cell.x)+.5)/count*6.283185-3.14159;
    float ray=radius*abs(sin((tileAngle+.23)*4.));
    float red=max(1.-smoothstep(2.0,2.55,ray),1.-smoothstep(1.6,2.35,radius));
    float inset=step(.975,fract(sin(dot(floor(cell),vec2(13.51,53.27)))*1845.71));
    vec2 edge=abs(fract(vec2(cell.x,radius/.36))-.5);
    float joints=smoothstep(.436,.495,max(edge.x,edge.y));
    float detail=1.-smoothstep(.06,.24,max(fwidth(p.x),fwidth(p.y)));
    float grain=dot(diffuseColor.rgb,vec3(.21,.72,.07));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(grain),.88)*
      mix(vec3(1.09,1.10,1.07),vec3(.85,.38,.28),max(red,inset*detail));
    diffuseColor.rgb*=1.-.18*joints*detail;`);
}
const eastApron=.38,eastStairTop=.94;
// PHOTO2 shows the southern flight opening east of the planted wall.
// The mapped spur marks its western margin, not the centre of the flight.
const fanFoot=[1350.1,-4700.7],fanHead=[1348.4,-4708.7];
const flights=[[base,head],[fanFoot,fanHead]];
const close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.23;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function projection(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  return Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
}
// Flats at the foot, intermediate landing and upper end. Tread modules
// approximate the visible flights and are not a survey of heights or count.
function flightLevel(t,secondary){
  if(secondary)return terraceHeight*Math.min(15,Math.ceil(Math.max(0,t-eastApron)*15/(eastStairTop-eastApron)))/15;
  if(t<.28)return 0;
  if(t<.52)return terraceHeight*Math.min(8,Math.ceil((t-.28)*8/.24))/15;
  if(t<.64)return terraceHeight*8/15;
  return terraceHeight*(8+Math.min(7,Math.ceil((t-.64)*7/.25)))/15;
}
export function terraceEdge(a,b){
  const match=([p,q])=>close(a,p)&&close(b,q)||close(b,p)&&close(a,q);
  const flight=flights.find(match);
  if(flight)return {width:flight===flights[1]?7.1:3.16,height:(x,z)=>flightLevel(projection(x,z,...flight),flight===flights[1])};
  return raised.some(match)?{width:3.3,height:()=>terraceHeight}:null;
}
export function raisedTerraceWay(line){
  return line.length>1&&line.slice(1).every((b,i)=>raised.some(([p,q])=>
    close(p,line[i])&&close(q,b)||close(q,line[i])&&close(p,b)));
}
export function westLakeTerrace({key,nearby,panel,slab,group,beam,P}){
  if(!nearby.has(key(...head)))return;
  // The planted shoulder lies between the mapped paths. Keep the lower
  // lakeside path around the peninsula clear. The three bridge/stair mouths
  // meet the landing at the same height as the character.
  const {ring,grade}=westLakePlaza;
  // Vertical garden-facing fascia beneath the paving, with open bridge
  // and stair mouths. The rail and planters at lake level are independent.
  for(const [from,to] of [[1,4],[7,12],[15,16],[19,26]]){
    for(let i=from;i<to;i++)panel(ring[i],ring[i+1],grade/2,grade-.015,.16,0xadab9e);
  }
  // The 2025-11 upper views show a second planted rim outside the west arc.
  // Ground-level planting below it is much lower. Leave both stair mouths open.
  const leaf=new THREE.IcosahedronGeometry(1,1),shape=leaf.getAttribute('position');
  const leaves=[],shades=[],colour=new THREE.Color(),arc=ring.slice(19,27);
  let travelled=0,bush=0,sample=.35;
  for(let i=1;i<arc.length;i++){
    const a=arc[i-1],b=arc[i],span=Math.hypot(b[0]-a[0],b[1]-a[1]);
    while(sample<=travelled+span){
      const [x,z]=mix(a,b,(sample-travelled)/span),dx=x-1344,dz=z+4719,n=Math.hypot(dx,dz);
      const rise=.66+.18*Math.sin(bush*2.3),radius=.84+.11*Math.cos(bush*1.7);
      colour.setHex([0x566c42,0x63774a,0x718050,0x516940][bush%4]).convertSRGBToLinear();
      for(let j=0;j<shape.count;j++){
        leaves.push(x+dx/n*.79+radius*shape.getX(j),grade+.23+rise*shape.getY(j),z+dz/n*.79+radius*shape.getZ(j));
        shades.push(colour.r,colour.g,colour.b);
      }
      bush++;sample+=1.18;
    }
    travelled+=span;
  }
  leaf.dispose();
  const hedge=new THREE.BufferGeometry();
  hedge.setAttribute('position',new THREE.Float32BufferAttribute(leaves,3));
  hedge.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));hedge.computeVertexNormals();
  group(...head).add(new THREE.Mesh(hedge,new THREE.MeshLambertMaterial({vertexColors:true})));
  // Slender inverted-lantern lights on the plaza rim, outside the through paths.
  for(const [x,z] of [[1330.2,-4725.3],[1331.1,-4717.7],[1335.0,-4711.6],[1347.5,-4724.0]]){
    const foot=[x,z],top=grade+3.2;
    beam(P(foot,grade),P(foot,grade+.16),.12,0xcccfc8);
    beam(P(foot,grade+.12),P(foot,top-.53),.055,0xd3d5cf);
    for(const a of [0,2.0944,4.1888]){
      const rim=[x+Math.cos(a)*.25,z+Math.sin(a)*.25];
      beam(P(foot,top-.58),P(rim,top),.029,0xc6c9c5);
    }
    beam(P(foot,top-.075),P(foot,top),.265,0xd8d9d1);
  }
  // Low white rail above the exposed wall between the timber crossing
  // and the wide stair. Neither end extends across a walking surface.
  const rail=[[1339.58,-4708.26],[1342.72,-4707.54],[1344.82,-4707.96]];
  for(let i=1;i<rail.length;i++){
    const a=rail[i-1],b=rail[i];
    panel(a,b,grade+.14,.28,.36,0x949184);
    panel(a,b,grade+.284,.045,.38,0xbab9a8);
    beam(P(a,grade+.53),P(b,grade+.53),.051,0xf4f2e9);
    for(let j=0;j<=3;j++){
      const p=mix(a,b,j/3);
      beam(P(p,grade+.29),P(p,grade+.54),.027,0xe0e0d8);
    }
  }
  function stair(a,b,secondary){
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),half=secondary?3.55:1.58;
    const at=(t,side)=>{const p=mix(a,b,t);return [p[0]-(b[1]-a[1])*side/len,p[1]+(b[0]-a[0])*side/len];};
    if(secondary){
      // From the opposite low bank the south stair fans out around a
      // planted pocket. Its edge remains inside the stair footprint;
      // the through promenade passes in front, under the long bridge.
      const bay=(a,b,lo,hi,depth,c)=>panel(at(...a),at(...b),(lo+hi)/2,hi-lo,depth,c);
      const faceTone=0xa69e8d;
      for(const [x,y] of [[-.77,-.66],[.60,.54]]){
        for(const [s,t] of [[.38,.55],[.55,.72]]){
          const h=.205+flightLevel(t,true);
          bay([s,x],[t,y],.09,h,.115,faceTone);
          bay([s,x],[t,y],h,h+.052,.148,0xd5cdb8);
        }
      }
      bay([.387,-.74],[.387,.59],.091,.34,.14,faceTone);
      bay([.72,-.74],[.72,.59],.1,1.44,.12,faceTone);
      bay([.39,-.05],[.71,-.05],.1,.26,1.15,0x706249);
      for(const side of [-1,1]){
        const toe=at(eastApron,side*half),top=at(eastStairTop,side*half);
        const strip=[toe,at(eastApron,side*(half+.24)),at(eastStairTop,side*(half+.24)),top];
        slab([...strip,strip[0]],.39,0xb3b0a3,p=>p===top||p===strip[2]?terraceHeight:0);
      }
    }
    if(!secondary){
      // Street View from the lakeside shows an apron at the foot and a
      // curved raised hedge alongside it. Neither establishes a bypass.
      const apron=[at(-.10,-2.3),at(.03,-3.25),at(.28,-2.6),at(.28,2.6),at(-.01,2.5)];
      slab([...apron,apron[0]],.104,0xa79881);
      for(let row=0;row<12;row++){
        const t=-.07+row*.029;
        panel(at(t,-2.2),at(t,2.25),.108,.004,.009,0x918675);
      }
      const hedge=[[.27,2.38],[.39,3.06],[.55,3.60],[.75,3.83],[.97,3.59]];
      for(let i=1;i<hedge.length;i++){
        const p=at(...hedge[i-1]),q=at(...hedge[i]);
        panel(p,q,.22,.40,.68,0x898678);
        panel(p,q,.65,.55,.62,0x52663e);
      }
      const faces=[];
      const vertex=(p,h)=>[p[0],h,p[1]],quad=(a,b,c,d)=>faces.push(...a,...b,...c,...a,...c,...d);
      for(const side of [-1,1])for(const [s,e,h0,h1] of [[.28,.52,0,8/15],[.52,.64,8/15,8/15],[.64,.89,8/15,1]]){
        const p=at(s,side*half),q=at(e,side*half),r=at(e,side*(half+.24)),v=at(s,side*(half+.24));
        const low=.13,hs=low+.32+terraceHeight*h0,he=low+.32+terraceHeight*h1;
        quad(vertex(p,low),vertex(q,low),vertex(q,he),vertex(p,hs));
        quad(vertex(v,low),vertex(r,low),vertex(r,he),vertex(v,hs));
        quad(vertex(p,hs),vertex(q,he),vertex(r,he),vertex(v,hs));
        if(s===.28)quad(vertex(p,low),vertex(v,low),vertex(v,hs),vertex(p,hs));
      }
      const walls=new THREE.BufferGeometry();
      walls.setAttribute('position',new THREE.Float32BufferAttribute(faces,3));walls.computeVertexNormals();
      group(...a).add(new THREE.Mesh(walls,new THREE.MeshLambertMaterial({color:0x9b988a,side:THREE.DoubleSide})));
    }
    const breaks=secondary?[0,eastApron,...Array.from({length:15},(_,i)=>eastApron+(i+1)*(eastStairTop-eastApron)/15),1]:
      [0,.28,...Array.from({length:8},(_,i)=>.28+(i+1)*.24/8),.64,...Array.from({length:7},(_,i)=>.64+(i+1)*.25/7),1];
    for(let i=1;i<breaks.length;i++){
      const left=breaks[i-1],right=breaks[i],h=flightLevel((left+right)/2,secondary);
      const divided=secondary&&left>=eastApron-1e-6&&right<=.72+1e-6;
      const spans=divided?[[-half,-.7],[.57,half]]:[[-half,half]];
      for(const [lo,hi] of spans){
        const a=at(left,lo),b=at(left,hi),c=at(right,hi),d=at(right,lo);
        slab([a,b,c,d,a],.13+h,secondary?0x9d998c:0xb9b5a7);
        if(i>1&&h>0){
          panel(a,b,.13+h-.064,.128,.019,0x797970);
          panel(a,b,.131+h,.008,.041,0xc8c4b9);
        }
      }
    }
  }
  for(const [i,[a,b]] of flights.entries())stair(a,b,i===1);
}
