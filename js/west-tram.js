// Chenggong 2nd Rd runs NNW. Local s increases towards the exhibition centre,
// positive r towards traffic. Neither coordinate is a GPX point number.
export const at=(s,r=0)=>[1514-.3404*s+.9403*r,1620-.9403*s-.3404*r];
// The two C7 roof polygons already have a deck, canopy and station boards
// in mappedTransit. They aren't 8m commercial buildings.
export const c7Canopies=['1109,473','1103,476'];
const axis=[[681,0],[693,-1],[741,-1],[760,-1],[997,0],[1139,-1],
  [1167,0],[1274,1],[1301,2],[1447,4],[1552,4]];
function offset(s){
  const i=axis.findIndex(([d])=>s<=d);
  if(i<1)return i===0?0:4;
  const [a,l]=axis[i-1],[b,r]=axis[i];
  return l+(r-l)*(s-a)/(b-a);
}
const curb=(s,r)=>at(s,offset(s)+r);
export function westTramGround(quad){
  function band(f,a,b,l,r,y,mat){
    quad(f(a,l),f(a,r),f(b,l),f(b,r),y,mat);
  }
  // Retain the mapped transverse crossings and the paved track openings.
  // The old ground here used a single tan walking tile across both tracks.
  const reserves=[[694,734,1.6,12],[763,992,1.8,12.9],[1002,1135,2.3,13.7],
    [1179,1196,4.7,13.1],[1196,1226,5.5,12.1],[1226,1242,4.7,13.1],
    [1248,1270,4.2,14],[1305,1447,4.8,16.4]];
  for(const [a,b,l,r] of reserves)band(at,a,b,l,r,.076,'grass');
  for(const [a,b] of [[736,762],[992,1002],[1135,1179],[1242,1248],[1270,1305]])
    band(at,a,b,2,15,.079,'bridgeLanding');
  band(at,741,758,-28,-3,.074,'road');
  for(const [a,b] of [[741,760],[1139,1167],[1274,1301]]){
    band(curb,a,b,-3.2,2,.081,'road');
  }
  // Main tread between driveways. The two crossing stripes along the
  // direction of travel (near C7) come from route-streets, at y=.084.
  for(const [a,b,mat] of [[680,693,'slabs'],[693,741,'binhaiBrick'],
      [760,858,'binhaiBrick'],[858,992,'xinguangPavers'],[992,1002,'bridgeLanding'],
      [1002,1139,'binhaiBrick'],[1167,1274,'xinguangPavers'],[1301,1447,'binhaiBrick']]){
    for(const [l,r,type] of [[-1.65,-1.45,'slabs'],[-1.45,1.45,mat],[1.45,1.65,'slabs']])
      band(curb,a,b,l,r,.096,type);
    if(b-a<15)continue;
    for(let t=a+3;t<b-1;t+=5.2)band(curb,t,t+.045,-1.44,1.44,.098,'slabs');
    for(let t=a+1;t<b-2;t+=26){
      band(curb,t,t+1,-1.65,-1.37,.101,'road');
      for(let j=0;j<10;j++)band(curb,t+.025+j*.1,t+.075+j*.1,-1.62,-1.40,.104,'slabs');
    }
  }
  for(const [a,b,l,r] of [[693,738,-13,-1.65],[763,854,-17,-1.65],[858,992,-6,-1.65],
    [1005,1137,-6,-1.65],[1169,1271,-6,-1.65],[1304,1447,-6.5,-1.65]])
    band(curb,a,b,l,r,.077,'grass');
  for(const [a,b,l,r] of [[854,991,-51,-6],[1002,1135,-12,-6],[1170,1271,-40,-6],[1305,1447,-45,-6.5]])
    band(curb,a,b,l,r,.066,'quayApron');
  for(const [a,b] of [[858,985],[1054,1134],[1218,1265],[1320,1411]]){
    for(let d=a;d<b;d+=2.62)band(curb,d,d+.08,-11.2,-6.8,.073,'line');
  }
  for(const [a,b] of [[734,738],[763,768],[989,992],[1002,1005],[1135,1139],
    [1167,1170],[1270,1274],[1301,1305]]){
    band(curb,a,b,-3.2,-1.65,.094,'slabs');
    band(curb,a,b,1.65,2.7,.094,'slabs');
  }
}

const silver=0xc1cbca,iron=0x475753,glass=0x527378,trim=0xe7e6d8;
export function westTramObjects({nearby,key,panel,beam,P,tree,group}){
  if(![749,997,1211,1400].some(s=>nearby.has(key(...at(s)))))return;
  const face=(s,t,r,y,h,w,c)=>panel(at(s,r),at(t,r),y,h,w,c);
  const post=(point,h,w,c,y=.08)=>beam(P(point,y),P(point,h),w,c);
  function fence(a,b,r,h,spacing){
    for(const y of [.27,h])face(a,b,r,y,.045,.045,silver);
    const n=Math.ceil((b-a)/spacing);
    for(let j=0;j<=n;j++)post(at(a+(b-a)*j/n,r),h,j%6?.021:.042,silver);
  }
  function verge(a,b,r){
    for(let t=a;t<b;t+=3.7){
      const h=.58+.12*Math.sin(t);
      face(t,Math.min(t+3.69,b),r,h*.5+.12,h,1.32,t%7<3?0x627947:0x506941);
    }
  }
  // C6 north approach, industrial park gate and recessed guard booth.
  for(const s of [683.5,685,687,688.5]){
    face(s,s+1.36,-5,1.04,1.90,.97,0xd6d8cb);
    face(s-.03,s+1.39,-5,2.04,.11,1.07,0xbec3b8);
    for(const y of [1.6,1.69,1.78])face(s+.09,s+1.26,-4.51,y,.05,.04,0x737f78);
  }
  verge(695,734,-5);
  // June 2026, -X7KxZ6XP65XLPHU5JBy8w looking west. The fence
  // turns back into two red wings flanking a separate security booth.
  for(const [a,b] of [[693,733],[766,851],[851,888]]){
    const ed=s=>at(s,-5.35+.006*(s-693));
    for(const [y,h,w,c] of [[.37,.58,.24,0xa6aa98],[.69,.1,.32,0x898e84],
      [1,.045,.06,iron],[1.92,.06,.06,iron]])panel(ed(a),ed(b),y,h,w,c);
    for(let s=a;s<b;s+=.34)post(ed(s),1.94,.021,0x455958,.66);
  }
  for(const [a,b] of [[732,741],[758,768]]){
    const end=a===732?733:766;
    panel(at(end,-5.35+.006*(end-693)),at(end,-7.7),.75,1.4,.26,0x93877d);    face(a,b,-7.7,1.03,1.86,.67,0x954d3a);
    face(a,b,-7.7,2,.14,.89,0xb47651);
    const t=a===732?b:a;
    panel(at(t,-7.7),at(t,-13),.95,1.8,.68,0x8f503b);
  }
  face(745.3,748.2,-10.78,1.8,1.52,.19,glass);
  face(745.1,748.5,-10.5,2.77,.32,1.52,trim);
  face(745.1,748.5,-10.41,4.82,2.38,.88,0x293035);
  face(745.1,748.5,-10.4,6.16,.19,1.45,0xa69480);
  for(const s of [745.4,746.84,748.1])post(at(s,-10.6),2.7,.062,silver);
  for(const [a,b] of [[764,805],[813,850]])verge(a,b,-5.62);
  for(const [a,b,r] of [[783,807,-16.6],[834,841,-16.7]]){
    face(a,b,r,1.85,3.45,.1,0x849390);
    for(let y=.35;y<3.6;y+=.22)face(a,b,r+.08,y,.025,.04,silver);
    for(let s=a;s<=b;s+=3.8)face(s,s+.24,r+.16,2.14,4.12,.44,trim);
  }
  // Screening, visible open bays, horizontal floor edges and service stalls
  // beyond the western lot. Setback and heights are visual approximations.
  const facade=-59;
  for(const [a,b] of [[862,906],[906,957],[957,986]]){
    face(a,b,facade-8.1,6.59,13.12,16,0xb4bbb7);
    for(let floor=0;floor<4;floor++){
      const y=.15+3.25*floor;
      face(a,b,facade,y+1.55,2.71,.25,floor?0x49585b:0x38464b);
      face(a,b,facade+.22,y+3,.62,.86,trim);
      if(floor)for(let i=0;i<5;i++)face(a,b,facade+.25,y+i*.41+.34,.12,.38,0x97a4a1);
      for(let i=a;i<b;i+=6.4)face(i,i+.38,facade+.34,y+1.55,3.1,.44,0xd8d8cb);
    }
  }
  // North parking, rounded corner on the back side of the tram stop.
  for(const [a,b] of [[860,989],[1006,1135],[1171,1270],[1308,1420]]){
    panel(curb(a,-6),curb(b,-6),.15,.20,.24,0x969891);
    if(a===1006)panel(curb(a,-6.13),curb(b,-6.13),.17,.14,.045,0xaf4739);
  }
  const corner=[[1175,-72],[1175,-57],[1175.7,-53],[1178,-49.2],[1181.8,-47],[1186,-46],[1210,-46]];
  for(let i=1;i<corner.length;i++){
    const [a,b]=corner.slice(i-1,i+1).map(([s,r])=>at(s,r));
    panel(a,b,2.2,4.16,.28,glass);
    panel(a,b,4.27,.46,.56,0xac3d31);
    for(const y of [4.72,8.69,12.6,16.6])panel(a,b,y,.5,.77,0xbfc5c2);
    post(a,4.23,.115,silver);
  }

  // C7 exterior screen behind each existing seat. The two foot crossings
  // are at s=1176 and 1245, well outside the screen and railing returns.
  for(const r of [2.36,15.49]){
    const geometry=new THREE.PlaneGeometry(16.64,2.66);
    const material=new THREE.MeshStandardMaterial({color:0x7ba4aa,transparent:true,
      opacity:.32,depthWrite:false,side:THREE.DoubleSide,roughness:.25});
    const screen=new THREE.Mesh(geometry,material),p=at(1207.8,r);
    screen.name='C7 軟體園區站外側玻璃';screen.position.set(p[0],1.94,p[1]);
    screen.rotation.y=Math.atan2(.9403,-.3404);group(...p).add(screen);
    for(const y of [.63,2.86,3.28])face(1199.48,1216.12,r,y,.062,.09,silver);
    face(1199.48,1216.12,r,1.53,.102,.068,0xe6bc49);
    for(let i=0;i<=8;i++)post(at(1199.48+i*2.08,r),3.35,i%3?.034:.066,trim,.36);
    fence(1197.5,1199.45,r,1.22,.28);
    fence(1216.14,1224.5,r,1.22,.28);
  }
  for(const [a,b,r] of [[697,732,12],[770,987,13.4],[1017,1132,14.1],[1181,1194,15.5],
    [1229,1241,15.7],[1249,1267,15.9],[1310,1435,17.3]])fence(a,b,r,.94,.62);
  for(const [s,r] of [[736,12],[764,12.6],[1014,14.2],[1135,14.4],[1171,15.2],
    [1270,16.7],[1305,17.2]]){
    post(at(s,r),6.1,.105,iron);
    panel(at(s,r),at(s,r+8.2),5.89,.12,.16,iron);
    for(const n of [0,1]){
      const p=at(s,r+4+n*3.3);
      panel(at(s-.09,r+4+n*3.3),at(s+.09,r+4+n*3.3),5.5,.51,1.38,0x293031);
      for(const d of [-.42,0,.42])
        beam(P(at(s-.14,r+4+n*3.3+d),5.5),P(at(s+.14,r+4+n*3.3+d),5.5),.146,0x18221f);
    }
  }
  for(const s of [735,764,1136,1170,1270,1306]){
    const p=curb(s,-2.91);post(p,3.5,.082,iron);
    panel(curb(s-.16,-2.91),curb(s+.16,-2.91),2.69,.77,.43,0x243032);
  }
  // Leave driveway and station access gaps in the planting.
  for(const [s,r] of [[696,-6],[704,-10],[712,-5],[724,-7],[730,-4],[770,-7],[781,-5],
    [789,-6],[801,-7],[816,-6],[826,-7],[847,-6],[859,-4],[878,-4],[904,-4],[943,-4],
    [969,-4],[982,-5],[1008,-5],[1020,-4],[1032,-4],[1044,-5],[1058,-5],[1073,-5],
    [1087,-5],[1096,-5],[1108,-5],[1126,-4],[1174,-5],[1187,-5],[1226,-5],[1235,-5],
    [1249,-5],[1260,-5],[1310,-5],[1321,-5],[1334,-5],[1345,-4],[1367,-5],[1378,-4],
    [1393,-5],[1411,-5],[1421,-5]]){
    tree(...curb(s,r),s>1000&&s<1130?1.36:1.04+.18*Math.sin(s),1.11);
  }
  for(const [a,b] of [[1308,1349],[1365,1408]])verge(a,b,-1.31);
  for(const s of [1270,1306]){
    for(const r of [-2.55,2.52]){
      post(curb(s,r),.96,.092,0x38362c);
      for(const y of [.32,.63,.88])post(curb(s,r),y,.095,0xe7bb4d,y-.1);
    }
  }
  for(const s of [1340,1346,1352,1358]){
    post(at(s,-29),9.4,.084,silver);
    post(at(s,-29),.53,.19,0x788584);
  }
}
