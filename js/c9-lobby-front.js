import {c9Point as at,c9Frame,c9PlatformLift,c9NorthLanding} from './c9-passenger-walk.js';
import {surfaceTexture} from './daylight.js';

const glassFace=u=>35.66-.175*u;

// March 2024 ground-level views CIHM0ogKEICAgIC91s6cYQ and
// CIHM0ogKEICAgIC91o7TOg. Keep the chamber under the vehicle deck
// distinct from the outdoor platform. The joints and lamp spacing are approximate.
function porticoFinishes(parent,bays){
  const granite=surfaceTexture('concrete_pavement_02.jpg');
  const sheet=document.createElement('canvas');sheet.width=sheet.height=256;
  const ctx=sheet.getContext('2d');
  ctx.fillStyle='#bfc1c2';ctx.fillRect(0,0,256,256);
  for(let row=0;row<8;row++){
    const y=32*row;
    ctx.fillStyle='#7c8184';ctx.fillRect(0,y,256,2);
    ctx.fillStyle='#cbcdce';ctx.fillRect(0,y+2,256,1);
    ctx.fillStyle='#909597';ctx.fillRect(row%2?128:0,y+3,1,29);
  }
  const lining=new THREE.CanvasTexture(sheet);lining.encoding=THREE.sRGBEncoding;
  for(const [underside,map] of [[false,granite],[true,lining]]){
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
    const pos=[],uv=[],index=[];
    for(let i=0;i<bays.length;i++){
      const [u,far,curb,wall]=bays[i];
      // Each bay uses the same UV frame as its neighbours through the bend.
      for(const v of [underside?far-1.8:curb,Math.max(wall+1.25,glassFace(u)+.18)]){
        const [x,z]=at(u,v);pos.push(x,underside?5.08:.143,z);
        uv.push(u/(underside?4.8:3.6),v/(underside?1.95:2.1));
      }
      if(i){const a=2*i-2;index.push(a,a+1,a+2,a+2,a+1,a+3);}
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geometry.setIndex(index);geometry.computeVertexNormals();
    const material=new THREE.MeshLambertMaterial({map,side:underside?THREE.BackSide:THREE.FrontSide});
    if(!underside)material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        float stoneTone=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        diffuseColor.rgb=(.085+stoneTone*.95)*vec3(.93,.97,1.0);`);
    };
    material.addEventListener('dispose',()=>map.dispose());
    const mesh=new THREE.Mesh(geometry,material);mesh.receiveShadow=true;parent.add(mesh);
  }
}

// The low end of the silver shell is northwest of the doors. It dips to
// the paving there and rises again beside the glazing. The upper storeys
// already belong to terminalEnvelope. Model only the visible part below.
function lowerMetalWing(parent){
  const sections=[[-32,43.9,2.75],[-28,42.2,1.37],[-24,40.8,.55],[-20,39.52,.28],
    [-16,38.32,.25],[-12,37.25,.24],[-8,36.22,.31],[-4,35.36,.55],
    [0,34.60,1.04],[4,33.94,1.98],[8,33.31,3.36],[12,32.67,4.97]];
  const pos=[],colors=[],tone=new THREE.Color();
  function face(a,b,c,d,ink){
    tone.setHex(ink).convertSRGBToLinear();
    for(const [u,v,y] of [a,b,c,a,c,d]){
      const [x,z]=at(u,v);pos.push(x,y,z);colors.push(tone.r,tone.g,tone.b);
    }
  }
  const point=([u,v,base],t,inset=0)=>[u,v+.36*(1-t)*(1-t)+inset,base+(5.12-base)*t];
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    face(point(a,0,.13),point(b,0,.13),point(b,1,.13),point(a,1,.13),0x313d44);
    face(point(a,0),point(a,0,1.2),point(b,0,1.2),point(b,0),0x596267);
    for(const [lo,hi,ink] of [[0,.223,0x7d888e],[.23,.456,0x929ba0],
      [.463,.684,0xa2aaae],[.748,.856,0xb3bbbe],[.916,1,0xbbc3c7]]){
      face(point(a,lo),point(b,lo),point(b,hi),point(a,hi),ink);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  parent.add(new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
}

function dropOffMarkers(parent,band){
  // The ground-level March 2024 approach (CIHM0ogKEICAgIC91o6pHA)
  // shows slender grey markers between the taxi kerb and the shelter piers.
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#666e70';ctx.fillRect(0,0,128,256);
  ctx.fillStyle='#f0f1e9';ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.font='bold 45px "Microsoft JhengHei",sans-serif';
  [...'下客區'].forEach((letter,i)=>ctx.fillText(letter,64,62+i*54));
  const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;
  const painting=new THREE.MeshLambertMaterial({map:texture});
  painting.addEventListener('dispose',()=>texture.dispose());
  const positions=[],uv=[],indices=[];
  for(const [u,v] of [[8.8,24.24],[44,18.73]]){
    band([u,v-.26],[u,v+.26],.90,1.49,.16,0x626a6c);
    const start=positions.length/3;
    const left=at(u+.092,v+.245),right=at(u+.092,v-.245);
    for(const [[x,z],y] of [[left,.20],[right,.20],[right,1.58],[left,1.58]])positions.push(x,y,z);
    uv.push(0,0,1,0,1,1,0,1);
    indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  parent.add(new THREE.Mesh(geometry,painting));
}

// Ground only; the white structure overhead carries the vehicle deck.
// Keep the hall doors closed at the end of the visit.
export function c9LobbyFront({slab,panel,beam,P,tree,group}){
  function patch(corners,y,color,profile){
    const ring=corners.map(p=>at(...p));slab([...ring,ring[0]],y,color,profile);
  }
  const band=(a,b,y,h,d,c)=>panel(at(...a),at(...b),y,h,d,c);
  const finish=0xb3aaa0,stone=0xb0aaa1,metal=0xb6c0c0,glass=0x35444b;
  // June 2026, looking across Haibian Road (KzdK20cbUlN1NE6dlRMq0w).
  // The zebra reaches a paved landing beyond the ends of the platform rails.
  const {foot:rampStart,top,inside,outside}=c9NorthLanding;
  patch([[-67,-10.8],[rampStart,-10.8],[rampStart,-.25],[-67,-.25]],.14,0xb99a83);
  patch([[rampStart,outside],[top,outside],[top,inside],[rampStart,inside]],.14,0xaaaba5,
    p=>c9PlatformLift(c9Frame(...p)[0]));
  for(const v of [inside+.09,outside-.09]){
    const rail=(u,h)=>P(at(u,v),.14+c9PlatformLift(u)+h);
    for(const u of [rampStart+.25,rampStart+3.55,top-.21])beam(rail(u,0),rail(u,.92),.033,metal);
    beam(rail(rampStart+.25,.92),rail(top-.21,.92),.041,metal);
  }
  // Level crossing beyond the two platform ramps, aligned with the visible
  // break in the grass-track reserve. Retain the flangeway through the deck.
  for(const [low,high] of [[-10.5,-5.45],[.0,3.2]]){
    patch([[0,low],[7,low],[7,high],[0,high]],.14,0xb1aba1,p=>{
      const dx=p[0]-370.28,dz=p[1]+163.07;
      return .20*Math.max(0,Math.min(1,1-(dx*.89951+dz*.4369)/7));
    });
    patch([[7,low],[11.9,low],[11.9,high],[7,high]],.14,finish);
    const r=low<0?low-.09:high+.09;
    for(const u of [.5,3.5,6.5]){const q=at(u,r);beam(P(q,.14),P(q,1.06+.20*(1-u/7)),.034,metal);}
    beam(P(at(.4,r),1.25),P(at(6.7,r),1.07),.039,metal);
  }
  patch([[8.5,-8.9],[12.9,-8.9],[12.9,3.4],[8.5,3.4]],.142,0xad947b);
  for(const v of [-5.24,-3.80,-1.70,-.26]){
    band([8.5,v],[12.9,v],.144,.006,.115,0x575855);
    band([8.5,v],[12.9,v],.149,.008,.051,0xadb4b0);
  }
  const foot=[[8.4,2.9],[13,3],[12.8,5.1],[4.4,8.1],[-3.2,11.3],[-3.8,16.3],[-8.8,17.6],[-8.9,12],[-6,8.1],[2.5,4.9]];
  patch(foot,.142,stone);
  // The garden and the retaining edge bend away at the crossing. Leave the
  // wedge-shaped paved opening unobstructed on the SW side of the rails.
  const garden=[[-39,11.7],[-14,11.7],[-11.7,13],[-10.2,15.3],[-12,17],[-26,20.8],[-39,25.3]];
  patch(garden,.154,0x748653);
  for(let i=1;i<garden.length;i++)band(garden[i-1],garden[i],.19,.16,.17,0xaaa998);
  for(const [u,v] of [[-33,16.1],[-23.2,15.4],[21.4,5.4],[34.1,5.4]]){
    tree(...at(u,v),.61,.75);
  }
  patch([[14.1,3.9],[41,3.9],[41,7],[14.1,7.2]],.145,0x788951);
  for(const [u,v] of [[13.3,-7.45],[13.4,2.1]]){
    const post=at(u,v);
    beam(P(post,.14),P(post,1.72),.036,metal);
    band([u,v-.23],[u,v+.23],1.47,.43,.07,0x397293);
  }
  // Ground taxi lane follows the overhead curve. The zebra and the apron
  // connect on the same level. No connecting strip crosses the planted ends.
  const bays=[[-40,25.9,36.2,46.8],[-24,19.9,31.6,40.7],[-8,15.7,28.3,35.7],
    [6,11.7,24.4,34.1],[21,8.7,21.2,31.9],[38,7.9,18.9,27.5],[55,7.9,17.0,25.0]];
  const hall=group(...at(6,25));
  porticoFinishes(hall,bays);lowerMetalWing(hall);dropOffMarkers(hall,band);
  // Suspended across the covered apron beside the doors, March 2024
  // (CIHM0ogKEICAgIC91o7lJQ). One legible face looks southeast.
  const signU=24.8,signV=25.9;
  for(const v of [signV-1.43,signV+1.43])
    beam(P(at(signU,v),3.83),P(at(signU,v),5.08),.034,0x383c3c);
  band([signU,signV-1.85],[signU,signV+1.85],3.34,.99,.14,0x303636);
  const board=document.createElement('canvas');board.width=768;board.height=192;
  const ctx=board.getContext('2d');
  ctx.fillStyle='#343939';ctx.fillRect(0,0,768,192);
  ctx.fillStyle='#f4f3ea';ctx.font='bold 44px sans-serif';
  ctx.fillText('← 大客車臨停區',22,62);
  ctx.font='23px sans-serif';ctx.fillText('Bus Temporary Parking Area',77,93);
  ctx.font='32px sans-serif';ctx.fillText('小客車接送　B1、B2 停車場',78,155);
  const ink=new THREE.CanvasTexture(board);ink.encoding=THREE.sRGBEncoding;
  const print=new THREE.MeshLambertMaterial({map:ink});
  print.addEventListener('dispose',()=>ink.dispose());
  const faceplate=new THREE.Mesh(new THREE.PlaneGeometry(3.66,.95),print);
  const [bx,bz]=at(signU+.078,signV);
  faceplate.position.set(bx,3.34,bz);faceplate.rotation.y=Math.atan2(.89951,.4369);
  hall.add(faceplate);
  for(let i=1;i<bays.length;i++){
    const [a,far,near]=bays[i-1],[b,f,n]=bays[i];
    patch([[a,far],[b,f],[b,n],[a,near]],.092,0x727573);
    for(const t of [.24,.76]){
      const light=at(a+(b-a)*t,near+(n-near)*t+2.5);
      beam(P(light,5.005),P(light,5.075),.125,0x777f83);
      beam(P(light,4.990),P(light,5.019),.090,0xeeeada);
    }
    band([a,near],[b,n],.135,.019,.12,0xdfb34c);
    if(a!==-8)band([a+.6,(near+far)/2],[a+3.2,(near+far)/2-.52],.099,.009,.12,0xe5e2d8);
    const corners=[[a,far-2.3],[b,f-2.3],[b,n+1.7],[a,near+1.7]];
    patch(corners,5.35,0xbebfb9);
    for(const [s,t] of [[far-2.3,f-2.3],[near+1.7,n+1.7]])band([a,s],[b,t],5.78,.86,.27,0xc3c2b9);
    for(const side of [0,1]){
      const pos=side?near+.65:far-1.22,top=side?near+1.45:far-2.05;
      if(a!==-8){ // this bay is the marked crossing, between structural bents
        beam(P(at(a,pos),.13),P(at(a+.55,top),4.35),.48,0xc3c5c0,.55);
        for(const shift of [-.61,.61])beam(P(at(a+.48,top),4.25),P(at(a+.48+shift,top),5.34),.46,0xcdcec8);
      }
    }
  }
  for(let i=0;i<11;i++){
    const t=i/11,u=-5.9+2.8*t,v=15.6+10.7*t;
    patch([[u-1.64,v+.41],[u+1.64,v-.41],[u+1.77,v+.11],[u-1.51,v+.93]],.15,0xeae8dc);
  }
  // The glass entrance and round silver column are visible on the hall side
  // of the covered grey forecourt. Recess the doors behind the walking end.
  const face=(a,b,y,h,d,color,offset=0)=>band([a,glassFace(a)+offset],[b,glassFace(b)+offset],y,h,d,color);
  for(let u=3;u<53;u+=2.5){
    face(u,u+2.5,2.21,4.22,.095,glass);
    face(u,u+.066,2.19,4.14,.12,metal,-.08);
    face(u+.07,u+2.49,1.83,.64,.045,u%5===3?0x4f6062:0x47595c,-.065);
  }
  face(3,53,2.83,.075,.14,metal,-.08);
  face(3,53,.29,.21,.12,0x454b4e,-.07);
  for(const u of [16.6,17.8,19,27,28.2,29.4]){
    face(u-.038,u+.038,1.4,2.49,.15,metal,-.11);
  }
  for(const u of [16.6,27]){
    face(u,u+2.4,2.63,.10,.18,metal,-.11);
    for(const center of [u+1.03,u+1.34])face(center-.027,center+.027,1.16,.44,.09,metal,-.16);
    face(u+.10,u+2.32,1.36,.045,.06,0xb6bfbc,-.14);
    face(u-.2,u+2.6,3.08,.065,.35,0xefead7,-.25);
  }
  beam(P(at(12.8,glassFace(12.8)-.28),.14),P(at(12.8,glassFace(12.8)-.28),5.25),.85,0xaab0ae);
  face(3,33,4.48,.24,1.22,0x9da6a5);
}
