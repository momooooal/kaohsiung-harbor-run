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
  // Run the two margins right to their own curb. Where the width changes,
  // cut the inside edge at the same stations as the GPX sidewalk.
  for(const [a,b] of [[694,734],[763,854],[858,989],[1005,1135],[1170,1270],[1305,1447]]){
    band(curb,a,b,-1.86,-1.65,.096,'slabs');
    band(curb,a,b,1.65,1.82,.096,'slabs');
  }
  // Gate forecourt at Zhengqin. The hatched area is on the public road,
  // with the open rail crossing and running path remaining separate.
  band(at,738,741,-9,-2,.078,'slabs');
  band(at,758,763,-9,-3,.078,'slabs');
  for(const [a,b] of [[770,967],[1012,1130],[1182,1262],[1317,1434]]){
    const lane=(d,r)=>at(d,r+25.8+(d-770)*.0043);
    for(const l of [-.13,.13])band(lane,a,b,l,l+.11,.068,'yellow');
    for(const r of [-6.4,-3.2,3.2,6.4])
      for(let s=a+3;s<b-2;s+=8.8)band(lane,s,Math.min(b,s+3.8),r,r+.115,.068,'line');
  }
  // Mature tree lawn along the east curb, cut at both access drives. The
  // broad tiled stair apron faces west across the tracks from the run.
  for(const [a,b] of [[890,963],[1013,1061],[1122,1135]]){
    band(at,a,b,38,45,.074,'slabs');
    band(at,a,b,38.4,40.65,.082,'chenggongTurf');
    band(at,a,b,37.83,38.1,.084,'parkCurbRed');
    for(let s=a+3;s<b-1;s+=12)band(at,s,s+1.16,37.45,37.78,.078,'road');
  }
  band(at,1061,1122,38,64,.087,'xinguangGranite');
  for(let s=1061;s<=1122;s+=4.2)band(at,s,s+.10,38,62,.091,'slabs');
  for(const r of [39,42,52,56,60])band(at,1061,1122,r,r+.15,.091,'slabs');
  // The west-side forecourt between Zhongqin and the C7 road junction
  // is paved with pedestrian islands at the edges of the parking rows.
  band(at,1003,1135,-43,-13,.074,'quayApron');
  for(const [a,b] of [[1008,1051],[1063,1130]]){
    band(at,a,b,-14.6,-12.7,.084,'chenggongTurf');
    for(let s=a;s<b-1;s+=2.66)band(at,s,s+.085,-20.6,-15,.079,'line');
  }
  // The stop faces the east kerb across both rails. Its tiled apron and
  // bus box end before the junction. No worksite fencing on the parcel.
  band(at,1181,1263,35.67,42.89,.076,'slabs');
  band(at,1181,1263,35.52,35.69,.084,'parkCurbRed');
  for(const s of [1192,1207])band(at,s,s+.14,32.8,35.5,.082,'line');
  band(at,1192,1207,32.8,32.94,.082,'line');
  for(const s of [1184,1194,1206,1216,1229,1240,1250,1260]){
    band(at,s-1,s+1,35.84,37.26,.084,'chenggongTurf');
  }
  // Across the C7 platforms the station-side grove separates the plaza
  // from the public path. Leave the cross paths and north drive clear.
  band(at,1173,1222,-46,-19,.078,'xinguangGranite');
  for(let s=1174;s<1222;s+=3.1)band(at,s,s+.11,-45.9,-19,.082,'slabs');
  for(const r of [-35,-25])band(at,1173,1222,r,r+.17,.082,'slabs');
  const ring=(angle,r)=>at(1182+r*Math.cos(angle),-39+r*Math.sin(angle));
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    quad(ring(a,0),ring(a,4.2),ring(b,0),ring(b,4.2),.086,'slabs');
  }
  band(at,1224,1267,-87,-22,.079,'chenggongTurf');
  for(const [a,b] of [[1180,1241],[1249,1267]])
    band(at,a,b,-18,-9,.081,'chenggongTurf');
  // C7 and exhibition junctions. Keep the four turnouts clear of rail lawn.
  for(const [a,b] of [[1139,1167],[1274,1301]]){
    band(curb,a,b,-17,-3.2,.081,'road');
    for(const s of [a-1,b+1])band(curb,s-.09,s+.09,-2.25,1.78,.092,'slabs');
  }
  // Retain the mapped transverse crossings and the paved track openings.
  // The old ground here used a single tan walking tile across both tracks.
  const reserves=[[694,734,1.6,12],[763,992,1.8,12.9],[1002,1135,2.3,13.7],
    [1179,1196,4.7,13.1],[1196,1226,5.5,12.1],[1226,1242,4.7,13.1],
    [1248,1270,4.2,14],[1305,1447,4.8,16.4]];
  for(const [a,b,l,r] of reserves)band(at,a,b,l,r,.076,'tramLawn');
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
    band(curb,a,b,l,r,.077,'chenggongTurf');
  for(const [a,b,l,r] of [[854,991,-51,-6],[1002,1135,-12,-6],[1170,1271,-40,-6],[1305,1447,-45,-6.5]])
    band(curb,a,b,l,r,.066,'quayApron');
  for(const [a,b] of [[858,985],[1054,1134],[1320,1411]]){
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
  // Viewed from the run, the continuous low hedge is beyond the rails,
  // with breaks at the Zhengqin and Zhongqin crossings.
  for(const [a,b,r] of [[699,730,11.24],[771,986,12.52],[1017,1130,13.18],[1311,1433,16.35]]){
    verge(a,b,r);
    face(a,b,r+.73,.176,.19,.17,0xb5b1a3);
  }
  // At C6 the red wings turn into the grounds behind an older screen
  // of trees. Shade the back of the fence without closing its open bays.
  for(const [s,r,w] of [[690,-12,1.47],[700,-17,1.32],[716,-14,1.46],[728,-13,1.6],
    [773,-10,1.52],[796,-13,1.18],[810,-12,1.46],[833,-8,1.42],[852,-11,1.17]]){
    tree(...at(s,r),w,1.19);
    const fork=P(at(s,r),2.72);
    beam(P(at(s,r),.09),fork,.24,0x67594b);
    for(const dx of [-1,1])beam(fork,P(at(s+dx*1.56,r+.85),4.8),.148,0x685b4b);
  }
  // June, road view 3UY1QjLL09rl1eH15mCmgw. Retain the two recessed
  // arcades. Recessed shutters, tile reveals and projecting balconies
  // continue round the lane returns instead of one flat upper elevation.
  for(const [a,b] of [[770,793],[800,827]]){
    const bays=6,span=(b-a)/bays;
    for(let j=0;j<bays;j++){
      const s=a+span*j,t=s+span;
      face(s+.2,t-.15,39.98,3.22,.53,.28,j===1?0x994c3c:0xecdfc9);
      if(j%3===0)for(let y=.5;y<2.76;y+=.27)face(s+.44,t-.29,42.25,y,.036,.11,0xa9aca4);
      if(j===0||j===3||j===5){
        for(let y=4.22;y<34.1;y+=3.11){
          face(s+.16,t-.12,39.59,y+.45,.90,1.24,0xad7663);
          face(s+.25,t-.18,39.29,y+1.69,1.58,.37,0x536566);
          face(s+.16,t-.12,39.32,y+2.65,.24,1.62,0xc9b396);
          for(const x of [s+.31,s+span*.49,t-.28])face(x,x+.10,39.04,y+1.71,1.65,.21,trim);
        }
      }
    }
    for(const s of [a+.1,b-.38])face(s,s+.33,39.75,20,32.3,.8,0xb88c7c);
  }
  // East side, recessed gate, pale site edge and railings under
  // the banyans. Openings line up with the existing yellow boxes.
  for(const [a,b] of [[853,871],[891,957],[1017,1050]]){
    face(a,b,46,.92,1.58,.38,0xc9c6b8);
    face(a,b,46,1.77,.15,.51,0xe3dfcf);
    for(let t=a;t<b;t+=5.4)face(t,t+.38,46,1.04,1.97,.51,0xa8ac9f);
  }
  for(const s of [858,866,893,903,919,931,948,958,1017,1029,1045,1054,1128]){
    const r=s%3?39.44:40.1;
    tree(...at(s,r),1.19+.15*Math.cos(s),1.28);
    for(const u of [-1,1])beam(P(at(s,r),1.32),P(at(s+u*1.71,r-.34),4.75),.18,0x716354);
  }
  for(const s of [857,865,900,906,917,922,936,947,952]){
    post(at(s,38.72),.92,.089,0x343938);
    post(at(s,38.72),.82,.092,trim,.68);
  }
  face(881,884.8,47.9,1.27,2.43,3.13,0xf2eddd);
  face(881.1,884.61,46.27,1.62,1.18,.14,0x4c626c);
  face(880.76,885.08,47.78,2.66,.36,4,0x36608b);
  // The broad western office has dark ribbon windows between the
  // projecting opaque wings. Return them at the open corner.
  for(const [a,b] of [[863,899],[907,935],[942,972]]){
    face(a,b,-58.3,6.66,12.36,.68,0xd8d8d0);
    for(const y of [3.32,8.43]){
      face(a+1,b-2,-57.91,y,2.79,.22,0x48565c);
      face(a+.75,b-1.7,-57.73,y-1.42,.17,.65,0xa2a8a9);
      for(let t=a+1;t<b-2;t+=2.58)face(t,t+.09,-57.76,y,2.82,.15,0xc2c8c8);
    }
    face(a,b,-58.19,12.92,.27,1.12,trim);
    for(const s of [a,b])panel(at(s,-57.8),at(s,-67),6.55,12.91,.41,0xd3d4ce);
  }
  // At Zhongqin, more distant upper curtain wall behind the separate
  // forecourt. The parking aisle and the public path are left open.
  for(const [a,b] of [[1010,1063],[1063,1114]]){
    face(a,b,-68,19.8,39.4,26,0x9ba3a4);
    face(a,b,-54.9,21.9,33.8,.65,0x758b95);
    for(let y=5;y<39;y+=3.72)face(a,b,-54.48,y,.51,.81,0xc6c9c6);
    for(let s=a;s<b;s+=3.32)face(s,s+.13,-54.39,22,33.75,.29,0xa8b7ba);
    face(a,a+4.8,-53.7,20,40,3.1,0xb6b7ae);
    face(b-4.8,b,-53.7,20,40,3.1,0xb6b7ae);
    face(a,b,-54.72,39.35,.73,3.77,0x7d8484);
  }
  for(const s of [1008,1027,1042,1067,1080,1097,1109,1125]){
    const p=at(s,-13.8);
    tree(...p,1.21,1.38);post(p,2.7,.17,0x716556);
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
    panel(a,b,4.27,.46,.56,0x929b9f);
    panel(a,b,10.42,12.24,.33,0x425865);
    for(const y of [4.72,8.69,12.6,16.6])panel(a,b,y,.5,.77,0xbfc5c2);
    const bays=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.31);
    for(let j=0;j<bays;j++)post(a.map((x,k)=>x+(b[k]-x)*j/bays),16.35,.065,0xa3acad,4.4);
    post(a,4.23,.115,silver);
  }

  // Recessed ground glazing, pale piers and broken vertical window ribbons.
  // Use the existing corner and mapped tower as the envelope.
  for(const s of [1186,1192,1198,1204,1210])post(at(s,-44.91),4.4,.43,trim);
  face(1185.9,1210.5,-45.1,4.42,.24,2.3,trim);
  for(let i=0;i<8;i++){
    const s=1186+i*3;
    face(s+.16,s+2.84,-45.72,23.43,37.26,.18,i%3?0x647780:0x475963);
    post(at(s,-45.52),42.08,.24,i===4?0xc2ab62:0xb9bfc1,4.63);
    post(at(s+1.5,-45.57),42,.082,iron,4.63);
  }
  for(let i=0;i<11;i++)
    face(1185.82,1210.18,-45.47,6.42+i*3.52,.65,i%3?.42:.94,i%3?0x899699:0xb1babb);
  for(const [s,r] of [[1184,-13],[1190,-16],[1196,-12],[1205,-13],[1211,-16],
    [1221,-13],[1230,-13],[1237,-16],[1255,-12],[1262,-16],
    [1239,-53],[1244,-62],[1252,-72],[1253,-61],[1244,-76],[1259,-68]])
    tree(...at(s,r),1.04+.16*Math.cos(s),r<-30?1.46:1.18);

  // C7 equipment at the north ends and the opposite bus waiting bay.
  for(const r of [3.67,14.28]){
    face(1217.1,1221.9,r,1.55,2.26,2.2,0xc8ceca);
    face(1217,1222,r,2.72,.18,2.32,trim);
    for(const side of [-1,1])for(let k=0;k<6;k++)face(1217.58,1221.4,r+side*1.12,1.52+.13*k,.065,.06,0x84918e);
  }
  // The shelter sits between the existing banyans, close to the curb.
  // Keep the open rear sidewalk and both ends of the bench unobstructed.
  face(1197,1202,37.82,2.7,.19,2.03,0xc5bc96);
  face(1197,1202,38.72,1.46,2.4,.11,0x8d9d98);
  face(1197,1202,38.63,1.47,1.35,.08,0xdcdccc);
  face(1197,1202,36.79,2.65,.17,.095,0xeac249);
  for(const s of [1197.1,1201.9]){
    post(at(s,36.89),2.68,.066,iron);
    post(at(s,38.65),2.68,.066,iron);
  }
  panel(at(1201.96,36.84),at(1201.96,38.75),1.43,2.47,.12,0x9fa9a6);
  face(1197.3,1201.63,38.07,.56,.18,.48,0xbdb4a6);
  for(const s of [1198,1201])post(at(s,38.07),.56,.097,iron);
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
