import {loadAudit,mainLegs,edgeKey,advice,transitLinks} from './mobility.js';
import {resourceSymbol} from './resource-selection.js';
// Create only when the visitor selects the geographic view. No tile prefetch.
export async function createRouteMap(element,route,pois,onSelect,card){
 const L=window.L;if(!L)throw Error('map unavailable');element.replaceChildren();
 const numbers=new Map();
 for(const {poiId,label} of card.hotspots){
   if(!/^\d+$/.test(label))continue;
   for(const id of route.cardPlaceGroups?.[poiId]?.poiIds||[poiId])numbers.set(id,label);
 }
 const map=L.map(element,{scrollWheelZoom:false}),markers=L.layerGroup().addTo(map);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
 let position,disposed=false;const bounds=L.latLngBounds([]);
 const audit=await loadAudit(route.variantId).catch(()=>null);
 const legs=mainLegs(route), lines=L.layerGroup().addTo(map);
 const picker=document.createElement('label');
 function paint(mode){
   lines.clearLayers();
   for(const leg of legs){
     let group=[],last;
     const flush=()=>{if(group.length<2)return;const status=last?.modes[mode].status;
       const line=L.polyline(group,{weight:5,color:({blocked:'#a12936',dismount:'#975400',conditional:'#207469'})[status]||'#63677c'}).addTo(lines);
       if(audit){const p=document.createElement('p');p.textContent=advice(last,mode);line.bindPopup(p);}
     };
     leg.coordinates.forEach((p,i)=>{bounds.extend(p);if(!i)return;const prev=leg.coordinates[i-1],seg=audit?.edges.get(edgeKey(prev,p,leg.segmentId));if(seg!==last){flush();group=[];}if(!group.length)group.push(prev);group.push(p);last=seg;});flush();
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
   for(const id of new Set(ids)){
    const p=pois.get(id);if(!p?.coordinates)continue;
    const start=id===route.stopIds[0],end=id===route.stopIds.at(-1);
    const onRequest=resources?.get(id)?.services.filter(s=>s.accessPolicy==='staff-consent'&&(multiple?filter.has(s.type):filter==='all'||filter===s.type)) || [];
    const number=numbers.get(id),symbol=resourceSymbol(resources.get(id)?.services||[]);
    const glyph=multiple?symbol:number||symbol;
    const badge=multiple&&number?`<small class="run-map-number" aria-hidden="true">${number}</small>`:'';
    const icon=L.divIcon({className:'run-map-pin',html:`<span>${glyph}</span>${badge}`,iconSize:[36,36],iconAnchor:[18,18]});
    const marker=L.marker(p.coordinates,{title:p.name,alt:p.name,zIndexOffset:start||end?1000:0,riseOnHover:true,icon}).addTo(markers);
    if(onRequest.length){
      const label=document.createElement('span');
      label.append(p.name,document.createElement('br'),onRequest.map(s=>s.publicLabel).join(' · '));
      marker.bindTooltip(label,{direction:'top',offset:[0,-16],permanent:!multiple&&filter!=='all'});
    }
    marker.on('click',()=>onSelect(id));
    const button=marker.getElement();
    button.setAttribute('aria-label',p.name);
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
