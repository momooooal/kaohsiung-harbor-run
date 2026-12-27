import {parkedVehicles} from './harbor-south-details.js?v=bay26';

// Separate street layer for the return through Zhongshan and Xinguang.
// +s follows the pavement, +q points to the right. Each block restarts at
// its own kerb. Street View June 2026 at the department store, April 2024
// at Xingzhong. Bay occupancy and dappled light are illustrative.
function axis([x,z],[a,b]){
  const length=Math.hypot(a-x,b-z),u=(a-x)/length,v=(b-z)/length;
  return (s,q)=>[x+s*u-q*v,z+s*v+q*u];
}
const wufu=axis([1110.89,-1439.46],[1169.47,-1286.75]);
const north=axis([1175.4,-1261.6],[1226.6,-1120.4]);
const siwei=axis([1362.3,-735.8],[1409.5,-612.1]);
const xing=axis([1419.2,-587.3],[1440.3,-526.1]);
const mall=axis([1495.7,-371.9],[1527,-276.4]);
const shops=axis([1528.4399,-195.4405],[1456.1368,-172.8807]);
const steel=0x96a2a2,ink=0x384446,white=0xe6e3d2;

export function centralShoppingStreet(kit){
  const {nearby,key,group,panel,beam,P,tree}=kit;
  const {car,scooter}=parkedVehicles(kit);
  const visible=p=>nearby.has(key(...p));
  const rod=(a,y,b,h,r,c)=>beam(P(a,y),P(b,h),r,c);
  const pole=(a,y,h,r,c)=>rod(a,y,a,h,r,c);
  const strip=(at,a,b,q,c=white,w=.12)=>panel(at(a,q),at(b,q),.078,.009,w,c);
  const shadowGroups=new Map();
  function shade(at,s,q,x,z,alpha){
    const center=at(s,q);
    if(!visible(center))return;
    const g=group(...center);
    if(!shadowGroups.has(g))shadowGroups.set(g,{vertices:[],uv:[],shade:[]});
    const batch=shadowGroups.get(g);
    for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,1],[1,-1],[-1,-1]]){
      const [e,n]=at(s+x*a,q+z*b);
      batch.vertices.push(e,.095,n);batch.uv.push(a,b);batch.shade.push(alpha);
    }
  }
  const parked=(at,s,q,across,index,base=.062)=>{
    car((a,b)=>across?at(s-b,q+a):at(s+a,q+b),index,base);
    shade(at,s,q,across?1.52:3.48,across?3.48:1.52,.41);
  };
  function bikes(at,first,q,indices,step=1.07){
    for(const i of indices){
      const s=first+i*step;
      scooter((a,b)=>at(s-b,q+a),.073,Math.abs(Math.round(first))+i);
      shade(at,s,q,.7,1.34,.31);
    }
  }
  function pit(at,s,q,scale=1){
    if(!visible(at(s,q)))return;
    const p=at(s,q);
    tree(...p,scale,.92);
    panel(at(s-.81,q),at(s+.81,q),.119,.081,1.23,0x707640);
    for(const d of [-.61,.61])
      panel(at(s-.86,q+d),at(s+.86,q+d),.126,.094,.098,0x98988b);
    shade(at,s+.67,q-.52,3.33*scale,2.69*scale,.18);
    shade(at,s-.91,q+.24,1.76*scale,1.69*scale,.13);
  }
  function lane(at,a,b,q,dir){
    for(let s=a;s<b-3.28;s+=10.3)strip(at,s,s+3.28,q);
    const tip=dir===1?b-7.2:a+7.2;
    strip(at,tip-3.6*dir,tip,q+1.65,white,.226);
    for(const side of [-1,1])panel(at(tip-1.28*dir,q+1.65+.53*side),at(tip,q+1.65),.078,.009,.215,white);
  }
  // Projected signal arms with back plates, visors and road-facing lenses.
  // No illuminated signal phase or invented crossing right-of-way.
  function arm(at,s,q,dir){
    const p=at(s,q),tip=at(s,q+dir*5.7);
    pole(p,.08,6.93,.123,steel);
    pole(p,.077,.57,.185,0x606968);
    rod(p,5.76,tip,5.76,.086,steel);
    rod(p,6.76,at(s,q+dir*4.5),5.8,.034,steel);
    for(const r of [3.83,5.52])pole(at(s,q+dir*r),5.47,5.77,.044,ink);
    panel(at(s,q+3.76*dir),at(s,q+5.61*dir),5.21,.66,.304,0x303f41);
    for(const t of [4.09,4.69,5.29]){
      const r=q+dir*t;
      rod(at(s-.2,r),5.22,at(s+.2,r),5.22,.184,0x182123);
      panel(at(s-.31,r),at(s+.31,r),5.42,.049,.42,ink);
    }
    // Small striped sleeve ends above the pole base.
    for(let j=0;j<5;j++)pole(p,.575+j*.164,.733+j*.164,.133,j%2?ink:0xd9aa42);
  }

  if(visible(north(179,0))){
    // Occupy selected white boxes in the three separate open lots with gaps
    // at the driveways. Car axes match the painted transverse stall lines.
    for(const [a,indices] of [[26.3,[0,1,4,5]],[58.1,[0,1]]])
      for(const i of indices)parked(wufu,a+2.6*i,8.32,true,21+i,.055);
    for(const [a,indices] of [[-42.5,[0,1,4,6,7]],[302.3,[0,2,4,7,8,9,13]]])
      for(const i of indices)parked(north,a+2.6*i,11.62,true,2+i,.074);
    // Gaps left at the west bus shelter, fire cabinets and fuel forecourts.
    for(const [s,q,i] of [[22.5,-3.86,0],[49.5,-3.86,2],[94.5,-3.86,4],[121.5,-3.86,6],
      [221.5,-4.18,4],[273.5,-3.61,1],[325.5,-3.45,3],[394,-2,0],[430,-2.92,1],[468,-4.07,2]])
      parked(north,s,q,false,i);
    for(const [s,q] of [[28.29,-3.84],[73.4,-3.84],[109.4,-3.84],[230,-4.16],[265,-3.59],
      [332,-3.45],[379,-2.02],[415,-2.91],[461,-4.03]])
      bikes(north,s,q,[0,1,3,4]);
    for(const [a,b] of [[7,147],[194,242],[255,286],[300,338],[376,481]]){
      lane(north,a,b,-9.84,1);lane(north,a,b,-27.4,-1);
      strip(north,a,b,-33.59,0xb74d41,.155);
      for(let s=a+5;s<b-4;s+=17.3)shade(north,s,-35.22,3.1,2.81,.22);
    }
    for(const s of [-92,-82,-43,10,30,50,70,89,109,129,202,224,261,283,303,323,377,391,416,432,468])
      shade(north,s,s<0?-4.01:-1.56,3.64,2.7,.22);
    arm(north,146,-2.43,-1);arm(north,201,-34.96,1);
    arm(north,339,-2.01,-1);arm(north,373,-34.82,1);
    // Opposite curb, looking out of the shop arcades and into side streets.
    for(const s of [-98,-73,-33,24,66,86,117,210,236,280,316,379,437,477])
      parked(north,s,-32.49,false,Math.abs(s));
  }

  if(visible(siwei(66,0))){
    lane(siwei,3,129,-9.56,1);lane(siwei,3,129,-24.39,-1);
    for(const s of [8,24.8,42.6,60.4,78,87,106.5,119,129])
      shade(siwei,s,-2.2,3.9,3.05,.235);
    for(const s of [11,34,80,93,112])parked(siwei,s,-29.63,false,s);
    bikes(siwei,25,-5.01,[0,1,2,4,6]);bikes(siwei,62,-5.44,[0,1,3,4]);
    // Extend the view down Siwei and Xingzhong, keeping the four pedestrian
    // approaches clear. Red curb ends and short outer lane dividers.
    const cross=axis([1420.7,-604.3],[1441.4,-611.8]);
    strip(cross,41,92,3.21,0xb95242,.16);
    for(const s of [45,57,68,83])pit(cross,s,5.73,.83);
    for(const s of [-68,-51,-33])pit(cross,s,-5.74,.9);
    arm(siwei,1,-2.49,-1);arm(siwei,127,-29.66,1);
    lane(xing,4,61,-10.8,1);lane(xing,4,61,-24.18,-1);
    for(const s of [10,22,42,51.7])shade(xing,s,-3.1,3.51,2.69,.22);
    bikes(xing,13,-5.53,[0,1,3,4]);bikes(xing,44,-5.6,[0,1,3]);
    for(const s of [13,37,54])parked(xing,s,-30,false,s);
    for(const s of [6,18,32,45,56])pit(xing,s,-31.9,.83);
  }

  if(visible(mall(52,0))){
    // Far Eastern: wide forecourt paving, two separate waiting shelters,
    // road-side slow lane, the opposite frontage and the Sanduo sightline.
    // Preserve the pedestrian approaches to the station and the open bus bay.
    for(const [a,b] of [[5,36],[57,94]]){
      strip(mall,a,b,-5.72,0xb44b3e,.14);
      panel(mall(a,-5.58),mall(b,-5.58),.099,.064,.18,0xb4b6ad);
      for(let s=a+1.8;s<b;s+=4.26)
        panel(mall(s,-5.45),mall(s,2.56),.079,.009,.065,0x9c978a);
    }
    for(const s of [11.2,21.8,32,63.4,75.6,87.8])pit(mall,s,-4.39,.93);
    for(const s of [4.8,17.1,28.4,36.8,62.9,79.7,91.3])pit(mall,s,-28.66,.93);
    for(const s of [12,32,56,71,84])parked(mall,s,-26.72,false,s);
    lane(mall,1,95,-10.84,1);lane(mall,1,95,-21.5,-1);
    // Shelter back trims and soft shade stop short of the actual walk.
    const bus=axis([1518.92,-322],[1519.257,-321.058]);
    for(const d of [-3.4,3.5]){
      shade(bus,d,1.22,3.12,1.63,.26);
      panel(bus(d-1.5,1.414),bus(d+1.5,1.414),1.59,.14,.025,0x3d7168);
      for(let j=0;j<4;j++)panel(bus(d-1.28,1.414),bus(d+.93,1.414),1.08+j*.094,.026,.028,0xb4beb7);
    }
    for(const d of [6.71,37.54,70.42,94.1]){
      const base=mall(d,-4.9);
      pole(base,.09,8.4,.089,steel);
      rod(base,8.35,mall(d,-6.2),9.82,.067,steel);
      rod(mall(d,-6.2),9.82,mall(d,-7.63),9.99,.051,steel);
      panel(mall(d,-7.61),mall(d,-8.46),9.94,.16,.34,ink);
    }
    const sanduo=axis([1478.6,-428.9],[1500.1,-436.5]);
    for(const s of [-38,-49,-60,-83,-94])pit(sanduo,s,9.06,.97);
    for(const s of [-37,-54,-73,-95])parked(sanduo,s,7.01,false,-s);
    lane(sanduo,-93,-29,2.6,1);
    arm(mall,1.2,-4.97,-1);arm(mall,96,-28.45,1);
  }

  if(visible(shops(35,0))){
    // Actual painted pockets between the three planted strips.
    bikes(shops,1.06,4.24,[0,2,3,4,6,7],1.05);
    bikes(shops,23.54,4.26,[0,2,5,6,8],1.05);
    bikes(shops,48.02,4.24,[1,2,4,7,8,10],1.05);
    for(const s of [12,19,35,44,66,72,94,111,125,143,167])
      shade(shops,s,2.64,3.45,2.69,.23);
    // The planted boulevard has a separate tree alignment from the pavement.
    const island=axis([1453.8,-179.8],[1539.7,-209.6]);
    for(const [a,b] of [[.35,23],[24.4,52],[53.7,76.1]]){
      panel(island(a,0),island(b,0),.155,.18,1.66,0x94968b);
      panel(island(a+.05,0),island(b-.05,0),.252,.076,1.47,0x768646);
    }
  }

  // One draw per occupied tile. Soft contact patches follow the ground
  // rather than rising with the camera like a camera-facing sprite.
  if(!shadowGroups.size)return;
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`attribute float shade;
      varying vec2 local; varying float intensity;
      void main(){local=uv;intensity=shade;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 local; varying float intensity;
      void main(){
        float alpha=intensity*(1.-smoothstep(.04,1.,dot(local,local)));
        gl_FragColor=vec4(.08,.11,.14,alpha);
      }`
  });
  for(const [g,{vertices,uv,shade:levels}] of shadowGroups){
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geom.setAttribute('shade',new THREE.Float32BufferAttribute(levels,1));
    const patch=new THREE.Mesh(geom,material);
    patch.name='中山二路與新光路・樹蔭及車底陰影';
    g.add(patch);
  }
}
