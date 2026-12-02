import streets from '../data/route-streets.js';

// Inner promenade, east of Whale Hall 02. The separate quayside path still
// follows the water. The limits are the camera projections at S11 +459/+527 m.
const source=streets.roads.find(([, , , ,p])=>p[0][0]===312&&p[0][1]===-192.1)?.[4];
const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
function split(line){
  const south=line.findIndex(p=>p[0]===237&&p[1]===-574.8);
  const north=line.findIndex(p=>p[0]===303.3&&p[1]===-711.3);
  if(south<1||north<=south)return null;
  const a=mix(line[south-1],line[south],.8855),b=mix(line[north-1],line[north],.33);
  return {before:[...line.slice(0,south),a],middle:[a,...line.slice(south,north),b],after:[b,...line.slice(north)]};
}
export const trackside=source&&split(source);
export const isWhaleWalk=line=>line===source&&trackside;

export function whaleWalkEdge({key,nearby,panel,beam,P}){
  if(!trackside||!trackside.middle.some(p=>nearby.has(key(...p))))return;
  const line=trackside.middle,distances=[0];
  for(let i=1;i<line.length;i++)distances.push(distances.at(-1)+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
  function at(d,side){
    let i=1;while(i<line.length-1&&d>distances[i])i++;
    const a=line[i-1],b=line[i],len=distances[i]-distances[i-1],p=mix(a,b,(d-distances[i-1])/len);
    return [p[0]-(b[1]-a[1])*side/len,p[1]+(b[0]-a[0])*side/len];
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
