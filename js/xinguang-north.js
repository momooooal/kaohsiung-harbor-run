// North frontage of Xinguang, from Zhonghua 4th Rd to Chenggong 2nd Rd.
// x is projected east, b = z + .36*x is the intercept along the block.
// Use the local pavement/roof survey as the reference, not the position of
// the Street View car. The walking captures are offset from the road map.
const at=(x,b)=>[x,b-.36*x];
const bases=new Map([
  // roof key, [soffit height, recessed shop line, optional fascia limit]
  ['1209,-155',[4.6,267.5,272.1]],['1160,-138',[4.6,267.5,272.1]],
  ['1119,-132',[5.2,266]],['1100,-122',[7.1,262.1]],
  ['1017,-116',[5.5,270.5]],['955,-69',[5,269.6]]
]);
export const northBase=points=>bases.get(points[0].map(Math.round).join());

// 2026-06 eastern loading bays. Continue on the landward side of the
// motorbike spaces and pass the piers on their street side. The median
// breaks are driveways, not additional turns in the run.
export const northWalk=[
  [1285,273.6],[1274,273.3],[1259,273.2],[1250,272.8],[1245,272.4],
  [1208,272.7],[1201,272.9],[1160,273],[1155,273.3],[1132,273.7],
  [1125,273.8],[1119.8,273.13],[1110.2,274.27],[1100,275.5],
  [1096.9,276.78],[1050,277.1],[1028.9,277.304],[981.3,278.168],
  [958.6,278.1],[955.6,277.54],[953.2,277.152]
].map(([x,b])=>at(x,b));

const dividers=[[962,981],[986,1026],[1035,1041],[1129,1153],[1162,1198],[1208,1245],[1256,1280]];
const bayEdges=[[962,977],[990,1024],[1126,1154],[1161,1197],[1209,1244]];
export function northPaving(quad){
  function band(l,r,a,b,key,h=.083){
    quad(at(l,a),at(l,b),at(r,a),at(r,b),h,key);
  }
  // Keep the zebra across Ziqiang as a road surface. Continue the
  // rectangular pavers across minor alleys, with separate parking aprons.
  for(const [l,r,a,b,key] of [
    [950,979,269,281,'xinguangPavers'],[979,1027,270,281,'northSlate'],
    [1027,1035,266,282,'road'],[1035,1045,265,281,'showcasePavers'],
    [1045,1099,266,281,'showcasePavers'],[1099,1102,269,279,'showcasePavers'],
    [1118,1155,266,279,'northSlate'],[1155,1161,268,279,'northSlate'],
    [1161,1201,267,278,'xinguangGranite'],[1201,1208,266,279,'northSlate'],
    [1208,1249,267,278,'retailConcrete'],[1249,1257,262,279,'westShoreTiles'],
    [1257,1288,266,277,'northSlate']
  ])band(l,r,a,b,key);
  // Grey modular walk, tower forecourt and a different, raised lobby
  // behind it. The two paved cuts here are outside the stair footprint.
  for(const [l,r] of [[955,979],[990,1026],[1036,1098],[1122,1153],[1162,1200],[1209,1245],[1258,1284]]){
    const c=l<1100?278:273;
    for(let x=l+1;x<r;x+=3.6)band(x,x+.11,c-2.18,c+1.93,'retailSidewalk',.086);
    band(l,r,c+1.93,c+2.17,'retailConcrete',.087);
  }
  for(const [l,r] of bayEdges){
    const b=l<1100?280.4:276.2;
    band(l,r,b,283.3,'road');
    band(l,r,b,b+.11,'line',.089);
    band(l,r,283.15,283.27,'line',.089);
    for(let x=l;x<r-.3;x+=(l===1209?8:1.23))band(x,x+.06,b,283.2,'line',.088);
  }
  for(const [l,r] of dividers){
    band(l,r,288.6,291.1,'grass');
    band(l,r,288.35,288.58,'slabs');
  }
  // Yellow keep-clear boxes at the parking gate and side entrances.
  for(const [l,r,b] of [[1027,1035,272],[1155,1161,279],[1200,1207,279],[1249,1256,276]]){
    const f=(u,v)=>at(l+u*(r-l),b+v*6);
    for(const i of [0,1]){
      band(l,r,b+i*6,b+i*6+.13,'yellow',.089);
      band(i?r-.11:l,i?r:l+.11,b,b+6,'yellow',.089);
      const edge=t=>i?1-t:t;
      for(const j of [-.5,0,.5]){
        const a=Math.max(0,-j),d=Math.min(1,1-j);
        quad(f(a,edge(a+j)),f(a+.021,edge(a+j)),f(d,edge(d+j)),f(d+.021,edge(d+j)),.089,'yellow');
      }
    }
  }
}

export function northFrontage({group,panel,beam,P,tree}){
  const face=(l,r,b,y,h,w,t)=>panel(at(l,b),at(r,b),y,h,w,t);
  const post=(x,b,h,w,t,y=0)=>face(x-w*.47,x+w*.47,b,y+h/2,h,w,t);
  const sign=(x,b,y,w,h,str,bg,fg='#f8f8f4',turn=0)=>{
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=Math.max(72,Math.round(512*h/w));
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+Math.round(canvas.height*.68)+'px "Microsoft JhengHei",sans-serif';
    ctx.fillText(str,256,canvas.height*.53,480);
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));
    mesh.position.copy(P(at(x,b),y));mesh.rotation.y=Math.atan(.36)+turn;
    mesh.material.addEventListener('dispose',()=>map.dispose());
    group(...at(x,b)).add(mesh);
  };
  function windowBay(l,r,b,h,col){
    face(l,r,b,h/2,h,.12,col);
    face(l,r,b+.08,.23,.3,.16,0x555251);
    face(l,r,b+.08,h-.55,.09,.18,0xa5a7a3);
    const n=Math.ceil((r-l)/1.53);
    for(let i=0;i<=n;i++)post(l+(r-l)*i/n,b+.07,h,.082,0xaaa8a0);
  }
  for(const [l,r] of dividers){
    const a=l+.35,b=r-.35;
    for(const s of [288.61,291.07])face(l,r,s,.161,.19,.2,0x8c8881);
    for(let x=a;x<b;x+=6.8){
      face(x,Math.min(x+6,b),289.87,.34,.45,1.83,0x47702e);
      face(x,Math.min(x+6,b),289.87,.56,.11,1.85,0x76943b);
    }
  }
  for(const x of [965,987,998,1017,1035,1048,1131,1150,1166,1184,1195,1218,1232,1259,1275]){
    const p=at(x,289.8);
    tree(...p,.98+Math.sin(x)*.14);
  }
  for(const x of [960,989,1001,1014,1026,1037,1048,1064,1088,1097,1127,1140,1157,1176,1197,1210,1236,1257,1268,1280]){
    const b=x<1100?279.56:275.02;
    face(x-.36,x+.36,b,.098,.02,.43,0x43494a);
    for(let j=-3;j<=3;j++)face(x+j*.087-.016,x+j*.087+.016,b,.112,.01,.39,0x919898);
  }
  // Short planters on the curb side of the walking band. Keep breaks
  // between the parking areas and on both sides of each access.
  for(const [l,r,b] of [[963,971,280.92],[992,996,281],[1017,1023,281],[1125,1128,276.6],
    [1151,1154,276.7],[1209,1213,276.82],[1265,1282,276.41]]){
    face(l,r,b,.18,.2,1.07,0x9a9890);
    face(l+.1,r-.1,b,.42,.5,.97,0x587335);
    face(l+.11,r-.12,b,.664,.08,.98,0x78953b);
  }
  const hydrant=at(1024,279.35);
  beam(P(hydrant,.12),P(hydrant,.84),.115,0xb32d21);
  beam(P(hydrant,.69),P(hydrant,.77),.19,0x9e3027);
  // The signals face the roadway, with street name boards read from
  // the westbound approach. Corner bollards stop before the zebra.
  for(const [x,b,title] of [[964,290,'成功二路'],[1130,290,'自強三路']]){
    const p=at(x,b),q=at(x-2.48,b-6.12);
    beam(P(p,.1),P(p,7.03),.118,0x939998);
    beam(P(p,5.66),P(q,5.66),.092,0x969c98);
    panel(q,at(x-1.33,b-3.31),5.38,.69,.27,0x14524a);
    sign(x-1.78,b-4.65,5.34,2.69,.56,title,'#14524a','#fff',Math.PI/2);
    for(const dx of [-1,1])beam(P(p,6.13),P(at(x+dx*1.4,b),7.16),.065,0xaaaead);
  }
  // Double-height stone piers at No. 36, then the smaller commercial
  // bays to the west. Retain the recessed window line from the south view.
  for(const [a,b,n] of [[1156.7,1197.2,7],[1206,1248.3,8]]){
    face(a,b,270,4.42,.24,5.4,0xaea798);
    for(let i=0;i<n;i++){
      const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n;
      windowBay(l,r,267.74,3.63,i%3?0x547582:0x324953);
      face(l,r,268,3.95,.69,.46,i%2?0x918472:0x695644);
      const stone=a>1200?0xab8d79:0x9c776a;
      post(l+.29,270,4.45,.63,stone);
      post(l+.29,270,.67,.72,0x625e55);
      face(l+1,r-.8,271.6,4.27,.08,.21,0xfff3d6);
      for(const y of [1.4,3.25])post(l+.29,270,.03,.66,0x7b685e,y);
    }
  }
  // Set back low white aquarium frontage and adjoining ramp mouth.
  face(1252,1282,267,4.8,1.53,.4,0xefefe8);
  face(1252,1282,266,4,.25,3.2,0x7e8585);
  for(const x of [1252,1256,1260,1264,1268,1272,1276,1281])post(x,267,4,.25,0xb2b4b3);
  windowBay(1264,1281,265.6,3.94,0x506266);
  for(const x of [1268,1273,1277])post(x,265.82,3.45,.32,0xb3c333);
  sign(1272,267.23,4.76,10,1.23,'NORTH KAOHSIUNG','#fafafa','#23427e');
  sign(1245.4,268.36,3.88,4.6,.76,'兆豐證券','#9a2446');
  for(const [x,w,h] of [[1184,8,3.1],[1194,4,2.8]]){
    face(x-w/2,x+w/2,269,h,.12,2.33,0xaac3a6);
    for(let k=-w/2;k<=w/2;k+=1.3)panel(at(x+k,267.9),at(x+k+.68,270.18),h+.06,.08,.064,0x675647);
  }
  face(1174,1179,268.4,3.22,1.42,.53,0x9b968a);
  for(let j=0;j<9;j++){
    const a=(j/9)*Math.PI,c=((j+1)/9)*Math.PI;
    beam(P(at(1176.5+2.36*Math.cos(a),269.3),3.23+1.05*Math.sin(a)),
      P(at(1176.5+2.36*Math.cos(c),269.3),3.23+1.05*Math.sin(c)),.069,0xe3ded3);
  }
  sign(1170.6,268.35,3.61,4.37,.73,'中信房屋','#b53327');
  // The 7-ELEVEN wraps the corner. Leave the path crossing the alley open.
  windowBay(1119,1152,266.25,4.89,0x455f65);
  for(const x of [1119.6,1125,1131,1138,1144,1151])post(x,269,5.2,.79,0x9a7769);
  face(1119,1152,269,5.07,.22,5.5,0x927969);
  face(1119,1131,269.89,3.68,1.2,.25,0xf5f5ec);
  for(const [y,c] of [[4.11,0xeb7822],[3.37,0xbe4026],[3.2,0x117854]])face(1119,1131,270.08,y,.14,.16,c);
  sign(1125,270.22,3.75,4.1,.55,'7-ELEVEN','#f8f6ed','#127253');
  // The south porte-cochere of 85 Sky Tower overhangs a raised stone
  // apron. Stairs are behind the through pavement, not across the walk.
  windowBay(1036,1099,262.34,6.76,0x423d39);
  for(const [a,b] of [[1036,1049],[1083,1099]]){
    face(a,b,263.1,3.55,7.05,1.22,0xb59e8e);
    for(let j=1;j<7;j++)face(a,b,263.74,j,.032,.08,0x8e786c);
  }
  for(const x of [1038,1049.5,1083,1097])post(x,265.25,7.1,1.75,0xbb9f8b);
  face(1049,1085,266.5,5.26,.22,8.1,0x52433e);
  face(1049,1085,270.91,5.22,.43,.38,0x4a3d3a);
  for(let j=0;j<11;j++){
    const x=1049+j*3.24;
    face(x+.19,x+3.12,267,5.096,.106,6.63,0xc7c9b4);
    panel(at(x,262.8),at(x+2.7,271.24),4.97,.34,.22,0x514641);
  }
  face(1049,1084,267.5,.285,.5,8.52,0xb19b88);
  for(const [a,b] of [[1049,1061],[1071,1084]])face(a,b,272.13,.44,.74,.9,0x9d8472);
  for(let j=0;j<3;j++)face(1061,1071,272.64-j*.44,.14+j*.146,.15,.52,0xb7a698);
  for(const [a,b] of [[1037,1048],[1086,1097]])face(a,b,269,.089,.025,9,0xb39c8b);
  // Parking canopy at the west end, distinct from the adjoining shops.
  for(const x of [1027.37,1034.51])post(x,267.3,3.49,.28,0x888b86);
  face(1027,1035,268.2,3.49,.23,5.72,0x888782);
  sign(1031,271.37,3.53,7.93,.78,'85 Sky Tower   停車場入口','#34393d');
  // Red brick shops and the west corner bank. Keep the gap to the side
  // street and a clear line through the outside of the arcades.
  windowBay(990.9,1026.7,270.82,5.37,0x413c37);
  face(990.9,1026.7,273.27,4.55,1.94,.42,0x884d3e);
  for(let j=0;j<=7;j++){
    const x=991.15+j*4.96;
    post(x,273,5.5,.7,0x8e5547);
    for(let k=1;k<15;k++)post(x,273,.023,.73,0xad8273,k*.23);
  }
  for(const [x,col] of [[993.7,0x805949],[1018.3,0xd8d1bb],[1023.4,0xbfbeaf]]){
    face(x-2.13,x+2.13,273.57,2.88,1.54,.116,col);
    face(x-2.1,x+2.1,272.16,3.64,.11,2.94,0x998676);
  }
  for(let i=0;i<24;i++)face(1008+i*.192,1008.19+i*.192,273.62,2.98,1.8,.09,i%3===0?0xeee6bb:0x548566);
  face(995,995.17,274.24,3.56,1.23,1.73,0x97312a);
  sign(995.23,274.24,3.56,1.53,.93,'陽春麵','#a6352a','#ffdd80',Math.PI/2);
  windowBay(955.2,977.48,269.89,4.93,0x464449);
  for(const x of [956,961,966.1,971.3,976.7]){
    post(x,273,5,.91,0x825b4c);
    for(const y of [1.69,1.86,2.06])post(x,273,.13,1.16,0xa78169,y);
  }
  face(955,977.4,273.66,3.32,1.07,.39,0xede8e1);
  face(955,977.4,273.91,2.84,.12,.14,0x822744);
  sign(962.4,273.99,3.35,8.26,.92,'臺  灣  銀  行','#ede8e1','#762746');
  for(const [x,b] of [[952.15,272],[953.1,274],[954.24,276],[955.8,278.98],[957.73,280.26],[959.92,280.47],[962.15,280.52]]){
    const p=at(x,b);
    beam(P(p,.09),P(p,.75),.178,0x85837b);
    beam(P(p,.59),P(p,.68),.181,0xb14c41);
  }
}
