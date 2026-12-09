import {loadAudit,mainLegs,edgeKey,advice,transitLinks} from './mobility.js';
import {resourceSymbol} from './resource-selection.js';

// Line color identifies the itinerary. Mobility advice remains in each
// segment's popup, rather than making the route disappear into the basemap.
export const geographicRouteColor='#168347';

const coordinateKey=point=>point.map(value=>value.toFixed(6)).join(',');

// Numbered route stops are independent of the service filter. A selected
// service at the same position carries the number instead of covering it.
// Grouped card labels use their canonical stop, so each number appears once.
export function geographicMapPoints(route,card,pois,visibleIds,resources){
 const points=[...new Set(visibleIds)].flatMap(id=>{
   const poi=pois.get(id);
   return poi?.coordinates?[{id,coordinates:poi.coordinates,showServices:!!resources?.get(id)?.services.length}]:[];
 });
 for(const {poiId,label} of card.hotspots){
   if(!/^\d+$/.test(label))continue;
   const poi=pois.get(poiId);if(!poi?.coordinates)continue;
   const samePosition=point=>coordinateKey(point.coordinates)===coordinateKey(poi.coordinates);
   const existing=points.find(point=>point.id===poiId)||points.find(point=>!point.number&&point.showServices&&samePosition(point));
   if(existing){existing.number=String(label);existing.waypointId=poiId;}
   else points.push({id:poiId,coordinates:poi.coordinates,number:String(label),waypointId:poiId,showServices:false});
 }
 return points;
}
// Add the geographic map's newly checked walking links without modifying the
// shared mobility audit used by 3D. Existing, more specific edge advice wins.
export function geographicEdges(route,audit){
 const edges=new Map(audit?.edges||[]);
 // The map-only Heart route retraces the same path. Preserve known physical
 // conditions (including stairs) when an edge is now used in reverse, instead
 // of losing its advice because its old audit belonged to the return leg.
 if(route.variantId==='heart-5'&&route.mapGeometryVersion==='heart-map-same-side-20261209'){
  const originalEdges=new Map(edges),legIds=route.mapGeometry.map(leg=>leg.segmentId);
  for(const leg of route.mapGeometry)for(let i=1;i<leg.coordinates.length;i++){
   const a=leg.coordinates[i-1],b=leg.coordinates[i],key=edgeKey(a,b,leg.segmentId);
   if(edges.has(key))continue;
   const sameDirection=legIds.map(id=>originalEdges.get(edgeKey(a,b,id))).find(Boolean);
   const reverse=legIds.map(id=>originalEdges.get(edgeKey(b,a,id))).find(Boolean);
   let record=sameDirection||reverse;
   if(!sameDirection&&reverse?.modes.bike&&!['blocked','dismount'].includes(reverse.modes.bike.status)){
    record={...reverse,modes:{...reverse.modes,bike:{...reverse.modes.bike,status:'unverified',
     reason:reverse.modes.bike.reason+' 此方向的騎乘規定尚未確認。',
     action:'請依現場行向與標誌，無法確認時牽行。'}}};
   }
   if(record)edges.set(key,record);
  }
 }
 for(const link of route.mapWalkingLinks||[]){
  const foot={status:'supported',reason:'已比對 Google 步行規劃的道路連接與往返順序。',action:'沿人行道與行穿線前往，過街請依號誌。'};
  const record={id:link.id,name:link.name,walkingUrl:link.walkingUrl,modes:{
   walk:foot,run:{...foot,status:'conditional',action:'沿人行道前進，過街與店門口請放慢。'},
   bike:{status:'unverified',reason:'步行規劃不能確認這一段是否全程允許騎車。',action:'依現場標誌；人行道及過街處建議牽行。'},
   wheelchair:{status:'unverified',reason:'坡道、門檻與通行淨寬尚未逐一確認。',action:'前往前請確認路口坡道與店家入口。'},
   cane:{status:'unverified',reason:'鋪面高差與入口條件尚未逐一確認。',action:'路口與店門口請留意落腳處。'}
  }};
  for(let i=1;i<link.coordinates.length;i++)for(const [a,b] of [[link.coordinates[i-1],link.coordinates[i]],[link.coordinates[i],link.coordinates[i-1]]]){
   const key=edgeKey(a,b,link.geometryId);if(!edges.has(key))edges.set(key,record);
  }
 }
 return edges;
}
// Create only when the visitor selects the geographic view. No tile prefetch.
export async function createRouteMap(element,route,pois,onSelect,card){
 const L=window.L;if(!L)throw Error('map unavailable');element.replaceChildren();
 const map=L.map(element,{scrollWheelZoom:false}),markers=L.layerGroup().addTo(map);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
 let position,disposed=false;const bounds=L.latLngBounds([]);
 const audit=await loadAudit(route.variantId).catch(()=>null);
 const edges=geographicEdges(route,audit);
 const legs=route.mapGeometry||mainLegs(route), lines=L.layerGroup().addTo(map);
 const picker=document.createElement('label');
 function paint(mode){
   lines.clearLayers();
   for(const leg of legs){
     let group=[],last;
     const flush=()=>{if(group.length<2)return;
       const line=L.polyline(group,{weight:6,color:geographicRouteColor,opacity:1}).addTo(lines);
       if(audit||last){const p=document.createElement('p');p.textContent=advice(last,mode);if(last?.walkingUrl){const a=document.createElement('a');a.href=last.walkingUrl;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Google 步行參考';p.append(document.createElement('br'),a);}line.bindPopup(p);}
     };
     leg.coordinates.forEach((p,i)=>{bounds.extend(p);if(!i)return;const prev=leg.coordinates[i-1],seg=edges.get(edgeKey(prev,p,leg.segmentId));if(seg!==last){flush();group=[];}if(!group.length)group.push(prev);group.push(p);last=seg;});flush();
   }
 }
 if(audit){picker.textContent='查看通行方式 ';const select=document.createElement('select');for(const [id,name] of Object.entries(audit.modes))select.add(new Option(name,id));picker.append(select);element.before(picker);const access=transitLinks(audit);picker.after(access);access.hidden=true;picker.append(access);select.onchange=()=>{paint(select.value);access.hidden=!['wheelchair','cane'].includes(select.value);};}
 paint('run');
 for(const id of route.stopIds){const p=pois.get(id);if(p?.coordinates)bounds.extend(p.coordinates);}
 const resize=()=>{if(disposed)return;map.stop();map.invalidateSize({pan:false});if(bounds.isValid())map.fitBounds(bounds,{padding:[30,30],animate:false});else map.setView([22.62,120.3],13);};resize();
 const notice=document.createElement('p');notice.className='run-tile-notice';notice.hidden=true;notice.textContent='地圖暫時無法載入 ';const retry=document.createElement('button');retry.className='btn outline';retry.textContent='重試';retry.onclick=()=>tiles.redraw();notice.append(retry); element.after(notice);
 tiles.on('tileerror',()=>notice.hidden=false);tiles.on('tileload',()=>notice.hidden=true);
 return {
  update(ids,resources,filter){
   markers.clearLayers();
   const multiple=filter instanceof Set;
   for(const point of geographicMapPoints(route,card,pois,ids,resources)){
    const {id,number,showServices}=point,p=pois.get(id);
    const start=id===route.stopIds[0],end=id===route.stopIds.at(-1);
    const onRequest=showServices?(resources?.get(id)?.services.filter(s=>s.accessPolicy==='staff-consent'&&(multiple?filter.has(s.type):filter==='all'||filter===s.type))||[]):[];
    const symbol=resourceSymbol(resources?.get(id)?.services||[]);
    const glyph=showServices?(multiple?symbol:number||symbol):number||symbol;
    const badge=showServices&&multiple&&number?`<small class="run-map-number" aria-hidden="true">${number}</small>`:'';
    const compact=route.variantId==='harbor-108'&&!showServices&&['6','9'].includes(number);
    const size=compact?26:36;
    // Offset only the café badge southwest, away from the public toilet.
    const anchor=compact&&number==='6'?[32,-6]:[size/2,size/2];
    const icon=L.divIcon({className:'run-map-pin'+(!showServices&&number?' run-map-waypoint':'')+(compact?' run-map-compact':''),html:`<span>${glyph}</span>${badge}`,iconSize:[size,size],iconAnchor:anchor});
    const waypointName=point.waypointId!==id?pois.get(point.waypointId)?.name:null;
    const markerName=waypointName&&waypointName!==p.name?waypointName+'／'+p.name:p.name;
    const markerLabel=markerName+(number?'（路線 '+number+'）':'');
    const marker=L.marker(point.coordinates,{title:markerLabel,alt:markerLabel,zIndexOffset:start||end?1000:number?500:0,riseOnHover:true,icon}).addTo(markers);
    if(onRequest.length){
      const label=document.createElement('span');
      label.append(p.name,document.createElement('br'),onRequest.map(s=>s.publicLabel).join(' · '));
      marker.bindTooltip(label,{direction:'top',offset:[0,-16],permanent:!multiple&&filter!=='all'});
    }
    marker.on('click',()=>onSelect(id));
    const button=marker.getElement();
    button.setAttribute('aria-label',markerLabel);
    button.addEventListener('keydown',event=>{
     if(event.repeat || (event.key!=='Enter' && event.key!==' '))return;
     event.preventDefault();event.stopPropagation();onSelect(id);
    });
   }
  },
  focus(id){const p=pois.get(id);if(!p?.coordinates)return;map.setView(p.coordinates,16,{animate:false});},
  locate(lat,lng){if(position)position.remove();position=L.circleMarker([lat,lng],{radius:9,color:'#fff',fillColor:'#2477c9',fillOpacity:1}).addTo(map).bindTooltip('我的位置');map.setView([lat,lng],15);},
  resize,
  destroy(){disposed=true;picker.remove();notice.remove();map.remove();}
 };
}
