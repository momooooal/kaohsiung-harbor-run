import {mainLegs} from './mobility.js';

export const heartMapGeometryVersion='heart-map-same-side-20261209';

// Map-only correction. The adopted return already follows the shop side of
// Bo'ai 1st Road and the corrected Longxin/Panhua/Vision Bridge approaches.
// Reuse that connected path in both directions, without changing the shared
// route geometry consumed by 3D or the original route-card artwork.
export function applyFriendlyMapHeartGeometry(data){
  const route=data.routes.find(item=>item.variantId==='heart-5');
  if(!route||route.mapGeometryVersion===heartMapGeometryVersion)return data;
  const adopted=mainLegs(route);
  const out=adopted.find(leg=>leg.direction==='outbound');
  const back=adopted.find(leg=>leg.direction==='return');
  if(!out||!back||back.coordinates.length<2)throw new Error('願景橋往返路徑需要重新核對。');

  const station=data.pois.find(poi=>poi.poiId==='aozihdi');
  const exit=station?.exits?.find(item=>String(item.number)==='2');
  if(!exit?.coordinates)throw new Error('凹子底站 2 號出口位置需要重新核對。');
  const adoptedOutbound=back.coordinates.slice().reverse();
  const first=adoptedOutbound[0],next=adoptedOutbound[1];
  // Meet the already-adopted eastern pavement at the exit's latitude. This
  // short station approach is map approximation, not a surveyed entrance.
  const fraction=(exit.coordinates[0]-first[0])/(next[0]-first[0]);
  if(!Number.isFinite(fraction)||fraction<0||fraction>1)throw new Error('凹子底站東側人行道銜接點已變動。');
  const streetJoin=[exit.coordinates[0],Number((first[1]+fraction*(next[1]-first[1])).toFixed(8))];
  const outbound=[ [...exit.coordinates],streetJoin,...adoptedOutbound.slice(1).map(point=>[...point]) ];
  const inbound=outbound.slice().reverse().map(point=>[...point]);
  route.mapGeometry=[
    {segmentId:out.segmentId,direction:'outbound',coordinates:outbound},
    {segmentId:back.segmentId,direction:'return',coordinates:inbound}
  ];
  route.mapGeometryVersion=heartMapGeometryVersion;
  route.mapGeometrySource={
    checkedAt:'2026-12-09',
    provider:'Google Maps 步行規劃比對；沿用已採用的河岸與願景橋銜接',
    url:'https://www.google.com/maps/dir/?api=1&origin=22.6570267,120.3034271&destination=22.6526835,120.3031609&waypoints=22.6557793,120.3035926&travelmode=walking',
    method:'凹子底站 2 號出口短接既有東側人行道；博愛一路沿馬拉松世界門市側前進，在龍德路口依行穿線接往公園；願景橋折返後原路返回。',
    scope:'僅修正友善地圖的去回程一致性；步行規劃不是無障礙或自行車通行認證。'
  };
  route.mapNote='由凹子底站 2 號出口沿店家側前進，在龍德路口走行穿線接往公園；到願景橋後原路返回。';
  station.arrival={...station.arrival,label:'捷運 R13 凹子底站 2 號出口',
    description:'由 2 號出口出站，沿博愛二路及博愛一路店家側往馬拉松世界門市。',
    coordinates:[...exit.coordinates],checkedAt:'2026-12-09',
    precision:'沿用既有 2 號出口座標，Google 步行規劃比對接往店家方向。'};
  station.stationCoordinates=[...exit.coordinates];
  station.mapPlaces=(station.mapPlaces||[]).map(place=>({...place,arrival:{...place.arrival,coordinates:[...exit.coordinates]}}));
  return data;
}
