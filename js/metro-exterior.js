// Outside, keep the surveyed station roofs, glass walls, railings and signs.
// Partition only the opaque stair / elevator stand-ins. These stay intact
// when the independent public concourse isn't loaded, including legacy tours.
export function setMetroReplacement(scene,code,active){
  scene.traverse(o=>{
    if(o.userData.metroPlaceholder===code){
      // Some legacy tours already hide the low-detail elevator when the
      // park entrance is in range. Restore exactly the previous visibility.
      if(active){
        o.userData.beforeMetro??=o.visible;
        o.visible=false;
      }else if('beforeMetro' in o.userData){
        o.visible=o.userData.beforeMetro;
        delete o.userData.beforeMetro;
      }
    }
    if(o.userData.metroThreshold===code)o.visible=active;
  });
}

export function metroExterior(plan,THREE){
  const group=new THREE.Group();
  group.name=plan.code+' station forecourt';
  const entry=new THREE.Group();
  entry.userData.metroThreshold=plan.code;
  entry.visible=false;group.add(entry);
  const cube=new THREE.BoxGeometry(),stone=new THREE.MeshLambertMaterial();
  const pieces=new Map(),labels=new Set(),dummy=new THREE.Object3D();
  const steel=0x98a5a9,coal=0x39454a,cream=0xe6e6dc;
  const round=new THREE.CylinderGeometry(.5,.5,1,24);
  const up=new THREE.Vector3(0,1,0);
  function add(parent,shape,ink){
    const key=parent.id+':'+shape.id;
    if(!pieces.has(key))pieces.set(key,{parent,shape,parts:[]});
    dummy.updateMatrix();
    pieces.get(key).parts.push([dummy.matrix.clone(),ink]);
  }
  function basis(p,angle){
    const c=Math.cos(angle),s=Math.sin(angle);
    const at=(r,h,d)=>[p.x+c*r+s*d,p.y+h,p.z-s*r+c*d];
    function box(parent,r,h,d,w,H,D,ink,pitch=0,tilt=0){
      dummy.position.set(...at(r,h,d));dummy.rotation.set(pitch,angle,tilt,'YXZ');
      dummy.scale.set(w,H,D);add(parent,cube,ink);
    }
    function oval(parent,r,h,d,w,H,D,ink){
      dummy.position.set(...at(r,h,d));dummy.rotation.set(0,angle,0);
      dummy.scale.set(w,H,D);add(parent,round,ink);
    }
    function bar(a,b,w,ink){
      const start=new THREE.Vector3(...at(...a)),end=new THREE.Vector3(...at(...b));
      dummy.position.copy(start).lerp(end,.5);
      dummy.scale.set(w,start.distanceTo(end),w);
      dummy.quaternion.setFromUnitVectors(up,end.sub(start).normalize());
      add(group,round,ink);
    }
    function label(parent,r,h,d,w,H,paint,W=768,height=160){
      const canvas=document.createElement('canvas');canvas.width=W;canvas.height=height;
      paint(canvas.getContext('2d'));
      const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;map.anisotropy=4;
      const plate=new THREE.Mesh(new THREE.PlaneGeometry(w,H),new THREE.MeshBasicMaterial({map}));
      plate.position.set(...at(r,h,d));plate.rotation.y=angle;
      parent.add(plate);labels.add(plate);
    }
    return {box,label,oval,bar};
  }
  // The mouth is d=0. All headhouse dimensions are scene estimates
  // within the mapped envelopes; positive d faces the public pavement.
  // Photographic checks, not textures:
  // https://commons.wikimedia.org/wiki/File:Exit_4,_Sanduo_Shopping_District_Station_20221224.jpg
  // (also 1, 2, 3 and 5–7 in the same 2022-12-24 series).
  // https://commons.wikimedia.org/wiki/File:Exit_3,_KMRT_Central_Park_Station_20221121.jpg
  // and exit 2 of the same 2022-11-21 series.
  function nameplate(id){
    return c=>{
      c.fillStyle='#e6e4dd';c.fillRect(0,0,768,160);
      c.fillStyle='#51706c';c.fillRect(0,105,768,55);
      c.fillStyle='#a5253b';c.beginPath();c.arc(70,55,43,0,2*Math.PI);c.fill();
      c.textAlign='center';c.fillStyle='white';c.font='bold 43px sans-serif';c.fillText('R8',70,69);
      c.font='bold 76px sans-serif';c.fillStyle='#202627';c.fillText('三多商圈站',352,82);
      c.fillStyle='white';c.font='38px sans-serif';c.fillText('Sanduo Shopping District',295,146);
      c.fillStyle='#edb752';c.strokeStyle='#3c3930';c.lineWidth=5;c.font='bold 145px sans-serif';
      c.strokeText(id,673,132);c.fillText(id,673,132);
    };
  }
  function portalStairs(frame,w,park,{count:n,run,rise,top}){
    const {box,bar}=frame;
    const granite=park?0x66666a:0xb59c89,r=w/2-.27;
    for(let i=0;i<n;i++){
      const y=(i+1)*rise;
      box(group,0,y-.07,-run*(i+.5),w-.48,.14,run+.005,granite);
      box(group,0,y-.017,-run*i,w-.49,.033,.056,cream);
      box(group,0,y+.003,-run*i-.067,w-.53,.006,.015,coal);
    }
    box(group,0,n*rise-.06,-(top+run*n)*.5,w-.45,.12,top-run*n,granite);
    for(const side of [-r,r]){
      box(group,side,.06,-1.7,.41,.47,3.65,park?0x9e9c95:0x30373a);
      for(const z of [-.19,-1.96,-3.12]){
        const y=z>-.2?1:1.54;
        bar([side,.18,z],[side,y,z],.053,steel);
      }
      for(const y of [.77,1]){
        bar([side,y,.03],[side,y+.54,-1.96],.054,steel);
        bar([side,y+.54,-1.96],[side,y+.54,-3.23],.054,steel);
      }
    }
    // Recessed descent behind the approach steps. The real walk hands
    // over to the concourse renderer on the upper landing.
    if(plan.code!=='R9')descent(frame,w,top,n*rise,plan.code==='R13'?.96:.21);
  }
  function descent({box,bar,label},w,top,h,divider=.21){
    for(let i=0;i<9;i++)box(group,0,h-.074-i*.101,-top-.17-i*.34,w-.5,.155,.335,i%2?coal:0x545955);
    if(plan.code==='R13'){
      // Open-sided pavilion: sightlines across the escalators stay open.
      box(group,0,.28,-7.1,w-.42,.66,.15,0x3f4d4f);
      for(const s of [-1,1]){
        box(group,s*2.57,1.45,-6.48,.086,2.48,.087,steel);
        box(group,s*2.57,.79,-8,.07,1.53,3.15,0x738986);
      }
    }else{
      box(group,0,.77,-6.67,w-.2,1.96,.11,0x283338);
      for(const y of [1.34,1.44,1.54])box(group,0,y,-6.598,w-.3,.024,.05,0x596669);
      for(const d of [4.65,5.98])box(group,0,2.91,-d,w-.7,.059,.128,0xfbf4da);
    }
    box(group,0,2.39,-6.48,w-.58,.41,.14,0x22363c);
    label(group,0,2.39,-6.393,1.86,.38,c=>{
      c.fillStyle='#e8f1f3';c.font='bold 110px sans-serif';c.textAlign='center';
      c.fillText('↓ B1  穿堂層',384,122);
    });
    for(const side of [w/2-.53,divider,-w/2+.53]){
      bar([side,h+.84,-top],[side,.65,-6.5],.09,0x292d31);
      box(group,side,.61,-4.82,.118,.66,3.12,0x758784,-.27);
    }
  }
  function sanduo(frame,id,w,len){
    const {box,oval,label}=frame;
    const signWidth=Math.min(4.85,w-.45);
    if(id==='1'){
      // Glass doors below the projecting glazed awning, clear centre.
      for(const sign of [-1,1]){
        box(group,sign*2.44,1.8,-.45,2.2,3.85,.105,0x658481);
        for(const j of [1.37,1.92,2.98,3.6])box(group,sign*j,1.8,-.362,.088,3.85,.12,steel);
        box(group,sign*2.42,1.07,-.39,2.1,.075,.05,0x28648d);
        box(group,sign*3.68,1.7,-4,.14,3.91,7.6,coal);
      }
      box(group,0,3.35,-.4,7.58,1.26,.38,cream);
      box(group,0,4.01,.33,7.85,.12,1.67,0x8db9b5);
      for(let i=-3;i<=3;i++)box(group,i*1.12,3.95,.33,.073,.21,1.78,steel);
      box(group,0,3.9,-4.4,w,.23,7.9,steel);
      box(group,0,1.73,-6.4,w,4.13,.16,0x324044);
      box(group,0,-.068,-3.2,w,.115,6.4,0xb7b8ac);
      label(group,0,3.33,-.201,3.74,.763,nameplate(id));
      return;
    }
    // Entrance 2 already has its own surveyed steps and landing.
    if(id==='2'){
      const {count,rise,top}=plan.info[id].risers;
      descent(frame,w,top,count*rise);
      return;
    }
    portalStairs(frame,w,false,plan.info[id].risers);
    const start=2.68;
    for(const side of [-1,1]){
      const r=side*(w/2-.11);
      box(group,r,.47,-(start+len)/2,.285,1.32,len-start,0x30393b);
      for(let i=0;i<7;i++){
        const span=(len-start)/7,depth=start+span*(i+.5),h=3.92-i*.315;
        box(group,r,(1.02+h)/2,-depth,.092,h-1.02,span,0x477a76);
        box(group,r,h/2,-depth+span/2,.197,h,.117,steel);
        for(let j=1.42;j<h;j+=.43)box(group,r,j,-depth,.13,.044,span,0x8ca9a4);
      }
    }
    box(group,0,1.1,-len,w,2.57,.18,steel);
    for(let i=0;i<7;i++){
      const span=(len-start)/7,depth=start+span*(i+.5),h=3.92-i*.315;
      box(group,0,h+.07,-depth,w+.12,.288,span+.055,0xbecdc9);
      box(group,0,h+.098,-depth+span/2,w+.16,.33,.13,steel);
      if(i<4)box(group,0,h-.11,-depth,w*.58,.077,.1,cream);
    }
    oval(group,0,4.07,-2.79,w+.13,.24,2.51,0x94b8b3);
    oval(group,0,3.87,-2.8,w*.81,.29,2.12,0xb9c0ba);
    box(group,0,3.37,-2.75,w,.72,.34,cream);
    label(group,0,3.37,-2.57,signWidth,.65,nameplate(id));
  }
  function gardenGate(frame,id,w,len){
    const {box,bar,label}=frame;
    portalStairs(frame,w,true,plan.info[id].risers);
    // Raised white wings on yellow splayed braces, perforated centre.
    for(const s of [-1,1]){
      const half=w*.27;
      box(group,s*half,4.37,-len/2+1.2,w*.54,.19,len+1.24,0xeee9db,0,s*.047);
      for(const pos of [3.68,10.84,len-4.36]){
        bar([s*(w/2-.23),.44,-pos],[s*1.16,4.32,-pos-2.1],.177,0xe2a322);
        bar([s*(w/2-.23),.44,-pos],[s*1.16,4.32,-pos+2.1],.177,0xe2a322);
      }
      box(group,s*(w/2-.21),.53,-len/2,.37,1.37,len,0x938d86);
      for(const h of [1.29,1.6])box(group,s*(w/2-.21),h,-len/2,.047,.047,len,steel);
      for(let j=2;j<len;j+=1.6)box(group,s*(w/2-.21),1.22,-j,.061,.88,.061,steel);
      box(group,s*(w/2-.21),.99,-.67,.78,2.24,1.47,0x978f84);
      label(group,s*(w/2-.21),1.22,.145,.56,1.67,c=>{
        c.fillStyle='#f8f6ee';c.fillRect(0,0,164,512);
        c.textAlign='center';c.fillStyle='#b73549';c.beginPath();c.arc(82,42,38,0,2*Math.PI);c.fill();
        c.fillStyle='#fff';c.font='bold 41px sans-serif';c.fillText('R9',82,58);
        c.font='bold 58px sans-serif';c.fillStyle='#282f34';
        [...'中央公園站'].forEach((ch,i)=>c.fillText(ch,82,148+62*i));
        c.fillStyle='#bd8612';c.font='bold 100px sans-serif';c.fillText(id,82,497);
      },164,512);
    }
    // Narrow street totem on the road side of exit 2. Exit 3 has
    // louvres on the stair cheeks instead of this freestanding sign.
    if(id==='2'){
      const edge=-3.34;
      box(group,edge,1.94,3.6,.76,4.27,.44,cream);
      box(group,edge,3.82,3.6,.8,.72,.46,0x214d78);
      box(group,edge,3.37,3.6,.76,.17,.45,0xbe4042);
      box(group,edge,.67,3.6,.76,.055,.45,0x447b98);
      label(group,edge,2.13,3.83,.7,2.24,c=>{
        c.fillStyle='#262e34';c.textAlign='center';c.font='bold 43px sans-serif';
        c.fillText('出口 2',82,59);
        c.font='bold 58px sans-serif';
        [...'中央公園站'].forEach((ch,i)=>c.fillText(ch,82,157+67*i));
      },164,512);
      label(group,edge,3.84,3.84,.72,.44,c=>{
        c.fillStyle='white';c.textAlign='center';c.font='bold 109px sans-serif';c.fillText('R9',128,120);
      },256,160);
    }else for(const s of [-1,1]){
      box(group,s*(w/2-.22),1.03,-1.95,.72,2.23,1.54,0x999c98);
      for(let i=0;i<17;i++)box(group,s*(w/2-.22),.46+i*.082,-1.95,.74,.025,1.45,0x595e5e);
    }
    box(group,0,4.245,-len/2,2.05,.055,len-.36,0x939491);
    for(let i=0;i<len-.5;i+=.286)
      box(group,0,4.21,-i-.23,2.06,.05,.105,0xc2c0b6);
  }
  for(const e of plan.edges){
    if(e.kind!=='street'||!e.a.id.startsWith('out'))continue;
    const id=e.a.id.slice(3),portal=plan.info[id],theta=Math.PI-portal.bearing*Math.PI/180;
    const frame=basis(plan.nodes['apron'+id]||e.a,theta),{box,label}=frame;
    if(plan.code==='R8'){
      const widths=[0,7.45,6.46,5.28,5.06,5.27,5.98,4.86];
      const depths=[0,14.9,22,17.23,13.25,13.43,15.37,14.67];
      sanduo(frame,id,widths[id],depths[id]);
    }
    if(plan.code==='R9'&&id!=='1')gardenGate(frame,id,id==='2'?4.8:5.04,id==='2'?25.7:24.3);

    const w=plan.code==='R13'?[0,5.8,5.1,4,3.35][id]:3.3;
    // Surface aprons with stone joints and a narrow warning strip at the
    // exact threshold. Do not lay new surfaces over the park's sunken court.
    if((plan.code==='R9'||plan.code==='R7')&&id==='1')continue;
    if(plan.code==='R6'&&['1','3'].includes(id))continue;
    box(entry,0,-.076,1.91,w,.139,3.82,0xadaaa0);
    for(let i=0;i<6;i++)box(entry,0,-.005,.6*i+.31,w-.04,.006,.584,i%2?0xc1bcb2:0xbab6ac);
    for(const s of [-1,1]){
      box(entry,s*(w/2-.075),-.001,1.9,.093,.012,3.8,0x716e65);
      box(entry,s*(w/2-.23),.002,1.9,.028,.012,3.8,cream);
    }
    box(entry,0,.009,.18,w-.27,.017,.29,0xd0ae64);
    for(let i=-Math.floor(w*4)+2;i<=Math.floor(w*4)-2;i++)
      for(const z of [.12,.24])box(entry,i*.125,.022,z,.055,.017,.058,0xfbdb86);
    // Open landings retain the street-side geometry while the stair model
    // takes over inside. The stair hall is a separate render pass.
    if(plan.code==='R13'&&id==='4'){
      // Existing ribbed canopy and curved station sign are in the park.
      // Add the short approach and pair of moving-stair handrails beneath it.
      portalStairs(frame,6.6,true,portal.risers);
      frame.bar([-1.23,.16,-.08],[-1.23,.92,-.08],.055,steel);
      frame.bar([-1.23,.92,-.08],[-1.23,1.4,-1.65],.066,steel);
      frame.bar([-1.23,1.4,-1.65],[-1.23,1.4,-2.27],.066,steel);
      frame.bar([-1.23,.49,-2.27],[-1.23,1.4,-2.27],.055,steel);
      for(const r of [1.84,2.88]){
        frame.bar([r,1.38,-4.05],[r,.64,-6.5],.095,coal);
        box(group,r,.635,-5.23,.13,.73,2.51,steel,-.28);
      }
      for(const r of [-3.26,3.26])box(group,r,.77,-6.84,.12,1.59,7.03,0x78918f);
      continue;
    }
    if(['R13','R6','R7'].includes(plan.code)){
      box(entry,0,-.062,-2.03,w,.104,4.11,0x716b64);
      for(let i=0;i<11;i++){
        const d=-.17-i*.34;
        box(entry,0,-.01,d,w,.032,.31,i<3?0xa39883:i<6?0x696658:0x454949);
        box(entry,0,.007,d+.147,w,.01,.022,i%3?0x938d7a:0xd9c687);
      }
      const r=w/2-.15;
      for(const s of [-1,1]){
        box(entry,s*r,.56,-1.72,.071,.79,3.48,steel,.05);
        box(entry,s*r,.99,-1.72,.095,.09,3.48,coal,.05);
        box(entry,s*r,1.05,-.1,.11,.108,.33,steel);
      }
      box(entry,0,1.41,-3.68,w,3.12,.06,0x263541);
      label(entry,0,1.89,-3.638,Math.min(w-.6,2.48),.49,c=>{
        c.fillStyle='#16272e';c.fillRect(0,0,768,160);
        c.font='bold 91px sans-serif';c.fillStyle='#f7f5e6';c.textAlign='center';
        c.fillText('↓  B1   穿堂層',384,114);
      });
      for(let i=0;i<3;i++)box(entry,0,2.49,-.49-.81*i,w*.48,.056,.107,0xfff5db);
    }
  }
  for(const [key,l] of Object.entries(plan.lifts)){
    if(key==='P')continue;
    const {box}=basis({x:l.x,y:l.upper,z:l.z},Math.atan2(l.dx,l.dz));
    if(plan.code==='R13'&&key==='4')continue; // ramp and landing in northCourt
    if(plan.code==='R8'){
      const {oval,label}=basis({x:l.x,y:l.upper,z:l.z},Math.atan2(l.dx,l.dz));
      for(const s of [-1,1]){
        box(entry,s*1.59,1.96,0,.147,4.12,3.06,cream);
        box(entry,s*1.62,.2,0,.171,.46,3.08,coal);
        for(let j=0;j<6;j++)box(entry,s*1.64,.61+j*.55,0,.061,.026,3.16,steel);
      }
      box(entry,0,3.76,0,3.31,1.13,3.11,cream);
      oval(entry,0,4.39,0,4.13,.31,4.28,steel);
      label(entry,0,3.76,1.57,2.59,.556,c=>{
        c.fillStyle='#e6e4dd';c.fillRect(0,0,768,160);c.fillStyle='#124f7f';
        c.font='bold 88px sans-serif';c.textAlign='center';c.fillText('R8   電梯 '+key,384,110);
      });
    }
    // Apron stops at the sill. Keep door travel and the chair path open.
    box(entry,0,-.068,2.67,3.34,.127,2.7,0xb4b1a7);
    for(const s of [-1,1]){
      box(entry,s*1.49,-.003,2.67,.101,.011,2.7,steel);
      box(entry,s*1.28,.003,2.67,.054,.011,2.7,cream);
    }
    for(let i=0;i<9;i++)box(entry,0,.002,1.51+i*.051,1.61,.014,.027,0x707773);
  }
  for(const {parent,shape,parts} of pieces.values()){
    const mesh=new THREE.InstancedMesh(shape,stone,parts.length);
    mesh.frustumCulled=false;
    const color=new THREE.Color();
    parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c).convertSRGBToLinear());});
    parent.add(mesh);
  }
  return {group,dispose(){
    group.parent?.remove(group);group.traverse(o=>{if(o.isInstancedMesh)o.dispose?.();});
    for(const o of labels){o.material.map.dispose();o.material.dispose();o.geometry.dispose();}
    cube.dispose();round.dispose();stone.dispose();
  }};
}
