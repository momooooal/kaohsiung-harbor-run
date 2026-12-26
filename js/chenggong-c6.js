import {c6StationPass,c6ShopWalk,c6BallparkCrossing} from '../data/chenggong-c6-access.js';
import {groundRails} from '../data/chenggong-south.js';

// OpenStreetMap C6 platforms 427358210/215 and charging canopies
// 1056803918/919. Keep the public running line separate from the railway.
const platforms=[
  [[1308.2,1020.2],[1309.2,1019.9],[1310.7,1019.4],[1300.7,991.5],[1299.4,991.9],[1298.2,992.3]],
  [[1298.8,1023.4],[1299.7,1023.1],[1301.3,1022.5],[1291.3,994.6],[1290.4,995],[1288.9,995.5]]
];
const roofs=[
  [[1293.3,994.6],[1297.8,993],[1303.3,1008.4],[1298.7,1010]],
  [[1286.8,996.7],[1291.3,995.1],[1296.8,1010.5],[1292.3,1012.1]]
];
export const c6RoofKeys=roofs.map(r=>r[0].map(Math.round).join());
// Rails 1559431700–1703 fill the space between the existing northern
// track geometry (1704/1705) and the Chenggong Bridge track to the south.
const rails=[
  [[1357.5,1163.2],[1340,1114.8],[1334.9,1100.6],[1311.1,1034.7],[1301,1007.1],[1300.4,1005.5],[1297.6,997.7]],
  [[1294.2,999],[1296.8,1006.8],[1297.3,1008.3],[1306.6,1036.1],[1334.7,1114.4],[1352.7,1164.9]]
];
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
const project=([lat,lon])=>[(lon-120.29)*102820,(22.61-lat)*110750];
function offset(a,b,d,n){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  return [a[0]+(dx*d+dz*n)/len,a[1]+(dz*d-dx*n)/len];
}
export function c6Ground(strip,quad){
  // PHOTO2 shows the rail reservation crossing two paved accesses at the
  // platform ends. Continue the grass between these openings and the junction.
  const north=[1267.8,927.2],south=[1337.5,1114.6],rail=(d,n)=>offset(north,south,d,n);
  for(const [a,b] of [[0,43],[51,111],[119,197]]){
    quad(rail(a,-4.1),rail(a,4.1),rail(b,-4.1),rail(b,4.1),.074,'tramLawn');
  }
  // The northern pair goes on to the abutment, past the end of the
  // straight station bed. Do not continue grass across the water.
  strip([south,[1355.1,1164.05]],8.1,'tramLawn',.074);
  for(const [a,b] of [[43,51],[111,119]]){
    quad(rail(a,-4.3),rail(a,4.3),rail(b,-4.3),rail(b,4.3),.076,'slabs');
  }
  // Public landing turns south behind the curb before the road crossing.
  // Keep the nominal width at the observed curb. The tracks remain visible.
  strip(c6StationPass.slice(4).map(project),1.5,'slabs',.079);
  // Outside the shop pillars, the raised gray paving joins the marked
  // Zhengqin corner, passes the garage, then meets the mapped tree-side walk.
  strip(c6ShopWalk.slice(0,-1).map(project),1.65,'slabs',.079);
  // Keep-clear markings sit in the outer traffic lane beside the two
  // driveways, not on the pedestrian surface under the apartment arcade.
  for(const [lat,lon,half] of [[22.6025763,120.3021966,6.4],[22.602836,120.3020975,4.5]]){
    const center=project([lat,lon]),north=project([lat+.0000864,lon-.0000345]);
    const site=(s,r)=>offset(center,north,s,-r);
    const mark=(a,b)=>strip([a,b],.105,'yellow',.071);
    const lo=1.8,hi=7.1;
    for(const r of [lo,hi])mark(site(-half,r),site(half,r));
    for(const s of [-half,half])mark(site(s,lo),site(s,hi));
    for(let start=-half-(hi-lo);start<half;start+=2.6){
      const a=Math.max(-half,start),b=Math.min(half,start+hi-lo);
      if(b-a<.06)continue;
      mark(site(a,lo+a-start),site(b,lo+b-start));
      mark(site(a,hi-a+start),site(b,hi-b+start));
    }
  }
  // OSM 150461876 is the centre of the carriageway. Keep lane paint on
  // the road; it neither adds nor certifies a parallel pedestrian route.
  const line=[[1289.3,922.7],[1326,1030.1],[1330.9,1043.9],[1344.5,1081.8],[1358.4,1120.8]];
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),site=(d,n)=>offset(a,b,d,n);
    if(i===2)continue; // The side-street junction south of the platforms.
    for(const side of [-.11,.11])strip([site(1,side),site(len-1,side)],.10,'yellow',.068);
    for(const side of [-4.9,4.9])for(let s=1;s<len-2.5;s+=8.5)strip([site(s,side),site(Math.min(len-.4,s+3.1),side)],.12,'line',.068);
  }
  const west=project(c6BallparkCrossing[0]),east=project(c6BallparkCrossing.at(-1));
  const len=Math.hypot(east[0]-west[0],east[1]-west[1]);
  for(let t=.46;t<len-.5;t+=1.58){
    const p=(s,d)=>offset(west,east,s,d);quad(p(t,-1.55),p(t+.69,-1.55),p(t,1.55),p(t+.69,1.55),.068,'line');
  }
}
export function chenggongC6({nearby,key,group,slab,panel,beam,P,tree}){
  // Both pairs of ground tracks stop at the canal bank. Connect only their
  // respective ends across the tram bridge. The cycle deck is farther west.
  // The west track is digitised in the opposite direction. Its first
  // point is at the station, 176 m beyond the bridge.
  const bridgeEast=[groundRails[2].at(-1),rails[0][0]],bridgeWest=[groundRails[4][0],rails[1].at(-1)];
  if([...bridgeEast,...bridgeWest].some(p=>nearby.has(key(...p)))){
    const [s,n]=bridgeEast,[sw,nw]=bridgeWest;
    const edge=(a,b,d)=>offset(a,b,d,-1.25);
    const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const east=[edge(s,n,0),edge(s,n,length(s,n))],west=[edge(nw,sw,length(nw,sw)),edge(nw,sw,0)];
    slab([east[0],east[1],west[1],west[0],east[0]],.083,0x8c8b80);
    for(const side of [east,west]){
      panel(side[0],side[1],-.31,.75,.28,0x9ea499);
      // Pale stiffened girder, visible between the two independent paths.
      const [a,b]=side,L=length(a,b);
      panel(a,b,.85,1.64,.17,0x9daeb1);
      for(const h of [.19,1.63])panel(a,b,h,.105,.33,0x7d939b);
      for(let i=0;i<=32;i++){
        const t=i*L/32;
        panel(offset(a,b,t-.05,0),offset(a,b,t+.05,0),.90,1.43,.28,0xb5bfc1);
      }
      for(const h of [1.83,2.09])beam(P(a,h),P(b,h),.041,0xadbbbc);
      for(let i=0;i<=40;i++){
        const point=mix(a,b,i/40);
        beam(P(point,1.68),P(point,2.11),.037,0xc4cbcb);
      }
    }
    for(const [a,b] of [bridgeEast,bridgeWest]){
      const len=length(a,b);
      for(const gap of [-.7175,.7175])panel(offset(a,b,0,gap),offset(a,b,len,gap),.112,.028,.074,0x889091);
    }
  }
  if(!nearby.has(key(...roofs[0][0])))return;
  const polygon=(pts,y,ink)=>slab([...pts,pts[0]],y,ink);
  // Tree lawn and concrete walk are distinct strips between traffic and the
  // ball field. The small public bus shelter is visible beside this field.
  const edgeA=[1303.2,919.1],edgeB=[1342.1,1027.6],at=(d,n)=>offset(edgeA,edgeB,d,n);
  polygon([at(0,0),at(112,0),at(112,7.3),at(0,7.3)],.062,0xbab9a9);
  for(const [a,b] of [[5,46],[48,76],[96,109]])polygon([at(a,.34),at(b,.34),at(b,2.45),at(a,2.45)],.075,0x8b956e);
  for(const d of [12,27,44,62,75,103]){
    const p=at(d,1.64);tree(...p,.83,1.10);beam(P(p,.076),P(p,2.05),.145,0x786956);
  }
  // Tree crowns behind (west of) the tram reservation. Leave the gaps for
  // access to the platforms. The eastern public shelter is across the road.
  const westGrove=[[1256.1,933.8],[1260.5,936],[1265.2,943.7],[1258.8,947.5],[1268.2,950.8],
    [1263.5,960.9],[1272.6,966.2],[1280.3,980.1],[1282.8,985.6],[1282.3,999.3],
    [1285.8,1015.5],[1289.2,1022.4],[1286.4,1037.2],[1272.3,1012.5],[1266,988.9],[1256.6,974.1],[1275.4,1030.3]];
  for(const [i,p] of westGrove.entries()){
    tree(...p,1.08+(i%4)*.10,1.28);beam(P(p,.06),P(p,3.17),.22,0x7a6e57);
  }
  // NLSC PHOTO2 and the June 2026 right-hand views locate the actual
  // shelter near this curb. The transit point alone falls in the roadway.
  const stop=(s,n)=>offset([1336.9,997.7],[1340.1,1006.8],s,n);
  panel(stop(.2,0),stop(8.8,0),2.67,.14,1.75,0x87958f);
  for(const d of [.35,4.5,8.65])beam(P(stop(d,.74),.08),P(stop(d,.74),2.65),.060,0x6b7c76);
  panel(stop(.42,.75),stop(8.52,.75),1.38,1.60,.08,0x8ca6a2);
  panel(stop(2,.695),stop(7,.695),1.43,1.21,.05,0x739e9c);
  panel(stop(1.3,.38),stop(7.25,.38),.52,.11,.34,0xa2a7a0);
  for(const [i,platform] of platforms.entries()){
    polygon(platform,.32,0xc6c3b6);
    const face=i===0?[platform[0],platform[5]]:[platform[2],platform[3]];
    panel(...face,.18,.26,.1,0xb6b5a9);panel(...face,.33,.016,.18,0xd7b564);
  }
  for(const line of rails)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(const r of [-.7175,.7175])panel(offset(a,b,0,r),offset(a,b,length,r),.112,.028,.074,0x889091);
  }
  // Long glass screen on the road-facing side of the station. Leave the
  // track-facing platform edge open. Plain, partial-fritted glass and slim
  // posts can be seen through in both directions, unlike the old solid shell.
  for(const [i,r] of roofs.entries()){
    const [a,b,c,d]=r,frame=(t,n)=>mix(mix(a,d,t),mix(b,c,t),n);
    const panes=[];
    for(const [p,q] of [[a,d],[b,c],[a,b],[d,c]]){
      panel(p,q,3.56,.18,.15,0xd0d2c6);
      panel(p,q,3.42,.09,.20,0xa5aaa0);
    }
    polygon(r,3.51,0xc3c8ba);
    const side=i===0?1:0;
    for(let j=0;j<=12;j++){
      const t=j/12,p=frame(t,side);
      beam(P(p,.31),P(p,3.51),j%3?.035:.062,0x9ba7a3);
      if(j%3===0){
        panel(frame(t,.03),frame(t,.97),3.39,.10,.10,0xb1b9b3);
        const fin=frame(t,i===0?.91:.09);
        beam(P(fin,3.59),P(fin,4.12),.051,0xcdd2c2);
      }
      if(j===12)continue;
      const q=frame((j+1)/12,side);
      for(const h of [.49,1.96,2.93])panel(p,q,h,.045,.055,0xabb3ae);
      const xyz=(point,y)=>[point[0],y,point[1]];
      panes.push(...xyz(p,.50),...xyz(q,.50),...xyz(p,2.92),...xyz(q,.50),...xyz(q,2.92),...xyz(p,2.92));
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(panes,3));geometry.computeVertexNormals();
    const glass=new THREE.MeshLambertMaterial({color:new THREE.Color(0x799593).convertSRGBToLinear(),transparent:true,opacity:.43,depthWrite:false,side:THREE.DoubleSide});
    const wall=new THREE.Mesh(geometry,glass);wall.name='經貿園區站外側玻璃屏';group(...r[0]).add(wall);
    for(const t of [.20,.52,.81]){
      const inside=frame(t,i===0?.80:.20);
      beam(P(inside,.33),P(inside,3.46),.10,0xa4afaa);
    }
    panel(frame(.24,.5),frame(.66,.5),.84,.10,.45,0xb8bfbc);
  }
  // Low silver rail on the roadway side, interrupted at both crossings.
  const vergeA=[1288.6,968.2],vergeB=[1312,1033.5],len=Math.hypot(vergeB[0]-vergeA[0],vergeB[1]-vergeA[1]);
  for(const [d0,d1] of [[3.7,20.2],[50.9,len-2.3]]){
    for(const h of [.32,.91])panel(offset(vergeA,vergeB,d0,0),offset(vergeA,vergeB,d1,0),h,.034,.045,0xbcc2ba);
    for(let t=d0;t<d1;t+=.46){const p=offset(vergeA,vergeB,t,0);beam(P(p,.15),P(p,.91),.023,0xbbc1b9);}
  }
}
