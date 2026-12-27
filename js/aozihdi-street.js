import {westTransfer} from './r13-west-verge.js';
import {northCourt} from './heart-run-court.js?v=metro27';
import {northDashun} from './boai-walk.js?v=dashun22';
import {c24Platforms} from './c24-platforms.js?v=transfer21';

// R13: site-specific shells. Metres in the same east / south frame as the
// surveyed entrances. Street elevations are visual estimates, not clearances.
export function stationSquare({panel,beam,P,tree,slab,group,eastExit,westExit,stub=draw=>draw()}){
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
  stub(()=>{
    for(let i=0;i<6;i++)across(.38,5.61,-1.7-i*.36,.75-i*.127,.13,.35,0x71695c);
  });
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
  stub(()=>{
    panel(w(4,.02),w(4,6.5),1.6,3,.16,basalt);
    for(let i=0;i<5;i++)panel(w(-1.51+i*.31,.28),w(-1.51+i*.31,6.32),.13+.145*i,.2,.31,steel);
    for(const r of [.38,3.3,6.2])bar(w(-1.8,r),.95,w(.24,r),1.79,.06,silver);
  });
  panel(w(-1,.12),w(-1,6.48),3.77,.73,.15,chalk);
  text(w(-1.1,.19),w(-1.1,6.43),3.77,.7,'R13  凹子底站   1','#f3f2e9','#23445a');
  panel(w(-2.6,3.4),w(-30,3.4),.05,.06,12,0xbcb5a8);
  stub(()=>{
    panel(w(-14,2),w(-17,2),2.21,4.36,3.46,0x95a2a3);
    for(const y of [.46,3.55,4.38])panel(w(-13.82,2),w(-17.2,2),y,.32,3.78,chalk);
    for(const r of [.14,3.85])for(const t of [-14,-17])post(w(t,r),.04,4.38,.142,chalk);
  });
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
  // Keep the north end of the divider aligned with its southern continuation.
  panel(street(-58,-18.2),street(-7.1,-12.31),.195,.33,.58,0xbcb9ad);
  for(const x of [-17.6,-18.8])panel(street(-58,x),street(-7.1,x+5.89),.071,.022,.14,0xe2b754);
  for(const s of [-32]){
    const q=street(s,-15.2);
    post(q,.18,10.62,.083,silver);
    for(const d of [-1,1]){
      bar(q,10.47,street(s,-15.2+3*d),11.17,.07,silver);
      panel(street(s,-15.2+2.9*d),street(s,-15.2+4.44*d),11.17,.15,.31,chalk);
    }
  }
  // Inlaid strips between the taxi bay and the flagged entrance court.
  for(const s of [-9,-5,-1,3,7,11,15,19,23,27,31,35,39,43,47,51,55,59,63,67,71]){
    panel(street(s,-1.9),street(s,s<=7?8.15:5.43),.102,.007,.091,0x948d82);
  }
  for(const r of [-.45,3.59])panel(street(-8,r),street(72,r),.102,.007,.12,0x968b7a);
  text(street(46.89,5.24),street(56.34,5.24),3.86,.47,'欣美牙醫診所','#438692','#fbfaf4');
  northCourt({slab,post,bar,panel,text,tree,along,steel,silver,chalk,basalt,stub});
  dashunCrossing({street,along,tree,face,text,post,bar,panel,iron,basalt,steel,silver,chalk,slab,group});
}

function dashunCrossing({street,along,tree,face,text,post,bar,panel,iron,basalt,steel,silver,chalk,slab,group}){
  c24Platforms({panel,bar,post,group,slab,text,tree,face});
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
    panel(a(.27),a(3.31),5.74,.89,.145,0x9ea8a3);
    const edge=t=>{const [x,z]=a(t);return[x-.099*d[1]*back,z+.099*d[0]*back];};
    text(edge(back>0?.28:3.3),edge(back>0?3.3:.28),5.74,.85,name,'#236045','#ffffff');
  };
  westTransfer({panel,bar,post,tree,lights,steel,basalt,chalk});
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
  // The corner screen follows the arc in boaiStreet, clear of the return windows.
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
  northShops({panel,post,bar,text,face,blade,steel,iron,slab,lights,chalk});
  southeastCorner({along,panel,slab,post,bar,text,blade,steel});
  boaiShops({along,post,bar,blade,text,panel,steel,iron,chalk,silver,tree});
}

// January 2026, Dashun 437 looking southeast, Bo'ai 544 looking
// northeast. The shutter cuts the corner between the two different runs
// of facades. The media wall stops before the sign of the running shop.
// 556 -> 552 -> 544, January 2026. The glass display line runs behind
// the corner arcade. The white fascia turns into the mint clinic and
// the two lower shop bays by Xiuming. No copying of billboard content.
function northShops({panel,post,bar,text,face,blade,steel,iron,chalk,slab,lights}){
  const n=northDashun,glass=0x3d5053,gold=0xe9a438;
  const wall=(a,b,r,y,h,d,c)=>panel(n(a,r),n(b,r),y,h,d,c);
  const curtain=(a,b,r,count)=>{
    wall(a,b,r,1.78,3.44,.14,glass);
    const w=(b-a)/count;
    for(let i=0;i<=count;i++){
      const t=a+i*w;
      post(n(t,r+.1),.11,3.46,.041,steel);
      if(i<count)wall(t,t+w,r+.09,2.95,.59,.064,i%2?0x536b71:0x6c8380);
    }
    wall(a,b,r+.12,2.69,.076,.095,steel);
    wall(a,b,r+.12,.26,.29,.113,iron);
  };
  const shell=(a,b,h,depth,c)=>{
    for(const y of [h,3.5])slab([n(a,0),n(b,0),n(b,-depth),n(a,-depth),n(a,0)],y,c);
    for(const t of [a,b])panel(n(t,0),n(t,-depth),h/2+1.75,h-3.5,.12,c);
    wall(a,b,-depth,h/2,h,.24,c);
    wall(a,b,0,h/2+1.75,h-3.5,.17,c);
    wall(a,b,0,h-.11,.27,.47,chalk);
    curtain(a,b,-2.56,Math.ceil((b-a)/1.64));
    for(const t of [a+.22,b-.22]){
      wall(t-.21,t+.21,0,1.78,3.51,.62,c);
      panel(n(t,-2.5),n(t,-depth),1.78,3.52,.15,c);
    }
  };
  // Clinic: curved facade above the black display, recessed lobby
  // and cream piers on the return elevation.
  wall(1.84,4.94,.134,7.35,1.26,.125,0x719193);
  wall(3.33,3.4,.21,7.35,1.26,.12,steel);
  for(const u of [1,3.8,6.6])post(n(u,.12),3.51,17.43,.053,0xc4c5bf);
  blade(n(7.18,0),n(7.18,1.74),9.08,10.94,'愛爾麗診所','#f7f2f1','#80415c');
  text(n(.15,.28),n(6.84,.28),3.44,.43,'Cosmetic Policlinic','#585248','#ebd8b3');
  shell(7.67,18.7,15.54,11.5,0xeceae2);
  for(let t=8;t<18.66;t+=1.54)post(n(t,.09),4.61,15.46,.014,steel);
  for(let y=5;y<15.52;y+=1.49)wall(7.74,18.66,.09,y,.036,.06,0xccc9bd);
  const mint=0xdbebca;
  for(const a of [8.15,18.08])wall(a-.42,a+.42,0,1.83,3.58,.76,mint);
  wall(7.68,18.66,.29,4.38,1.55,.38,mint);
  for(let j=0;j<16;j++){
    const t=7.68+j*.685;
    wall(t,t+.69,.26,5.22+.29*Math.cos(j*.28),.75,.41,mint);
  }
  text(n(8.83,.51),n(13.75,.51),4.17,.81,'欣樂牙醫診所','#e6eed4','#137281');
  text(n(10.4,.146),n(16.96,.146),7.87,1.46,'SINGMATE','#f2efe5','#5b5043');
  // The retail fascia uses concave stars, not medical cross signs.
  face(n(8.44,.24),n(17.86,.24),11.1,2.64,c=>{
    c.fillStyle='#edece5';c.fillRect(0,0,768,192);
    for(const [x,r] of [[106,44],[257,65],[456,84],[653,49]]){
      c.fillStyle='#248fa2';c.beginPath();c.moveTo(x,96-r);
      c.quadraticCurveTo(x+r*.14,96-r*.15,x+r,96);
      c.quadraticCurveTo(x+r*.14,96+r*.15,x,96+r);
      c.quadraticCurveTo(x-r*.14,96+r*.15,x-r,96);
      c.quadraticCurveTo(x-r*.14,96-r*.15,x,96-r);c.fill();
    }
  },'大順一路 552 號立面');
  // The café and estate agent extend along the corner, with a recessed
  // column line and side windows facing the side street.
  shell(18.7,35.7,15.15,8.05,0xb4927e);
  for(const y of [5.67,9.56,13.43]){
    wall(19,35.44,.123,y,2.18,.095,0x5d534d);
    wall(19,35.44,.15,y-.95,.53,.59,0xb8866e);
    for(let t=19;t<35.52;t+=2.33)wall(t,t+.164,.23,y,2.51,.55,0xd8bca1);
  }
  for(const t of [24.83,30.6])wall(t-.19,t+.19,0,1.85,3.52,.57,t>28?gold:chalk);
  wall(18.71,24.83,.18,3.94,1.47,.56,0xeddfcc);
  text(n(19.03,.51),n(24.53,.51),3.96,1.13,'cama','#eee0cf','#42392d');
  wall(24.83,35.74,.34,4.34,1.94,.39,gold);
  text(n(25.18,.6),n(32.21,.6),4.33,1.43,'永義房屋','#ffb232','#3b3830');
  blade(n(24.96,.13),n(24.96,1.85),8.81,6.56,'永義房屋','#ffb232','#483839');
  const side=(a,b,x,y,h,d,c)=>panel(n(x,a),n(x,b),y,h,d,c);
  side(-8.01,.35,35.79,4.31,1.89,.36,gold);
  side(-7.92,-2.6,35.85,1.71,3.32,.24,glass);
  for(const y of [7.26,10.49,13.72])side(-7.66,-.28,35.82,y,1.65,.17,0x655851);
  // The rectangular pole symbol in the road network denotes the signal
  // movement. Its actual striped mast stands inside the red kerb.
  const mast=n(.73,5.07);
  lights(mast,[.256,.966],1,'博愛二路');
  for(let j=0;j<10;j++)post(mast,.61+.166*j,.776+.166*j,.102,j%2?0x403b32:0xd18b29);
  wall(.5,.96,5.07,.34,.49,.48,0xaba698);
  for(const t of [.36,1.1]){
    post(n(t,5.07),2.26,3.52,.143,iron);
    wall(t-.108,t+.108,5.212,2.88,1.16,.14,0x233536);
    wall(t-.086,t+.086,5.29,3.23,.138,.045,0x526b66);
  }
  // Slim edge rail in front of the recessed display wall.
  for(const t of [-1.43,.94,3.29])post(n(t,1.75),.09,.45,.026,steel);
  bar(n(-1.43,1.75),.45,n(3.29,1.75),.45,.026,steel);
  for(let j=0;j<6;j++){
    const t=2.31+1.68*j;
    wall(t-.088,t+.088,5.12,.441,.71,.197,0x9c998e);
    for(let i=0;i<4;i++)wall(t-.094+i*.047,t-.047+i*.047,5.12,.773,.09,.214,i%2?0xd1b254:0x3b3c38);
  }
  for(const t of [12.76,13.92,24.52]){
    wall(t-.47,t+.47,4.39,.69,1.18,.68,0x92a19d);
    for(let j=0;j<5;j++)wall(t-.33,t+.34,4.746,.39+.065*j,.036,.038,steel);
  }
}

function southeastCorner({along,panel,slab,post,bar,text,blade,steel}){
  const e=along([1384.9,-5099.8],[1388.43,-5081.55]);
  const cream=0xe6ddcc,jamb=0x6d5443,bronze=0xa88c6f;
  const frame=(a,b,r,y,h,w,c)=>panel(e(a,r),e(b,r),y,h,w,c);
  // Run the display wall parallel to the rails. A separate shutter
  // chamfers into the shorter building along Bo'ai.
  const n=(s,r=0)=>e(r-.048*(s-3.62),-s);
  const north=(a,b,r,y,h,w,c)=>panel(n(a,r),n(b,r),y,h,w,c);
  const count=10,start=3.62,span=4.42,end=start+span*count;
  for(let i=0;i<count;i++){
    const t=start+i*span,entry=i===5;
    north(t,t+span,0,3.21,.58,.35,0xe5e1d8);
    north(t,t+.61,0,1.53,2.99,.43,0xe8e5df);
    north(t+.6,t+.8,.47,1.53,2.98,1.47,0xcccabe);
    north(t+span-.12,t+span,.47,1.53,2.94,1.47,0xcfcbbf);
    north(t+.08,t+.22,-.285,2.16,.163,.16,0x4a483e);
    if(entry){
      north(t+.65,t+span,1.77,1.74,2.52,.24,0x3a3d40);
      for(let j=0;j<3;j++){
        const h=.14*(j+1);
        north(t+.7,t+span-.08,-.08+.39*j,.09+h/2,h,.4,0x686967);
      }
      north(t+.77,t+span,1.34,.31,.41,.89,0x525458);
      continue;
    }
    north(t+.58,t+span,1.19,1.54,2.98,.19,0xe2e0d4);
    north(t+.8,t+span-.13,1.03,1.78,1.89,.15,i%3===2?0xb0a29b:0xc4b8af);
    north(t+.64,t+span,.49,.094,.018,1.47,0x97948e);
  }
  north(3.38,end,-.36,6.37,5.46,.66,0x38393e);
  north(3.44,18.35,-.76,6.41,5.09,.21,0x514854);
  north(18.4,end,-.76,6.41,5.23,.21,0xaaa8a3);
  for(let j=0;j<37;j++)north(18.58+j*.19,18.62+j*.19,-.89,6.42,5.16,.05,0x77797b);
  north(25.8,end-.8,-.91,6.48,4.39,.17,0x392e32);
  north(25.92,end-.94,-1.016,6.48,4.09,.074,0x623646);
  panel(n(end,-.76),n(end,18),4.58,8.98,.24,0xc8bfae);
  panel(n(3.68,-.74),n(3.68,11),7.28,3.48,.32,0x92887b);
  slab([n(start,-.72),n(end,-.72),n(end,12),n(start,12),n(start,-.72)],9.13,0xb6b4ae);
  // The ochre neighbour above the eastern end of the canopy. Upper
  // small windows, solid bands and vertical fins without temporary ads.
  const bays=end+16;
  for(const [a,b] of [[n(end,0),n(bays,0)],[n(bays,0),n(bays,17)],[n(bays,17),n(end,17)],[n(end,17),n(end,0)]]){
    const point=along(a,b);
    panel(a,b,8.94,17.77,.27,0xc3a272);
    for(const y of [4.8,9.4,14.02,17.56])panel(a,b,y,.48,.75,cream);
    for(let j=0;j<5;j++){
      const d=1.13+j*2.94;
      panel(point(d,-.2),point(d+1.74,-.2),15.71,1.39,.16,0x5d5950);
      panel(point(d+.82,-.24),point(d+.94,-.24),15.71,1.39,.16,cream);
      for(let k=0;k<4;k++)panel(point(d+.46*k,-.2),point(d+.46*k+.24,-.2),9.4,8.35,.29,0x846546);
    }
  }
  slab([n(end,0),n(bays,0),n(bays,17),n(end,17),n(end,0)],17.74,0x998875);
  // Shallow two-storey building behind the turn. Open at ground level
  // under the striped awnings. Recess its windows behind the columns.
  const corner=along(e(-.02,-3.68),e(2.05,0));
  const panelAt=(s,t,r,y,h,d,c)=>panel(corner(s,r),corner(t,r),y,h,d,c);
  panelAt(0,4.24,0,3.04,5.94,.22,0xc4bb90);
  panelAt(.47,3.8,.17,1.62,3.04,.14,0x546863);
  for(let i=0;i<32;i++)panelAt(.5,3.77,.25,.17+i*.092,.026,.04,0x82918b);
  for(const x of [.28,3.93])panelAt(x-.12,x+.12,.19,1.59,2.91,.12,0x386757);
  panelAt(.79,3.58,.18,4.71,1.26,.11,0x524743);
  for(let i=0;i<=18;i++)panelAt(.79+.152*i,.815+.152*i,.247,4.69,1.32,.031,0xaaa391);
  for(const y of [3.28,5.95])panelAt(-.12,4.28,.17,y,.145,.48,jamb);
  frame(2.04,18,0,4.59,2.86,.22,0xd3bd96);
  frame(2,3.77,0,1.62,3.18,.19,0xe2dacc);
  frame(3.78,18,-2.78,1.63,3.15,.19,0x453d39);
  frame(2.05,18,-2,3.22,.16,4.33,0x8b7e6b);
  for(let i=0;i<48;i++)frame(2.2+i*.19,2.225+i*.19,.112,4.68,2.58,.043,bronze);
  for(const s of [3.82,7.59]){
    frame(s,s+3.56,.167,4.82,1.46,.15,jamb);
    for(let i=0;i<3;i++)frame(s+.13+i*1.13,s+1.18+i*1.13,.24,4.83,1.17,.048,i===1?0x938c7f:0x444644);
    for(let j=0;j<30;j++){
      const p=s+j*.122;
      bar(e(p,.23),3.34,e(p,1.22),2.92,.08,j%2?0x786555:cream);
    }
  }
  for(const t of [3.81,7.57,11.25,14.77,17.84])post(e(t,.28),.072,3.3,.093,steel);
  for(let i=0;i<6;i++)frame(11.26+i*1.09,11.33+i*1.09,-2.55,1.62,3.2,.09,steel);
  frame(11.27,18,.24,4.81,2.98,.38,0x9e3534);
  text(e(11.31,.46),e(17.92,.46),4.83,1.65,'欣欣票券','#a43636','#f6f0e4');
  blade(e(17.42,.31),e(17.42,1.73),4.77,3.16,'欣欣票券','#eee4dc','#9b3434');
  const roof=[e(.06,-3.66),e(2.08,0),e(18,0),e(18,-25.4),e(0,-25.4),e(.06,-3.66)];
  slab(roof,6.08,0x978e7d);
  for(const t of [3.96,7.57,11.31,14.7,17.7])post(e(t,-.42),6.08,8.83,.063,steel);
  for(const y of [6.43,8.82])frame(3.96,17.78,-.42,y,.098,.09,steel);
  frame(11.22,17.94,-.39,7.59,2.92,.126,0x8d3735);
  // Shallow recesses of the bank across the junction.
  const bay=along([1318.8,-5084.9],[1336.3,-5089.1]);
  for(let j=0;j<9;j++){
    const s=j*1.97;
    panel(bay(s,-.2),bay(s+.058,-.2),18.51,27.7,.049,0x303e4d);
    panel(bay(s,-.19),bay(s+1.97,-.19),3.78,.22,.18,0x695e51);
  }
  text(bay(17.4,-.232),bay(3.03,-.232),4.24,.73,'彰 化 銀 行','#e6e2d8','#4c423a');
  // Signal at the end of the crossing in front of the Dashun display.
  const traffic=e(-4.23,-5.91);
  post(traffic,.09,6,.092,steel);
  for(let i=0;i<8;i++)post(traffic,.7+i*.132,.83+i*.132,.096,i%2?0x393533:0xe6ad39);
  north(5.77,6.09,-4.39,2.68,.75,.28,0x303237);
  bar(traffic,5.76,e(-10.36,-5.91),5.76,.084,steel);
  frame(-10.33,-8.41,-5.94,5.38,.56,.45,0x353d3e);
  for(let j=0;j<3;j++){
    const a=-10+j*.58;
    bar(e(a,-6.2),5.37,e(a,-5.68),5.37,.17,j===0?0x703532:0x163832);
  }
  // Back of the existing pedestrian sign. No new public approach here.
  const pole=e(6.95,6.1);
  post(pole,.08,6.36,.112,steel);
  bar(pole,5.16,e(6.95,8.85),5.16,.065,steel);
  panel(e(6.95,6.2),e(6.95,8.87),5.32,.74,.18,0xadafac);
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
