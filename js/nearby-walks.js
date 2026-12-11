import {c9Point,c9Stops,c9Walk,c9WalkingAdvice,c9SurfaceHeight} from './c9-passenger-walk.js';
import {museumEntranceVisit,museumPoint} from '../data/literature-entrance.js';

// NLSC PHOTO2, Haibian Road's northwestern zebra at the platform end.
// World coordinates use the same frame as the existing forecourt and station.
const vector=([x,z])=>new THREE.Vector3(x,0,z);
export function nearbyWalks(route,project){
  if(!['harbor-108','central-52'].includes(route))return [];
  const central=route==='central-52';
  const terminal={
    id:'terminal',label:'旅運中心門廳',joinLabel:'C9 旅運中心站',
    join:vector(c9Point(-64.7,central?-25:-1)),
    points:[...(central?[[-64.6,-10.8]]:[]),[-64.2,-7.1],[-55.7,-7.1],[-53.6,-7.1]].map(pair=>vector(c9Point(...pair))).concat(c9Walk.geometry[0].coordinates.map(project)),
    floor:c9SurfaceHeight,advice:c9WalkingAdvice,
    stop:c9Stops.at(-1).name
  };
  const walks=[terminal];
  if(central)walks.push({
    ...museumEntranceVisit,id:'literature',label:'文學館正門',joinLabel:'高雄文學館',
    join:vector(museumPoint(-46.2,-12.4)),
    points:[[-46,-16.8],[-32,-16.9],[-18,-16.9]].map(pair=>vector(museumPoint(...pair)))
      .concat(museumEntranceVisit.walk.geometry[0].coordinates.map(project)),
    floor:(x,z)=>museumEntranceVisit.floor(x,z),
    stop:'文學館正門外'
  });
  return walks;
}
export function serviceEntryLink(route,poi){
  if(['terminal','central-lrt-c9','harbor-lrt-c9'].includes(poi)&&['central-52','harbor-108'].includes(route))
    return ['入口導引','帶我到入口','terminal'];
  if(poi==='kaixuan'&&route==='harbor-108')return ['廁所服務','帶我到廁所','kaixuan-exit-3'];
  if(poi==='literature'&&route==='central-52')return ['入口導引','帶我到正門','literature'];
}
