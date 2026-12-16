// Street-side entrance of the Kaohsiung Literature Museum, Minsheng 2nd Rd 39.
// Building 323772775, north face. June 2026 Minsheng views
// JvLkDgEQeZg_NXgy4DpMjA and 6YdMxIp3kvMw1HqiP1MlWQ show the three
// risers. The reopened doorway is visible in the exterior photograph
// published 2025-10-29 at taiwan.chtsai.org/2025/10/29/gaoxiong_wenxueguan/.
// Scene dimensions are approximate. This visit ends outside the glass doors.
const west=[812.3,-1732.5],east=[826.2,-1737.2];
const width=Math.hypot(east[0]-west[0],east[1]-west[1]);
const dx=(east[0]-west[0])/width,dz=(east[1]-west[1])/width;
const x=(east[0]+west[0])/2,z=(east[1]+west[1])/2;
export const museumSteps={lower:.104,upper:.51,front:-13.70,tread:.44,count:3};
export function museumPoint(u,v){return [x+u*dx-v*dz,z+u*dz+v*dx];}
const depth=(px,pz)=>-(px-x)*dz+(pz-z)*dx;
const {lower,upper,front,tread,count}=museumSteps;
const lastRiser=front+(count-1)*tread;
const wheeled=mode=>mode==='wheelchair'||mode==='bike';
function onStair(px,pz){
  const v=depth(px,pz);
  const u=(px-x)*dx+(pz-z)*dz;
  return u>=-3.8&&u<=11.05&&v>front-.45&&v<lastRiser+.55;
}
function stairsBetween(a,b,mode){
  if(!wheeled(mode))return false;
  const from=depth(a.x,a.z),to=depth(b.x,b.z);
  const u=((a.x+b.x)*.5-x)*dx+((a.z+b.z)*.5-z)*dz;
  return u>=-3.8&&u<=11.05&&Math.abs(from-to)>.00001&&Math.min(from,to)<lastRiser+.55&&Math.max(from,to)>front-.45;
}
function floor(px,pz){
  const v=depth(px,pz);
  const u=(px-x)*dx+(pz-z)*dz;
  if(u< -14.5||u>19)return lower;
  if(v<front)return lower;
  if(v<lastRiser)return lower+(upper-lower)*(1+Math.floor((v-front)/tread))/count;
  const sill=Math.max(0,Math.min(1,(v+.18)/2.9));
  return upper+.098*sill;
}
const routePoints=[[-9.8,-16.9],[-2.05,-16.9],[-1.05,-16.65],[-.32,-16.05],[0,-15.25],
  [0,-14.35],[0,front],[0,front+tread],[0,lastRiser],[0,-10.48],[0,-7.42],[0,-2.30],[0,-.18],[0,1.53]];
const coordinates=routePoints.map(([u,v])=>{
  const [px,pz]=museumPoint(u,v);
  return [22.61-pz/110750,120.29+px/102820];
});
const stops=[[0,'museum-sidewalk','民生二路館前人行道'],[5,'museum-stair-foot','正門階梯前'],
  [10,'museum-upper-court','上層前庭'],[13,'museum-glass-doors','文學館正門外']].map(
    ([index,poiId,name])=>({poiId,name,coordinates:coordinates[index]}));
export const museumEntranceVisit={
  title:'從民生二路走到文學館正門',
  summary:'沿館前人行道走到三階石階，穿過前庭，抵達玻璃門外。',
  stops,walk:{variantId:'museum-front-steps',stopIds:stops.map(s=>s.poiId),geometry:[{segmentId:'museum-north-court',coordinates}]},
  floor,stairsBetween,canStand:(p,mode)=>!wheeled(mode)||!onStair(p.x,p.z),
  advice(mode){
    if(mode==='wheelchair')return '這個入口有三階，輪椅可到階梯前。無階進館方式請先洽文學館 07-261-1706。';
    if(mode==='bike')return '館前人行道請牽行。前庭有三階，自行車請在階梯前折返。';
    if(mode==='cane')return '從人行道到前庭有三階，請留意階緣與門前高差。扶手與無階入口仍需向館方確認。';
    return '從民生二路側上三階，穿過前庭，前方玻璃門是文學館正門。';
  }
};
