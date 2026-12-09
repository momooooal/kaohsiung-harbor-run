import {gymSpur} from '../data/harbor-course.js';

const harborId='harbor-108';
const geometryVersion='harbor-friendly-map-gym-20261209';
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
    leg.anchors=[...(leg.anchors||[]),[...gymSpur.at(-1)]];
    route.geometryVersion=geometryVersion;
    route.calculatedDistanceKm=Number(route.geometry.reduce((sum,item)=>sum+distanceKm(item.coordinates),0).toFixed(2));
    route.geometrySource={...route.geometrySource,checkedAt:'2026-12-09',method:'友善地圖依原圖卡納入泓荒之力往返段，沿成功二路、新光路及中華四路人行路徑接回港灣步道。'};
    route.mapNote='展覽館段沿新光路往返泓荒之力，再接港灣步道；請走人行道與行穿線。';
    route.routeAudit={...route.routeAudit,turn:'前鎮之星月台外折回時代大道；展覽館段往返泓荒之力後續行。',checkedAt:'2026-12-09'};
  }

  // The independent public toilet near Ruh Café is a map-only facility.
  const poiId='ruh5-public-toilet',name='公共廁所（路人咖啡五號店附近）',coordinates=[22.6188894,120.2856244];
  if(!data.pois.some(poi=>poi.poiId===poiId))data.pois.push({poiId,name,coordinates,mapPlaces:[{name,coordinates,infoUrl:'https://maps.app.goo.gl/mGC5dT2z1St5SEZn8'}]});
  if(!data.resources.some(item=>item.resourceId==='resource-'+poiId))data.resources.push({poiId,resourceId:'resource-'+poiId,routeIds:[harborId],services:[{type:'toilet',status:'verified',runnerAccessConfirmed:true}]});
  if(!route.resourceOrder.includes(poiId))route.resourceOrder.splice(route.resourceOrder.indexOf('ice'),0,poiId);
  return data;
}
