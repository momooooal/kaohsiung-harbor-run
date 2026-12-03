// West lake peninsula, not the road bridge. OSM 914568045 runs from the
// lower lakeside to 914568044 on the landing. The April 2025 lower view
// and November upper view establish separate levels, not measured gradients.
export const terraceHeight=1.92;
const base=[1317,-4737.2],head=[1332.4,-4730.7],fork=[1342,-4721.3];
const lookout=[1344.2,-4727.6],longBridge=[1337.1,-4708.2],eastHead=[1344.7,-4705.9];
const raised=[[head,fork],[fork,lookout],[fork,longBridge],[fork,eastHead]];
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
export function westLakeTerrace({key,nearby,panel,slab,group}){
  if(!nearby.has(key(...head)))return;
  // The planted shoulder lies between the mapped paths. Keep the lower
  // lakeside path around the peninsula clear. The three bridge/stair mouths
  // meet the landing at the same height as the character.
  const edge=[[1330.9,-4729.3],[1332.4,-4732.8],[1345.5,-4731.8],[1348,-4725],[1346.3,-4705.6],[1343.1,-4705.4],[1335.4,-4706.3],[1333.1,-4713.1],[1334,-4722]];
  slab([...edge,edge[0]],terraceHeight+.049,0x86945e);
  const middle=[1340,-4719];
  for(let i=0;i<edge.length;i++){
    if(i===0||i===4)continue;
    const a=edge[i],b=edge[(i+1)%edge.length];
    const outer=p=>{const dx=p[0]-middle[0],dz=p[1]-middle[1],s=1.65/(Math.hypot(dx,dz)||1);return [p[0]+dx*s,p[1]+dz*s];};
    const c=outer(b),d=outer(a);
    slab([a,b,c,d,a],.043,0x85905e,p=>p===a||p===b?terraceHeight+.006:0);
  }
  function stair(a,b,secondary){
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),half=secondary?3.55:1.58;
    const at=(t,side)=>{const p=mix(a,b,t);return [p[0]-(b[1]-a[1])*side/len,p[1]+(b[0]-a[0])*side/len];};
    if(secondary){
      const landing=[at(1,-half),at(1,half),[1351.4,-4713.2],[1344.5,-4715.3],eastHead];
      slab([...landing,landing[0]],terraceHeight+.13,0xb9b5a7);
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
      const p=at(left,-half),q=at(left,half),r=at(right,half),s=at(right,-half);
      slab([p,q,r,s,p],.13+h,0xb9b5a7);
      if(i>1&&h>0){
        const step=.128;
        panel(p,q,.13+h-step/2,step,.019,0x89897d);
      }
    }
  }
  for(const [i,[a,b]] of flights.entries())stair(a,b,i===1);
}
