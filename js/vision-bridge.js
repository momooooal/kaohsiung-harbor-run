import {visionEastDeck, visionWestDeck} from '../data/vision-bridge.js';
import {visionLandingStrips} from './vision-landing-surface.js';
import {restingContactY} from './route-actor.js';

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

export function visionContactAdjustment(x,z,mode,landing){
  if(landing)return -landing.weight*restingContactY(mode);
  if(x< -198||x> -178||z> -4427||z< -4524)return 0;
  const s=station(x,z);
  // Resting shoe sole (.13-.069), bicycle tyre (.42-.38-.075),
  // and wheelchair rear tyre (.55-.43-.075), in actor-local metres.
  return s.t>=-.00001&&s.t<=1.00001&&Math.abs(s.s)<=halfWidth(clamp(s.t))+.05?-restingContactY(mode):0;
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
    for(const ratio of [.006,.994])roadwayStripe(t,u,ratio,0xa94f42,.115);
    if(i===0||i===sections-1){
      const joint=i===0?.006:.988;
      const lo=k=>trafficEdge(k,-1),hi=k=>trafficEdge(k,1);
      strip(joint,joint+.005,lo,hi,k=>roadY(k)+.009,0x414443);
      for(let j=0;j<6;j++)strip(joint+j*.0008,joint+j*.0008+.00025,lo,hi,k=>roadY(k)+.012,0x777977);
    }
    // June 2026: taper at the south end and hatching between the
    // centre lines. Painting stops before the open northern intersection.
    const gap=k=>.004+.022*Math.max(0,1-k/.47);
    for(const sign of [-1,1]){
      const centre=(k,o)=>roadPoint(k,.5+sign*gap(k)+o);
      strip(t,u,k=>centre(k,-.0027),k=>centre(k,.0027),k=>roadY(k)+.006,0xe6ab41);
    }
    if(i<18)strip(t,t+.0023,k=>roadPoint(k,.5-gap(k)),k=>roadPoint(k,.5+gap(k)),k=>roadY(k)+.006,0xe6ab41);
    if(i%5<2)for(const ratio of [.167,.335,.665,.833])roadwayStripe(t,u,ratio,0xe5e3d8);
    for(const side of [-1,1]){
      const outer=k=>riverEdge(k,side),inner=k=>sidewalk(k,side,-side*halfWidth(k));
      strip(t,u,inner,outer,top,0xcccbc1);
      // Reddish longitudinal paving inboard, pale paving on the river side.
      // Ends open directly onto the grey shore paving on each bank.
      if(i>=2&&i<sections-2){
        sideStripe(t,u,side,()=>-side*.88,k=>top(k)+.003,0xb07f72,1.51);
        sideStripe(t,t+.0017,side,()=>-side*.106,k=>top(k)+.009,0xf0dabc,.065);
      }
      strip(t,u,k=>trafficEdge(k,side),inner,k=>top(k)+.075,0x595952);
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
      if(i%2===1){
        beam(at(t,r(t),.03),at(t,r(t)+side*.12,.62),.055,0xd7d9cf);
        beam(at(t,r(t)+side*.12,.62),at(t,r(t),1.26),.055,0xd7d9cf);
        beam(at(t,r(t),.01),at(t,r(t),.13),.091,0xbdbfb7);
        // Paired rail feet and W-barrier flange plates follow the actual
        // cross-section and deck crown, including the curved west rail.
        for(const off of [g(t),r(t)]){
          const place=sidewalk(t,side,off);
          const pad=delta=>place.map((v,k)=>v+delta*along[k]);
          panel(pad(-.131),pad(.131),top(t)+.036,.052,.24,0x888f89);
          for(const dir of [-1,1])beam(P(pad(.104*dir),top(t)+.055),P(pad(.104*dir),top(t)+.092),.021,0xb3bbba);
        }
        beam(at(t,g(t)-side*.12,.67),at(t,g(t)+side*.11,.67),.046,0xabb0ad);
        if(i%8===3){
          beam(at(t,g(t),.85),at(t,g(t),.94),.034,0x6b7474);
          beam(at(t,g(t),.94),at(t,g(t),1.018),.058,0xe4a247);
        }
      }
      for(const h of [.26,.46,.67,.9,1.24]){
        const shift=side*.12*(1-Math.abs(h-.62)/.62);
        beam(at(t,r(t)+shift,h),at(u,r(u)+shift,h),h>1?.064:.030,0xe1e3da);
      }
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
        const anchor=P(base,top(at)+.18),suspension=rib(t,n);
        beam(anchor,suspension,.037,0xabb2ad);
        const direction=suspension.clone().sub(anchor).normalize();
        beam(anchor,anchor.clone().addScaledVector(direction,.44),.108,0xe9e9df);
        beam(anchor.clone().addScaledVector(direction,.44),anchor.clone().addScaledVector(direction,.88),.068,0xc6ccc8);
        // Narrow steel joint plates and circular covers on the outside face.
        const outward=new THREE.Vector3(normal[0],0,normal[1]).multiplyScalar(side*(n?1:-1));
        const rivet=(p,a,b,w,c)=>beam(p.clone().addScaledVector(outward,a),p.clone().addScaledVector(outward,b),w,c);
        if(k%3===1){
          const seam=rib(t,n);
          for(let u=-2;u<=2;u++){
            const edge=rib(t+u*.0026,n),q=edge.clone().addScaledVector(outward,.286);
            beam(q.clone().addScaledVector(new THREE.Vector3(0,-1,0),.41),q.clone().addScaledVector(new THREE.Vector3(0,1,0),.41),.028,0xbcc4c0);
          }
          rivet(seam,.27,.31,.073,0xd3d8d1);
        }else rivet(suspension,.268,.31,.139,0xc6ccc7);
        if(k%2){
          const light=rib(t,n),head=light.clone();head.y+=.95;
          beam(light,head,.057,0xabafa9);
          beam(head,head.clone().addScaledVector(new THREE.Vector3(0,1,0),.15),.151,0x696d69);
          for(const off of [-.285,.285]){
            const lug=light.clone().addScaledVector(new THREE.Vector3(normal[0],0,normal[1]),off);
            const p=lug.clone(),q=lug.clone();p.y-=.37;q.y+=.37;
            beam(p,q,.052,0xbdbdb4);
          }
        }
      }
    }
    for(const t of [.22,.39,.61,.78])beam(rib(t,0),rib(t,1),.17,0xd9dcd4);
  }

  // Actual shared sidewalk nodes. The deck and approaches meet at the
  // same level, without a transverse threshold, stair or railing.
  // North landing: use the contact triangles all the way around the
  // turn. Stitch to their *edges*, not a second ribbon on top of the plaza.
  const stone=0xa7a49b;
  const triangle=(x,y,z)=>surfaces.get(stone).push(...x,...y,...z);
  for(const {from,corners} of visionLandingStrips)quad(from[0]>22.6507?stone:0xc6c4bb,...corners);
  const [[a,b,c,d],[,,e,f]]=visionLandingStrips.slice(-2).map(s=>s.corners);
  const ground=(x,z)=>[x,.071,z];
  const kerb=[ground(-196,-4520.26),ground(-195.65,-4521.95),ground(-194.11,-4523.33),
    ground(-191.4,-4523.7),ground(-187,-4523.44),ground(-178.08,-4521.64),ground(-151,-4514.2)];
  const [k,l,m,n,o,p,q]=kerb;
  quad(stone,a,k,l,d);quad(stone,d,l,m,n);
  triangle(d,n,o);quad(stone,d,o,p,f);
  const rail=ground(-191.32,-4516.12),bend=ground(-188.32,-4517.04),end=ground(-179.23,-4515.16);
  quad(stone,b,c,bend,rail);quad(stone,c,e,end,bend);
  const far=ground(-151,-4508.6);
  triangle(f,p,q);quad(stone,f,q,far,e);triangle(e,far,end);
  // Edge paint breaks at the crossing. Do not infer curb height from it.
  for(let i=1;i<kerb.length;i++){
    const [x,,z]=kerb[i-1],[u,,v]=kerb[i];
    if(i!==3&&i!==4)panel([x,z],[u,v],.076,.009,.127,0xac5041);
  }
  for(const pt of [[-195.4,-4520.85],[-194.43,-4522.51],[-191.5,-4523.1],[-188.88,-4523.11],[-186.41,-4522.82]]){
    beam(P(pt,.067),P(pt,.69),.157,0x817f77);
    beam(P(pt,.45),P(pt,.601),.16,0x383a3b);
    for(let i=0;i<6;i++){
      const r=i*Math.PI/3,at=t=>[pt[0]+.16*Math.cos(t),pt[1]+.16*Math.sin(t)];
      beam(P(at(r),.469),P(at(r+.55),.585),.026,i%3?0xe8b54d:0xe4dfcb);
    }
  }
  for(let i=0;i<5;i++){
    const pt=between([-225.3,-4428.8],[-235.8,-4427.0],(i+.5)/5);
    beam(P(pt,.075),P(pt,.64),.145,0x817f77);
    for(const h of [.44,.56])beam(P(pt,h),P(pt,h+.043),.148,0xc0aa66);
  }
  const g=group(...east[0]);
  for(const [ink,positions] of surfaces){
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.computeVertexNormals();
    const part=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:new THREE.Color(ink).convertSRGBToLinear(),side:THREE.DoubleSide}));
    if([0xcccbc1,0xb07f72,0xc6c4bb,stone].includes(ink)){
      part.material.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec2 deckGrid;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\ndeckGrid=mat2(.9982,-.0597,.0597,.9982)*position.xz*3.;');
        shader.fragmentShader='varying vec2 deckGrid;\n'+shader.fragmentShader.replace('#include <map_fragment>',
          `#include <map_fragment>
          vec2 j=abs(fract(deckGrid)-.5);
          float fade=1.-smoothstep(.12,.57,max(fwidth(deckGrid.x),fwidth(deckGrid.y)));
          float joint=smoothstep(.43,.493,max(j.x,j.y));
          float tint=fract(dot(floor(deckGrid),vec2(.313,.821)));
          diffuseColor.rgb*=.93+fade*(.112*tint-.35*joint);`);
      };
    }
    part.name='願景橋'+(ink===ribInk?'拱肋':'橋面與橋頭');
    // Thin surfaces and road paint do not block a horizontal movement ray.
    // The steel arch, vertical risers, and all rails retain real collisions.
    part.userData.walkingSurface=ink!==ribInk&&ink!==0x969991&&ink!==0x555f5d;
    part.receiveShadow=true;g.add(part);
  }
}
