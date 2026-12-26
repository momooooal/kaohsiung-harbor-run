// North pavement and C8 shelter backs: ftsbV_notx8-2_EeZZ_Kzg,
// cYV4ca8HZRZ5JRswY3VGsg and Kf0K34LFTKiOEn6B4c5l4A (2025-11).
// Only the platform roofs; the two transit platforms stay in mappedTransit.
import {edgeTools} from './library-turn.js';
export const c8Roofs=['813,-15','816,-9'];
const outer=[[916.8,-67.9],[906.3,-60.1],[882,-51.6],[856,-42],[852,-39.7],
  [831,-32.8],[817,-26.6],[793,-18.8],[775,-11.8],[762,-8.6],[757,-8.6],
  [750,-11.2],[735,-18.3],[694,-39.6],[690.4,-36.7],[687,-29.3],[685.8,-24.6]];
const along=(x,r)=>[x,-.36*x+266.6+r];
const loop=[[792,-9.6],[794.2,-2.5],[795.7,3.5],[804.3,15.7],[778.3,24.2],
  [755.6,27.3],[725.7,28.7],[707.3,10.1],[695.1,4.6],[690,3.8],[683.3,-.1],[685.6,-5.4]];
const wharf=(s,r)=>[685.6-.8944*s-.4472*r,-5.4-.4472*s+.8944*r];
const offset=(line,r)=>line.map(([x,z])=>[x,z+r]);

// Preserve the access road's two existing ends. Its old straight mid-line
// took the entire path alongside the hedge and the west platform entrance.
export function starRoad(line,strip){
  if(line[0][0]!==938.5||line[0][1]!==-54.4||line[2]?.[0]!==914.6)return false;
  strip([...line.slice(0,3),...offset(outer.slice(2,13),4.7),...line.slice(5)],6,'road',.052);
  return true;
}

export function starGround(quad,strip){
  const patch=(at,a,b,r,t,h,m)=>quad(at(a,r),at(a,t),at(b,r),at(b,t),h,m);
  strip(outer,3.38,'xinguangGranite',.084);
  strip(offset(outer.slice(1,13),1.68),.21,'slabs',.086);
  strip(offset(outer.slice(1,13),1.87),.098,'line',.075);
  const verge=offset(outer.slice(1,13),-3.2);
  strip(verge,2.85,'grass',.072);
  // Open grass north of the service road. The strip stops before Haibian.
  for(const [a,b,c,d] of [[1,5,18,39],[5,8,39,50],[8,10,50,44],[10,12,44,35]]){
    const p=outer[a],q=outer[b];
    quad([p[0],p[1]-2],[p[0],p[1]-c],[q[0],q[1]-2],[q[0],q[1]-d],.054,'grass');
  }
  for(let i=1;i<12;i++)patch(along,786+i*9.6,786+i*9.6+.53,1.89,2.29,.081,'road');
  // Narrow path behind the glazing, wider landing along the park side.
  strip([[766.5,2.9],[792,-9.6],[852.5,-29.5],[869,-34.2],[915,-49.5]],2.44,'slabs',.084);
  strip([[797,-6.9],[848,-25.2]],1,'slabs',.076);
  strip([[794,19],[804.3,15.7],[860.7,-3.1],[907,-19.2]],5.38,'xinguangGranite',.079);
  strip(loop,[3.18,3.18,3.18,5.2,3.5,3.7,3.5,3.9,4.6,5.5,5.3,4.2],'xinguangGranite',.088);
  for(const [x,z,t] of [[792,-9.6,-.31],[795.7,3.5,-.36]]){
    const at=(s,r)=>[x+s+r*t,z+s*t-r];
    patch(at,-1.48,1.48,-.26,.26,.092,'tactileSand');
  }
  strip([[799,-.9],[795.1,1.1],[793,-6.3],[797.9,-7.6]],1.68,'slabs',.089);
  // March 2026, CIABIhB0M7v6OJ_5vaIx3SX-YqPH. The panorama centre
  // is offset. Use only the visible surface pattern and order of bands.
  const row=(a,b,r,t,h,m)=>patch(wharf,a,b,r,t,h,m);
  row(6,146,2.35,10.2,.074,'road');
  row(8,141,10.2,37,.071,'quayApron');
  row(114,143,37,63,.071,'quayApron');
  row(11,144,-9.66,-2.07,.071,'grass');
  row(7,144,2.58,2.71,.079,'line');
  row(8,141,9.72,9.84,.077,'line');
  for(let j=0;j<2;j++)for(let s=13;s<138;s+=2.56){
    const r=12.2+j*15;
    row(s,s+.087,r,r+5.4,.078,'line');
    row(s,s+2.56,r,r+.087,.078,'line');
  }
  row(4,145,-2.05,2.05,.074,'grass');
  // The red/grey checks are continuous individual units, not the
  // parking surface. Alternate only over the exposed length by the lot.
  row(4,142,-1.08,1.08,.081,'slabs');
  for(let i=0;i<191;i++)for(let j=0;j<3;j++){
    if((i+j)%2)continue;
    const a=4+i*.72,r=-1.08+j*.72;
    row(a+.018,a+.702,r+.018,r+.702,.085,'binhaiBrick');
  }
  row(141.5,142.1,-1.44,1.44,.087,'xinguangPavers');
  for(const [a,b] of [[170,185],[191,219],[229,263],[271,300]]){
    row(a,b,-3.45,-1.53,.073,'grass');
    row(a,b,-1.59,-1.41,.084,'slabs');
    row(a,b,1.46,1.63,.084,'slabs');
  }
}

// Curved lookout above the canal. Positions follow the park outline and
// mapped crossings, not the 2011 construction fences. Deck is scenery only.
function outlook({panel,beam,P,harbor}){
  const arm=(a,b,u,v,r,c)=>beam(P(a,u),P(b,v),r,c);
  const arc=(a,r=39)=>[726+r*Math.cos(a),34+r*Math.sin(a)];
  const hub=[714,35],steel=0xd5dedb;
  arm([711,37],hub,.05,15.1,.46,steel);
  for(let i=0;i<38;i++){
    const a=.81+i*.076,b=a+.076,h=4.52+1.9*Math.sin(i/38*Math.PI);
    const k=4.52+1.9*Math.sin((i+1)/38*Math.PI);
    const p=arc(a),q=arc(b);
    panel(p,q,(h+k)/2,.34,3.68,0x839b9b);
    arm(p,q,h-.45,k-.45,.36,steel);
    for(const r of [37.3,40.7]){
      const pt=arc(a,r);
      arm(pt,pt,h,h+1.29,.049,steel);
      for(const y of [.46,1.26])arm(pt,arc(b,r),h+y,k+y,.041,steel);
    }
    if(i%5===0){
      arm(p,p,.04,h-.36,.23,0xcbd1ce);
      for(const side of [-1,1])arm(p,arc(a+.059*side),h-1.88,h-.29,.123,steel);
    }
    if(i%4===1)arm(arc(a,37.4),hub,h+.21,14.75,.033,steel);
  }
  // Frames and translucent-coloured panels over the walk across the inlet.
  for(let i=0;i<10;i++){
    const p=[691+i*3,3+i*1.5],q=[694+i*3,4.5+i*1.5];
    panel(p,q,4.33,.097,5.78,0x94bebb);
    // The north-west foot of the last frame otherwise lands on the recorded walk.
    const k=harbor&&i===9?2:1;
    const a=[p[0]-1.36*k,p[1]+2.69*k],b=[p[0]+1.36,p[1]-2.69];
    arm(a,b,4.19,4.19,.105,steel);
    if(i%3===0)for(const v of [a,b])arm(v,v,.13,4.18,.104,steel);
  }
}

export function starPromenade(env){
  const {nearby,key,panel,beam,P,tree}=env;
  const {post,face,bed,lamp}=edgeTools(env);
  const white=0xe5e5dc,metal=0x929996;
  if(nearby.has(key(1090,-112))){
    // Opposite the library: perforated lamp brackets, the cut-throughs
    // and forecourt. uHs_7o6QQVNP4fx-xi-Xkg (2024-04).
    const street=(s,r)=>[s,-.36*s+r];
    for(const s of [1239,1190,1144,1103,1066,1012,976]){
      lamp(street,s,289.56,1);
      for(const d of [-1,1]){
        const a=street(s,289.56),b=street(s+1.86*d,289.56);
        panel(a,b,5.35,.07,.51,white);
        beam(P(a,4.68),P(b,5.32),.049,white);
      }
    }
    for(const x of [1038,1049.5,1083,1097]){
      for(const dir of [-1,1]){
        const p=street(x+dir*.65,266.07);
        beam(P(p,.67),P(street(x+dir*2.14,266.07),7.24),.29,0xad9087);
      }
    }
    for(const x of [1093,1101,1128,1148,1177,1185,1201,1222,1259,1275]){
      tree(...street(x,308+(x%7)),1.26,1.22);
    }
  }
  if(nearby.has(key(812,-21))){
    // OxJkK39JqVQRb21IHnouzg, 2026-06. Splitter island between
    // the grass-track turn and the narrow service road at Chenggong.
    bed(along,866,908,-3.67,1.24,.43);
    for(const x of [904,905.6]){
      post(along(x,-3.6),2.11,.044,metal);
    }
    panel(along(905.4,-4.9),along(905.4,-2.3),1.85,.79,.082,0xf5b842);
    for(let j=0;j<4;j++)for(const d of [-1,1]){
      const r=-4.68+j*.59;
      beam(P(along(905.5,r),1.85),P(along(905.5,r+.34),1.85+d*.34),.088,0x222728);
    }
    for(const x of [900,888,861,842,828,802,785,768]){
      const p=along(x,-15.65-(x%5));
      tree(...p,.5+x%4*.066,.85);
      for(const d of [-1,1])beam(P([p[0]+1.22*d,p[1]],.085),P(p,1.6),.037,0x99866e);
    }
    for(const [x,z] of [[878,-36.9],[856,-29.6],[783,-4.3],[762,7.8],[777,4.7]]){
      post([x,z],3.7,.061,white);post([x,z],3.77,.32,white,3.7);
    }
    // Low equipment housings stand on the picket side of the platforms.
    for(const [x,z] of [[805,-12.53],[808,-.05]]){
      const at=(s,r)=>[x+s+.34*r,z-.34*s+r],row=face(at);
      row(-2.13,2.13,0,1.02,1.94,1.12,0xb4bdbc);
      row(-2.23,2.23,0,2.03,.11,1.23,white);
      for(const sign of [-1,1])for(let j=0;j<4;j++)
        row(-2.06+j*1.04,-1.06+j*1.04,sign*.578,1.05,1.79,.047,0xe3e4de);
    }
    bed(along,812,835,26.1,1,.39);
    for(const [x,z,size] of [[862,1,1.17],[835,6,1.23],[815,18,.85],[790,13,1.41],
      [775,15,1.62],[750,21,1.44],[735,14,1.12],[714,6,.96],[709,-9,.7]]){
      tree(x,z,size,1.39);post([x,z],2.42,.19*size,0x726355);
    }
    for(const [x,z] of [[806,21],[786,25],[766,31],[746,33],[723,31]]){
      post([x,z],3.67,.043,white);post([x,z],3.8,.19,white,3.66);
    }
    // Existing paths are at grade. No crossing on the lookout deck.
    outlook(env);
  }
  if(nearby.has(key(525,-86))){
    for(let i=10;i<146;i+=19){
      const p=wharf(i,-1.69);
      post(p,3.6,.059,white);post(p,.52,.121,white);
      for(const d of [-1,1])beam(P(p,3.15),P(wharf(i+.35*d,-1.69),3.91),.033,white);
      post(p,3.98,.36,white,3.9);
    }
    panel(wharf(7,10.1),wharf(141,10.1),.188,.29,.25,0xb9b6ad);
    for(const [a,b] of [[170,188],[196,216],[229,260],[274,297]]){
      bed(wharf,a,b,-2.46,1.4,.34);
      for(let s=a+2;s<b;s+=8.7){
        const p=wharf(s,6.23);tree(...p,.62+s%4*.07,1.17);
        for(const d of [-1,1])beam(P(wharf(s+d,6.23),.35),P(p,1.98),.039,0x908062);
      }
    }
    // Haibian Road opposite the tower. 2026-06 JpCgys74XqijY1D__USnYw.
    for(const s of [177,208,239,270]){
      post(wharf(s,-11.6),8.13,.085,white);
      beam(P(wharf(s,-11.6),7.51),P(wharf(s,-13.36),8.41),.065,white);
      panel(wharf(s,-13.03),wharf(s,-14.31),8.41,.125,.27,metal);
    }
  }
}
