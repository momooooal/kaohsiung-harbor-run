// Scene metres east / south. Reuse the same points for the public paving,
// approach, and threshold. Neither of these walks is a segment of the GPX.
const hall=(s,d)=>[588+.94*s-.342*d,-4491-.342*s-.94*d];
const wc=(s,d)=>[1168.8-.44*s+.898*d,-4609.9-.898*s-.44*d];
const modes=['run','walk','bike','cane'];
const lakeside=[[1282.57,-4636.72],[1277,-4634.4],[1274,-4629.5],[1271.6,-4618.6]];
const bridgeMouth=[[1214,-4601.3],[1209.6,-4600],[1205.4,-4598.9]];
// From the approach road the pale paving bends between a stone on
// the grass and the curved planter. Only the apron is visible from both
// views. End the wheel walk here, before the obscured washbasin opening.
const planterTurn=wc(.48,3.85);
const antaiCourt=[[1198,-4596.85],[1196,-4599],[1194,-4602],[1188,-4605],[1181,-4607],[1176,-4608.2],wc(-2,5.7),wc(-.56,5.12),wc(.18,4.56),planterTurn,wc(.39,3.1),wc(0,2)];
const garden=[[521.3,-4544],[524,-4539],[528,-4535],[532,-4532],[536,-4531],
  [541,-4531],[546,-4532.3],[551,-4535],[554,-4538.6],[558,-4544],[561,-4545],[564.3,-4542.9]];
// The west zebra ends beside the signal island. Leaving the park, the
// kerb opening is on the left. Keep the paint independent of the turn.
const kerbGap=hall(-9.05,34.3);
const westLanding=[[566.8,-4530.4],[566.9,-4525.6],hall(-9.08,36.1),kerbGap];
const crossing=[hall(-10.32,33.92),[568.6,-4515],[571,-4508.5],[574.3,-4500.7]];
const potGap=hall(-9.93,11.7);
export const heartDoors=[
  // Use the south-bank sidewalk and the zebra at the mouth of the
  // bridge. There is no route through the low wall from the river bend.
  {id:'antai-wc',label:'安泰里玻璃屋旁公廁',level:.075,modes,
   // Both lowered curbs are visible from Tongmeng Rd. The final sill
   // behind the white fins is not. Use a prefix of the same paved walk.
   wheelStop:{end:planterTurn,label:'安泰里公廁前庭花台旁',pin:'花台旁',
     note:'從西湖南岸沿自行車柱後方，過龍心橋引道的行穿線。在景石與花台間向左彎，停在花台旁。藍白格柵旁可見洗手台。請先確認降緣、轉彎淨寬與門檻高差。'},
   line:[...lakeside,[1248,-4611.5],[1231,-4606.4],...bridgeMouth,...antaiCourt],
   note:'從西湖南岸走同盟二路公園側，沿行穿線過龍心橋引道，再右轉進公園，在景石旁順著花台左彎到玻璃屋旁的公廁入口外。',
   // Use the junction shared by both public works replies. The two
   // proposals disagree on a house number. Keep the lake pin separate.
   nearby:{name:'愛河之心附近・安泰里公廁',address:'同盟二路與天津街口，三民一號公園玻璃屋旁。'}},
  {id:'hakka',label:'客家文物館館前階梯',level:.074,modes,pin:'階梯前',
   line:[[494.3,-4553.9],[497,-4548.5],[496.4,-4545.6],[496.6,-4542.7],[497.4,-4540.2],
     [498.5,-4538],[501.6,-4534.8],[506.1,-4532.8],[509.6,-4532.5],[514.9,-4534],
     [517.7,-4536.1],[519.6,-4538.5],[520.8,-4541.2],...garden,[563.2,-4540.4],
     [562.8,-4537.6],[563.3,-4534.8],[564.7,-4532.3],...westLanding,hall(-9.31,33.32),...crossing.slice(1),
     potGap,hall(-10.3,10),hall(-9.4,7),hall(-2,7),hall(0,5.8),hall(0,3.35)],
   wheelLimit:'館前有五級階梯。公園側降緣與行穿線錯開，館側黃柱間淨寬及通往高台的無階入口未確認。請先洽館方。',
   note:'繞過盤花公園花台，從綠色電箱旁的降緣接西側行穿線。過同盟二路後，從黃柱間繞過花盆至館前階梯。'}
];
export const antaiFootprint='1166,-4618';

export function heartDoorGround(quad,strip,finish){
  finish('parkZebra',null,0x77aa98);
  function zebra(points,width,base='parkZebra'){
    strip(points,width,base,.077);
    let carry=.22;
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z;
      const length=Math.hypot(dx,dz);
      const at=t=>[x+t*dx/length,z+t*dz/length];
      for(;carry<length;carry+=1.05)strip([at(carry),at(carry+.47)],width-.12,'line',.079);
      carry-=length;
    }
  }
  strip(lakeside,2.5,'westShoreTiles',.073);
  // The docking strip belongs to the sidewalk, separated from traffic.
  quad([1220,-4601.98],[1239,-4607.67],[1220,-4599.70],[1239,-4605.39],.071,'slabs');
  strip([[1220,-4599.51],[1239,-4605.2]],.11,'line',.072);
  strip([[1215,-4599.98],[1220,-4601.48],[1220.5,-4599.79],[1239,-4605.39],
    [1238.5,-4607.16],[1279,-4619.26]],.16,'showcasePavers',.075);
  // Across the bridge approach, not across Tongmeng Road. Both kerb
  // returns end at the drop, leaving the crossing open. No green backing.
  zebra(bridgeMouth,2.85,'road');
  for(const [x,z,dir] of [[1214,-4601.3,1],[1205.4,-4598.9,-1]]){
    const v=(s,d)=>[x+dir*.95*s+.3*d,z-dir*.3*s+.95*d];
    quad(v(0,-1.28),v(1.85,-1.47),v(0,1.28),v(1.85,1.47),.079,'slabs');
    for(const s of [0,.24])strip([v(s,-1.3),v(s,1.3)],.044,'lakeBand',.081);
  }
  // Keep the two unpaved verges. The previous full-width rectangle
  // read as a straight approach across the lawn beside the screen.
  strip(antaiCourt,[3,3.4,4.5,5,4.5,3.9,3.55,3.35,3.16,3,2.87,2.8],'restroomConcrete',.074);
  quad(wc(-5.1,-1.89),wc(7.1,-1.89),wc(-5.1,1.75),wc(7.1,1.75),.075,'slabs');
  quad(wc(-1.2,1.75),wc(7.1,1.75),wc(-.84,3.31),wc(7.1,3.31),.075,'restroomConcrete');
  for(const d of [2,2.9])strip([wc(-.86,d),wc(6.94,d)],.024,'gravel',.077);
  // Stop each joint inside the curved apron, before the grass.
  for(const [s,lo,hi] of [[-4.48,5.02,7.16],[-3.2,4.58,7.16],[-2.1,4.29,7.16]])strip([wc(s,lo),wc(s,hi)],.023,'gravel',.077);
  strip([wc(-4.8,3.74),wc(-2.15,3.94),wc(-1.42,3.73),wc(-1.07,3.25),wc(-1.16,1.76)],.096,'restroomConcrete',.078);
  // The two existing circular park walks remain. The former straight
  // chord between them now cuts through planting.
  strip([[562,-4517.82],[578.7,-4524.7],[593,-4528.4]],3.3,'slabs',.071);
  // Run the carriageway up to the hard forecourt between both zebras.
  // The earlier street polygon stopped short, exposing lawn at the kerb.
  const kerbWest=hall(-17,14.8),kerbEast=hall(17,14.8);
  quad([550,-4511.25],hall(-17,33.87),[556.2,-4495.79],kerbWest,.056,'road');
  quad(hall(-17,33.87),hall(17,33.87),kerbWest,kerbEast,.056,'road');
  quad(hall(17,33.87),[616,-4532.14],kerbEast,[619.6,-4517.12],.056,'road');
  // Median follows the existing mapped tree row and ends before the zebra.
  strip([[538.2,-4497.5],[563.1,-4508.5]],1.48,'slabs',.059);
  strip([[538.2,-4497.5],[563.1,-4508.5]],1.22,'grass',.061);
  strip(garden,2.65,'showcasePavers',.074);
  strip(westLanding,[3,3,2.64,1.84],'showcasePavers',.074);
  quad(hall(-10.01,34.42),hall(-8.14,34.42),hall(-10.18,33.22),hall(-8.47,33.22),.076,'slabs');
  quad(hall(-12.32,35.57),hall(-10.03,35.57),hall(-12.32,33.64),hall(-10.03,33.64),.075,'slabs');
  zebra(crossing,3.7);
  zebra([[585.9,-4526.5],[587.5,-4522.4],[589.4,-4515.7],[593.3,-4506.3]],3.7);
  quad(hall(-17,0),hall(17,0),hall(-17,14.8),hall(17,14.8),.074,'slabs');
  for(const d of [3,6.5,10])strip([hall(-17,d),hall(17,d)],.28,'lakeBand',.076);
  for(const s of [-12,-6,6,12])strip([hall(s,0),hall(s,14.8)],.24,'lakeBand',.076);
}

export function heartDoorModels({nearby,key,panel,beam,P,tree,slab,group}){
  const steel=0x9da4a1,ivory=0xe6dfcf,blue=0x4a839c;
  function frame(at){
    const box=(s,d,y,w,depth,h,c)=>panel(at(s-w/2,d),at(s+w/2,d),y,h,depth,c);
    const post=(s,d,b,t,r,c)=>beam(P(at(s,d),b),P(at(s,d),t),r,c);
    return {box,post};
  }
  if(nearby.has(key(...wc(0,0)))){
    const {box,post}=frame(wc);
    // A single-storey blue screen at the NE end of the glass pavilion,
    // separated from its roof and glazing. No opening into the rear park.
    box(1,-5.7,1.52,12.2,7.5,2.94,ivory);
    box(1,-4.5,3.11,12.85,10.3,.29,0xe1e1d6);
    box(1,-4.5,3.32,13,10.44,.135,0x285391);
    box(-2.4,-4.9,3.62,6.1,4.1,.63,ivory);
    box(-2.4,-4.9,3.99,6.22,4.18,.13,0x26549d);
    box(4,0,1.51,6.1,.23,2.88,0x264e98);
    box(.02,.01,2.64,1.74,.14,.34,0x2f5891);
    // The outer opening reveals basins and pipework, not a barrier.
    for(const s of [-.52,-.14,.24,.62])box(s,.09,2.65,.108,.036,.154,ivory);
    box(1.99,.15,1.52,.68,.08,1.05,steel);
    box(1.99,.204,1.65,.48,.032,.15,0x3a4552);
    // Light return, blue top grille and figure at the bend in the screen.
    box(5.53,.14,1.41,3.02,.08,2.61,ivory);
    for(let j=0;j<13;j++)box(4.09+j*.238,.15,2.79,.044,.13,.21,blue);
    for(const s of [4.74,6.42]){
      beam(P(wc(s-.29,.202),.31),P(wc(s+.17,.202),2.47),.082,0x215587,.045);
    }
    const mint=0x97b4a3;
    beam(P(wc(4,.188),1.93),P(wc(4,.188),2.38),.21,mint,.054);
    beam(P(wc(4,.188),.64),P(wc(4,.188),1.86),.34,mint,.06);
    box(2,.29,2.29,.085,.37,.066,steel);
    box(2,.45,2.24,.19,.18,.105,0x46555e);
    box(2,.45,2.18,.151,.15,.022,ivory);
    box(1,-.01,2.94,12.4,.27,.26,ivory);
    for(const s of [-5,7])box(s,-.95,1.48,.18,2.1,2.86,ivory);
    box(-3.06,-.87,1.48,4.05,.19,2.86,0x275295);
    for(let i=0;i<11;i++)box(-4.96+.39*i,-.21,1.49,.13,.47,2.86,i%2?0x2e62a5:ivory);
    box(.1,-1.86,1.36,2.23,.13,2.56,0x939387);
    for(const u of [-.89,.88])box(u,-.19,1.41,.13,.59,2.71,0xe0e0d9);
    // Recessed lobby, not a roller shutter. No inferred cubicles.
    for(const s of [-.4,.4]){
      post(s,-1.46,.15,.72,.039,steel);
      box(s,-1.43,.749,.61,.43,.17,ivory);
      box(s,-1.43,.84,.48,.33,.016,0x909ea3);
      post(s,-1.65,.81,1.017,.023,steel);
      box(s,-1.57,1.017,.042,.17,.041,steel);
    }
    box(0,-1.77,.14,1.8,.06,.085,steel);
    box(.13,-1.78,2.04,.55,.06,.18,0x4f5559);
    box(0,-.8,.079,2,2.6,.025,0x99988e);
    for(const s of [1.35,3.58,5.88])box(s,.126,1.51,.032,.04,2.74,0x6c9aab);
    // The bed wraps from the blue wall onto the pale return. Its
    // front edge stays well outside both approaches to the basins.
    const hedge=[[1.62,.69],[2.32,.97],[3.17,1.21],[4.24,1.29],[5.81,1.28],[6.78,1.12]];
    for(let i=1;i<hedge.length;i++){
      const a=wc(...hedge[i-1]),b=wc(...hedge[i]);
      panel(a,b,.249,.35,.84,0xb7ac92);
      panel(a,b,.434,.052,.86,0xd1c5ac);
      panel(a,b,.473,.032,.72,0x544a36);
      for(let n=0;n<5;n++){
        const t=(n+.5)/5;
        const pt=a.map((v,k)=>v+(b[k]-v)*t);
        beam(P(pt,.47),P(pt,.761+.065*Math.sin(i*5+n)),.299,n%2?0x628246:0x516b34);
      }
    }
    // Park light, clear of the opening and the walk.
    post(-1.47,.81,.073,3.23,.058,steel);
    for(const s of [-1.69,-1.25])beam(P(wc(-1.47,.81),3),P(wc(s,.81),3.42),.024,steel);
    box(-1.47,.81,3.42,.48,.42,.06,ivory);
    // Rocks mark the edge, not a dropped kerb or a passage through it.
    for(const [s,d,r] of [[-2.3,3.24,.62],[-2.84,3.08,.48],[-3.7,8.42,.71]]){
      const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(r),new THREE.MeshLambertMaterial({color:0xbeb6a4}));
      const [x,z]=wc(s,d);
      rock.scale.set(1,.69,.82);rock.rotation.y=s;rock.position.set(x,.18,z);
      group(x,z).add(rock);
    }
    // Low glazed hall and separate fabric shade at the road-facing end.
    const hut=(s,d)=>[1152+.8*s+.6*d,-4602-.6*s+.8*d];
    const h=frame(hut);
    h.box(0,-4,1.47,13,8,2.84,0x466772);
    h.box(0,-3.8,3.02,14.1,9.6,.31,ivory);
    h.box(0,-3.7,.39,13.15,8.7,.66,0xc7cac2);
    for(let i=-4;i<=4;i++)h.box(i*1.59,.06,1.65,.088,.18,2.53,ivory);
    for(const y of [.87,2.55])h.box(0,.08,y,13,.14,.11,ivory);
    for(const s of [-6.64,6.64]){
      h.post(s,.6,.07,2.92,.087,ivory);
      for(let j=0;j<=4;j++)h.box(s*.986,-j*1.96,1.65,.16,.12,2.49,ivory);
    }
    const shade=[[1134,-4602],[1142,-4599],[1138,-4590]];
    slab([...shade,shade[0]],3.4,0xf5f2e4,([x])=>(x-1138)*.15);
    for(const p of shade)beam(P(p,.07),P(p,3.51+(p[0]-1138)*.15),.069,steel);
    // Retaining walls beside (not across) the two dropped crossings.
    for(const [x,z,dx] of [[1214,-4601.3,1],[1205.4,-4598.9,-1]]){
      const edge=(u,v)=>[x+u*dx-.52*v,z-.3*u*dx-.85*v];
      panel(edge(.65,1.8),edge(.65,11),.27,.4,.34,0xb3ada1);
      panel(edge(.4,1.68),edge(5,1.68),.182,.203,.23,0xbdb5a5);
      panel(edge(.3,-1.63),edge(.3,-3.2),.146,.142,.19,0xa8a197);
      for(let k=0;k<6;k++)panel(edge(.06,1.71+k*.072),edge(.42,1.71+k*.072),.082,.014,.037,0x474a48);
    }
    panel([1202,-4595.95],[1202.73,-4596.16],.86,1.57,.49,0x2a6050);
    panel([1202,-4595.95],[1202.73,-4596.16],.215,.28,.51,0xb39456);
    for(const [x,z] of [[1181,-4602],[1196,-4594],[1243,-4608]]){
      beam(P([x,z],.08),P([x,z],3.41),.047,steel);
      for(const d of [-1,1])beam(P([x,z],3.13),P([x+d*.38,z],3.84),.039,steel);
      panel([x-.37,z],[x+.37,z],3.86,.095,.64,0xe8e1c8);
    }
    // Leave the scooter/bike rack ends off the walking strip and the
    // opening at the end of the low roadside wall.
    panel([1177,-4612.2],[1193,-4606.7],.35,.56,.32,0xa8a59a);
    for(const [x,z] of [[1183,-4616],[1194,-4614],[1163,-4629],[1149,-4625],[1222,-4611],[1242,-4617]])tree(x,z,1.03,1.2);
    for(let k=0;k<10;k++){
      const x=1223+k*1.38,z=-4601.68-k*.413;
      beam(P([x,z],.08),P([x,z],.82),.086,0xe6e1d3);
      panel([x-.135,z],[x+.135,z],.81,.12,.26,0x585e62);
      panel([x-.088,z+.11],[x+.088,z+.08],.55,.42,.14,0xc5c3b5);
    }
  }
  if(!nearby.has(key(...hall(0,0))))return;
  const {box,post}=frame(hall);
  const brick=0x994939,tile=0x9f4333;
  // Gate forecourt. Keep the steps, pot row and steel guards in view.
  // The service detour ends below the first riser, outside the doors.
  for(let n=0;n<5;n++)box(0,2.05-n*.41,.15+n*.151,10.2,.42,.157,0xad705c);
  box(0,-4,.45,15,8.06,.79,0x975e50);
  box(0,-6.1,2.7,14.6,3.8,3.9,0xd9c9ad);
  box(0,-4.11,2.49,6,.18,3.23,0x443b36);
  for(let i=-3;i<=3;i++)box(i*.91,-3.97,2.5,.081,.14,3.18,0x965343);
  for(const s of [-6.2,-3.45,3.45,6.2]){
    post(s,-.56,.85,4.71,.235,ivory);
    post(s,-.56,.85,1.19,.295,0x8b6e60);
    post(s,-.56,4.14,4.6,.29,brick);
  }
  for(const s of [-4.8,-2.1,2.1,4.8]){
    post(s,.24,3.91,4.7,.025,0x62392b);
    post(s,.24,3.5,4.06,.277,0xca3124);
    post(s,.24,3.31,3.51,.05,0xe3a347);
  }
  box(0,-3.2,4.62,16,8,.28,brick);
  box(0,.74,4.41,15.8,.31,.18,0x854335);
  for(const sign of [-1,1]){
    // Raised galleries at both sides of the central stair. A visible
    // guard rail does not establish a ramp from the front square.
    box(sign*10.85,-.44,.45,7.1,1.79,.78,0xb1aba1);
    box(sign*5.29,1.1,.49,.29,2.34,.84,0xb3aa9a);
    for(const z of [1.24,1.74])box(sign*10,.38,z,9.4,.075,.06,steel);
    for(let i=0;i<=6;i++)post(sign*(5.33+1.55*i),.38,.82,1.76,.041,steel);
    box(sign*15,-6.8,2.1,15.2,11,4.08,0xd9cfb7);
    box(sign*15,-1.33,.48,15.2,.18,.84,brick);
    box(sign*15,-6.5,4.25,15.5,12.12,.32,tile);
    for(let j=0;j<5;j++){
      const u=sign*(9+j*2.8);
      box(u,-1.24,2.29,1.6,.19,1.88,0x604b3f);
      for(const p of [-.43,0,.43])box(u+p,-1.12,2.29,.067,.1,1.88,0xc28e70);
      box(u,-1.03,3.29,2.03,.86,.105,brick);
    }
  }
  // Raised tips on the tiled gate roof, visible from either crossing.
  const eave=(s,d)=>4.83+1.84*(1-Math.abs(d)/4.5)**1.45+.68*(s/8.7)**6;
  const tiles=[];
  for(let i=-12;i<12;i++)for(const side of [-1,1]){
    const a=i*.725,b=a+.725;
    for(let j=0;j<3;j++){
      const d=side*j*1.5,t=d+side*1.5;
      for(const [s,q] of [[a,d],[a,t],[b,t],[b,t],[b,d],[a,d]]){
        const [x,z]=hall(s,q-3.18);tiles.push(x,eave(s,q),z);
      }
      beam(P(hall(a,d-3.18),eave(a,d)),P(hall(a,t-3.18),eave(a,t)),.049,0xbd6954);
    }
  }
  const roof=new THREE.BufferGeometry();
  roof.setAttribute('position',new THREE.Float32BufferAttribute(tiles,3));
  roof.computeVertexNormals();
  group(...hall(0,0)).add(new THREE.Mesh(roof,new THREE.MeshLambertMaterial({color:tile,side:THREE.DoubleSide})));
  for(let i=-3;i<=3;i++){
    const s=i*2.06;
    post(s,11.6,.07,.58,.405,ivory);
    post(s,11.6,.52,.65,.46,0xd7d1c4);
    box(s,11.6,.92,1.19,.78,.72,0x698044);
    for(const v of [-.92,.92])post(s+v,11.7,.07,.86,.038,steel);
    beam(P(hall(s-.92,11.7),.86),P(hall(s+.92,11.7),.86),.039,steel);
  }
  // The green signal cabinet sits on a raised pad beside the park cut.
  // Keep the two approaches open, with the street furniture off the walk.
  box(-11.21,34.57,.16,2.13,1.81,.18,0xb3afa4);
  box(-11.73,34.92,.49,.87,.64,.57,ivory);
  box(-11.73,34.92,1.21,.83,.6,1.12,0x21624a);
  for(const [a,b] of [[-15.4,-10.08],[-8.03,-3.2]])
    box((a+b)/2,33.87,.147,b-a,.22,.15,0xb5ae9e);
  for(const [s,d,f] of [[-10.7,34.7,-1],[-11.39,13.4,1]]){
    post(s,d,.08,3.3,.074,steel);
    for(let j=0;j<4;j++)post(s,d,.28+j*.26,.4+j*.26,.079,0xdaa734);
    box(s,d+f*.11,2.71,.35,.33,.73,0x2d3838);
    box(s,d+f*.29,2.71,.27,.05,.63,0x152b28);
  }
  for(const s of [-11.52,-8]){
    post(s,11.7,.08,.82,.093,0xeec530);
    for(const y of [.44,.63])post(s,11.7,y,y+.091,.096,ivory);
  }
  box(-13.15,13.03,.38,2.42,1.92,.62,brick);
  box(-13.15,13.03,.78,2.48,1.95,.38,0x5d7738);
  tree(...hall(-13.15,13.03),.92,1.04);
  for(const [s,d] of [[-14,9.5],[14,10.5],[-18,5],[19,6]])tree(...hall(s,d),1.12,1.06);
  const planter=(t,r)=>[572+r*Math.cos(t),-4538+r*Math.sin(t)];
  for(let i=0;i<20;i++){
    const a=planter(i*Math.PI/10,5.91),b=planter((i+1)*Math.PI/10,5.91);
    panel(a,b,.31,.49,.35,0xafa192);
    panel(a,b,.62,.37,.65,0x6c843f);
  }
  for(let j=0;j<8;j++){
    const t=j*Math.PI/4;
    beam(P(planter(t,.1),.44),P(planter(t,2.32),2.45+j%2*.57),.39,0xdf8392);
  }
  // Planting between the two circles, on the former straight chord.
  const bed=[[525,-4545],[531,-4548],[542,-4550],[552,-4548],[554,-4544],[550,-4539],
    [545,-4536],[538,-4534.3],[531,-4536.4],[526,-4541],[525,-4545]];
  slab(bed,.067,0x677f43);
  for(let j=1;j<bed.length;j++)panel(bed[j-1],bed[j],.12,.114,.136,0xb4aa96);
  for(const [x,z] of [[547,-4544],[536,-4541],[529,-4550],[541,-4524],[552,-4529],[580,-4549]])
    tree(x,z,.9+Math.abs(x%7)*.05,1.24);
}
