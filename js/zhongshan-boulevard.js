// Zhongshan 2nd Rd. s increases south from Xintian, q increases west.
// Survey coordinates are the basis for footprints. Heights, tree spacing,
// colours and sign areas are visual approximations (see three-walk-dec16).
const u=51.2/Math.hypot(51.2,141.2),v=141.2/Math.hypot(51.2,141.2);
const at=(s,q)=>[1175.4+s*u-q*v,-1261.6+s*v+q*u];
// Only the outlines rebuilt below. Do not let a 9.45 m fallback fill
// a recessed café, fuel canopy, column bay or setback a second time.
export const zhongshanBlocks=new Set(['1148,-1323','1130,-1310','1142,-1255','1184,-1217','1186,-1212','1194,-1187',
  '1200,-1171','1195,-1136','1213,-1054','1228,-1016','1230,-1010','1267,-910','1304,-774','1132,-1266','1220,-940']);

// Two Overture infill polygons enclose cars and low perimeter rails.
// Two more would re-extrude the opposite arcades through their glazing.
export const zhongshanInfill=new Set(['1133,-1288','1267,-950','1219,-1268','1319,-993']);

// Keep the control points at the 3 zebra crossings. These are NOT the
// centres of the southbound roadway or the separate east pavement.
const runs=[[-97,-31,-5.17], [6,147,-2.73],[196,244,-3.05],[257,287,-2.48],
  [300,338,-2.32],[373,406,-.87],[410,445,-1.79],[446,481,-2.94]];
export function boulevardGround({strip,quad,finish}){
  finish('zsGranite','concrete_pavement_02.jpg',0xc2c6c7);
  const band=(s,t,q,r,h,type)=>quad(at(s,q),at(s,r),at(t,q),at(t,r),h,type);
  // Respect the two small laneway returns at Renyi and the two sides of
  // each open fuel forecourt. No zebra stripes at private driveways.
  for(const [s,t,q,r] of [[-105,-22,-5.5,5],[-6,155,-3,7],[188,246,-3.45,8],
    [254,290,-2.95,9],[298,343,-2.5,8],[363,407,-1.1,7.8],[407,446,-2.15,8],[446,496,-3.12,8]])
    band(s,t,q,r,.0735,'zsGranite');
  for(const [a,b,k] of runs){
    band(a,b,k-.02,k+.09,.081,'parkCurbRed');
    band(a,b,k+.09,k+.26,.08,'slabs');
    for(let i=a+.8;i<b;i+=3.6)band(i,i+.038,k+.26,k+5.1,.076,'scooterBay');
    if(a>0){
      for(let i=a+3;i<b-3;i+=9)band(i,i+.08,k-2.25,k,.066,'line');
      for(let i=a+2;i<b-7;i+=11)band(i,i+2.6,k-5.63,k-5.52,.066,'line');
    }
  }
  for(const [a,b] of [[-107,-23],[-5,155],[189,342],[365,501]])
    band(a,b,-33.7,-39.4,.073,'slabs');
  for(const [a,b] of [[-44.8,-19.7],[300,344]]){
    band(a,b,6.82,38.71,.07,'road');
    for(let s=a+1;s<b;s+=2.6)band(s,s+.096,9.3,14.4,.073,'line');
  }
  // Yellow central painted refuge segments seen south of Qingnian. No
  // raised divider, no claim that a person can cross between the junctions.
  for(const [a,b] of [[191,207],[327,343],[365,383]]){
    for(const q of [-15.92,-14.24])band(a,b,q,q+.105,.066,'yellow');
    for(let s=a;s<b-1;s+=1.14)
      strip([at(s,-15.92),at(s+.86,-14.14)],.12,'yellow',.066);
  }
}

export function boulevardObjects({nearby,key,group,panel,beam,tree,P,slab}){
  if(!nearby.has(key(...at(176,0))))return;
  const face=(a,b,q,y,h,w,c)=>panel(at(a,q),at(b,q),y,h,w,c);
  const end=(s,l,r,y,h,w,c)=>panel(at(s,l),at(s,r),y,h,w,c);
  const post=(s,q,y,h,w,c)=>beam(P(at(s,q),y),P(at(s,q),h),w,c);
  const lintel=0xccc6ba,dark=0x414746,slate=0x586c76;
  // Repeat only the components of each photographed façade. Storefronts
  // sit behind a real overhang with exposed side walls and a covered walk.
  function block(a,b,q,back,h,ink,glass,pitch,n,style='office'){
    const out=Math.sign(q),width=Math.abs(back-q),ledge=style==='brick'?.46:.22;
    const door=q+out*2.56,top=4.45;
    face(a,b,(q+back)/2,(h+top)/2,h-top,width,ink);
    face(a,b,(door+back)/2,2.23,4.46,width-2.56,0x6a665e);
    face(a,b,door-out*.045,2.04,3.58,.09,0x344649);
    const bays=Math.max(2,Math.round((b-a)/pitch));
    const d=(b-a)/bays;
    for(let i=0;i<=bays;i++){
      const s=a+i*d;
      face(s-.19,s+.19,q+out*.35,2.16,4.32,.61,ink);
      face(s-.07,s+.07,door-out*.16,1.91,3.7,.18,ink);
      if(i<bays)face(s+.24,s+d-.24,door-out*.19,3.5,.32,.17,0x898c82);
    }
    face(a,b,q-out*.16,4.31,.69,.5,ink);
    const step=(h-4.85)/n;
    for(let j=0;j<n;j++){
      const y=4.86+step*(j+.47);
      face(a+.35,b-.35,q-out*.074,y,step*(style==='slotted'?.88:.53),.17,glass);
      if(style!=='slotted')face(a+.19,b-.19,q-out*.17,y-step*.29,.143,ledge,ink);
      for(const s of [a-.06,b+.06]){
        end(s,q+out*2.9,back-out*2.1,y,step*.46,.155,glass);
        for(let k=5.5;k<width-2.2;k+=4.1)
          end(s+(s<a?-.1:.1),q+out*k,q+out*(k+.72),y,step*.54,.144,ink);
      }
      if(style==='brick')for(let i=0;i<bays;i++){
        const x=a+i*d,accent=(i+j)%4;
        face(x+.42,x+d-.42,q-out*.43,y-.61,.68,.58,accent===1?0x757c74:0xa69f91);
        if(accent===0)face(x+.49,x+d-.49,q-out*.85,y+.77,.1,.42,0x507467);
      }
    }
    for(let s=a+d;s<b-.25;s+=d){
      const w=style==='slotted'?.68:style==='brick'?.42:.19;
      face(s-w/2,s+w/2,q-out*.21,(h+4.6)/2,h-4.6,.35,ink);
      if(style==='office')face(s-d/2-.028,s-d/2+.028,q-out*.19,(h+4.8)/2,h-4.8,.08,dark);
    }
    face(a,b,q,(h+.12),.26,.54,ink);
  }
  // Limit signage to legible permanent names facing the street.
  function sign(s,q,y,w,h,text,fg,bg){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
    const c=canvas.getContext('2d');
    c.fillStyle=bg;c.fillRect(0,0,512,96);c.textAlign='center';c.textBaseline='middle';
    c.font='bold 59px sans-serif';c.fillStyle=fg;c.fillText(text,256,50,482);
    const tex=new THREE.CanvasTexture(canvas);tex.encoding=THREE.sRGBEncoding;
    const m=new THREE.MeshBasicMaterial({map:tex});
    m.addEventListener('dispose',()=>tex.dispose());
    const obj=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m),p=at(s,q);
    obj.position.set(p[0],y,p[1]);obj.rotation.y=Math.atan2(v,-u);
    group(...p).add(obj);
  }
  // In the Nov 2025 pedestrian imagery the building stops before
  // the CPC roof. A solid block at the second outline hides all the pumps.
  block(-112.9,-68,4.62,26.6,37,0x97948b,0x536164,4.81,10);
  face(-93,-68.1,4.03,4.34,1.09,.63,0x272c2c);
  for(let i=0;i<9;i++)for(let x=-109;x<-68;x+=4.93){
    face(x,x+1.16,4.12,6.03+i*3.2,.69,.71,0xc9c6ba);
    face(x+.08,x+.68,3.743,6.03+i*3.2,.47,.09,0x737571);
  }
  end(-67.74,6,24.3,21.36,24.5,.24,0x427363);
  face(-61.44,-47.6,18.57,4.88,.74,18.14,0xeee9db);
  for(const [y,h,c] of [[4.65,.46,0x21558f],[5.15,.23,0xc33c37]]){
    face(-61.51,-47.52,9.46,y,h,.14,c);
    for(const x of [-61.47,-47.58])end(x,9.46,27.6,y,h,.155,c);
  }
  sign(-53.4,9.375,4.89,4.8,.86,'C P C','#1b4981','#eee9db');
  for(const x of [-58,-51])for(const q of [12,19.1,25.5]){
    face(x-.34,x+.34,q,2.29,4.39,.72,0xbbae93);
    face(x-1.53,x+1.61,q,.18,.26,1.3,0x5d6670);
    face(x+.36,x+1.34,q,1,.9,.74,0x3e4b51);
    face(x+.4,x+1.29,q,1.67,.53,.63,0xe3e3d7);
  }
  // Roadside camera 6VxLspOpx1V1kPdY_n9cxA and apron view
  // AReSo8O30-n6F358hH-UaQ look across the lot to the yellow façade.
  // Keep the solid rear neighbour and the low wall beside the fuel island.
  block(-39,-19.6,39,57.25,15.42,0xd5bb80,0x706f63,4.87,3);
  face(-39,-19.6,38.59,3.84,1.2,.51,0xe4b533);
  sign(-28,38.27,3.9,7.02,1.05,'小北百貨','#14264b','#efbd38');
  sign(-26,38.74,14.71,7.62,1.11,'小北百貨','#172d59','#d8bf89');
  for(const s of [-36.7,-32.2,-27.6])post(s,42,15.48,17.01,.068,0x55534d);
  face(-37,-26.7,46.9,17.07,.2,11.05,0x555856);
  end(-45.4,9.47,39,1.06,2.09,.25,0x894f3e);
  end(-45.4,18,39,2.63,1.07,.23,0xdcd9ce);
  for(let j=10;j<39;j+=3)post(-45.42,j,.062,2.21,.13,0xafa9a2);
  for(const [a,b] of [[-44.7,-34.8],[-33.2,-21.7]]){
    face(a,b,6.8,.37,.052,.051,0xbe7a31);
    for(let j=a;j<=b;j+=1.85)post(j,6.8,.05,.37,.029,0xc3863f);
  }
  face(-31.1,-27.7,7.08,1.76,1.73,.094,0x92918c);
  sign(-29.4,7.01,2.39,3.42,.48,'新崛江停車場','#ffffff','#386149');
  for(const x of [-30.9,-27.9])post(x,7.08,.05,2.62,.049,0x77786e);
  // Looking inland across the bus shelter, the white wing stands well
  // back from Lingya Road. Keep the short barriers on the lot side.
  block(301.1,317.9,38.2,67.9,15.7,0xd3d0c3,0x767675,4.47,3);
  face(301,317.9,38.08,9.98,11.44,.29,0xc9c6b9);
  for(let y=6.5;y<15.4;y+=3.29)face(310.7,312.41,37.89,y,1.15,.13,0x514f49);
  for(const [a,b] of [[300.2,318.7],[326.52,343.87]]){
    for(let j=a;j<b-1.59;j+=1.89){
      for(const k of [j,j+1.57])post(k,7.2,.07,.52,.034,0xb3b5ae);
      face(j,j+1.57,7.2,.51,.064,.062,0xd5d1c8);
    }
  }
  block(-74,-53,-41.8,-51.7,8.68,0xb97742,0x434951,5,1);
  block(-52.7,-26,-40.4,-51.28,10,0xc88536,0x83918e,4.4,1);
  face(-52.7,-26,-40.03,8.26,2.9,.28,0xb5844c);

  // The red hipped roof and a two-sided corner billboard distinguish the
  // café from the tall glazed building across Qingnian. No ad copy.
  const ring=[[-4.72,10.4],[-1,7.1],[7.6,7.1],[10.8,10.8],[10.8,34],[-4.72,34]];
  const shell=ring.map(p=>at(...p));shell.push(shell[0]);slab(shell,4.06,0xd8d4c6);
  for(let i=0;i<ring.length;i++){
    const a=shell[i],b=shell[i+1];
    panel(a,b,4.27,.93,.36,0xe6e4df);panel(a,b,8.14,6.84,.21,0x918d84);
    panel(a,b,11.51,.28,.92,0x713d2a);
    post(...ring[i],.06,4.04,.255,0xd5d1c8);
  }
  face(-2.8,9.8,23.2,2.12,4.1,19.85,0x364144);
  face(-1.4,7.7,8.685,2,3.91,.1,0x364850);
  for(let j=-1.26;j<7.7;j+=1.45)face(j,j+.09,8.59,2,3.93,.125,0x917252);
  end(-2.94,13.4,32.7,2,3.9,.127,0x516168);
  for(let j=13.7;j<32.5;j+=1.53)end(-3.05,j,j+.1,2.02,3.97,.11,0x9d805f);
  face(-1.4,7.7,10.96,2.13,4.1,4.49,0x544b43);
  for(let q=11.5;q<33;q+=3.7){
    end(-4.89,q,q+1,9.55,2.5,.22,0x454842);
    end(-4.92,q,q+1,6.27,1.59,.23,0x505353);
    post(-4.52,q,.09,4,.23,0xd7d5d2);
  }
  face(-1,7.54,6.93,8.17,6.71,.24,0x3d5460);
  panel(at(-4.83,10.28),at(-1,6.91),8.16,6.71,.23,0x516d73);
  sign(3.36,6.86,4.26,5.2,.88,'COFFEE WAKE UP','#2d2928','#e5e2df');
  const rim=[[-5.41,6.8],[11.57,6.8],[11.57,34.61],[-5.41,34.61]];
  const crest=[[3.08,13.6],[3.08,13.6],[3.08,27.8],[3.08,27.8]];
  for(let j=0;j<4;j++){
    const k=(j+1)%4;
    const p=[rim[j],rim[k],crest[k]];
    if(j%2)p.push(crest[j]);
    const roof=p.map(v=>at(...v));
    slab([...roof,roof[0]],11.65,0xa9552f,p=>roof.indexOf(p)>=2?3.43:0);
    beam(P(roof[0],11.69),P(roof[2],15.12),.125,0xb76b44);
  }
  end(3.08,13.48,27.88,15.06,.24,.27,0x9a4930);

  // Xintian to Qingnian: open setback, then mixed shops, then the
  // two high offices with ribbon windows and blue corner curtain wall.
  block(40.1,48.2,7.5,30,14,0xc6b79d,0x526568,3.9,3);
  block(49.1,61.1,7.28,32.5,19,0x82766b,0x465266,4.1,4);
  face(49,60.7,7.04,4.36,.99,.32,0x394e69);
  block(63.15,91,7.86,26.6,38,0x706d65,0x40464a,4.73,10,'slotted');
  face(63.2,69.5,7.44,5.14,3,.25,0x353233);
  sign(66.4,7.28,4.93,5.43,.89,'M Y S T E R Y','#ddcda8','#363436');
  block(93,104.6,8,31.2,32,0xcbc8bb,slate,3.8,8);
  block(109,152.6,8.12,24.75,36,0xd5d4cc,0x56727e,4.6,9);
  // Rear wings follow the surveyed stagger, away from the sidewalk.
  face(109,118,29.77,16,32,10.13,0xbfbdb4);
  face(386,403,32.51,18,36,4.84,0x9a9178);
  face(109,118.3,7.73,4.05,1.03,.33,0x8d2934);
  face(118.3,124.5,7.73,4.05,1.03,.33,0x292b32);
  panel(at(152.7,8.1),at(159.1,15.2),19.9,31.96,.21,0x557080);
  end(159,15.2,24.65,19.91,32,.21,0xb5c0bf);
  for(let j=0;j<10;j++)panel(at(152.8,8),at(159.2,15.1),4.41+j*3.41,.11,.36,0x697377);
  // Open canopy, not an enclosed shop or a shortcut through the lot.
  face(187,201,20.4,5,.66,24.2,0xd4d8db);
  for(const h of [4.8,5.15]){
    const c=h>5?0xc65143:0x25538d;
    face(187,201,8.25,h,.138,.14,c);end(187,8.32,32.5,h,.138,.14,c);
  }
  for(const x of [192,197])for(const q of [12,21,30])post(x,q,.06,4.72,.21,0xc5c8bf);
  block(201.4,209.1,8.23,35.6,32,0xa89b83,0x484547,3.7,8);
  block(213.9,248.1,11.02,33.3,38,0xb2a392,0x3f4958,6.9,10,'slotted');
  face(214,247.8,10.54,4.73,1.66,.43,0xaa352b);
  block(255.3,268.6,11.32,34,38,0x995d4b,0x575753,4.52,10,'brick');
  block(270,290,11.95,28,14,0xd6d0ba,0x494746,4.03,3);
  block(366,396,8.43,30.2,40,0x988e78,0x52585a,3.74,11,'brick');
  end(364,12,30.2,22,35.9,4,0x958973);
  for(let y=6;y<40;y+=3.15)end(361.94,12.4,29.7,y,1.67,.157,0x545957);
  face(378,386,7.62,3.7,.33,1.7,0x538a99);
  block(487,504.4,10.64,44.7,37,0xcfcbbb,0x4c5556,4.29,10);
  // Across the median: narrow yellow corner, perforated red screen, then
  // short red and blue volumes and continuous shaded ground-floor arcades.
  block(-3.1,4.4,-40,-60,21,0xd2ad57,0x58554c,3.6,5);
  block(4.8,39.5,-40,-61,9.8,0x8b4538,0x753c32,5.81,1);
  for(let y=5;y<9.85;y+=.36)face(5,39.4,-39.66,y,.079,.18,0x532f26);
  block(40,49,-39.7,-58,15,0xb2ac98,0x625b58,4.41,3);
  block(49.6,68,-39.8,-61,11.4,0xb25c4c,0x9c483f,5.7,2);
  block(69,85,-40.2,-60,9.6,0x9baba5,0x62849a,4.22,1);
  block(295,341,-41,-64,24,0xbca88d,0x56626c,5,6);

  // Different canopy patterns on the two sides. Keep vehicular openings,
  // short poles and the walking strip through the bus stop separate.
  for(const [s,t,k] of runs){
    const line=k+.85;
    for(let j=s+4;j<t-3;j+=s<0?12.7:s<170?9.9:s<300?11.7:9.5){
      if((j< -46&&j>-80)||(j>306&&j<319)||(j>446&&j<454))continue;
      tree(...at(j,line),.81+.12*Math.cos(.7*j),.92);
      face(j-.78,j+.78,line,.087,.042,1.24,0x6c7149);
      if(s>171&&s<346)for(const d of [-1,1])
        beam(P(at(j+.73*d,line),.078),P(at(j,line),1.89),.034,0x89603b);
    }
    for(let j=s+9;j<t-1;j+=32){
      if(j>306&&j<321)continue;
      post(j,line,.08,8.4,.095,0xdcdad1);
      const m=(q,y)=>P(at(j,line+q),y);
      beam(m(0,8.39),m(-1,9.61),.069,0xe3dfd1);
      beam(m(-1,9.61),m(-2.6,10.29),.06,0xbebdb5);
      beam(m(-2.6,10.29),m(-3.52,10.28),.11,0x655d50);
      beam(m(0,5.26),m(.78,5.61),.05,0xb8b8b2);
      beam(m(.78,5.61),m(1.29,5.23),.048,0xb2b5af);
      end(j,line+1,line+1.6,5.17,.117,.43,0x696963);
    }
    if(s>=0)for(let j=s+2;j<t-2;j+=9.3)tree(...at(j,-35.4),.91,.96);
  }
  for(const [s,q] of [[-41,-4.94],[9,-1.95],[143,-1.89],[194,-2.81],[336,-1.85],[369,-.7]]){
    face(s-2,s+2,q,.76,1.29,.88,0x87534b);
    for(let i=0;i<4;i++)face(s-1.9+i,s-1.06+i,q+.455,.76,1.08,.033,0x939a96);
    face(s-1.95,s+1.95,q+.85,.36,.57,.57,0x61733d);
  }
  // The white bench and glazed timetable back on the open lot before
  // Lingya. The main line passes to the inland side of this shelter.
  for(const s of [309,312.15,315.3])post(s,-.97,.08,2.97,.063,0x555953);
  face(309,315.3,-1.48,2.96,.16,2.03,0x454844);
  face(309,315.3,-1.01,1.82,1.68,.088,0x95a29e);
  face(311.43,313.77,-.933,1.8,1.33,.074,0xd7d1b9);
  face(309.3,314.9,-1.55,.54,.14,.59,0xdedcd7);
  for(const s of [310.3,313.8])post(s,-1.55,.08,.52,.087,0xa09f96);
  for(const [s,open] of [[-20.6,3.89],[-5.9,4.49],[159.2,4.66],[344.7,3.14],[363.6,3.77]]){
    for(const offset of [-3.21,-1.25,1.25,3.21]){
      const q=open+offset;
      post(s,q,.075,.72,.116,0x77766f);
      post(s,q,.53,.61,.123,0xcdad57);
    }
  }
}
