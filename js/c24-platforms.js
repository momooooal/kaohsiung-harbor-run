// Dashun, looking east. West stop faces the southern/eastbound rail;
// east stop faces the northern/westbound rail. Each opens at the crossing.
// Local metres approximate the scene, not engineering or accessible grades.
const at=(x,z=0)=>[x+.247*z,-5118.1-.255*(x-1380)+.97*z];
export function c24Platforms({panel,bar,post,group,slab,text,tree}){
  const chalk=0xeeeae1,alloy=0xbfc5c5,steel=0x777d7a,glaze=0x90aeb3;
  // Two separate track centres enclose BOTH platforms. Keep the ochre slab
  // flush at the marked crossings and the landing between the two rails.
  for(const [a,b] of [[1266,1340.6],[1340.6,1383.7],[1383.7,1448]]){
    const road=a===1340.6;
    for(const side of [-1,1]){
      const r=side*3.28;
      panel(at(a,r),at(b,r),.058,.045,3.03,road?0xd6aa46:0x728143);
      for(const gauge of [-.718,.718]){
        const g=r+gauge;
        panel(at(a,g),at(b,g),.082,.012,.17,0x4b443b);
        panel(at(a,g),at(b,g),.091,.008,.082,alloy);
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
  for(const [x0,d,length,roofStart,roofEnd] of [[1340.6,-1,52,15.2,40.4],[1383.7,1,47,14.4,38.7]]){
    const p=(t,u=0)=>at(x0+t*d,-u*d);
    const band=(a,b,u,y,h,w,col)=>panel(p(a,u),p(b,u),y,h,w,col);
    const pane=(a,b,u,h0,h1,mat)=>{
      const m=p((a+b)/2,u),q=p(a,u),r=p(b,u);
      const card=new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(r[0]-q[0],r[1]-q[1]),h1-h0),mat);
      card.name='C24 '+(d<0?'西側順行':'東側逆行')+'月台';
      card.position.set(m[0],(h0+h1)/2,m[1]);card.rotation.y=Math.atan2(q[1]-r[1],r[0]-q[0]);
      group(...m).add(card);
    };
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
    for(const t of [1.2,12.8,length-4.8])pane(t,t+1.85,-1.63,.48,1.36,print);
  }
  // Trees begin beyond the eastern platform; keep both rails unobstructed.
  for(const x of [1436,1443])tree(...at(x),.82,.93,.1);
}
