import {riverMapResources} from '../data/river-map-facilities.js';
import {gymMapServices,qianjinMapFacility} from '../data/harbor-map-venues.js';
import {routePosition} from './friendly-map-updates.js?v=20261209-5';
import {mainLegs} from './mobility.js';

const routeIds=['central-52','heart-5'];
const copy=value=>structuredClone(value);

function putRecord(records,key,record){
  const existing=records.find(item=>item[key]===record[key]);
  if(existing)Object.assign(existing,copy(record));else records.push(copy(record));
}

function updateServices(resource,services){
  for(const service of services){
    const index=resource.services.findIndex(item=>item.type===service.type);
    if(index<0)resource.services.push(copy(service));
    else resource.services[index]={...resource.services[index],...copy(service)};
  }
}

function applies(resource,route){
  return resource.routeIds?.includes(route.variantId)||route.stopIds.includes(resource.poiId)||
    resource.nearPoiIds?.some(id=>route.stopIds.includes(id));
}

// This overlay is applied only to the catalog fetched for the friendly map.
// It changes services and card order; route geometry, artwork and 3D stay intact.
export function applyRiverMapResources(data,routeId,transit={}){
  const route=data.routes.find(item=>item.variantId===routeId);
  if(!route||!routeIds.includes(routeId))return data;
  const additions=riverMapResources[routeId];
  const accessPoints=new Map(Object.entries(additions.accessPoints||{}));

  for(const entry of additions.facilities||[]){
    putRecord(data.pois,'poiId',entry.poi);
    putRecord(data.resources,'resourceId',{...entry.resource,accessEvidence:entry.accessEvidence});
    if(entry.routeAccessPoint)accessPoints.set(entry.poi.poiId,entry.routeAccessPoint);
  }
  for(const update of additions.updates||[]){
    const poi=data.pois.find(item=>item.poiId===update.poiId);
    if(poi&&update.poi)Object.assign(poi,copy(update.poi));
    const resource=data.resources.find(item=>item.resourceId===update.resourceId);
    if(resource){
      if(update.resource){
        const {services,...fields}=update.resource;
        Object.assign(resource,copy(fields));
        if(services)updateServices(resource,services);
      }
      resource.routeIds=[...new Set([...(resource.routeIds||[]),routeId])];
    }
    if(update.routeAccessPoint)accessPoints.set(update.poiId,update.routeAccessPoint);
  }

  if(routeId==='heart-5'&&route.mapGeometryVersion){
    const station=data.resources.find(resource=>resource.resourceId==='official-aozihdi');
    if(station){
      station.display={...station.display,entrance:'本路線由 2 號出口出發；廁所與飲水機位於地下 1 樓近 1 號出口。'};
      const transit=station.services.find(service=>service.type==='transit');
      if(transit)transit.publicNote='本路線由 2 號出口出發，輕軌 C24 可站外轉乘。';
    }
  }

  if(routeId==='central-52'){
    const gym=data.resources.find(item=>item.resourceId==='resource-gym');
    const gymPoi=data.pois.find(item=>item.poiId==='gym');
    if(gym){
      gym.services=copy(gymMapServices);
      gym.routeIds=[...new Set([...(gym.routeIds||[]),routeId])];
      gym.relation='新光路附近的友善店家，請依卡片導航前往。';
      gym.display={...gym.display,...copy(additions.gymDisplay||{}),condition:'使用前請先至一樓櫃檯登記。'};
      gym.accessEvidence=copy(additions.gymAccessEvidence||null);
    }
    if(gymPoi)Object.assign(gymPoi,{
      venueSourceType:'official',venueSource:'https://www.facebook.com/reel/1069094832714162',
      venueHours:'週一至五 08:00–23:00；週六 08:00–20:00；週日僅接受私人課程預約。',
      venueCheckedAt:'2026-12-09',publicGuide:{label:'店家運動驛站說明',url:'https://www.facebook.com/reel/1069094832714162'}
    });
    const qianjin=data.resources.find(item=>item.resourceId==='resource-qianjin');
    const qianjinPoi=data.pois.find(item=>item.poiId==='qianjin');
    if(qianjin&&qianjinPoi){
      Object.assign(qianjinPoi,copy(qianjinMapFacility.poi));
      const centralDisplay=copy(additions.qianjinDisplay||{});
      const previousRoutes=qianjin.routeIds||[];
      Object.assign(qianjin,copy(qianjinMapFacility.resource));
      qianjin.routeIds=[...new Set([...previousRoutes,routeId])];
      qianjin.relation='民生二路沿線的周邊場館；不改動跑步路線。';
      qianjin.display={...qianjin.display,proximity:'民生二路沿線場館。',...centralDisplay};
      qianjin.accessEvidence=copy(additions.qianjinAccessEvidence||null);
    }
  }

  const routeTransit=transit.routes?.[routeId]||{};
  const checkedAt=transit.checkedAt||'2026-12-09';
  for(const group of routeTransit.busGroups||[]){
    const coordinates=group.coordinates||group.stops[0].coordinates;
    putRecord(data.pois,'poiId',{
      poiId:group.poiId,name:group.name+'公車站',coordinates,busStops:group.stops,
      checkedAt,precision:'官方站位；乘車方向另列'
    });
    putRecord(data.resources,'resourceId',{
      resourceId:'resource-'+group.poiId,poiId:group.poiId,routeIds:[routeId],
      accessEvidence:copy(group.accessEvidence||{}),
      display:{entrance:group.accessNote,hours:'依各路線營運時間，點選路線查看即時到站。'},
      services:[{type:'transit',publicLabel:'公車',status:'verified',existenceVerified:true,runnerAccessConfirmed:true,lastCheckedAt:checkedAt,
        evidence:copy(transit.sources||[])}]
    });
    if(group.routeAccessPoint)accessPoints.set(group.poiId,group.routeAccessPoint);
  }
  for(const station of routeTransit.lightRail||[]){
    const poiId=station.poiId||'river-lrt-'+station.code.toLowerCase();
    const name='輕軌'+station.name+' '+station.code;
    const mapPlaces=station.platforms?.length?station.platforms.map(platform=>({
      name:platform.label+'月台',coordinates:platform.coordinates,infoUrl:station.url
    })):[{name,coordinates:station.coordinates,infoUrl:station.url}];
    putRecord(data.pois,'poiId',{
      poiId,name,coordinates:station.coordinates,address:station.address,
      mapPlaces,platforms:copy(station.platforms||[]),
      venueSourceType:'official',venueSource:station.url,checkedAt,
      precision:station.precision||'官方車站位置，請由指定入口進出'
    });
    putRecord(data.resources,'resourceId',{
      resourceId:'resource-'+poiId,poiId,routeIds:[routeId],
      display:{entrance:station.accessNote||station.address,hours:'依車站營運時間；請查看車站資訊。'},
      services:[{type:'transit',publicLabel:'輕軌',status:'verified',existenceVerified:true,runnerAccessConfirmed:true,
        publicNote:'請從指定路口與行穿線進出月台，勿穿越軌道。',lastCheckedAt:checkedAt,evidence:[{kind:'official',url:station.url,checkedAt}]}]
    });
    if(station.routeAccessPoint)accessPoints.set(poiId,station.routeAccessPoint);
  }

  // For the riverside out-and-back, list a place at its first outward visit.
  // The loop uses its complete direction of travel, including the return streets.
  const mapLegs=route.mapGeometry||mainLegs(route);
  const legs=routeId==='heart-5'?mapLegs.filter(leg=>leg.direction!=='return').slice(0,1):mapLegs;
  const coordinates=legs.flatMap(leg=>leg.coordinates);
  if(routeId==='heart-5'&&route.mapGeometry){
    const shop=data.pois.find(poi=>poi.poiId==='marathons-world-kaohsiung');
    // The revised walk follows the shop's east-side pavement in both
    // directions. Do not reuse the former west-side resource access point.
    if(shop?.coordinates)accessPoints.set(shop.poiId,shop.coordinates);
  }
  const ids=[...new Set(data.resources.filter(resource=>applies(resource,route)).map(resource=>resource.canonicalPoiId||resource.poiId))];
  const positions=new Map();
  for(const id of ids){
    const poi=data.pois.find(item=>item.poiId===id);
    const point=accessPoints.get(id)||poi?.mapResourceAccess||poi?.arrival?.coordinates||poi?.coordinates;
    positions.set(id,point?routePosition(coordinates,point):Infinity);
  }
  positions.set(route.stopIds[0],0);
  route.resourceOrder=ids.sort((a,b)=>(positions.get(a)??Infinity)-(positions.get(b)??Infinity));
  return data;
}
