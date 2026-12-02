import {visionEastDeck, visionWestDeck, visionSouthApproach, visionNorthLanding} from '../data/vision-bridge.js';

// Street View: June 2026, both directions along the road. On either side
// the vehicle crash barrier and the river railing are different structures.
// The plan was checked against NLSC PHOTO2. Width of each public side deck
// (4.5–5.5 m) is described by the district office. The crown is illustrative.
const project=([lat,lon])=>[(lon-120.29)*102820,(22.61-lat)*110750];
const east=visionEastDeck.map(project),west=visionWestDeck.map(project);
const mix=(a,b,t)=>a+(b-a)*t;
const between=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const clamp=t=>Math.max(0,Math.min(1,t));
const crown=t=>.72*Math.sin(Math.PI*clamp(t))**2;
const top=t=>.14+crown(t);
const eastLength=distance(...east);
const along=[(east[1][0]-east[0][0])/eastLength,(east[1][1]-east[0][1])/eastLength];
const normal=[-along[1],along[0]];
const halfWidth=t=>2.25+.5*Math.sin(Math.PI*t);
function sidewalk(t,side,lateral=0){
  const [x,z]=between(...(side===1?east:west),t);
  // In plan the western deck bows outward between its mapped end nodes.
  const offset=lateral+(side===-1?-4.2*Math.sin(Math.PI*t):0);
  return [x+normal[0]*offset,z+normal[1]*offset];
}
function station(x,z){
  const dx=x-east[0][0],dz=z-east[0][1];
  return {t:(dx*along[0]+dz*along[1])/eastLength,s:dx*normal[0]+dz*normal[1]};
}

const approaches=[visionSouthApproach.map(project),visionNorthLanding.slice(0,2).map(project).reverse()];
// Keep the contact patch on the wearing surface. The correction blends in
// on each approach, so an avatar does not step up when an edge ID changes.
export function visionContactAdjustment(x,z,mode){
  if(x< -198||x> -178||z> -4427||z< -4524)return 0;
  const s=station(x,z);
  let blend=0;
  if(s.t>=-.00001&&s.t<=1.00001&&Math.abs(s.s)<=halfWidth(clamp(s.t))+.05)blend=1;
  else for(const [a,b] of approaches){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=distance(a,b);
    const t=((x-a[0])*dx+(z-a[1])*dz)/(len*len);
    if(t<-.00001||t>1.00001||Math.abs((x-a[0])*dz-(z-a[1])*dx)/len>2.3)continue;
    blend=clamp(t);break;
  }
  // Resting shoe sole (.13-.069), bicycle tyre (.42-.38-.075),
  // and wheelchair rear tyre (.55-.43-.075), in actor-local metres.
  const localBottom=mode==='bike'?-.035:mode==='wheelchair'?.045:.061;
  return -blend*localBottom;
}

// Both endpoints must be on the mapped eastern way. A transverse road or
// the path under the bridge can share a point in plan without sharing a deck.
export function visionDeckEdge(a,b){
  const p=station(a.x,a.z),q=station(b.x,b.z);
  const on=s=>Math.abs(s.s)<.22&&s.t>=-.002&&s.t<=1.002;
  if(!on(p)||!on(q))return null;
  const len=Math.hypot(b.x-a.x,b.z-a.z);
  if(len<.015)return null;
  return {span:{id:'779579540',width:4.5},a:[a.x,a.z],dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,len,
    height:t=>crown(mix(p.t,q.t,t))};
}

export function drawVisionBridge({nearby,key,group,beam,panel,P}){
  if(!nearby.has(key(...east[0]))&&!nearby.has(key(...east[1])))return;
  const surfaces=new Map();
  const vertex=(p,y)=>[p[0],y,p[1]];
  const quad=(ink,a,b,c,d)=>{
    if(!surfaces.has(ink))surfaces.set(ink,[]);
    surfaces.get(ink).push(...a,...b,...c,...a,...c,...d);
  };
  const riverEdge=(t,side)=>sidewalk(t,side,side*halfWidth(t));
  const trafficEdge=(t,side)=>sidewalk(t,side,-side*(halfWidth(t)+.54));
  const roadPoint=(t,ratio)=>between(trafficEdge(t,-1),trafficEdge(t,1),ratio);
  const roadY=t=>top(t)-.020;
  const strip=(t,u,left,right,y,ink)=>quad(ink,vertex(left(t),y(t)),vertex(right(t),y(t)),
    vertex(right(u),y(u)),vertex(left(u),y(u)));
  const sideStripe=(t,u,side,f,y,ink,width)=>strip(t,u,k=>sidewalk(k,side,f(k)-width/2),
    k=>sidewalk(k,side,f(k)+width/2),y,ink);
  const roadwayStripe=(t,u,ratio,ink,width=.14)=>{
    const left=(k,s)=>{
      const p=roadPoint(k,ratio),off=s*width/2;
      return [p[0]+normal[0]*off,p[1]+normal[1]*off];
    };
    strip(t,u,k=>left(k,-1),k=>left(k,1),k=>roadY(k)+.006,ink);
  };
  const sections=48;
  for(let i=0;i<sections;i++){
    const t=i/sections,u=(i+1)/sections;
    strip(t,u,k=>trafficEdge(k,-1),k=>trafficEdge(k,1),roadY,0x626363);
    for(const ratio of [.497,.505])roadwayStripe(t,u,ratio,0xd4a848,.12);
    if(i%5<2)for(const ratio of [.167,.335,.665,.833])roadwayStripe(t,u,ratio,0xe5e3d8);
    for(const side of [-1,1]){
      const outer=k=>riverEdge(k,side),inner=k=>sidewalk(k,side,-side*halfWidth(k));
      strip(t,u,inner,outer,top,0xcccbc1);
      // Reddish longitudinal paving inboard, pale paving on the river side.
      // Ends open directly onto the grey shore paving on each bank.
      if(i>=2&&i<sections-2)sideStripe(t,u,side,k=>-side*.74,k=>top(k)+.003,0xb79e94,1.42);
      strip(t,u,k=>trafficEdge(k,side),inner,k=>top(k)+.075,0xd9d8d0);
      const a=outer(t),b=outer(u);
      quad(0x969991,vertex(a,top(t)),vertex(b,top(u)),vertex(b,top(u)-.36),vertex(a,top(t)-.36));
      quad(0x555f5d,vertex(a,top(t)-.36),vertex(b,top(u)-.36),vertex(b,top(u)-.90),vertex(a,top(t)-.90));
      if(i<1||i>=sections-1)continue;
      const at=(k,l,h)=>P(sidewalk(k,side,l),top(k)+h);
      const r=k=>side*(halfWidth(k)-.10),g=k=>-side*(halfWidth(k)+.22);
      // The vehicle side is a corrugated barrier with regularly spaced posts.
      // The open rail facing the river stays outside the walking surface.
      for(const h of [.46,.61,.76]){const a=sidewalk(t,side,g(t)),b=sidewalk(u,side,g(u));
        panel(a,b,(top(t)+top(u))/2+h,.17,.13,h===.61?0xd1d2cf:0xe8e8de);}
      if(i%2===1)beam(at(t,g(t),.04),at(t,g(t),.87),.082,0xc9cbc6);
      if(i%2===1)beam(at(t,r(t),.03),at(t,r(t),1.26),.055,0xd7d9cf);
      for(const h of [.39,.63,.86,1.24])beam(at(t,r(t),h),at(u,r(u),h),h>1?.064:.030,0xe1e3da);
    }
  }

  // White box-section arches lean over the steel support strip, with clear
  // headroom above the designated passage. The slender hangers and top
  // cross-bracing are independent of the rail seen at a walker's eye level.
  const ribInk=0xe4e3da;
  for(const side of [-1,1]){
    const rib=(fraction,n)=>{
      const t=.048+.904*fraction,s=Math.sin(Math.PI*fraction);
      const offset=side*(n===0?-(halfWidth(t)+.08):halfWidth(t)-.10);
      const lean=side*(n===0?-1.10:-2.05)*s;
      return P(sidewalk(t,side,offset+lean),top(t)+.20+13.9*s);
    };
    for(let n=0;n<2;n++){
      const left=[],right=[],lowerLeft=[],lowerRight=[];
      for(let j=0;j<=40;j++){
        const t=j/40,p=rib(t,n),a=rib(Math.max(0,t-.002),n),b=rib(Math.min(1,t+.002),n);
        const tangent=b.clone().sub(a).normalize();
        const across=new THREE.Vector3(normal[0],0,normal[1]);
        const up=new THREE.Vector3().crossVectors(across,tangent).normalize();
        if(up.y<0)up.multiplyScalar(-1);
        const yDepth=.86+.57*Math.abs(2*t-1),width=.54;
        const corner=(s,v)=>p.clone().addScaledVector(across,s*width/2).addScaledVector(up,v*yDepth/2).toArray();
        left.push(corner(-1,1));right.push(corner(1,1));lowerLeft.push(corner(-1,-1));lowerRight.push(corner(1,-1));
        if(j){
          const q=j-1;
          quad(ribInk,left[q],left[j],right[j],right[q]);
          quad(ribInk,lowerLeft[q],lowerRight[q],lowerRight[j],lowerLeft[j]);
          quad(ribInk,left[q],lowerLeft[q],lowerLeft[j],left[j]);
          quad(ribInk,right[q],right[j],lowerRight[j],lowerRight[q]);
        }
      }
      for(let k=1;k<14;k++){
        const t=k/14,at=.048+.904*t,base=sidewalk(at,side,side*(n===0?-halfWidth(at)-.20:halfWidth(at)-.06));
        beam(P(base,top(at)+.18),rib(t,n),.037,0xabb2ad);
      }
    }
    for(const t of [.22,.39,.61,.78])beam(rib(t,0),rib(t,1),.17,0xd9dcd4);
  }

  // Actual shared sidewalk nodes. The deck and approaches meet at the
  // same level, without a transverse threshold, stair or railing.
  function landing(line,atNorth){
    const pts=line.map(project),bridgeEnd=atNorth?0:pts.length-1;
    const borders=pts.map((p,i)=>{
      if(i===bridgeEnd){const t=atNorth?1:0;return [sidewalk(t,1,-halfWidth(t)),sidewalk(t,1,halfWidth(t))];}
      // Landing widths blend back to the existing two-dimensional footway.
      const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],len=distance(a,b);
      const nx=-(b[1]-a[1])/len,nz=(b[0]-a[0])/len,half=1.3;
      return [[p[0]-nx*half,p[1]-nz*half],[p[0]+nx*half,p[1]+nz*half]];
    });
    for(let i=1;i<borders.length;i++){
      const [a,b]=borders[i-1],[c,d]=borders[i];
      const before=i-1===bridgeEnd?.14:.071,after=i===bridgeEnd?.14:.071;
      quad(0xc6c4bb,vertex(a,before),vertex(b,before),vertex(d,after),vertex(c,after));
    }
  }
  landing(visionSouthApproach,false);landing(visionNorthLanding,true);
  // Bollards follow curb edges rather than blocking the walking line.
  for(const [a,b] of [[[ -225.3,-4428.8],[-235.8,-4427.0]],[[-192.6,-4523.2],[-181.6,-4521.7]]]){
    for(let i=0;i<5;i++){
      const p=between(a,b,(i+.5)/5);
      beam(P(p,.075),P(p,.64),.145,0x817f77);
      beam(P(p,.47),P(p,.52),.148,0xc0aa66);
    }
  }
  const g=group(...east[0]);
  for(const [ink,positions] of surfaces){
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.computeVertexNormals();
    const part=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:new THREE.Color(ink).convertSRGBToLinear(),side:THREE.DoubleSide}));
    part.name='願景橋'+(ink===ribInk?'拱肋':'橋面與橋頭');
    // Thin surfaces and road paint do not block a horizontal movement ray.
    // The steel arch, vertical risers, and all rails retain real collisions.
    part.userData.walkingSurface=ink!==ribInk&&ink!==0x969991&&ink!==0x555f5d;
    part.receiveShadow=true;g.add(part);
  }
}
