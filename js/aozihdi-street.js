// R13: site-specific shells. Metres in the same east / south frame as the
// surveyed entrances. Street elevations are visual estimates, not clearances.
export function stationSquare({panel,beam,P,tree,slab,group,eastExit,westExit}){
  const silver=0xc4c7c4, chalk=0xede9dd, iron=0x494e50, basalt=0x353941, steel=0x889393;
  const post=(q,lo,hi,r,c)=>beam(P(q,lo),P(q,hi),r,c);
  const bar=(a,y,b,h,r,c)=>beam(P(a,y),P(b,h),r,c);
  const face=(a,b,y,h,paint,name)=>{
    // Endpoints are left/right when viewed from outside.
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=192;
    const ctx=canvas.getContext('2d');
    paint(ctx);
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(len,h),new THREE.MeshBasicMaterial({map}));
    mesh.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);
    mesh.rotation.y=Math.atan2(a[1]-b[1],b[0]-a[0]);
    mesh.name=name;mesh.material.addEventListener('dispose',()=>map.dispose());
    group(mesh.position.x,mesh.position.z).add(mesh);
  };
  const text=(a,b,y,h,s,bg,fg)=>face(a,b,y,h,c=>{
    c.fillStyle=bg;c.fillRect(0,0,768,192);
    c.fillStyle=fg;c.font='bold 130px "Microsoft JhengHei",sans-serif';c.textAlign='center';
    c.fillText(s,384,143,720);
  },s);
  const along=(a,b)=>(t,u=0)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
    return [a[0]+(dx*t-dz*u)/d,a[1]+(dz*t+dx*u)/d];
  };
  // Exit 2 opens to the west. Keep the stairs, railings and side glass
  // from boai-walk. Wide rounded hood, louvres and ribbed soffit above them.
  const mouth=along(eastExit[0],eastExit[3]),across=(a,b,d,y,h,w,c)=>panel(mouth(a,d),mouth(b,d),y,h,w,c);
  for(let i=0;i<13;i++){
    const a=(i-6)*.512,edge=Math.abs(a)/3.3;
    const y=4.47-.48*edge**3;
    panel(mouth(3+a,1.07),mouth(3+a,-17.9),y,.22,.53,silver);
    across(2.74+a,3.26+a,1.08,(y+3.3)/2,y-3.3,.18,0xe4e3db);
    for(let j=0;j<5;j++)across(2.74+a,3.26+a,1.19,3.43+(y-3.46)*j/5,.034,.06,steel);
  }
  // Rolled front lip and side returns of the canopy, above the recessed sign.
  for(let i=0;i<9;i++){
    const t=i*Math.PI/8;
    across(-.32,6.32,1.21+.4*Math.sin(t),4.04+.425*Math.cos(t),.18,.17,0xdadbd6);
  }
  for(let i=0;i<=6;i++){
    const a=i*1.03-.09;
    across(a,a+.028,1.62,4.02,.58,.037,0x858885);
  }
  for(let i=0;i<6;i++)across(.38,5.61,-1.7-i*.36,.75-i*.127,.13,.35,0x71695c);
  for(const s of [-.24,6.24]){
    panel(mouth(s,1.12),mouth(s,-17.95),3.59,.85,.31,silver);
    panel(mouth(s,.02),mouth(s,-17.8),1.65,3.26,.11,0x475b60);
    for(let i=0;i<=12;i++){
      const q=mouth(s,i<7?.07-i*.09:-2.5*(i-6));
      post(q,.1,3.31,i<7?.065:.093,silver);
    }
  }
  for(let i=0;i<=24;i++)across(.04,5.96,.96-i*.24,3.39,.083,.131,i%7?0x676f71:0xfffef6);
  across(.015,5.985,.91,2.99,.73,.18,chalk);
  face(mouth(.08,1.026),mouth(5.92,1.026),2.99,.71,c=>{
    c.fillStyle='#e9e9e4';c.fillRect(0,0,768,192);c.fillStyle='#b52c40';
    c.fillRect(40,42,142,108);c.fillStyle='white';c.font='bold 72px Arial';c.fillText('R13',46,122);
    c.fillStyle='#1b292f';c.font='900 95px "Microsoft JhengHei",sans-serif';c.fillText('凹子底站',211,113);
    c.font='bold 36px Arial';c.fillText('Aozihdi',332,161);
    c.fillStyle='#244354';c.fillRect(634,35,94,122);c.fillStyle='white';c.font='bold 102px Arial';c.fillText('2',653,134);
  },'R13 2');
  // Exit 1 on the other side has a longitudinal, falling wave roof.
  const w=along(westExit[3],westExit[0]),rise=t=>2.98+1.4*Math.cos((t+1)*.159);
  for(let j=0;j<19;j++){
    const a=j-1,b=j,y=rise(a+.5);
    panel(w(a,3.3),w(b,3.3),y,.27,7.28,0xd6dadd);
    for(const r of [.06,6.54]){
      panel(w(a,r),w(b,r),y*.48,y*.95,.14,0x56747c);
      bar(w(a,r),rise(a),w(b,r),rise(b),.16,chalk);
      panel(w(a,r),w(b,r),.39,.73,.38,0xb7b2a4);
      if(j%2===1)bar(w(j-2,r<1?-.16:6.77),.4,w(j,r<1?-.16:6.77),rise(j),.09,silver);
    }
  }
  panel(w(4,.02),w(4,6.5),1.6,3,.16,basalt);
  for(let i=0;i<5;i++)panel(w(-1.51+i*.31,.28),w(-1.51+i*.31,6.32),.13+.145*i,.2,.31,steel);
  for(const r of [.38,3.3,6.2])bar(w(-1.8,r),.95,w(.24,r),1.79,.06,silver);
  panel(w(-1,.12),w(-1,6.48),3.77,.73,.15,chalk);
  text(w(-1.1,.19),w(-1.1,6.43),3.77,.7,'R13  凹子底站   1','#f3f2e9','#23445a');
  panel(w(-2.6,3.4),w(-30,3.4),.05,.06,12,0xbcb5a8);
  panel(w(-14,2),w(-17,2),2.21,4.36,3.46,0x95a2a3);
  for(const y of [.46,3.55,4.38])panel(w(-13.82,2),w(-17.2,2),y,.32,3.78,chalk);
  for(const r of [.14,3.85])for(const t of [-14,-17])post(w(t,r),.04,4.38,.142,chalk);
  // Hospital: recessed glazing, curved north-west corner and pointed
  // arches, with solid returns to the back of the surveyed footprint.
  const hosp=along([1368,-5202.2],[1371,-5177.2]),f=(t,u=0)=>hosp(t,-u);
  const corner=(t,u=0)=>f(4.9-(4.9-u)*Math.cos(t),4.9-(4.9-u)*Math.sin(t));
  const base=[f(25,27.1),f(0,27.8),...Array.from({length:10},(_,i)=>corner(i*Math.PI/18)),f(25,0),f(25,27.1)];
  slab(base,35.55,silver);slab(base,3.66,0xbcb4a3);
  for(let i=1;i<base.length;i++){
    const a=base[i-1],b=base[i],rear=i===1||i===base.length-1;
    panel(a,b,19.58,31.88,.25,0xe1d8c7);
    if(rear)panel(a,b,1.86,3.68,.24,0xaa9985);
    else{
      const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.42);
      for(let y=9.6;y<35;y+=3.58){
        panel(a,b,y,2.16,.34,0x3a4852);
        panel(a,b,y+.88,.29,.38,0x60717a);
        panel(a,b,y-1.28,.14,.51,chalk);
      }
      for(let k=0;k<n;k++){
        const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];
        post(p,8.31,35.31,k%4===0?.22:.181,k%4===0?chalk:0x90897c);
      }
      if(i<=10){
        panel(a,b,1.86,3.58,.16,0x243034);
        panel(a,b,.31,.56,.28,basalt);panel(a,b,2.59,.06,.29,silver);
        post(a,.25,3.62,.11,silver);
      }
    }
  }
  // Three pointed bays on the curved face, then a wide lancet OVER the
  // projecting entry. The columns below leave a genuine recess.
  const arc=(i,r=0)=>corner(i*Math.PI/18,-r);
  for(let j=0;j<9;j++){
    const a=arc(j,.175),b=arc(j+1,.175);
    panel(a,b,3.89,.66,.21,0x70655c);
    panel(a,b,8.51,1.81,.18,0x323941);
    for(const y of [7.54,9.49])panel(a,b,y,.21,.39,0xe1d5bb);
    for(let k=0;k<4;k++){
      const n=j+k/4,t=Math.abs((n%3+.125)/1.5-1);
      const h=6.54-1.31*t-.83*t*t;
      panel(arc(n,.17),arc(n+.25,.17),(4.15+h)/2,h-4.15,.13,0x263036);
      const sill=x=>{const q=Math.abs((x%3)/1.5-1);return 6.54-1.31*q-.83*q*q;};
      bar(arc(n,.32),sill(n),arc(n+.25,.32),sill(n+.25),.147,0xdbcbb1);
    }
    if(j%3===0)post(arc(j,.15),.09,4.62,.255,0xc1b59e);
    for(let k=1;k<4;k++)post(arc(j+k*.25,.14),.49,3.49,.019,0x585757);
  }
  text(arc(2,.99),arc(7,.99),7.02,.69,'博愛蕙馨醫院','#d4c8b4','#29272a');
  const edge=(a,b,u,y,h,d,c)=>panel(f(a,u),f(b,u),y,h,d,c);
  edge(4.9,25,2.93,1.88,3.66,.16,0x513f34);
  edge(4.9,25,1.36,.068,.045,3.25,0xc1b4a5);
  for(let i=0;i<14;i++)edge(5+i*1.5,6.46+i*1.5,2.74,1.74,3.08,.17,i%3===0?0x374345:0x454a49);
  for(const y of [.33,2.59,3.07])edge(4.9,25,2.53,y,.063,.1,0xbfb5a0);
  for(const s of [5.03,10.02,15.01,20,24.99]){
    edge(s-.31,s+.31,.03,2.14,4.21,.79,0xe6dcd0);
    edge(s-.34,s+.34,.03,.32,.5,.86,0x6d6256);
  }
  for(const s of [5.05,12.62,19.52]){
    edge(s,s+3.98,-.2,6.18,4.87,.16,0x3f464e);
    for(let i=1;i<4;i++)edge(s+i-.06,s+i+.06,-.34,6.18,4.9,.15,0x8c8377);
    edge(s,s+3.98,-.32,6.15,.21,.11,0x71695c);
  }
  for(const [a,b,y,r] of [[5,16.6,8.65,4.81],[17.2,21,4.22,2.57],[21,24.99,4.22,2.57]]){
    for(let i=0;i<24;i++){
      const x=a+i*(b-a)/24,t=Math.abs((i-11.5)/12);
      const h=y+r*(1-.46*t-.54*t*t);
      edge(x,x+(b-a)/24,-.32,(h+y)/2,h-y,.175,0x35414d);
      const rim=t=>y+r*(1-.46*Math.abs(t)-.54*t*t);
      bar(f(x,-.45),rim((i-12)/12),f(x+(b-a)/24,-.45),rim((i-11)/12),.158,0xcabda7);
      if(i%4===0)edge(x,x+.064,-.43,(h+y)/2,h-y,.07,steel);
    }
    edge(a,b,-.45,y,.15,.31,iron);
  }
  for(const t of [4.9,16.7,24.8])edge(t-.2,t+.21,-.3,8.9,10.47,.65,0xd1c4af);
  edge(5,19.53,-.38,3.43,.12,2.36,0x413d37);
  edge(5,19.53,-1.54,3.45,.21,.1,0x776c61);
  for(let i=5;i<19;i+=1.78)bar(f(i,-1.47),3.49,f(i,-.22),4.14,.027,silver);
  edge(6,13.6,-1.61,3.41,.21,.13,0x353133);
  for(const s of [6,9.22,16.26,18.75]){
    edge(s-.45,s+.45,-.86,.38,.61,.54,0x675451);
    edge(s-.49,s+.49,-.86,.77,.31,.66,0x526638);
  }
  // Facing north, the next block steps back behind glazed columns.
  const blue=[[1368.1,-5247.2],[1396.9,-5246.8],[1396.5,-5213.3],[1367.8,-5213.6],[1368.1,-5247.2]];
  slab(blue,53.7,steel);slab(blue,6.1,silver);
  for(let i=1;i<blue.length;i++){
    const a=blue[i-1],b=blue[i],at=along(a,b),len=Math.hypot(a[0]-b[0],a[1]-b[1]);
    panel(a,b,29.95,47.58,.36,0x38526b);
    panel(at(2,2),at(len-2,2),3,6,.2,0x36494e);
    for(let j=0;j<13;j++){
      const y=6.3+j*3.64;
      panel(a,b,y,.46,.94,0x233849);
      panel(a,b,y+1.04,.91,.47,0x59788c);
    }
    for(let k=0;k<len-.1;k+=len/14){
      panel(at(k,-.29),at(k+.1,-.29),29.96,47,.19,0x8093a1);
      if(Math.round(k/len*14)%2===0)post(at(k,.41),.05,6.07,.29,silver);
    }
  }
  // West podium: model only the permanent deck ribs and tower envelope,
  // not the cranes, hoarding or a speculative retail fit-out.
  const frontage=along([1297,-5197],[1304.4,-5139.1]);
  const westPodium=[[1174.2,-5100.1],[1226.2,-5117.7],[1223.3,-5120.6],[1250.2,-5138.8],[1252,-5126.8],[1304.4,-5139.1],[1297,-5197],[1155.2,-5190.3],[1174.2,-5100.1]];
  slab(westPodium,39.15,steel);
  for(let i=1;i<westPodium.length;i++){
    const a=westPodium[i-1],b=westPodium[i];
    panel(a,b,19.54,39,.29,0x4b5558);
    for(let y=5.4;y<40;y+=4.8)panel(a,b,y,.78,2.44,0xc9c8bf);
  }
  for(let k=0;k<59;k+=5.8)post(frontage(k,-.67),0,39,.51,0xb5b7b3);
  const tower=[[1235,-5216],[1291,-5218],[1295,-5181],[1294,-5177],[1291,-5174],[1286,-5172],[1236,-5170],[1235,-5216]];
  for(let i=1;i<tower.length;i++){
    const a=tower[i-1],b=tower[i];
    panel(a,b,96,156,.47,0x527089);
    for(let j=0;j<38;j++)panel(a,b,39+j*3.55,.69,1,0x82949d);
    const len=Math.hypot(a[0]-b[0],a[1]-b[1]),at=along(a,b);
    for(let k=0;k<len;k+=2.9)panel(at(k,.27),at(k+.16,.27),106,136,.39,silver);
  }
  slab(tower,174,steel);
  const street=(s,r=0)=>[1359.6+s*.174+r,-5212.9+s];
  panel(street(-42,2.1),street(9,2.1),.067,.049,13.52,0xb8b3a9);
  // R13 lightbox on the kerb, separate from the entrance fascia.
  const pylon=(s,r,num)=>{
    panel(street(s-.19,r),street(s+.19,r),2.61,5.12,.81,chalk);
    panel(street(s-.25,r),street(s+.25,r),5.02,.68,.86,0x034464);
    panel(street(s-.25,r),street(s+.25,r),4.35,.23,.83,0xa53744);
    for(const side of [-1,1]){
      const q=s+.277*side;
      face(street(q,.406*side+r),street(q,-.406*side+r),2.54,3.33,c=>{
        c.fillStyle='#f4f2ec';c.fillRect(0,0,768,192);c.scale(3.9,.19);
        c.fillStyle='#243945';c.textAlign='center';c.font='bold 147px "Microsoft JhengHei",sans-serif';
        [...'凹子底站'+num].forEach((v,i)=>c.fillText(v,98,166+i*193));
      },'凹子底站 '+num);
    }
  };
  pylon(1.36,-1.47,2);
  for(const s of [-34,-24,-14,38,51]){
    const q=street(s,-1.18);
    panel(street(s-1,-1.18),street(s+1,-1.18),.103,.058,1.38,0x837965);
    tree(...q,s===51?1.09:1,.94,.13);
  }
  for(const s of [5,17,30,41,52,67,76])tree(...street(s,-34.3),1.33,1,.1);
  panel(street(-14,4),street(.6,4),.25,.32,2.83,0xa5a096);
  for(let s=-13.8;s<.58;s+=.96){
    panel(street(s-.45,4),street(s+.52,4),.59+.043*Math.sin(5*s),.62,2.83,s%3<-1?0x455e31:0x4e6838);
  }
  // Street-side shelter immediately north of the station mouth.
  const shelter=(a,b,c,d,h,t,l,color)=>panel(mouth(a,b),mouth(c,d),h,t,l,color);
  for(const s of [-6.23,-2.05]){
    post(mouth(s,2.45),.05,2.63,.089,steel);
    shelter(s,.94,s,2.49,1.34,2.57,.105,0x647677);
  }
  shelter(-6.29,1.11,-2.05,1.11,1.35,2.59,.17,0x48585b);
  shelter(-6.34,2,-2,2,2.66,.19,2.45,silver);
  shelter(-5.9,1.77,-2.35,1.77,.53,.12,.5,0x71645a);
  for(const s of [-5.4,-2.84])post(mouth(s,1.77),.1,.54,.088,steel);
  for(const r of [1.9,4.9])for(let s=-3.6;s<-.2;s+=.65)
    panel(street(r+s*.13,5.4),street(r+s*.13,9.77),.106,.016,.028,0x948f88);
  for(const s of [-23,-20,-17]){
    post(street(s,.66),.1,3.15,.09,steel);
    panel(street(s,.66),street(s,-1.68),3.12,.1,.15,steel);
  }
  panel(street(-24,-.54),street(-16,-.54),3.21,.16,2.56,silver);
  panel(street(-23,.51),street(-17,.51),1.62,2.49,.105,0x778e91);
  panel(street(-22,.18),street(-18,.18),.58,.12,.61,iron);
  // The 2 and 1 entrances are separated by the divided boulevard.
  for(const [a,b] of [[-58,1],[4,39],[42,66]]){
    panel(street(a,-18.2),street(b,-18.2),.195,.33,.58,0xbcb9ad);
    for(const x of [-17.6,-18.8])panel(street(a,x),street(b,x),.071,.022,.14,0xe2b754);
  }
  for(const s of [-12,30,65]){
    const q=street(s,-18.2);
    post(q,.18,10.62,.083,silver);
    for(const d of [-1,1]){
      bar(q,10.47,street(s,-18.2+3*d),11.17,.07,silver);
      panel(street(s,-18.2+2.9*d),street(s,-18.2+4.44*d),11.17,.15,.31,chalk);
    }
  }
  // Inlaid strips between the taxi bay and the flagged entrance court.
  for(const s of [-9,-5,-1,3,7,11,15,19,23,27,31,35,39,43,47,51,55,59,63,67,71]){
    panel(street(s,-1.9),street(s,s<=7?8.15:5.43),.102,.007,.091,0x948d82);
  }
  for(const r of [-.45,3.59])panel(street(-8,r),street(72,r),.102,.007,.12,0x968b7a);
  text(street(46.89,5.24),street(56.34,5.24),3.86,.47,'欣美牙醫診所','#438692','#fbfaf4');
  dashunCrossing({street,along,tree,face,text,post,bar,panel,iron,basalt,steel,silver,chalk});
}

function dashunCrossing({street,along,tree,face,text,post,bar,panel,iron,basalt,steel,silver,chalk}){
  // The two light rail platforms are staggered, on opposite sides of
  // Bo'ai. The rail reserve changes from grass to ochre in the junction.
  const track=(x,r=0)=>[x,-5117.2-.226*(x-1380)+r];
  for(const [a,b] of [[1268,1334],[1334,1388],[1388,1447]]){
    panel(track(a),track(b),.065,.035,6.91,a===1334?0xd6a355:0x72804d);
    for(const d of [-2.52,-1.08,1.08,2.52]){
      panel(track(a,d),track(b,d),.085,.013,.21,iron);
      panel(track(a,d),track(b,d),.093,.011,.084,steel);
    }
  }
  // Narrow tactile border on the platform, no fence across the zebra.
  for(const [a,b,r] of [[1281,1330,5.1],[1396,1442,-5.1]]){
    const sg=Math.sign(r);
    panel(track(a,r),track(b,r),.21,.37,3.45,0xb1afa4);
    panel(track(a,r-sg*1.3),track(b,r-sg*1.3),.4,.022,.25,0xe2c477);
    panel(track(a,r+sg*.82),track(b,r+sg*.82),3.37,.22,2.16,chalk);
    panel(track(a,r-sg*.95),track(b,r-sg*.95),3.54,.21,1.88,silver);
    for(let j=a+1;j<b;j+=3){
      const q=track(j,r+sg*1.65);
      post(q,.4,1.51,.039,steel);
      if(j+3<b)for(const y of [.58,1.08,1.45])bar(q,y,track(j+3,r+sg*1.65),y,.036,steel);
      if((j-a)%6!==1)continue;
      post(track(j,r+sg*.94),.4,3.33,.104,silver);
      bar(track(j,r+sg*.94),2.23,track(j,r-sg*1.64),3.48,.075,chalk);
      panel(track(j,r+sg*.77),track(j+2.38,r+sg*.77),1.83,2.67,.11,0x728d91);
      panel(track(j,r+sg*.43),track(j+2.38,r+sg*.43),.87,.13,.48,steel);
    }
  }
  const lights=(q,d,back,name)=>{
    const a=s=>[q[0]+s*d[0],q[1]+s*d[1]];
    post(q,.09,7.06,.097,0x696e6a);
    bar(q,6.78,a(6),6.78,.094,steel);bar(q,5.84,a(4.2),6.77,.052,steel);
    panel(a(-.21),a(.21),2.72,.95,.31,iron);
    panel(a(3.7),a(6.12),6.37,.64,.49,basalt);
    for(const n of [4.04,4.63,5.22,5.81]){
      const [x,z]=a(n);
      bar([x-.32*d[1],z+.32*d[0]],6.37,[x+.32*d[1],z-.32*d[0]],6.37,.191,n<=4.3?0x713c37:0x213439);
    }
    panel(a(.27),a(3.31),5.74,.89,.145,0x2f7058);
    const edge=t=>{const [x,z]=a(t);return[x-.099*d[1]*back,z+.099*d[0]*back];};
    text(edge(back>0?.28:3.3),edge(back>0?3.3:.28),5.74,.85,name,'#236045','#ffffff');
  };
  lights([1372.18,-5138.1],[-.99,.21],1,'大順一路');
  lights([1385.62,-5097.6],[.21,.98],-1,'博愛一路');
  lights([1351.2,-5085.1],[.98,-.2],1,'大順一路');
  // Bladed clinic sign perpendicular to the east arcade, visible on return.
  const blade=(a,b,h,height,s,bg,fg)=>{
    panel(a,b,h,height,.22,0x777772);
    for(const k of [1,-1]){
      const p=k===1?a:b,q=k===1?b:a,d=Math.hypot(q[0]-p[0],q[1]-p[1]);
      const front=([x,z])=>[x-.135*(q[1]-p[1])/d,z+.135*(q[0]-p[0])/d];
      face(front(p),front(q),h,height,c=>{
        c.fillStyle=bg;c.fillRect(0,0,768,192);c.scale(4,1/s.length);
        c.fillStyle=fg;c.font='bold 138px "Microsoft JhengHei",sans-serif';c.textAlign='center';
        [...s].forEach((ch,i)=>c.fillText(ch,96,145+i*192));
      },s);
    }
  };
  blade(street(65.9,3.78),street(65.9,5.51),8.1,8.7,'愛爾麗診所','#f8f5f3','#964165');
  blade(street(57.7,4.17),street(57.7,5.41),9.05,9.54,'尚禾診所','#254e43','#f2f0e6');
  panel(street(73.7,12.48),street(73.7,20),8.76,4.72,.41,0x777884);
  // The bank has two storeys behind the high rounded columns.
  const bank=along([1348,-5082],[1351.9,-5066]);
  for(let i=0;i<11;i++){
    const x=i*1.47;
    panel(bank(x,2.14),bank(x+1.44,2.14),1.89,3.59,.18,i%4===0?0x4c5656:0x464342);
    post(bank(x,2.02),.1,3.69,.062,0xa9a59a);
    post(bank(x,-.214),4.76,36.82,.042,0x353e48);
  }
  for(const y of [3.53,6.87,10.67,14.36,18.09,21.8,25.4,29.24,32.94,36.6])
    panel(bank(.03,-.19),bank(16.31,-.19),y,.088,.12,0x627180);
  text(bank(12.7,-.51),bank(2.9,-.51),4.12,.74,'CHANG HWA BANK','#dfded7','#342d2b');
  text(bank(11.84,-.44),bank(3.2,-.44),7.52,.93,'彰 化 銀 行','#dfded7','#342d2b');
  blade(bank(15.72,.47),bank(15.72,-1.08),6.8,4.86,'彰化銀行','#d99c55','#362b2e');
  // Staggered street wall round the east shop passage. End before
  // the measured Marathon's World sign at z=-5082.
  const east=along([1384.9,-5099.8],[1388.43,-5081.55]);
  panel(east(0,0),east(18,0),2.93,5.86,.18,0x3b3b39);
  panel(east(0,0),east(0,-15),2.93,5.86,.24,0x7c7772);
  panel(east(0,-7.5),east(18,-7.5),5.94,.24,15,0x898581);
  panel(east(.2,.64),east(18,.64),3.36,.23,1.54,0x5a544e);
  for(const q of [.1,5.8,10,17.8])post(east(q,.94),0,3.38,.15,silver);
  for(let j=1;j<17;j++)post(east(j,.089),0,3.13,.039,steel);
  text(east(10,.19),east(18,.19),4.69,2.42,'欣欣票券','#bb4044','#f4efdd');
  panel(east(10,-.14),east(18,-.14),8.27,4.8,.43,0x7f2e37);
  // Preserve the wide raised corner sign frame without baking in campaign artwork.
  panel(east(0,.4),east(8.8,.4),4.83,2.88,.48,chalk);
  panel(east(0,.66),east(8.8,.66),4.85,2.49,.1,0x524345);
  panel(east(-.21,-.12),east(-.21,-14),4.84,2.47,.33,0x6e5054);
  for(const q of [1,4,7,10,13])post(east(-.28,-q),0,3.68,.16,silver);
  boaiShops({along,post,bar,blade,text,panel,steel,iron,chalk,silver,tree});
}

// Street elevations south of Dashun, opposite Marathon's World. Street
// facings share the surveyed block axes with boai-walk and longde-corner.
function boaiShops({along,post,bar,blade,text,panel,steel,iron,chalk,silver,tree}){
  const w=(s,r=0)=>[1350.1+s*.163+r,-5089.1+s];
  const e=(s,r=0)=>[1379+s*.207+r,-5096.2+s];
  const wall=(p,a,b,r,y,h,d,c)=>panel(p(a,r),p(b,r),y,h,d,c);
  // Replace just the two obsolete extruded strips in the west block.
  // Recesses leave a continuous public footway in front of the glass.
  const shops=[
    [25.8,35.25,8.5,0x343538,'太田水素','#282929'],
    [40.8,55.3,6.95,0x25437a,'睡眠王國','#24457e'],
    [55.3,63.25,5.93,0xdedddd,'相志','#edeee8'],
    [63.25,73.4,6.68,0x974838,'',null]
  ];
  for(const [a,b,h,c,label,bg] of shops){
    const width=b-a;
    wall(w,a,b,-19.1,h/2,h,.15,0xacaba4);
    for(const j of [a,b]){
      panel(w(j,-3.35),w(j,-19.1),h/2,h,.17,0xbab6a8);
      wall(w,j-.14,j+.14,-3.15,1.88,3.61,.56,0xe5ded0);
    }
    wall(w,a,b,-10.98,h,.12,16.15,steel);
    wall(w,a,b,-4.18,1.79,3.54,.16,0x263439);
    wall(w,a,b,-3.84,.062,.058,2.52,0x948678);
    wall(w,a,b,-3.46,3.17,.22,2.53,silver);
    wall(w,a,b,-3.11,(h+3.21)/2,h-3.21,.25,c);
    wall(w,a,b,-2.79,3.52,.52,.27,0x646970);
    for(let s=a+.23;s<b-.1;s+=1.54){
      wall(w,s,s+.063,-4.07,1.64,3.11,.09,steel);
      if(s+1.42<b)wall(w,s+.08,s+1.36,-4.05,1.97,1.33,.047,(s-a)%4<2?0x566366:0x736f63);
    }
    if(label)text(w(b-.14,-2.94),w(a+.14,-2.94),4.53,1.48,label,bg,c===0xdedddd?'#973536':'#ece5c4');
    if(a<30||a>60){
      wall(w,a+.13,b-.13,-2.87,h-.89,1.43,.14,c===0x343538?0x718394:0xc0aa72);
      for(const j of [a+.36,b-.36])bar(w(j,-3),h-.12,w(j,-8),h+.94,.061,iron);
    }
    if(width>11)blade(w(b-.8,-3.01),w(b-.8,-1.62),5.69,3.04,'睡眠王國','#214381','#f5da6f');
  }
  // Parking apron opposite the U-Bank block. No piers across the drive.
  wall(w,74,118,-27.4,.033,.052,45.1,0x837f77);
  for(let j=0;j<10;j++){
    const r=-12-j*3;
    for(const s of [76,100,111])panel(w(s,r),w(s+5.49,r),.068,.01,.09,0xe1ded1);
  }
  for(const s of [83,87,91]){
    wall(w,s-.25,s+.25,-9,.58,1.11,.61,0xd7a345);
    wall(w,s-.52,s+.52,-9,.097,.12,4.18,0x9c978d);
    post(w(s,-9),.85,1.82,.05,iron);
  }
  for(let j=0;j<5;j++)for(const s of [81.2,93.3])post(w(s,-6.5-j*.78),.08,.85,.058,0xc89934);
  for(let j=0;j<6;j++){
    const p=w(8.2+j*.85,2.85);
    post(p,.09,.86,.066,steel);
    panel(p,[p[0]+.26,p[1]],.85,.17,.23,chalk);
  }
  // Step-backs and taller apartment wings behind the shops, seen through
  // the parking gap. Window rhythm follows the west-facing return view.
  function block(p,a,b,front,depth,floors,c,glass,bays,style){
    const h=5+floors*3.4,r=front,step=(b-a)/bays;
    wall(p,a,b,front+depth/2,h/2,h,Math.abs(depth),c);
    const out=-Math.sign(depth);
    for(let j=0;j<floors;j++){
      const y=6.51+3.4*j;
      for(let i=0;i<bays;i++){
        const s=a+step*i,ratio=style===1?.92:(i%3===0?.63:.48);
        wall(p,s+step*(.5-ratio/2),s+step*(.5+ratio/2),r+out*.12,y,style===1?1.85:1.57,.25,glass);
      }
      if(style===1||j%4===3)wall(p,a,b,r+out*.14,y-1.31,.24,.65,0x9a978f);
    }
    for(const s of [a,b]){
      for(let j=0;j<floors;j++)for(const t of [.13,.42,.71]){
        const d=s+(s===a?-.11:.11);
        panel(p(d,r+depth*t),p(d,r+depth*(t+.144)),6.5+j*3.4,1.52,.23,glass);
      }
    }
  }
  // Normal to the long frontage (keep corners square).
  const facade=(a,b,side)=>{const p=along(a,b);return(s,r)=>p(s,-r*side);};
  const high=facade([1307,-5068],[1315,-5005],1);
  block(high,0,39,0,-19,14,0xb8a492,0x4b4c50,11,0);
  block(high,39,58,-3,-17,15,0xc5b8a2,0x47464a,4,0);
  for(const s of [3,9,22,30,35,37.6])wall(high,s,s+.66,.28,26,48,.8,0x99816d);
  wall(high,7,29,-6,54.3,4.65,12,0xbcad97);
  // Frame around the adjacent shutter, immediately south of the
  // store's existing recessed windows. Keep the original green lintel.
  const g=facade([1393.38,-5071.12],[1395.1,-5063],1);
  wall(g,.12,8.1,-.54,8.86,8.23,.27,0xaa9985);
  for(let j=0;j<5;j++){
    const a=.4+1.54*j;
    wall(g,a,a+1.17,-.73,8.42,6.51,.26,0x3c4344);
    for(const y of [6,7.29,8.9,10.27])wall(g,a,a+1.2,-.885,y,.084,.06,0x85786b);
    wall(g,a+.53,a+.62,-.88,8.42,6.55,.1,0x202326);
  }
  for(let j=0;j<43;j++)wall(g,.12+j*.18,.19+j*.18,-.46,4,1.46,.08,0x435d50);
  blade(g(-8.1,-.63),g(-8.1,-2.14),6.28,6.23,'馬拉松世界','#192431','#f2ece0');
  // Green service canopy on columns, with the forecourt and the open
  // cross-drive intact. Exclude the old solid roof extrusion here.
  const gas=facade([1396,-5056],[1396,-5045],1);
  wall(gas,-5,16,12,.04,.041,25.6,0x9a958b);
  wall(gas,0,11,12,5.14,.44,24,0xd3d0c3);
  for(const s of [.2,10.8]){
    panel(gas(s,0),gas(s,24),5.47,.92,.44,0x207555);
    for(const r of [5,13.4,21.8]){
      wall(gas,s-.24,s+.24,r,2.54,5,.5,silver);
      wall(gas,s-.32,s+.32,r,.51,.84,2.17,0x6e6b62);
    }
  }
  wall(gas,0,11,.01,5.52,.91,.44,0x1d7354);
  wall(gas,0,11,-.08,5.07,.1,.37,0xeab24c);
  text(gas(3,-.23),gas(8,-.23),5.53,.78,'福懋','#19704b','#fffdf0');
  // Deep rose banded building, pale square windows with an arched lobby,
  // then the recessed, glazed frontage at Longde.
  const row=facade([1400,-5037],[1417,-4941],1);
  block(row,0,26,0,24,9,0x947068,0x4e6064,6,1);
  block(row,26,64,1.38,24,8,0xd3c6b6,0x536166,8,0);
  block(row,65,94,3.1,26,5,0x857a6f,0x354b53,4,1);
  for(const [a,b,r,ink] of [[0,26,0,0x732534],[26,64,1.38,0x698484],[65,94,3.1,0x353944]]){
    wall(row,a,b,r-.39,2.24,4.45,.45,0x394347);
    wall(row,a,b,r-.42,4.31,.99,.8,ink);
    for(let s=a;s<b;s+=3.5)wall(row,s,s+.25,r-.73,2.18,4.3,.56,silver);
  }
  wall(row,65.5,93.6,2.2,12,13.6,.71,0x465b66);
  for(let i=66;i<94;i+=2.4)wall(row,i,i+.14,1.76,12,13.75,.18,steel);
  for(let i=9;i<=17;i+=2.8)wall(row,65.5,93.6,1.76,i,.13,.19,steel);
  for(const s of [33,49])post(row(s,-.22),.08,8,.08,silver);
  for(let j=0;j<16;j++){
    const ar=i=>[row(45+3.3*Math.cos(i*Math.PI/16),-.18),3.34+3*Math.sin(i*Math.PI/16)];
    bar(...ar(j),...ar(j+1),.21,0xd8c6a6);
  }
  for(const s of [41.7,48.3])post(row(s,-.18),.07,3.39,.31,0xd4c3a1);
  text(row(27,-.019),row(39,-.019),4.36,.94,'聯邦銀行','#237771','#f8f1dd');
  // Paving across the shop bays, with interruptions for vehicles.
  for(const [a,b] of [[3,14],[39,57],[66,95],[117,152]])for(let s=a;s<b;s+=1.44)
    panel(e(s,-2),e(s,5.4),.094,.009,.025,0x848078);
  for(const [a,b] of [[5,23],[28,71],[96,118]])for(let s=a;s<b;s+=1.67)
    panel(w(s,-3.22),w(s,3.26),.092,.008,.033,0xa89883);
  for(const s of [10,28,38,101,119,132,147])tree(...e(s,-1.94),.96,.86,.1);
  // Southbound and return sides of the boulevard share one refuge.
  for(const [a,b,c] of [[7,151,15.9],[183,217,16.9],[222,249,17.12]]){
    const mid=s=>s>178?[1395+(s-183)*.081,-5089+s]:w(s,c+.015*s);
    panel(mid(a),mid(b),.223,.39,.81,0xbcb7ab);
    for(let s=a+17;s<b;s+=44){
      const q=mid(s);post(q,.3,10.2,.088,steel);
      for(const sign of [-1,1])bar(q,10.12,[q[0]+3.68*sign,q[1]],10.97,.083,silver);
    }
  }
  // Street-side planters under the Longde corner canopy. The recessed
  // arcade and its return in longde-corner are kept, not duplicated.
  for(let s=1;s<30;s+=3.6){
    const q=along([1371.3,-4966.5],[1375.9,-4935.2]);
    wall(q,s,s+2.24,2.24,.35,.5,.65,0x6b7069);
    wall(q,s-.09,s+2.3,2.24,.93,.8,.83,0x414f2c);
    tree(...q(s+.8,2.35),.29,1,.17);
  }
  blade([1375.2,-4935.4],[1376.77,-4935.4],8.9,2.42,'御宿','#21242a','#f2ece2');
}
