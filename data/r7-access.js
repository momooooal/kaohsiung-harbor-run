// Optional R7-3 only. The public concourse, cabinet and WC are shared with R7-1.
// Zhongshan / Minquan north zebra from route-streets, also visible June 2026:
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ZMA7MOBpLvE_eh0NKqaUfw
// Northbound curb, shelter, park paving and elevator apron, June 2026:
// Az7o_Ji7UlKES_2C4ygZaw → WSdkwZAlSt9llv_ZpIU3Wg → -cHIC1Mcap0DE59s6ZnjMg
// → 4FUxxUbtFY794a3ltIWARQ → P7RGlLmnC3YiSaRj0WtONg → ziEn78bP1vHLL9j5MeHJ_g
// → 9U41w8aWYA1jkYYP-t12IA → hwgJdIcK76tnEMC8ynbMJA.
// KRTC R7-406(3): lift at 3, east arm of unpaid hall. Film 49c766b6
// 1:26–2:44 covers locker and west arm only. Cabin size/door operation,
// corridor dimensions, apron grades and kerb transitions are approximations.
import {world,local,path,lockerS} from './r7-concourse.js?v=r7-2';
import {stationExitById,exitPoint} from './station-exits.js';

const [X,Z]=exitPoint(stationExitById.get('R7-3'),3.94,-2.05);
const [x,s]=local({x:X,z:Z});
export const exit3={x,s,h:.8};
export const zebraStart=world(-4.3,-39.6);
export const parkEdge=[[-43,45.3],[-18,47.65],[13,50.2],[27,51.6],[68,55.3],[88,57],[108,58.9],[113,58.95]];
const curb=.118;
export const riseAt=t=>curb+(.8-curb)*Math.max(0,Math.min(1,(t-113)/12));
export function accessPaths(street,hall){
  const road=path([[...local(street),0],[-3.3,-39.62,.19],[.6,-39.7,.46],[7.5,-40,.49],
    [19.6,-40.3,.49],[27.2,-40.6,.49],[44.8,-41.28,.4],[46.7,-41.25,.22],
    [47.64,-40.91,.24],[48.12,-39.99,.32],[48.49,-37.35,.67],
    ...parkEdge.slice(1).map(([t,a])=>[a,t,.75]),[59,124.88,0],[59.35,125.94,.22],
    [60.15,126.36,.26],[61.23,126.32,.24],[61.96,125.78,.21],[x,124.62,.16],
    [x,s+2.55,0],[x,s,0]]);
  const lobby=path([[x,s,0],[x,s-2.15,0],[x,108.12,.73],[x-.22,106.7,.61],
    [x-1.08,105.64,.62],[x-2.5,105.26,.71],[33,105.26,1.21],
    // Keep the return line north of the freestanding ATM in the unpaid lobby.
    [29,105.59,1.15],[26.43,106.6,.77],[25.54,106.92,.56],[22.49,106.92,.56],
    [21.17,106.46,.74],[19.17,105.26,.95],
    [17.67,104.93,.67],[17.02,103.99,.64],[16.85,102.41,.76],[16.85,95,.94],[16.48,lockerS,0]]);
  const toilets=path(hall.points.filter(p=>p.s>=lockerS).map(p=>[p.x,p.s,p.s===lockerS?0:Math.max(.21,p.w-.31)]));
  return {road,lobby,toilets};
}
export function outdoorLevel(p,streetY,dist){
  if(dist<2)return streetY+(.084-streetY)*dist/2;
  if(p.x<44.8)return .084;
  if(p.s<113)return .084+(curb-.084)*Math.min(1,(p.x-44.8)/2);
  return p.x>60||p.s>125?exit3.h:riseAt(p.s);
}
