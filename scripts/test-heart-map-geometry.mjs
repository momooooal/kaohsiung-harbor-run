import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mainLegs} from '../js/mobility.js';
import {visionTurn} from '../js/vision-course.js';
import {applyFriendlyMapHeartGeometry,heartMapGeometryVersion} from '../js/friendly-map-heart-geometry.js';

const source=JSON.parse(readFileSync(new URL('../data/recommendations.json',import.meta.url),'utf8'));
const raw=source.routes.find(route=>route.variantId==='heart-5');
const original=structuredClone(raw);
const originalStation=structuredClone(source.pois.find(poi=>poi.poiId==='aozihdi'));
const adopted=mainLegs(raw);
applyFriendlyMapHeartGeometry(source);
const [out,back]=raw.mapGeometry;

assert.equal(raw.mapGeometryVersion,heartMapGeometryVersion);
assert.deepEqual(out.coordinates,back.coordinates.slice().reverse(),'去程與回程必須沿同一條路徑');
assert.deepEqual(back.coordinates.slice(0,-2),adopted[1].coordinates.slice(0,-1),'出口短接以外保留已校正的河岸、盤花公園及願景橋接法');
assert.deepEqual(out.coordinates.at(-1),visionTurn,'保留圖卡指定的願景橋折返位置');
assert.deepEqual(out.coordinates[0],back.coordinates.at(-1),'起終點保持一致');
assert.equal(out.segmentId,'heart-5-out');
assert.equal(back.segmentId,'heart-5-return');
const station=source.pois.find(poi=>poi.poiId==='aozihdi');
const exit2=station.exits.find(exit=>String(exit.number)==='2').coordinates;
assert.deepEqual(out.coordinates[0],exit2,'跑步地圖起點應接到店家側的 2 號出口');
assert.deepEqual(station.arrival.coordinates,exit2,'起終點導航與路線同側');
assert.deepEqual(station.stationCoordinates,exit2,'車站圖標與出發出口一致');
assert(station.mapPlaces.every(place=>JSON.stringify(place.arrival.coordinates)===JSON.stringify(exit2)));
assert.deepEqual(station.exits,originalStation.exits,'保留全出口資料');

// The street-side span must use the shop-side path already present in the
// adopted return, not the old outbound's west-side points by the store.
assert(out.coordinates.some(point=>point[0]===22.654667&&point[1]===120.303708));
assert(!out.coordinates.some(point=>point[0]===22.655951&&point[1]===120.303131));
assert(out.coordinates.some(point=>point[0]===22.656015&&point[1]===120.303412));
assert(out.coordinates.some(point=>point[0]===22.654568&&point[1]===120.303375));
for(const [key,value] of Object.entries(original)){
  if(key!=='mapNote')assert.deepEqual(raw[key],value,`共享路線欄位不可被修改：${key}`);
}
assert.deepEqual(mainLegs(raw),adopted,'3D 與既有共用路線不可被改動');
assert.deepEqual(source.cards,JSON.parse(readFileSync(new URL('../data/recommendations.json',import.meta.url),'utf8')).cards);
const once=structuredClone(source);
applyFriendlyMapHeartGeometry(source);
assert.deepEqual(source,once,'重複套用不應使路線重複或漂移');
out.coordinates[0][0]+=0.000001;
assert.notDeepEqual(out.coordinates[0],back.coordinates.at(-1),'往返坐標不能共用可變陣列');
console.log('Heart map geometry: same-side out-and-back, adopted bank preserved, shared 3D and artwork unchanged.');
