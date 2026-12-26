import streets from '../data/route-streets.js';

// East/south metres in the park, not course controls. The park authority's
// north-up plan (chakcg.kcg.gov.tw/cp.aspx?n=28CBBDF11FB6282C, 04, 07–13)
// is tied to the Tower of Light, bridge stairs and showcase. The park paths,
// furniture and heights are visual estimates, separate from pedestrian data.
// The woven passage, pale stones and lights follow the street-level views in
// 高雄畫刊, April 2026 (smiletaiwan.cw.com.tw/article/9054).
const frame=([x,z],angle=0)=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  return (u,v)=>[x+u*c-v*s,z+u*s+v*c];
};

// A porous shell rather than an opaque tube. Strands laid in opposite
// directions follow the same bulging profile as the dark metal ribs.
// Batch all strips into one local mesh, leaving the ends and floor open.
function cocoon({P,beam,group,panel}){
  const center=[717,-4636.5],at=frame(center,.39);
  const surface=(u,t,depth=0)=>{
    const a=(t-.5)*3.84;
    const rise=Math.sin(Math.PI*u);
    const radius=2.18+.47*rise+depth;
    const p=at(10*u-5,radius*Math.sin(a)-.34*rise);
    return P(p,.075+(Math.cos(a)-Math.cos(1.92))*(radius+.55));
  };
  const dark=0x433d35;
  for(let i=0;i<=9;i++)for(let j=0;j<16;j++)
    beam(surface(i/9,j/16),surface(i/9,(j+1)/16),i%9?.039:.061,dark);
  for(const side of [-1,1]){
    const t=side===1?1:0;
    for(let i=0;i<9;i++){
      const a=surface(i/9,t),b=surface((i+1)/9,t);
      panel([a.x,a.z],[b.x,b.z],.14,.18,.19,0x756553);
    }
  }
  const positions=[],colors=[],c=new THREE.Color();
  const reed=[0x936d4c,0x998369,0x77604d,0xb1a187,0xa48966];
  for(const sense of [-1,1]){
    for(let i=-31;i<80;i++){
      const offset=i/52,tilt=sense*.54;
      const enter=Math.max(0,Math.min(-offset/tilt,(1-offset)/tilt));
      const exit=Math.min(1,Math.max(-offset/tilt,(1-offset)/tilt));
      if(exit<=enter)continue;
      c.setHex(reed[(i+32)%reed.length]).convertSRGBToLinear();
      const strip=(t,delta)=>surface(Math.max(0,Math.min(1,offset+t*tilt+delta)),t,.055+sense*.014);
      const count=Math.ceil((exit-enter)*24);
      for(let j=0;j<count;j++){
        const a=enter+(exit-enter)*j/count,b=enter+(exit-enter)*(j+1)/count;
        const p=strip(a,-.0047),q=strip(a,.0047),r=strip(b,-.0047),s=strip(b,.0047);
        for(const v of [p,q,r,q,s,r]){positions.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);}
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}));
  mesh.name='盤花公園・竹編蛹道';
  group(...center).add(mesh);
}

// Bevel pavement bends with a single continuous outline. The two branches
// run inside the park, behind the towpath and the trees at its drain.
function gardenWalk({slab,panel},points,width){
  const sides=[[],[]];
  for(let i=0;i<points.length;i++){
    const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
    const p=frame(points[i],Math.atan2(b[1]-a[1],b[0]-a[0]));
    for(let j=0;j<2;j++){
      const q=p(0,(j-.5)*width);
      if(i)panel(sides[j][i-1],q,.052,.029,.145,0xa49b8a);
      sides[j].push(q);
    }
    if(i&&i<points.length-1)panel(p(0,-width*.49),p(0,width*.49),.061,.004,.031,0xa79d90);
  }
  slab([...sides[0],...sides[1].reverse(),sides[0][0]],.060,0xcac5b7);
}

function park({panel,beam,P,tree,...rest}){
  const kit={panel,beam,P,...rest};
  gardenWalk(kit,[[664.8,-4629.5],[679,-4630],[687,-4634],[704,-4638.7],[710,-4639.4],
    [724,-4633.6],[731,-4626],[744,-4621],[760,-4616],[774,-4611],[786,-4610],[796,-4611],
    [812,-4607],[832,-4608],[840,-4603]],3.5);
  gardenWalk(kit,[[661.5,-4596],[674,-4600],[688,-4605],[706,-4607],[719,-4606],
    [734,-4600],[744,-4597],[760,-4596],[776,-4589],[793,-4584],[812,-4583],
    [823,-4586],[838,-4598],[840,-4603]],2.9);
  gardenWalk(kit,[[710,-4639.4],[704,-4647],[704,-4650],[712,-4658],[719,-4666.8]],2);
  gardenWalk(kit,[[664.8,-4629.5],[662.2,-4617],[660,-4605],[660.4,-4596.4]],4.3);
  gardenWalk(kit,[[649.2,-4607.6],[647,-4615],[640,-4620],[623,-4622],[610,-4619],
    [593,-4613],[587,-4609],[580,-4600],[576,-4584],[574,-4566],[571.6,-4546.9]],2.35);
  cocoon(kit);
  // Low white stones around the arch opening and recessed base of each
  // contemporary lamp. The existing fixtures on the quay remain independent.
  for(const [x,z] of [[706,-4642],[725,-4636],[726,-4636.5],[727,-4636.3],[722,-4630],[721,-4630.2]]){
    for(let i=0;i<5;i++)beam(P([x,z],.05+.091*i),P([x,z],.145+.091*i),.44-.012*i*i,0xe1dfd4,.31-.009*i*i);
  }
  for(const [x,z] of [[684,-4629.3],[707,-4636.2],[727,-4633.8],[746,-4623.4],[770,-4610],
    [816,-4605],[759,-4593.5],[694,-4608.5],[658,-4620],[575,-4593],[539,-4588],[480,-4537],
    [810,-4562.1],[867,-4585],[963,-4565],[986,-4572.8]]){
    const p=[x,z];
    beam(P(p,.02),P(p,.81),.16,0x8e745c);
    beam(P(p,.79),P(p,4.2),.054,0xe7eadf);
    for(const [h,w] of [[3.6,.51],[4.05,.34]]){
      beam(P(p,h),P(p,h+.09),w,0xe6e4d8);beam(P(p,h-.09),P(p,h),w*.52,0xb6bdba);
    }
  }
  // Pole, paired shoulder wheels and low training bars in the narrow strip
  // between the upper walk and the curved inner fitness trail.
  for(const [x,z,angle] of [[564,-4624,-.88],[578.3,-4635.4,-.61],[590,-4642,-.49]]){
    const at=frame([x,z],angle);
    panel(at(-2.28,0),at(2.28,0),.041,.041,3.2,0xbcb4a7);
    const post=(u,v,h)=>beam(P(at(u,v),.06),P(at(u,v),h),.057,0x828585);
    if(x!==578.3){
      for(const s of [-1,1]){
        for(const u of [-1.32,1.32])post(u,s*.37,1.08);
        beam(P(at(-1.38,s*.37),1.08),P(at(1.38,s*.37),1.08),.042,0x637fa3);
      }
      continue;
    }
    post(0,0,1.54);
    beam(P(at(-.51,0),1.35),P(at(.51,0),1.35),.054,0x93958f);
    for(const u of [-.51,.51]){
      const rim=i=>P(at(u+.42*Math.cos(i*Math.PI/8),-.21),1.35+.42*Math.sin(i*Math.PI/8));
      beam(P(at(u,0),1.35),P(at(u,-.23),1.35),.05,0x888e90);
      for(let i=0;i<16;i++){
        beam(rim(i),rim(i+1),.034,0x426ba0);
        if(i%2===0)beam(P(at(u,-.21),1.35),rim(i),.019,0x587eae);
      }
    }
  }
  // The low round stage faces the southern approach to the tower.
  const stage=[621,-4573];
  for(const [base,top,r,col] of [[.04,.17,11.2,0xab907a],[.17,.31,10.4,0xb69476],[.31,.47,9.6,0xc39d7e]])
    beam(P(stage,base),P(stage,top),r,col);
  for(const [x,z] of [[608,-4578],[607,-4561],[631,-4562],[601,-4590],[679,-4609],[793,-4592],[795,-4606],
    [716,-4649],[731,-4621],[765,-4619],[815,-4574],[822,-4599],[861,-4570],[980,-4560]])tree(x,z,1.06,1.19);
}

// The photographed open, pink double flower is centred in a round,
// brick-edged planter. Keep the walkway and museum access outside its rim.
// https://udn.com/news/story/6966/9433360
function flowerBed({P,beam,panel}){
  const center=[571.9,-4537.9],at=frame(center,-.32);
  const rim=i=>at(5.9*Math.cos(i*Math.PI/16),5.9*Math.sin(i*Math.PI/16));
  beam(P(center,0),P(center,.22),5.8,0x737940);
  for(let i=0;i<32;i++){
    panel(rim(i),rim(i+1),.15,.20,.25,0x9d6255);
    panel(rim(i),rim(i+1),.26,.052,.27,0xcb8d70);
    const a=i*Math.PI/16,plant=at(4.52*Math.cos(a),4.52*Math.sin(a));
    beam(P(plant,.15),P(plant,.54+.16*Math.cos(i*5)),.51,i%3?0x607439:0x829452);
    if(i%3===1)beam(P(plant,.48),P(plant,.69),.14,0xdd8c86);
  }
  const spiral=t=>{
    const angle=-.04+t*3.92*Math.PI,petal=1+.074*Math.sin(angle*5);
    const radius=(2.34-1.5*t)*petal;
    return P(at(radius*Math.cos(angle),0),2.36+radius*Math.sin(angle));
  };
  for(let j=0;j<92;j++)beam(spiral(j/92),spiral((j+1)/92),.204-.08*j/92,0xf1948b,.11);
  for(const u of [-.59,.59])beam(P(at(u,0),.12),P(at(u,0),.63),.078,0x654440);
}

function frontage({P,beam,panel,tree}){
  // Tongmeng park entrance and cycle docks. No timetables, vehicle
  // availability or stop IDs are inferred from the plan.
  const pole=[601,-4533.1],p=frame(pole,-.25);
  beam(P(pole,.04),P(pole,3.08),.055,0x626660);
  panel(p(-.32,0),p(.32,0),2.87,.57,.096,0x316893);
  panel(p(-.26,.05),p(.26,.05),2.86,.34,.03,0xedeee4);
  panel(p(-.22,0),p(.22,0),1.92,.92,.11,0xe8e6d8);
  for(let j=0;j<5;j++)panel(p(-.21,.06),p(.21,.06),2.22-j*.13,.054,.02,0x627e8c);
  const dock=frame([925,-4550.5],-.013);
  for(let i=-7;i<=7;i++){
    const a=dock(i*.74,0);
    beam(P(a,.04),P(a,.71),.089,0xced0c6);
    beam(P(a,.61),P(dock(i*.74,-.17),.84),.119,i%2?0xe3ad40:0xe08a3e);
    panel(dock(i*.74-.06,-.177),dock(i*.74+.06,-.177),.872,.032,.10,0x52595a);
  }
  // A low, open-sided tree shelter and blue play towers in the grass
  // behind the existing riverside grove (park plan, eastern section).
  const shelter=frame([748,-4571],.12);
  for(const v of [-1.88,1.88]){
    for(const u of [-2.65,0,2.65])beam(P(shelter(u,v),.03),P(shelter(u,v),2.77),.126,0x806149);
    panel(shelter(-3.15,v),shelter(3.15,v),2.79,.28,.17,0x6d5642);
    panel(shelter(-2.6,v*.88),shelter(2.6,v*.88),.48,.14,.55,0xa47b58);
    for(const u of [-1.98,1.98])panel(shelter(u-.1,v*.88),shelter(u+.1,v*.88),.23,.45,.48,0x826858);
  }
  for(let i=-9;i<=9;i++)panel(shelter(i*.36,-2.5),shelter(i*.36,2.5),3,.21,.17,0xb49069);
  const play=frame([807,-4566],-.17);
  panel(play(-6.6,0),play(6.6,0),.033,.048,8.8,0xbb9571);
  for(const u of [-1.58,1.58]){
    const post=play(u,0);
    for(const a of [-.78,.78])for(const b of [-.78,.78])
      beam(P(play(u+a,b),.05),P(play(u+a,b),2.97),.071,0xe1b443);
    panel(play(u-.85,0),play(u+.85,0),1.4,.16,1.74,0x56718b);
    for(let i=0;i<8;i++){
      beam(P(post,2.9+i*.155),P(post,3.055+i*.155),1.42-.17*i,0x4f88aa);
    }
    const d=Math.sign(u);
    for(const s of [-.38,0,.38])
      beam(P(play(u+.76*d,s),1.49),P(play(u+4.25*d,s),.31),s===0?.32:.095,0xe7b64e,s===0?.12:.095);
  }
  panel(play(-.9,0),play(.9,0),1.4,.14,1.16,0x53798b);
  for(const s of [-.58,.58])panel(play(-.9,s),play(.9,s),1.84,.9,.08,0xe6b966);
  for(const [x,z] of [[248,-4356],[263,-4358.5],[281,-4364],[307,-4374],[327,-4383],[352,-4395],
    [412,-4433],[450,-4459],[492,-4486],[610,-4535],[627,-4540],[667,-4547],[713,-4549],
    [765,-4551],[790,-4553],[831,-4550],[876,-4551],[949,-4554],[996,-4557],
    [1060,-4568],[1098,-4579],[1116,-4585],[1139,-4591]])tree(x,z,.98+.15*Math.cos(z),1.09);
}

// Retain the existing chains, palms, bridge piers, kinked river edge and
// camera-side walls. These low curbs are on the *inland* verge of Lane
// 433, following the mapped ditch bends. Leave the spur mouths open.
function oppositeBank({panel,P,beam,tree}){
  const edges=[
    [[246,-4415.8],[259,-4419.3],[279,-4425.9],[291,-4430],[318,-4447.1],[348,-4471.9],[400,-4526.9],[451,-4581.4],[518,-4657.3]],
    [[543,-4676.4],[570,-4692.1],[610,-4708.7],[644,-4714.9]],
    [[697,-4717.3],[749,-4708.5],[774,-4698.2]],
    [[882,-4639.95],[891,-4636.1],[914,-4628.3]],
    [[979,-4623.7],[997.8,-4628.1],[1027,-4640.2],[1084,-4680.9],[1139,-4718.8]],
  ];
  for(const edge of edges)for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/10);
    const at=frame(a,Math.atan2(b[1]-a[1],b[0]-a[0]));
    panel(a,b,.113,.215,.32,0xa6a69a);
    panel(a,b,.218,.048,.35,0xcac5b7);
    for(let j=0;j<n;j++){
      const d=(j+.52)*Math.hypot(b[0]-a[0],b[1]-a[1])/n;
      const anchor=at(d,-4.9-Math.sin(a[0]+j)*1.22);
      if(anchor[0]<543||anchor[0]>547)tree(...anchor,.94+.25*Math.sin(d*2),1.12);
      if(j%3!==1)continue;
      const foot=at(d,-.59);
      beam(P(foot,.03),P(foot,5.64),.087,0x828477);
      beam(P(foot,5.41),P(at(d,.77),5.82),.058,0xa9aaa2);
      beam(P(at(d,.55),5.81),P(at(d,1.26),5.81),.11,0xc7c6ba,.18);
    }
  }
}

// January 2026 street views from both ends of Lane 433. Paint follows
// the road edge on the water side, not the chain or the waterline. At the
// Longgu landing the north stairs occupy the verge, so stop on either side.
function laneDetails({panel,beam,P}){
  for(const [kind,width,,,line] of streets.roads){
    if(kind!=='road'||!['1159.5,-4728.8','524,-4657.9'].includes(line[0].join()))continue;
    if(line[1][0]!==1086&&line[1][0]!==454)continue;
    for(let i=1;i<line.length;i++){
      const a=line[i],b=line[i-1],dx=b[0]-a[0],dz=b[1]-a[1];
      if(a[0]<235||b[0]>1150||(a[0]<687&&b[0]>655))continue;
      const edge=frame(a,Math.atan2(dz,dx));
      panel(edge(0,width/2-.17),edge(Math.hypot(dx,dz),width/2-.17),.053,.005,.14,0xb24f42);
    }
  }
  // Opaque convex glass, with a metal back, warm rim and a glint.
  for(const [x,z,yaw] of [[450,-4579,-.7],[780,-4696,.56],[880,-4643,.89]]){
    const at=frame([x,z],yaw);
    beam(P(at(0,0),.03),P(at(0,0),2.82),.051,0xd4783e);
    beam(P(at(0,0),2.65),P(at(0,.2),2.72),.067,0x706761);
    beam(P(at(0,.13),2.72),P(at(0,.24),2.72),.46,0xdf752d);
    beam(P(at(0,.23),2.72),P(at(0,.29),2.72),.405,0x889c9f);
    beam(P(at(-.13,.30),2.87),P(at(.1,.30),2.96),.038,0xe1e8e5);
  }
  // Apply ribbing, eaves and shutters against existing footprints. Do not
  // replace the buildings, their foundations or their heights.
  for(const [h,ring] of streets.buildings){
    if(!['904.6,-4668.5','920.5,-4668.1','888.3,-4653.9'].includes(ring[0].join()))continue;
    const j=ring[0][0]===888.3?3:2,a=ring[j+1],b=ring[j];
    const span=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const at=frame(a,Math.atan2(b[1]-a[1],b[0]-a[0]));
    panel(at(-.24,.19),at(span+.24,.19),h-.31,.65,.73,0x838d89);
    panel(at(0,.12),at(span,.12),(h+3.3)/2,h-3.3,.32,0xa9a9a2);
    for(let t=.1;t<span;t+=.49)panel(at(t,.34),at(t+.067,.34),(h+3.3)/2,h-3.3,.15,0x8c9997);
    panel(at(.1,.5),at(span-.1,.5),3.45,.17,1.86,0x587573);
    panel(at(span*.15,.21),at(span*.85,.21),1.61,3.2,.42,0x757e7c);
    for(let i=1;i<=10;i++)panel(at(span*.15,.45),at(span*.85,.45),.3*i,.049,.05,0xa3aa9f);
  }
}

function timberSeats({panel,beam,P}){
  // Above the quay, facing the river. Both ends step away from the
  // drainage strip; the existing side stairs still reach the lower bench.
  const seats=frame([772,-4646.3],.31);
  for(let row=0;row<3;row++){
    const level=.32*row+.39;
    for(let j=0;j<5;j++){
      const v=row*.86+.165*j;
      panel(seats(-4.54,v),seats(4.54,v),level,.078,.155,j%2?0x997254:0x88634c);
    }
    for(let u=-4.36;u<=4.4;u+=1.45)
      panel(seats(u-.086,row*.86+.36),seats(u+.086,row*.86+.36),level*.5,level,.68,0x726961);
  }
  for(const [x,z,yaw] of [[439,-4481.8,-.823],[708,-4663.2,.19],[801,-4633.1,.57],[955,-4569.5,.063],[1029,-4585.7,-.4]]){
    const at=frame([x,z],yaw);
    for(const u of [-1.7,1.7])for(const v of [0,1.95])
      beam(P(at(u,v),.03),P(at(u,v),2.68),.109,0x654e3f);
    for(const v of [0,1.95])panel(at(-2.2,v),at(2.2,v),2.71,.26,.19,0x563f35);
    for(let i=0;i<15;i++)panel(at(-2.24,i*.19-.38),at(2.24,i*.19-.38),2.91,.17,.17,0x6c5341);
    for(let i=0;i<5;i++)panel(at(-1.65,1.29+.12*i),at(1.65,1.29+.12*i),.47,.082,.1,0x886246);
    for(const u of [-1.44,1.44])panel(at(u-.10,1.53),at(u+.10,1.53),.247,.44,.53,0x70645c);
  }
}

export function banksDetail(kit){
  const {nearby,key}=kit;
  if(nearby.has(key(717,-4636.5)))park(kit);
  if(nearby.has(key(571.9,-4537.9)))flowerBed(kit);
  if(nearby.has(key(925,-4550.5)))frontage(kit);
  if(nearby.has(key(627,-4703))){oppositeBank(kit);laneDetails(kit);}
  if(nearby.has(key(772,-4646.3)))timberSeats(kit);
}
