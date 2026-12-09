import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gymSpur} from '../data/harbor-course.js';
import {applyFriendlyMapUpdates,applyFriendlyMapResources} from '../js/friendly-map-updates.js';
import {groupResources} from '../js/recommendations.js';
import {previewCourse} from '../js/preview-course.js';
import {defaultResourceTypes,resourcesForSelection,toggleResourceType,resourceSymbol} from '../js/resource-selection.js';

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
const cards=groupResources(mapCatalog,route,{includeOnRequest:true});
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
assert.deepEqual([...coords.slice(0,junction+1),...coords.slice(junction+added+1)],base);
assert(route.calculatedDistanceKm>main(original).calculatedDistanceKm);

assert.equal(new Set(mapCatalog.pois.map(p=>p.poiId)).size,mapCatalog.pois.length,'unique POIs');
assert.equal(new Set(mapCatalog.resources.map(r=>r.resourceId)).size,mapCatalog.resources.length,'unique resources');
assert.equal(new Set(ids).size,ids.length,'one card per place');
assert.deepEqual(ids,route.resourceOrder,'all resource cards have an itinerary position');
for(const id of ['taisugar-chenggong-restroom','library','pier2-dayong-restroom','pier2-penglai-restroom','takao-museum-restroom']){
  assert.deepEqual(cards.find(card=>card.poiId===id)?.services.map(s=>s.type),['toilet'],`${id}: do not infer water, showers or changing`);
}
assert(cards.find(card=>card.poiId==='dreammall').services.some(s=>s.type==='storage'&&s.runnerAccessConfirmed));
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
