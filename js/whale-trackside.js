import streets from '../data/route-streets.js';
import {whaleParkingFixtures} from './whale-parking-landing.js';

// Inner promenade, east of Whale Hall 02. The separate quayside path still
// follows the water. The limits are the camera projections at S11 +459/+527 m.
const source=streets.roads.find(([, , , ,p])=>p[0][0]===312&&p[0][1]===-192.1)?.[4];
const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
function chain(line){
  const metres=[0];
  for(let i=1;i<line.length;i++)metres.push(metres[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
  function at(d,side=0){
    let i=1;while(i<line.length-1&&d>metres[i])i++;
    const a=line[i-1],b=line[i],length=metres[i]-metres[i-1],p=mix(a,b,(d-metres[i-1])/length);
    return [p[0]-(b[1]-a[1])*side/length,p[1]+(b[0]-a[0])*side/length];
  }
  return {at,metres};
}
function split(line){
  const south=line.findIndex(p=>p[0]===237&&p[1]===-574.8);
  const north=line.findIndex(p=>p[0]===303.3&&p[1]===-711.3);
  if(south<1||north<=south)return null;
  const a=mix(line[south-1],line[south],.8855),b=mix(line[north-1],line[north],.33);
  const before=[...line.slice(0,south),a],{at,metres}=chain(before);
  const edges=metres.concat(317.8,319.3,378,390,419,429,448.9,457.5).sort((a,b)=>a-b);
  // Vary only the west apron. The east edge continues beside the grass
  // tracks. The +449 m panorama looks directly along the next short join.
  function apron(d){
    if(d<317.8)return 0;
    if(d<319.3)return .65*(d-317.8)/1.5;
    if(d<=419)return .65;
    if(d<429)return .65+.30*(d-419)/10;
    if(d<=448.9)return .95+.09*(d-429);
    return (.95+.09*(448.9-429))*Math.max(0,(457.5-d)/(457.5-448.9));
  }
  return {before,at,approach:edges.map(d=>at(d,-apron(d)/2)),apronWidth:edges.map(apron),approachSurface:i=>edges[i]>=319.3?'quayHex':'path',
    middle:[a,...line.slice(south,north),b],after:[b,...line.slice(north)]};
}
export const trackside=source&&split(source);
export const isWhaleWalk=line=>line===source&&trackside;

export function whaleWalkEdge({key,nearby,panel,beam,P,tree,group}){
  if(!trackside||!trackside.middle.some(p=>nearby.has(key(...p))))return;
  const {at,metres:distances}=chain(trackside.middle);
  const approach=chain(trackside.before).at;
  for(const [d,side,size] of [[395,-6.1,.88],[406,-8.5,.95],[417,-6.4,.84]]){
    tree(...approach(d,side),size,1.05);
  }
  // At the north edge of the parking lot the grass verge gives way to a
  // raised terrace. Keep transverse walks clear. S11-back, November 2025.
  for(const [start,end,side] of [[319.3,378,-2.0],[392,417,-2.4]]){
    panel(approach(start,side),approach(end,side),.092,.075,.14,0xa5a298);
  }
  whaleParkingFixtures(approach,{panel,beam,P,group});
  const terrace=(d,offset)=>approach(d,-2.25-(d-429)*.09+offset);
  for(let d=429;d<448.9;d+=2.5){
    const end=Math.min(d+2.5,448.9),p=terrace(d,0),q=terrace(end,0);
    panel(p,q,.30,.44,.22,0xb4b0a3);
    for(const h of [.58,1.25])beam(P(p,h),P(q,h),.030,0xcdd1ca);
    for(let k=0;k<8;k++){const s=mix(p,q,k/8);beam(P(s,.50),P(s,1.25),k?.018:.033,0xcdd1ca);}
  }
  // Wood-panel crossings meet two distinct mapped footpaths on the street
  // side (782670998, 782671000). The runner stays west of both LRT tracks.
  for(const [end,next] of [
    [[22.6148175,120.2922354],[22.6147924,120.2922941]],
    [[22.6146271,120.2921344],[22.6145982,120.2921951]]
  ]){
    const x=(end[1]-120.29)*102820,z=(22.61-end[0])*110750;
    const dx=(next[1]-end[1])*102820,dz=(end[0]-next[0])*110750,len=Math.hypot(dx,dz);
    const board=(d,s)=>[x+(dx*d-dz*s)/len,z+(dz*d+dx*s)/len];
    for(let d=-6.9;d<=.2;d+=.25)panel(board(d,-1.05),board(d,1.05),.092,.014,.234,0x99846c);
    if(end[0]===22.6148175){
      // June 2026, from Haibian Road looking west (bYKDpCA2aDVBlC7WURRKzg).
      // Delineators mark the ends of the timber crossing. They do not run
      // down the promenade or span the track flangeways.
      for(const edge of [-7.10,.38]){
        for(const side of [-1,1]){
          for(const lateral of [1.10,1.77,2.44]){
            const foot=board(edge,side*lateral);
            beam(P(foot,.075),P(foot,.81),.046,0xc6a366);
            for(const h of [.43,.66])beam(P(foot,h),P(foot,h+.058),.048,0xe6e2cf);
          }
        }
      }
      // The open lawn and trees are behind the promenade's retaining rail.
      // Keep the transverse landing clear; the tree crowns are outside both
      // the east-side street and the running corridor.
      for(const [longitudinal,lateral,size] of [[-17.4,-10.2,1.04],[-19.7,1.4,.91],[-18.2,13.8,1.10]]){
        tree(...board(longitudinal,lateral),size,1.13);
      }
    }
  }
  // Terrace west of the running line. Leave the mapped transverse entries at
  // the first two intervening vertices clear. See the west-facing panoramas.
  const west=d=>-2.4-2.5*Math.sin(Math.PI*d/distances.at(-1))**2;
  const ends=[ [0,distances[1]-2],[distances[1]+2,distances[2]-2],[distances[3]+2,distances.at(-1)-5] ];
  for(const [start,end] of ends){
    if(end<=start)continue;
    const n=Math.ceil((end-start)/2.1);
    for(let i=0;i<n;i++){
      const d=start+(end-start)*i/n,e=start+(end-start)*(i+1)/n;
      const p=at(d,west(d)),q=at(e,west(e));
      panel(p,q,.29,.42,.24,0xbcb9aa);
      for(const h of [.58,1.25])beam(P(p,h),P(q,h),.028,0xd9dcd6);
      for(let j=0;j<7;j++){const foot=mix(p,q,j/7);beam(P(foot,.49),P(foot,1.25),j?.018:.034,0xd9dcd6);}
    }
  }
}
