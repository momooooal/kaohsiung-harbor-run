// Local metres. U follows the platforms to the southeast; V points toward
// the terminal. Origin is the southeast corner of mapped way 487774560.
// PHOTO2 locates the track crossing. Port access guide p.4, June 2026
// Haibian Rd and the March 2024 ground-level portico views locate the two
// separate crossings. Interior apron and facade dimensions are approximate.
export function c9Point(u,v){
  return [370.28+.89951*u-.4369*v,-163.07+.4369*u+.89951*v];
}
export function c9Frame(x,z){
  const dx=x-370.28,dz=z+163.07;
  return [dx*.89951+dz*.4369,-dx*.4369+dz*.89951];
}
const path=[[-10,-7.1],[-1,-7.1],[6.5,-7.1],[9.8,-7.1],[10.7,-6.2],
  [10.7,2.0],[10.4,3.1],[8.4,4.2],[3,6.1],[-3.6,8.8],[-5.8,11.6],
  [-5.9,15.7],[-3.1,26.3],[-2,28.2],[-1.2,29.65],[.10,30.78],[1.6,31.38],[3.9,31.38],
  [5.25,30.97],[13.6,28],[16.1,28.35],[17.7,30.0]];
const geo=([u,v])=>{const [x,z]=c9Point(u,v);return [22.61-z/110750,120.29+x/102820];};
const coordinates=path.map(geo);
export const c9Stops=[[0,'c9-platform','C9 月台東南端'],[5,'c9-rail','輕軌行人穿越處'],
  [11,'c9-drive','落客區行穿線'],[path.length-1,'c9-doors','旅運中心一樓門廳外']].map(([i,poiId,name])=>({poiId,name,coordinates:coordinates[i]}));
export const c9Walk={variantId:'c9-entrance',stopIds:c9Stops.map(s=>s.poiId),geometry:[{segmentId:'c9-passenger-walk',coordinates}]};
// Visual surface transitions at the two mapped platform ends, in scene metres.
// The slope is not a field measurement.
export const c9NorthLanding={foot:-61.5,top:-54,inside:-5.45,outside:-8.68};
export function c9PlatformLift(u){
  const {foot,top}=c9NorthLanding;
  return .20*Math.max(0,Math.min(1,(u-foot)/(top-foot),(7-u)/7));
}
export function c9SurfaceHeight(x,z){
  const [u,v]=c9Frame(x,z);
  if(v<-5&&v>-9)return .14+c9PlatformLift(u);
  return .14;
}
export function c9WalkingAdvice(mode){
  if(mode==='wheelchair')return '跨軌口、落客區緣石及門廳門檻的高差尚未量測。坡度與淨寬請先向旅運中心確認。';
  if(mode==='cane')return '跨軌時留意軌槽，穿過落客區前留意緣石與來車。';
  if(mode==='bike')return '本段以牽行預覽。跨軌及進入落客區請依現場號誌與指示。';
  return '沿月台端的通道跨軌，再從落客區行穿線走向玻璃門。請留意列車及接送車輛。';
}
