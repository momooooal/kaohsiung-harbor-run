import {routeMobilityLines,mobilityStates} from './mobility.js';
// Create only when the visitor selects the geographic view. No tile prefetch.
export async function createRouteMap(element,route,pois,onSelect,{mode='run',onSegment=()=>{},resourcePois=pois}={}){
 const L=window.L;if(!L)throw Error('map unavailable');element.replaceChildren();
 const map=L.map(element,{scrollWheelZoom:false}),markers=L.layerGroup().addTo(map),lines=L.layerGroup().addTo(map);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
 let position,disposed=false;const bounds=L.latLngBounds([]);
 for(const segment of route.geometry||[])segment.coordinates.forEach(p=>bounds.extend(p));
 function drawLines(){
  lines.clearLayers();const audit=routeMobilityLines(route,mode);
  if(!audit){for(const segment of route.geometry||[]){const omission=route.mapOmissions?.find(o=>o.segmentId===segment.segmentId);const path=omission?[segment.coordinates.slice(0,omission.from+1),segment.coordinates.slice(omission.to)]:segment.coordinates;L.polyline(path,{color:segment.direction==='return'?'#c66936':'#187f79',weight:4,opacity:.85}).addTo(lines);}return;}
  for(const section of audit){
   const status=section.stop?'blocked':section.status,color=mobilityStates[status].color;
   if(section.omitted){for(const p of [section.path[0],section.path.at(-1)].filter(Boolean)){const label=document.createElement('span');label.textContent=section.name+'：走法待核對，中間不畫連線';L.marker(p,{title:label.textContent,icon:L.divIcon({className:'mobility-map-gap',html:'?',iconSize:[28,28],iconAnchor:[14,14]})}).addTo(lines).bindTooltip(label).on('click',()=>onSegment(section.id));}continue;}
   const label=document.createElement('span');label.textContent=section.name+' · '+mobilityStates[section.status].label+(section.stop?'（停止連續預覽）':'');
   L.polyline(section.path,{color,weight:5,opacity:.9,dashArray:['blocked','unverified'].includes(status)?'7 6':undefined}).addTo(lines).bindTooltip(label).on('click',()=>onSegment(section.id));
  }
 }
 drawLines();
 for(const id of route.stopIds){const p=pois.get(id);if(p?.coordinates)bounds.extend(p.coordinates);}
 const resize=()=>{if(disposed)return;map.stop();map.invalidateSize({pan:false});if(bounds.isValid())map.fitBounds(bounds,{padding:[30,30],animate:false});else map.setView([22.62,120.3],13);};resize();
 const notice=document.createElement('p');notice.className='run-tile-notice';notice.hidden=true;notice.textContent='地圖暫時無法載入 ';const retry=document.createElement('button');retry.className='btn outline';retry.textContent='重試';retry.onclick=()=>tiles.redraw();notice.append(retry); element.after(notice);
 const legend=document.createElement('div');legend.className='mobility-legend';legend.hidden=!routeMobilityLines(route,mode);for(const [key,state] of Object.entries(mobilityStates)){const item=document.createElement('span');item.className=key;const stroke=document.createElement('i');stroke.style.borderColor=state.color;item.append(stroke,document.createTextNode(key==='blocked'?'停止連續預覽':state.label));legend.append(item);}notice.after(legend);
 tiles.on('tileerror',()=>notice.hidden=false);tiles.on('tileload',()=>notice.hidden=true);
 return {
  update(ids,resourceIds=[],showStops=true){
   markers.clearLayers();const resources=new Set(resourceIds);
   for(const id of new Set(ids)){
    const n=route.stopIds.indexOf(id),start=id===route.stopIds[0],end=id===route.stopIds.at(-1),isStop=showStops&&n>=0;
    const add=(p,glyph,kind)=>{if(!p?.coordinates)return;const marker=L.marker(p.coordinates,{title:p.name,alt:p.name,zIndexOffset:kind==='stop'&&(start||end)?1000:0,riseOnHover:true,icon:L.divIcon({className:'run-map-pin',html:`<span>${glyph}</span>`,iconSize:[36,36],iconAnchor:[18,18]})}).addTo(markers);marker.on('click',()=>onSelect(id,kind));};
    if(isStop)add(pois.get(id),start&&end?'起迄':start?'起':end?'迄':String(n+1),'stop');
    if(!isStop||resources.has(id)&&route.stopOverrides?.[id])add(resourcePois.get(id),'＋','resource');
   }
  },
  focus(id,kind='stop'){const p=(kind==='resource'?resourcePois:pois).get(id);if(!p?.coordinates)return;map.setView(p.coordinates,16,{animate:false});},
  setMode(value){mode=value;drawLines();},
  focusSegment(id){const s=routeMobilityLines(route,mode)?.find(s=>s.id===id);if(s?.path.length)map.fitBounds(L.latLngBounds(s.path),{padding:[35,35],maxZoom:18,animate:false});},
  locate(lat,lng){if(position)position.remove();position=L.circleMarker([lat,lng],{radius:9,color:'#fff',fillColor:'#2477c9',fillOpacity:1}).addTo(map).bindTooltip('我的位置');map.setView([lat,lng],15);},
  resize,
  destroy(){disposed=true;notice.remove();legend.remove();map.remove();}
 };
}
