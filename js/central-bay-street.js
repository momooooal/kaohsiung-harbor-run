// Walk-level details for central-52. Fixed on the existing C9, roadside
// parking and Coral precinct axes. June ground views and the harbour
// photographs khh.travel/Image/55888/ and khh.travel/Image/37679/.
// Tree sizes, parking occupancy and small fittings are illustrative.
import {c9Point} from './c9-passenger-walk.js';
import {parkedVehicles} from './harbor-south-details.js?v=bay26';

const white=0xe2e4db,metal=0x87989b,dark=0x344245,cream=0xd5ccba;
function axis([x,z],[u,v]){
  const len=Math.hypot(u-x,v-z),c=(u-x)/len,s=(v-z)/len;
  return (d,r)=>[x+c*d-s*r,z+s*d+c*r];
}
function tools(kit,at){
  const {panel,beam,P}=kit;
  const wall=(a,b,r,y,h,w,c)=>panel(at(a,r),at(b,r),y,h,w,c);
  const rod=(s,r,y,t,q,h,w,c)=>beam(P(at(s,r),y),P(at(t,q),h),w,c);
  const post=(d,r,h,w,c,base=.077)=>rod(d,r,base,d,r,h,w,c);
  function tree(d,r,scale,stakes=false){
    kit.tree(...at(d,r),scale,1.16,.063,.45);
    if(!stakes)return;
    for(const a of [.23,2.3,4.39]){
      rod(d+.89*Math.sin(a),r+.89*Math.cos(a),.121,d,r,1.77,.039,0x805e40);
    }
    post(d,r,1.82,.15,0x58473f,1.7);
  }
  function lamp(d,r,n){
    post(d,r,.38,.16,metal);
    post(d,r,5.42,.085,white);
    rod(d,r,5.06,d,r+n,5.69,.053,white);
    panel(at(d,r+.88*n),at(d,r+1.59*n),5.72,.123,.33,dark);
    panel(at(d,r+.91*n),at(d,r+1.55*n),5.65,.048,.27,0xf6f4df);
  }
  function bed(a,b,r,shade){
    wall(a,b,r,.168,.186,1.04,0xb8b6a4);
    wall(a+.1,b-.1,r,.36,.39,.918,shade);
    for(let x=a+.16;x<b-.36;x+=.73){
      const h=.08+.04*Math.sin(x*5);
      wall(x,Math.min(b-.14,x+.73),r,.56+h/2,h,.93,x%2<1?0x8d9d53:0x748a48);
    }
  }
  function gutter(d,r){
    wall(d-.44,d+.44,r,.099,.039,.44,0x9f9e96);
    wall(d-.39,d+.39,r,.126,.027,.37,dark);
    for(let j=-4;j<=4;j++)wall(d+j*.084-.018,d+j*.084+.018,r,.148,.018,.379,metal);
  }
  return {wall,rod,post,tree,lamp,bed,gutter};
}

// These are the lawn sides of the existing paved walks. Leave the open
// centre of the long field opposite C9 visible from the opposite kerb.
function approach(kit){
  for(const [i,at] of [axis([859,-223],[704.2,-166.4]),
      axis([684,-159.2],[541,-109.1])].entries()){
    const {wall,tree,gutter}=tools(kit,at);
    for(let j=0;j<7;j++){
      const x=17+j*19.26;
      if(j!==2&&j!==5)tree(x,4.36+1.04*Math.cos(x),1.19+.12*Math.sin(j),true);
      gutter(x+4.1,-2.59);
    }
    // Rose edge blocks and transverse joins, with clear driveway ends.
    for(let d=6;d<(i?144:158);d+=4.54)wall(d,d+.071,1.39,.192,.04,.18,0x75736d);
  }
  const {wall,post,tree,bed,gutter}=tools(kit,c9Point);
  for(const [x,s] of [[-56,1.22],[-45,.87],[-32,1.12],[-19,1.04],[-6,.98],
    [13,1.23],[26,.93],[54,1.14],[81,1.22],[94,1.19],[119,.92],[136,1.1],[153,1.14]]){
    const r=-30.31+.44*Math.cos(x);
    tree(x,r,s,true);
    wall(x-1.21,x+1.21,r,.118,.078,2.37,0x77874e);
  }
  for(const [a,b] of [[-62,-53],[-50,-37],[-33,-22],[-16,-1],[11,23],[42,56],[104,117],[142,151]]){
    bed(a,b,-27.48,0x5b7740);
    for(const x of [a+.61,b-.61]){
      post(x,-26.84,.61,.071,metal);
      post(x,-26.84,.58,.082,white,.49);
    }
  }
  for(let x=18;x<152;x+=17.9)gutter(x,-21.97);
  // Long view through the field toward the parallel road. Keep this row
  // distinct from the trees along the distant parking edge at n=-125.
  for(const d of [-62,-32,-2,19,46,75,91,113,137,158])
    tree(d,-93+3*Math.cos(d),1.35+.16*Math.sin(d));
}

function landing(kit){
  const {wall,post,rod,lamp,tree,bed}=tools(kit,c9Point);
  // Arrival at the north pedestrian crossing. Two separate landings,
  // red paint ending before the zebra. Bollards are off the tangent
  // towards the platform and the corner cut across the side road.
  for(const [a,b,r] of [[-66,-57,-27.22],[-121,-99,-29.34]]){
    wall(a,b,r,.195,.231,.277,0xc5c2b7);
    wall(a,b,r+.149,.169,.086,.047,0xab4a42);
    for(let d=a+.4;d<b;d+=1.81){
      post(d,r,.77,.073,0x57636a,.279);
      post(d,r,.818,.085,metal,.77);
      post(d,r,.697,.075,0xf1ce5d,.62);
    }
  }
  // Narrow plantings along the car park boundary. Leave the individual
  // vehicle bays, gates and openings of the previous model clear.
  for(const [a,b] of [[-136,-128],[-122,-113],[-110,-102]]){
    bed(a,b,-31.27,0x55754a);
    tree(a+2,-31.4,1.13,true);
    tree(b-1,-33.16,1.08);
  }
  for(const [a,b] of [[-143,-134],[-132,-115],[-111,-99]]){
    wall(a,b,-37.22,.162,.17,1.23,cream);
    for(let d=a+1.83;d<b;d+=5.29){
      const h=.45+.14*Math.sin(d*2.7);
      post(d,-37.22,h,.39,0x627643,.25);
      post(d,-37.22,h+.137,.33,0x789550,h);
    }
  }
  // Lighting, inside face of the gate and ticket equipment. A clear
  // vertical opening, without a moving barrier across a walking path.
  for(const x of [-104,-137])lamp(x,-16.46,1);
  wall(-105.6,-99.8,-34.25,.16,.205,1.19,0x92908a);
  wall(-105.36,-102.97,-34.25,1.37,2.35,1.18,0xc4c4b5);
  wall(-105.4,-102.94,-34.25,1.79,.88,1.23,0x33494c);
  wall(-105.72,-102.62,-34.25,2.61,.21,1.82,0x687985);
  for(const d of [-105.2,-104.21,-103.16])wall(d-.051,d+.051,-33.615,1.77,.916,.064,white);
  wall(-101.77,-101.27,-34.25,.92,1.48,.51,0xe4b043);
  wall(-101.77,-101.27,-34.25,1.27,.44,.59,dark);
  wall(-101.65,-101.39,-33.943,1.32,.14,.04,0xb5c6c1);
  // Parallel rail and service lane. The transverse rail crossing is
  // outside the western termination of this barrier.
  for(const [a,b] of [[-142,-121],[-118,-101]]){
    for(let x=a;x<=b;x+=1.52)post(x,-8.64,1.07,.044,metal);
    for(const y of [.44,.72,1.05])rod(a,-8.64,y,b,-8.64,y,.039,white);
    post(b,-8.64,1.07,.041,metal);
    bed(a,b,-9.66,0x607747);
  }
  // White peaks in the passenger holding area, seen behind the raised
  // drive on the northwest approach. No canopy above the tram tracks.
  for(let i=0;i<8;i++){
    const x=-143+4.4*i;
    for(const sign of [-1,1]){
      post(x,28+sign*2.13,2.69,.056,white);
      rod(x,28+sign*2.13,2.66,x+4.4,28+sign*2.13,2.66,.073,white);
      if(i===7)post(x+4.4,28+sign*2.13,2.69,.056,white);
    }
    for(let j=0;j<8;j++){
      const w=4.47-j*.54;
      wall(x+2.2-w/2,x+2.2+w/2,28,2.73+.154*j,.167,w,j%2?0xeaece7:white);
    }
  }
}

function coral(kit){
  const at=axis([235.71,-1044.65],[145.03,-1092.21]);
  const {wall,lamp,tree,bed,rod,post,gutter}=tools(kit,at);
  const {scooter,car}=parkedVehicles(kit);
  // Across the carriageways the building fronts follow two different
  // alignments. Use the mapped corner cuts for the shop windows and
  // overhanging shades rather than projecting a continuous wall.
  for(const [a,b,ink,bays] of [
    [[171.6,-1100.8],[199.9,-1086.2],0x77564c,6],
    [[202.9,-1088.1],[232.4,-1075.1],0x4b6769,7]
  ]){
    const p=axis(a,b),{wall:face}=tools(kit,p);
    const width=Math.hypot(a[0]-b[0],a[1]-b[1])/bays;
    for(let i=0;i<bays;i++){
      const l=i*width+.12,r=l+width-.28;
      face(l,r,.24,1.51,2.86,.16,i%4===1?0x717a73:0x334b53);
      for(const d of [l,(l+r)/2,r])face(d-.061,d+.061,.34,1.56,2.91,.093,metal);
      face(l,r,.61,3.28,.26,1.42,ink);
      face(l,r,1.29,3.17,.34,.09,i%3===0?cream:ink);
      face(l+.52,r-.52,.21,5.91,1.62,.19,glassTint(i));
      face(l+.33,r-.32,.39,5.019,.13,.76,cream);
      if(i%2===1)face(l+.57,l+1.44,.5,5.42,.56,.74,0xcacec3);
    }
  }
  // Subtle longitudinal red edge with a recessed drain and shrub
  // islands on the river side. The foreground remains open to the gallery.
  for(const [a,b] of [[2,31],[34,65],[71,93],[98,118]]){
    wall(a,b,1.72,.132,.132,.135,0xaaa9a3);
    wall(a,b,1.796,.137,.068,.039,0xa04b3b);
    gutter(a+2,1.99);
  }
  for(const [a,b] of [[1,17],[21,38],[52,67],[83,97],[107,114]]){
    bed(a,b,-2.39,0x678044);
    for(let d=a+2;d<b-1;d+=8.21)tree(d,-3.625,1.04+.19*Math.sin(d),true);
  }
  for(const d of [26,66,106])lamp(d,-2.66,.934);
  for(let i=0;i<5;i++){
    const d=7.4+i*20.1;
    wall(d,d+2.53,9.86,.082,.015,.127,white);
    wall(d+10,d+12.53,9.86,.082,.015,.127,white);
  }
  for(const d of [34,45,50,71,77,91,104,111])car((x,y)=>at(d-x,17.01+y),d,.069);
  for(const i of [1,2,4,5,6,9,11,13])scooter((x,y)=>at(28+1.31*i+y,21.03+x),.078,i);
  for(const d of [11,24,38,56,62,84,97,120])tree(d,16.39,1.34+.13*Math.cos(d));
  // The path changes direction just before the Coral apron.
  // Follow both local tangents instead of extending the straight side.
  for(const [a,b,d] of [
    [[271.86,-1019.45],[256.66,-1030.05],17.8],
    [[256.66,-1030.05],[235.71,-1044.65],24]
  ]){
    const bend=tools(kit,axis(a,b));
    bend.wall(1,d,1.54,.148,.126,.12,cream);
    bend.bed(2,d-2,-2.66,0x5f7540);
    bend.tree(4,-3.82,1.05,true);
    bend.tree(d-5,-3.86,1.21,true);
    bend.lamp(11,-2.04,.84);
    for(const h of [.52,.99])bend.rod(4,-1.81,h,d-4,-1.81,h,.032,metal);
    const count=Math.round((d-8)/1.69);
    for(let i=0;i<=count;i++)bend.post(4+i*(d-8)/count,-1.81,1,.033,metal);
  }
  // Low pipe returns by the gallery. Leave both corner openings clear.
  for(const [a,b] of [[23,44],[64,77]]){
    for(const h of [.52,.99])rod(a,-1.79,h,b,-1.79,h,.034,metal);
    for(let d=a;d<b;d+=1.45)post(d,-1.79,1.001,.034,metal);
    post(b,-1.79,1.001,.034,metal);
  }
}

const glassTint=i=>i%3===1?0x698384:0x59747c;
export function centralBayStreet(kit){
  const visible=(x,z)=>kit.nearby.has(kit.key(x,z));
  if(visible(505,-133))approach(kit);
  if(visible(306,-224))landing(kit);
  if(visible(235,-1045))coral(kit);
}
