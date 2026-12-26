// 同盟三路 → 願景橋 → 河西一路。與原有岸線、地坪、拱肋及動線分層。
// 街景依據見 data/vision-bridge.js（南岸 2024-04、橋面 2026-06、北岸 2026-01）。
// 另對照河西一路往美術東四路、治平橋回望，以及鼓山區公所願景橋實景。
// 車輛、植栽及街道家具為場景配置，並非即時車況或停車位資訊。
import streets from '../data/route-streets.js';

const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
function frame(a,b){
  const d=span(a,b),dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d;
  return (s,l=0)=>[a[0]+dx*s-dz*l,a[1]+dz*s+dx*l];
}
export function visionDetail({nearby,key,group,panel,beam,P,tree,slab}){
  if(!nearby.has(key(-185,-4429)))return;
  const white=0xefece0,iron=0x526165,silver=0xbec4c1;
  const rod=(a,y,b,h,r,c)=>beam(P(a,y),P(b,h),r,c);
  const pole=(a,y,h,r,c)=>rod(a,y,a,h,r,c);
  const paint=(a,b,w,c=white,y=.079)=>panel(a,b,y,.006,w,c);

  // Place vehicles parallel to the surveyed kerb, including the curve.
  function parked(at,s,l,colour,van=false){
    const p=(x,z)=>at(s+x,l+z);
    const box=(x,y,z,length,height,width,c)=>panel(p(x-length/2,z),p(x+length/2,z),y,height,width,c);
    const glass=0x35464e,dark=0x272c31;
    box(0,.092,0,4.28,.014,1.87,0x414445);
    box(0,.37,0,4.24,.17,1.67,dark);
    box(0,.624,0,4.41,.51,1.8,colour);
    box(-.14,.88,0,3.98,.13,1.76,colour);
    box(-2.21,.423,0,.061,.074,1.74,colour);
    box(-2.209,.855,0,.038,.03,1.72,silver);
    box(2.232,.582,0,.037,.155,.96,dark);
    box(2.25,.59,0,.019,.119,.47,0xd6d6cc);
    if(van){
      box(-.78,1.49,0,2.85,1.23,1.77,colour);
      box(1.25,1.398,0,1.17,.97,1.69,glass);
      box(1.08,1.94,0,1.66,.14,1.75,colour);
      box(-2.22,1.42,0,.035,1.3,.035,silver);
    }else{
      // Sloping, slightly tapered rear and windscreen, seen from the path.
      for(let k=0;k<6;k++){
        box(-.21-k*.004,1.002+.073*k,0,3.09-.168*k,.079,1.655-.021*k,glass);
      }

      box(-.22,1.45,0,2.15,.132,1.59,colour);
    }
    for(const dir of [-1,1]){
      box(dir*2.17,.47,0,.12,.12,1.77,iron);
      box(dir*2.218,.613,0,.038,.145,.48,0xe3e2da);
      box(dir*2.218,.753,.64,.053,.129,.39,dir===1?0xe0e2d9:0xc24035);
      box(dir*2.218,.753,-.64,.053,.129,.39,dir===1?0xe0e2d9:0xc24035);
      box(van?1.04:-.28,van?1.434:1.18,dir*.819,.094,van?.91:.503,.103,colour);
      box(.087,.676,.906*dir,3.86,.032,.015,silver);
      for(const x of [-.98,.04])box(x,.819,.911*dir,.173,.034,.022,iron);
      if(!van){
        rod(p(1.298,.81*dir),.935,p(.81,.776*dir),1.425,.042,colour);
        rod(p(-1.74,.81*dir),.935,p(-1.27,.776*dir),1.425,.068,colour);
      }
      box(van?1.65:1.07,1.061,.979*dir,.212,.138,.26,colour);
      for(const axle of [-1.33,1.36]){
        rod(p(axle,.72*dir),.401,p(axle,.94*dir),.401,.325,dark);
        rod(p(axle,.94*dir),.401,p(axle,.956*dir),.401,.21,silver);
        rod(p(axle,.956*dir),.401,p(axle,.968*dir),.401,.089,iron);
      }
    }
  }
  const edge=(a,b,c)=>{const at=frame(a,b);for(let j=0;j<span(a,b)-2;j+=5.7)paint(at(j),at(j+2),.126,c)};
  // Both banks have a car lane, an inset verge, then a separate promenade.
  const roads=streets.roads.filter(([type])=>type==='road').map(row=>row.at(-1));
  const south=roads.find(r=>r[0][0]===202.7&&r[0][1]===-4345);
  const north=roads.find(r=>r[0][0]===-184.9&&r[0][1]===-4527.8);
  function kerb(line,start,end,side,bays){
    if(!line)return;
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i];
      if(a[0]<start||a[0]>end)continue;
      const d=span(a,b),at=frame(a,b);
      if(d>8)edge(at(.1,-.62),at(d,-.62),white);

      // Do not project an invariant width onto the walking strip at the
      // tight bend. Draw the line along the actual kerb, not through bays.
      if(line===south&&a[0]<115&&a[0]>-55)continue;
      if(!bays.has(a[0]))paint(at(0,side*3.59),at(d,side*3.59),.11,0xb84939,.066);
      if(!bays.has(a[0]))continue;
      const [offset,n,cars]=bays.get(a[0]);
      // Curbside paint stops before each corner.
      for(let j=0;j<n&&offset+6*(j+1)<d;j++){
        const s=offset+j*6;
        paint(at(s,1.63*side),at(s+5.93,1.63*side),.075);
        paint(at(s,1.63*side),at(s,3.81*side),.075);
        paint(at(s+5.93,1.63*side),at(s+5.93,3.81*side),.075);
        if(cars[j])parked(at,s+2.97,2.747*side,...cars[j]);
      }
    }
  }
  kerb(south,-155,162,1,new Map([
    [161.2,[7,6,{0:[0x36454b],2:[0xb7bab5],4:[0xd9d8d0,true]}]],
    [-58.8,[3,5,{1:[0x475665],4:[0xb6bdc2]}]],
    [-101,[3,2,{0:[0xe8e8dd,true]}]],
    [-154.9,[9,2,{1:[0xd7d6d1]}]]
  ]));
  kerb(north,-185,-20,1,new Map([[-184.9,[29,15,{0:[white],1:[0x38445b],3:[0xa1abad],7:[0xe7e6dc,true],12:[0x413939]}]]]));

  function stand(x,z,s){
    const pivot=[x+.38*s,z-.17*s];
    rod([x,z],0,pivot,2.68*s,.216*s,0x594b40);
    for(const [dx,dz] of [[1.7,-.78],[-1.3,-.82],[-.16,1.54]]){
      const top=[x+dx*s,z+dz*s];
      rod(pivot,2.67*s,top,4.32*s,.099*s,0x665848);
      tree(...top,1.05*s,1.39,3.22*s,.5,true);
    }
  }
  // Layers behind the bank instead of a wall across views of the river.
  for(const [x,z,s] of [
    [-235,-4513,1.43],[-249,-4512,1.1],[-260,-4507,1.26],[-230,-4538,1.21],
    [-178,-4535,1.05],[-162,-4534,.99],[-146,-4533,1.21],[-136,-4532,1.22],
    [-186,-4403,1.15],[-178,-4402,.97],[-159,-4401,1.14],[-141,-4398,1.12],
    [-126,-4395,1.12],[-112,-4391,1.25],[-74,-4383,1.2],[-58,-4377,1.3],
    [-20,-4366,1.13],[19,-4354,1.18],[53,-4344,1.2],[106,-4326,1.22],
    [-236,-4433,1.25],[-249,-4430,1.28],[-175,-4443,.87],[-164,-4440,1.09],
    [-94,-4427,.9],[-61,-4417,1.02],[121,-4369,1.03]
  ])stand(x,z,s);

  // June 2026 southbound and east-facing views of Zhiping Bridge.
  // Join the heads of the three dividers behind the curb ramp. None of
  // the islands or furniture occupy the two parallel crossing bands.
  for(const x of [182.68,197.94,212.83]){
    const at=frame([x,-4361.4],[x+2,-4406]);
    const q=at(1.03);
    pole(q,.15,.47,.42,0x999a93);
    pole(q,.42,1.02,.048,silver);
    rod(at(.97),1.38,at(1.16),1.38,.386,0x2772a1);
    rod([q[0]-.164,q[1]+.08],1.59,[q[0]+.157,q[1]+.08],1.16,.046,white);
    rod([q[0]+.157,q[1]+.08],1.16,[q[0]-.076,q[1]+.08],1.198,.04,white);
    for(let i=0;i<6;i++){
      const a=at(1.34+i*.41),b=at(1.75+i*.41);
      panel(a,b,.32,.29,.872,i%2?0x393b3d:0xe5ab39);
    }
    if(x===197.94){
      const foot=at(8.1);
      pole(foot,.24,8.9,.136,silver);
      for(const s of [-1,1]){
        const elbow=at(8.1,2.86*s),head=at(8.1,4.61*s);
        rod(foot,7.24,elbow,8.69,.091,silver);
        rod(elbow,8.69,head,8.8,.074,silver);
        panel(head,at(8.1,5.54*s),8.74,.18,.47,iron);
      }
    }
  }
  const crossing=frame([172.8,-4356.7],[226.2,-4356.6]);
  for(const i of [3,16,29,42]){
    paint(crossing(i,-2.74),crossing(i+9,-2.74),.26);
    paint(crossing(i,6.47),crossing(i+9,6.47),.2);
  }
  for(const x of [178,190.2,203.1,216.7]){
    const p=[x,-4372.1];
    paint([p[0],p[1]-1.6],[p[0],p[1]+1.4],.215,white,.136);
    for(const s of [-1,1])paint([x,-4370.45],[x+s*.625,-4371.75],.225,white,.136);
  }
  for(const [x,z,dir] of [[171.4,-4325.19,1],[222.1,-4321.8,-1]]){
    mast(x,z+1,dir*6,0);
    const point=[x+dir*5,z+1];
    panel([point[0]-.743,point[1]],[point[0]+.743,point[1]],5.75,.49,.26,0x293439);
    for(let i=-1;i<=1;i++){
      rod([point[0]+i*.466,z+.85],5.75,[point[0]+i*.466,z+.67],5.75,.157,0x171e23);
    }
  }
  sign(175.9,-4324.46,6.65,Math.PI,3.8,'中華一路','Zhonghua 1st Rd.');
  for(const [x,z] of [[164,-4323],[155,-4326],[232,-4324],[242,-4325],[261,-4321],[272,-4320],[184,-4305],[208,-4304]])stand(x,z,1.11);
  // At the north shore, flowering islands break up the pavement. Keep
  // sight lines open at the viewing bay opposite Meishu East 4th Road.
  const bank=[[-151,-4509],[-89,-4490],[-34,-4473],[-18,-4468],[61,-4442],[152,-4414]];
  for(let i=1;i<bank.length;i++){
    const a=bank[i-1],b=bank[i],d=span(a,b),at=frame(a,b);
    panel(a,b,.045,.044,2.72,0xb4aa9b);
    for(let j=0;j<d-4;j+=4){
      const p=at(j,1.55),q=at(j+4,1.55);
      pole(p,0,.94,.057,iron);
      for(const h of [.43,.87])rod(p,h,q,h,.036,0xb6beb9);
    }
    if(i===3)continue;
    for(let j=3.4;j<d-4;j+=12.4){
      stand(...at(j,3.04),1.04+.14*Math.sin(j));
      panel(at(j-2,-1.9),at(j+3.5,-1.9),.21,.38,1.05,0x4b6334);
      for(let k=0;k<10;k++){
        const p=at(j-1.8+k*.519,-1.9+.16*Math.sin(k));
        const h=.66+.115*Math.sin(k*9+i+j);
        pole(p,.32,h,.377,k%2?0x607d38:0x567439);
        if(k%3!==0)pole(p,h-.037,h+.081,.181,k%2?0xc37282:0xb35b6b);
      }
    }
  }
  const terrace=frame([-34,-4473],[-18,-4468]);
  const corners=[terrace(0,-1.2),terrace(16,-1.2),terrace(16,5.55),terrace(0,5.55)];
  slab([...corners,corners[0]],.088,0xb8aca0);
  for(let i=0;i<16;i++)paint(terrace(i,0),terrace(i,5.55),.043,0x817f77,.096);
  for(const start of [2,10]){
    for(const i of [.2,2.1])panel(terrace(start+i,3),terrace(start+i,3.65),.27,.41,.23,0x857b6f);
    panel(terrace(start,3.33),terrace(start+2.4,3.33),.51,.112,.75,0xd1c9b8);
  }

  // street-ground owns both zebras. The short posts stop inside the
  // apron with an opening where the two kerb ramps meet the jogging path.
  for(const pt of [[-182.1,-4427.35],[-179.64,-4427.12]]){
    pole(pt,.028,.65,.138,0x656568);
    for(const y of [.44,.535])pole(pt,y,y+.045,.144,0xe7c572);
  }
  // Corner radius and red kerb leave clear gaps at both crossings.
  const lip=[[-182.64,-4426.68],[-177.2,-4426.36],[-173.02,-4426.04]];
  for(let j=1;j<lip.length;j++)paint(lip[j-1],lip[j],.13,0xae392d);
  for(const at of [
    frame([-188.14,-4422.7],[-210.7,-4422.9]),
    frame([-210.7,-4412.37],[-188.14,-4412.4])
  ]){
    for(let j=1;j<22;j+=6)paint(at(j),at(j+2.78),.131);
  }
  for(const [x,z,d] of [[-217.7,-4401,1],[-219.92,-4539,1]]){
    mast(x,z,d*7.43,0);
    const tip=x+d*6.48;
    panel([tip-.71,z],[tip+.71,z],5.75,.47,.28,0x293439);
    for(let i=-1;i<=1;i++)for(const facing of [-1,1]){
      const u=tip+.434*i;
      rod([u,z+.13*facing],5.75,[u,z+.31*facing],5.75,.155,0x171d20);
    }
  }
  const step=frame([-180.1,-4436.4],[-169.4,-4434.9]);
  for(let i=0;i<3;i++){
    const p=step(.1,-i*.56),q=step(10.8,-i*.56);
    panel(p,q,.116+i*.125,.141+i*.25,.555,0xa6a296);
    paint(p,q,.081,0xdad9cf,.194+i*.25);
  }
  for(const end of [.32,10.4]){
    for(const [k,h] of [[.22,.98],[-1.18,1.63]])pole(step(end,k),0,h,.056,silver);
    rod(step(end,.22),.98,step(end,-1.18),1.63,.046,white);
  }
  // Signs are readable from the approaching pavement. Keep opposite
  // faces solid instead of projecting reversed lettering through panels.
  function sign(x,z,h,angle,w,words,sub,brown=false){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=204;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=brown?'#80543a':'#07654b';ctx.fillRect(0,0,768,204);
    ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.strokeRect(8,8,752,188);
    ctx.fillStyle='#fff';ctx.textAlign='center';
    ctx.font='bold 102px sans-serif';ctx.fillText(words,384,116,719);
    ctx.font='bold 45px sans-serif';ctx.fillText(sub,384,174,715);
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const mat=new THREE.MeshBasicMaterial({map});
    mat.addEventListener('dispose',()=>map.dispose());
    const obj=new THREE.Mesh(new THREE.PlaneGeometry(w,w*204/768),mat);
    obj.rotation.y=angle;obj.position.set(x,h,z);group(x,z).add(obj);
    const back=q=>[x+q*Math.cos(angle)-.064*Math.sin(angle),z-q*Math.sin(angle)-.064*Math.cos(angle)];
    panel(back(-w/2),back(w/2),h,w*204/768,.085,iron);
  }
  function mast(x,z,dx,dz){
    const p=[x,z],q=[x+dx,z+dz];
    pole(p,0,6.32,.139,0xe6e7df);
    pole(p,.05,.29,.219,0x727573);
    for(let j=0;j<8;j++)pole(p,.33+j*.16,.49+j*.16,.148,j%2?0xe3ab39:0x37393c);
    rod(p,6.12,q,6.12,.084,white);
    rod(p,5.06,blend(p,q,.48),6.12,.053,silver);
  }
  mast(-176.05,-4425.7,0,7.6);
  sign(-176.13,-4420.8,5.54,-Math.PI/2,3.94,'同盟三路','Tongmeng 3rd Rd.');
  sign(-176.13,-4420.8,6.66,-Math.PI/2,3.94,'客家文物館','Hakka Cultural Museum',true);
  mast(-196.74,-4535.67,-8.4,0);
  sign(-202.45,-4535.58,5.59,0,3.75,'美術東二路','Meishu E. 2nd Rd.');
  sign(-198.72,-4535.58,5.59,0,3.51,'河西一路','Hexi 1st Rd.');
}
