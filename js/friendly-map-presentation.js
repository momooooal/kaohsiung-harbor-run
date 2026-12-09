// Apply to the friendly map's separately fetched catalog only. The original
// artwork, its numbered labels, shared route geometry and 3D catalog are intact.
export function applyFriendlyMapPresentation(data){
  const shihjia=data.pois.find(poi=>poi.poiId==='shihjia');
  if(shihjia){
    shihjia.name='捷運獅甲站';
    shihjia.placeNames=['捷運獅甲站'];
    shihjia.mapPlaces=(shihjia.mapPlaces||[]).filter(place=>/獅甲/.test(place.name));
    if(shihjia.arrival)shihjia.arrival.description='建議從 1 號出口到中山三路人行道出發。';
    const resource=data.resources.find(item=>item.resourceId==='resource-shihjia');
    if(resource?.display)resource.display.condition='飲水及寄物在捷運站內。部分置物櫃最低以 2 小時計費，依櫃體公告。';
  }

  const decathlon=data.pois.find(poi=>poi.poiId==='decathlon');
  const dreammall=data.pois.find(poi=>poi.poiId==='dreammall');
  if(decathlon){
    // Reuse the mall location already checked in the former combined card.
    // It remains a separate resource; walking navigation uses its official
    // street address, not this building-centre marker.
    const mallPlace=decathlon.mapPlaces?.find(place=>/夢時代/.test(place.name));
    if(dreammall&&mallPlace?.coordinates&&!dreammall.coordinates){
      dreammall.coordinates=[...mallPlace.coordinates];
      dreammall.locationSource=mallPlace.infoUrl;
      dreammall.precision='已核對的商場位置；請依導航與現場標示前往入口。';
    }
    if(dreammall){
      // The route passes the mall's northern Times Boulevard frontage after
      // leaving Decathlon. This existing route vertex is for card ordering,
      // not a newly asserted entrance or a diversion toward the building.
      dreammall.mapResourceAccess=[22.5959224,120.3058184];
    }
    decathlon.name='迪卡儂亞灣店';
    decathlon.placeNames=['迪卡儂亞灣店'];
    decathlon.mapPlaces=(decathlon.mapPlaces||[])
      .filter(place=>/迪卡儂/.test(place.name))
      .map(place=>({...place,name:'迪卡儂亞灣店'}));
  }

  const central=data.routes.find(route=>route.variantId==='central-52');
  if(central?.display?.description){
    central.display.description=central.display.description
      .replace('圖卡標示 5.2 公里，本次步行規劃約 6.0 公里，地圖路徑約 5.97 公里。','').trim();
  }
  return data;
}
