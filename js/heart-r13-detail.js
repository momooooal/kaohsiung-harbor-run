import {marathonShopFront} from '../data/marathons-world-front.js';

// Detail pass for both sides of Bo'ai. All dimensions are local scene metres.
// Keep these on the existing structures, outside both walks and rail crossings.
export function r13Detail({nearby,key,group,panel,beam,P}){
  if(!nearby.has(key(1340,-5130)))return;
  const alloy=0xa5aeac,cream=0xedece2,ink=0x394548,light=0xfff6d3;
  const bar=(a,y,b,h,r,col)=>beam(P(a,y),P(b,h),r,col);
  const post=(a,y,h,r,col)=>bar(a,y,a,h,r,col);
  const face=p=>(a,b,r,y,h,d,col)=>panel(p(a,r),p(b,r),y,h,d,col);

  // Exit 4 park side. The visible circular end caps are part of the frame,
  // beside the stair and escalator entrance, facing into the park.
  const sign=(t,r=0)=>[1285.85-r,-5384.62+t];
  const fascia=face(sign);
  fascia(-2.27,2.27,-.26,.24,.39,1.08,0xaea899);
  fascia(-2.19,2.19,-.26,.45,.06,.98,0x887553);
  for(let i=-7;i<=7;i++)fascia(.29*i-.14,.29*i+.14,-.39,.55,.21+(i%3)*.028,.53,
    i%2?0x658348:0x71854a);
  fascia(-1.74,1.74,0,1.63,.87,.12,cream);
  for(const d of [-1,1]){
    post(sign(1.58*d),.4,2.09,.055,cream);
    for(let i=0;i<10;i++){
      const theta=Math.PI*i/10;
      const point=t=>sign(d*(1.74+.418*Math.sin(t)));
      bar(point(theta),1.63+.418*Math.cos(theta),point(theta+Math.PI/10),
        1.63+.418*Math.cos(theta+Math.PI/10),.043,cream);
    }
  }
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=192;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f4f3ee';ctx.fillRect(0,0,768,192);
  ctx.fillStyle='#b63432';ctx.beginPath();ctx.arc(88,96,71,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.font='bold 60px Arial';ctx.fillText('R13',31,116);
  ctx.fillStyle='#263735';ctx.font='bold 97px sans-serif';ctx.fillText('凹子底站',189,103);
  ctx.fillStyle='#50726b';ctx.fillRect(180,119,407,62);
  ctx.fillStyle='#ffffff';ctx.font='bold 46px Arial';ctx.fillText('Aozihdi Station',216,166);
  ctx.fillStyle='#fac346';ctx.strokeStyle='#263735';ctx.font='bold 167px Arial';ctx.lineWidth=11;
  ctx.strokeText('4',625,157);ctx.fillText('4',625,157);
  const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshBasicMaterial({map});
  mat.addEventListener('dispose',()=>map.dispose());
  const board=new THREE.Mesh(new THREE.PlaneGeometry(3.46,.85),mat);
  board.name='R13-park-sign';board.position.copy(P(sign(0,.068),1.63));board.rotation.y=-Math.PI/2;
  group(...sign(0)).add(board);

  // Webs beneath the tensile shade. Match the eight existing ribs in northCourt.
  const rim=[[1282,-5394],[1294,-5401],[1302,-5395],[1307,-5390],
    [1304,-5382],[1297,-5377],[1287,-5380],[1281,-5391]];
  const peak=[1294,-5389];
  for(const [x,z] of rim){
    const p=f=>[x+(peak[0]-x)*f,z+(peak[1]-z)*f];
    bar(p(0),3.54,peak,5.82,.059,cream);
    for(let i=0;i<6;i++){
      const y=3.54+i*.38;
      bar(p(i/6),y,p((i+.5)/6),3.85+(i+.5)*2.5/6,.03,alloy);
      bar(p((i+.5)/6),3.85+(i+.5)*2.5/6,p((i+1)/6),y+.38,.03,alloy);
    }
    post(p(.28),4.06,4.18,.136,light);
  }
  post(peak,5.68,6.31,.43,cream);
  const west=face((s,r)=>[1312.3-.0214*s-r,-5366.7+s-.0214*r]);
  for(let i=0;i<7;i++)west(14.65+1.45*i,14.72+1.45*i,1.51,2.43,2.05,.096,alloy);
  for(const y of [1.42,2.85,3.39])west(14.58,23.46,1.49,y,.075,.1,alloy);
  for(const [a,b] of [[0,14.45],[28.7,36.68]]){
    for(let i=0;i<5;i++)west(a,b,1.384,3.7+.093*i,.044,.061,ink);
  }
  // North-facing stairs across the boulevard. Glass and stepped roof already
  // installed by northCourt, retain unobstructed access to the landing.
  for(const x of [1355.6,1360.37]){
    for(let i=0;i<9;i++){
      const z=-5313.6+i*2,h=3.91-.255*i;
      bar([x,z],h-.13,[x,z+2],h-.13,.069,alloy);
      bar([x,z+1.98],.9,[x,z+1.98],h-.13,.047,cream);
      bar([x,z],1.28,[x,z+2],1.28,.064,alloy);
    }
    post([x,-5314.36],.62,3.21,.117,alloy);
    post([x,-5316.42],.18,1.07,.044,alloy);
  }
  for(let i=0;i<4;i++)panel([1355.86,-5316.68+i*.415],[1360.08,-5316.68+i*.415],
    .225+i*.14,.015,.055,0xddb155);

  // Rack feet, floor-height kerb reflectors and a return lip on each
  // planting pit. Keep the verge clear where both passes cross Shennong.
  const curb=(s,r)=>[1327.1+.0574*s-r,-5297+s+.0574*r];
  for(const [a,b] of [[.9,15.6],[18.45,28.75],[31.65,37.25]]){
    for(let t=a+.57;t<b-.28;t+=1.05){
      panel(curb(t-.028,1.41),curb(t+.178,1.41),.118,.035,.127,ink);
      panel(curb(t-.028,1.98),curb(t+.178,1.98),.118,.035,.127,ink);
    }
  }
  for(const [x,z] of [[1326.94,-5280],[1327.66,-5267],[1329.31,-5242]]){
    for(const d of [-1,1]){
      panel([x-.808+.054*d,z+.96*d],[x+.808+.054*d,z+.96*d],.111,.064,.075,0xbdb9ab);
      panel([x-.338+.054*d,z+.96*d],[x+.338+.054*d,z+.96*d],.15,.019,.065,0xd5a34d);
    }
  }
  // Shennong side: leave steel floors open rather than speculating about
  // the eventual facade. Continue bracing round the returns of the podium.
  const edge=(s,r)=>[1297.7+.128*s+r,-5197+s-.128*r];
  for(let j=0;j<7;j++){
    const y=5.4+4.8*j;
    for(const t of [-.39,58.19]){
      panel(edge(t,.54),edge(t,3.73),y,.44,.36,0x929591);
      bar(edge(t,.76),y+.28,edge(t,3.48),y+4.46,.099,0x696c69);
    }
    for(const i of [1,6,8]){
      const t=i*5.78;
      for(const d of [-1,1])bar(edge(t+2.89+2.68*d,3.36),y+.26,edge(t+2.89,3.36),y+4.49,.095,0x7b8380);
    }
  }

  // C24. Both platforms look towards the middle junction. Match the local
  // axes of c24-platforms, leaving the wavy glazing and direction signs clear.
  for(const [x0,d,a,b] of [[1340.6,-1,15.2,40.4],[1383.7,1,14.4,38.7]]){
    const p=(t,u)=>{const x=x0+d*t,z=-d*u;return[x+.247*z,-5118.1-.255*(x-1380)+.97*z];};
    const band=face(p);
    const stride=(b-a)/12;
    for(let i=0;i<12;i++){
      const t=a+i*stride;
      const u=Math.sin(i*Math.PI/6)*.36+.1;
      const v=Math.sin((i+1)*Math.PI/6)*.36+.1;
      for(const [r,c] of [[0,0x418399],[.17,0x7cb9bf]]){
        bar(p(t,u+r),3.72+.142*(u+r),p(t+stride,v+r),3.72+.142*(v+r),.087,c);
      }
      if(i%2===0)band(t+.16,t+stride-.16,1.39,3.903,.069,.17,light);
    }
    const t=a+stride*6.5;
    band(t-.76,t+.76,-1.31,2.02,1.68,.093,0x968566);
    band(t-.68,t+.68,-1.252,2.02,1.52,.033,cream);
    band(t-.65,t+.65,-1.23,2.63,.23,.022,0x2c746c);
    for(let i=0;i<5;i++)band(t-.6,t+.53-i%2*.19,-1.23,2.29-.19*i,.04,.024,alloy);
    for(const base of [8.2,9.14,10.08]){
      const s=base+.46;
      band(s-.31,s+.31,-.768,1.81,.54,.052,ink);
      band(s-.26,s+.26,-.732,1.83,.41,.034,0x78999e);
      for(let i=0;i<4;i++)band(s-.3,s+.3,-.757,.77+.082*i,.034,.041,0x70797a);
    }
  }

  // South approach to Longde Road. Recessed glazing on the west, return
  // arcade on the east. The half-width reveal keeps columns and signage.
  const shops=face((s,r)=>[1350.1+s*.163+r,-5089.1+s]);
  for(const [a,b] of [[25.8,35.25],[40.8,55.3],[55.3,63.25],[63.25,73.4]]){
    shops(a,b,-4,.27,.25,.126,alloy);
    shops(a,b,-4,2.71,.095,.099,0xb3bfb9);
    shops(a,b,-4,1.06,.041,.099,cream);
    shops(a,b,-2.19,3.14,.092,.072,ink);
    for(let t=a+.55;t<b-.65;t+=3.08)shops(t,t+.62,-3.15,3.046,.042,.175,light);
    for(const t of [a+3.03,a+3.55])shops(t,t+.043,-3.92,1.17,.6,.14,alloy);
  }
  const row=face((s,r)=>[1400+(17*s+96*r)/97.49,-5037+(96*s-17*r)/97.49]);
  for(const [a,b,r] of [[0,26,0],[26,64,1.38],[65,94,3.1]]){
    row(a,b,r-.69,.3,.35,.132,0x727778);
    row(a,b,r-.695,2.77,.105,.133,alloy);
    for(let t=a;t<b-3.3;t+=3.5){
      row(t+.31,t+3.42,r-.65,3.27,.83,.057,0x617478);
      row(t+1.78,t+1.843,r-.703,2.05,3.37,.112,alloy);
      row(t+.4,t+3.26,r-.65,1.21,.049,.054,0xaca89e);
    }
  }
  const [lat,lon]=marathonShopFront.entrance;
  const theta=Math.atan2(2.35,10.97),tx=Math.sin(theta),tz=Math.cos(theta);
  const store=face((s,r)=>[(lon-120.29)*102820+s*tx+r*tz,(22.61-lat)*110750+s*tz-r*tx]);
  for(const t of [-5.5,0,5.5]){
    store(t-.26,t+.26,.22,.28,.41,.52,0x787668);
    store(t-.235,t+.235,.22,2.95,.08,.49,alloy);
  }
  for(const s of [-5.2,.28]){
    store(s,s+4.93,2.69,.175,.092,.084,alloy);
    for(let i=0;i<4;i++)store(s+.46+i*1.25,s+.68+i*1.25,1.38,2.99,.084,.18,light);
  }

  // Twin brackets on the Bo'ai median already exist. Finish their heads,
  // and the recessed storefronts that turn the corner south of Longde.
  for(const t of [24,68,112,200,239]){
    const x=t>178?1395+(t-183)*.081:1350.1+t*.163+15.9+.015*t;
    const z=t>178?-5089+t:-5089.1+t;
    for(const sign of [-1,1]){
      panel([x+3.64*sign,z],[x+4.64*sign,z],10.98,.17,.41,ink);
      panel([x+3.75*sign,z],[x+4.58*sign,z],10.883,.036,.33,light);
    }
  }
  const south=face((s,r)=>[1380+s*.065+r,-4900+s]);
  for(const [a,b,r,n] of [[-7,5,-5.9,3],[5,23,-5.9,3],[24,48,-14.4,4]]){
    south(a,b,r-1.86,.22,.21,.156,alloy);
    south(a,b,r-1.87,.96,.04,.126,cream);
    for(let j=0;j<n;j++){
      const t=a+(b-a)*(j+.5)/n;
      for(const u of [-.195,.195])south(t+u-.036,t+u+.036,r-1.76,1.18,.66,.18,alloy);
      if(r>-10)south(t-.5,t+.5,r-1.15,3.07,.053,.27,light);
    }
  }

  // Open forecourt south of the shop. Work only over the existing two
  // rows of concrete islands, leaving the driveway between them open.
  const pump=face((s,r)=>[1396+r,-5056+s]);
  for(const s of [.2,10.8]){
    for(const r of [5,13.4,21.8]){
      for(const d of [-1,1]){
        const u=r+d*.679;
        pump(s-.26,s+.26,u,1.48,1.19,.69,cream);
        pump(s-.279,s+.279,u,1.81,.39,.72,ink);
        pump(s-.28,s+.28,u,1.12,.23,.72,0x318064);
        pump(s-.279,s+.279,u,2.118,.107,.713,0xe1af53);
        pump(s-.14,s+.14,u+.38*d,1.61,.25,.065,ink);
        const x=1396+u+.38*d,z=-5056+s;
        bar([x,z],1.63,[x+.14*d,z],.98,.026,ink);
        bar([x+.14*d,z],.98,[x,z],1.15,.026,ink);
      }
      pump(s-.4,s+.4,r,4.84,.119,1.61,alloy);
    }
  }
  for(const t of [2.8,8.2])for(const r of [2.4,8.8,17,22.7])pump(t-.51,t+.51,r,4.896,.046,.36,light);
}
