// Central loop only, library to Love River mouth. Coordinates in local
// east/south metres on existing kerbs, footprints and station platforms.
// June 2026 street views on Xinguang, Haibian and the terminal approach.
// Cross-checks: khh.travel/zh-tw/attractions/detail/66/ and the elevated
// views at khh.travel/zh-tw/attractions/detail/1175/ (esp. image 37679).
// Street furniture proportions, planting and parked vehicles are estimates.
import survey from '../data/preview-landmarks.js';
import {bayDetails} from './harbor-bay-details.js?v=bay26';
import {asiaBlocks} from './asia-blocks.js?v=asia27';
import {terminalBlocks} from './terminal-blocks.js?v=quays27';
import {quayDetails} from './harbor-quay-details.js?v=music26';
import {musicBlocks} from './music-blocks.js?v=quays27';
import {parkedVehicles,wayfinding} from './harbor-south-details.js?v=bay26';
import {c9Point,c9NorthLanding,c9PlatformLift} from './c9-passenger-walk.js';

const ivory=0xe9e7dc,steel=0x8d9c9e,iron=0x434e53,glass=0x48646e,amber=0xe5a029;
function frame([x,z],[u,v]){
  const n=Math.hypot(u-x,v-z),c=(u-x)/n,s=(v-z)/n;
  return {n,at:(d,r)=>[x+c*d-s*r,z+s*d+c*r]};
}
function local({panel,beam,P},at){
  const wall=(a,b,r,y,h,w,col)=>panel(at(a,r),at(b,r),y,h,w,col);
  const rod=(a,r,y,b,t,h,w,col)=>beam(P(at(a,r),y),P(at(b,t),h),w,col);
  const pole=(d,r,y,h,w,col)=>rod(d,r,y,d,r,h,w,col);
  return {wall,rod,pole};
}

// Broken low foliage behind the curb. Retain paved cuts at either end.
function border(kit,at,a,b,r,shade){
  const {wall}=local(kit,at);
  wall(a,b,r,.13,.15,1.14,0xafab97);
  wall(a+.05,b-.05,r,.302,.32,.93,shade);
  for(let i=a+.1;i<b-.25;i+=1.31){
    const h=.18+.083*Math.cos(1.26*i);
    wall(i,Math.min(i+1.28,b-.12),r,.43+h/2,h,.94,i%3<1.7?0x8c9f45:0x7f934c);
  }
}

// Repeat a small number of orange step-through bicycles in the mapped
// C9 docking row and opposite the C10 platform on the promenade side.
function bike(kit,at,s,r){
  const {wall,rod}=local(kit,(a,b)=>at(a+s,b+r));
  const tyre=0x323b3d,paint=0xe78319;
  for(const d of [-.54,.53]){
    const ring=i=>[0,d+.313*Math.sin(i*Math.PI/6),.4+.313*Math.cos(i*Math.PI/6)];
    for(let i=0;i<12;i++)rod(...ring(i),...ring(i+1),.023,tyre);
    for(let i=0;i<6;i++)rod(...ring(i),...ring(i+6),.006,steel);
    for(let i=-2;i<2;i++)rod(...ring(i),...ring(i+1),.044,d<0?paint:ivory);
  }
  rod(0,-.54,.4,0,-.13,.4,.028,steel);
  rod(0,-.54,.4,0,-.23,.74,.024,paint);
  rod(0,-.12,.39,0,-.25,.977,.042,iron);
  rod(0,-.13,.46,0,.26,.64,.052,paint);
  rod(0,.26,.64,0,.376,.88,.055,paint);
  rod(0,.53,.4,0,.35,1.134,.034,steel);
  rod(-.285,.35,1.134,.285,.35,1.134,.029,tyre);
  wall(-.087,.087,-.22,.99,.079,.241,tyre);
  wall(-.19,.19,.58,.889,.187,.28,0x73797a);
  wall(-.201,.201,.58,.996,.045,.315,iron);
}

// An additional skin on existing street-facing building edges. The first
// point to second point direction puts the footway at negative offset.
// Keep shop entrances unlabelled. Neither the footprint nor its height moves.
function frontage(kit,a,b,col,bays,tower=false){
  const {n,at}=frame(a,b);
  const {wall,rod}=local(kit,at);
  const high=tower?4.72:3.53;
  const step=(n-.6)/bays;
  wall(.16,n-.16,-.89,high,.22,1.84,col);
  wall(.15,n-.15,-1.83,high+.15,.31,.14,tower?0xbab19b:ivory);
  wall(.2,n-.2,-.17,high/2,high-.09,.19,glass);
  wall(.21,n-.21,-.32,.26,.25,.37,iron);
  for(let i=0;i<=bays;i++){
    const d=.30+step*i;
    wall(d-.19,d+.19,-1.44,high/2,high,.42,col);
    wall(d-.22,d+.22,-1.44,.45,.72,.47,0x716e67);
    if(i===bays)break;
    for(let j=0;j<3;j++){
      const u=d+step*j/3;
      wall(u-.039,u+.039,-.29,high/2,high,.087,steel);
    }
    wall(d,d+step,-.29,high-.76,.102,.116,ivory);
    wall(d+.65,d+step-.65,-1.08,high-.117,.045,.094,0xffffe7);
    if(tower){
      for(const y of [high+1.15,high+4.6]){
        wall(d,d+step,-.24,y,1.79,.22,0x56747c);
        wall(d,d+step,-.3,y-1,.138,.67,col);
        wall(d-.11,d+.11,-.47,y,2.07,.43,col);
        wall(d,d+step,-.5,y+.72,.084,.11,steel);
      }
    }else{
      const h=high+2.24;
      wall(d+.62,d+step-.62,-.18,h,1.51,.14,i%2?0x819392:glass);
      wall(d+step/2-.04,d+step/2+.04,-.29,h,1.55,.112,ivory);
      wall(d+.5,d+step-.52,-.34,h-.82,.098,.71,col);
      if(i%2===0){
        wall(d+.08,d+.95,-.42,h-.28,.61,.54,0xcacbc2);
        rod(d+.41,-.69,h-.29,d+.41,-.73,h-.29,.21,0x828985);
      }
    }
  }
}

function chenggong(kit){
  const {tree,panel}=kit;
  // From the library look back across Xinguang at the existing 85 podium.
  // Fine stone banding stops above the canopy, clear of the recessed lobby.
  const podium=frame([1036,-101],[1100,-122]).at;
  for(const h of [8.35,11.7,15.05,18.4]){
    panel(podium(1,.27),podium(66.4,.27),h,.43,.47,0xd1b4a2);
  }
  // Parallel paving bands from the mouth of the service lane to Haibian.
  // No painted line continues over the crossings.
  const {at,n}=frame([916.8,-67.9],[870.4,-195.2]);
  const {wall,pole,rod}=local(kit,at);
  wall(2,n-1,2.48,.063,.012,2.33,0xa9b577);
  wall(2,n-1,1.47,.105,.11,.15,0xb5b3a7);
  wall(2,n-1,3.57,.092,.128,.17,0xb1aea5);
  wall(2,n-1,-1.41,.11,.125,.14,0xb3a998);
  for(let d=4;d<n-8;d+=11.6){
    tree(...at(d,2.49),.94+.14*Math.cos(d),1.05);
    for(const s of [-1,1])rod(d+.75*s,2.7,.18,d,2.49,1.65,.035,0x756141);
    border(kit,at,d+1.05,d+6.46,2.47,0x657e45);
    const p=d+8.42;
    wall(p-.37,p+.37,3.93,.079,.024,.455,iron);
    for(let k=-3;k<=3;k++)wall(p+.09*k-.018,p+.09*k+.018,3.93,.096,.023,.43,steel);
  }
  for(let d=18;d<n-6;d+=32){
    pole(d,2.64,.08,.55,.138,steel);
    pole(d,2.64,.55,7.08,.074,ivory);
    rod(d,2.64,6.72,d,4.02,7.58,.056,ivory);
    rod(d,4.02,7.58,d,5.42,7.61,.049,steel);
    panel(at(d,5.12),at(d,5.94),7.62,.124,.27,iron);
  }
  // Trees across the road run inside the opposite pavement, with the
  // parallel side street and its recessed tiled building returns behind.
  for(let d=6;d<n-6;d+=15.7){
    tree(...at(d,28.56),1.02+.22*Math.sin(d),1.15);
    border(kit,at,d-2,d+2,28.56,0x617939);
  }
  frontage(kit,[955.4,-69.2],[948.5,-89.8],0xb79b88,4);
  frontage(kit,[948.7,-199.5],[940.4,-222.8],0xd1cec4,5);
  frontage(kit,[944.1,-249.2],[930.8,-286.7],0xada291,7);
  // Haibian left turn seen across the junction, plus the yellow dashed
  // guide at the inner corner. Deliberately stop at the opposite stop bar.
  const arrow=(x,r)=>{
    wall(x-3.4,x,r,.078,.012,.19,ivory);
    for(const q of [-1,1])panel(at(x-.96,r+.43*q),at(x,r),.078,.012,.18,ivory);
  };
  arrow(n-1,8.27);arrow(n-1,11.35);
  const corner=a=>at(n+12.41*Math.sin(a),8.27-12.41*(1-Math.cos(a)));
  for(let i=0;i<7;i++)panel(corner(.19+i*.189),corner(.29+i*.189),.076,.013,.115,amber);
}

function haibian(kit){
  const {car}=parkedVehicles(kit);
  // Use the parking divisions, tree centres and pavement widths from
  // port-east-walk. Only the far side gets vehicles, never the red curb.
  for(const [idx,{at,n}] of [frame([859,-223],[704.2,-166.4]),
      frame([684,-159.2],[541,-109.1])].entries()){
    const {wall,pole}=local(kit,at);
    for(let i=0;9+(i+1)*6.25<n-10;i++){
      if([2,4,5,9].includes((i+idx*3)%11))continue;
      car((x,y)=>at(12.125+i*6.25-x,-19.68-y),i+idx,.07);
    }
    for(let d=idx?11:8;d<n-8;d+=idx?12:10.4){
      for(const sign of [-1,1])wall(d-.79,d+.79,-2.07+sign*.52,.12,.086,.078,0xb8b7a8);
      wall(d-.75,d+.75,-2.07,.093,.035,.97,0x7a765d);
      pole(d,-2.07,.105,1.72,.118,0x6f614e);
    }
    for(let d=15;d<n-11;d+=36){
      pole(d,-24.87,.08,3.59,.062,ivory);
      pole(d,-24.87,3.59,3.78,.33,ivory);
      pole(d,-24.87,3.54,3.61,.27,steel);
    }
  }
  // Reverse of the blue street blade already carried on the signal
  // arm in portStreetFurniture. Keep the arm itself and lamp heads.
  const west=frame([684,-159.2],[541,-109.1]).at;
  wayfinding(kit,west(2.59,-3.975),west(-8,-3.975),5.45,2.48,.73,'永泰南路');
  const curb=frame([386.82,-181.08],[328.53,-210.03]).at;
  // Each stem meets its dock at an angle, never with the basket
  // projecting over the narrowest part of the inland walking strip.
  for(const [start,occupied] of [[14.8,[0,2,5,6]],[28,[1,4,7]]]){
    for(const i of occupied){
      const d=start+i*1.35;
      const angled=(u,v)=>curb(d+.8*u+.6*(v-.53),-.156+.8*(v-.53)-.6*u);
      bike(kit,angled,0,0);
    }
  }
}

// The light metal fins bend continuously from the road-facing office
// return into the horizontal sunshades above the C9 drop-off. The photo
// from the opposite side shows their broad faces in profile. Keep the
// existing terminalEnvelope roof, lower silver wing and entrance geometry.
// https://khh.travel/Image/55888/ and https://khh.travel/Image/18349/
function terminalFins({group}){
  const ring=survey.features.terminal.line;
  const front=ring.slice(12,26);
  const min=Math.min(...ring.map(p=>p[0])),max=Math.max(...ring.map(p=>p[0]));
  const upper=x=>{
    const t=(x-min)/(max-min);
    return 10.7+24*Math.pow(t,2.8)+3.1*Math.sin(2*Math.PI*t);
  };
  // Interpolate on the same street face as the port building, leaving
  // the deep recesses on the west end visible from both directions.
  const vertex=(x,y,r)=>{
    const i=front.findIndex(p=>p[0]<=x);
    const [a,b]=front[i-1],[c,d]=front[i];
    return [x,y,b+(x-a)*(d-b)/(c-a)-r];
  };
  const pos=[],rgb=[],colour=new THREE.Color();
  function face(a,b,c,d,tint){
    colour.setHex(tint).convertSRGBToLinear();
    for(const pt of [a,b,d,b,c,d]){
      pos.push(...pt);rgb.push(colour.r,colour.g,colour.b);
    }
  }
  function ribbon(points,width){
    let last;
    for(let i=0;i<points.length;i++){
      const [x,y,r]=points[i];
      const [u,v]=points[Math.max(0,i-1)],[p,q]=points[Math.min(points.length-1,i+1)];
      const k=width/Math.hypot(p-u,q-v),dx=(q-v)*k,dy=(u-p)*k;
      const row=[vertex(x-dx,y-dy,.18),vertex(x-dx,y-dy,r),
                 vertex(x+dx,y+dy,r),vertex(x+dx,y+dy,.18)];
      if(last)for(let j=0;j<3;j++)face(last[j],row[j],row[j+1],last[j+1],
        [0x9ba7a8,0xb3bdbd,0x485559][j]);
      last=row;
    }
  }
  for(let i=0;i<16;i++){
    const fraction=i/15,start=508-1.62*i;
    const pts=[];
    for(let j=0;j<=18;j++){
      const t=j/18,x=start-(start-440)*t*t;
      const y=5.91+7.68*fraction;
      const h=y+(upper(start)-1.07-y)*(1-t)**2;
      pts.push([x,Math.min(h,upper(x)-.61),1.06+.19*Math.sin(t*5+fraction)]);
    }
    for(const x of [432,424,416,407.4,400,391.1,383,373.2,364.7]){
      const dip=.61*Math.sin((x-418)*.104);
      pts.push([x,5.93+dip+fraction*(upper(x)-7.53),.92+.24*fraction]);
    }
    ribbon(pts,.081);
  }
  for(let i=0;i<10;i++){
    ribbon([346.3,330,313.9,304,292.9,283.5,269.4,262].map(x=>
      [x,5.83+(upper(x)-7.44)*i/9,.96+.16*Math.sin(i/9*Math.PI)]),.092);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  group(...front[3]).add(new THREE.Mesh(geo,
    new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
}

function terminal(kit){
  terminalFins(kit);
  const {foot,top,inside,outside}=c9NorthLanding;
  const {rod,pole,wall}=local(kit,c9Point);
  // Intermediate rails use the passenger ramp's actual rise. End them
  // before both landings, below the existing sloping handrail.
  for(const r of [outside-.04,inside+.04]){
    const y=u=>.14+c9PlatformLift(u);
    for(const u of [foot+1.8,foot+5.45])pole(u,r,y(u),y(u)+.86,.029,ivory);
    for(const h of [.15,.64]){
      const a=foot+.26,b=top-.22;
      rod(a,r,y(a)+h,b,r,y(b)+h,.033,ivory);
    }
    for(const u of [foot+.25,top-.21]){
      rod(u,r,y(u)+.92,u+.18,r,y(u)+.83,.035,ivory);
      rod(u+.18,r,y(u)+.83,u+.18,r,y(u)+.64,.035,ivory);
    }
  }
  // Low reed clumps inside the mapped terminal garden, not over the
  // drop-off strip or the walking approach to the glass doors.
  for(const [start,end,r] of [[-38,-16,12.28],[-37,-30,21.02],[-27,-19,16.04]]){
    wall(start,end,r,.321,.31,.63,0x546e39);
    for(let i=start+.08;i<end-.25;i+=.47){
      const h=.51+.18*Math.sin(i*5.3);
      for(const j of [-1,1])rod(i,r,.32,i+.16*j,r+.26*j,h,.075,j===1?0x92a358:0x778c45);
    }
  }
  // Look inland from the tram crossing. Use the two separate returns
  // facing the median of Siwei 4th and the side street beyond it.
  frontage(kit,[301.8,-499.4],[279.9,-510.7],0xb27968,5);
  frontage(kit,[328.6,-485.2],[341.6,-511.2],0xe0ded2,6);
  frontage(kit,[359.1,-470.1],[372.4,-496.9],0xccc4b1,5);
  const median=frame([246,-510.6],[295.7,-486]).at;
  for(const x of [5,17,29,41]){
    kit.tree(...median(x,-3.94),.86,.98);
    border(kit,median,x-1.9,x+3,-3.94,0x587648);
  }
}

// Slender white loop rails with a lower brace. Each run breaks before a
// junction, unlike a continuous fence over the crossing at the tram stop.
function rail(kit,at,a,b,r){
  const {pole,rod}=local(kit,at);
  const sections=Math.ceil((b-a)/1.96);
  for(let i=0;i<=sections;i++){
    const d=a+i*(b-a)/sections;
    pole(d,r,.09,.87,.039,0xbac3c1);
    pole(d,r,.08,.17,.086,steel);
    if(i)for(const h of [.39,.88])
      rod(d,r,h,d-(b-a)/sections,r,h,.037,0xd5d7d0);
  }
}

function gloryPier(kit){
  // Twin towers along C10. Keep their skyline volumes intact. Recessed
  // glass, sand-coloured colonnade and clipped gardens follow two separate
  // street faces, with a lower service building between them.
  for(const [a,b] of [[[295.9,-634.4],[315.7,-672.3]],[[331.2,-706.7],[350.9,-744.6]]]){
    frontage(kit,a,b,0xb8aa98,8,true);
    const {at}=frame(a,b);
    for(const d of [4.5,13.8,29,38]){
      border(kit,at,d-3,d+3,-3.22,0x527744);
      kit.tree(...at(d,-3.23),1.26,1.08);
    }
  }
  frontage(kit,[316.5,-675.6],[329.4,-701.6],0xb6aaa1,5);
  // Across from the station on the red paving. Anchor to the curve of the
  // west walk so the dock does not project onto the two rails or platform.
  const docks=frame([309.4,-743],[314.6,-762.4]).at;
  const {wall,pole,rod}=local(kit,docks);
  wall(.5,19.9,-2.35,.07,.034,2.82,0xb88a71);
  for(let i=0;i<14;i++){
    const d=1.37+i*1.34;
    wall(d-.2,d+.2,-1.65,.135,.104,.54,steel);
    pole(d,-1.66,.15,.84,.083,0xc1c6c2);
    wall(d-.12,d+.12,-1.66,.82,.15,.21,iron);
    if(i%3!==1)bike(kit,docks,d,-2.42);
  }
  const promenade=frame([345.4,-806.4],[346.3,-840.4]).at;
  rail(kit,promenade,3,10,1.82);
  rail(kit,promenade,12,27,1.82);
  const transit=frame([303,-715],[332,-773]).at;
  const posts=local(kit,transit);
  for(const [a,b] of [[2,20],[43,61]]){
    for(const h of [.58,1.31])posts.wall(a,b,-.24,h,.064,.076,ivory);
    for(let i=a;i<=b;i+=.375)posts.wall(i-.023,i+.023,-.24,.94,.74,.061,ivory);
  }
  // Young staked trees between the hall terraces and the railway. Keep
  // the two transverse walks clear so the diagonal supports remain visible.
  for(const d of [-44,-32,-20,-7]){
    const pt=docks(d,-3.8);
    kit.tree(...pt,.78+.11*Math.sin(d),.81);
    for(const side of [-1,1])rod(d+.82*side,-3.64,.07,d,-3.8,1.51,.041,0x856542);
    pole(d,-3.8,1.42,1.56,.13,iron);
  }
}

function riverMouth(kit){
  // Opposite the gallery: smaller blocks facing the side of the long
  // turn. Ground and first-floor details follow the chamfered corner.
  frontage(kit,[405.3,-823.7],[397.3,-844.1],0xc5ad93,5);
  frontage(kit,[397.5,-846.4],[392.9,-859.1],0x968880,3);
  frontage(kit,[382.1,-892.6],[375.3,-911],0xcec7b1,4);
  // Only articulate the water-facing edges of the mapped blue-green
  // tower. Horizontal balcony bands, rounded end and projecting lip
  // wrap the south-west corner rather than replacing the skyline.
  const edge=[[403,-1014],[348,-994],[344,-994],[342,-996],[341,-1000],[341,-1004]];
  for(let i=1;i<edge.length;i++){
    const {at,n}=frame(edge[i-1],edge[i]);
    const {wall}=local(kit,at);
    wall(0,n,-.18,62.6,124.99,.53,0x42646a);
    for(let j=0;j<32;j++){
      const h=5.28+j*3.77;
      wall(-.04,n+.04,-.36,h,.32,.88,0x3d5359);
      wall(-.04,n+.04,-.63,h+.68,.97,.13,0x617e80);
    }
    for(let x=.36;x<n;x+=4.77)wall(x-.15,x+.15,-.46,63.55,120,.51,0x45555a);
  }
  // Shallow landscape strips flanking the path round the bend. Leave
  // the offset footway toward the road and cross-park path unobstructed.
  for(const [a,b,side] of [
    [[357.84,-834.47],[357.25,-860.34],-2.68],
    [[355.98,-872.39],[348.97,-898.54],-2.94],
    [[346.5,-905],[326.5,-957.32],-3.18],
    [[319.27,-967.04],[301.3,-991.17],2.57],
    [[278.16,-1013.01],[235.71,-1044.65],2.96],
    [[235.71,-1044.65],[145.03,-1092.21],2.97]
  ]){
    const {at,n}=frame(a,b);
    const {wall,pole,rod}=local(kit,at);
    for(let d=6;d<n-5;d+=15.84){
      kit.tree(...at(d,side),1+.13*Math.cos(d),1.12);
      wall(d-.92,d+.92,side,.099,.085,1.72,0xaba896);
      wall(d-.81,d+.81,side,.143,.034,1.52,0x7b8159);
      if(d>14&&d<n-10){
        pole(d+5.1,side,.09,3.81,.069,steel);
        rod(d+5.1,side,3.64,d+5.1,side*.72,3.98,.048,steel);
        kit.panel(at(d+5.1,side*.79),at(d+5.1,side*.58),3.99,.102,.29,ivory);
      }
    }
  }
}

export function centralBayDetail(kit){
  // Share the detailed portions already built for harbor-108. Its wharf
  // tree row otherwise lands on the Haibian pavement of this itinerary.
  // Keep this run's surveyed kerbs and C9 trees in that overlap instead.
  const zone=(first,last,south)=>({...kit,nearby:new Set([...kit.nearby].filter(id=>{
    const [x,z]=id.split(',').map(Number);
    return x>=first&&x<=last&&z<=south;
  }))});
  const city=zone(7,15,3),port=zone(-1,7,1);
  if(city.nearby.has(kit.key(1165,-66))){
    bayDetails(city);
    asiaBlocks(city);
  }
  if(port.nearby.has(kit.key(346,-177))){
    terminalBlocks(port);
    quayDetails(port);
    musicBlocks(port);
  }
  const visible=(x,z)=>kit.nearby.has(kit.key(x,z));
  if(visible(914,-75))chenggong(kit);
  if(visible(693,-163))haibian(kit);
  if(visible(347,-177))terminal(kit);
  if(visible(323,-742))gloryPier(kit);
  if(visible(344,-913))riverMouth(kit);
}
