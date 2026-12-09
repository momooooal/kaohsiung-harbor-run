import {harborMapGymBranch as gymSpur,harborMapGymEvidence} from '../data/harbor-map-gym-link.js';
import {harborMapFacilities,harborLibraryAccess} from '../data/harbor-map-facilities.js';
import {qianjinMapFacility,gymMapServices} from '../data/harbor-map-venues.js';

const harborId='harbor-108';
const geometryVersion='harbor-friendly-map-north-gym-20261209';
const samePoint=(a,b)=>a[0]===b[0]&&a[1]===b[1];

function distanceKm(coordinates){
  const rad=Math.PI/180;
  return coordinates.slice(1).reduce((total,b,i)=>{
    const a=coordinates[i],dLat=(b[0]-a[0])*rad,dLon=(b[1]-a[1])*rad;
    const h=Math.sin(dLat/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(dLon/2)**2;
    return total+6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));
  },0);
}

// Apply only to the catalog fetched by mountRecommendations. The 3D catalog,
// original route-card image, numbered stops and card hotspots stay untouched.
export function applyFriendlyMapUpdates(data){
  const route=data.routes.find(item=>item.variantId===harborId);
  if(!route)return data;
  if(route.geometryVersion!==geometryVersion){
    const leg=route.geometry.find(item=>item.coordinates.some(point=>samePoint(point,gymSpur[0])));
    if(!leg)throw new Error('The friendly-map gym junction needs to be checked against the current route.');
    const junction=leg.coordinates.findIndex(point=>samePoint(point,gymSpur[0]));
    leg.coordinates=[...leg.coordinates.slice(0,junction+1),...gymSpur.slice(1),...gymSpur.slice(0,-1).reverse(),...leg.coordinates.slice(junction+1)].map(point=>[...point]);
    leg.anchors=[...(leg.anchors||[])];
    const exhibitionPoint=data.pois.find(poi=>poi.poiId==='exhibition')?.coordinates;
    const exhibitionAnchor=exhibitionPoint?leg.anchors.findIndex(point=>samePoint(point,exhibitionPoint)):-1;
    leg.anchors.splice(exhibitionAnchor+1,0,[...gymSpur.at(-1)]);
    route.geometryVersion=geometryVersion;
    route.calculatedDistanceKm=Number(route.geometry.reduce((sum,item)=>sum+distanceKm(item.coordinates),0).toFixed(2));
    route.geometrySource={...route.geometrySource,checkedAt:'2026-12-09',method:'先沿展覽館南側與海側到北側接點，經新光路往返泓荒之力，返回同一接點後沿港灣續行。',evidence:harborMapGymEvidence};
    route.mapWalkingLinks=[{id:'harbor-map-north-gym',name:'展覽館北側—泓荒之力往返段',geometryId:leg.segmentId,coordinates:gymSpur.map(point=>[...point]),...harborMapGymEvidence}];
    route.mapNote='到展覽館北側後，先往返泓荒之力，再沿港灣往高流；過街請走行穿線。';
    route.routeAudit={...route.routeAudit,turn:'前鎮之星月台外折回時代大道；展覽館北側先往返泓荒之力，再接港灣主線。',checkedAt:'2026-12-09'};
  }

  // The independent public toilet near Ruh Café is a map-only facility.
  const poiId='ruh5-public-toilet',name='公共廁所（路人咖啡五號店附近）',coordinates=[22.6188894,120.2856244];
  if(!data.pois.some(poi=>poi.poiId===poiId))data.pois.push({poiId,name,coordinates,mapPlaces:[{name,coordinates,infoUrl:'https://maps.app.goo.gl/mGC5dT2z1St5SEZn8'}]});
  if(!data.resources.some(item=>item.resourceId==='resource-'+poiId))data.resources.push({poiId,resourceId:'resource-'+poiId,routeIds:[harborId],services:[{type:'toilet',status:'verified',runnerAccessConfirmed:true}]});
  if(!route.resourceOrder.includes(poiId))route.resourceOrder.splice(route.resourceOrder.indexOf('ice'),0,poiId);
  return data;
}

function putPoi(data,poi){
  const existing=data.pois.find(item=>item.poiId===poi.poiId);
  if(existing)Object.assign(existing,structuredClone(poi));else data.pois.push(structuredClone(poi));
}
function putResource(data,resource){
  const index=data.resources.findIndex(item=>item.resourceId===resource.resourceId);
  if(index<0)data.resources.push(structuredClone(resource));else data.resources[index]=structuredClone(resource);
}
function addService(resource,service){
  if(!resource.services.some(item=>item.type===service.type))resource.services.push(service);
}
function transitService(label,note,url){
  return {type:'transit',publicLabel:label,status:'verified',existenceVerified:true,runnerAccessConfirmed:true,publicNote:note,lastCheckedAt:'2026-12-09',evidence:[{kind:'official',url,checkedAt:'2026-12-09'}]};
}

// Locate each resource by its access point on the continuous itinerary. This
// orders cards only; it never moves the running line toward a resource marker.
export function routePosition(coordinates,point){
  const sy=111195,sx=sy*Math.cos(point[0]*Math.PI/180);
  let traveled=0,bestDistance=Infinity,bestPosition=0;
  for(let i=1;i<coordinates.length;i++){
    const a=coordinates[i-1],b=coordinates[i],dx=(b[1]-a[1])*sx,dy=(b[0]-a[0])*sy;
    const x=(point[1]-a[1])*sx,y=(point[0]-a[0])*sy,length=Math.hypot(dx,dy);
    const t=length?Math.max(0,Math.min(1,(x*dx+y*dy)/(length*length))):0;
    const distance=Math.hypot(x-t*dx,y-t*dy);
    if(distance<bestDistance-.01){bestDistance=distance;bestPosition=traveled+length*t;}
    traveled+=length;
  }
  return bestPosition;
}

export function applyFriendlyMapResources(data,transit){
  const route=data.routes.find(item=>item.variantId===harborId);
  if(!route)return data;
  const ids=new Set(route.resourceOrder);
  const accessPoints=new Map(harborMapFacilities.map(item=>[item.poi.poiId,item.routeAccessPoint]));
  for(const {poi,resource,accessEvidence} of harborMapFacilities){
    putPoi(data,poi);putResource(data,{...resource,accessEvidence});ids.add(poi.poiId);
  }

  const library=data.resources.find(item=>item.resourceId==='official-library');
  if(library){
    library.routeIds=[...new Set([...(library.routeIds||[]),harborId])];
    library.display={...library.display,entrance:harborLibraryAccess.entrance,proximity:'新光路旁，步行至總館入口約 1 分鐘。'};
    library.accessEvidence=harborLibraryAccess.accessEvidence;
    accessPoints.set('library',harborLibraryAccess.routeAccessPoint);ids.add('library');
  }

  const dreammall=data.pois.find(item=>item.poiId==='dreammall');
  const mallResource=data.resources.find(item=>item.resourceId==='official-dreammall');
  if(dreammall&&mallResource){
    dreammall.name='夢時代購物中心';
    dreammall.mapPlaces=[{name:dreammall.name,infoUrl:'https://www.dreammall.com.tw/service/service',address:dreammall.address,addressVerified:true}];
    dreammall.publicGuide={label:'寄物櫃位置與收費',url:'https://www.dreammall.com.tw/service/locker'};
    addService(mallResource,{type:'storage',status:'verified',existenceVerified:true,runnerAccessConfirmed:true,purchaseRequired:false,fee:'小格 30 元／3 小時；大格 50 元／3 小時',publicNote:'投幣寄物櫃，小格 30 元／3 小時、大格 50 元／3 小時。請自備零錢，於商場營業時間存取。1 樓服務台外快速電梯旁等處設有櫃位。',lastCheckedAt:'2026-12-09',evidence:[{kind:'official',url:'https://www.dreammall.com.tw/service/locker',checkedAt:'2026-12-09'}]});
  }

  const ferry=data.pois.find(item=>item.poiId==='ferry');
  const ferryResource=data.resources.find(item=>item.resourceId==='resource-ferry');
  const ferryUrl='https://kcs.kcg.gov.tw/Content_List.aspx?fid=9898&n=2EDF685BBC9D2857';
  if(ferry&&ferryResource){
    ferry.publicGuide={label:'鼓山—旗津航班與票價',url:ferryUrl};
    addService(ferryResource,transitService('渡輪','可搭渡輪往旗津，航班與票價請查看輪船公司公告。',ferryUrl));
  }
  const gym=data.resources.find(item=>item.resourceId==='resource-gym');
  if(gym){
    gym.relation='原圖卡指定往返段上的友善店家。';
    gym.services=gymMapServices.map(service=>structuredClone(service));
    gym.display={...gym.display,condition:'使用前請先至一樓櫃檯登記。'};
  }
  const gymPoi=data.pois.find(item=>item.poiId==='gym');
  if(gymPoi)Object.assign(gymPoi,{
    venueSourceType:'official',venueSource:'https://www.facebook.com/reel/1069094832714162',venueCheckedAt:'2026-12-09',
    venueHours:'週一至五 08:00–23:00；週六 08:00–20:00；週日僅接受私人課程預約。',
    publicGuide:{label:'店家運動驛站說明',url:'https://www.facebook.com/reel/1069094832714162'}
  });
  const qianjin=data.resources.find(item=>item.resourceId==='resource-qianjin');
  const qianjinPoi=data.pois.find(item=>item.poiId==='qianjin');
  if(qianjin&&qianjinPoi){
    Object.assign(qianjinPoi,structuredClone(qianjinMapFacility.poi));
    Object.assign(qianjin,structuredClone(qianjinMapFacility.resource));
    qianjin.accessEvidence=structuredClone(qianjinMapFacility.accessEvidence);
    qianjin.routeIds=[...new Set([...(qianjin.routeIds||[]),harborId])];
    accessPoints.set('qianjin',qianjinMapFacility.routeAccessPoint);ids.add('qianjin');
  }

  for(const group of transit.busGroups||[]){
    const name=group.name+'公車站',coordinates=group.stops[0].coordinates;
    putPoi(data,{poiId:group.poiId,name,coordinates,busStops:group.stops,locationSource:transit.sources?.find(source=>source.url.includes('/Bus/Station/'))?.url,checkedAt:transit.checkedAt,precision:'官方公車站位；不同乘車方向另列'});
    putResource(data,{resourceId:'resource-'+group.poiId,poiId:group.poiId,routeIds:[harborId],display:{entrance:group.accessNote,hours:'依各路線營運時間，點選路線查看即時到站。'},services:[transitService('公車','',transit.sources?.station||'https://ptx.transportdata.tw/MOTC/v2/Bus/Station/City/Kaohsiung?$format=JSON')]});
    ids.add(group.poiId);
  }
  for(const station of transit.lightRail||[]){
    const poiId='harbor-lrt-'+station.code.toLowerCase(),name='輕軌'+station.name+' '+station.code;
    const note=station.type==='高架車站'?'高架車站，請循站區指標由樓梯或電梯上月台。':'請從指定路口與行穿線進出月台，勿穿越軌道。';
    putPoi(data,{poiId,name,coordinates:station.coordinates,address:station.address,precision:station.precision,venueSourceType:'official',venueSource:station.url,checkedAt:transit.checkedAt,mapPlaces:[{name,coordinates:station.coordinates,infoUrl:station.url}]});
    putResource(data,{resourceId:'resource-'+poiId,poiId,routeIds:[harborId],display:{entrance:station.address,hours:'依車站營運時間；請查看車站資訊。'},services:[transitService('輕軌',note,station.url)]});
    ids.add(poiId);
  }
  const hamasen=data.pois.find(item=>item.poiId==='hamasen');
  if(hamasen)hamasen.publicGuide={label:'輕軌 C14 哈瑪星站資訊',url:'https://www.krtc.com.tw/KLRT/station_info?id=55932552d62b433b91b02437a86f0fd5'};

  // The exhibition's east side is encountered before the gym out-and-back.
  // The terminus and its nearby museum toilet belong at the end of the list.
  const coordinates=route.geometry.flatMap(leg=>leg.coordinates),positions=new Map();
  const parkGate=data.pois.find(poi=>poi.poiId==='park-g-toilet')?.coordinates;
  if(parkGate)accessPoints.set('park-office-toilet',parkGate);
  for(const id of ids){
    const poi=data.pois.find(item=>item.poiId===id),point=accessPoints.get(id)||poi?.coordinates;
    if(point)positions.set(id,routePosition(coordinates,point));
  }
  positions.set('shihjia',0);
  positions.set('dreammall',(positions.get('decathlon')||0)+1);
  const end=distanceKm(coordinates)*1000;
  positions.set('hamasen',end);positions.set('takao-museum-restroom',end+1);
  route.resourceOrder=[...ids].sort((a,b)=>(positions.get(a)??Infinity)-(positions.get(b)??Infinity));
  return data;
}
