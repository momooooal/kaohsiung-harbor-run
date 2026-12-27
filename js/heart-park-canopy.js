// Panhua Park and the two shoulders of Zhiping Bridge. Extend the mapped
// tree groups, not the walking course. The crown spread, shafts of light,
// path bends and facade finishes are approximations from the park plan,
// April 2026 city photographs, and the cross-river views from Lane 433.
// All lengths below are local metres east / south.
import {offUpperWalk} from './panhua-south-bank.js?v=park16';

const groves=[
  // Add crown mass above existing stems on either side of the bridge.
  [122,-4363,5.6],[133,-4367,6],[144,-4364,6],[154,-4364,4.7],
  [236.6,-4357,4.1],[242.8,-4360,5],[252,-4364,5.1],[266,-4368,5.6],
  [281,-4364,4.6],[295,-4383,6],[309,-4391,5.2],[327,-4383,5.2],
  [335.8,-4391.9,5.7],[351.2,-4402.8,5.5],[365,-4411,6],[382.7,-4428.6,6.9],
  [397.5,-4443.4,6.7],[405.3,-4435.2,5.2],[417,-4466,5.5],[428,-4475,6.3],
  [437,-4485,5.1],[455.5,-4488.9,5.6],[464.3,-4491.1,6.1],
  [472,-4520,6.2],[481.9,-4491.1,5.7],[493,-4538,6.1],[499,-4514.1,6.2],
  [524,-4579,7.4],[521,-4572,5.2],[529,-4583,4.5],[534,-4562,5.7],
  [545,-4580,6.8],[547,-4600,6.9],[555,-4592,6.2],[557,-4610,6.1],
  [565,-4599,5.3],[579,-4626,6.3],[590,-4634,6.7],[596,-4640,6.2],
  [610,-4648.1,4.7],[622,-4648,6],[635,-4654,5],
  [715,-4620,4.8],[765,-4619,5],[793,-4592,6],[815,-4574,6.2],
  [861,-4570,5.4],[907,-4576.4,6.1],[918,-4574.5,6.4],[928,-4572.36,5.4],
  [980,-4560,5.6],[1060,-4568,5],[1098,-4579,6],[1116,-4585,5.5]
];

// Side views into the secondary grove, interleaved with the existing trunks.
// Leave openings towards the shrine, playground, tower and bridge deck.
const infill=[
  [247,-4367,4.7],[287,-4367.9,4.9],[315,-4384.7,5.8],[348,-4396,5.9],
  [368,-4419.7,5.8],[378,-4414,5.2],[384,-4436,6.3],[398,-4427,5.4],[402,-4455.6,6.2],
  [411,-4452.5,6.8],[425,-4450,5.4],[434,-4460,6.7],[447,-4501,5.5],
  [456,-4477,5.8],[462,-4516,7.4],[472,-4506,6.2],[483,-4519,4.8],
  [496,-4524,4.5],[504,-4520,4.7],[523,-4556,5.9],[526.5,-4582.4,6.1],
  [536,-4595,5.8],[540,-4563,4.8],[551,-4561,5.6],[550,-4608,6.8],
  [566,-4589,6.5],[567,-4609,5.9],[585,-4595,5.6],[611,-4626,6],
  [679,-4647,5.3],[695,-4656,6.1],[729,-4658,5.5],[745,-4654.6,6.1],
  [757,-4651,6.6],[780,-4639,6.4],[786,-4640.2,5.3],[799,-4622,5],
  [812,-4628.3,6.4],[822,-4616,5.8],[845,-4606,5.4],[853,-4598,5.6],
  [870,-4589,5.4],[891,-4581,5.3],[941,-4571,5.7],[962,-4565,5.2],
  [987,-4566,6],[1009,-4570,5.9],[1020,-4584,5.3],[1040,-4591,6.1],
  [1055,-4599,6.8],[1075,-4610,5.9],[1090,-4619,5.3],[1105,-4630,6.7],[1125,-4642,6.5],
  [1136,-4650,5.7],[1149,-4657,5.2]
];
const noise=n=>.5+.5*Math.sin(n*758.184);
const project=([x,z],angle)=>(u,v)=>[x+Math.cos(angle)*u-Math.sin(angle)*v,z+Math.sin(angle)*u+Math.cos(angle)*v];

// Small shared perforated leaf texture with wrapped edges and mipmaps.
// No sprite turns towards the camera and no extra draw per tree.
function leafTexture(){
  const size=128,rgba=new Uint8Array(size*size*4);
  let seed=9163;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(let i=0;i<620;i++){
    const cx=rand()*size,cy=rand()*size,a=rand()*Math.PI,r=2.4+rand()*3.45,c=104+150*rand();
    for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++){
      const u=x*Math.cos(a)-y*Math.sin(a),v=x*Math.sin(a)+y*Math.cos(a);
      if(u*u+3*v*v>r*r)continue;
      const k=4*(((x+cx+size)&127)+size*((y+cy+size)&127));
      // A lit blade and darker underside. Keep green in transparent
      // texels to avoid black fringes when the mip levels blend.
      rgba[k]=Math.max(0,c+(v>0?-16:12));rgba[k+1]=c;rgba[k+2]=c*.87;
      rgba[k+3]=255;
    }
  }
  for(let k=0;k<rgba.length;k+=4)if(!rgba[k+3]){
    rgba[k]=137;rgba[k+1]=153;rgba[k+2]=123;
  }
  const texture=new THREE.DataTexture(rgba,size,size);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

export function parkCanopy(kit){
  if(!kit.nearby.has(kit.key(524,-4579)))return;
  drawGroves(kit,groves,infill,{decorate(f){gardenEdges(f);bays(f);streetFaces(f);},clip:offUpperWalk});
}

// Reuse the batched foliage renderer without sharing planting locations,
// clipping boundaries or the elevation of the two parks.
export function drawGroves({nearby,key,group,beam,panel,P,slab},existing,added,
  {decorate,clip,shadowLevel=.035,name}={}){
  const leaves=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:leafTexture(),alphaTest:.57});
  const soil=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false,opacity:.68});
  const cells=new Map(),ink=new THREE.Color();
  const batch=()=>({position:[],color:[],uv:[],normal:[]});
  function cell(p){
    const id=key(...p);
    if(!cells.has(id))cells.set(id,{p,foliage:batch(),shadow:batch()});
    return cells.get(id);
  }
  function tri(buffer,a,b,c){
    for(const v of [a,b,c]){
      buffer.position.push(v[0],v[1],v[2]);
      buffer.color.push(...v[3]);
      if(v[4]!==undefined)buffer.color.push(v[7]??1);
      if(v[4]!==undefined){buffer.uv.push(v[4],v[5]);buffer.normal.push(...v[6]);}
    }
  }
  const tone=(color,f)=>ink.setHex(color).convertSRGBToLinear().multiplyScalar(f).toArray();
  // Soft irregular shade under canopy and furniture. Stop below the
  // pavement layer and clip at the wall of the lowered riverside terraces.
  function dapple(x,z,r,core=false){
    const {shadow}=cell([x,z]);
    const n=13,y=shadowLevel+noise(x*z)*.003;
    const q=(i,s)=>{
      const angle=2*Math.PI*i/n,dist=r*s*(.90+.15*noise(132*Math.cos(angle)+x));
      let u=x+dist*Math.cos(angle),v=z+.88*dist*Math.sin(angle);
      if(clip?.(u,v)){u=x;v=z;}
      return [u,y,v,[.012,.019,.009,core?(1-s)*.93:(1-s)*.74]];
    };
    const middle=q(0,0);
    for(let i=0;i<n;i++)tri(shadow,middle,q(i,1),q(i+1,1));
  }
  // Layered lobes with dark lower faces, light tips and broken edges.
  function lobe(x,z,base,r,h,tint){
    const {foliage}=cell([x,z]);
    // Unwrap the canopy by azimuth and height. A top-down projection
    // stretches each leaf vertically over the sides of the crown.
    const n=9,tree=r>1.22,scale=tree?3.9:1.27;
    const tip=(j,up)=>[x,base+h*up,z,tone(tint,up?1.07:.64),scale*(j+.5)/n,scale*up*.56,[0,up?1:-1,0]];
    const ring=(j,level)=>{
      const a=(j%n)*2*Math.PI/n+x;
      const f=noise(x*Math.cos(a)+z),g=noise(x+z*Math.sin(a));
      const k=level?.69+g*.29:.78+f*.38;
      const u=k*Math.cos(a),v=k*Math.sin(a),rise=(level?.58:.19)+.23*f;
      // Share smooth, slightly perturbed normals at each edge. Rendering
      // the outward winding keeps the leafy undersides naturally shaded.
      return [x+r*u,base+h*rise,z+.89*r*v,tone(tint,(level?.74:.49)+g*.32),
        scale*j/n,scale*rise*.56,[u,(rise-.46)*2.1,v]];
    };
    for(let i=0;i<n;i++){
      const a=ring(i,0),b=ring(i+1,0),c=ring(i+1,1),d=ring(i,1);
      tri(foliage,a,c,b);tri(foliage,a,d,c);tri(foliage,d,tip(i,1),c);tri(foliage,b,tip(i,0),a);
      // Hanging sprays break the silhouette. Their individual tips fade
      // into holes in the same leaf texture, no separate meshes or sprites.
      const t=noise(x+i*31+z);
      if(!tree&&i%2===0)continue;
      const angle=x+2*Math.PI*(i+.5)/n,k=.99+.28*t;
      const u=k*Math.cos(angle),v=k*Math.sin(angle);
      const fringe=[x+r*u,base+h*(.055+t*.27),z+.89*r*v,tone(tint,.62+t*.49),scale*(i+.5)/n,-.08,[u,-.51,v],.31];
      tri(foliage,d,c,fringe);
    }
  }
  const verdant=[0x548044,0x607b38,0x3e6237,0x6f8d47,0x577343];
  function crown([x,z,r],newStem){
    if(!nearby.has(key(x,z)))return;
    const yaw=x-z,at=project([x,z],yaw),low=3.06+noise(x)*.85;
    const fork=P(at(.17,0),2.45+noise(z)*.48);
    if(newStem){
      beam(P([x,z],.028),fork,.204+.078*noise(x),0x635846);
      for(let j=0;j<4;j++)beam(P(at(.05,0),.66),P(project([x,z],j*1.56+yaw)(.63,0),.05),.087,0x685c45);
    }
    for(let j=0;j<4;j++){
      const angle=yaw+2.09*j;
      const aim=project([x,z],angle);
      const q=aim(j===3?0:r*.46,0);
      const y=low+(j===3?r*.39:noise(q[1])*.77);
      const hue=verdant[Math.floor(noise(angle)*4.99)];
      if(newStem&&j<3){
        const elbow=P(aim(r*.22,0),low+.23);
        beam(fork,elbow,.132,0x635947);
        beam(elbow,P(q,y+.85),.086,0x6e614e);
      }
      lobe(...q,y,r*(j===3?.74:.59),r*.64,hue);
    }
    dapple(x,z,r*1.3);dapple(x,z,r*.35,true);
    // Darken the trunk contact, with uneven radiating root tips to
    // interrupt the hard cut between existing tree sprites and turf.
    dapple(x,z,.86,true);
    if(!newStem&&x>330&&x!==455.5&&x<590)for(let j=0;j<3;j++){
      const dir=project([x,z],yaw+j*2.09);
      const q=dir(.53+.24*noise(x+j),0);
      beam(P(dir(.04,0),.22),P(q,.026),.077,0x594b37,.054);
    }
    if(newStem){
      for(let i=0;i<5;i++){
        const q=at(.82*Math.cos(i*1.26),.8*Math.sin(i*1.26));
        lobe(...q,.032,.45+.19*noise(z+i),.21+.37*noise(i+x),i%2?0x658140:0x849b45);
      }
    }
  }
  for(const row of existing)crown(row,false);
  for(const row of added)crown(row,true);
  decorate?.({beam,panel,P,dapple,lobe,slab});
  for(const {p,foliage,shadow} of cells.values())for(const buf of [foliage,shadow]){
    if(!buf.position.length)continue;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(buf.position,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(buf.color,4));
    if(buf.uv.length)geo.setAttribute('uv',new THREE.Float32BufferAttribute(buf.uv,2));
    if(buf===foliage)geo.setAttribute('normal',new THREE.Float32BufferAttribute(buf.normal,3));
    const mesh=new THREE.Mesh(geo,buf===foliage?leaves:soil);
    mesh.name=buf===foliage?(name??'盤花河畔')+'樹叢':(name??'盤花')+'樹蔭';
    group(...p).add(mesh);
  }
}

// Secondary paths inside the park. Use the same control frame as the booth,
// play area, riverside walk and pergola. Cut the inside corners with two
// subdivision passes rather than joining long boxes across the grass.
function gardenEdges({panel,slab,lobe,dapple}){
  const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  function walk(points,w){
    for(let i=0;i<2;i++){
      const next=[points[0]];
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j];
        next.push(mix(a,b,.26),mix(a,b,.74));
      }
      next.push(points.at(-1));points=next;
    }
    const edges=[[],[]];
    for(let i=0;i<points.length;i++){
      const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const at=project(p,Math.atan2(b[1]-a[1],b[0]-a[0]));
      for(let k=0;k<2;k++){
        const q=at(0,(k-.5)*w);
        if(i)panel(edges[k][i-1],q,.053,.018,.115,0xb4a28e);
        edges[k].push(q);
      }
      if(i%3===1)panel(at(0,-w/2),at(0,w/2),.059,.004,.028,0xb2a69b);
    }
    slab([...edges[0],...edges[1].reverse(),edges[0][0]],.057,0xcac1b1);
  }
  walk([[378,-4417],[384.1,-4420],[391,-4422.2],[397,-4421],[402,-4426],[400,-4436],
    [413,-4444.2],[428,-4464],[447,-4472],[455,-4485],[462,-4502],[473,-4514],[498,-4540]],1.97);
  walk([[513.7,-4567.9],[518,-4571],[520.5,-4580],[526,-4587],[540,-4591],[551,-4587],[556.9,-4586]],2.2);
  walk([[520.5,-4578],[527,-4567],[539,-4566],[548,-4569],[556.6,-4571]],2.1);
  walk([[554,-4599],[545,-4593.8],[544,-4589],[541,-4583]],1.9);
  walk([[748,-4570.8],[753,-4570.8],[759,-4574],[767,-4572],[780,-4573],[791,-4572.1],[799,-4568],[800.5,-4566]],2.2);
  // Clustered groundcovers beside the paths, with gaps in front of each
  // shelter and sign. Vary the centres independently of the path controls.
  for(const [x,z,yaw,n] of [
    [278,-4364.3,-.48,6],[324,-4388,-.5,9],[371,-4421,-.67,6],
    [382,-4434,-.75,6],[402,-4443.5,-.57,8],[429,-4481,-.81,10],
    [448,-4490,-.32,8],[460,-4504,-1.45,6],[479,-4514,-.49,8],
    [494,-4511,-.57,10],[515,-4560.2,-.48,6],[516,-4573,-1.54,5],
    [528,-4564,.03,12],[532,-4592,-.12,7],[551,-4581,-.29,5],
    [555,-4606,-1.25,7],[578,-4622,-.91,8],[603,-4639,-.4,7],
    [680,-4640,-.5,9],[755,-4644,.39,11],[789,-4636,.51,8],
    [822,-4603,.29,6],[844,-4608,.53,5],[875,-4579,.42,7],[886,-4581,.21,6],
    [938,-4569,.12,7],[970,-4569,-.06,8],[1013,-4579,-.24,5],[1051,-4594,-.56,11],
    [1095,-4619,-.62,8],[1131,-4642,-.61,7]
  ]){
    const at=project([x,z],yaw);
    for(let j=0;j<n;j++){
      const p=at(j*.73,.32*Math.sin(3.8*j+x));
      const color=[0x648239,0x728e45,0x4a723c,0x749044][j%4];
      lobe(...p,.03,.65+.29*noise(x-j),.46+.25*noise(z+j),color);
      if(j%3===1)dapple(...p,2.38);
    }
  }
}

function bays({P,panel,beam,dapple}){
  for(const [x,z,yaw] of [[439,-4481.8,-.823],[708,-4663.2,.19],[801,-4633.1,.57],[955,-4569.5,.063],[1029,-4585.7,-.4]]){
    const at=project([x,z],yaw);
    panel(at(-2.64,1),at(2.64,1),.051,.06,3.55,0xb0a591);
    for(const u of [-1.7,1.7]){
      for(const v of [0,1.95]){
        const foot=at(u,v);
        beam(P(foot,.082),P(foot,.39),.184,0x8a8478);
        beam(P(foot,2.01),P(at(.63*u,v),2.59),.072,0x654a38);
      }
      panel(at(u,-.46),at(u,2.42),2.58,.18,.145,0x523c33);
    }
    for(const h of [.79,1,1.21])panel(at(-1.72,1.86),at(1.72,1.86),h,.143,.085,0x80593e);
    for(let i=0;i<6;i++)panel(at(-2.55,-.38+i*.54),at(2.55,-.38+i*.54),.081,.004,.017,0x756c59);
    for(const i of [-1.39,1.39])dapple(...at(i,.44),2.78,true);
  }

  // Keep the view across the water open at the pavilion. Two low seats
  // follow the side bays, with the river-facing and rear entrances free.
  for(const [x,z] of [[1004,-4571],[840,-4603]]){
    for(const j of x===840?[0,7]:[0,3,4,7]){
      const rim=(f,s)=>[x+s*Math.cos(f*Math.PI/4),z+s*Math.sin(f*Math.PI/4)];
      for(let i=0;i<4;i++)panel(rim(j,1.65+i*.13),rim(j+1,1.65+i*.13),.611,.092,.113,0x775744);
      for(const f of [.12,.88])beam(P(rim(j+f,1.72),.18),P(rim(j+f,1.72),.58),.072,0x5e594e);
    }
    dapple(x,z,4.1,true);
  }
  // Short wooden landing beside the upper walkway. Existing stair cuts,
  // 766–768.6 and 812.2–815.3, are on the opposite side of the path.
  const bleachers=project([772,-4646.3],.31);
  for(const x of [-4.5,4.5]){
    for(let i=0;i<3;i++){
      const at=bleachers(x,.36+i*.86);
      beam(P(at,.02),P(at,.93+i*.32),.051,0xbebfba);
    }
    beam(P(bleachers(x,.36),.93),P(bleachers(x,2.08),1.57),.046,0xd8d7d2);
  }
}

function streetFaces({panel}){
  // Existing frontage rings at both ends of the second road. A parapet,
  // horizontal sill bands and vertical joints break the flat repeat texture.
  for(const [a,b,wall] of [
    [[224,-4320],[260,-4319],0xbbab95],[[294,-4310],[330,-4302],0xc1b7a6],
    [[344,-4297],[382,-4288],0xc9bdae],[[658,-4485],[675,-4485],0xb4a998],
    [[1016.3,-4497],[1038,-4494.8],0xb0a799],
    [[1066.9,-4538.5],[1093,-4536.6],0xd1c7b7],[[1093,-4536.6],[1119.1,-4534.7],0xb7947f],
    [[1119.1,-4534.7],[1145.2,-4532.9],0xc2b5a4]
  ]){
    const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
    const at=project(a,Math.atan2(dz,dx)),bays=Math.round(span/5.42);
    for(const y of [3.28,6.42,9.57])panel(at(0,-.25),at(span,-.25),y,.4,.88,wall);
    for(let i=0;i<=bays;i++){
      const u=i*span/bays;
      panel(at(u-.14,-.33),at(u+.14,-.33),4.86,9.68,.68,wall);
      if(i===bays)continue;
      const next=u+span/bays;
      panel(at(u+.16,-.31),at(next-.16,-.31),2.75,.26,1.32,i%3===1?0x566866:0x7c766a);
      panel(at(u+.18,-.22),at(next-.18,-.22),1.3,2.47,.47,0x55615c);
      for(let j=1;j<4;j++){
        const v=u+(next-u)*j/4;
        panel(at(v-.033,-.5),at(v+.033,-.5),1.3,2.43,.076,0xa49c8d);
      }
    }
    panel(at(1.3,1.3),at(Math.min(span-1.3,8),1.3),10.44,1.93,2.63,wall);
  }
}
