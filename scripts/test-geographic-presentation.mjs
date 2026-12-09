import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRouteMap,geographicMapPoints,geographicRouteColor,geographicEdges} from '../js/leaflet-route-map.js';
import {applyFriendlyMapUpdates,applyFriendlyMapResources} from '../js/friendly-map-updates.js';
import {applyRiverMapResources} from '../js/river-map-resources.js';
import {applyFriendlyMapPresentation} from '../js/friendly-map-presentation.js';
import {applyFriendlyMapHeartGeometry} from '../js/friendly-map-heart-geometry.js';
import {groupResources} from '../js/recommendations.js';
import {defaultResourceTypes,resourcesForSelection} from '../js/resource-selection.js';
import {edgeKey} from '../js/mobility.js';

const load=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const original=load('../data/recommendations.json');
const harborTransit=load('../data/harbor-map-transit.json');
const riverTransit=load('../data/river-map-transit.json');

class Element{
 constructor(tag='div'){this.tag=tag;this.children=[];this.attributes={};this.listeners={};this.textContent='';}
 append(...items){this.children.push(...items);}
 replaceChildren(...items){this.children=[...items];}
 before(){}
 after(){}
 remove(){}
 add(option){this.children.push(option);this.value??=option.value;}
 setAttribute(name,value){this.attributes[name]=value;}
 addEventListener(name,callback){this.listeners[name]=callback;}
 get childElementCount(){return this.children.filter(item=>item instanceof Element).length;}
}
const elements=[];
globalThis.document={createElement:tag=>{const element=new Element(tag);elements.push(element);return element;}};
globalThis.Option=class extends Element{constructor(text,value){super('option');this.textContent=text;this.value=value;}};
globalThis.fetch=async()=>({ok:true,json:async()=>load('../data/mobility-findings.json')});
let mounted;
const layers=[];
const L={
 map(){mounted={polylines:[],layers:[],stop(){},invalidateSize(){},fitBounds(){},setView(){},remove(){}};return mounted;},
 layerGroup(){const layer={items:[],addTo(map){map.layers.push(this);return this;},clearLayers(){this.items=[];}};layers.push(layer);return layer;},
 tileLayer(){return{addTo(){return this;},on(){},redraw(){}};},
 latLngBounds(){return{points:[],extend(point){this.points.push(point);},isValid(){return this.points.length>0;}};},
 polyline(coordinates,options){const line={coordinates,options,addTo(layer){layer.items.push(this);return this;},bindPopup(content){this.popup=content;return this;}};mounted.polylines.push(line);return line;},
 divIcon(options){return options;},
 marker(coordinates,options){return{coordinates,options,element:new Element(),addTo(layer){layer.items.push(this);return this;},bindTooltip(){return this;},on(){},getElement(){return this.element;}};}
};
globalThis.window={L};

for(const [routeId,expectedCount] of [['harbor-108',10],['central-52',5],['heart-5',3]]){
 const data=structuredClone(original);
 applyFriendlyMapPresentation(data);
 if(routeId==='heart-5')applyFriendlyMapHeartGeometry(data);
 if(routeId==='harbor-108'){applyFriendlyMapUpdates(data);applyFriendlyMapResources(data,harborTransit);}
 else applyRiverMapResources(data,routeId,riverTransit);
 const route=data.routes.find(item=>item.variantId===routeId);
 const card=data.cards.find(item=>item.id===route.cardId);
 const pois=new Map(data.pois.map(item=>[item.poiId,item.stationCoordinates?{...item,coordinates:item.stationCoordinates}:item]));
 const resources=groupResources(data,route,{includeOnRequest:true,includeVenueFacilities:true});
 const byResource=new Map(resources.map(item=>[item.poiId,item]));
 const selected=new Set(defaultResourceTypes);
 const visible=resourcesForSelection(resources,selected).map(item=>item.poiId);
 const before=structuredClone(data);
 const expected=Array.from({length:expectedCount},(_,index)=>String(index+1));
 const numbers=points=>points.filter(point=>point.number).map(point=>point.number).sort((a,b)=>Number(a)-Number(b));
 const defaults=geographicMapPoints(route,card,pois,visible,byResource);
 assert.deepEqual(numbers(defaults),expected,`${routeId}: every card number remains visible with default service filters`);
 assert.equal(new Set(defaults.map(point=>point.id)).size,defaults.length,'a numbered resource is not added twice');
 assert(defaults.filter(point=>point.showServices).every(point=>visible.includes(point.id)),'waypoints must not turn on unselected services');
 const cleared=geographicMapPoints(route,card,pois,[],byResource);
 assert.deepEqual(numbers(cleared),expected,`${routeId}: clearing services preserves all route points`);
 assert(cleared.every(point=>!point.showServices),'cleared filters must not show service icons or consent tooltips');
 assert.equal(cleared.length,expectedCount);
 assert.deepEqual(data,before,'presentation must not mutate routes, resource data, artwork or 3D');
 if(routeId==='harbor-108'){
   for(const [id,name] of [['shihjia','捷運獅甲站'],['decathlon','迪卡儂亞灣店']]){
     assert.equal(pois.get(id).name,name);
     assert.equal(pois.get(id).mapPlaces.length,1,'each resource keeps only its own place-information and navigation target');
   }
   assert(!pois.get('shihjia').mapPlaces.some(place=>/台塑/.test(place.name)));
   assert(!pois.get('decathlon').mapPlaces.some(place=>/夢時代/.test(place.name)));
   assert.equal(pois.get('dreammall').name,'夢時代購物中心');
   assert(resources.some(item=>item.poiId==='dreammall'),'Dream Mall remains a separate resource card');
   assert(defaults.some(point=>point.id==='dreammall'),'the independent mall resource has its own map marker');
   const music=defaults.filter(point=>point.number==='5');
   assert.equal(music.length,1);
   assert.equal(music[0].id,'coral','colocated music waypoint uses the selected coral service marker');
   assert(music[0].showServices);
   assert(!defaults.some(point=>point.id==='music'),'do not hide number 5 behind an identical-coordinate toilet marker');
   assert(defaults.some(point=>point.id==='tunnel'&&point.number==='9'&&!point.showServices));
   assert.equal(defaults.filter(point=>point.number==='2').length,1,'the grouped station label has one canonical route number');
 }
 if(routeId==='central-52')assert(!route.display.description.includes('圖卡標示'),'remove the extra three-distance explanation from the introduction');
 if(routeId==='heart-5'){
   assert.deepEqual(pois.get('aozihdi').coordinates,route.mapGeometry[0].coordinates[0],'the station waypoint matches the geographic route start');
   assert.deepEqual(route.mapGeometry[0].coordinates,route.mapGeometry[1].coordinates.slice().reverse(),'the map uses the exact same path in both directions');
 }

 const map=await createRouteMap(new Element(),route,pois,()=>{},card);
 const instance=mounted;
 map.update(visible,byResource,selected);
 assert.equal(instance.layers[0].items.length,defaults.length,'rendering uses the complete service + route waypoint set');
 for(const point of defaults){
   const poi=pois.get(point.id),waypoint=pois.get(point.waypointId);
   const label=waypoint&&waypoint.name!==poi.name?waypoint.name+'／'+poi.name:poi.name;
   const marker=instance.layers[0].items.find(item=>item.options.title===label+(point.number?'（路線 '+point.number+'）':''));
   assert(marker,`missing live marker for ${point.id}`);
   if(point.id==='coral'&&routeId==='harbor-108')assert.equal(marker.element.attributes['aria-label'],'高雄流行音樂中心／珊瑚礁群（路線 5）','the combined marker identifies both the route landmark and the service');
   if(point.number&&!point.showServices){
     assert.match(marker.options.icon.className,/run-map-waypoint/);
     assert.equal(marker.options.icon.html,`<span>${point.number}</span>`);
   }
 }
 const select=elements.filter(item=>item.tag==='select').at(-1);
 for(const mode of ['run','walk','bike','wheelchair','cane']){select.value=mode;select.onchange();}
 assert(instance.polylines.length>0);
 assert(instance.polylines.every(line=>line.options.color===geographicRouteColor&&line.options.opacity===1),'the route stays the same visible green in every mobility mode');
 assert(instance.polylines.some(line=>line.popup?.textContent),'segment advice remains available independently of route color');
 map.update([],byResource,new Set());
 assert.equal(instance.layers[0].items.length,expectedCount,'the live map keeps all numbered stops when services are cleared');
 map.destroy();
 console.log(`${routeId}: ${expectedCount} permanent numbered stops, deduplicated service markers and green mobility routes passed.`);
}

// A geographic-only route override must take precedence over shared 3D geometry.
const source=structuredClone(original);
const route=source.routes.find(item=>item.variantId==='heart-5');
const card=source.cards.find(item=>item.id===route.cardId);
const override=[{segmentId:'heart-5-out',coordinates:[[22.657,120.303],[22.655,120.303]]}];
route.mapGeometry=override;
const map=await createRouteMap(new Element(),route,new Map(source.pois.map(item=>[item.poiId,item])),()=>{},card);
assert.deepEqual(mounted.polylines.flatMap(line=>line.coordinates),override[0].coordinates,'the geographic map uses its own geometry without changing shared 3D');
map.destroy();

const [a,b]=override[0].coordinates;
const physicalConstraint={id:'known-stairs',modes:{wheelchair:{status:'blocked',reason:'階梯'}}};
const auditEdges=new Map([[edgeKey(b,a,'heart-5-return'),physicalConstraint]]);
const mirroredRoute={variantId:'heart-5',mapGeometryVersion:'heart-map-same-side-20261209',mapGeometry:[...override,{segmentId:'heart-5-return',coordinates:[b,a]}]};
const mirroredEdges=geographicEdges(mirroredRoute,{edges:auditEdges});
assert.equal(mirroredEdges.get(edgeKey(a,b,'heart-5-out')),physicalConstraint,'reversing the return path keeps its known physical constraints');
assert.equal(auditEdges.size,1,'map-only edge matching does not mutate the shared 3D audit');

const cyclingPermission={id:'direction-specific',modes:{bike:{status:'conditional',reason:'自行車指定通行標記',action:'依標誌騎乘'},walk:{status:'supported'}}};
const cycleAudit=new Map([[edgeKey(b,a,'heart-5-return'),cyclingPermission]]);
const cycleEdges=geographicEdges(mirroredRoute,{edges:cycleAudit});
assert.equal(cycleEdges.get(edgeKey(a,b,'heart-5-out')).modes.bike.status,'unverified','reverse walking geometry cannot certify permission to cycle in reverse');
assert.equal(cycleEdges.get(edgeKey(b,a,'heart-5-return')),cyclingPermission,'original-direction advice stays intact');
assert.equal(cyclingPermission.modes.bike.status,'conditional','do not mutate the original mobility record');
