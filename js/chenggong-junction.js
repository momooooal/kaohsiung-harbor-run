// Shidai Blvd looking north. Metres along the WEST walk, positive towards
// the railway. July 2026 BH0xoAq8sqRppV9i0CIqcQ / 0L7rCgAEuv4Yi9pOEfdweg,
// June J2rvPLK7vW4qtAtn_Eu-lA / IXwOEimXXhZYcO4Xxw5sOg. Heights, materials
// and tree spacing are visual estimates, independent of the route/GPX.
import {first,second,north,south,levelAt} from './chenggong-path.js';
import {streetPalms} from './street-palms.js';
import {groundRails} from '../data/chenggong-south.js';

const at=(s,r=0)=>s<first.lengthM?first(s,r):second(s-first.lengthM,r);
export function shidaiGround(quad,strip,finish,materials){
  const band=(a,b,l,r,y,type,line=at)=>quad(line(a,l),line(a,r),line(b,l),line(b,r),y,type);
  finish('railPanel','concrete_pavement_02.jpg',0xe6cec0);
  finish('railRust',null,0x815d47);
  finish('cycleCrossing','asphalt_02.jpg',0xe2e4e5);
  finish('shidaiTile','concrete_pavement_02.jpg',0xdcdedc);
  // Cut turf between the rail heads, with duller strips next to the metal.
  const turf=materials.get('tramLawn');
  if(turf){
    turf.customProgramCacheKey=()=>'chenggong-rail-grass';
    turf.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec2 rel=vUv*5.-vec2(1518.85,1618.70);
        vec2 m=mat2(.940,-.341,-.341,-.940)*rel;
        float blades=dot(diffuseColor.rgb/max(diffuse,vec3(.001)),vec3(.24,.66,.10));
        float coarse=.07*sin(m.y*1.23+sin(m.x*4.91))+.035*cos(dot(m,vec2(1.3,2.52)));
        float west=abs(abs(m.x)-1.83);
        float wear=1.-smoothstep(.08,.37,abs(west-.72));
        diffuseColor.rgb=mix(vec3(.112,.147,.035),vec3(.134,.097,.048),.76*wear)
          *(.51+min(blades*1.74,.95)+coarse);
      `);
    };
  }
  const plaza=materials.get('shidaiTile');
  plaza.customProgramCacheKey=()=>'shidai-grid';
  plaza.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 d=vUv*5.-vec2(1513.922,1620.405);
      vec2 grid=mat2(.940,-.341,-.341,-.940)*d;
      vec2 cell=grid/.41;
      vec2 aa=fwidth(cell);
      vec2 inset=abs(fract(cell/4.)-.5);
      float block=step(max(inset.x,inset.y),.263);
      vec2 seam=smoothstep(.475-aa*.35,.5+aa*.4,abs(fract(cell)-.5));
      float stone=fract(sin(dot(mod(floor(cell),61.),vec2(53.72,19.88)))*251.2);
      float grain=dot(diffuseColor.rgb,vec3(.27,.59,.14));
      float nearGrid=1.-smoothstep(.23,.86,max(aa.x,aa.y));
      float contrast=1.-smoothstep(.5,1.9,max(aa.x,aa.y));
      diffuseColor.rgb=vec3(.348,.349,.34)*(.75+.68*grain)
        *(1.+nearGrid*(.14*(stone-.5)-.35*max(seam.x,seam.y))-.36*block*contrast);
    `);
  };
  // The cycle crossing and pedestrian plaza are separate. The dark
  // surface follows the existing ramp exactly, including its first 3 m.
  band(-11.45,0,-1.54,1.53,.073,'cycleCrossing');
  for(const [a,b] of [[-11.45,0],[0,3],[3,19]]){
    const h=([x,z])=>levelAt(first,first.along(x,z))+.009;
    for(const r of [-1.4,1.32])band(a,b,r,r+.095,h,'line');
  }
  band(1.5,19,-13.9,-1.54,.091,'shidaiTile');
  band(19,192.9,-9.45,-1.3,.091,'shidaiTile');
  band(19,192.9,-9.68,-9.45,.093,'slabs');
  band(19,192.9,-1.31,-1.12,.096,'slabs');
  band(1.5,19,-33,-13.9,.071,'shidaiTile');
  band(19,28,-33,-9.45,.074,'shidaiTile');
  // Taper back to the service drive west of the running line.
  quad(at(182,-9.68),at(182,-11.7),at(193,-9.68),at(193,-14),.082,'shidaiTile');
  band(194,201.45,-14.12,-3.2,.076,'road');
  // White bike stencil, parallel edge paint and a transverse stop bar.
  const mark=(ps,w=.058)=>strip(ps.map(([s,r])=>at(s,r)),w,'line',.111);
  for(const centre of [5.6,6.77]){
    const wheel=Array.from({length:21},(_,i)=>[centre+.354*Math.sin(i*Math.PI/10),.328*Math.cos(i*Math.PI/10)]);
    mark(wheel);
  }
  mark([[5.6,0],[5.99,-.61],[6.13,0],[5.6,0],[6.57,-.57],[6.13,0]]);
  mark([[6.77,0],[6.47,-.76],[6.63,-.75]]);
  mark([[5.85,-.62],[6.16,-.62]],.085);
  band(15.6,15.9,-1.36,1.37,.108,'line');
  // The level crossing uses rust-stained inserts between the four
  // steel heads. Follow the rail survey, not the centre of the footway.
  band(-11.3,17,1.73,9.14,.081,'railPanel');
  for(const r of [1.59,9.14])band(-11.3,16.9,r,r+.16,.09,'yellow');
  for(let s=-10.4;s<17;s+=2.65)band(s,s+.024,1.74,9.14,.084,'railRust');
  for(const line of groundRails){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],sa=first.along(...a),sb=first.along(...b);
      if(Math.max(sa,sb)<-13||Math.min(sa,sb)>340)continue;
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const edge=(p,w)=>[p[0]-(b[1]-a[1])*w/len,p[1]+(b[0]-a[0])*w/len];
      for(const sign of [-1,1]){
        const u=sign*.72;
        quad(edge(a,u-.119),edge(a,u+.119),edge(b,u-.119),edge(b,u+.119),.086,'railRust');
      }
    }
  }
  // Fill the actual verges between separately surveyed carriageways.
  for(const [a,b] of [[17,190],[205,329]]){
    band(a,b,1.65,12.47,.075,'tramLawn');
    band(a,b,14.53,16.7,.056,'road');
  }
  band(18,62,13,15.75,.055,'road',north);
  band(-10.9,23,9.3,16,.059,'road');
  band(-11.1,1.5,-13.9,-1.54,.061,'road');
  band(1.5,19,-1.65,-1.54,.098,'slabs');
  // Zebra facing the Dream Mall lot. Keep it off the rails.
  for(let r=13.7;r<34.6;r+=1.06)band(12.9,17.2,r,r+.49,.081,'line');
  band(18.9,19.27,14.5,23.83,.077,'line');
  for(const r of [15.7,19.2,22.5]){
    band(21.55,27.2,r-.095,r+.095,.079,'line');
    for(const sign of [-1,1])strip([at(22.1,r),at(23.9,r+sign*.47)],.18,'line',.08);
  }
  for(const [a,b] of [[20,154],[170,188],[210,319]]){
    band(a,b,14.96,15.07,.066,'line');
    band(a,b,34.73,34.91,.084,'parkCurbRed');
  }
}

const silver=0x99a6a7,iron=0x49575b,black=0x232a2c,amber=0xe7ae41;
export function shidaiObjects({nearby,key,group,tree,beam,panel,P}){
  if(!nearby.has(key(...south)))return;
  const post=(s,r,y,h,w,c)=>beam(P(at(s,r),y),P(at(s,r),h),w,c);
  const run=(a,b,r,y,h,w,c)=>panel(at(a,r),at(b,r),y,h,w,c);
  const across=(s,a,b,y,h,w,c)=>panel(at(s,a),at(s,b),y,h,w,c);
  const stripe=(s,r,h)=>{
    post(s,r,.09,h,.095,silver);
    post(s,r,.11,.36,.184,iron);
    for(let j=0;j<7;j++)post(s,r,.36+j*.16,.52+j*.16,.115,j%2?black:amber);
  };
  function signal(s,r,arm){
    stripe(s,r,7.02);
    beam(P(at(s,r),6.14),P(at(s,r+arm),6.14),.069,iron);
    beam(P(at(s,r),5.28),P(at(s,r+arm*.45),6.14),.043,iron);
    beam(P(at(s,r),6.91),P(at(s,r+arm*.89),6.18),.013,iron);
    const tip=r+arm-.58;
    across(s,tip-.77,tip+.77,5.76,.48,.28,black);
    for(let i=0;i<4;i++){
      const x=tip-.54+i*.36;
      beam(P(at(s-.12,x),5.76),P(at(s-.28,x),5.76),.148,0x162022);
      beam(P(at(s-.28,x),5.76),P(at(s-.299,x),5.76),.113,i?0x374446:0xe14721);
    }
    run(s-.24,s-.06,r,2.89,.61,.44,black);
    // Pedestrian silhouette on the small signal face.
    post(s-.26,r,2.92,3.02,.044,0xe44335);
    for(const sign of [-1,1]){
      beam(P(at(s-.26,r),2.92),P(at(s-.26,r+.086*sign),2.84),.022,0xe44335);
      beam(P(at(s-.26,r),2.88),P(at(s-.26,r+.047*sign),2.73),.027,0xe44335);
    }
  }
  signal(19.92,-3.31,4.27);
  signal(18.31,11.96,4.35);
  // Faces point south towards the crossing. Keep text on the fixtures
  // instead of floating labels that follow the camera.
  function signFace(s,r,h,w,height,bg,zh,en){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=160;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.fillStyle=bg;ctx.fillRect(0,0,512,160);
    ctx.strokeStyle='#edece2';ctx.lineWidth=5;ctx.strokeRect(5,5,502,150);
    ctx.fillStyle='#fff';ctx.textAlign='center';
    ctx.font='bold 76px sans-serif';ctx.fillText(zh,256,en?88:106,478);
    if(en){ctx.font='bold 45px sans-serif';ctx.fillText(en,256,138,460);}
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const mat=new THREE.MeshBasicMaterial({map,toneMapped:false});
    mat.addEventListener('dispose',()=>map.dispose());
    const face=new THREE.Mesh(new THREE.PlaneGeometry(w,height),mat);
    face.position.copy(P(at(s,r),h));face.lookAt(P(at(s-1,r),h));
    group(...at(s,r)).add(face);
  }
  across(18.31,13.39,16.1,5.04,.85,.086,iron);
  for(const r of [13.76,15.67])post(18.31,r,5.39,5.65,.025,silver);
  signFace(18.25,14.74,5.04,2.68,.83,'#196148','時代大道 →','Shidai Blvd.');
  // Island on the plaza edge. The boxes and rail guards do not project
  // into either the track envelope or the movement corridor.
  run(18.53,21.36,-3.34,.153,.137,1.24,0xabab9d);
  for(const r of [-3.92,-2.76]){
    for(const y of [.47,1.13])run(18.61,21.26,r,y,.058,.061,iron);
    for(let i=0;i<=8;i++){
      const d=18.61+i*.33;
      post(d,r,.21,1.14,.024,i%2?amber:iron);
      if(i<8)beam(P(at(d,r),.48),P(at(d+.33,r),1.12),.017,i%2?iron:amber);
    }
  }
  for(const r of [1.51,10.52]){
    post(19.48,r,.085,1.32,.078,0x3e4b45);
    run(19.33,19.62,r,1.25,.109,.42,iron);
    run(19.32,19.62,r,.19,.2,.34,0x8c8b7e);
    for(const s of [14.45,16.25]){
      post(s,r,.09,.73,.04,0xbd6b3f);
      for(const h of [.39,.54])post(s,r,h,h+.092,.042,0xe1d8b8);
    }
  }
  run(17.53,18.42,10.05,.825,1.46,.69,0x215947);
  run(17.48,18.49,10.05,1.58,.078,.74,0x839789);
  for(const h of [.48,.56,.64])run(17.64,18.27,9.694,h,.029,.022,0x1a3829);
  for(const [s,r] of [[23.78,1.53],[186,2.05],[205,11.6]]){
    stripe(s,r,3.97);
    run(s-.27,s-.08,r,3.46,1.13,.29,black);
    for(let k=0;k<3;k++)beam(P(at(s-.24,r),3.1+.32*k),P(at(s-.37,r),3.1+.32*k),.105,k===2?0xce7533:0x233534);
  }
  // Stationary props, outside the travelling lanes. The forklift and
  // canvas-covered compound are details of the July view, not route alerts.
  function wheels(s,r,spacing,gauge,radius){
    for(const d of [-1,1])for(const side of [-1,1]){
      const x=s+spacing*d,z=r+gauge*side;
      const axle=offset=>P(at(x,z+side*offset),.09+radius);
      beam(axle(-.124),axle(.124),radius,0x262827);
      beam(axle(.12),axle(.14),radius*.53,0x94999b);
    }
  }
  const orange=0xc97435;
  wheels(6.1,-12.66,.84,.58,.35);
  run(4.88,7.35,-12.66,.65,.51,1.09,0x283032);
  run(4.75,7.18,-12.66,.921,.45,1.27,orange);
  run(4.72,5.33,-12.66,1.24,.27,1.16,0x314a50);
  run(5.6,6.17,-12.66,1.22,.21,.79,black);
  run(5.58,5.77,-12.66,1.52,.52,.75,black);
  run(5.24,6.84,-12.66,2.39,.11,1.38,orange);
  for(const sign of [-1,1]){
    const r=-12.66+sign*.56;
    for(const s of [5.32,6.73])post(s,r,1.09,2.39,.043,iron);
    run(7.19,7.32,r,.95,1.48,.16,black);
    run(7.24,7.41,r,2.08,1.15,.16,black);
    run(7.31,8.42,r,.2,.087,.13,iron);
  }
  across(7.31,-13.29,-12.03,2.57,.14,.21,black);
  // Sparse parked vehicles set back in the two marked rows, aligned
  // with the bay stripes. Leave the gate and bus shelters clear.
  for(const [s,start,count] of [[95.4,49,4],[107.5,52.2,3],[122.6,45.8,5]]){
    for(let i=0;i<count;i++){
      const r=start+i*3.2,ink=[0xd4d5d1,0x485a68,0x989c99,0xeceadf,0x535459][i];
      wheels(s,r,1.27,.756,.29);
      run(s-2.08,s+2.08,r,.69,.61,1.75,ink);
      run(s-1.12,s+1.48,r,1.19,.58,1.57,0x354651);
      run(s-.85,s+1.29,r,1.52,.106,1.49,ink);
      for(const side of [-1,1]){
        const z=r+side*.76;
        beam(P(at(s-1.34,z),.97),P(at(s-.81,z),1.52),.072,ink);
        run(s-.01,s+.11,z,1.21,.55,.08,0x262f34);
        run(s-2.15,s-2.08,r+side*.58,.82,.17,.39,0xd8dacf);
        run(s+2.08,s+2.15,r+side*.58,.82,.17,.39,0xb43835);
      }
    }
  }
  // Low planted edges and the frontage across the tram. The east lot
  // remains open behind the first row, including the gate at the north.
  // Tent roofs in the July view: a ridged white canopy west of the
  // footway, three peaked bays on the opposite frontage. No path blockers.
  function canopy(s,r,span,depth,h,top,ridge=0){
    const a=span/2,b=depth/2;
    const v=(u,x,y)=>P(at(s+u,r+x),y).toArray();
    const A=v(-a,-b,h),B=v(a,-b,h),C=v(a,b,h),D=v(-a,b,h);
    const L=v(-ridge,0,top),R=v(ridge,0,top);
    const faces=[A,B,R, B,C,R, C,D,L, D,A,L];
    if(ridge)faces.push(A,R,L,C,L,R);
    const shape=new THREE.BufferGeometry();
    shape.setAttribute('position',new THREE.Float32BufferAttribute(faces.flat(),3));
    shape.computeVertexNormals();
    const mat=new THREE.MeshLambertMaterial({color:0xe1dfd8,side:THREE.DoubleSide});
    const roof=new THREE.Mesh(shape,mat);roof.castShadow=true;
    group(...at(s,r)).add(roof);
  }
  canopy(13.6,-17,12,11,2.57,4.35,5.3);
  for(const r of [-22.3,-11.7]){
    run(7.6,19.6,r,2.47,.23,.094,0xe8dfcf);
    for(const s of [7.85,13.6,19.35])post(s,r,.08,2.62,.051,silver);
  }
  run(8.1,19,-12.4,.98,1.8,.21,0x793e34);
  across(21,-12.6,-10.4,2.48,.85,.2,black);
  for(const r of [-12.3,-10.7])post(21,r,.09,2.3,.06,iron);
  signFace(20.87,-11.5,2.48,2.16,.78,'#243544','205');
  for(let i=0;i<8;i++){
    const s=7.6+2.05*i;
    run(s,s+2,-10.55,.44,.65,.065,i%2?0x277aa3:0x326895);
    post(s,-10.55,.09,1.39,.03,silver);
    if(i<7)run(s,s+2.05,-10.55,1.39,.05,.05,silver);
    const r=-9.95;
    run(s-.19,s+.19,r,.125,.077,.41,0x4e4c48);
    for(let k=0;k<5;k++)post(s,r,.16+.118*k,.278+.118*k,.163-.029*k,k===3?0xd9ddd6:0xd34b2a);
  }
  const palms=streetPalms({key,group,beam,P},'時代大道北側棕櫚');
  for(const [s,r,h] of [[43,40.2,4.25],[48,42,5.9],[54,42,5.2],[86,42,4.62]])palms.add(at(s,r),h);
  palms.finish();
  for(const [s,span] of [[21,11],[32,11],[43,10]]){
    const x=43.7;
    run(s-5,s+span-5,x,1.72,3.25,.23,0x4d3932);
    for(let k=0;k<=4;k++)post(s-5+span*k/4,x-.19,.09,3.53,.064,0x615450);
    canopy(s+span*.5-5,48,span,10,3.45,5.16);
    run(s-5,s+span-5,x,3.35,.36,.57,0xf1eee6);
  }
  for(let i=0;i<10;i++){
    const s=28+i*.61;
    for(const dir of [-1,1])beam(P(at(s,40),.115),P(at(s+.61*dir,40),1.31),.043,amber);
  }
  for(const [a,b] of [[27,60],[69,84],[104,118],[177,187],[216,225],[285,312]]){
    for(let s=a;s<b;s+=4.6)tree(...at(s,39.1),.33+.08*Math.sin(s),1.42,.38,.5,true);
  }
  // The west parcel is open lawn, not a second carriageway. Colour
  // breaks on the distant hoarding and a low edge towards the plaza.
  const colours=[0x628aab,0x9ccee0,0x439e9c,0xdc9475,0xba6b7f,0xd7b765];
  for(const [a,b,r] of [[12,187,-46],[206,287,-67]]){
    for(let s=a,i=0;s<b;s+=8,i++){
      run(s,Math.min(b,s+8),r,1.44,2.76,.18,colours[i%6]);
      post(s,r+.088,.035,2.82,.054,silver);
    }
    run(a,b,r,2.85,.09,.22,0xd8daca);
  }
  for(const [a,b] of [[31,78],[85,143],[148,181]]){
    run(a,b,-12.48,.63,.059,.056,0x778771);
    for(let s=a;s<=b;s+=3.4)post(s,-12.48,.014,.81,.044,0x7c8069);
  }
}
