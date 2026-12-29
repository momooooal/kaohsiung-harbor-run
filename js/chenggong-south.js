import {canopies,groundRails,logisticsFootprint,platforms} from '../data/chenggong-south.js';
import {dreamWestRoad} from './dream-times-walk.js';
import {first,second} from './chenggong-path.js';

// The light rail runs north on the west of Chenggong 2nd Rd. The signed
// logistics entrance and the long parking yard are across the road, east.
const railStart=[1518.85,1618.70],railEnd=[1382.45,1242.35];
const ringKey=ring=>ring[0].map(Math.round).join();
export const chenggongSouthFootprints=[logisticsFootprint,...canopies].map(ringKey);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function axis(a,b){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
  return (s,r=0)=>[a[0]+dx*s-dz*r,a[1]+dz*s+dx*r];
}
const corridor=axis(railStart,railEnd);
// Same chainage as the Chenggong walk, east of its two drive crossings.
const yard=(s,r)=>second(s-first.lengthM,r);

// July 2026, opposite roads: NJxhvmr8G2MD1ASEW7Wm3A, RKpbWPzIE7bLgHz2nB_N6Q,
// _Y1v1IRfpe8nP65P1oeLkg and h6SVuad_Xy5uD3rU892jpA. Each cabinet and
// railing follows its own platform's street edge; the boarding edge stays open.
function platformStreetEdge(ring,canopy,east,{panel,group}){
  const north=ring[east?3:5],south=ring[east?2:0],at=axis(north,south);
  const length=Math.hypot(south[0]-north[0],south[1]-north[1]),out=east?-1:1;
  const along=p=>((p[0]-north[0])*(south[0]-north[0])+(p[1]-north[1])*(south[1]-north[1]))/length;
  const side=(s,inset=0)=>at(s,-out*inset);
  const block=(s,t,inset,y,h,w,color)=>panel(side(s,inset),side(t,inset),y,h,w,color);
  const cabinetCentre=east?4.7:4.3,start=cabinetCentre-1.94,end=cabinetCentre+1.94;
  // Four vented doors face the service street. Close that section of the
  // rear edge with the cabinet itself rather than running a fence through it.
  block(start-.05,end+.05,.31,.41,.20,.75,0x767d80);
  block(start,end,.31,1.41,1.82,.68,0xd8dcdb);
  block(start-.04,end+.04,.31,2.38,.11,.76,0xbfc5c3);
  for(let i=0;i<4;i++){
    const s=start+i*(end-start)/4+.035,t=start+(i+1)*(end-start)/4-.035;
    block(s,t,-.055,1.4,1.74,.039,0xe0e3e0);
    block(t-.08,t-.046,-.083,1.43,.11,.022,0x737c7a);
    for(const y of [.73,.80,1.96,2.03,2.10])block(s+.12,t-.12,-.081,y,.019,.014,0xacb4b2);
  }
  // Set each glass back directly beneath its mapped canopy. The east roof
  // sits farther in from the kerb; the two waiting shelters are not mirrored.
  const roofEdge=east?[canopy[1],canopy[2]]:[canopy[0],canopy[3]];
  const roofStart=along(roofEdge[0])+.22,roofEnd=along(roofEdge[1])-.22;
  const rail=(from,to)=>{
    if(to<=from)return;
    for(const y of [.39,1.19])block(from,to,.10,y,.055,.055,0xd7dcd6);
    const count=Math.ceil((to-from)/.23);
    for(let i=0;i<=count;i++){
      const s=from+(to-from)*i/count,w=i%8===0?.050:.031;
      block(s-w/2,s+w/2,.10,.79,.82,w,0xdbdfdb);
    }
  };
  rail(.38,start-.07);rail(end+.07,roofStart-.14);rail(roofEnd+.14,length-.48);
  const lerp=(t,y)=>{
    const p=mix(roofEdge[0],roofEdge[1],.02+.96*t);
    return new THREE.Vector3(p[0],y,p[1]);
  };
  const base=.36,top=3.28,vertices=[];
  for(let i=0;i<8;i++){
    const a=lerp((i+.055)/8,base),b=lerp((i+.945)/8,base),c=b.clone().setY(top),d=a.clone().setY(top);
    for(const p of [a,b,d,b,c,d])vertices.push(p.x,p.y,p.z);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  const glass=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0x829a9e,side:THREE.DoubleSide,transparent:true,opacity:.31,depthWrite:false}));
  glass.name=east?'夢時代站東月台候車玻璃':'夢時代站西月台候車玻璃';
  group(...roofEdge[0]).add(glass);
  for(let i=0;i<=8;i++){
    const a=lerp(i/8-.002,0),b=lerp(i/8+.002,0);
    panel([a.x,a.z],[b.x,b.z],(base+top)/2,top-base,.105,0xc7cec6);
  }
  const a=lerp(0,0),b=lerp(1,0);
  for(const y of [.43,1.10,3.17])panel([a.x,a.z],[b.x,b.z],y,.055,.075,0xc4cdc6);
}

// Curbside bus shelter on the mall side of Chenggong. Its two waves run
// north–south along the curb. C5's rail platforms stand across the road.
function dreamMallBusShelter({group,panel,beam,P,slab,tree}){
  const length=16.4,at=axis([1558.45,1635.80],[1564.05,1651.30]);
  const stations=[[0,2.54],[3.45,3.49],[7.49,2.91],[12.21,3.87],[length,2.66]];
  function roof(s){
    const i=stations.findIndex(([v])=>v>=s);
    if(i<=0)return stations[0][1];
    const [a,ah]=stations[i-1],[b,bh]=stations[i];
    return ah+(bh-ah)*(.5-.5*Math.cos(Math.PI*(s-a)/(b-a)));
  }
  const apron=[at(-.22,-1.52),at(length+.22,-1.52),at(length+.22,1.52),at(-.22,1.52)];
  slab([...apron,apron[0]],.083,0x969793);
  // The thickness, slopes and heights approximate the two dated street views.
  // The front and rear edges are open below the canopy.
  const vertices=[],colours=[],colour=new THREE.Color(),bucket=group(...at(length/2,0));
  function face(a,b,c,d,ink){
    colour.setHex(ink).convertSRGBToLinear();
    for(const p of [a,b,d,b,c,d]){vertices.push(p.x,p.y,p.z);colours.push(colour.r,colour.g,colour.b);}
  }
  const section=s=>[P(at(s,1.49),roof(s)+.31),P(at(s,-1.49),roof(s)+.31),
    P(at(s,-1.49),roof(s)),P(at(s,1.49),roof(s))];
  let prev=section(0);
  face(...prev,0xc7c6bc);
  for(let j=1;j<=44;j++){
    const s=length*j/44,next=section(s);
    for(let k=0;k<4;k++){const n=(k+1)%4;face(prev[k],next[k],next[n],prev[n],[0xe8e6dc,0xc7c6be,0xd6d4c8,0xd8d8d2][k]);}
    if(j%2===0&&j<44){
      beam(next[0],next[1],.011,0xb5b6af);
      beam(next[0],next[3],.009,0xb8b9b2);
    }
    prev=next;
  }
  face(...prev,0xc7c6bc);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  mesh.name='輕軌夢時代站公車候車亭';bucket.add(mesh);
  // North name pillar, two boards and south leaning poles leave open bays.
  panel(at(.68,-.37),at(1.64,-.37),1.39,2.62,.48,0xe2e3df);
  for(const s of [1.1,4.47,8.66,10.68,12.34]){
    beam(P(at(s,-.7),.09),P(at(s,-.7),roof(s)+.04),.09,0xe1e1d9);
  }
  for(const r of [-.91,.84])beam(P(at(14.55,r),.09),P(at(15.3,r),roof(15.3)),.103,0xe3e3db);
  panel(at(4.50,-.72),at(8.62,-.72),1.32,1.91,.14,0x94b4be);
  panel(at(4.50,-.63),at(8.62,-.63),1.89,.32,.03,0x688da1);
  panel(at(10.62,-.71),at(12.47,-.71),1.82,3.34,.24,0x235684);
  panel(at(10.75,-.574),at(11.46,-.574),1.74,1.06,.025,0xc0d0c7);
  panel(at(11.73,-.574),at(12.31,-.574),1.27,.98,.026,0x344a51);
  for(const [a,b] of [[4.51,8.62],[11.54,13.35]]){
    panel(at(a,-.23),at(b,-.23),.51,.10,.46,0xb4a583);
    for(const s of [a+.2,b-.2])panel(at(s,-.43),at(s,-.05),.30,.38,.085,0xc2c3b9);
  }
  // PHOTO2 shows the separate pits outside both ends. The July southward
  // view picks out the broad street tree between the crossing and the roof.
  for(const [s,start,end,size] of [[-4.9,-8.4,-.68,1.16],[19.8,17,22.8,.84]]){
    const verge=[at(start,-1.49),at(end,-1.49),at(end,1.17),at(start,1.17)];
    slab([...verge,verge[0]],.086,0x84915f);
    tree(...at(s,-.42),size,1.18);
  }
  for(const s of [17.17,17.80,18.43]){
    panel(at(s,-.78),at(s+.59,-.78),.55,.87,.59,0x858d96);
    panel(at(s,-.78),at(s+.59,-.78),.14,.15,.61,0x626765);
  }
}
// The street extract uses a 6 m fallback even for the section of Shidai
// Boulevard between the retail plaza and the light rail. Use the carriageway
// footprint here; the forecourt remains outside its north and south edges.
export function dreamMallBoulevard(line,strip){
  const a=line[0],b=line.at(-1);
  if(a[0]===2483.3&&b[0]===1507.5){
    if(dreamWestRoad(line,strip))return true;
    // PHOTO2 and the July 2026 ground views give approximately twenty
    // metres between the two kerbs along the three eastern street blocks.
    const widths=line.map(([x])=>x>1886?20.1:19);
    strip(line,widths,'road',.050);
    return true;
  }
  if(a[0]===1507.5&&b[0]===1181.8){
    strip(line,16.1,'road',.050);
    return true;
  }
  return false;
}
// PHOTO2 footprint seen from above; grass, hardstand and track bed stay
// separate. Public access to either parcel is not implied.
export function chenggongSouthGround(strip,quad){
  quad([1375.5,1278.5],[1201.8,1340.7],[1490.2,1594.5],[1200.4,1698.1],.031,'chenggongTurf');
  // Loading apron inside the walls. Keep the paving, dock lines and
  // entrance markings separate from public crossings and tram tracks.
  quad(yard(198,41),yard(198,104),yard(322,41),yard(322,104),.055,'road');
  for(const [s,t] of [[233,250],[275,292]]){
    for(const edge of [s,t])strip([yard(edge,41),yard(edge,66)],.15,'line',.069);
    for(let d=s+1;d<t-1;d+=1.25)strip([yard(d,43),yard(d,47.6)],.52,'line',.069);
  }
  for(const s of [257,267])strip([yard(s,62),yard(s,82)],.2,'yellow',.069);
  for(let d=258;d<267;d+=1.15)strip([yard(d,70),yard(d,74)],.57,'line',.069);
  for(const [i,j] of [[0,1],[6,7]]){
    const a=logisticsFootprint[i],b=logisticsFootprint[j],face=axis(a,b);
    const pitch=Math.hypot(b[0]-a[0],b[1]-a[1])/9;
    for(let n=0;n<=9;n++)strip([face(n*pitch,1.6),face(n*pitch,13.4)],.11,'line',.069);
  }
  // Long axis east from the back of the sidewalk, south of the fuel bays.
  const park=axis([1522.7,1523.3],[1707.5,1457.1]);
  quad(park(0,0),park(0,55),park(322,0),park(322,55),.046,'road');
  for(const row of [4,16,31,43]){
    for(let s=5;s<=310;s+=3.2)strip([park(s,row),park(s,row+7.4)],.11,'line',.059);
    strip([park(5,row),park(309,row)],.11,'line',.059);
  }
  for(const [from,to] of [[17,190],[205,391]]){
    quad(corridor(from,-3.48),corridor(from,3.48),corridor(to,-3.48),corridor(to,3.48),.079,'tramLawn');
  }
  // Street views from both sides show turf between the two boarding faces.
  // Limit the bed to their surveyed length; the separate crossing to the north
  // keeps its inset paving and the steel rails remain visible above both.
  const [west,east]=platforms;
  quad(west[3],east[5],west[2],east[0],.079,'tramLawn');
  // Paved level-crossing strips set into the track bed. They follow the
  // railway corridor through the junction rather than the running line.
  for(const [from,to] of [[-27,17],[190,205]]){
    quad(corridor(from,-3.48),corridor(from,3.48),corridor(to,-3.48),corridor(to,3.48),.076,'slabs');
  }
  const road=axis([1537.84,1612.16],[1470.44,1424.64]);
  for(const [from,to] of [[24,177],[209,222],[241,261],[285,308]]){
    const hatched=from===24||from===209;
    const edge=hatched?1.12:.15;
    for(const r of [-edge,edge])strip([road(from,r),road(to,r)],.11,'yellow',.068);
    if(hatched)for(let s=from+1;s<to-2;s+=3.8)
      strip([road(s,-edge),road(s+1.7,edge)],.14,'yellow',.068);
    for(const r of [-4.8,4.8])for(let d=from;d<to;d+=8.5)
      strip([road(d,r),road(Math.min(d+3.2,to),r)],.12,'line',.068);
  }
  // June 2026 xeMOsudem7Vn2BF4NYL-PA. The signal crossing ends at
  // the western waiting strip, not on the far side of the tracks.
  for(let r=14.65;r<34.9;r+=1.04)
    quad(yard(287,r),yard(287,r+.47),yard(291,r),yard(291,r+.47),.082,'line');
  for(const [s,dir,a,b] of [[283,1,26.6,34.71],[294,-1,15,24]]){
    strip([yard(s,a),yard(s,b)],.39,'line',.081);
    for(const x of [a+1.59,b-1.56]){
      const head=yard(s-3*dir,x);
      strip([head,yard(s-8.21*dir,x)],.18,'line',.081);
      for(const side of [-1,1])strip([head,yard(s-4.86*dir,x+.51*side)],.19,'line',.081);
    }
  }
  // Complete the shoulder at the north gate and the recessed bus stop.
  for(const [a,b,r,t] of [[291,316,35.4,38.98],[316,330,35.28,39.75],[330,385,35.35,39.1],[292,306,12.28,14.44]])
    quad(yard(a,r),yard(a,t),yard(b,r),yard(b,t),.088,'slabs');
  // The highway junction crosses the rail at d≈198. Carry the two rails
  // through the inset road pavement but leave that opening free of hedges.
}

export function chenggongSouth({key,nearby,group,beam,panel,P,slab,tree}){
  for(const line of groundRails)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],p=axis(a,b),length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(const r of [-.72,.72])panel(p(0,r),p(length,r),.106,.035,.077,0x808787);
  }
  if(!nearby.has(key(...railStart))&&!nearby.has(key(...railEnd)))return;
  if(nearby.has(key(1561,1643)))dreamMallBusShelter({group,panel,beam,P,slab,tree});
  for(const [j,ring] of platforms.entries()){
    slab(ring,.31,0xb7b4a7);
    const face=j===0?[ring[2],ring[3]]:[ring[0],ring[5]];
    panel(...face,.17,.31,.15,0xb8b5a9);
    panel(...face,.324,.023,.19,0xc2a653);
    platformStreetEdge(ring,canopies[1-j],j===1,{panel,group});
  }
  for(const ring of canopies){
    slab(ring,3.43,0xdadcd8);
    for(const end of [0,1])panel(ring[end],ring[3-end],3.34,.19,.14,0xb7bebb);
    const a=mix(ring[0],ring[1],.5),b=mix(ring[3],ring[2],.5);
    for(const t of [.13,.50,.87]){
      const foot=mix(a,b,t),left=mix(ring[0],ring[3],t),right=mix(ring[1],ring[2],t);
      beam(P(foot,.31),P(foot,2.91),.105,0xa6b1aa);
      for(const tip of [left,right])beam(P(foot,2.78),P(tip,3.38),.063,0xa5aca6);
    }
  }
  // Low planted strip between the carriageway and the two tracks,
  // interrupted by both paved crossings seen in the 2026-06 sequence.
  for(const [from,to] of [[19,159],[166,179],[211,286],[292,386]]){
    // The clipped crown sits over the masonry curb. Break it at the
    // pedestrian crossings instead of extending it through the openings.
    panel(corridor(from,5.12),corridor(to,5.12),.21,.29,1.18,0x878a7d);
    for(let s=from;s<to;s+=2.8){
      const end=Math.min(s+2.8,to),h=.49+.045*Math.cos(s*.48);
      panel(corridor(s,5.12),corridor(end,5.12),.33+h/2,h,1.09,0x455635);
      panel(corridor(s,5.12),corridor(end,5.12),.32+h,.16,.98,Math.sin(s)>.16?0x6a8246:0x5b753d);
    }
  }
  // Offset from the mapped bus stop points to the paved shoulders. Both
  // seats face traffic. Back panels and roof trims are visible from the path.
  for(const [s,r,back] of [[297.8,13.47,-1],[323.1,36.54,1]]){
    const at=(u,d=0)=>yard(s+u,r+d*back);
    panel(at(-2.46),at(2.46),2.69,.17,1.71,0x94a29d);
    for(const d of [-.83,.83])panel(at(-2.44,d),at(2.44,d),2.75,.15,.086,0xb9bbb4);
    panel(at(-2.36,.65),at(2.36,.65),1.42,1.95,.07,0x75918c);
    for(const i of [-2.31,-.69,2.31]){
      beam(P(at(i,.65),.09),P(at(i,.65),2.64),.072,0x576866);
      beam(P(at(i,.65),2.28),P(at(i,-.54),2.65),.048,0x7b8886);
    }
    for(const d of [.58,.72]){
      panel(at(-2.22,d),at(-.78,d),1.46,1.81,.05,0xf3f1e0);
      panel(at(-2.22,d),at(-.78,d),2.16,.4,.065,0xac413a);
      for(let j=0;j<4;j++)panel(at(-2.02,d),at(-1,d),.93+.23*j,.052,.069,0x63747b);
    }
    panel(at(-.55,.29),at(2.16,.29),.51,.11,.42,0x707a78);
    for(const u of [-.33,1.94])beam(P(at(u,.32),.08),P(at(u,.32),.49),.056,0x4d575d);
  }
  // Taiwan Sugar logistics campus, west elevation and entrance details:
  // www.taisugar.com.tw/Ks/CP2.aspx?n=10290 and CP2/19/637908133877024524.jpg.
  // The dock modules and reveal depths are estimated from those views.
  const ring=logisticsFootprint;
  slab(ring,20.8,0xbcc1b9);
  const wings=[[ring[0],ring[1]],[ring[6],ring[7]]];
  for(let i=1;i<ring.length;i++){
    if(i>=2&&i<=6)continue; // The projecting glazed rotunda owns this section.
    panel(ring[i-1],ring[i],10.39,20.78,.23,i<=7?0x537875:0xc0c4bd);
  }
  for(const [side,[a,b]] of wings.entries()){
    const face=axis(a,b),width=Math.hypot(b[0]-a[0],b[1]-a[1]);
    // Five window ribbons over the roller doors. The upper panes reflect
    // a darker sky at the oblique viewing angle from the light rail.
    for(const h of [1.05,4.1,7.43,10.76,14.09,17.42,20.75])panel(a,b,h,.71,.50,0xcacfcf);
    for(const [floor,glass] of [0x587876,0x78a39a,0x367469,0x224d49,0x183938].entries()){
      const y=5.765+3.33*floor;
      panel(face(0,.13),face(width,.13),y,2.66,.052,glass);
      panel(face(0,.18),face(width,.18),y,.068,.08,0x92aaa5);
    }
    for(let j=0;j<=18;j++){
      const p=face(width*j/18,.17);beam(P(p,4.1),P(p,20.45),.078,0x9aa8a5);
    }
    for(let j=0;j<9;j++){
      const x=(j+.5)*width/9,door=(w,r,y,h,c)=>panel(face(x-w/2,r),face(x+w/2,r),y,h,.12,c);
      door(3.86,.32,2.12,3.52,0x414c4b);
      door(3.51,.41,2.35,2.78,j%3?0xe1e0d9:0xc6caca);
      for(const d of [-.68,.68])panel(face(x+d-.28,.5),face(x+d+.28,.5),2.62,.26,.10,0x414a4b);
      panel(face(x-1.94,.71),face(x+1.94,.71),.53,.82,1.16,0x777d7c);
      panel(face(x-1.98,1),face(x+1.98,1),.98,.13,.85,0xa5a5a2);
    }
    for(const [j,ink] of (side?[0xc73536,0x20735a,0x1e4787,0xf8cd25]:[0xf8cd25,0x1e4787,0x20735a,0xc73536]).entries()){
      const x=width*j/3;
      panel(face(x-.47,.7),face(x+.47,.7),11.03,20.46,1.54,ink);
      if(j===1||j===2)for(const y of [10.76,14.09])panel(face(x-.49,.72),face(x+.49,.72),y,.86,1.58,0xe7e8dc);
    }
  }
  // The two short angled returns close the seams at the rotunda.
  for(const [i,j] of [[1,2],[5,6]])panel(ring[i],ring[j],10.39,20.78,.21,0xb2b6b2);
  // South-facing industrial cladding and projecting service core at the
  // yellow end fin, visible when approaching from Shidai Boulevard.
  const flank=axis(ring[9],ring[10]);
  for(let i=0;i<49;i+=4.9)panel(flank(i,.14),flank(i+.11,.14),10.3,20.6,.12,0x949c9f);
  for(const y of [4.1,7.43,10.76,14.09,17.42]){
    panel(flank(0,.16),flank(49,.16),y,.19,.16,0xadb6ba);
    for(const x of [3,18,33])panel(flank(x,.18),flank(x+8,.18),y+1.2,.72,.14,0x77898f);
  }
  panel(flank(.1,1.6),flank(7.1,1.6),9.31,18.48,3.48,0xd1d3ce);
  panel(flank(-.46,1.9),flank(7.65,1.9),18.75,.63,4.3,0xa7adaf);
  const center=[1520.7,1338.9],radius=12.6,tower=[];
  for(let j=0;j<=40;j++){
    const t=j*Math.PI/20,c=[center[0]+radius*Math.cos(t),center[1]+radius*Math.sin(t)];tower.push(c);
    if(j===0)continue;
    const a=tower[j-1];
    // Recessed shaded arcade beneath the projecting cylindrical lobby.
    panel(a,c,18.06,26.98,.20,0x386967);
    for(const h of [4.96,5.7,9.5,13.4,17.5,21.7,31.15])panel(a,c,h,h>30?.95:.62,.36,0xb5bfbd);
    if(j>=10&&j<=27){
      for(const h of [6.44,7.16,7.88,8.6])panel(a,c,h,.22,.35,0x82a79c);
      for(const h of [11.48,15.46,19.53,23.75,25.49,27.23,28.97])panel(a,c,h,.081,.28,0x748f89);
      panel(a,c,30.51,.22,.26,0x305551);
    }
    const mullion=[c[0]+.15*Math.cos(t),c[1]+.15*Math.sin(t)];
    beam(P(mullion,5.9),P(mullion,30.7),.060,0x92a5a1);
    panel(mix(a,center,.26),mix(c,center,.26),2.39,4.57,.19,0x263c40);
    if(j%4===0){
      const pier=mix(c,center,.09);
      beam(P(pier,.08),P(pier,4.83),.43,0xaab1ad);
    }
  }
  slab(tower,31.64,0xb7c2be);
  slab(tower,4.57,0x727873);
  // Low planting beds flank the approach, leaving the centre open.
  for(const sign of [-1,1]){
    for(let i=0;i<7;i++){
      const p=yard(262+sign*(6.2+i*1.23),84+Math.pow(i,2)*.159);
      const q=yard(262+sign*(7.43+i*1.23),84+Math.pow(i+1,2)*.159);
      panel(p,q,.41,.71,3.2,0xab9385);
      panel(p,q,.99,.52,2.96,i%2?0x738555:0x687d52);
    }
  }
  // The smaller, glazed gatehouse is in the apron, *not* on the running
  // alignment. No track or facility entrance is added to the route.
  const gate=axis([1474.2,1344.7],[1470.6,1334.7]);
  const booth=[gate(-6,-5.0),gate(6,-5.0),gate(6,4.8),gate(-6,4.8)];
  slab([...booth,booth[0]],5.26,0xcec9bc);
  // The gatehouse has a flared fascia and diagonal glazing braces on
  // the west face. The booth and warning islands sit inside the site.
  for(const sign of [-1,1]){
    const r=sign*5.2;
    panel(gate(-7.7,r),gate(7.7,r),5.11,.98,1.43,0xbcbdb7);
    panel(gate(-7.7,r),gate(7.7,r),4.61,.11,1.51,0xe7b448);
    for(let j=-6;j<=6;j+=2){
      beam(P(gate(j*.78,r),.6),P(gate(j*1.12,r),4.68),.077,0xbec8c6);
    }
    panel(gate(-7.6,r),gate(7.6,r),.25,.33,.86,0x444743);
    for(let s=-7.4;s<=7.4;s+=.84)panel(gate(s,r),gate(s+.34,r),.26,.32,.88,0xebb442);
  }
  for(let i=0;i<4;i++){
    const a=booth[i],b=booth[(i+1)%4];panel(a,b,2.46,4.90,.21,0x627c7a);
    panel(a,b,4.87,.84,.57,0xc6c6bc);panel(a,b,1.0,.12,.27,0xb6c1b8);
    for(let j=0;j<5;j++){const p=mix(a,b,j/5);beam(P(p,.1),P(p,4.5),.15,0xb2bab2);}
  }
  for(const y of [2.03,3.47])panel(gate(-6.15,-5.13),gate(6.15,-5.13),y,.083,.14,0xc7d1cd);
  panel(gate(-7.16,-5.38),gate(7.16,-5.38),5.63,.16,1.23,0xd7d7ce);
  panel(gate(-4.05,-5.19),gate(4.05,-5.19),4.14,.61,.18,0x4b3631);
  // Open spiral at the canal end, not a second opaque warehouse.
  // The ramp projects beyond the north facade, with a pale blue edge
  // on three turns. Its interior is scenery, not part of the runner lane.
  const hub=axis([1519,1264],[1502.7,1290.3]);
  const ringPoint=(i,r)=>hub(r*Math.cos(i*Math.PI/16),r*Math.sin(i*Math.PI/16));
  for(let i=0;i<32;i++){
    const a=ringPoint(i,19.7),b=ringPoint(i+1,19.7);
    if(i%4===0)beam(P(a,.06),P(a,17.5),.53,0x969d9f);
    for(const floor of [0,1,2]){
      const y=1.05+5.27*(floor+(i+.5)/32);
      panel(a,b,y,1.64,.39,0x82bad5);
      panel(a,b,y+.86,.11,.45,0xc1d9df);
      panel(ringPoint(i,16.7),ringPoint(i+1,16.7),y-.58,.36,5.8,0x757b7c);
    }
  }
  // Open crown of the helical ramp seen beyond the north gate (SunOOZr…).
  // Follow the rise of the last turn, leaving the centre transparent.
  for(let i=0;i<32;i+=8){
    const foot=ringPoint(i,12.6),base=11.59+5.27*i/32;
    const tip=P(foot,base+9.3);
    beam(P(foot,.08),tip,.19,0xa8b8b8);
    for(let j=-3;j<=4;j++){
      const k=(i+j+32)%32;
      beam(tip,P(ringPoint(k,19.7),12.46+5.27*k/32),.04,0xd7dcd7);
    }
  }
  // White gateway walls lie behind the sidewalk on either side of the
  // security booth. Leave both mapped campus vehicle approaches open.
  const boundary=axis([1442.6,1304.0],[1494.5,1442.8]);
  for(const [start,end] of [[0,28],[56,69],[92,126]]){
    panel(boundary(start),boundary(end),.91,1.78,.69,0xd5d3c4);
    panel(boundary(start),boundary(end),1.82,.12,.83,0xaaa99d);
    for(let d=start;d<=end;d+=4.5)beam(P(boundary(d),.10),P(boundary(d),1.84),.08,0xb3b4a9);
  }
  // Paired entrance plinths, plaque discs and low planters behind the
  // pavement. No bollards or walls across either access to the campus.
  for(const head of [14,93]){
    const at=(d,r)=>boundary(head+d,r);
    panel(at(0,.31),at(12,.31),1.64,3.18,.59,0x9b9e9f);
    // Bevel the sign into its pale frame; the two drives stay clear.
    for(const h of [.43,3.21])panel(at(.54,.73),at(11.51,.73),h,.17,.30,0xe3e0d3);
    for(const side of [-1,1]){
      const u=side<0?.62:11.39;
      beam(P(at(u-.45*side,.82),.46),P(at(u,.82),3.18),.108,0xd8d9d3);
    }
    panel(at(.87,.64),at(11.19,.64),1.78,2.72,.09,0xb7b9b9);
    beam(P(at(2.24,.68),1.95),P(at(2.24,.81),1.95),.66,0xefe3db);
    beam(P(at(2.24,.81),1.95),P(at(2.24,.85),1.95),.44,0xae584c);
    for(let k=0;k<6;k++){
      panel(at(3.74+k*1.08,.71),at(4.35+k*1.08,.71),2.05,.33,.09,0x374662);
      panel(at(k*1.84+.65,.93),at(k*1.84+1.48,.93),.22,.31,.46,0x9e6953);
      panel(at(k*1.84+.58,.93),at(k*1.84+1.54,.93),.53,.34,.54,0x74824a);
    }
  }
  // Rooftops and paved parking on the east, low vegetation on the west:
  // only the trees visible along the eastern frontage are placed.
  for(const [x,z] of [[1543,1587],[1537,1568],[1528,1543],[1519,1517],[1508,1488],[1491,1453],[1486,1440],[1474,1403],[1454,1330]])tree(x,z,.71,.95);
}
