// Context for the recorded harbour run. All dimensions below are visual
// estimates in scene metres. Reuse the existing platform, quay, pier and
// building frames; none of this geometry defines a walking surface or POI.
import {c9Point as c9} from './c9-passenger-walk.js';
import {quay} from './music-quay.js';
import portBlocks from '../data/walking-blocks.js';
import piers from '../data/corridor-details.js';
import survey from '../data/preview-landmarks.js';

const white=0xe9ece6,steel=0x969f9f,glass=0x314956,graphite=0x273338;
const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
function frame(a,b){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),dx=Math.cos(angle),dz=Math.sin(angle);
  return (s,r)=>[a[0]+dx*s-dz*r,a[1]+dz*s+dx*r];
}

// Batched, faceted shells for the cab glazing and curved yacht hulls.
function shell(group,origin){
  const coords=[],colors=[],c=new THREE.Color();
  function face(a,b,d,e,color){
    c.setHex(color).convertSRGBToLinear();
    for(const v of [a,b,d,a,d,e]){
      coords.push(...v);colors.push(c.r,c.g,c.b);
    }
  }
  function finish(){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    group(...origin).add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  }
  return {face,finish};
}

// C9 looking across the railway. KMT bureau C09 station photograph and
// khh.travel/en/attractions/detail/1303/, with the March 2024 pedestrian
// panorama CIHM0ogKEICAgIC91t6S8AE. Illustrative train at rest, entirely
// between the two end ramps, on the port-side rail, short of both crossings.
function c9Platform({panel,beam,P,group}){
  const at=(u,r=0)=>c9(u,-3.37+.0067*(u-1.83)+r);
  const shellAt=(u,r,h)=>{const [x,z]=at(u,r);return [x,h,z];};
  const box=(a,b,r,h,y,d,color)=>panel(at(a,r),at(b,r),h,y,d,color);
  const lime=0x89b941,dark=0x122329;
  const car=shell(group,at(-27));
  const bays=[-43.1,-36.9,-31.5,-24.2,-18.8,-12.6];
  for(let i=1;i<bays.length;i++){
    const a=bays[i-1]+.12,b=bays[i]-.12,mid=(a+b)/2;
    box(a,b,0,1.63,2.91,2.36,white);
    box(a+.1,b-.1,0,3.12,.17,2.05,0xb5bfbe);
    box(a+.28,b-.43,0,3.25,.19,1.52,0x717f80);
    if(i>1){
      box(a-.25,a,0,1.63,2.82,2.3,graphite);
      for(const side of [-1,1])for(const d of [.07,.16])box(a-d-.024,a-d+.024,1.16*side,1.64,2.73,.06,steel);
    }
    for(const s of [-1,1]){
      box(a,b,1.186*s,.48,.21,.042,lime);
      box(a,b,1.19*s,1.99,1.67,.045,dark);
      for(const x of [a+.15,mid+.11]){
        const right=x<mid?mid-.11:b-.15;
        box(x,right,1.214*s,2.01,1.36,.028,(i%2)?0x345560:0x41606b);
        box(x,right,1.237*s,2.49,.029,.04,graphite);
      }
      if(i!==3){
        box(mid-.73,mid+.73,s*1.228,1.55,2.51,.037,dark);
        for(const t of [-.35,.35]){
          box(mid+t-.29,mid+t+.29,s*1.25,1.72,1.79,.037,0x47636a);
          box(mid+t-.29,mid+t+.29,s*1.25,.59,.48,.037,white);
        }
      }
    }
  }
  for(const sign of [-1,1]){
    const edge=sign===1?bays.at(-1)-.12:bays[0]+.12;
    // Each transverse section tapers at both shoulders and at its sill.
    const profile=[[.0,.24,1.07],[.26,1.08,1.18],[.23,2.63,1.16],[0,3.09,1.08]];
    const point=(i,t)=>{
      const [x,y,w]=profile[i];
      return shellAt(edge+sign*(x+(1-t*t)*1.17),t*w,y);
    };
    for(let i=0;i<3;i++)for(let j=0;j<8;j++){
      const t=j/4-1,v=t+.25;
      car.face(point(i,t),point(i,v),point(i+1,v),point(i+1,t),
        i===0?(j<2||j>5?white:graphite):i===1?(j===0||j===7?dark:glass):dark);
    }
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)car.face(point(j,s),shellAt(edge,profile[j][2]*s,profile[j][1]),
        shellAt(edge,profile[j+1][2]*s,profile[j+1][1]),point(j+1,s),j===1?dark:white);
      const lamp=at(edge+sign*.98,s*.72);
      beam(P(lamp,.73),P(at(edge+sign*1.14,s*.72),.73),.114,0xffe8bb);
    }
    for(let j=0;j<8;j++){
      const t=j/4-1,v=t+.25;
      car.face(point(3,t),point(3,v),shellAt(edge,v*1.08,3.09),shellAt(edge,t*1.08,3.09),white);
      beam(P(at(edge+sign*(.26+1.17*(1-t*t)),t*1.18),1.08),P(at(edge+sign*(.26+1.17*(1-v*v)),v*1.18),1.08),.051,lime);
    }
  }
  car.finish();
}

// F7mHzQlYMRO2tznU9jbODg and x2wJoiwSMWsi3sMIa6NjLA (Nov 2025):
// inset paired balconies on the pink Haibian block, seen across the grass
// track. Preserve the June 2026 shop fascia and columns of haibianArcade.
function haibianBalconies({panel,beam,P}){
  const at=frame([266.9,-577.2],[280.5,-605.5]);
  for(let floor=0;floor<12;floor++){
    const y=3.55+floor*37.4/12;
    for(const [a,b] of [[6.12,9.87],[16.1,19.65],[21.38,25.15]]){
      panel(at(a,-.19),at(b,-.19),y+1.45,2.46,.12,0x5f605e);
      panel(at(a+.22,-.27),at(b-.22,-.27),y+1.4,2.21,.08,0x637775);
      panel(at(a,-.51),at(b,-.51),y+.19,.27,1.03,0xa2827b);
      panel(at(a,-.94),at(b,-.94),y+.62,.57,.16,(floor%3)?0xc3b2a2:0xaeb9af);
      for(const x of [a,b]){
        panel(at(x,0),at(x,-1),y+1.55,3.13,.2,0xae8e85);
        beam(P(at(x,-.95),y+.88),P(at(x,-.95),y+1.28),.041,steel);
      }
      beam(P(at(a,-.95),y+1.28),P(at(b,-.95),y+1.28),.043,0xc2c6bc);
    }
  }
}

// Dayi floating berths opposite the port facilities. Cross-check the
// relative deck/mast heights in argoyc.com/zh-tw/news/4/0/47 and
// takao.kcg.gov.tw/article/712. Boat types and occupancy are illustrative.
// Use the finger tips from dayi-pontoons, not a second independent line.
const craft=new Map([
  ['w1290582953',[0,1,true]],['w1290582954',[2,1,false]],
  ['w1290582955',[0,-1,true]],['w1290582958',[2,-1,true]],
  ['w1290582959',[0,1,false]],['w1290582960',[2,1,true]],
  ['w1290582962',[2,-1,false]],['w1290582963',[0,-1,true]],
  ['w1314087780',[0,-1,true]],['w1314087782',[2,1,false]]
]);
function sailboats({nearby,key,group,P,panel,beam}){
  for(const [kind,id,line] of piers){
    if(kind!=='pier'||!craft.has(id)||!nearby.has(key(...line[1])))continue;
    const [end,side,mast]=craft.get(id);
    const from=line[1],to=line[end],length=Math.hypot(from[0]-to[0],from[1]-to[1]);
    const berth=frame(from,to),l=length-1.8,w=mast?1.47:1.61;
    const at=(f,r)=>berth(1.5+f*l,(w+1.2)*side+r*w);
    const xyz=(f,r,h)=>{const [x,z]=at(f,r);return [x,h,z];};
    const tube=(a,b,r,color)=>beam(P(at(...a),a[2]),P(at(...b),b[2]),r,color);
    const boat=shell(group,at(.5,0));
    const sections=[[0,.69,.68],[.14,.9,.75],[.39,1,.78],[.66,.92,.82],[.86,.57,.91],[1,.035,1.04]];
    const paint=mast&&end===0?0x24496a:0xeae9e1;
    for(let j=1;j<sections.length;j++){
      const [a,r,y]=sections[j-1],[b,t,z]=sections[j];
      for(const s of [-1,1]){
        boat.face(xyz(a,r*s,y),xyz(b,t*s,z),xyz(b,.66*t*s,-.05),xyz(a,.66*r*s,-.05),paint);
        tube([a,r*s,y],[b,t*s,z],.039,white);
        tube([a,r*s,y+.46],[b,t*s,z+.46],.018,steel);
        tube([a,r*s,y],[a,r*s,y+.46],.023,steel);
      }
      boat.face(xyz(a,-r,y),xyz(b,-t,z),xyz(b,t,z),xyz(a,r,y),0xc5ac88);
    }
    boat.face(xyz(0,-.69,.68),xyz(0,.69,.68),xyz(0,.46,-.05),xyz(0,-.46,-.05),paint);
    const roof=mast?1.45:2.08;
    panel(at(.23,0),at(.69,0),1,.44,w*1.26,white);
    for(const s of [-1,1])boat.face(xyz(.23,.66*s,1.08),xyz(.69,.66*s,1.08),xyz(.56,.56*s,roof),xyz(.28,.56*s,roof),glass);
    for(const [a,b] of [[.23,.28],[.69,.56]])boat.face(xyz(a,-.66,1.08),xyz(a,.66,1.08),xyz(b,.56,roof),xyz(b,-.56,roof),glass);
    panel(at(.26,0),at(.58,0),roof,.09,w*1.26,white);
    if(mast){
      const h=l*1.28;
      tube([.54,0,roof],[.54,0,h],.064,steel);
      tube([.54,0,2.27],[.13,0,2.27],.104,0x324365);
      tube([.98,0,1.08],[.54,0,h-.37],.02,0xb5bdbb);
      for(const s of [-1,1]){
        tube([.36,s*.84,.84],[.54,0,h-.43],.018,steel);
        tube([.54,0,h*.56],[.54,s*.78,h*.56],.044,white);
      }
    }else{
      tube([.39,0,roof],[.39,0,roof+.87],.051,steel);
      tube([.39,-.23,roof+.81],[.39,.23,roof+.81],.094,white);
    }
    boat.finish();
  }
}

// The three skylights are open to the sky. The reveal flares outward,
// leaving the ribs of the original steel frame visible beneath it.
function coralReveals({group,panel}){
  const canopy=shell(group,[191,-969]);
  for(const [x,z] of [[175,-959],[191,-969],[204,-988]]){
    const pos=(i,r,h)=>[x+r*Math.cos(i*Math.PI/3),h,z+r*Math.sin(i*Math.PI/3)];
    for(let i=0;i<6;i++){
      const xz=(k,r)=>{const [a,,b]=pos(k,r,0);return [a,b];};
      canopy.face(pos(i,2.99,7.56),pos(i+1,2.99,7.56),pos(i+1,4.11,7.33),pos(i,4.11,7.33),
        [0xe4e2d4,0xc2c9c3,0xbfc2b9,0xddd9d0,0xd3d4c9,0xe1e1d9][i]);
      const a=xz(i,4.11),b=xz(i+1,4.11);
      panel(a,b,7.54,.41,.074,0x99a4a4);
      panel(mix(a,b,.1),mix(a,b,.9),7.305,.046,.09,0xfff4cd);
    }
  }
  canopy.finish();
}

// Great Harbor Bridge: fold the two free edges of the white wing back
// under the canopy. Use its existing pivot and cross sections exactly.
function bridgeRims({beam,P}){
  const [tip,pivot,tail]=survey.features.swingPath.line;
  const along=P(tail,0).sub(P(tip,0)).normalize();
  const section=(i,u)=>{
    const t=-40+2*i,crest=Math.cos(t*Math.PI/80)**2;
    const n=(2*u-1)*(.23+4.55*crest)+3.4*Math.sin(t*Math.PI/80);
    return P([pivot[0]+along.x*t+along.z*n,pivot[1]+along.z*t-along.x*n],
      1.03+1.45+4.8*crest+1.3*crest*Math.sin(Math.PI*u)-.052);
  };
  for(let i=1;i<=40;i++){
    for(const edge of [0,1])beam(section(i-1,edge),section(i,edge),.102,white);
    if(i%2===0&&i<40)for(let j=0;j<4;j++)beam(section(i,j/4),section(i,(j+1)/4),.055,0xbec8c6);
  }
}

// Hinges, doorway returns, diagonal hangers and drip edges follow the
// non-parallel walls and the shutter / glass layout in pier-two.js.
function warehouseIronwork({beam,panel,P}){
  for(const [a,b,lo,hi] of [[655.4,721.4,-2.7,-3.2],[730.7,797.5,-2.3,-3.8]]){
    const at=(x,d)=>quay(x,lo+(hi-lo)*(x-a)/(b-a)+d);
    const gap=(b-a)/10;
    for(let j=0;j<10;j++){
      const x=a+j*gap;
      for(const p of [x+.64,x+gap-.46]){
        beam(P(at(p,.33),5.05),P(at(p,1.13),4.32),.037,graphite);
      }
      if([0,4,5,8].includes(j)){
        for(const p of [x+.445,x+gap-.145]){
          panel(at(p-.07,.51),at(p+.07,.51),2.08,3.94,.19,0x474d4c);
          for(const y of [.44,2.2,3.48])panel(at(p-.102,.619),at(p+.102,.619),y,.051,.036,steel);
        }
        panel(at(x+.38,.59),at(x+gap-.13,.59),3.9,.28,.39,0x5a6567);
        panel(at(x+.43,.8),at(x+gap-.19,.8),3.98,.041,.047,0xb2af9f);
      }
    }
  }
}

// C13 looking back from the adjacent tram stop, Nov 2025,
// ird8wxR7ZtEA9amYVoIZJA. The rounded rain cover is a metal skin
// over the original green fascia, with a recessed gallery behind.
function quayClassroom({group,panel,beam,P}){
  const edge=(w,i)=>{
    const t=i*Math.PI/16,[x,z]=quay(w,-4.28+1.425*Math.sin(t));
    return [x,3.35+1.425*Math.cos(t),z];
  };
  const awning=shell(group,quay(904,-4.3));
  for(let i=0;i<8;i++){
    awning.face(edge(895.87,i),edge(913.08,i),edge(913.08,i+1),edge(895.87,i+1),0x69858d);
  }
  awning.finish();
  for(let w=896;w<=912;w+=2){
    for(let i=0;i<8;i++)beam(new THREE.Vector3(...edge(w,i)),new THREE.Vector3(...edge(w,i+1)),.034,steel);
    beam(P(quay(w,-4.5),3.67),P(quay(w,-2.9),3.4),.056,white);
    beam(P(quay(w,-4.5),3.02),P(quay(w,-3.09),3.43),.038,steel);
  }
  panel(quay(895.87,-2.85),quay(913.08,-2.85),3.36,.137,.105,0x385964);
  for(const y of [1.69,5.72]){
    for(let i=0;i<=20;i++){
      const w=896+.811*i;
      panel(quay(w,-6.92),quay(w,-6.82),y,2.68,.054,0x7f786b);
    }
    for(const dy of [-.31,.71])panel(quay(896,-6.82),quay(912.7,-6.82),y+dy,.058,.079,0xbcb4a4);
  }
}

// Use the marked bays on the land side of Pier 16 (whale-aprons.js).
// The parked cars in x2wJoiwSMWsi3sMIa6NjLA provide scale only; the
// particular cars, colours and occupancy are illustrative.
function pierParking({group,beam,P,panel}){
  const bays=shell(group,[150,-459]);
  for(const [row,side,stall,ink,tall] of [
    [22,-1,1,0x4f6064,0],[22,1,5,white,1],[38.6,-1,3,0xa9b3b1,0],
    [38.6,-1,4,0x3b4348,1],[55.2,1,1,white,0],[55.2,1,2,0x233450,0],
    [71.8,-1,1,0xab4543,0],[71.8,1,5,0x707a7f,1],[88.4,1,0,0xe2e3dd,1],
    [105,-1,3,white,0],[105,1,2,0x445063,0],[121.6,1,1,0x3f4e56,1]
  ]){
    const pos=(x,w)=>{
      const d=row+side*(2.99+x),r=15+(stall+.5)*2.63+w;
      return [79.4+d*.45065+r*.8927,-397.7-d*.8927+r*.45065];
    };
    const at=(x,h,w)=>{const [a,b]=pos(x,w);return [a,h,b];};
    const high=1.57+.23*tall;
    const stations=[[-2.16,.86,.82],[-1.99,1.042,.878],[-1.28-.52*tall,high-.12,.76],
      [-.69,high,.728],[.53,high-.04,.728],[1.19,1.01,.85],[2.11,.885,.85],[2.17,.72,.8]];
    for(let i=1;i<stations.length;i++){
      const [x,y,w]=stations[i-1],[u,v,l]=stations[i];
      bays.face(at(x,y,-w),at(x,y,w),at(u,v,l),at(u,v,-l),i===3||i===5?glass:ink);
      for(const s of [-1,1]){
        const x0=at(x,Math.min(.962,y),w*s),x1=at(u,Math.min(.962,v),l*s);
        bays.face(x0,x1,at(u,v,l*s),at(x,y,w*s),i>=3&&i<=5?glass:ink);
        bays.face(x0,x1,at(u,.36,l*s),at(x,.36,w*s),ink);
      }
    }
    for(const s of [-1,1]){
      const x=s*2.16;
      panel(pos(x,-.81),pos(x,.81),.57,.48,.05,ink);
      for(const w of [-.62,.62])panel(pos(x+s*.045,w-.18),pos(x+s*.045,w+.18),.686,.146,.05,s>0?0xffeed6:0xaf3032);
      beam(P(pos(-.23,.884*s),.94),P(pos(-.23,.75*s),high-.01),.041,graphite);
      for(const z of [-1.36,1.31]){
        beam(P(pos(z,s*.67),.427),P(pos(z,s*.921),.427),.333,0x22292f);
        beam(P(pos(z,s*.913),.427),P(pos(z,s*.94),.427),.199,steel);
      }
    }
  }
  bays.finish();
}

// On the Love River side, keep the existing eight trees in their surveyed
// arrangement. Recess the small hexagonal surrounds below the trunk braces.
// West end of the Dolphin Walk, plaza and reverse water views, Nov 2025
// (WqeArd5inxu-s4UcdaIiGg, Uf6Yn-zKsCgknuKKuBCWEA,
// FCnAhW7G6gl5Wf-b0x4cKQ, -0bOSeof3TUZb0Pvp-1LhQ). Approximate
// details on the existing gallery, tree pits and quay, not a new path.
function waterfrontBeds({panel,beam,P}){
  for(const [x,z] of [[-80,-984],[-69,-988],[-60,-992],[-83,-971],
    [-56,-977],[-78,-954],[-55,-962],[-43,-944]]){
    const pos=(i,r)=>[x+Math.cos(i*Math.PI/3)*r,z+Math.sin(i*Math.PI/3)*r];
    for(let i=0;i<6;i++){
      panel(pos(i,1.79),pos(i+1,1.79),.147,.16,.166,0xc5c3b4);
      panel(pos(i,1.455),pos(i+1,1.455),.125,.11,.481,i%3?0x748544:0x7c9251);
      const a=pos(i,1.36),b=pos(i+1,1.36);
      for(let k=0;k<3;k++){
        const h=.18+.039*((k*3+i-x)%4);
        panel(mix(a,b,k/3),mix(a,b,(k+1)/3),.163+h/2,h,.59,
          [0x769541,0xa0ae4e,0x718933,0x93a645][(k+i-x)%4]);
      }
    }
    // Third brace on the open side of the two existing timber legs.
    beam(P([x,z-.95],.14),P([x,z],2.26),.041,0x906b43);
    beam(P([x,z],2.09),P([x,z],2.24),.18,0x535132);
  }
  // Deep fins shade the recessed strip of glass above the open forked
  // columns. Follow the surveyed curve, retaining the undercroft sightline.
  const edge=portBlocks.buildings.find(([,r])=>r[0][0]===-92&&r[0][1]===-992)[1];
  for(let i=4;i<edge.length;i++){
    const a=edge[i-1],b=edge[i],pt=frame(a,b),len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const count=Math.ceil(len/1.22);
    panel(pt(0,-.14),pt(len,-.14),8.3,3.44,.12,0x434558);
    for(let j=0;j<count;j++){
      const s=len*j/count;
      panel(pt(s,-.12),pt(s,-.55),9.13,8.65,.16,0xf7f8f4);
      panel(pt(s,-.21),pt(s+len/count,-.21),7.29,.063,.062,0x9699a0);
    }
    for(const y of [4.81,6.58,10.07,13.49])
      panel(pt(0,-.26),pt(len,-.26),y,.17,.51,white);
  }
  // Continue the existing low pipe and post profile north to the landing.
  const tube=(w,n,h,v,m,y,r,c)=>beam(P(quay(w,n),h),P(quay(v,m),y),r,c);
  for(let n=213;n<=279;n+=3){
    tube(1.05,n,.08,1.05,n,.21,.147,steel);
    tube(1.05,n,.13,1.05,n,.78,.095,white);
    tube(1.05,n,.76,.96,n,.94,.096,white);
    tube(.96,n,.94,.75,n,1.03,.094,white);
    tube(.75,n-3,1.03,.75,n-1.5,.91,.02,steel);
    tube(.75,n-1.5,.91,.75,n,1.03,.02,steel);
    if(n%6===0){
      tube(2.23,n,.08,2.23,n,.33,.052,white);
      tube(2.23,n-6,.3,2.23,n,.3,.072,white);
    }
  }
}

export function quayDetails(kit){
  const visible=(x,z)=>kit.nearby.has(kit.key(x,z));
  if(visible(345,-180))c9Platform(kit);
  if(visible(267,-577))haibianBalconies(kit);
  if(visible(150,-459))pierParking(kit);
  if(visible(191,-969))coralReveals(kit);
  if(visible(-69,-988))waterfrontBeds(kit);
  if(visible(...survey.features.swingPath.line[1]))bridgeRims(kit);
  if(visible(...quay(726,-3)))warehouseIronwork(kit);
  if(visible(...quay(904,-4)))quayClassroom(kit);
  sailboats(kit);
}
