// Dashun, looking east. West stop faces the southern/eastbound rail;
// east stop faces the northern/westbound rail. Each opens at the crossing.
// Local metres approximate the scene, not engineering or accessible grades.
const at=(x,z=0)=>[x+.247*z,-5118.1-.255*(x-1380)+.97*z];
const limits=[1340.6,1383.7];
// Use the same axes as the runners' two ends of the zebra, the rails and
// the ramp toes. The highway's yellow surface ends before the platforms.
export function c24Pavement(quad,finish){
  // Southeast corner. A mineral paving fan wraps round the angled
  // shutter. Leave the main zebra, drain covers and guide line clear.
  finish('dashunCourt','concrete_pavement_02.jpg',0xe5e2d9);
  const east=(t,r)=>[1384.9+.19*t-.982*r,-5099.8+.982*t+.19*r];
  // The older, narrower road strip leaves a grass wedge against the
  // shopfront and extends the brick path out through the corner radius.
  quad(east(-13,-64.2),east(-10,-8),east(-6.1,-64.2),east(-4.6,-8),.081,'road');
  quad(east(-10,-8),east(-10,8.6),east(2.15,-8),east(2.15,8.6),.081,'road');
  for(let i=0;i<9;i++){
    const u=-8-i*6.1,v=u-3,t=-8.48+.048*u;
    quad(east(t,u),east(t+.108,u),east(t-.144,v),east(t-.036,v),.083,'line');
  }
  quad(east(-5.4,-5.7),east(-13.9,-5.7),east(-5.4,-5.94),east(-13.9,-5.94),.083,'line');
  const lip=[[-7.83,-64.2],[-5.08,-7.7],[-4.88,1.52],[-4.6,3.6],
    [-4.08,4.94],[-2.75,6.02],[-1.4,6.48],[1.44,6.61],[5.5,6.59],[15.5,6.52]];
  for(let i=1;i<lip.length;i++){
    const [t,r]=lip[i-1],[s,l]=lip[i];
    const a=east(t,r),b=east(s,l);
    const n=Math.hypot(l-r,s-t),shift=(k,v,h)=>east(k-(l-r)*h/n,v+(s-t)*h/n);
    if(i===1)quad(a,b,east(.1,r),east(.1,l),.092,'dashunCourt');
    else if(i===2)quad(a,b,east(.1,r),east(1.44,-4.1),.092,'dashunCourt');
    else if(i<=7)quad(a,b,east(1.44,-4.1),east(1.44,-4.1),.092,'dashunCourt');
    else quad(a,b,east(t,-4.1),east(s,-4.1),.092,'dashunCourt');
    quad(a,b,shift(t,r,-.28),shift(s,l,-.28),.095,'slabs');
    quad(a,b,shift(t,r,.108),shift(s,l,.108),.096,'parkCurbRed');
  }
  for(const t of [-56,-43,-26,-14,-8]){
    const edge=-4.25+.048*t;
    quad(east(edge,t),east(edge,t+.65),east(edge+.45,t),east(edge+.45,t+.65),.098,'road');
  }
  for(const s of [-11,-7,-3,.08]){
    quad(east(-4.58,s),east(-4.58,s+.027),east(-.06,s),east(-.06,s+.027),.096,'road');
  }
  finish('c24Grass','aerial_grass_rock.jpg',0x90b15d);
  finish('c24Tiles','concrete_pavement_02.jpg',0xe1d9c7);
  finish('c24Red','concrete_pavement_02.jpg',0xbd8b80);
  const deck=(a,b,r,t,h,k)=>quad(at(a,r),at(a,t),at(b,r),at(b,t),h,k);
  for(const [k,end] of limits.entries()){
    const d=k?1:-1,edge=k?1448:1266;
    const tile=(a,b,r,t,y,f)=>deck(end-d*a,end-d*b,r,t,y,f);
    for(const side of [-1,1]){
      const u=side*3.28;
      deck(end,edge,u-1.51,u+1.51,.081,'c24Grass');
      deck(end,edge,side*5,side*5.105,.074,'yellow');
      // Short bars near the island at the track bed, outside the crossing.
      for(let j=0;j<6;j++)tile(-.04-j*.33,-.20-j*.33,side*4.687,side*4.87,.18,'yellow');
    }
    tile(0,7.56,-4.83,4.83,.0855,'c24Tiles');
    for(const u of [-4.25,-2.22,0,2.22,4.25])
      tile(0,7.54,u-.27,u+.27,.087,'c24Red');
    for(const x of [1.1,3.15,5.2,7.25])
      tile(x,x+.26,-4.8,4.8,.0876,'c24Red');
    tile(.02,7.49,-.11,.11,.089,'yellow');
    for(const z of [-4.83,4.83])tile(0,7.56,z-.12,z+.12,.09,'yellow');
  }
}

// Street View, January 2026, looking towards the junction from both
// running directions. u > 0 is the train side. The stopping islands are
// inside the track pair, beyond the pedestrian crossing on each side.
function crossingEnd(p,band,d,{bar,post,face,panel,text}){
  const steel=0x70797b,blue=0x2c497e,ink=0x373734;
  const island=-7.14;
  band(island-.37,island+.37,0,.26,.36,2.2,0xddac3c);
  for(let i=0;i<7;i++){
    const u=-1.02+i*.304;
    for(const s of [-1,1])bar(p(island+s*.38,u),.115,p(island+s*.38,u+.109),.4,.063,ink);
  }
  // Two arms above the island and the narrow blue-capped sign.
  const mast=p(island,.38);
  post(mast,.42,7.87,.106,steel);
  for(let i=0;i<8;i++)post(mast,.45+i*.17,.62+i*.17,.109,i%2?0xc48e30:ink);
  for(const k of [1,-1]){
    const elbow=p(island,.38+1.24*k);
    bar(mast,7.69,elbow,8.77,.075,steel);
    bar(elbow,8.77,p(island,.38+3.35*k),9.26,.073,steel);
    panel(p(island,.38+3.2*k),p(island,.38+4.26*k),9.28,.15,.38,0x747872);
  }
  band(island-.235,island+.235,-.48,2.21,4.07,.46,0xe8e4cc);
  band(island-.245,island+.245,-.48,4.22,.72,.48,blue);
  for(const k of [1,-1]){
    const t=island+k*.278;
    const a=p(t,-.48-.22*k),b=p(t,-.48+.22*k);
    text(a,b,4.15,.26,'C24','#29538b','#ffffff');
    face(a,b,2.39,2.92,c=>{
      c.fillStyle='#eae9dc';c.fillRect(0,0,768,192);
      c.scale(4,.20);c.fillStyle='#253f7e';c.font='bold 145px "Microsoft JhengHei", sans-serif';
      c.textAlign='center';
      [...'愛河之心'].forEach((v,i)=>c.fillText(v,96,177+i*209));
    },'C24 站柱');
  }
  // The narrow faces visible to the crossing also carry the station stripe.
  for(const k of [-1,1]){
    const edge=t=>p(island-t*k,-.48+k*.27);
    text(edge(-.21),edge(.21),4.15,.24,'C24','#29538b','#ffffff');
    face(edge(-.2),edge(.2),2.4,2.94,c=>{
      c.fillStyle='#e6e1d3';c.fillRect(0,0,768,192);
      c.fillStyle='#435c77';c.fillRect(118,12,84,162);
      c.fillStyle='#426798';c.fillRect(306,20,162,100);
      c.fillStyle='#d8b13d';c.fillRect(256,140,306,32);
    },'C24 站柱側面');
  }
  const signal=p(-.86,-1.63);
  post(signal,.08,3.12,.057,0x485446);
  band(-1.02,-.7,-1.63,2.71,.68,.36,0x323a39);
  for(const t of [-.69,-.089])post(p(t,-1.69),.08,2,.032,steel);
  band(-.69,-.089,-1.69,1.61,.74,.061,blue);
  face(p(-.68,-1.74),p(-.09,-1.74),1.61,.68,c=>{
    c.fillStyle='#283971';c.fillRect(0,0,768,192);
    c.scale(4,1);c.fillStyle='#ffffff';c.textAlign='center';
    c.font='134px "Segoe UI Symbol",sans-serif';c.fillText('♿',96,146);
  },'C24 月台口標示');
  band(-.69,-.089,-1.65,1.61,.74,.042,steel);
  // Soft separator posts stop before the walking band. None on the rails.
  for(const side of [-1,1]){
    for(const s of [-.32,-.96,-1.6,-2.24]){
      const q=p(s,side*1.55);
      post(q,.096,.79,.046,0xdc872d);
      for(const y of [.51,.67])post(q,y,y+.05,.049,0xe6e2cd);
    }
  }
  // The station name is on the glass at the foot of the ramp. Retain
  // the view through the rest of the screen and between the handrails.
  for(const side of [-1,1]){
    const pair=side<0?[.08,2.45]:[2.45,.08];
    face(p(pair[0],side*1.704),p(pair[1],side*1.704),.637,.86,c=>{
      c.fillStyle='#f3f3ed';c.fillRect(0,0,768,192);
      c.fillStyle='#6a9934';c.fillRect(0,0,768,79);
      c.fillStyle='#ffffff';c.font='bold 49px "Microsoft JhengHei",sans-serif';
      c.fillText('C24    愛河之心',36,56);
      c.fillStyle='#345421';c.font='bold 42px "Microsoft JhengHei",sans-serif';
      c.fillText(d<0?'順行   新上國小':'逆行   龍華國小',36,151);
    },d<0?'C24 西台順行':'C24 東台逆行');
  }
  for(const [s,col] of [[6.31,0x97acc1],[6.54,0xe3ad47],[6.77,0xb98283]])
    band(s,s+.2,0,.424,.009,1.72,col);
}

export function c24Platforms(site){
  const {panel,bar,post,group,slab,text,tree}=site;
  const chalk=0xeeeae1,alloy=0xbfc5c5,steel=0x777d7a,glaze=0x90aeb3;
  // Two separate track centres enclose BOTH platforms. Keep the ochre slab
  // flush at the marked crossings and the landing between the two rails.
  for(const [a,b] of [[1266,limits[0]],limits,[limits[1],1448]]){
    const road=a===limits[0];
    for(const side of [-1,1]){
      const r=side*3.28;
      if(road)panel(at(a,r),at(b,r),.058,.045,3.03,0xd6aa46);
      for(const gauge of [-.718,.718]){
        const g=r+gauge;
        panel(at(a,g),at(b,g),.089,.005,.17,0x4b443b);
        panel(at(a,g),at(b,g),.095,.006,.082,alloy);
      }
      if(!road)panel(at(a,side*4.78),at(b,side*4.78),.112,.13,.18,0x929185);
    }
    panel(at(a),at(b),.053,.049,3.57,road?0xb59e74:0x74844b);
  }
  // Original transparent botanical motif. Retain views through the back
  // screen from the opposite carriageway, and the tall clear entrance.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#81a1b834';c.fillRect(0,0,512,512);
  for(let j=0;j<3;j++){
    c.save();c.translate(78+j*177,512);c.rotate(.07*Math.cos(j*2));
    c.fillStyle=j===1?'#135089cb':'#0e78afc9';
    c.fillRect(-5,-481,10,481);
    for(let row=0;row<5;row++)for(const side of [-1,1]){
      c.save();c.translate(0,-32-row*91);c.scale(side*(1-row*.07),1-row*.04);
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(6,-68,76,-75);
      c.quadraticCurveTo(77,-7,0,0);c.fill();
      c.clearRect(24,-39,14,4);c.clearRect(41,-48,9,3);c.restore();
    }
    c.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);tex.encoding=THREE.sRGBEncoding;
  const print=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  print.addEventListener('dispose',()=>tex.dispose());
  const glass=new THREE.MeshLambertMaterial({color:glaze,transparent:true,opacity:.31,side:THREE.DoubleSide,depthWrite:false});
  // Entrance first on each half. Positive lateral is always the boarding edge.
  for(const [x0,d,length,roofStart,roofEnd] of [[limits[0],-1,52,15.2,40.4],[limits[1],1,47,14.4,38.7]]){
    const p=(t,u=0)=>at(x0+t*d,-u*d);
    const band=(a,b,u,y,h,w,col)=>panel(p(a,u),p(b,u),y,h,w,col);
    const pane=(a,b,u,h0,h1,mat)=>{
      const m=p((a+b)/2,u),q=p(a,u),r=p(b,u);
      const card=new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(r[0]-q[0],r[1]-q[1]),h1-h0),mat);
      card.name='C24 '+(d<0?'西側順行':'東側逆行')+'月台';
      card.position.set(m[0],(h0+h1)/2,m[1]);card.rotation.y=Math.atan2(q[1]-r[1],r[0]-q[0]);
      group(...m).add(card);
    };
    crossingEnd(p,band,d,site);
    const flat=6.2;
    band(flat,length,0,.237,.326,3.52,0xb0aba2);
    band(flat,length,0,.403,.019,3.45,0xd4d1c9);
    band(flat,length,1.37,.418,.012,.23,0xd7ac47);
    band(flat,length,1.69,.418,.012,.082,0xf5efe4);
    const ramp=[p(0,-1.72),p(0,1.72),p(flat,1.72),p(flat,-1.72)];
    slab([...ramp,ramp[0]],.097,0xcccac2,q=>(q===ramp[2]||q===ramp[3]) ? .314 : 0);
    for(const s of [-1,1]){
      const v=s*1.64,end=s<0?length:flat;
      for(let m=0;m<=end;m+=1.5){
        if(s<0&&m>roofStart&&m<roofEnd)continue;
        const b=Math.min(m+1.5,end),y=t=>.097+.314*Math.min(1,t/flat);
        post(p(m,v),y(m),y(m)+1.08,.033,steel);
        bar(p(m,v),y(m)+1.08,p(b,v),y(b)+1.08,.039,alloy);
        if(b>m)pane(m,b,v,.5*(y(m)+y(b))+.05,.5*(y(m)+y(b))+1.05,glass);
        if(m<flat)bar(p(m,v),y(m)+.18,p(b,v),y(b)+.18,.155,0xb2b8b7);
      }
      bar(p(.15,s*1.49),.92,p(flat,s*1.49),1.24,.043,steel);
    }
    for(let m=flat;m<length-.55;m+=1.15)panel(p(m,-1.61),p(m,1.61),.414,.004,.019,0x9a9b92);
    // Exposed landings, validator, equipment cabinets and hooked luminaires.
    for(const t of [7.2,11.74,length-2.05]){
      post(p(t,-1.52),.41,4.06,.094,chalk);
      bar(p(t,-1.52),4.06,p(t,-1.18),4.88,.086,chalk);
      panel(p(t,-1.19),p(t,1.37),4.89,.15,.22,chalk);
    }
    for(const u of [-1.04,1.02]){
      band(5.95,6.18,u,.91,1.04,.24,alloy);
      band(5.91,5.99,u,1.29,.23,.19,0x243640);
    }
    for(const t of [8.2,9.14,10.08,length-3.5]){
      band(t,t+.92,-1.19,1.46,2.11,.81,0xe2e0d5);
      band(t,t+.92,-1.19,2.54,.096,.89,steel);
      band(t+.05,t+.12,-.767,1.5,.21,.04,steel);
    }
    // The soffit has two slopes, a narrow valley and white outriggers.
    const span=roofEnd-roofStart;
    for(const [u,v,lo,hi] of [[-1.94,-.84,3.92,3.81],[-.84,1.98,3.81,4.21]]){
      const ring=[p(roofStart,u),p(roofEnd,u),p(roofEnd,v),p(roofStart,v)];
      for(const y of [0,-.17])slab([...ring,ring[0]],y,0xe9e8dd,q=>ring.indexOf(q)<2?lo:hi);
      band(roofStart,roofEnd,v,hi-.084,.17,.079,chalk);
      for(const t of [roofStart,roofEnd])bar(p(t,u),lo-.08,p(t,v),hi-.08,.1,chalk);
    }
    band(roofStart,roofEnd,-1.93,3.84,.175,.075,chalk);
    for(let i=0;i<=12;i++){
      const t=roofStart+span*i/12;
      post(p(t,-1.42),.4,3.72,.102,chalk);
      bar(p(t,-1.51),3.58,p(t,1.95),3.98,.069,alloy);
      if(i===12)break;
      pane(t,t+span/12,-1.43,.47,3.67,print);
      if(i%3===1){
        band(t+.12,t+span/12-.12,-1,.86,.105,.47,alloy);
        for(const u of [.22,1.54])band(t+u,t+u+.08,-1,.64,.49,.39,steel);
      }
    }
    for(const t of [roofStart+1.2,roofEnd-1.2]){
      panel(p(t,-1.39),p(t,1.39),3.19,.58,.091,0x324f52);
      for(const sign of [-1,1]){
        const a=t-sign*.065;
        text(p(a,1.36*sign),p(a,-1.36*sign),3.2,.56,'C24 愛河之心','#17534d','#ffffff');
      }
    }
    for(const t of [roofStart+4.2,roofEnd-6.7]){
      band(t,t+2.54,-1.28,1.99,.53,.12,0x7baa4f);
      text(p(t+2.52,-1.21),p(t+.02,-1.21),1.99,.52,d<0?'順行  新上國小':'逆行  龍華國小','#427035','#ffffff');
    }
    const shield=(a,b,u0,u1)=>panel(p(a,u0),p(b,u1),.23,.29,.23,0xc4b6a1);
    shield(-.1,-.24,-1.65,-1.77);
    for(let t=0;t<1.7;t+=.32)band(t,t+.15,-1.7,.26,.29,.23,0x383630);
    for(const t of [12.8,length-4.8])pane(t,t+1.85,-1.63,.48,1.36,print);
  }
  // Trees begin beyond the eastern platform; keep both rails unobstructed.
  for(const x of [1436,1443])tree(...at(x),.82,.93,.1);
}
