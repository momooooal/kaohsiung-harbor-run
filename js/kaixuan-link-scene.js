// July 2026 Zhongshan / Shidai street views (public references in
// kaixuan-link-course.js). The coordinates are in the same local east/south
// grid as street-ground. Heights are visual approximations.
import {kaixuanPaving} from '../data/kaixuan-link-aprons.js';
import {kaixuanRoadside,stationStopGround,southernMedianDetails} from './kaixuan-roadside.js';
import {kaixuanStationPoint as station} from './kaixuan-road-fork.js';
import {westStationGround,westStationFrontage} from './kaixuan-west-station.js';
import {flyoverStreetFace} from './kaixuan-flyover-front.js';
import {shidaiEastGround,shidaiEastFrontage} from './shidai-east-frontage.js';
import {shidaiWestGround,shidaiWestFrontage,shidaiDoubleLineStart,shidaiPavilionKeys} from './shidai-west-frontage.js';
import streets from '../data/route-streets.js';
export {kaixuanPaving};
const shellKeys=new Set(['2500,1237','2486,1218','2503,1215','2533,1202']);
// Four schematic walking-infill polygons cut across the long roof rows
// opposite the bus stop. Their old shop walls and colliders must also go.
export const kaixuanRoofKeys=new Set([...shellKeys,...shidaiPavilionKeys,
  // July 2026: low station utilities and an open lawn at these three old infill polygons.
  '2605,1561','2599,1554','2563,1480','2645,1417','2648,1407','2648,1450','2645,1446']);
const southernWays=new Set(['1930.5,1480.8|2144.8,1406.1','2160.3,1400.3|2274.3,1359.8','2288.2,1354.7|2452.3,1296.2']);
export const timesMappedApron=line=>southernWays.has(line[0].join()+'|'+line.at(-1).join());

function frame(start,end){
  const dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz);
  return (s,r)=>[start[0]+(dx*s-dz*r)/length,start[1]+(dz*s+dx*r)/length];
}
const avenue=frame([2445.35,1300.42],[1936.78,1481.25]); // westward, +r toward road
const vehicularDeck=frame([2559.43,1387.73],[2847.86,1776.4]);
const roadwayBlocks=[[3,151],[195,292],[333,532]];
// The measured kerb-to-kerb opening at each side street continues past the
// first crossing. The far part of each street is outside this corridor.
export function timesSideRoad(line,strip){
  const first=line[0].join(),width=first==='2270.8,1346.6'?13.8:first==='2148.2,1390.7'?15.5:0;
  if(!width)return false;
  strip(line,line.map(p=>Math.hypot(p[0]-line[0][0],p[1]-line[0][1])<115?width:6),'road',.05);
  return true;
}

export function kaixuanLinkGround(quad,strip){
  westStationGround(quad,strip);
  shidaiEastGround(avenue,quad,strip);
  shidaiWestGround(avenue,quad,strip,southTrees);
  const band=(axis,a,b,l,r,h,type)=>quad(axis(a,l),axis(a,r),axis(b,l),axis(b,r),h,type);
  // Grass at the back of the northern avenue walk ends at the intersections.
  for(const [a,b] of [[2,158],[195,296],[328,541]])band(avenue,a,b,33.3,39.2,.036,'grass');
  // Shared junction bounded by the four surveyed crossings. Keep all
  // paint and corner paving above it, including the north/east connection.
  // The OSM vertices follow the middle of the zebra. Continue the road
  // under the outer halves of the bars as far as the corner apron.
  quad([2430.85,1270.2],[2476.7,1239.6],[2452.0,1299.0],[2496.6,1266.7],.047,'road');
  for(const [a,b] of roadwayBlocks){
    for(const r of [15.02,15.24])strip([avenue(shidaiDoubleLineStart(a),r),avenue(b,r)],.12,'yellow',.061);
    for(const r of [10,20])for(let s=a;s<b;s+=9)
      strip([avenue(s,r),avenue(Math.min(b,s+3.15),r)],.12,'line',.061);
  }
  // Red curb through the crossings would communicate a false continuous
  // barrier. Only the straight, visible sides of the three blocks are edged.
  for(const {id,ring,grade} of kaixuanPaving){
    if(grade)continue; // West-side painted curbs follow the individual parking bays.
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      if(Math.hypot(b[0]-a[0],b[1]-a[1])<26)continue;
      if(id==='kaixuan-7367'?b[1]>a[1]:b[0]<a[0])continue;
      strip([a,b],.13,'parkCurbRed',.073);
    }
  }
  // Distinct service carriageway against the east pavement. Its west
  // boundary narrows towards the flyover approach at the formal R6 turn.
  for(const [a,b] of [[5,82],[82,150],[150,222],[222,292]]){
    band(station,a,b,1.4,42.8,.048,'road');
    for(let s=a+2;s+3<b;s+=9){
      const r=s>=55&&s<140?8.38:6.7;
      strip([station(s,r),station(s+3,r)],.12,'line',.061);
    }
  }
  band(station,10,182,-8.5,-1.75,.037,'grass');
  stationStopGround(station,quad,strip);
}

// PHOTO2 crown centres along the south curb / opposite verge; canopy spans
// are approximate. Open corners in the lists are the actual intersecting roads.
const southTrees=[10,19,27,36,52,62,72,81,90,98,107,118,128,138,147,
  194,204,214,223,233,244,254,265,276,283,332,342,352,363,375,395,405,
  415,425,435,446,456,467,479,489,499,510,523,531];
const northTrees=[10,19,30,40,50,60,74,85,95,106,117,127,137,147,155,
  166,175,185,198,208,218,229,240,251,263,274,284,296,305,314,324,
  334,345,355,367,377,387,397,407,417,430,440,450,461,472,482,493,504,514,525,535];

export function kaixuanLinkStructures({nearby,key,group,panel,beam,P,tree,slab}){
  westStationFrontage({nearby,key,group,panel,beam,P,tree,slab});
  shidaiEastFrontage(avenue,{nearby,key,panel,beam,P,tree,group});
  shidaiWestFrontage(avenue,{nearby,key,panel,beam,P,tree,slab});
  southernMedianDetails({key,nearby,panel,group});
  kaixuanRoadside(station,{nearby,key,panel,group});
  if(![[2445,1300],[2200,1390],[1936,1481],[2640,1450]].some(p=>nearby.has(key(...p))))return;
  for(const [stations,r] of [[southTrees,2.9],[northTrees,30.2]])
    for(const s of stations)tree(...avenue(s,r),.81+.13*Math.abs(Math.sin(s)),.95);

  // The ground-running street has a tree / grass setback in front of the
  // boundary wall. The rider does not enter the wall or the elevated road.
  for(const s of [22,42,67,92,116,142,169])tree(...station(s,-5.5),.9,1.03);
  // The long planted island at the flyover belongs to stationStreetFurniture.
  // This short nose at Shidai is separate from it.
  panel(station(4,17),station(22,17),.26,.46,3.2,0x97796b);
  panel(station(4,17),station(22,17),.75,.7,3.02,0x697f4e);
  // The boundary already exists as mapped wall 94058377 / 369452958.
  // Keep the low pitched rooflines that can be seen above it from the
  // north crossing. The generic shopfronts on these four footprints falsely
  // suggested shops opening directly off the pavement.
  for(const [,ring] of streets.buildings){
    if(!shellKeys.has(ring[0].map(Math.round).join()))continue;
    const [a,b,c,d]=ring,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
    const base=ring[0][0]===2500.3?3.1:3.8,rise=1.55;
    for(let i=1;i<ring.length;i++)panel(ring[i-1],ring[i],base/2,base,.15,0xa6aaa0);
    const sides=len(a,b)>len(b,c)?[[a,b,c,d],[d,c,b,a]]:[[a,d,c,b],[b,c,d,a]];
    const [v,w,x,y]=sides[0],faces=[];
    for(const [left,right] of [[v,y],[w,x]]){
      const apex=mid(left,right);
      faces.push(left[0],base,left[1],right[0],base,right[1],apex[0],base+rise,apex[1]);
    }
    const gable=new THREE.BufferGeometry();
    gable.setAttribute('position',new THREE.Float32BufferAttribute(faces,3));gable.computeVertexNormals();
    group(...a).add(new THREE.Mesh(gable,new THREE.MeshLambertMaterial({color:0x9da69d,side:THREE.DoubleSide})));
    for(const [v,w,x,y] of sides){
      const peak1=mid(w,x),peak2=mid(v,y);
      slab([v,w,peak1,peak2,v],base,0x8d9c95,p=>(p===peak1||p===peak2)?rise:0);
    }
  }
  // Separate instanced model for the R6 vehicular flyover (OSM 89295537,
  // 89295584, level 1). The pale pedestrian/cycle skyway further south is
  // supplied by mappedTransit. No slope is applied to the player here.
  const length=484;
  function deckHeight(s){
    let t=Math.max(0,Math.min(1,s/132,(length-s)/134));
    return .08+6.75*t*t*(3-2*t);
  }
  if(nearby.has(key(...station(226,29))))flyoverStreetFace(panel,deckHeight);
  for(let from=0;from<length;from+=80){
    const to=Math.min(length,from+80),center=vehicularDeck((from+to)/2,0);
    if(!nearby.has(key(...center)))continue;
    const p=[],c=[];
    function rectangle(a,b,d,e,tint){
      const color=new THREE.Color(tint).convertSRGBToLinear();
      for(const v of [a,b,d,d,b,e]){p.push(...v);c.push(color.r,color.g,color.b);}
    }
    function at(s,r,y){
      const q=vehicularDeck(s,r);return [q[0],Math.max(.055,deckHeight(s)+y),q[1]];
    }
    for(let a=from;a<to;a+=4){
      const b=Math.min(to,a+4);
      rectangle(at(a,-9.6,0),at(a,9.6,0),at(b,-9.6,0),at(b,9.6,0),0x5d605e);
      for(const r of [-9.6,9.6]){
        rectangle(at(a,r,-1.1),at(a,r,.83),at(b,r,-1.1),at(b,r,.83),0x95958b);
        const inside=r-Math.sign(r)*.36;
        rectangle(at(a,inside,.83),at(a,r,.83),at(b,inside,.83),at(b,r,.83),0xbabbb0);
      }
      rectangle(at(a,-9.6,-1.1),at(b,-9.6,-1.1),at(a,9.6,-1.1),at(b,9.6,-1.1),0x87867d);
      if(Math.floor(a/4)%2===0)for(const r of [-4.7,4.7])
        rectangle(at(a,r,.012),at(a,r+.12,.012),at(b,r,.012),at(b,r+.12,.012),0xd7d7c9);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
    mesh.name='中山凱旋陸橋行車橋面';group(...center).add(mesh);
  }
  for(let s=88;s<length-80;s+=28){
    beam(P(vehicularDeck(s,0),.05),P(vehicularDeck(s,0),deckHeight(s)-.8),1.25,0x97988d);
  }
}
