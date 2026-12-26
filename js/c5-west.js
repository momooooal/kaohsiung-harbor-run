// Views across Chenggong 2nd Rd, not new course points. July 2026
// BH0xoAq8sqRppV9i0CIqcQ (west), WdmLRzMUFY1lANRCPQzxYQ (east),
// 0L7rCgAEuv4Yi9pOEfdweg (south to C5). June 2026 J2rvPLK7vW4qtAtn_Eu-lA,
// zj3EHFaazH0Y5ID3FQ0cSA, xyolOUhBLN31bi5eK9qllQ and Aek_MVslaDcbBISsr3HIJQ
// for the field and gate as seen from the opposite carriageway.
// Lateral distances and skyline proportions estimated from sightlines.
import {first,second} from './chenggong-path.js';
import {parkedVehicles,wayfinding} from './harbor-south-details.js?v=bay26';
import {streetPalms} from './street-palms.js';

const at=(s,r)=>s<first.lengthM?first(s,r):second(s-first.lengthM,r);
const spaces=[-22.5,-35,-41,-54,-60,-73];
export function c5WestGround({quad,strip}){
  const band=(a,b,l,r,y,type)=>quad(at(a,l),at(a,r),at(b,l),at(b,r),y,type);
  const paint=(a,l,b,r,w=.106,t='line')=>strip([at(a,l),at(b,r)],w,t,.096);
  // West arm. Leave the original east-west crossing and light rail intact.
  band(-16.3,1.5,-239,-13.9,.069,'cycleCrossing');
  band(1.5,8,-239,-33,.078,'shidaiTile');
  band(8,21,-239,-33,.052,'chenggongTurf');
  band(-24,-16.3,-239,-10,.078,'shidaiTile');
  band(-16.3,-11.1,-14,-1.54,.07,'road');
  for(const s of [-16,1.21]){
    paint(s,-234,s,-13,.165,'parkCurbRed');
    paint(s+(s>0?-.52:.52),-230,s+(s>0?-.52:.52),-13);
  }
  for(let r=-21;r>-226;r-=9){
    for(const s of [-3.42,-11.46])paint(s,r,s,r-4.5,.14);
  }
  for(const s of [-7.2,-7.58])paint(s,-230,s,-38,.15,'yellow');
  for(const sign of [-1,1]){
    paint(-7.4+sign*.21,-38,-7.4+sign*1.12,-24,.141,'yellow');
    paint(-7.4+sign*1.12,-24,-7.4+sign*1.12,-15,.141,'yellow');
  }
  for(let i=0;i<14;i++){
    const r=-35+i*1.41,t=Math.min(1.06,.36+.09*i);
    paint(-7.4-t,r,-7.4+t,r+t,.126,'yellow');
  }
  paint(-15.3,-13,-8,-13,.38);
  // One-way lane, platform access and tiled sidewalk beside the car park.
  band(-147,-16.3,-10,-2.49,.074,'cycleCrossing');
  band(-147,-16.31,-15,-10,.089,'shidaiTile');
  band(-147,-24,-104,-15,.073,'road');
  band(-147,-24,-180,-104,.044,'chenggongTurf');
  band(-37.8,-16.3,-2.49,1.22,.078,'shidaiTile');
  band(-147,-16.3,-10.1,-9.88,.097,'parkCurbRed');
  for(const r of [-9.53,-2.9])paint(-145,r,-17,r,.13);
  paint(-18.6,-9.55,-18.6,-2.86,.36);
  for(let s=-35;s>-145;s-=9)paint(s,-6.23,s-4.55,-6.23,.14);
  for(const r of [-5.64,-6.74]){
    paint(-18.78,r,-32,r,.113);
    paint(-32,r,-35,-6.23,.113);
  }
  for(let s=-20;s>=-31;s-=1.13)paint(s,-6.66,s+.74,-5.73,.1);
  for(const r of [-8.11,-4.19]){
    paint(-28.6,r,-23.5,r,.185);
    for(const d of [-1,1])paint(-23.5,r,-25.4,r+.53*d,.171);
  }
  // The first row faces the walkway. Keep the scooter pockets separate.
  for(const r of spaces){
    for(let s=-26;s>=-109;s-=2.64)paint(s,r-2.4,s,r+2.42,.086);
    paint(-26,r-2.4,-108,r-2.4,.103);
  }
  for(let s=-26;s>=-48;s-=.95)paint(s,-15.15,s,-17.25,.063);
  for(let s=-28;s>=-32;s-=.68)paint(s,-13.8,s+.85,-12.2,.09,'yellow');
  // Low west horizon and continuation of the drive at the break in the turf.
  band(21,191,-225,-89,.037,'chenggongTurf');
  band(202,352,-225,-83,.038,'chenggongTurf');
  band(194,201.45,-144,-14.12,.076,'road');
  band(201.45,205,-115,-9.68,.071,'slabs');
  band(193,194,-128,-14,.073,'slabs');
  for(let r=-16;r>-134;r-=8)paint(197.7,r,197.7,r-3.6,.12,'yellow');
}

const silver=0xb0b6b6,black=0x2b3639,white=0xf5f4ed,blue=0x1868a3,amber=0xe6ae39;
export function c5West(kit){
  const {nearby,key,panel,tree,beam,P}=kit;
  if(!nearby.has(key(...at(0,0)))&&!nearby.has(key(...at(264,0))))return;
  const {scooter,car}=parkedVehicles(kit);
  const along=(a,b,r,y,h,w,c)=>panel(at(a,r),at(b,r),y,h,w,c);
  const across=(s,l,r,y,h,w,c)=>panel(at(s,l),at(s,r),y,h,w,c);
  const rod=(s,r,y,t,q,h,w,c)=>beam(P(at(s,r),y),P(at(t,q),h),w,c);
  const post=(s,r,height,radius,c)=>rod(s,r,.067,s,r,height,radius,c);
  // C5 platform approach, low fence, equipment cabinets and wayfinding pylon.
  for(let s=-36;s<-21;s+=2)post(s,-2.22,1.07,.042,white);
  for(const h of [.22,1.05])along(-36,-22,-2.22,h,.053,.062,white);
  for(let i=0;i<59;i++)post(-35.89+i*.236,-2.22,1.02,.0175,silver);
  for(const s of [-27,-29]){
    across(s,-.51,.74,.84,1.52,.75,0xbfc7bc);
    across(s,-.56,.8,1.625,.064,.82,0x879187);
    for(let j=0;j<5;j++)across(s+.38,-.3,.52,1.34-j*.066,.024,.02,black);
  }
  // Set the end marker against the fence, leaving sight down both platforms.
  across(-19.84,-2.18,-1.46,1.94,3.75,.32,silver);
  across(-19.84,-2.19,-1.45,3.64,.61,.35,0x277e78);
  across(-19.65,-2.13,-1.51,2.15,2.23,.061,white);
  for(let i=0;i<4;i++)across(-19.61,-2.01,-1.63,1.53-i*.095,.027,.03,black);
  wayfinding(kit,at(-19.59,-1.82),at(-18,-1.82),2.45,.48,1.5,'夢時代',true);
  for(const [l,r] of [[-2.8,2.1],[4.4,9.3]]){
    across(-51.17,l,r,3.37,.22,.18,0x87938f);
    across(-51.15,l+.36,r-.36,3.22,.084,.106,0x377a6b);
  }
  // Recessed grates at the corners of the west crossing.
  for(const [s,r] of [[1.1,-4.82],[-16.07,-12.48],[1.08,-25.8]]){
    across(s,r-.55,r+.55,.086,.03,.49,0x43494a);
    for(let j=0;j<=13;j++)along(s-.23,s+.23,r-.52+.08*j,.105,.018,.034,0x828282);
  }
  // Parking sign, pay machine and cast kerb. Lettering is modelled on both
  // faces to stay legible on the way back, without an extra texture.
  along(-124,-22,-14.9,.17,.18,.28,0x939792);
  post(-24.6,-13.55,3.69,.12,0x216e5c);
  across(-24.6,-14.21,-12.89,3.89,1.46,.15,blue);
  for(const face of [-1,1]){
    const s=-24.6+.09*face;
    const glyph=(l,r,y,h)=>across(s,-13.55-face*l,-13.55-face*r,y,h,.03,white);
    glyph(-.29,-.15,3.9,1.03);
    for(const y of [3.88,4.34])glyph(-.23,.2,y,.136);
    glyph(.19,.33,4.11,.43);
  }
  across(-30,-13.54,-12.66,1.08,1.97,.56,0x346d6d);
  across(-30,-13.74,-12.46,2.11,.157,1.01,blue);
  across(-29.7,-13.4,-12.8,1.34,.46,.07,black);
  across(-29.7,-13.27,-12.94,.87,.08,.07,silver);
  for(const s of [-22,-79]){
    post(s,-10.5,3.15,.061,silver);
    across(s,-10.96,-10.04,2.97,.97,.103,blue);
    across(s+.062,-10.58,-10.42,2.94,.65,.033,white);
    for(const d of [-1,1])rod(s+.07,-10.5,3.3,s+.07,-10.5+.26*d,3.02,.075,white);
  }
  for(let i=0;i<22;i++)if(i%7!==3&&i%9!==1){
    scooter((x,z)=>at(-26.49-i*.95+z,-16.2+x),.074,i);
  }
  spaces.forEach((r,i)=>{
    for(let n=0;n<30;n++){
      if((n*11+i*13)%23>12-i)continue;
      car((x,z)=>at(-27.32-n*2.64+z,r+(i%2?x:-x)),n+5*i,.074);
    }
  });
  for(const r of [-19.14,-38.14,-57.14,-76]){
    for(let s=-29;s>=-112;s-=16)tree(...at(s,r),.6+.17*Math.sin(s+r),1,.088);
  }
  // Shidai west of the tracks. Planted rows frame the long sightline.
  const palms=streetPalms(kit,'時代大道西段');
  for(const side of [-1,1]){
    const s=side>0?3.12:-18.06;
    for(let i=0;i<20;i++){
      const r=-31-i*9.3;
      if(i%8===4||i%8===5)palms.add(at(s,r),4.6+.65*Math.cos(i));
      else tree(...at(s,r),.77+.18*Math.sin(i),1.04,.1);
      tree(...at(s+side*4.37,r+2),.57+.16*Math.cos(i+side),1,.074);
      if(i%4!==0)continue;
      post(s,r+3.87,8.78,.115,0x808f91);
      for(const sign of [-1,1]){
        const offset=sign*1.81;
        rod(s,r+3.87,7.54,s-side*1.9,r+3.87+offset,8.96,.056,silver);
        along(s-side*2.54,s-side*1.55,r+3.87+offset,8.93,.156,.4,0x535e5e);
      }
    }
  }
  palms.finish();
  for(const r of [-36,-56,-76,-96]){
    along(-8.11,-6.69,r,.194,.25,19.9,0x92978c);
    along(-7.94,-6.86,r,.396,.32,19.78,0x597441);
  }
  for(const r of [-23,-21,-19,-17]){
    post(-7.4,r,.78,.076,amber);
    rod(-7.4,r,.51,-7.4,r,.62,.079,black);
  }
  field(kit,along,across,rod,post);
}

// Keep the lawn open north of the short decorated enclosure. The longer
// boundaries are low, see-through wire, with port structures beyond.
function field({tree},along,across,rod,post){
  for(const [a,b,r] of [[86,189,-46],[205,320,-67]]){
    for(let s=a;s<=b;s+=6)post(s,r,1.36,.045,0x667269);
    for(const y of [.44,.93,1.32])along(a,b,r,y,.025,.027,0x697568);
  }
  for(let i=0;i<23;i++){
    const s=12.1+i*3.16,r=-45.87;
    const color=[0xf1cb75,0x278f98,0xedecdf,0x4686a4,0xb65754][i%5];
    const y=i%2?.4:2.4;
    rod(s,r,y,s+1.55,r,2.8-y,.11,color);
    rod(s+1.55,r,2.8-y,s+3.11,r,y,.11,color);
  }
  for(let i=0;i<32;i++){
    const s=29+10*i,r=-83-29*Math.cos(.74*i);
    if(s<187||s>206)tree(...at(s,r),.5+.21*Math.sin(i*3.85),1.25,.083);
  }
  for(let i=0;i<20;i++){
    const s=40+14*i;
    tree(...at(s,-151+4*Math.cos(i)),.94+.31*Math.sin(i*.91),1,.13);
  }
  for(const [s,r,w,h,c] of [[15,-160,40,7,0xadbcbd],[62,-185,33,9,0xa6aea5],
    [121,-172,71,7,0x939f9e],[218,-179,63,9,0xbc9567],[294,-164,74,8,0xadbabe]]){
    along(s-w/2,s+w/2,r,h/2,h,22,c);
    along(s-w/2-.3,s+w/2+.3,r,h,.6,23,0x708996);
    along(s-w/2,s+w/2,r+11,h*.74,1.32,.19,0x486270);
    for(let u=s-w/2;u<s+w/2;u+=7)along(u,u+.24,r+11,h*.5,h,.27,silver);
  }
  for(const s of [84,93,101,107]){
    post(s,-137,8.5,2.94,0xc5c5be);
    rod(s,-137,8.29,s,-137,8.52,3.02,0x5a8995);
    rod(s,-137,8.52,s,-137,9.47,.33,black);
  }
  for(const h of [4.63,5.24])rod(114,-135,h,178,-135,h,.28,0x4f8c9b);
  for(let s=115;s<180;s+=10)post(s,-135,5.87,.15,0x786e61);
  // Distant lattice boom and counterweight, not a permanent closure.
  const rust=0xb8793c;
  for(const s of [235,238])post(s,-155,22,.35,rust);
  for(let i=0;i<8;i++){
    const h=2.68*i;
    rod(235,-155,h,238,-155,h+2.68,.128,rust);
    rod(238,-155,h,235,-155,h+2.68,.128,rust);
  }
  along(229,244,-155,22.4,2.03,3.5,rust);
  along(230,234,-155,24.2,2.44,3,0x68716a);
  rod(236,-155,23,236,-155,31,.18,black);
  rod(230,-155,23,236,-155,31,.052,black);
  rod(236,-155,31,273,-149,35,.056,black);
  for(const h of [22,23.55])rod(240,-155,h,273,-149,h+11,.156,rust);
  for(let n=0;n<22;n++){
    const bottom=22+n*.5;
    rod(240+n*1.5,-155+n*6/22,bottom+(n%2)*1.55,241.5+n*1.5,-155+(n+1)*6/22,bottom+.5+((n+1)%2)*1.55,.093,rust);
  }
  rod(272,-149,33,272,-149,17,.063,black);
  // Low blocks at the east lip of the loading entrance, beyond the rails.
  for(let i=0;i<12;i++){
    const s=192.5+i*.84;
    along(s,s+.81,13.32,.28,.44,.36,i%2?amber:black);
  }
}
