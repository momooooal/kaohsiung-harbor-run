import {o1Nodes as N,o1World,o1Yaw,o1TreadCount,o1Belts} from './o1-layout.js?v=dock2';
import {stationLockers} from '../data/station-lockers.js';

// Public spaces only. The O1 station plan gives the gates, platform and exits;
// dimensions and local offsets within each lobby are illustrative. Cabinet
// counts come from the same inventory as the map, not from the wall lengths.
// References: the O1-floor plan at trtc.traffictw.com/station/O1, the
// entrance + platform in TclxXp9cGlI, Taiwan66 panorama 30, the O1-2 gate
// photo "Ticket barriers to Exit 2, Sizihwan Station 20090831", the public
// passage on mobile01.com/topicdetail.php?f=37&t=2445633 and KRTC O1 stores.
// See also KRTC station plan 71b56722a4654c95ad24e82e35754492, the July
// 2024 reverse views at terence0105.pixnet.net/blog/posts/4041024482 and
// gv47M9LhFcU (07:03–07:31) and exit 1 in hUkWiujJslo (00:31–00:33).
// Unsurveyed offsets are indicative.
const PI=Math.PI, H=PI/2, white=0xeae8e0, steel=0xa8afb0, dark=0x505658;
const black=0x21282d, amber=0xf4c334, light=0xfffbed, blue=0x1e5671;

export function createO1Interior(scene,paints=null){
  const group=new THREE.Group(),cameraObstacles=[];
  group.visible=!paints;
  group.name='O1 哈瑪星站 · 月台與穿堂';
  group.userData.metroShell=true;
  group.position.set(...o1World([0,0,0]));group.rotation.y=o1Yaw;
  scene.add(group);
  const cube=new THREE.BoxGeometry(),bar=new THREE.CylinderGeometry(1,1,1,10);
  const matte=new THREE.MeshLambertMaterial(), glow=new THREE.MeshBasicMaterial({toneMapped:false});
  const glazing=new THREE.MeshBasicMaterial({transparent:true,opacity:.28,depthWrite:false});
  // The enclosed levels receive diffuse light from the ceiling fittings.
  // Use fragment height, independent of the camera and the current route:
  // the street, lower flight and concourse can all be in the same frame.
  function stationLight(shader){
    const varying='varying float o1Height;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 pointO1=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        pointO1=instanceMatrix*pointO1;
      #endif
      o1Height=(modelMatrix*pointO1).y;
      #include <project_vertex>`);
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <aomap_fragment>',`
      float enclosed=1.-smoothstep(-3.8,.6,o1Height);
      reflectedLight.directDiffuse*=1.-.74*enclosed;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.12,.132,.14)*enclosed;
      #include <aomap_fragment>`);
  }
  matte.onBeforeCompile=stationLight;
  const parts=new Map(),textures=new Map(),obj=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);
  // Retain component identity through batching for the equipment audit.
  let owner='';
  function record(geometry,color,block=false,material=matte){
    obj.updateMatrix();
    const key=[geometry.id,material.id,block].join('/');
    if(!parts.has(key))parts.set(key,{geometry,material,block,items:[]});
    parts.get(key).items.push([obj.matrix.clone(),new THREE.Color(color).convertSRGBToLinear(),owner]);
  }
  function box(x,y,z,w,h,d,c,block=false,material=matte,yaw=0){
    obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);obj.scale.set(w,h,d);
    record(cube,c,block,material);
  }
  function rod(a,b,r,c,material=matte){
    const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b);
    obj.position.copy(p).lerp(q,.5);obj.scale.set(r,p.distanceTo(q),r);
    obj.quaternion.setFromUnitVectors(up,q.sub(p).normalize());
    record(bar,c,false,material);
  }
  function texture(key,w,h,draw,tiled=false){
    if(textures.has(key))return textures.get(key);
    const canvas=document.createElement('canvas');
    const map=new THREE.CanvasTexture(canvas);
    const paint=()=>{
      // Allocate one backing store per step. These static signs are
      // uploaded to WebGL once; they do not need a second GPU surface.
      canvas.width=w;canvas.height=h;
      draw(canvas.getContext('2d',{willReadFrequently:true}),w,h);
      map.needsUpdate=true;
    };
    if(paints)paints.push(paint);
    else paint();
    if(tiled)map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.encoding=THREE.sRGBEncoding;map.anisotropy=4;
    const mat=tiled?new THREE.MeshLambertMaterial({map}):
      new THREE.MeshBasicMaterial({map,toneMapped:false});
    if(tiled)mat.onBeforeCompile=stationLight;
    textures.set(key,mat);
    return mat;
  }
  const plane=new THREE.PlaneGeometry();
  // Soft contact darkening around cabinets and machines, batched
  // without real-time shadow maps (important on phone GPUs).
  const shade=texture('shadow',128,128,(ctx,w,h)=>{
    ctx.shadowColor='#151115';ctx.shadowBlur=11;
    ctx.fillStyle='#151115';ctx.fillRect(14,18,w-28,h-36);
  });
  shade.transparent=true;shade.depthWrite=false;shade.opacity=.31;
  function shadow(x,z,w,d,yaw=0,y=0){
    obj.position.set(x,y+.023,z);obj.rotation.set(-H,yaw,0,'YXZ');
    obj.scale.set(w*1.25,d*1.42,1);record(plane,0xffffff,false,shade);
  }
  function panel(x,y,z,w,h,yaw,cn,en='',bg='#ffdf47',ink='#272825'){
    const width=w<.3?128:512,height=Math.max(76,Math.round(width*h/w));
    const mat=texture([cn,en,ink,bg,height].join('|'),width,height,(ctx,W,J)=>{
      ctx.fillStyle=bg;ctx.fillRect(0,0,W,J);ctx.fillStyle=ink;
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+J*(en ? .49 : .68)+'px "Microsoft JhengHei", sans-serif';
      ctx.fillText(cn,W/2,J*(en ? .36 : .51),W*.93);
      if(en){
        ctx.font='bold '+J*.26+'px Arial,sans-serif';
        ctx.fillText(en,W/2,J*.78,W*.92);
      }
    });
    const mesh=new THREE.Mesh(plane,mat);
    mesh.userData.o1Owner=owner;
    mesh.position.set(x,y,z);mesh.scale.set(w,h,1);mesh.rotation.y=yaw;group.add(mesh);
  }
  function local(x0,y0,z0,yaw){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const pos=(x,y,z)=>[x0+x*c+z*s,y0+y,z0-x*s+z*c];
    return {
      pos,
      box:(x,y,z,w,h,d,color,block,mat)=>box(...pos(x,y,z),w,h,d,color,block,mat,yaw),
      sign:(x,y,z,w,h,cn,en,bg,ink)=>panel(...pos(x,y,z),w,h,yaw,cn,en,bg,ink),
      rail:(a,b,r,color)=>rod(pos(...a),pos(...b),r,color)
    };
  }
  function overhead(x,y,z,yaw,w,cn,en,bg,ink){
    const f=local(x,y,z,yaw);
    f.box(0,2.93,0,w+.08,.54,.108,black);
    for(const k of [-.39,.39])f.box(k*w,3.56,0,.024,.72,.024,black);
    f.sign(0,2.93,.058,w,.47,cn,en,bg,ink);
  }
  // Tiling the stone and perforated aluminium reduces both geometry and
  // shimmer at a distance. Texture coordinates stay aligned across stair cuts.
  const tile=texture('stone',512,512,(ctx,w,h)=>{
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      ctx.fillStyle=['#a4a5a4','#a7a6a2','#a6a6a6','#adaaa6'][(i*7+j*13+i*j)%4];
      ctx.fillRect(64*i,64*j,64,64);
      ctx.strokeStyle='#898889';ctx.lineWidth=1.3;ctx.strokeRect(64*i,64*j,64,64);
    }
    for(let first=0;first<20000;first+=1000){
      const grain=()=>{
        for(let i=first;i<first+1000;i++){
          ctx.fillStyle=i%2?'#48474624':'#faf8f43a';
          ctx.fillRect(i*311.744%w,(i*i*7.43)%h,1.8,1.75);
        }
      };
      if(paints)paints.push(grain);
      else grain();
    }
  },true);
  const roof=texture('roof',256,256,(ctx,w,h)=>{
    ctx.fillStyle='#b5b5ac';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#a49f98';for(let i=0;i<w;i+=4)ctx.fillRect(i,0,1,h);
    ctx.fillStyle='#808080';for(let i=0;i<w;i+=128){ctx.fillRect(i,0,1,h);ctx.fillRect(0,i,w,1);}
  },true);
  // 26 October locker-area photo: broad blue-grey floor bands and bronze
  // ceiling squares, in contrast to the long silver platform soffit.
  const bronze=texture('lobby',512,512,(ctx,w,h)=>{
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      ctx.fillStyle=['#b9b5ae','#ab9c86','#baa887','#c3b6a1','#bfb8ae','#b4b1ae','#adaba8','#bfbbb8'][j];
      ctx.fillRect(i*64,j*64,64,64);
      ctx.strokeStyle='#807970';ctx.strokeRect(i*64,j*64,64,64);
      ctx.fillStyle='#d2cac2';ctx.fillRect(i*64+1,j*64+1,62,1);
      if(i===5&&j===4){
        ctx.fillStyle='#686967';
        for(let k=0;k<13;k++)ctx.fillRect(i*64+5,j*64+5+k*4,54,3);
      }
    }
  },true);
  const slabs=[];
  function surface(x0,x1,z0,z1,y,ceiling=false){
    const w=x1-x0,d=z1-z0;
    if(w<.01||d<.01)return;
    const geo=new THREE.PlaneGeometry(w,d),uv=geo.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,(x0+uv.getX(i)*w)/4.8,((ceiling?z0:-z1)+uv.getY(i)*d)/4.8);
    slabs.push(geo);
    const mesh=new THREE.Mesh(geo,ceiling?(y>0?bronze:roof):tile);
    mesh.position.set((x0+x1)/2,y,(z0+z1)/2);mesh.rotation.x=ceiling?H:-H;group.add(mesh);
  }
  function wall(x0,z0,x1,z1,y=0,h=3.86,colour=0xd6d8d6){
    owner='wall';
    const w=Math.hypot(x1-x0,z1-z0),f=local((x0+x1)/2,y,(z0+z1)/2,Math.atan2(z0-z1,x1-x0));
    f.box(0,h/2,0,w,h,.18,colour,true);
    f.box(0,.28,0,w,.56,.208,0x676b6d);
    f.box(0,.57,0,w,.04,.212,steel);
    for(let i=.9;i<w;i+=1.2)f.box(i-w/2,h/2+.29,0,.015,h-.58,.195,0xaca9a3);
    f.box(0,h-.16,0,w,.3,.205,0x949896);
    f.box(0,1.65,0,w,.013,.189,0xb9b9b9);
    f.box(0,2.76,0,w,.013,.189,0xb9b9b9);
    f.box(0,.024,0,w,.048,.226,0x41484c);
    owner='';
  }
  function lamps(x0,x1,y,z){
    for(let x=x0+1.5;x<x1-.6;x+=3.6){
      box(x,y+3.73,z,1.64,.095,.4,dark);
      for(const k of [-.094,.094])box(x,y+3.66,z+k,1.55,.05,.154,light,false,glow);
    }
  }
  function tactile(x,z,x2,z2,y=0){
    const d=Math.hypot(x2-x,z2-z),f=local((x2+x)/2,y,(z2+z)/2,Math.atan2(z-z2,x2-x));
    f.box(0,.007,0,d,.012,.32,0xd5b35e);
    for(let k=-2;k<=2;k++)f.box(0,.017,k*.058,d,.015,.021,0xefcd77);
    for(let k=.3;k<d;k+=.3)f.box(k-d/2,.021,0,.012,.01,.32,0xb99954);
  }
  function band(x0,x1,z,y=0,w=.23){
    box((x0+x1)/2,y+.005,z,x1-x0,.008,w,0x75777a);
  }
  const cars={};
  // The two real shafts are independent. The western car is through-entry,
  // the paid-side car opens towards the same aisle on both levels.
  function elevator(key,lower,upper,yaw){
    owner=key+'Lift';
    const [x,y,z]=lower,travel=upper[1]-y;
    const f=local(x,y,z,yaw),width=2.64;
    const car=new THREE.Group();car.position.set(x,y,z);car.rotation.y=yaw;group.add(car);
    const doors=[];
    function part(parent,x,y,z,w,h,d,colour,material=matte){
      const m=new THREE.Mesh(cube,material.clone());
      m.material.color.set(colour).convertSRGBToLinear();m.position.set(x,y,z);m.scale.set(w,h,d);
      m.userData.o1Owner=owner;parent.add(m);return m;
    }
    part(car,0,-.059,0,width,.12,2.46,0x838d92);
    part(car,0,2.53,0,width,.11,2.46,0xf6f1d9,glow);
    for(const dir of [-1,1]){
      f.box(dir*1.31,(travel+2.8)/2,0,.08,travel+2.8,2.62,0x7ba2a9,true,glazing);
      for(const k of [-1,1])f.box(dir*1.27,(travel+2.8)/2,k*1.26,.11,travel+2.8,.11,steel);
      part(car,dir*1.21,1,0,.052,.058,2.26,steel);
      part(car,dir*1.21,2.36,0,.05,.08,2.31,dark);
    }
    for(const [level,dy] of [[0,0],[1,travel]]){
      const side=key==='west'&&!level?-1:1;
      const door=local(...f.pos(0,dy,side*1.28),yaw+(side<0?PI:0));
      door.box(0,2.58,0,width,.42,.14,blue,true);
      door.sign(0,2.58,.08,2.5,.35,key==='west'?'1 號出口電梯':'月台電梯',level?'Down':'Up','#214c64','#fff');
      for(const dir of [-1,1]){
        door.box(dir*1.12,1.18,0,.35,2.38,.14,steel,true);
        // Two staggered panels per side telescope within the shaft.
        // A single wide sheet would travel through the side jamb.
        for(const i of [0,1]){
          const start=.235+.47*i,track=-.109-.065*i;
          const leaf=part(group,...door.pos(dir*start,1.18,track),.47,2.36,.045,0x83bac2,glazing);
          leaf.rotation.y=yaw;leaf.userData.o1Owner=owner+'Door';
          doors.push({leaf,level,dir,door,start,track});
        }
      }
    }
    if(key==='paid')f.box(0,(travel+2.8)/2,-1.26,width,travel+2.8,.12,steel,true);
    else for(const dir of [-1,1]){
      const height=dir<0?travel:travel-2.8;
      f.box(0,(dir<0?2.8:0)+height/2,dir*1.26,width,height,.12,0x879ca2,true);
    }
    f.box(0,travel+2.85,0,width+.18,.13,2.79,steel,true);
    cars[key]=(height,open)=>{
      car.position.y=height;
      for(const {leaf,level,dir,door,start,track} of doors){
        const slide=Math.abs(height-(y+travel*level))<.01?open:0;
        leaf.position.set(...door.pos(dir*(start+(.92-start)*slide),1.18,track));
      }
    };
    cars[key](upper[1],1);
    owner='';
  }
  // One instanced draw for all four public escalators. The safety strips
  // replace parts of the top surface, so there is no second coplanar skin.
  const countBelt=32,beltWidth=1.28;
  function treadGeometry(){
    const xyz=[],rgb=[],index=[],half=beltWidth/2;
    function quad(colour,...points){
      const i=xyz.length/3,c=new THREE.Color(colour).convertSRGBToLinear();
      for(const p of points){xyz.push(...p);rgb.push(c.r,c.g,c.b);}
      index.push(i,i+1,i+2,i,i+2,i+3);
    }
    const top=(a,b,z0,z1,colour)=>quad(colour,[a,0,z0],[a,0,z1],[b,0,z1],[b,0,z0]);
    top(-half,half,0,.105,amber);
    top(-half,-half+.034,.105,1,amber);
    top(half-.034,half,.105,1,amber);
    top(-half+.034,half-.034,.105,.98,0x596166);
    top(-half+.034,half-.034,.98,1,0x33393d);
    quad(0x353a3e,[-half,-1,0],[-half,0,0],[half,0,0],[half,-1,0]);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setIndex(index);geo.computeVertexNormals();
    return geo;
  }
  const tread=treadGeometry(),treadMat=new THREE.MeshLambertMaterial({vertexColors:true});
  treadMat.onBeforeCompile=stationLight;
  const tracks=[],treads=new THREE.InstancedMesh(tread,treadMat,o1Belts.length*(countBelt+1));
  treads.name='O1 出入口電扶梯踏階';treads.frustumCulled=false;
  treads.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(treads);
  function updateBelts(seconds,activeName,progressFromBottom){
    let instance=0;
    for(const track of tracks){
      const {name,rate,x,y,z,dx,dz,pitch,lift,yaw}=track;
      const free=seconds*rate;
      // Retain the boarding phase on release. While occupied, use the
      // passenger's physical position even for pauses or long frame times.
      const occupied=name===activeName&&Number.isFinite(progressFromBottom);
      // Navigation carries the rider past the comb on the flat landing.
      // Once off the slope, do not hold the entire belt at its endpoint.
      const landing=rate>0?progressFromBottom>=1:progressFromBottom<=0;
      const sync=occupied&&(!track.occupied||!landing);
      const turns=sync?progressFromBottom*countBelt:free+track.phase;
      if(sync)track.phase=turns-free;
      track.occupied=occupied;
      const phase=turns-Math.floor(turns);
      obj.rotation.set(0,yaw,0);
      for(let i=-1;i<=countBelt;i++){
        const center=i+phase,lo=Math.max(0,center-.5),hi=Math.min(countBelt,center+.5);
        // Trim partial treads at both combs. No zero-size instances and
        // no moving tops showing through the stationary landing plates.
        if(hi-lo<.00001)continue;
        const at=lo*pitch,h=Math.min(countBelt,Math.max(0,center))*lift;
        obj.position.set(x+dx*at,y+h,z+dz*at);
        obj.scale.set(1,lift,(hi-lo)*pitch);
        obj.updateMatrix();treads.setMatrixAt(instance++,obj.matrix);
      }
    }
    treads.count=instance;treads.instanceMatrix.needsUpdate=true;
  }
  function flight(start,end,width,moving=false,belt=null){
    const [x,y,z]=start,[x1,y1,z1]=end,run=Math.hypot(x1-x,z1-z),rise=y1-y;
    const yaw=Math.atan2(x1-x,z1-z),f=local(x,y,z,yaw),offset=belt?.offset??0;
    const count=moving?countBelt:o1TreadCount,step=run/count,lift=rise/count;
    if(belt){
      const [cx,,cz]=f.pos(offset,0,0);
      tracks.push({name:belt.name,phase:0,rate:(belt.side==='up'?1:-1)*1.12*count/Math.hypot(run,rise),
        x:cx,y,z:cz,dx:Math.sin(yaw),dz:Math.cos(yaw),pitch:step,lift,yaw});
      for(const upper of [false,true]){
        const allowed=upper===(belt.side==='down');
        const sign=local(...f.pos(offset,upper?rise:0,upper?run+.58:-.58),yaw+(upper?0:PI));
        sign.box(0,2.52,0,1.08,.36,.088,black);
        sign.sign(0,2.52,.048,1.03,.32,allowed?(upper?'↓ 下行':'↑ 上行'):'禁止進入','',
          allowed?'#16624d':'#a5312b','#ffffff');
        // The reverse side is visible from below / above during a ride.
        // Identify the landing, without showing an opposing entry arrow.
        panel(...sign.pos(0,2.52,-.048),1.03,.32,yaw+(upper?PI:0),
          upper?belt.id+' 號出口':'B1 穿堂','','#153b52','#ffdf73');
        for(const k of [-.4,.4])sign.box(k,3.22,0,.026,1.05,.026,steel);
      }
    }else for(let i=0;i<count;i++){
      owner='tread';
      const level=lift*(i+.5);
      f.box(offset,level-.19,(i+.5)*step,width,.38,step+.003,moving?0x50575d:0xc7c7c3);
      f.box(offset,level+.002,i*step+.025,width,.009,.042,moving?amber:dark);
      if(moving)for(const edge of [-1,1])f.box(offset+edge*(width/2-.034),level+.004,(i+.5)*step,.034,.008,step,amber);
      owner='';
    }
    for(const edge of [-1,1]){
      const at=offset+edge*(width/2+.045);
      for(let i=0;i<=count;i+=4){
        const h=lift*i;
        f.box(at,h+.41,step*i,.045,1.01,.045,steel);
      }
      f.rail([at,.87,0],[at,rise+.87,run],moving ? .066 : .038,moving?black:steel);
      f.rail([at,.3,0],[at,rise+.30,run],.036,steel);
      if(moving){
        for(let i=0;i<count;i++){
          f.box(at,lift*(i+.5)+.49,(i+.5)*step,.052,.78,step,0x729d99,false,glazing);
          f.box(at,lift*(i+.5)-.06,(i+.5)*step,.17,.64,step+.002,steel);
        }
        for(const [h,d,sign] of [[0,0,-1],[rise,run,1]]){
          f.box(at,h+.4,d+sign*.38,.2,.8,.8,steel);
          f.box(at,h+.83,d+sign*.38,.18,.1,.8,black);
          const allowed=!belt||(sign>0)===(belt.side==='down');
          f.box(at,h+.51,d+sign*.79,.094,.12,.04,allowed?0x79ffa6:0xff5244,false,glow);
          f.rail([at,h+.87,d+sign*.74],[at,h+.2,d+sign*.85],.065,black);
        }
      }
    }
    for(const [h,d] of [[0,-.39],[rise,run+.39]]){
      f.box(offset,h+.012,d,width,.02,.74,moving?steel:0xf1ca66);
      for(let i=-2;i<=2;i++)f.box(offset,h+.026,d+i*.12,width,.012,.035,moving?dark:0xceae56);
    }
  }
  function upperPassage(id){
    const start=N['stairs'+id],end=N['street'+id];
    const f=local(...start,id===1?H:0);
    // Looking uphill, the pair of belts is on the opposite side at Exit 2.
    // Mirror the cheeks and lintel about the fixed stair, keeping the
    // aperture centred at x=-49.25 under the existing street canopy.
    const side=id===1?1:-1;
    flight(start,end,3.14);
    for(const belt of o1Belts)if(belt.id===id)flight(start,end,beltWidth,true,belt);
    // Match the whole 8.5 m aperture in station-entrance.js. Its granite
    // tread stops at z=13. The existing canopy and road are the only skyline.
    for(const off of [-1.8*side,4.85*side]){
      f.box(off,3.12,6,.17,6.24,12.1,0xd1d2cf,true);
      for(let i=0;i<13;i++)f.box(off,3.1,i,.19,6.2,.021,0x868989);
      f.box(off,6.14,6,.24,.13,12.03,steel);
      for(let i=0;i<=12;i+=2)f.box(off,6.53,i,.08,1.09,.08,steel);
      f.rail([off,7.06,0],[off,7.06,12],.047,steel);
    }
    f.box(-2.15*side,5.89,6,.7,.22,12,steel);
    f.box(5.425*side,5.89,6,1.15,.22,12,steel);
    f.box(1.75*side,5.89,12.5,8.5,.22,1,steel);
    const rear=id===1?1:5.8;
    f.box(1.75*side,5.89,-rear/2,8.5,.22,rear,steel);
    f.box(1.51*side,4.94,-.05,6.86,2.25,.13,0xbabbba,true);
    f.box(1.51*side,4.06,0,6.84,.20,.24,0x858b8e);
    f.box(1.51*side,6.55,0,6.8,1.1,.12,0x96b6bd,true);
    f.rail([-1.8*side,7.14,0],[4.85*side,7.14,0],.054,steel);
    const aim=id===1?'鼓山輪渡站':'輕軌哈瑪星站  C14';
    overhead(...start,id===1?-H:PI,3.72,'↑  '+id+' 出口   '+aim,id===1?'Exit 1   Gushan Ferry Station':'Exit 2   Light Rail','#20282e','#ffe069');
    f.sign(0,2.93,.06,3.72,.47,'↑   捷運乘車  ·  置物櫃','Metro   /   Lockers','#21485b','#fff');
  }
  // Both central escalators and the adjacent fixed stairs pierce the
  // platform ceiling and concourse floor. No floor spans a stair void.
  const solidRuns=[[ -56,-35],[-26,-23],[-11,-1.33],[1.33,11],[23,36],[47,69]];
  function secondaryStairs(a,b){
    const x=(a+b)/2,w=Math.abs(b-a);
    flight([a,-6,0],[b,0,0],1.82);
    for(const k of [-1,1]){
      const z=k*1.16;
      box(x,-1.06,z,w,2.16,.07,0xb6b8b5);
      box(x,.55,z,w,1.1,.095,steel,true);
      rod([a,1.17,z],[b,1.17,z],.04,dark);
      box(x,-3.08,z,w,.11,.12,light,false,glow);
    }
    box(a,.54,0,.1,1.08,2.32,steel,true);
  }
  // Island platform. Stainless surrounds, screen doors and tactile edging
  // repeat along both tracks, with central single-file upward escalators.
  function platform(){
    surface(-56,69,-5.2,5.2,-6);
    for(const i of [-1,1]){
      const z=5*i;
      surface(-56,69,i<0?-5.2:1.18,i<0?-1.18:5.2,-2.17,true);
      lamps(-56,69,-6,i*2.74);
      band(-56,69,4.27*i,-6,.63);tactile(-56,4.19*i,69,4.19*i,-6);
      box(6.5,-4.07,z,125,3.86,.18,0x343d43,true);
      box(6.5,-2.89,z-i*.14,125,1.29,.18,steel);
      box(6.5,-2.37,z-i*.247,125,.068,.025,0xcf713b);
      for(let x=-53;x<68;x+=5){
        const f=local(x,-6,z-i*.16,i===1?PI:0);
        f.box(0,1.22,0,4.84,2.38,.045,0x344345);
        f.box(0,1.28,.033,4.81,1.45,.023,0x526465);
        f.box(0,1.49,.056,4.84,.086,.02,black);
        f.box(0,1.06,.067,4.92,.029,.025,white);
        for(const d of [-1.34,0,1.34])f.box(d,1.26,.104,.075,2.52,.14,0x212c32);
        for(const d of [-1,1]){
          f.box(d*1.28,1.19,.18,.047,.76,.024,amber);
          f.box(d*2.39,1.18,.10,.16,2.36,.1,steel);
        }
        f.box(0,2.43,.117,4.92,.138,.12,black);
        f.box(0,2.52,.155,.18,.048,.15,amber,false,glow);
        f.box(0,3.2,.25,4.68,.114,.22,light,false,glow);
        if((x+53)%15===0)f.sign(0,2.81,.12,2.72,.416,'O1  哈瑪星站','Hamasen','#f7f2e3','#263038');
      }
    }
    for(const x of [-56,69])wall(x,-5.2,x,5.2,-6);
    secondaryStairs(-35,-26);secondaryStairs(47,36);
    for(const [a,b] of solidRuns)surface(a,b,-1.18,1.18,-2.17,true);
    elevator('paid',N.liftPlatform,N.liftPaid,0);
    for(const s of [1,2]){
      flight(N['escalator'+s],N['top'+s],1.32,true);
      const side=s===1?1:-1;
      overhead(side*9.64,-6,0,-side*H,2.79,'↑  '+s+' 出口','Exit '+s+'   •   B1');
      for(const k of [-1,1]){
        box(side*17,-1.06,1.18*k,12.1,2.16,.052,0xb6b8b5);
        box(side*17,-3.35,1.21*k,12.1,.31,.25,0xa3a4a1);
        for(let x=11;x<23;x+=2)box(side*(x+1),-3.57,1.21*k,1.49,.11,.15,light,false,glow);
      }
    }
  }
  const wing=new THREE.Shape();
  wing.moveTo(0,0);wing.lineTo(.065,0);wing.lineTo(.385,.52);
  wing.lineTo(.385,.67);wing.lineTo(0,.67);wing.closePath();
  const flap=new THREE.ExtrudeGeometry(wing,{depth:.068,bevelEnabled:false});
  const gates={},leafMat=new THREE.MeshLambertMaterial({color:new THREE.Color(0xb52635).convertSRGBToLinear()});
  leafMat.onBeforeCompile=stationLight;
  // One pair of swinging leaves per wide lane. The end positions hold
  // the closed seam and the entire open swing clear of the posts.
  function updateGates(dt,openId){
    for(const [id,g] of Object.entries(gates)){
      const next=Math.max(0,Math.min(1,g.open+(id===openId?1:-1)*dt/.36));
      if(next===g.open&&g.ready)continue;
      const yaw=H*(1-next*next*(3-2*next));
      for(const [leaf,side] of g.leaves){
        leaf.rotation.y=side*yaw;
        leaf.position.set(g.x-.034*Math.sin(side*yaw),.31,g.z+side*.601-.034*Math.cos(yaw));
        leaf.updateMatrixWorld(true);
      }
      g.signal.color.setHex(next>=.99?0x2adb9c:0xf7ae31).convertSRGBToLinear();
      g.open=next;g.ready=true;
    }
    return gates[openId]?.open??0;
  }
  function gate(id){
    owner='gate'+id;
    const [x,,z]=N['gate'+id],n=id===1?1:-1;
    const g=gates[owner]={x,z,leaves:[],open:0,signal:glow.clone()};
    // Posts measured from the centre of the guided wide lane. Exit 1
    // has three standard lanes followed by the wide one beside the booth.
    const lanes=id===1?[-4.18,-3.05,-1.92,-.79,.79]:[-1.90,-.79,.79,1.91,3.03,4.15];
    for(const step of lanes){
      shadow(x,z+step,2,.56);
      box(x,.5,z+step,1.76,1,.28,steel,true);
      box(x,.96,z+step,1.43,.14,.307,dark);
      box(x,.135,z+step,1.83,.24,.30,0x687273);
      for(const side of [-1,1]){
        const f=local(x+.86*side,0,z+step,side*H);
        f.box(0,.82,0,.3,.32,.08,dark);
        f.box(0,.831,.046,.24,.2,.016,0x447a98,false,glow);
        f.box(0,.85,.057,.16,.032,.01,light,false,glow);
        f.box(0,.53,.043,.18,.16,.02,black);
        if(Math.abs(step)<1)f.box(0,.53,.06,.116,.082,.02,0xffffff,false,g.signal);
        else f.box(0,.53,.06,.116,.082,.02,0xeb4b48,false,glow);
        f.box(0,1.036,-.36,.217,.035,.252,0x286084);
        f.box(0,1.057,-.36,.14,.014,.126,0x91d5eb);
      }
    }
    for(const side of [-1,1]){
      const leaf=new THREE.Mesh(flap,leafMat);
      leaf.scale.x=.591/.385;
      leaf.userData.o1Owner=owner+'Wing';
      g.leaves.push([leaf,side]);group.add(leaf);cameraObstacles.push(leaf);
      // Short stop bars leave the centre free for route arrows.
      for(const zSide of [-1,1])box(x+side*1.55,.016,z+zSide*.386,.084,.012,.342,amber);
    }
    lanes.slice(1).forEach((next,i)=>{
      const mid=(lanes[i]+next)/2,reach=(next-lanes[i])/2-.16;
      if(Math.abs(mid)<.1)return;
      for(const side of [-1,1]){
        obj.position.set(x-side*.034,.31,z+mid+side*reach);
        obj.rotation.set(0,side*H,0);obj.scale.set((reach-.01)/.385,1,1);
        record(flap,0x912a35);
      }
    });
    owner='counter'+id;
    const boothZ=N[owner][2];
    shadow(x,boothZ,3.4,2.79);
    box(x,1.32,boothZ,2.64,2.64,2.26,0x567070,true);
    box(x,.52,boothZ,2.79,1.04,2.35,steel);
    box(x,1.08,boothZ,3.05,.115,2.59,0x3c494f);
    box(x,2.64,boothZ,2.76,.09,2.36,steel);
    // Gate-facing glazing and the blind visible on the exit 2 approach.
    const flank=local(x,0,boothZ-1.135*n,id===2?0:PI);
    flank.box(0,1.87,.026,2.6,1.37,.044,0x7b9095);
    if(id===2)for(let k=0;k<19;k++)flank.box(0,2.51-.064*k,.054,2.49,.055,.015,0xc5c4bc);
    for(const s of [-1,0,1])flank.box(1.28*s,1.87,.073,.063,1.49,.072,steel);
    for(const a of [-1,1]){
      const f=local(x+1.33*a,0,boothZ,H*a);
      f.box(0,1.91,0,2.17,1.43,.02,0x8fa3a3);
      for(const s of [-1,0,1])f.box(s*1.06,1.84,.04,.08,1.57,.07,steel);
      f.box(-.5,1.82,.05,.68,.043,.06,steel);
      f.box(.52,1.39,.059,.66,.47,.06,white);
      f.sign(-.49,2.21,.09,.92,.29,'服務台','Information','#eae8dd','#204866');
      f.sign(.53,1.39,.091,.59,.39,'O1','Hamasen','#eb7b22','#fff');
    }
    owner='';
    if(id===1)box(x,.63,4.02,.062,1.26,.31,steel,true);
    overhead(x,0,z,-n*H,3.23,id===1?'↑  1 出口　鼓山輪渡站':'↰  2 出口　輕軌哈瑪星站',
      id===1?'Gushan Ferry Station':'Transfer to Light Rail C14','#1b252d','#ffe065');
    panel(x+n*.06,2.93,z,3.23,.47,n*H,'↑  月台  ↑','Platform  •  Daliao','#161d25','#fff');
  }
  function ticketBank(id,x,z,yaw,count=3){
    owner='ticket'+id;
    const f=local(x,0,z,yaw);
    shadow(x,z,5.57,1.4,yaw);
    f.box(0,1.82,0,5.3,3.64,.48,0xb6b8b6,true);
    f.box(0,.13,.27,5.31,.26,.12,dark);
    f.sign(.96,2.75,.256,2.93,.38,'加值售票機','Add Value / Tickets','#e5e9e3','#185974');
    for(let i=0;i<count;i++){
      const u=(count===4?-.62:.03)+i*.93;
      f.box(u,1.04,.285,.903,1.78,.26,dark);
      f.box(u,1.04,.433,.87,1.72,.06,steel);
      f.box(u,1.39,.471,.81,.69,.055,0x29486a);
      f.box(u-.096,1.42,.51,.441,.31,.024,0x8dd4e8,false,glow);
      f.box(u+.25,1.385,.51,.14,.25,.024,0xede4bd);
      for(const a of [0,.14,.28])f.box(u+.10-a,1.15,.51,.088,.05,.025,0xe5ae36);
      f.box(u,.75,.51,.59,.24,.018,black);
      f.box(u,.806,.519,.42,.046,.026,amber);
      f.box(u,1.802,.478,.83,.135,.03,0x4a8ebb);
    }
    // Metal public phone alcove alongside the bank.
    for(const u of (count===3?[-2.14,-1.56,-.98]:[-2.17,-1.58])){
      f.box(u,1.38,.30,.48,.67,.15,0x406277);
      f.box(u,1.48,.395,.29,.16,.07,0xa4b0b6);
      f.box(u-.182,1.39,.43,.075,.47,.12,black);
      f.box(u,1.227,.402,.159,.169,.06,steel);
    }
    f.box(count===3?-1.56:-1.88,.88,.435,count===3?1.76:1.32,.083,.595,steel);
    owner='';
  }
  // Cabinet widths follow the O1 inventories. At the gates the October
  // activity photo shows a dark cabinet with large white labels, a centre
  // terminal and a separate four-high block numbered 019 through 034.
  function lockers(id,x,z,yaw){
    owner='locker'+id;
    const sizes=stationLockers.hamasen[id-1][1];
    const f=local(x,0,z,yaw),electronic=id!==1;
    const large=sizes.L2||sizes.L3,small=sizes.S4||sizes.M2;
    const cols=[...Array(large).fill(3),...Array((small-large*2)/4).fill(4)];
    if(electronic)cols.splice(large-2,0,0);
    const width=cols.length*.405;
    const metal=electronic?0x53585e:0xc7d1d1;
    f.box(0,.994,0,width+.063,1.918,.66,0x282d33,true);
    shadow(x,z,width+.28,1.17,yaw);
    f.box(0,.064,.012,width+.068,.13,.70,dark);
    let number=id===3?Object.values(stationLockers.hamasen[1][1]).reduce((a,b)=>a+b,0):0;
    cols.forEach((rows,i)=>{
      const u=.405*i+.2025-width/2;
      if(!rows){
        f.box(u,1,.36,.389,1.85,.067,metal);
        f.box(u,1.39,.402,.32,.53,.04,black);
        f.box(u,1.412,.432,.264,.30,.019,0x9cbfdd,false,glow);
        f.box(u,1.495,.444,.229,.06,.008,white,false,glow);
        for(const k of [-1,1])f.box(u+k*.068,1.376,.445,.096,.099,.009,blue);
        f.box(u,.903,.417,.316,.34,.046,black);
        for(const k of [-1,1]){
          f.box(u+k*.081,.948,.453,.102,.11,.034,k===1?amber:0xb14946);
          f.box(u+k*.081,.844,.453,.106,.018,.034,white);
        }
        f.box(u,.723,.454,.12,.16,.028,0x419973);
        f.box(u,.532,.416,.216,.073,.035,black);
        f.box(u,.48,.437,.228,.056,.041,steel);
        return;
      }
      let level=1.939;
      for(let r=0;r<rows;r++){
        const height=1.816*(rows===3?(r===2 ? .5 : .25):1/rows);
        const y=level-height/2;
        f.box(u,y,.352,.395,height-.013,.057,metal);
        const side=i%2?1:-1;
        f.box(u+side*.152,level-.194,.392,.039,.096,.026,steel);
        f.box(u+side*.151,level-.194,.407,.019,.064,.009,black);
        if(electronic){
          ++number;
          f.sign(u-side*.027,level-.125,.384,.247,.127,String(number).padStart(3,'0'),'','#52565c','#fff');
          if([7,9,11,12,16,18,24].includes(number)){
            f.box(u-side*.031,level-.242,.388,.155,.087,.009,[11,12].includes(number)?white:0xa9303a);
            for(const dy of [-.011,.011])f.box(u-side*.031,level-.242+dy,.396,.118,.006,.009,white);
          }
        }else f.box(u-side*.119,y,.41,.08,.18,.056,0x647780);
        level-=height;
      }
    });
    const w=Math.max(1.44,Math.min(width,2.52));
    f.box(0,2.14,.152,w+.08,.406,.42,0x1e3b54);
    f.sign(0,2.14,.367,w,.385,'置物櫃','Lockers','#174c6c','#fff');
    owner='';
  }
  function passage(){
    surface(-60,74,-4.5,-1.18,0);
    surface(-60,74,1.18,7.27,0);
    for(const [a,b] of [[-60,-56],...solidRuns,[69,74]])surface(a,b,-1.18,1.18,0);
    surface(-60,74,-4.5,7.27,3.84,true);
    // Recess the wall behind the exit 2 booth and the 34-door cabinet.
    // The KRTC plan establishes their sides, not surveyed dimensions.
    surface(-60,-37,-5.45,-4.5,0);surface(-60,-37,-5.45,-4.5,3.84,true);
    wall(-60,-5.45,-37,-5.45);wall(-37,-5.45,-37,-4.5);
    wall(-37,-4.5,59,-4.5);wall(-60,-5.45,-60,27);
    wall(N.stairs2[0]+1.8,7.27,74,7.27);wall(74,7.27,74,-4.5);
    lamps(-57,74,0,2.73); lamps(-57,74,0,-2.71);lamps(-57,74,0,5.88);

    for(const i of [-1,1]){
      for(const k of [-1,1]){
        const x=i*16.62,z=k*1.16;
        box(x,.535,z,13.21,.92,.07,0x85b6b2,false,glazing);
        box(x,.11,z,13.32,.216,.15,steel);
        for(let m=-6;m<=6;m+=2)box(x+m,.53,z,.064,1.075,.066,steel);
        rod([x-6.67,1.072,z],[x+6.67,1.072,z],.046,dark);
      }
      box(i*10.13,.56,0,.1,1.12,2.32,steel,true);
    }
    // Paid-side divider and the long public circulation corridor.
    owner='divider';
    for(const h of [.12,.84,1.05])rod([-39,h,4.24],[55,h,4.24],.048,steel);
    for(let x=-39;x<55;x+=2){
      box(x,.54,4.24,.08,1.08,.09,steel);
      box(x+1,.5,4.24,1.94,.74,.03,0x8bb3ba,false,glazing);
    }
    owner='';
    for(const x of [-31,-7,17,41]){
      overhead(x,0,5.82,H,2.33,'↑  2 出口','Exit 2  •  C14');
      panel(x-.06,2.93,5.82,2.33,.47,-H,'↑  1 出口','Exit 1  •  Ferry');
      for(const z of [7.16]){
        const f=local(x+5,0,z,z<5?0:PI);
        f.box(0,1.57,0,3.5,1.46,.095,steel);
        f.box(0,1.57,.057,3.38,1.35,.045,0xe1dfd3);
        f.sign(0,1.68,.085,3.27,.81,'O1  哈瑪星站','Hamasen Station','#f1efeb','#2b4347');
        f.box(0,1.08,.094,3.3,.092,.018,0xe78234);
      }
    }
    for(const x of [-31,-8,10,33,47]){
      overhead(x,0,2.58,H,2.49,'↑  2 出口  輕軌','Exit 2   Light Rail');
      panel(x-.06,2.93,2.58,2.49,.47,-H,'↑  1 出口  輪渡站','Exit 1   Ferry');
      for(const z of [-3.74,3.57]){
        box(x,1.92,z,.68,3.84,.66,0xbfc4c1,true);
        box(x,.42,z,.7,.85,.68,0x666b69);
        box(x,2.38,z,.699,.082,.686,0xdb802b);
      }
    }
    band(-39,55,4.02);band(-39,55,4.49);
    tactile(-43,5.85,N.hallTurn[0],5.85);
    gate(1);gate(2);
  }
  function bins(x,z){
    owner='bins';
    for(const k of [-.24,.24]){
      rod([x,.02,z+k],[x,.86,z+k],.205,steel);
      rod([x,.85,z+k],[x,.87,z+k],.147,dark);
      rod([x,.58,z+k],[x,.67,z+k],.213,k<0?0x438f82:0x336c92);
    }
    owner='';
  }
  function vending(id,x,z,yaw){
    owner='vending'+id;
    const f=local(x,0,z,yaw);
    shadow(x,z,1.34,1.06);
    f.box(0,.95,0,1.07,1.9,.74,white,true);
    for(const [i,colour] of [0xe47031,0xd34b35,0x26745c].entries()){
      f.box(0,1.878-i*.033,.384,1.04,.028,.02,colour);
    }
    f.box(0,1.33,.375,.97,.98,.025,0xbbd0cf);
    for(const h of [1.06,1.35,1.64]){
      for(let i=0;i<6;i++)f.box(-.38+.15*i,h,.41,.108,.188,.104,[blue,amber,white,0x318c61,0xb7524a,white][i]);
      f.box(0,h-.13,.406,.94,.05,.13,0xe6eded);
    }
    f.box(-.12,.31,.38,.74,.24,.1,black);
    f.box(.354,.61,.424,.224,.34,.065,dark);
    owner='';
  }
  function lobbyOne(){
    surface(59,74,-16.5,-4.5,0);
    surface(59,74,-16.5,-4.5,3.84,true);
    wall(59,-4.5,59,-16.5);wall(74,-4.5,74,-11.5);
    ticketBank(1,62.45,2.4,-PI*.75,4);lockers(1,58.62,N.locker1[2],H);
    overhead(61.9,0,-4.36,0,3.51,'↑  1 出口　鼓山輪渡站','Exit 1   Gushan Ferry Station');
    tactile(N.hall1[0],N.hall1[2],N.corner1[0],N.corner1[2]);tactile(62,-1.75,62,-14);
    for(let z=-6;z>-13;z-=3.5){
      box(61.9,3.72,z,.42,.12,1.71,dark);
      box(61.9,3.65,z,.27,.047,1.62,light,false,glow);
    }
    // Shop frontage by the west circulation passage.
    owner='shop1';
    const f=local(64.8,0,-7.1,-H);
    f.box(0,1.88,0,8.65,3.76,1.32,0xbcb8ac,true);
    f.box(.76,1.61,.67,5.22,2.65,.04,0x705851);
    f.box(.76,2.67,.72,5.22,.57,.13,0xdeb882);
    for(let u=-1;u<3;u+=.82){
      f.box(u,1.18,.96,.64,1.83,.48,0x9c5f3c);
      for(let j=0;j<3;j++){
        f.box(u,1+j*.37,1.23,.59,.28,.16,[0x64a2a5,0xedbc7f,0xd4827b][j]);
        f.box(u,.83+j*.37,1.23,.67,.042,.31,white);
      }
    }
    f.box(.76,2.37,1,5.38,.06,.25,0xffdc9b,false,glow);
    f.sign(3.46,1.79,.69,1.25,1.72,'哈瑪星','Hamasen','#247e91','#ffe3a8');
    owner='';
    // Across the unpaid hall, the bank machine faces the standard
    // readers between the poster wall and double doors (hUkWiujJslo).
    wall(65.58,-2.82,65.58,1.42);
    owner='atm';
    const atm=local(65.05,0,-2.14,-H);
    atm.box(0,1,0,1.08,2,.77,0x4b6872,true);
    atm.box(0,1.38,.40,.97,.98,.066,0xd6dcda);
    atm.box(-.08,1.34,.444,.52,.36,.04,0x123547);
    atm.box(-.08,1.34,.467,.43,.27,.012,0x92c8db,false,glow);
    atm.box(.32,1.33,.457,.17,.052,.047,0x2a834f);
    atm.box(0,.93,.48,.91,.095,.32,steel);
    atm.box(0,.77,.402,.46,.061,.04,black);
    atm.sign(0,1.73,.442,.92,.23,'ATM','','#146760','#ffffff');
    owner='poster';
    const poster=local(64.71,0,-1.11,-H);
    poster.box(0,.044,0,.65,.088,.49,steel);
    poster.box(0,.85,0,.07,1.57,.07,dark);
    poster.box(0,1.31,.085,.68,.97,.089,steel,true);
    poster.sign(0,1.31,.136,.62,.91,'O1','Hamasen','#e47b26','#ffffff');
    owner='staffDoors';
    const doors=local(65.4,0,.25,-H);
    for(const side of [-1,1]){
      doors.box(side*.46,1.2,0,.901,2.4,.09,steel,true);
      doors.box(side*.085,1.12,.074,.026,.29,.055,dark);
      doors.box(side*.46,1.77,.054,.44,.43,.015,0x46616a);
    }
    owner='';
    panel(61.9,2.93,-4.426,3.5,.47,PI,'↱  2 出口  /  輕軌','Exit 2   •   Light Rail','#235571','#fff');
    // Fit a level public passage between the mapped portals. Keep the
    // original gate, shop and locker distances at the paid boundary.
    const [x,,z]=N.stairs1,[u]=N.westTurn,[lx,,lz]=N.liftBase;
    const span=(a,b,c,d)=>{surface(a,b,c,d,0);surface(a,b,c,d,3.84,true);};
    span(74,x,-16.5,-11.5);
    wall(59,-16.5,u-2.5,-16.5);wall(74,-11.5,x,-11.5);
    span(u-2.5,x,z-5,-16.5);
    wall(u-2.5,z-5,u-2.5,-16.5);wall(u-2.5,z-5,x,z-5);
    wall(x,z+1.86,x,lz-2.1);wall(x,lz+2.1,x,-11.5);
    span(x,lx-1.31,lz-2.1,lz+2.1);
    for(const k of [-1,1])wall(x,lz+2.1*k,lx+1.31,lz+2.1*k);
    wall(lx-1.31,lz-2.1,lx-1.31,lz-1.36);wall(lx-1.31,lz+1.36,lx-1.31,lz+2.1);
    surface(x,x+12,z-5,z+1.86,0);
    wall(x+12,z-5,x+12,z+1.86,0,6);
    lamps(61,x,0,-14);
    for(let v=-18;v>z-4;v-=3.6){
      box(u,3.72,v,.42,.12,1.71,dark);
      box(u,3.65,v,.27,.047,1.62,light,false,glow);
    }
    for(let a=68;a<x;a+=22){
      overhead(a,0,-14,-H,3.35,'↑  1 出口  ·  電梯','Exit 1   •   Elevator');
      panel(a+.06,2.93,-14,3.34,.47,H,'↑  捷運乘車  ·  2 出口','Metro   •   Exit 2','#235571','#fff');
    }
    overhead(u,0,lz+2.4,0,3.27,'↑  1 出口   ←   電梯','Exit 1   •   Elevator');
    panel(u,2.93,lz+2.34,3.26,.47,PI,'↑  捷運乘車  ·  2 出口','Metro   •   Exit 2','#235571','#fff');
    tactile(62,-14,u,-14);tactile(u,-14,u,z);tactile(u,z,x,z);tactile(u,lz,lx-1.45,lz);
    elevator('west',N.liftBase,N.liftStreet,H);

    owner='aed';
    panel(57.19,1.95,-4.35,.73,.4,0,'AED','','#ac243a','#fff');
    box(57.19,1.29,-4.20,.52,.76,.32,0xc44441);
    owner='';
    upperPassage(1);
  }
  function lobbyTwo(){
    // Close the ceiling against the mirrored well. The cheek itself is
    // the wall along the stairs, leaving the full fixed rail unobstructed.
    const east=N.stairs2[0]+1.8,west=N.stairs2[0]-4.85;
    surface(-60,east,7.27,21,0);
    surface(-60,-46,21,27,0);
    surface(-60,east,7.27,9,3.84,true);
    surface(-60,west,9,21,3.84,true);
    surface(-60,-46,21,27,3.84,true);
    wall(-60,27,-46,27);wall(-46,21,-46,27);
    wall(east,7.27,east,9);wall(east,21,-46,21);
    gateSigns();
    ticketBank(2,-48.10,-.98,H);
    lockers(2,N.locker2[0],-4.78,0);
    // On the descent, the higher-numbered lockers are to the left of
    // the double doors, facing the stair landing. The orange display is
    // at the turn. The 001–034 bank is only visible from the gate hall.
    wall(-56.24,2.18,-48.29,2.18);
    lockers(3,N.locker3[0],2.69,0);
    owner='serviceDoors';
    box(-50.93,1.25,2.35,2.05,2.5,.11,dark);
    for(const sign of [-1,1]){
      box(-50.93+sign*.497,1.22,2.42,.976,2.42,.048,steel);
      box(-50.93+sign*.091,1.09,2.488,.029,.31,.072,dark);
      box(-50.93+sign*.497,1.81,2.464,.51,.49,.032,0x475866);
    }
    owner='display';
    box(-49.09,1.49,2.38,1.42,1.97,.15,steel,true);
    box(-49.09,1.49,2.46,1.33,1.88,.036,0xda6925);
    panel(-49.09,1.73,2.49,1.25,.57,0,'O1  哈瑪星','Hamasen','#c3571d','#fff');
    panel(-49.09,1.14,2.49,1.25,.47,0,'捷運乘車 →','Platform','#183c57','#fff');
    owner='';
    for(const h of [-2.88,-1.92,-.96]){
      band(-45.69,-40.52,h,0,.47);
      box(-43.09,.006,h,5.17,.009,.435,0x8c969b);
    }
    for(const x of [-45.21,-44.25,-43.29,-42.33,-41.37]){
      box(x,.008,-1.92,.016,.006,2.51,dark);
    }
    box(-40.96,.009,.99,.1,.018,5.86,amber);
    for(const z of [-1.895,3.87])box(-39.91,.009,z,2.10,.018,.1,amber);
    for(const z of [-2.01,.43,2.87]){
      for(const x of [-48,-42,-36]){
        box(x,3.74,z,.29,.102,.29,steel);
        rod([x,3.62,z],[x,3.694,z],.104,light,glow);
      }
    }
    tactile(-43,N.hall2[2],-43,5.85);tactile(-43,5.85,-57.05,5.85);
    tactile(N.foyer2[0],N.foyer2[2],N.stairs2[0],N.stairs2[2]);
    tactile(-57.05,5.85,-57.05,23);tactile(-57.05,23,-50,23);
    bins(-59.5,8.99);
    // Craft store at B1 on the Exit 2 side. Keep the aisle and the
    // passage to the washrooms open alongside the shop.
    owner='shop2';
    const stall=local(-59.45,0,5.38,H);
    stall.box(0,1.83,0,5.27,3.66,.87,0xb09066,true);
    stall.box(0,1.5,.434,5.04,2.44,.08,0x583c29);
    stall.box(0,2.93,.5,5.29,.65,.16,white);
    stall.sign(0,2.93,.583,3.99,.6,'我的創意主題貝殼工坊','','#fdf2cd','#483324');
    stall.box(0,2.58,.68,5.13,.081,.33,0xffe4aa,false,glow);
    for(let i=0;i<12;i++){
      const u=i*.41-2.23;
      stall.box(u,.55,.57,.38,.98,.5,0xb49168);
      stall.box(u,1.03,.61,.41,.06,.69,0xe6c899);
      stall.box(u,1.88,.68,.012,1.36,.012,0xf0dcbe);
      for(let j=0;j<5;j++)stall.box(u,1.27+j*.26+(i%3)*.045,.73,.106,.122,.09,[0xe4c697,0xeee3d1,0xc8b699][(i+j)%3]);
    }
    owner='';
    wall(-45.56,2.34,-45.56,4.99);
    vending(1,-46.09,3.09,-H);
    vending(2,-46.09,4.24,-H);
    for(let z=9;z<=26;z+=3.6){
      box(-56,3.72,z,.42,.12,1.71,dark);
      box(-56,3.65,z,.27,.047,1.62,0xf1fbff,false,glow);
    }
    upperPassage(2);
    // Restroom vestibule behind the exit stairwell. Stop before the doors.
    wall(-53.55,25.68,-46,25.68);
    owner='wc';
    for(const i of [-1,1]){
      const x=-50+i*1.4;
      box(x,1.23,25.45,1.64,2.46,.21,dark);
      box(x,1.18,25.31,1.43,2.36,.15,0xd6d4cb);
      panel(x,1.72,25.19,.58,.58,PI,i>0?'男':'女',i>0?'Men':'Women',i>0?'#21507f':'#a43c61','#fff');
    }
    panel(-50,2.87,25.42,3.24,.52,PI,'洗手間  WC','Restrooms','#225675','#fff');
    owner='';
    overhead(-55.9,0,15.38,PI,2.38,'↑   洗手間  WC','Restrooms','#225675','#fff');
  }
  function gateSigns(){
    overhead(-43,0,3.97,PI,2.86,'→  2 出口　輕軌 C14','Exit 2   Light Rail','#212b2f','#ffe269');
    overhead(-49.91,0,5.86,H,2.55,'↑  置物櫃  ·  WC','Lockers  /  Restrooms','#235571','#fff');
    panel(-49.97,2.93,5.86,2.55,.47,-H,'↑  捷運乘車','Metro','#235571','#fff');
    panel(-45.44,2.38,3.66,2.15,.76,H,'輕軌  C14','←  2 號出口','#ffdf58','#2d3538');

  }
  function assemble(){
    updateBelts(0);updateGates(0,null);
    for(const {geometry,material,block,items} of parts.values()){
      const mesh=new THREE.InstancedMesh(geometry,material,items.length);
      mesh.userData.o1Owners=items.map(([, ,id])=>id);
      items.forEach(([matrix,colour],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,colour);});
      mesh.frustumCulled=false;
      group.add(mesh);
      if(block)cameraObstacles.push(mesh);
    }
    parts.clear();
    group.updateMatrixWorld(true);
  }
  // New labels append their paint jobs while building each level. The
  // visitor drains the entire queue before exposing any of the station.
  for(const build of [platform,passage,lobbyOne,lobbyTwo,assemble]){
    if(paints)paints.push(build);
    else build();
  }
  return {group,cameraObstacles,cars,updateBelts,updateGates,dispose(){
    group.parent?.remove(group);
    for(const mesh of group.children)if(mesh.isInstancedMesh)mesh.dispose?.();
    for(const geometry of [plane,bar,cube,flap,tread,...slabs])geometry.dispose();
    treadMat.dispose();leafMat.dispose();
    for(const {signal} of Object.values(gates))signal.dispose();
    for(const material of textures.values()){material.map.dispose();material.dispose();}
    group.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry===cube)o.material.dispose();});
    matte.dispose();glow.dispose();glazing.dispose();
  }};
}
