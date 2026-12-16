import assert from 'node:assert/strict';
import fs from 'node:fs';
import {harborMapGymBranch as gymSpur} from '../data/harbor-map-gym-link.js';
import {applyFriendlyMapUpdates,applyFriendlyMapResources} from '../js/friendly-map-updates.js';
import {groupResources} from '../js/recommendations.js';
import {previewCourse} from '../js/preview-course.js';
import {defaultResourceTypes,resourcesForSelection,toggleResourceType,resourceSymbol} from '../js/resource-selection.js';
import {geographicEdges} from '../js/leaflet-route-map.js';
import {edgeKey} from '../js/mobility.js';
import {applyRiverMapResources} from '../js/river-map-resources.js';

const load=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const catalog=load('../data/recommendations.json');
const transit=load('../data/harbor-map-transit.json');
const original=structuredClone(catalog);
const main=data=>data.routes.find(route=>route.variantId==='harbor-108');
const before3D=structuredClone(previewCourse(main(catalog)));
const mapCatalog=structuredClone(catalog);
applyFriendlyMapUpdates(mapCatalog);
applyFriendlyMapResources(mapCatalog,transit);
const route=main(mapCatalog);
const cards=groupResources(mapCatalog,route,{includeOnRequest:true,includeVenueFacilities:true});
const ids=cards.map(card=>card.poiId);
const defaultSelection=new Set(defaultResourceTypes);
const defaultCards=resourcesForSelection(cards,defaultSelection);
assert(defaultCards.length>0&&defaultCards.length<cards.length);
assert(defaultCards.every(card=>card.services.some(s=>s.type==='toilet'||s.type==='water')),'the first map view only includes toilets and water points');
assert(!defaultCards.some(card=>card.poiId.startsWith('harbor-bus-')),'bus-only stops stay hidden until selected');
const withTransit=toggleResourceType(defaultSelection,'transit');
assert(withTransit.has('toilet')&&withTransit.has('water')&&withTransit.has('transit'),'adding a choice keeps the previous choices');
assert(resourcesForSelection(cards,withTransit).some(card=>card.poiId.startsWith('harbor-bus-')));
assert.deepEqual(toggleResourceType(withTransit,'transit'),defaultSelection,'a second click only removes that choice');
assert.deepEqual(resourcesForSelection(cards,new Set()),[],'clearing choices must not show all points');
assert.equal(resourceSymbol([{type:'toilet'}]),'廁');
assert.equal(resourceSymbol([{type:'water'}]),'水');
assert.equal(resourceSymbol([{type:'toilet'},{type:'water'}]),'⭐');
assert.equal(resourceSymbol([{type:'toilet'},{type:'toilet'}]),'廁','duplicate evidence is not a second service');
const precedes=(first,next)=>assert(ids.indexOf(first)>=0&&ids.indexOf(first)<ids.indexOf(next),`${first} must precede ${next}`);

// Only the independently fetched 2D catalog receives this overlay.
assert.deepEqual(catalog,original,'the shared catalog must not be mutated');
assert.deepEqual(previewCourse(main(catalog)),before3D,'the original 3D course must not change');
assert.deepEqual(mapCatalog.cards,original.cards,'the original route-card artwork and hotspots must not change');
for(const key of ['cardId','cardStopIds','cardPlaceGroups','stopIds'])assert.deepEqual(route[key],main(original)[key],key);
assert.deepEqual(mapCatalog.routes.filter(r=>r.variantId!=='harbor-108'),original.routes.filter(r=>r.variantId!=='harbor-108'));

// The mandatory gym visit is a continuous out-and-back; removing it must
// recover the original running line with no other side changes.
const coords=route.geometry[0].coordinates;
const base=main(original).geometry[0].coordinates;
const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const junction=base.findIndex(point=>equal(point,gymSpur[0]));
const added=2*(gymSpur.length-1);
assert(junction>=0);
assert.deepEqual(coords.slice(junction,junction+gymSpur.length),gymSpur);
assert.deepEqual(coords.slice(junction+gymSpur.length-1,junction+added+1),[...gymSpur].reverse());
assert.deepEqual(coords,base);
assert.deepEqual(before3D.coordinates.slice(before3D.start),coords);
assert(!coords.some(p=>equal(p,[22.607904,120.296729])));
assert.equal(coords.filter(p=>equal(p,gymSpur.at(-1))).length,1);
const sourceEdges=new Map();
const branchEdges=geographicEdges(route,{edges:sourceEdges});
assert.equal(sourceEdges.size,0,'never mutate the shared audit');
const firstEdge=branchEdges.get(edgeKey(gymSpur[0],gymSpur[1],route.geometry[0].segmentId));
assert.equal(firstEdge.modes.walk.status,'supported');
assert.equal(firstEdge.modes.run.status,'conditional');
assert.equal(firstEdge.modes.wheelchair.status,'unverified','walking directions do not certify wheelchair access');

assert.equal(new Set(mapCatalog.pois.map(p=>p.poiId)).size,mapCatalog.pois.length,'unique POIs');
assert.equal(new Set(mapCatalog.resources.map(r=>r.resourceId)).size,mapCatalog.resources.length,'unique resources');
assert.equal(new Set(ids).size,ids.length,'one card per place');
assert.deepEqual(ids,route.resourceOrder,'all resource cards have an itinerary position');
for(const id of ['taisugar-chenggong-restroom','library','pier2-dayong-restroom','pier2-penglai-restroom','takao-museum-restroom']){
  assert.deepEqual(cards.find(card=>card.poiId===id)?.services.map(s=>s.type),['toilet'],`${id}: do not infer water, showers or changing`);
}
assert(cards.find(card=>card.poiId==='dreammall').services.some(s=>s.type==='storage'&&s.runnerAccessConfirmed));
const changing=cards.find(card=>card.poiId==='gym').services.find(s=>s.type==='changing');
assert(changing?.runnerAccessConfirmed&&changing.fee==='免費','the gym operator confirms free changing');
const qianjin=cards.find(card=>card.poiId==='qianjin');
assert.deepEqual(qianjin.services.map(s=>s.type),['toilet','shower','changing'],'do not infer public water or storage from a tearoom or reviews');
assert(qianjin.services.every(s=>s.existenceVerified&&!s.runnerAccessConfirmed&&s.fee===null),'venue facilities must not imply free or approved standalone runner access');
assert.match(qianjin.display.condition,/先洽櫃檯/);
assert.match(qianjin.display.proximity,/17 分鐘/,'the sports centre is outside the three-minute corridor');
assert(!groupResources(mapCatalog,route).some(card=>card.poiId==='qianjin'),'unqualified service listings must not include venue-only facilities');
for(const pair of [['park-g-toilet','park-office-toilet'],['exhibition','library'],['library','gym'],['ruh5-public-toilet','pier2-dayong-restroom'],['pier2-dayong-restroom','pier2-penglai-restroom'],['hamasen','takao-museum-restroom']])precedes(...pair);

for(const group of transit.busGroups){
  assert(ids.includes(group.poiId));
  const poi=mapCatalog.pois.find(p=>p.poiId===group.poiId);
  assert.deepEqual(poi.busStops,group.stops,'keep both directions and first/last-stop flags');
  for(const stop of poi.busStops){
    assert(stop.coordinates.length===2&&stop.coordinates.every(Number.isFinite));
    assert(stop.routes.length>0);
    for(const item of stop.routes){
      const url=new URL(item.url);
      assert.equal(url.origin,'https://ibusplus.tbkc.gov.tw');
      assert.equal(url.pathname,'/routeInfo');
      assert.equal(url.searchParams.get('routeId'),item.routeId);
      assert.equal(url.searchParams.get('routeName'),item.name);
    }
  }
}
assert(transit.busGroups.flatMap(g=>g.stops).some(s=>s.routes.some(r=>r.last&&!r.first)),'retain alighting-only termini');
for(const station of transit.lightRail)assert(ids.includes('harbor-lrt-'+station.code.toLowerCase()));

const once=structuredClone(mapCatalog);
applyFriendlyMapUpdates(mapCatalog);applyFriendlyMapResources(mapCatalog,transit);
assert.deepEqual(mapCatalog,once,'repeated mounting must not duplicate the gym detour or cards');
const offline=structuredClone(catalog);
applyFriendlyMapUpdates(offline);applyFriendlyMapResources(offline,{});
const offlineCards=groupResources(offline,main(offline),{includeOnRequest:true});
assert(offlineCards.some(c=>c.poiId==='gym')&&offlineCards.some(c=>c.poiId==='pier2-penglai-restroom'),'base map and confirmed facilities survive a transit download failure');
console.log(`Friendly map checks passed (${cards.length} resource cards; original cards and 3D preserved).`);

const riverTransit=load('../data/river-map-transit.json');
for(const routeId of ['central-52','heart-5']){
  const river=structuredClone(original);
  applyRiverMapResources(river,routeId,riverTransit);
  const itinerary=river.routes.find(item=>item.variantId===routeId);
  const before=original.routes.find(item=>item.variantId===routeId);
  const resources=groupResources(river,itinerary,{includeOnRequest:true,includeVenueFacilities:true});
  const resourceIds=resources.map(item=>item.poiId);
  const visible=resourcesForSelection(resources,new Set(defaultResourceTypes));
  assert.equal(resourceIds[0],itinerary.stopIds[0],'start-point services remain first');
  assert.equal(new Set(resourceIds).size,resourceIds.length,'one card per place');
  assert.deepEqual(river.cards,original.cards,'all original artwork and hotspots stay intact');
  for(const route of river.routes){
    const unchanged=original.routes.find(item=>item.variantId===route.variantId);
    const {resourceOrder,...actual}=route,{resourceOrder:previousOrder,...expected}=unchanged;
    assert.deepEqual(actual,expected,'service additions never change route geometry, descriptions, stops or 3D');
    assert.deepEqual(previewCourse(route),previewCourse(unchanged),'3D paths remain identical');
  }
  assert(visible.every(item=>item.services.some(s=>s.type==='water'||s.type==='toilet')));
  assert(!visible.some(item=>item.services.every(s=>s.type==='transit')),'transit-only markers are hidden initially');
  const plusTransit=resourcesForSelection(resources,toggleResourceType(new Set(defaultResourceTypes),'transit'));
  assert(visible.every(item=>plusTransit.includes(item)),'adding transport retains the original service matches');
  assert(plusTransit.length>visible.length);
  for(const entry of riverTransit.routes[routeId].busGroups){
    const poi=river.pois.find(item=>item.poiId===entry.poiId);
    assert(resourceIds.includes(entry.poiId));
    assert.deepEqual(poi.busStops,entry.stops,'keep every direction, destination and stop position');
    for(const stop of poi.busStops)for(const service of stop.routes){
      const url=new URL(service.url);
      assert.equal(url.origin,'https://ibusplus.tbkc.gov.tw');
      assert.equal(url.pathname,'/routeInfo');
      assert.equal(url.searchParams.get('routeId'),service.routeId);
      assert.equal(url.searchParams.get('routeName'),service.name);
    }
  }
  const once=structuredClone(river);applyRiverMapResources(river,routeId,riverTransit);
  assert.deepEqual(river,once,'repeated mounting must not duplicate cards or services');
  const withoutTransit=structuredClone(original);applyRiverMapResources(withoutTransit,routeId,{});
  const offlineRoute=withoutTransit.routes.find(item=>item.variantId===routeId);
  const offlineResources=groupResources(withoutTransit,offlineRoute,{includeOnRequest:true,includeVenueFacilities:true});
  assert(visible.every(item=>offlineResources.some(other=>other.poiId===item.poiId)),'confirmed facilities survive transit download failure');
  if(routeId==='heart-5'){
    assert.deepEqual(visible.map(item=>item.poiId),['aozihdi','marathons-world-kaohsiung','heart-park-b-restroom','panhua-restroom','huameng-station-restroom']);
    assert(!resourceIds.includes('hakka'),'unconfirmed construction-period access stays out of confirmed services');
    assert(!resourceIds.includes('heart'),'a general park centre must not be a second toilet pin');
    assert(resources.find(item=>item.poiId==='aozihdi').services.some(s=>s.type==='water'&&s.fee==='免費'));
    assert(resources.find(item=>item.poiId==='marathons-world-kaohsiung').services.every(s=>s.accessPolicy==='staff-consent'));
    assert(resourceIds.indexOf('heart-lrt-c24')<resourceIds.indexOf('marathons-world-kaohsiung'),'the C24 intersection is before the shop on the outward walk');
    const c24=river.pois.find(item=>item.poiId==='heart-lrt-c24');
    assert.equal(c24.mapPlaces.length,2,'keep both C24 platforms and their separate navigation targets');
    assert.notDeepEqual(c24.mapPlaces[0].coordinates,c24.mapPlaces[1].coordinates);
  }else{
    const centre=resources.find(item=>item.poiId==='qianjin');
    assert(centre.services.every(s=>s.fee===null&&!s.runnerAccessConfirmed));
    assert(!centre.display.proximity.includes('17'),'do not copy the harbor route detour into this route');
    assert(resources.find(item=>item.poiId==='gym').services.some(s=>s.type==='changing'&&s.fee==='免費'));
    assert.match(resources.find(item=>item.poiId==='gym').display.proximity,/3 分鐘/);
    for(const id of ['r8','r9'])assert(resources.find(item=>item.poiId===id).services.some(s=>s.type==='water'&&s.fee==='免費'));
    assert.equal(resources.find(item=>item.poiId==='r8').services.find(s=>s.type==='storage').fee,'20 元／2 小時起');
    for(const [a,b] of [['love-east-restroom','qianjin'],['qianjin','literature'],['literature','central-park-south-restroom'],['central-park-south-restroom','r9'],['r9','cpc-zhongshan2-restroom'],['cpc-dazhong-restroom','r8'],['r8','gym']]){
      assert(resourceIds.indexOf(a)<resourceIds.indexOf(b),`${a} must be before ${b} on the current loop`);
    }
  }
  console.log(`${routeId}: ${resources.length} service cards; ${visible.length} default markers; filtering, itinerary and isolation checks passed.`);
}
