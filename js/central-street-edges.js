// Shared east/south grid, metres. The park paths are independent of the
// station visit. The survey here does not establish any accessible entrances.
import {parkFork} from './central-return-lane.js?v=park-3';

const pathEnd=[817.03,-1645.19],street=[806.97,-1639.21];
const garden=[[796.8,-1701.81],...parkFork,pathEnd];
const museumWest=[[795.11,-1734.39],[803.21,-1712.87],[802.93,-1708.75],
  [800.22,-1703.41],garden[0]];
const spot=[786.05,-1731.45];
const arc=(c,r,a,b,n=24)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n;
  return [c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)];
});
function axis([x,z],[u,v]){
  const d=Math.hypot(u-x,v-z),dx=(u-x)/d,dz=(v-z)/d;
  return (s,l)=>[x+dx*s-dz*l,z+dz*s+dx*l];
}
const avenue=axis([1110.89,-1439.46],[1169.47,-1286.75]);
const flower=axis([1055.4,-1444.1],[1077.4,-1452.3]);
const pathBack=[[1002.91,-1426.9],[1016.99,-1437.76],[1031.39,-1445.07],
  [1040.13,-1448.06],[1051.02,-1449.05],[1054.22,-1450.04]];
const returnWest=axis([1528.4399,-195.4405],[1456.1368,-172.8807]);

export function centralFootways({strip,quad,near,key,finish}){
  if(near.has(key(798,-1705))){
    // Minsheng, June 2026 J6B7jBH_MSBmpVMWexQNzg → LhYQi15oQu9X-yWkisOqIw
    // → YlORVxeHiYeU2E7CYzNCWw → 6YdMxIp3kvMw1HqiP1MlWQ. The colour
    // bands wrap around the western sign, NOT the raised entrance terrace.
    finish('westAggregate','concrete_pavement_02.jpg',0xcfc5ad);
    // Both painted approaches are flush with the carriageway. Reinstate
    // the asphalt between the lane strips under the existing zebra paint.
    strip([[735.5,-1717.9],[747.7,-1722.6],[756.7,-1725.9],[771.4,-1731.8]],5.25,'road',.0785);
    strip([[689.7,-1709.9],[707.84,-1716.31],[726,-1722.8]],6.23,'path',.076);
    quad([725,-1725.72],[724.74,-1718.87],[731.36,-1726.39],[729.3,-1719.04],.076,'path');
    quad([729.3,-1719.04],[731.36,-1726.39],[734,-1714.9],[737.1,-1719],.076,'path');
    strip([[730.95,-1726.64],[732.42,-1726.08],[733.2,-1725.41],[737.1,-1720]],.14,'parkCurbRed',.081);
    finish('southPath','concrete_pavement_02.jpg',0x9d9d9a);
    quad([770.8,-1732.2],[777,-1718.2],[793.8,-1740.3],[799.6,-1725],.076,'westAggregate');
    // Broken concentric paving bands, flush grates and grass pockets.
    finish('parkBands','concrete_pavement_02.jpg',0xf9f6eb);
    for(const r of [3.28,5.88,8.43])
      strip(arc(spot,r,.47,r>8?3.67:4.28),r===3.28?.42:.235,'parkBands',.081);
    finish('parkSand','concrete_pavement_02.jpg',0xcdaf86);
    strip(arc(spot,4.56,.67,3.65),1.64,'parkSand',.079);
    for(const a of [1.04,4.82])strip(arc(spot,2.48,a,a+.66),.91,'grass',.082);
    for(const [x,z] of [[778.45,-1733.8],[779.52,-1735.23],[774.5,-1730.4]]){
      strip([[x,z],[x+.62,z-.24]],.4,'road',.082);
    }
    const gutter=[[771.36,-1730.1],[771.67,-1732.8],[772.4,-1735.2],[773.79,-1737.3],[776.61,-1740.12],[782.96,-1742.54],[794.52,-1746.75]];
    strip(gutter,.38,'parkBands',.08);
    strip(gutter.slice(1,5),.115,'parkCurbRed',.083);
    for(const [d,e] of [[1.75,3.6],[9,11.05],[15.4,16.65]]){
      const p=axis(gutter[4],gutter[6]);
      quad(p(d,.45),p(d,1.84),p(e,.45),p(e,1.84),.082,'grass');
    }
    strip(museumWest,3.65,'southPath',.078);
    const along=axis(museumWest[0],museumWest[1]);
    for(let d=1;d<23;d+=3.4)
      strip([along(d,-1.8),along(d,1.8)],.19,'slabs',.083);
    // XyTItEjOewrajvDMw4izPA → f54yha8qYmEr3MbtWAt98g →
    // c-cCywfqrLlzGsqj2N0pmw → BSSPcjXg48AI4ymNIiWILg →
    // Yv6lmPHptxH4aBVb7oF-lQ, 2015-11 (path level). Branch to the
    // right has a different finish. Keep the through walk and T junction.
    strip(garden,2.58,'southPath',.077);
    strip([pathEnd,street],1.86,'brick',.079);
    const fork=axis(pathEnd,street);
    for(let d=.6;d<11;d+=1.26)
      strip([fork(d,-.935),fork(d,.935)],.056,'slabs',.081);
  }
  if(near.has(key(1054,-1450))){
    // Maintain the existing platform and roadward edge. The old floor
    // stopped on the guide axis and missed the bend behind the light boxes.
    finish('parkSquares','concrete_pavement_02.jpg',0xb79c94);
    strip(pathBack,[3.4,4.9,5.4,5.4,4.55,3.32],'parkSquares',.074);
    quad(pathBack.at(-1),flower(.2,-7.44),[1076.62,-1457.56],flower(22,-7.51),.074,'parkSquares');
    strip([[1076.62,-1457.56],[1089.87,-1457.49],[1103.16,-1461.9]],[3.48,4.8,3.4],'slabs',.075);
    for(const d of [-44,-39.4,-34.8,-30.2,-25.6,-21,-16.4,-11.8,-7.2,-2.6,2,6.6,11.2,15.8,20.4]){
      const edge=d< -29?-2.18:d<0?-2.68:-.84;
      strip([flower(d,d< -30?-6.9:-7.33),flower(d,edge)],.19,'slabs',.079);
    }
  }
  if(near.has(key(1123,-1405))){
    // Paved setback, parking lot and interrupted planting at the southwest
    // corner of Wufu / Zhongshan. No new arcade where there is an open lot.
    quad(avenue(22,4.6),avenue(22,32),avenue(65,4.6),avenue(65,32),.047,'road');
    for(const d of [25,27.6,30.2,32.8,35.4,38,40.6,43.2,56.8,59.4,62])
      strip([avenue(d,6),avenue(d,10.6)],.093,'line',.054);
    quad(avenue(20,-1.85),avenue(20,4.5),avenue(66,-1.85),avenue(66,4.5),.075,'slabs');
    for(const [d,e] of [[24,37],[39,44],[57,65]])
      strip([avenue(d,2.18),avenue(e,2.18)],.65,'grass',.078);
  }
}

function museumSign({group,panel,beam,P}){
  // Views from both arms of the junction resolve the dark, open
  // diagonal screen on the plaza side, white cladding on the other and
  // a battered end pier toward the park. The floor passes below it.
  const front=axis([789.26,-1739.34],[783.05,-1723.08]);
  const arch=(t,s=0)=>front(t*17.4,s-3.38*Math.sin(Math.PI*t));
  for(let i=0;i<24;i++){
    const a=i/24,b=(i+1)/24;
    for(const h of [2.72,4.21])panel(arch(a),arch(b),h,.19,.68,0x514a43);
    panel(arch(a,-.28),arch(b,-.28),3.46,1.43,.1,0xe6e3d9);
    panel(arch(a,-.18),arch(b,-.18),3.46,1.43,.095,0x454545);
    for(const up of [true,false]){
      const l=up?2.79:4.13,r=up?4.13:2.79;
      beam(P(arch(a,.15),l),P(arch(b,.15),r),.061,0x242a2d);
    }
  }
  const sign=axis([788.56,-1740.2],[789.96,-1738.46]);
  panel(sign(0,0),sign(2.24,0),2.2,4.34,.79,0x564c43);
  panel(sign(.39,.44),sign(1.83,.44),2.13,3.95,.16,0x564c43);
  // The taper and bench return terminate beside the lawn. Neither
  // spans the park path nor closes the gap beneath the frieze.
  const section=new THREE.Shape();
  section.moveTo(-.75,.06);
  for(const [s,h] of [[2.13,.06],[2.13,.58],[.05,4.31],[-.75,4.31]])section.lineTo(s,h);
  section.closePath();
  const pier=new THREE.Mesh(new THREE.ExtrudeGeometry(section,{depth:.66,bevelEnabled:false}),
    new THREE.MeshLambertMaterial({color:new THREE.Color(0x625c51).convertSRGBToLinear()}));
  const foot=front(17.69,0);
  pier.rotation.y=Math.atan2(6.21,-16.26);
  pier.position.copy(P(foot));
  group(...foot).add(pier);
  // Sloping cap visible edge-on from Zhonghua Road.
  beam(P(front(17.69,2.13),.58),P(front(17.69,.05),4.31),.074,0x89877b);
  panel(front(17.34,2.12),front(17.34,4.04),.31,.45,.48,0x524e48);
  panel(front(17.34,2.11),front(17.34,4.19),.57,.11,.62,0x89877b);
  panel([788.72,-1740.66],[790.9,-1741.45],.29,.45,.72,0x635f54);
  panel([788.72,-1740.66],[790.9,-1741.45],.55,.12,.83,0x8e8980);
  const canvas=document.createElement('canvas');canvas.width=162;canvas.height=594;
  const c=canvas.getContext('2d');
  c.fillStyle='#564c43';c.fillRect(0,0,162,594);
  c.textAlign='center';c.textBaseline='middle';c.font='bold 94px "Microsoft JhengHei",sans-serif';
  [...'高雄文學館'].forEach((t,i)=>{c.fillStyle='#e7e0ca';c.fillText(t,81,75+110*i)});
  const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshBasicMaterial({map});
  mat.addEventListener('dispose',()=>map.dispose());
  for(const side of [-1,1]){
    const face=new THREE.Mesh(new THREE.PlaneGeometry(1.01,3.14),mat);
    const p=sign(1.12,side*.54);
    face.rotation.y=Math.atan2(-1.74,1.40)+(side===1?0:Math.PI);face.position.set(p[0],2.25,p[1]);
    face.name='高雄文學館・民生路街角';group(...p).add(face);
  }
}

export function centralStreetEdges(ctx){
  const {nearby,key,panel,beam,P,tree}=ctx;
  function bollard(x,z){
    const pole=h=>P([x,z],h);
    beam(pole(.06),pole(.54),.089,0x4b5151);
    beam(pole(.54),pole(.67),.086,0xdad8c0);
    beam(pole(.67),pole(.73),.09,0x414946);
  }
  if(nearby.has(key(796,-1703))){
    museumSign(ctx);
    for(const [x,z,k] of [[779.3,-1740,1.12],[786.2,-1742.2,.92],[791.9,-1744.48,1.13],[783,-1720.91,1.08],[787.8,-1716,1.31],[794,-1717.35,1.13],[791,-1706,1.17],[800,-1709.8,1.18]]){
      tree(x,z,k,1.16);
    }
    const post=[776.81,-1739.37];
    beam(P(post,.06),P(post,3.26),.067,0x676b67);
    for(let i=0;i<9;i++)beam(P(post,.71+.12*i),P(post,.81+.12*i),.072,i%2?0x242d31:0xe5b530);
    for(const side of [-1,1]){
      const p=[post[0]+.31*side,post[1]-.22*side];
      beam(P(post,2.21),P(p,2.36),.056,0x888f8f);
      panel(p,[p[0]+.16*side,p[1]-.14*side],2.86,.88,.32,0x313f42);
    }
    // Trees behind the library also visible from iaAlq6kgwdzmv9r7RUMunQ
    // (2015-11). Keep the museum entrance steps on their own raised court.
    for(const [x,z,k] of [[783,-1718,1.3],[792,-1712,1.26],[804.4,-1720,1.05],
      [791.7,-1691,1.51],[801.3,-1684,1.42],[814.4,-1675,1.14],[804.7,-1661,1.39],
      [821.9,-1659,1.32],[810.8,-1652,1.31],[828,-1647,1.33],[818.9,-1633.6,1.14]])tree(x,z,k,1.19);
    for(const [x,z] of [[811,-1677],[814.1,-1651.7],[815.86,-1641.4],[822.1,-1639.64]])bollard(x,z);
  }
  if(nearby.has(key(1053,-1449)))wufu(ctx);
  if(nearby.has(key(1124,-1406)))corner(ctx);
  if(nearby.has(key(1434,-671)))siweiBlock(ctx);
  if(nearby.has(key(1496,-177)))shopArch(ctx);
}

// 2015-11 vuZxtYnW19X64Y4ndgxnrA → PT9tm_CDsTa8weQ4aIHwGQ →
// yziWyzEymcBTw7wpJBYJuA. Road views 2026-06 3Md9k4tkCbhY70vSH5CjtA,
// 5ge5AywN1NpqHbXU7OgjjA and RAtLXJJqndGM4hnPPgsHng still show
// the clock arch, green seats, light standards, palms and cabinet base.
function wufu({panel,beam,P,tree}){
  const a=flower;
  const wall=(l,r,q,y,h,w,c)=>panel(a(l,q),a(r,q),y,h,w,c);
  const clock=0xdad8cd;
  wall(-9.1,-6.14,-11.8,1.68,3.28,.45,clock);
  wall(-6.15,-1.65,-11.8,3.06,.54,.46,clock);
  wall(-1.66,.35,-11.8,1.68,3.28,.46,clock);
  wall(-1.49,.14,-11.55,1.91,1.54,.086,0x343a3d);
  for(let i=0;i<12;i++){
    const theta=i*Math.PI/6,s=Math.sin(theta),c=Math.cos(theta);
    const hand=r=>P(a(-7.65+s*r,-11.53),1.77+c*r);
    beam(hand(.97),hand(1.12),.047,0x39464a);
  }
  const gold=t=>P(a(-6.98+t*5.5+Math.sin(t*5*Math.PI)*.59,-11.83),3.68+.38*Math.cos(t*5*Math.PI));
  for(let i=1;i<=34;i++)beam(gold((i-1)/34),gold(i/34),.044,0xd9ab4e);
  wall(-.03,3.75,-12.15,1.61,3.08,.19,0x979a99);
  for(let i=0;i<19;i++)wall(i*.196,i*.196+.019,-12,1.6,3.03,.035,0xb6b9b3);
  // Roadside boxes, behind the three light columns and west of the palm.
  wall(-25.55,-21.42,-.05,.24,.35,1.38,0x736958);
  for(const start of [-25.33,-24.1,-22.86]){
    wall(start,start+1.17,-.05,1.11,1.39,.86,0x888f8d);
    wall(start-.034,start+1.19,-.05,1.83,.09,.94,0xb3b9b0);
    for(let i=0;i<3;i++)wall(start+.24,start+.94,-.49,1.44+.087*i,.036,.032,0x5d6968);
  }
  for(const [s,q,k] of [[-43,-11,1.4],[-34,-9.5,1.55],[-26,-12.5,1.25],[-15.5,-12.5,1.52],[6,-12,.98],[14,-11,1.56],[21.4,-13,1.25],[31,-11,1.38]])
    tree(...a(s,q),k,1.19);
}

// Zhongshan 581 west, Nov 2025 _kJ3DTBlaFtwxxYhWLHtBg → 5JxTyTSxQoBTvmX3cvIDZw
// → cFQD1bQ380B3WweIzJP1qg → tmvBPMjVSm5fUBfgLNABDA → Sqx3xEp6DKP74T9f9ypoKA.
// Low parking rails and signs only. Do not repeat the temporary ad or cars.
function corner({panel,beam,P,tree}){
  const a=avenue;
  for(const [d,e] of [[23.2,44.7],[55.6,65]]){
    panel(a(d,5.61),a(e,5.61),.93,.04,.072,0x716b57);
    for(let i=d;i<e;i+=2.15){
      const v=(u,h)=>P(a(u,5.18),h);
      for(const t of [i,i+1.6])beam(v(t,.06),v(t,.46),.033,0xcac9bb);
      beam(v(i,.46),v(i+1.6,.46),.035,0xdedfd4);
      beam(v(i,.04),v(i,1.09),.044,0x6b7065);
    }
  }
  // The blue display sits on the lot side of the rail.
  panel(a(27,6.2),a(40.2,6.2),2.55,4.19,.15,0x394d72);
  for(const d of [27.7,34,39.4]){
    const t=(s,h)=>P(a(d,6.21+s),h);
    beam(t(.14,.05),t(.14,4.8),.081,0x62615c);
    beam(t(.14,4.72),t(-.68,5.16),.04,0x555c60);
    panel(a(d-.27,5.47),a(d+.27,5.47),5.16,.13,.3,0x555956);
  }
  for(const d of [26,42.5,59,66])tree(...a(d,-2.31),.90,1);
  for(const d of [20.5,49.7]){
    const t=(s,h)=>P(a(d,-2.3+s),h);
    beam(t(0,.06),t(0,6.41),.088,0x928879);
    for(const sign of [-1,1])beam(t(0,6.34),t(.33*sign,6.04),.14,0x565551);
  }
}

// East side of Zhongshan 2nd Rd. Jun 2026 Rhc6CBCfEKS0pFp-5gfvOA →
// Zk7ImJSpXEqqrqWICbjZKw → nmfpMbx5HfBQUsKzHmIGSw → FDSMpcIaS_ez9RsRxb4WKQ
// → 8Pad7hHJVaKelGpy9HGvfw → z1dwpRWRGO5zXrIgE7e_Wg → IUoXzvjBSzxXfvRgnhCCeg.
// South is increasing u. The adjacent lot changed from empty (2024-08)
// to a building (2025-11 FTjvbfxWSCCAeTR9eVFx9Q). June netting still
// obscures its finish. Keep the rear surveyed in zhongshan-shop-houses.
function siweiBlock({panel,beam,P,tree}){
  const a=axis([1446.2,-645.8],[1449.9,-635.7]);
  const wall=(i,j,v,h,H,D,col)=>panel(a(i,-v),a(j,-v),h,H,D,col);
  // Walls stop at the same rear return as the existing lane model.
  wall(-20.3,-10.83,11.99,10.9,21.64,21.27,0xb8b4ab);
  wall(-20.3,-10.83,.99,12.7,18,.71,0xafa99d);
  wall(-20.25,-10.88,1.25,1.87,3.58,.26,0x55595a);
  for(const i of [-20.1,-10.98])panel(a(i,.1),a(i,-1.55),1.95,3.73,.31,0xb7b2a6);
  // Recessed metal shutter between the new block and the restaurant.
  wall(-29.15,-20.55,5.65,1.86,3.6,.46,0x92948d);
  wall(-29.35,-20.35,5.15,3.61,.22,1.82,0x929d86);
  for(let y=.38;y<3.45;y+=.21)wall(-28.75,-20.92,5.39,y,.054,.085,0x686f6c);
  const row=[
    [-74,-63.3,0xb9ac8d,0xb7b5ad,4],[-63.3,-56,0xaaa18c,0x59392d,4],
    [-56,-45.35,0xe5ddd1,0xe7decf,4],[-45.35,-39.8,0xaf9c81,0x4c5054,4],
    [-39.8,-29.5,0xa79776,0x8c7263,4]];
  for(const [l,r,ink,fascia,levels] of row){
    const span=r-l;
    wall(l,r,10.44,8.54,17,14.76,ink);
    wall(l,r,3.02,1.7,3.24,.16,0x464945);
    wall(l,r,1.41,10.57,12.94,3.21,ink);
    for(const d of [l+.19,r-.19])wall(d-.14,d+.14,1.31,2.18,4.27,3.28,ink);
    wall(l+.13,r-.13,-.36,4.01,1.32,.35,fascia);
    wall(l,r,-.27,3.27,.125,.63,0xd6cdb6);
    for(let k=0;k<levels;k++){
      const y=6.24+k*3.05;
      wall(l+.41,r-.41,-.27,y,1.77,.18,0x526264);
      const count=Math.ceil(span/1.6);
      for(let i=1;i<count;i++){
        const d=l+.37+(span-.74)*i/count;
        wall(d-.04,d+.04,-.39,y,1.82,.065,0xc8c4ab);
      }
      wall(l+.3,r-.3,-.34,y+.96,.12,.46,ink);
    }
    for(let d=l+.79;d<r-.2;d+=1.45)wall(d,d+.095,2.84,1.53,2.93,.14,0xb4b2a5);
  }
  for(const d of [-70,-60,-50.1,-43,-36,-28.5]){
    const x=a(d,4.22);
    panel(a(d-.79,4.22),a(d+.79,4.22),.105,.13,1.34,0x8b8c70);
    tree(...x,.95,.84);
  }
  for(const d of [-65.3,-34.9]){
    const point=(s,h)=>P(a(d,4.85+s),h);
    beam(point(0,.09),point(0,6.75),.091,0xb7b9ae);
    beam(point(0,6.55),point(.82,7.14),.054,0x9daca7);
    beam(point(.82,7.14),point(1.5,7.12),.123,0xc0c0b9);
  }
}

// The rose stone arch spans the recessed entrance on Xinguang, between
// two separate frontage outlines. Apr 2024 uVekjhEh8nACRV5Ynopccg →
// V7T477Sk2c-pFZjO7rJh-A → NyL9MXOH0FCz2t11kOjf_A → YnWh59XpCv6ZFwksK5EXOA
// → I_K6mxuzUi5kombwhrMfFA → f9kEkln5cntbJUnUuNOJkw → 8GeOHY8RrCd6i7aCwpMW1w.
// Keep existing pavement, storefronts and newer ground-level survey.
function shopArch({panel,beam,P}){
  const a=returnWest;
  const band=(l,r,h,t,w,col)=>panel(a(l,-(4.07+.045*(l-24.7))),a(r,-(4.07+.045*(r-24.7))),h,t,w,col);
  for(const [l,r] of [[25,32],[32,46.4],[46.4,61.4],[61.4,76.9]]){
    band(l,r,7,6.7,.32,0x97766a);
    band(l,r,10.31,.26,.82,0x875e50);
    if(l>30){
      band(l+.55,r-.55,7.57,2.32,.61,0x524844);
      band(l+.77,r-.77,7.36,1.68,.67,0x4c6265);
      for(let d=l+2;d<r-.6;d+=2.45)band(d,d+.11,7.28,1.88,.74,0xcaac97);
      for(let d=l+3;d<r-.55;d+=5.05)band(d,d+.54,7.36,2.28,.85,0x956f60);
    }
  }
  const point=t=>P(a(28.63+5.64*Math.cos(t),-2.83),5.04+5.64*Math.sin(t));
  for(let i=0;i<24;i++){
    const from=point(Math.PI*i/24),to=point(Math.PI*(i+1)/24);
    beam(from,to,.44,0x835e56,.74);
  }
  for(const d of [23,34.26])panel(a(d,-2.8),a(d,-4.21),2.67,5.23,.85,0x9e7569);
  panel(a(28,-2.68),a(29.27,-2.68),10.68,1.46,.69,0xb99a67);
}
