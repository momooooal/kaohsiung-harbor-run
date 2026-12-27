import streets from '../data/route-streets.js';

// Local survey metres, x east / z south. Every façade uses an edge of the
// original shell. Only the trim projects beyond it. No changes to course,
// clearance, doors, or the geometry shared with the other routes.
const axis=([x,z],[xx,zz])=>{
  const length=Math.hypot(xx-x,zz-z),u=(xx-x)/length,v=(zz-z)/length;
  const at=(s,q=0)=>[x+u*s-v*q,z+v*s+u*q];
  return {at,length};
};
const site=(x,z)=>streets.buildings.find(([,r])=>r[0][0]===x&&r[0][1]===z);
const farEastern=site(1437.5,-352.7),cozzi=site(1546.9,-336.6);
const xinguangTower=site(1347.6,-123.9);
const alloy=0xc5cdca,stone=0xe7e7e0,trim=0x394b50,bronze=0xa3855f;
const street=axis([1175.4,-1261.6],[1226.6,-1120.4]).at;
const back=axis([1528.4399,-195.4405],[1456.1368,-172.8807]).at;

export function centralShoppingDetail({nearby,key,group,panel,beam,P,tree}){
  const near=(x,z)=>nearby.has(key(x,z));
  const face=at=>(a,b,q,y,h,d,c)=>panel(at(a,q),at(b,q),y,h,d,c);
  const rod=(a,y,b,h,r,c)=>beam(P(a,y),P(b,h),r,c);
  const post=(p,y,h,r,c)=>rod(p,y,p,h,r,c);
  // Only legible permanent names. No advertisements or street-view textures.
  function label(at,d,q,y,w,h,title,fg,bg){
    if(typeof document==='undefined')return;
    const [x,z]=at(d,q),[a,b]=at(d,q+Math.sign(q));
    const canvas=document.createElement('canvas');
    canvas.height=128;canvas.width=Math.ceil(128*w/h);
    const ctx=canvas.getContext('2d');if(!ctx)return;
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);}
    ctx.fillStyle=fg;ctx.font='bold 99px sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(title,canvas.width/2,68,canvas.width*.95);
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const material=new THREE.MeshBasicMaterial({map,alphaTest:.45});
    material.addEventListener('dispose',()=>map.dispose());
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);
    mesh.position.set(x,y,z);mesh.name=title;mesh.rotation.y=Math.atan2(a-x,b-z);
    group(x,z).add(mesh);
  }

  // Far Eastern, as seen from the Sanduo crossing and from the west sidewalk.
  // Keihan/KMRT city guide photo, www.keihan.co.jp/recommend/kaohsiungmetro_keihan_tw/
  // and journey.tw/hotel-cozzi-kaohsiung/ show the two opposing corners.
  // Follow all ten facets of the bow, including the return behind exit 2.
  if(farEastern&&near(...farEastern[1][0])){
    const [h,ring]=farEastern;
    for(let i=5;i<ring.length-1;i++){
      const {at,length:w}=axis(ring[i],ring[i+1]),band=face(at);
      const bow=i>=6,glass=bow?[0x347c7a,0x498989,0x548f8e,0x377377][i%4]:0xd5d6d2;
      band(-.07,w+.07,.22,5.32,10.52,.23,0x587172);
      if(bow){
        post(at(.26,.43),.09,10.62,.358,0x9ba19f);
        post(at(.26,.43),.1,.44,.409,trim);
      }
      band(-.07,w+.07,.29,11.63,2.37,.38,alloy);
      band(-.05,w+.05,.21,25.15,24.85,.26,glass);
      band(-.06,w+.06,.2,(h+37.55)/2,h-37.55,.31,stone);
      // Display bays behind the lower canopy. Keep them within the actual
      // wall, rather than placing objects in the stair or bus-stop aprons.
      const count=Math.ceil(w/4.2);
      for(let j=0;j<count;j++){
        const d=j*w/count;
        band(d,d+.14,.384,5.29,10.47,.17,0x9da7a4);
        band(d+.24,d+w/count-.11,.378,1.83,3.12,.067,0x364d50);
        band(d+w/count*.48,d+w/count*.51,.441,1.86,3.25,.079,alloy);
      }
      band(0,w,.51,3.54,.14,.53,trim);
      band(0,w,.46,4.12,.08,.21,alloy);
      band(-.18,w+.18,.81,4.67,.19,1.44,0xc1c8c4);
      band(0,w,1.52,4.60,.09,.07,0x686f70);
      if(bow){
        band(-.21,.22,.474,25.10,24.84,.41,alloy);
        band(-.31,.31,.36,5.3,10.46,.52,stone);
        for(let x=1.23;x<w-.2;x+=1.23)
          band(x-.034,x+.034,.36,25.13,24.78,.067,0x385f64);
        for(let k=1;k<=15;k++){
          const major=k%4===0;
          band(-.16,w+.16,major?.44:.37,12.84+1.54*k,major?.35:.06,major?.39:.062,major?alloy:0x426268);
        }
        band(-.35,w+.35,.78,37.62,.44,1.47,stone);
        band(-.15,w+.15,.41,h-6.45,1.35,.16,0x508285);
      }else{
        // Silver-clad flank along Zhongshan with vertical poster strips.
        for(let k=0;k<9;k++)band(0,w,.42,12.96+4.73*k,.28,.44,0x969f9f);
        for(let x=3;x<w;x+=4.33)band(x-.044,x+.044,.382,30.57,35.25,.052,0xb1b8b9);
        [0x60778b,0xa45c60,0xd49857,0x62968a].forEach((ink,j)=>{
          const a=w-28+j*5.68;
          band(a,a+5.16,.69,19.29,15.9,.13,ink);
          for(const y of [11.42,27.16])band(a-.15,a+5.31,.82,y,.16,.13,alloy);
        });
        label(at,w-5.7,.84,h-3.46,9.1,3.1,'大遠百','#af3933');
      }
      band(-.18,w+.18,.51,40.7,.32,.62,alloy);
      band(-.15,w+.15,.43,h-.1,1.03,.69,trim);
      if(i===8)label(at,w*.52,.99,24.14,5.9,5.78,'M','#da5272');
      if(i===7){
        label(at,w*.74,1.03,25.94,4.1,4.41,'e','#f2be3e');
        label(at,w*.53,1.05,22.82,4.2,4.84,'g','#a6c648');
      }
      if(i===6)label(at,w*.64,1,24.3,4.97,5.42,'A','#e54c49');
      if(i===9)label(at,w*.54,.84,4.01,4.82,.97,'大遠百','#b33e35','#f1f0df');
    }
  }

  // R8 / exit 2, add to sanduo-station-shell rather than enclosing its steps.
  // www.krtc.com.tw/Guide/station_info?n=R8 and the actual stair view at
  // www.seiwainc.com.tw/map/booth/ce523ebrot70wpo (arch, fascia and rails).
  if(near(1492,-367)){
    const {at}=axis([1492.35,-367],[1498.85,-345.95]);
    const end=(s,q)=>at(q,s),cross=face(end);
    cross(-2.72,2.72,19.07,3.25,.67,.127,0x494a47);
    label(end,0,19.153,3.25,5.24,.589,'R8   三多商圈站    2','#28353b','#eeeae2');
    const arch=t=>[end(3.26*Math.cos(t),19.05),3.65+.83*Math.sin(t)];
    for(let j=0;j<16;j++){
      const [a,y]=arch(Math.PI*j/16),[b,h]=arch(Math.PI*(j+1)/16);
      rod(a,y,b,h,.094,alloy);
    }
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const d=21.93-i*.47;
        post(at(d,3.07*s),.19+i*.136,1.055+i*.136,.026,alloy);
      }
      rod(at(21.95,3.07*s),.73,at(19.69,3.07*s),1.4,.034,alloy);
      const jamb=at(19.03,2.72*s);
      post(jamb,.76,3.65,.085,alloy);
      for(let j=0;j<3;j++)post(at(18.85,2.72*s),1.1+j*.415,1.21+j*.415,.09,0xd7b55f);
    }
    for(const d of [17.61,16.05,14.23])cross(-2.7,2.7,d,1.63+d*.117,.09,.18,0xf5ecc8);
    cross(-2.7,2.7,19.52,.767,.015,.25,0xd5b56a);
  }

  // The tower opposite has a green glazed chamfer with darker metal wings.
  // Use the captured footprints, including the perpendicular return on
  // Sanduo. Leave the pavement and the existing station entrances alone.
  if(cozzi&&near(...cozzi[1][0])){
    const [h,ring]=cozzi;
    for(const i of [3,4,5,6]){
      const {at,length:w}=axis(ring[i],ring[i+1]),band=face(at);
      const glass=i===4||i===5;
      band(-.06,w+.06,.22,h*.5,h-.14,.26,glass?0x41827f:0x476970);
      band(-.17,.26,.37,h*.5,h,.47,glass?0x839899:0x3f4e59);
      for(let y=4.4;y<h-1;y+=3.78)
        band(-.1,w+.1,.38,y,glass?.12:.53,.22,glass?0x5a918d:0x788884);
      for(let x=2.24;x<w;x+=2.24)
        band(x,x+.102,.389,h*.5,h,.125,glass?0x6fa39d:0x374448);
      if(i===6){
        band(12.6,w-3.7,.58,4.15,1.16,.34,0xb83432);
        for(let j=13;j<w-3.7;j+=5.81)band(j,j+.13,.66,1.8,3.37,.13,alloy);
      }
      band(-.17,w+.17,.58,5.46,.38,1.19,alloy);
      band(-.16,w+.16,.47,h-.72,1.39,.64,trim);
    }
  }

  // Zhongshan service stations and arcades. Register each addition to an
  // existing column or bay in zhongshan-boulevard, including the opposite
  // frontage visible from the side streets. June 2026 reference sequence
  // Gwr9O9ymOh8wx5mmSFbAYg / Jmz7Fl_qsC3R_dDU5vF02w / o4NavDpM3mLZEvKjGcNPFw.
  if(near(...street(176,0))){
    const band=face(street);
    for(const [s,q] of [[-58,12],[-58,19.1],[-51,12],[-51,19.1],[192,12],[192,21],[197,12],[197,21]]){
      if(s>0){
        band(s-1.54,s+1.54,q,.17,.22,1.21,0x65747a);
        band(s+.36,s+1.34,q,.94,1.31,.74,0x345c88);
        band(s+.4,s+1.29,q,1.67,.53,.63,stone);
      }
      band(s+.49,s+1.21,q-.328,1.72,.235,.057,0x304545);
      band(s+.47,s+1.24,q-.341,1.49,.063,.042,0xb73e39);
      for(const x of [s+.52,s+.99]){
        rod(street(x,q-.31),1.29,street(x-.09,q-.56),.47,.032,trim);
        rod(street(x-.09,q-.56),.47,street(x+.19,q-.46),1.04,.032,trim);
      }
    }
    for(const [a,b,q] of [[40.1,48.2,7.5],[49.1,61.1,7.28],[63.15,91,7.86],
      [93,104.6,8],[109,152.6,8.12],[213.9,248.1,11.02],[255.3,268.6,11.32],
      [270,290,11.95],[366,396,8.43],[487,504.4,10.64],[-3.1,4.4,-40],[4.8,39.5,-40],
      [40,49,-39.7],[49.6,68,-39.8],[69,85,-40.2],[295,341,-41]]){
      const side=Math.sign(q),front=q+side*2.23;
      band(a,b,front,2.82,.07,.073,alloy);
      band(a,b,front,.29,.12,.141,0x777b77);
      for(let j=a+1.36;j<b-1;j+=3.35){
        band(j,j+.08,front,1.57,2.63,.083,alloy);
        band(j+.16,j+.2,front-side*.07,1.21,.5,.072,bronze);
        band(j-.74,j+.74,q+side*1.32,4.03,.087,.31,0xffe6b3);
      }
    }
    // Blade ends and grout bands at the parking edges. No parked vehicles
    // or work hoardings treated as permanent obstacles on either sidewalk.
    for(const [a,b] of [[-44.8,-19.7],[300,344]]){
      for(let s=a+2.34;s<b-.5;s+=2.6){
        band(s-.88,s+.88,13.91,.138,.14,.19,0x45484a);
        for(const t of [s-.64,s+.47])band(t,t+.17,13.91,.218,.035,.195,0xe5ba68);
      }
    }
    // Detail the existing timetable frame on its road-facing side.
    for(const x of [309,312.15,315.3]){
      band(x-.23,x+.23,-1.79,2.84,.083,.29,0xf4ecd2);
    }
    band(311.47,313.74,-1.15,2.26,.19,.028,0x428572);
    for(let j=0;j<5;j++)band(311.65,313.59,-1.15,1.39+j*.14,.028,.031,0x819898);
    // Lamp bases follow the opposite (eastern) curb, outside all crossings.
    for(const s of [-85,-53,15,56,102,139,198,231,269,303,334,385,420,459,489]){
      const foot=street(s,-34.24);
      post(foot,.08,8.82,.093,alloy);
      post(foot,.08,.63,.147,0x767d7d);
      rod(foot,8.77,street(s,-33.28),9.83,.066,alloy);
      rod(street(s,-33.28),9.83,street(s,-31.95),10.14,.055,alloy);
      panel(street(s,-31.95),street(s,-31.19),10.15,.16,.34,trim);
    }
  }

  // Wufu lot: the planting runs stop at the driveway and the rail returns
  // around each end, leaving the existing through walk along Zhongshan.
  if(near(1123,-1405)){
    const at=axis([1110.89,-1439.46],[1169.47,-1286.75]).at;
    for(const [a,b] of [[24,37],[39,44],[57,65]]){
      for(const q of [1.84,2.52])panel(at(a,q),at(b,q),.118,.074,.064,alloy);
      for(const d of [a,b])panel(at(d,1.84),at(d,2.52),.118,.074,.07,alloy);
    }
    for(const d of [23.23,44.6,55.65,64.9]){
      const a=at(d,5.61),b=at(d,6.54);
      rod(a,.92,b,.92,.034,trim);
      post(b,.06,.938,.042,trim);
    }
  }

  // Xingzhong approach: the red mesh is cladding on the two existing
  // ventilation structures. Do not extrude new buildings over the stairs.
  if(near(1444,-520)){
    for(const [a,b] of [[[1439.1,-520.9],[1443.6,-507]],[[1473.6,-539.6],[1478.5,-525]]]){
      const {at,length:w}=axis(a,b),band=face(at);
      band(0,w,.24,1.31,2.42,.17,trim);
      for(let j=0;j<17;j++)band(0,w,.35,.16+j*.145,.035,.065,0x99a19c);
      for(let j=0;j<=8;j++)band(j*w/8-.049,j*w/8+.049,.463,1.31,2.41,.21,0x9b4736);
      for(const y of [.15,1.33,2.5])band(0,w,.44,y,.097,.17,0xa04738);
    }
    const verge=axis([1419.2,-587.3],[1440.3,-526.1]).at;
    for(const s of [9.5,20.3,41.2,51.9])tree(...verge(s,-3.37),1.03,.99);
    const lamp=verge(31.2,-3.48);
    post(lamp,.08,7.25,.103,alloy);
    for(const s of [-1,1]){
      const tip=verge(31.2+s*1.36,-3.48);
      rod(lamp,6.06,tip,7.42,.069,alloy);
      rod(lamp,7.25,tip,7.42,.047,alloy);
      rod(tip,7.32,tip,7.52,.22,stone);
    }
  }

  // Siwei to Xingzhong: recessed bay and joinery on the existing bus stop.
  if(near(1362,-736)){
    const at=axis([1362.3,-735.8],[1409.5,-612.1]).at;
    for(const d of [98.8,104.35]){
      for(const side of [1.98,3.64])post(at(d,-side),.11,.35,.115,0x7f8783);
      for(const i of [0,1,2])panel(at(d,-2.03),at(d,-3.59),.52+i*.82,.062,.132,alloy);
    }
    for(const q of [2.15,2.97,3.43])panel(at(98.6,-q),at(104.55,-q),2.627,.088,.089,0x808a86);
    for(let i=0;i<5;i++)panel(at(99.32,-2-i*.095),at(103.68,-2-i*.095),.625,.034,.074,0xa57356);
  }

  // YouBike docking area on the northwest corner of Xinguang and Zhongshan
  // at R8. Model the permanent docking heads only, not bike availability.
  if(near(1522,-250)){
    const at=axis([1522.6,-251.2],[1532.3,-223.1]).at;
    for(let i=0;i<16;i++){
      const d=i*1.09+3.6,p=at(d,3.03);
      post(p,.06,.85,.093,0x6d7b80);
      post(p,.72,.81,.102,0xefb132);
      panel(at(d,2.84),at(d,3.14),.89,.15,.145,0x40474a);
      panel(at(d,2.91),at(d,3.12),.98,.052,.135,0xe08a33);
    }
  }

  // Xinguang, turning away from Zhongshan. Keep the corner shops, shutter
  // openings and existing stone arch. Match the exposed awning undersides
  // and the gaps between the planted strips instead of spanning a driveway.
  if(near(1456,-173)){
    const band=face(back);
    // Light-coloured diagonal frames in the central planted strip. Match
    // the alignment of the tree row, not the different shopfront bearing.
    const lane=axis([1453.8,-179.8],[1539.7,-209.6]).at;
    for(const d of [14,31.6,49.2,66.8]){
      for(const sign of [-1,1]){
        const a=lane(d-1.48,sign*.34),b=lane(d+1.41,sign*.34),c=lane(d+.46,sign*.16);
        rod(a,.15,c,2.63,.068,stone);
        rod(c,2.63,b,.15,.068,stone);
        rod(a,.14,b,.14,.072,stone);
      }
      rod(lane(d+.46,-.16),2.63,lane(d+.46,.16),2.63,.079,alloy);
    }
    for(const [a,b,d] of [[91,107,6.6],[109,117,7.5],[124,131,9.4],[155,167,8.7],[172,183,8.2]]){
      band(a,b,-d+.54,.56,.84,.068,0x393c39);
      band(a,b,-d,.977,.063,1.17,trim);
    }
    for(const [a,b] of [[.3,5.7],[14.2,23.1],[25,32],[32.2,38.3],[46,51.2],[57.2,63.4]]){
      const f=d=>d<=23.3?6.44+.052*d:4.30+.045*(d-24.7);
      panel(back(a+.25,-f(a)+.49),back(b-.25,-f(b)+.49),3.43,.07,.091,0xffefcd);
      for(const k of [.24,.76]){
        const d=a+k*(b-a);
        panel(back(d,-f(d)+.34),back(d,-f(d)+.49),3.15,.49,.045,0x686b63);
      }
    }
    for(const [a,b] of [[12,21],[35,45],[62,71]]){
      band(a,b,2.525,.283,.048,.053,0xc3beb2);
      for(let j=a+.34;j<b-.26;j+=.89)
        band(j-.19,j+.19,3.08,.754+.047*Math.sin(j),.17,.56,j%3<1?0x809454:0x627946);
    }
  }

  // After crossing Zhonghua the view opens onto the north arcade, where
  // the double-height stone piers and shutters are in xinguang-north.
  // Honour its different pavement intercept instead of extending back().
  if(near(1226,-90)){
    const at=(x,b)=>[x,b-.36*x],band=face(at);
    for(const [a,b,n] of [[1156.7,1197.2,7],[1206,1248.3,8]]){
      const span=(b-a)/n;
      for(let j=0;j<n;j++){
        const pier=a+j*span+.29,centre=pier+span*.5-.23;
        for(const y of [.73,1.32,2.69,3.33])
          band(pier-.304,pier+.306,270.35,y,.028,.089,0x6f6252);
        band(centre-1.34,centre+1.34,267.92,2.41,.09,.12,alloy);
        band(centre-.043,centre+.043,267.92,1.32,2.21,.116,alloy);
        for(const x of [centre-.13,centre+.13])
          post(at(x,268.03),.92,1.39,.023,alloy);
      }
      band(a,b,272.65,4.28,.085,.106,0x706254);
      band(a,b,272.67,4.54,.056,.109,0xdbcdb8);
    }
    // Horizontal fins under the low white frontage. The loading lane and
    // existing shop signs stay open to the street.
    for(const y of [4.17,4.31,5.33,5.49])band(1252,1282,267.216,y,.058,.054,0xabb2ae);
  }

  // IHG's Kaohsiung entrance photograph (intercontinental-kaohsiung-7320489095)
  // shows dark stone, brass screens, a projecting canopy and three sets of
  // doors. Align to the existing recessed hotel frontage on Xinguang Road.
  if(xinguangTower&&near(...xinguangTower[1][0])){
    const [h,ring]=xinguangTower;
    for(const i of [0,3]){
      const {at,length:w}=axis(ring[i+1],ring[i]),band=face(at);
      band(0,w,.23,13.72,20.22,.31,0x393e40);
      band(0,w,.21,(h+23.83)/2,h-23.86,.28,0x58626a);
      for(let j=0;j<w-.4;j+=3.22){
        const end=Math.min(w,j+2.77);
        band(j,j+.38,.53,(h+24)/2,h-24,.51,0xafa897);
        band(j+.56,end,.438,14.53,16.69,.123,0x566064);
        for(let k=j+.7;k<end;k+=.7)band(k,k+.094,.586,14.58,16.77,.135,bronze);
      }
      for(let y=25.2;y<h;y+=3.35)band(0,w,.4,y,.63,.138,0x393f44);
      for(const y of [8.37,15.83,23.66])band(0,w,.54,y,.42,.43,trim);
      if(i!==0)continue;
      // Three brass-framed entry bays, open approach under the marquee.
      for(const center of [24.2,29.5,34.8]){
        band(center-2.55,center+2.55,.83,5.86,3.65,.32,0x5a4736);
        for(let j=-2.37;j<=2.4;j+=.31)
          band(center+j,center+j+.108,1.04,5.89,3.43,.18,0xb99866);
        for(const offset of [-2.56,-.63,.63,2.56])
          band(center+offset-.069,center+offset+.069,.735,2.02,3.76,.22,bronze);
        band(center-2.18,center+2.18,2.21,7.89,.088,2.65,0xffedbd);
      }
      for(const j of [20.95,26.48,32.13,37.89])band(j,j+.16,.79,4.09,7.77,.42,bronze);
      for(const y of [10.95,13.25,14.17,17.45,20.12,21.28]){
        band(0,w,.607,y,.122,.13,bronze);
      }
      band(20.92,38.07,2.22,8.22,.56,4.39,0xb3c1b4);
      band(20.89,38.13,4.43,8.36,.09,.096,0xf2dca4);
      label(at,29.5,.94,9.64,15.02,1.48,'INTERCONTINENTAL','#f7dca1');
    }
  }
}
