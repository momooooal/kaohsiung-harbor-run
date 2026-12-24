import {recordingFor} from './gpx.js?v=heart517-sync';
import {harborPrint,harborTargets,bindHarborPrint,harborPrintPoi} from './harbor-route-card.js?v=1224';
import {publicRoutes} from './public-routes.js';
import {serviceEntryLink} from './nearby-walks.js';
import {applyFriendlyMapUpdates,applyFriendlyMapResources} from './friendly-map-updates.js?v=20261209-5';
import {applyRiverMapResources} from './river-map-resources.js?v=20261209-2';
import {applyFriendlyMapPresentation} from './friendly-map-presentation.js?v=20261209';
import {applyFriendlyMapHeartGeometry} from './friendly-map-heart-geometry.js?v=20261209';
import {stationLockers,lockerSizes} from '../data/station-lockers.js';
import {createRouteMap} from './leaflet-route-map.js?v=harbor-card-20261209-8';
import {defaultResourceTypes,extraResourceTypes,resourcesForSelection,toggleResourceType} from './resource-selection.js';
export const recommendationsUrl=new URL('../data/recommendations.json?v=fuquan-label-1215',import.meta.url);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const routeLink=id=>'#/run/'+encodeURIComponent(id);
export function mapsUrl(poi,directions=false){
 if(!directions)return poi.mapPlaces?.find(place=>place.infoUrl)?.infoUrl||null;
 const destination=poi.arrival?.coordinates||poi.coordinates||(poi.addressVerified?poi.address:null);
 if(!destination)return null;
 const params=new URLSearchParams({api:'1',destination:String(destination),travelmode:'walking'});
 return 'https://www.google.com/maps/dir/?'+params;
}
function placeActions(p){
 const places=p.mapPlaces||[];
 return places.map(place=>{
   const label=places.length>1?'<strong>'+esc(place.name)+'</strong>':'';
   if(!place.infoUrl)return label?'<div class="place-actions">'+label+'</div>':'';
   return '<div class="place-actions">'+label+external(place.infoUrl,'查看地點資訊')+external(mapsUrl(place,true),'導航前往')+'</div>';
 }).join('')+(!places.length?external(mapsUrl(p,true),'導航前往'):'')+(p.exits?'<details><summary>各出口位置</summary>'+p.exits.map(e=>external(mapsUrl({coordinates:e.coordinates},true),e.number+' 號出口')).join('')+'</details>':'');
}
export const serviceKnown=s=>s.existenceVerified===true||s.status==='verified';
export const serviceNeedsInquiry=s=>s.runnerAccessConfirmed!==true && s.type!=='transit';
export function openingHours(p,resource,fallback='未列固定時段，請查看地點資訊'){
 if(p.venueSourceType==='official'&&p.venueHours)return p.venueHours;
 return p.googleHours?.text||resource?.display?.hours||p.venueHours||fallback;
}
const external=(url,label)=>url?`<a class="btn outline" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:'';
export function groupResources(data,route,{includeOnRequest=false,includeVenueFacilities=false}={}){
 const groups=new Map();
 for(const item of data.resources){
   if(!item.routeIds?.includes(route.variantId)&&!route.stopIds.includes(item.poiId)&&!item.nearPoiIds?.some(id=>route.stopIds.includes(id)))continue;
   const id=item.canonicalPoiId||item.poiId;
   const publicServices=item.services.filter(s=>s.runnerAccessConfirmed===true||s.type==='transit'||
     (includeOnRequest&&s.accessPolicy==='staff-consent'&&s.existenceVerified===true)||
     (includeVenueFacilities&&item.serviceScope==='venue-facility'&&s.existenceVerified===true));
   if(!publicServices.length)continue;
   if(!groups.has(id))groups.set(id,{...item,poiId:id,services:[],records:[]});
   const group=groups.get(id);
   group.records.push(item);
   for(const service of publicServices){
     if(!group.services.some(s=>s.type===service.type))group.services.push(service);
   }
 }
 const order = new Map((route.resourceOrder || []).map((id, index) => [id, index]));
 return [...groups.values()].sort((a,b) => (order.get(a.poiId) ?? Infinity) - (order.get(b.poiId) ?? Infinity));
}
// Confirmed services stay in list/filter counts. A venue's detail card can
// additionally explain how to ask about an identified facility.
export function detailServices(resource){
 if(!resource)return [];
 const items=new Map(resource.services.map(s=>[s.type,s]));
 for(const record of resource.records)for(const s of record.services){
   if(s.existenceVerified&&s.inquiryNote&&!items.has(s.type))items.set(s.type,s);
 }
 return [...items.values()];
}
function renderLockers(rows){
 const lines=rows.map(([location,bins])=>{
   const fees=new Map();
   for(const [code,count] of Object.entries(bins)){
     const [size,,,,price,hours]=lockerSizes[code];
     const label=size+'櫃 '+price+' 元／'+hours+' 小時';
     fees.set(label,(fees.get(label)||0)+count);
   }
   return '<li><strong>'+esc(location)+'</strong><br>'+[...fees].map(([label,count])=>label+'（'+count+' 格）').join('<br>')+'</li>';
 }).join('');
 const sizes=[...new Set(rows.flatMap(([,bins])=>Object.keys(bins)))];
 return '<section><h3>寄物櫃 · 地下 1 樓</h3><ul>'+lines+'</ul><small>未滿一個計費時段，以一個時段計。格數為設置數量。</small><details><summary>櫃內尺寸（高 × 寬 × 深）</summary>'+rows.map(([location,bins])=>'<p>'+esc(location)+'：'+Object.entries(bins).map(([code,count])=>code+' × '+count+' 格').join('、')+'</p>').join('')+sizes.map(code=>'<p>'+code+'　'+lockerSizes[code].slice(1,4).join(' × ')+' 公分</p>').join('')+'</details></section>';
}
function renderBusStops(poi){
 if(!poi.busStops?.length)return '';
 const bearings={N:'北',NE:'東北',E:'東',SE:'東南',S:'南',SW:'西南',W:'西',NW:'西北'};
 return '<section class="run-bus-services"><h3>本站公車</h3><p>先確認站牌方向，再點路線查看官方到站資訊。</p>'+poi.busStops.map(stop=>{
   const direction=bearings[stop.bearing]?bearings[stop.bearing]+'向站牌':'乘車站牌';
   return '<section><h4>'+esc(direction)+'</h4>'+external(mapsUrl({coordinates:stop.coordinates},true),'導航至這側站牌')+'<ul>'+stop.routes.map(route=>{
     const destination=route.last&&!route.first?'本站為終點，供下車':'往 '+route.destination+(route.first?'（本站發車）':'');
     return '<li><a href="'+esc(route.url)+'" target="_blank" rel="noopener noreferrer"><strong>'+esc(route.name)+'</strong><span>'+esc(destination)+' ↗</span></a></li>';
   }).join('')+'</ul></section>';
 }).join('')+'</section>';
}
export function recommendationsPage(){return '<section id="run-app" class="wrap run-app" aria-busy="true"><p role="status">正在載入路線…</p></section>';}
export function mountRecommendations(id,initialResources=false,showResourceList=false){
 const host=document.getElementById('run-app');let stopped=false,map=null,selected=null,filter=initialResources?'toilet':'all',mapAttempt=0;const abort=new AbortController();
 const multipleServices=['harbor-108','central-52','heart-5'].includes(id);let serviceSelection=new Set(initialResources?['toilet']:defaultResourceTypes);
 const dispose=()=>{stopped=true;mapAttempt++;map?.destroy();abort.abort();};
 (async()=>{
 const response=await fetch(recommendationsUrl,{signal:abort.signal});if(!response.ok)throw Error();const d=applyFriendlyMapPresentation(await response.json());if(stopped)return;
 let transitUnavailable=false;
 if(multipleServices){
   if(id==='heart-5')applyFriendlyMapHeartGeometry(d);
   const harbor=id==='harbor-108';
   if(harbor)applyFriendlyMapUpdates(d);
   let transit={};
   try{
     const transitResponse=await fetch(new URL(harbor?'../data/harbor-map-transit.json?v=20261209':'../data/river-map-transit.json?v=20261209',import.meta.url),{signal:abort.signal});
     if(!transitResponse.ok)throw Error('Transit information unavailable');
     transit=await transitResponse.json();
     const routeTransit=harbor?transit:transit.routes?.[id];
     if(!Array.isArray(routeTransit?.busGroups)||!Array.isArray(routeTransit?.lightRail))throw Error('Transit information incomplete');
   }catch(error){if(error.name==='AbortError')throw error;transit={};transitUnavailable=true;}
   if(stopped)return;
   if(harbor)applyFriendlyMapResources(d,transit);else applyRiverMapResources(d,id,transit);
 }
 d.routes=publicRoutes(d.routes);
 const pois=new Map(d.pois.map(p=>[p.poiId,p.stationCoordinates?{...p,coordinates:p.stationCoordinates}:p])),r=d.routes.find(r=>r.variantId===id),label=p=>pois.get(p)?.name||p;
 const routeCard=route=>`<article class="run-route-card"><img alt="" loading="lazy" src="${route.variantId==='harbor-108'?'assets/kaohsiung-pier.jpg':'assets/routes/photo-'+route.variantId+'.jpg'}"><div><h2>${esc(route.name)}</h2><p>${esc(route.display.description)}</p>${recordingFor(route.variantId)?'<div class="gpx-actions">':''}<a class="btn dark" href="${routeLink(route.variantId)}" aria-label="看路線：${esc(route.name)}">看路線</a>${recordingFor(route.variantId)?`<a class="btn outline" href="#${recordingFor(route.variantId).path}">下載實跑GPX</a></div>`:''}</div></article>`;
 if(!r){document.title='友善地圖｜跑出你的高雄';host.innerHTML=`<div class="run-heading"><p class="breadcrumbs"><a href="#/">首頁</a> / 友善地圖</p><h1>友善地圖</h1><p>選一條喜歡的路線，準備出發。</p></div>${id?'<p role="status">找不到這條路線，請重新選擇。</p>':''}<div class="route-picks">${routeCard(d.routes[0])}</div><h2>其他路線</h2><div class="route-others">${d.routes.slice(1).map(routeCard).join('')}</div>`;host.removeAttribute('aria-busy');return;}
 document.title=r.name+'｜跑出你的高雄';host.dataset.routeId=r.variantId;const geoCard=d.cards.find(c=>c.id===r.cardId);
 const print=r.variantId==='harbor-108'?harborPrint:null;
 const card=print||geoCard;
 const resources=groupResources(d,r,{includeOnRequest:true,includeVenueFacilities:multipleServices}),byResource=new Map(resources.map(x=>[x.poiId,x]));
 const serviceLabel=s=>s.publicLabel||d.serviceTypes[s.type];
 const turn=r.turnaroundIds?.[0],turnIndex=turn?r.stopIds.indexOf(turn):-1;
 const groups=r.cardPlaceGroups||{};
 const cardLabel=id=>groups[id]?.label||label(id);
 const labelTarget=h=>{
   const [x,y,w,height]=h.labelBox;
   return `<button class="card-label-target" tabindex="-1" aria-label="查看${esc(cardLabel(h.poiId))}" data-poi="${esc(h.poiId)}" style="left:${100*x/card.width}%;top:${100*y/card.height}%;width:${100*w/card.width}%;height:${100*height/card.height}%"></button>`;
 };
 const stopList=(ids,names=label)=>`<ol class="run-stops">${ids.map((pid,i)=>`<li><button data-poi="${esc(pid)}"><span>${i+1}</span>${esc(names(pid))}</button></li>`).join('')}</ol>`;
 const itinerary=geo=>{
   if(!print||geo)return stopList(r.cardStopIds||r.stopIds,cardLabel);
   const names=new Map(print.stops.map(([id,name])=>[id,name]));
   return stopList([...names.keys()],id=>names.get(id));
 };
 const filterButtons=(multipleServices?defaultResourceTypes:['all',...defaultResourceTypes]).map(t=>`<button type="button" data-filter="${t}" aria-pressed="${multipleServices?serviceSelection.has(t):t===filter}">${t==='all'?'全部':esc(d.serviceTypes[t])}</button>`).join('');
 const filterHint=multipleServices?'<small class="run-filter-hint">可複選；其他服務請點「更多」。</small>':'';

 host.innerHTML=`<div class="run-heading"><p class="breadcrumbs"><a href="#/map">友善地圖</a> / ${esc(r.name)}</p><h1>${esc(r.name)}</h1><p class="run-journey"><strong>${esc(r.display.distance)}</strong> · ${esc(r.display.journey)}</p><p>${esc(r.display.description)}</p><div class="run-actions">${external(mapsUrl(pois.get(r.stopIds[0]),true),'前往起點')}${external(mapsUrl(pois.get(r.stopIds.at(-1)),true),'前往終點')}<a class="btn outline" href="#/explore/run/${r.variantId}">3D 探索</a><button class="btn dark" id="run-share-open">分享</button></div></div>
 ${transitUnavailable?'<p role="status">公車與輕軌資訊暫時無法載入。<button type="button" id="run-services-retry" class="btn outline">重新載入</button></p>':''}
 <div class="run-switch"><label for="run-selector">換一條路線</label><select id="run-selector">${d.routes.map(a=>`<option value="${esc(a.variantId)}" ${a===r?'selected':''}>${esc(a.name)}</option>`).join('')}</select></div>
 <div class="run-map-tools"><div class="run-filters" role="group" aria-label="資源篩選${multipleServices?'，可複選':''}">${filterButtons}<details><summary><span>更多</span>${multipleServices?'<span id="run-more-selected" aria-live="polite"></span>':''}</summary><div>${extraResourceTypes.map(t=>`<button type="button" data-filter="${t}" aria-pressed="false">${esc(d.serviceTypes[t])}</button>`).join('')}</div></details>${filterHint}</div><button class="btn outline" id="run-list-toggle" aria-pressed="false">查看清單</button></div>
 <div class="run-workspace"><section class="run-map-column" aria-label="路線地圖"><div class="run-view-tabs" aria-label="地圖顯示方式"><button data-view="card" aria-pressed="true" aria-controls="run-card-panel">路線圖卡</button><button data-view="geo" aria-pressed="false" aria-controls="run-geo-panel">地理地圖</button>${recordingFor(r.variantId)?`<a href="#${recordingFor(r.variantId).path}">下載實跑GPX</a>`:''}</div><section id="run-card-panel" aria-label="路線圖卡"><label for="card-zoom">縮放圖片</label><input id="card-zoom" type="range" min="100" max="${print?600:300}" step="25" value="100"><div class="run-image-scroll"><div id="run-image-wrap" class="run-image-wrap ${print?'harbor-print':''}"><img loading="eager" width="${card.width||8000}" height="${card.height||4503}" src="${esc(card.asset.replace(/\.png$/,'.webp'))}" alt="${esc(print?.alt || r.name+'，'+r.display.distance+'路線圖卡')}">${print?harborTargets():card.hotspots.map((h,i)=>`<button class="run-hotspot" style="left:${h.x}%;top:${h.y}%" data-poi="${esc(h.poiId)}" aria-label="查看${esc(cardLabel(h.poiId))}">${h.labelBox?'':esc(h.label??i+1)}</button>${h.labelBox?labelTarget(h):''}`).join('')}</div></div><p class="small">高雄市政府運動發展局 · <a href="${esc(card.asset)}" target="_blank" rel="noopener">開啟原尺寸圖片</a></p></section><section id="run-geo-panel" aria-label="地理地圖" hidden><div id="run-map" class="run-map"><p role="status">正在載入地圖…</p></div><div id="run-map-failure" class="run-map-failure" hidden><p role="status">地圖暫時無法載入</p><div class="run-actions"><button id="run-retry" class="btn dark">重試</button>${external(mapsUrl(pois.get(r.stopIds[0])),'在 Google Maps 開啟')}</div></div><p class="small">${multipleServices?'綠線：路線　數字：經過點　廁：廁所　水：補水　⭐：多項服務。':'數字對應路線圖卡，黃色星星 ⭐ 表示有多項服務。'}</p><div class="run-map-foot"><small>${esc(r.mapNote||'部分路段仍在確認，請依現場指示通行。')}</small><button id="run-locate" class="btn outline">我的位置</button></div><p id="run-message" role="status" aria-live="polite"></p></section></section><section id="run-list" class="run-list-column"><h2>沿途資源</h2><p class="small">點選地點查看時間與使用條件。</p><div id="run-resources"></div></section></div>
 <section class="run-directions"><h2>沿途經過</h2>${r.type==='單程'?itinerary(false):turnIndex>0?`<h3>去程</h3>${stopList(r.stopIds.slice(0,turnIndex+1))}<h3>回程</h3>${stopList(r.stopIds.slice(turnIndex))}`:stopList(r.stopIds)}${r.variantId==='harbor-108'?'<p>往4號高雄展覽館前輕軌沿線路段，途經好市多前鎮店車道入口，通過步道的車輛較多，請注意右方來車，確保您的安全。</p>':r.type!=='單程'?`<p>${esc(r.variantId==='central-52'?'回程走中華三路、五福三路、中山二路，再由新光路返回總館。':r.variantId==='harbor-5'?'折返後沿海邊路，由新光路返回總館。':r.variantId==='heart-5'?'願景橋折返，沿河回愛河之心，再返回凹子底。':'折返後返回高雄橋，沿海邊路、新光路回總館。')}</p>`:''}</section>
 <section class="run-extras"><details><summary>交通資訊</summary><p>${r.variantId==="heart-5"?"搭捷運至凹子底站，沿博愛二路往愛河之心。":r.variantId==="harbor-108"?"搭捷運至獅甲站出發，終點哈瑪星可轉搭捷運或輕軌。":"搭輕軌至高雄展覽館站，由新光路步行前往市立圖書館總館。"}${r.display.paceEstimate?' '+esc(r.display.paceEstimate):''}</p>${external(mapsUrl(pois.get(r.stopIds[0]),true),'前往起點')}${external(mapsUrl(pois.get(r.stopIds.at(-1)),true),'前往終點')}</details></section>
 <dialog id="run-share-dialog" class="run-dialog"><h2>分享${esc(r.name)}</h2><div class="run-actions"><button id="run-share" class="btn dark">分享路線</button><button id="run-copy" class="btn outline">複製連結</button><button id="run-qr-button" class="btn outline" aria-expanded="false">顯示 QR Code</button></div><div id="run-qr" hidden><img width="220" height="220" src="assets/routes/share-${esc(r.variantId)}.svg" alt="${esc(r.name)}分享 QR Code"></div><p id="run-share-message" role="status"></p><button class="btn outline" data-close="run-share-dialog">關閉</button></dialog>
 <dialog id="run-resource-dialog" class="run-resource-dialog" aria-labelledby="run-place-name"><div class="run-sheet-handle" aria-hidden="true"></div><button class="btn outline run-sheet-close" data-close="run-resource-dialog">收起</button><div id="run-selection"></div></dialog>`;
 host.removeAttribute('aria-busy');
 host.querySelector('#run-services-retry')?.addEventListener('click',()=>window.location.reload());
 const message=t=>host.querySelector('#run-message').textContent=t;
 const filtered=()=>multipleServices?resourcesForSelection(resources,serviceSelection):resources.filter(p=>filter==='all'||p.services.some(s=>s.type===filter));
 function highlightPrint(pid){
   if(!print)return;
   host.querySelectorAll('.harbor-print [data-poi]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.poi===pid)));
 }
 function selectPoi(pid,group,fromPrint=false){
   const entry=pois.get(pid);
   const p=fromPrint?harborPrintPoi(pid,entry):entry;
   if(!p)return;
   selected=pid;highlightPrint(pid);
   const resource=byResource.get(pid)||resources.find(x=>x.records.some(y=>y.poiId===pid));
   const lockerRows=stationLockers[pid];
   const entrance=resource?.display?.entrance||p.address;
   const hours=openingHours(p,resource,'');
   const details=detailServices(resource).filter(s=>!(lockerRows&&s.type==='storage')&&s.type!=='transit').map(s=>{
     const notes=resource.serviceScope==='venue-facility'?s.publicNote:s.inquiryNote||s.publicNote||[s.fee,s.restrictions].filter(Boolean).join('。');
     return '<li><strong>'+esc(serviceLabel(s))+'</strong>　'+esc(notes)+'</li>';
   }).join('');
   const transitDetails=resource?.services.filter(s=>s.type==='transit'&&s.publicNote).map(s=>'<p>'+esc(s.publicNote)+'</p>').join('')||'';
   const locker=lockerRows?renderLockers(lockerRows):'';
   const guidance=serviceEntryLink(r.variantId,pid);
   const walk=guidance?'<details><summary>'+guidance[0]+'</summary><p>在本路線的 3D 場景中步行。</p><a class="btn outline" href="#/explore/run/'+r.variantId+'/from/guide-'+guidance[2]+'">'+guidance[1]+'</a></details>':'';
   const stationChoices=group?.poiIds?'<div class="run-actions">'+group.poiIds.map(id=>
     '<button type="button" class="btn outline" data-card-place="'+esc(id)+'" aria-pressed="'+(id===pid)+'">'+esc(label(id))+'</button>').join('')+'</div>':'';
   host.querySelector('#run-selection').innerHTML=stationChoices+
     '<h2 id="run-place-name">'+esc(p.name)+'</h2>'+
     (resource?.display?.proximity?'<p>'+esc(resource.display.proximity)+'</p>':'')+
     (entrance&&entrance!=='入口待確認'?'<p>'+esc(entrance)+'</p>':'')+
     (resource?.display?.condition?'<p class="run-resource-condition">'+esc(resource.display.condition)+'</p>':'')+
     (hours?'<p><strong>開放時間</strong>　'+esc(hours)+'</p>':'')+
     (details?'<ul class="run-service-details">'+details+'</ul>':'')+
     (resource?.display?.admission?'<p>'+esc(resource.display.admission)+'</p>':'')+
     walk+locker+transitDetails+renderBusStops(p)+placeActions(p)+external(p.publicGuide?.url,p.publicGuide?.label)+(p.phone?'<a class="btn outline" href="tel:'+esc(p.phone)+'">電話詢問 '+esc(p.phone)+'</a>':'');
 host.querySelectorAll('.run-resource').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.poi===(resource?.poiId||pid))));map?.focus(pid);const dialog=host.querySelector('#run-resource-dialog');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;}
 function draw(){
   const list=filtered();
   host.querySelectorAll('[data-filter]').forEach(e=>e.setAttribute('aria-pressed',String(multipleServices?serviceSelection.has(e.dataset.filter):e.dataset.filter===filter)));
   if(multipleServices){const count=extraResourceTypes.filter(type=>serviceSelection.has(type)).length;host.querySelector('#run-more-selected').textContent=count?'（'+count+'）':'';}
   host.querySelector('#run-resources').innerHTML=list.length?list.map(x=>{
     const p=pois.get(x.poiId);
     const labels=x.services.map(serviceLabel).join(' · ');
     const notes=x.serviceScope==='venue-facility'?[x.display.condition]:[...new Set(x.services.filter(s=>s.accessPolicy==='staff-consent').map(s=>s.inquiryNote).filter(Boolean))];
     return `<button class="run-resource" data-poi="${esc(x.poiId)}" aria-pressed="${selected===x.poiId}"><strong>${esc(p.name)}</strong><span>${esc(labels)}</span>${[x.display?.proximity,...notes].filter(Boolean).map(t=>'<small>'+esc(t)+'</small>').join('')}</button>`;
   }).join(''):(multipleServices&&!serviceSelection.size?'<p class="empty-box">尚未選擇服務，地圖仍顯示路線與編號點。</p>':'<p class="empty-box">這條路線目前沒有此類資源紀錄。可切換其他條件。</p>');
   map?.update([...(!multipleServices&&filter==='all'?r.stopIds:[]),...list.map(x=>x.poiId)],byResource,multipleServices?serviceSelection:filter);
 }
 async function initMap(){const attempt=++mapAttempt;host.querySelector('#run-map-failure').hidden=true;host.querySelector('#run-map').hidden=false;host.querySelector('#run-map').innerHTML='<p role="status">正在載入地圖…</p>';try{map?.destroy();const instance=await createRouteMap(host.querySelector('#run-map'),r,pois,selectPoi,geoCard);if(stopped||attempt!==mapAttempt){instance.destroy();return;}map=instance;draw();}catch{if(stopped||attempt!==mapAttempt)return;host.querySelector('#run-map').hidden=true;host.querySelector('#run-map-failure').hidden=false;}}
 draw();host.querySelector('#run-retry').onclick=initMap;
 host.addEventListener('click',e=>{const view=e.target.closest('[data-view]');if(view){const geo=view.dataset.view==='geo';host.querySelector('#run-card-panel').hidden=geo;host.querySelector('#run-geo-panel').hidden=!geo;host.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===view)));if(print)host.querySelector('.run-directions .run-stops').outerHTML=itinerary(geo);if(geo){if(map)map.resize();else initMap();}}const poi=e.target.closest('[data-poi]');if(poi){const fromCard=poi.closest('#run-card-panel,.run-directions');selectPoi(poi.dataset.poi,fromCard?groups[poi.dataset.poi]:null,!!(print&&fromCard&&!host.querySelector('#run-card-panel').hidden));}
 const station=e.target.closest('[data-card-place]');if(station){const id=station.dataset.cardPlace;selectPoi(id,Object.values(groups).find(g=>g.poiIds.includes(id)));host.querySelector('[data-card-place="'+id+'"]')?.focus();}const f=e.target.closest('[data-filter]');if(f){if(multipleServices)serviceSelection=toggleResourceType(serviceSelection,f.dataset.filter);else filter=f.dataset.filter;selected=null;highlightPrint(null);draw();}const close=e.target.closest('[data-close]');if(close)host.querySelector('#'+close.dataset.close).close();});
 host.querySelector('#run-selector').onchange=e=>location.hash=routeLink(e.target.value);
 host.querySelector('#card-zoom').oninput=e=>host.querySelector('#run-image-wrap').style.width=e.target.value+'%';
 if(print){
   const frame=host.querySelector('.run-image-scroll');
   bindHarborPrint(host.querySelector('#run-image-wrap'));
   frame.querySelector('img').draggable=false;
   let drag=null,suppressClick=false;
   frame.onpointerdown=e=>{
     suppressClick=false;
     if(e.isPrimary&&e.button===0)drag={x:e.clientX,y:e.clientY,left:frame.scrollLeft,top:frame.scrollTop};
   };
   frame.onpointermove=e=>{
     if(!drag||!e.buttons){drag=null;return;}
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
     if(!suppressClick&&Math.hypot(dx,dy)<5)return;
     suppressClick=true;
     // Touch panning and pinch zoom stay native; suppress the ending tap.
     if(e.pointerType==='touch')return;
     frame.setPointerCapture(e.pointerId);
     frame.scrollTo(drag.left-dx,drag.top-dy);
   };
   frame.onpointerup=frame.onpointercancel=()=>{drag=null;};
   frame.addEventListener('click',e=>{if(suppressClick&&e.detail){e.stopPropagation();suppressClick=false;}},true);
 }
 host.querySelector('#run-list-toggle').onclick=e=>{const on=host.classList.toggle('run-list-only');e.target.textContent=on?'查看地圖':'查看清單';e.target.setAttribute('aria-pressed',String(on));if(!on)map?.resize();};
 if(showResourceList){
   host.querySelector('#run-list-toggle').click();
   host.querySelector('#run-list').scrollIntoView({block:'start',behavior:'instant'});
 }
 const share=host.querySelector('#run-share-dialog');host.querySelector('#run-share-open').onclick=()=>share.showModal();const canonical='https://momooooal.github.io/kaohsiung-harbor-run/'+routeLink(r.variantId);const shareMsg=t=>host.querySelector('#run-share-message').textContent=t;
 host.querySelector('#run-copy').onclick=async()=>{try{await navigator.clipboard.writeText(canonical);shareMsg('已複製連結。')}catch{shareMsg(canonical)}};
 host.querySelector('#run-share').onclick=async()=>{try{if(navigator.share)await navigator.share({title:r.name,text:r.name+' · '+r.display.distance,url:canonical});else{await navigator.clipboard.writeText(canonical);shareMsg('已複製連結。')}}catch(e){shareMsg(e.name==='AbortError'?'已取消分享。':'請使用複製連結。')}};
 host.querySelector('#run-qr-button').onclick=e=>{const qr=host.querySelector('#run-qr');qr.hidden=!qr.hidden;e.target.setAttribute('aria-expanded',String(!qr.hidden));};
 host.querySelector('#run-locate').onclick=()=>{if(!navigator.geolocation){message('無法取得位置，仍可使用資源清單。');return;}message('正在取得位置…');navigator.geolocation.getCurrentPosition(p=>{if(stopped)return;if(map){map.locate(p.coords.latitude,p.coords.longitude);message('已顯示位置。')}else message('已取得位置，地圖恢復後可再試一次。不會儲存或上傳位置。');},e=>{if(!stopped)message(e.code===1?'定位未獲允許，仍可查看路線與清單。':'暫時無法取得位置，請稍後再試。');},{timeout:10000,maximumAge:0});};
 })().catch(e=>{if(!stopped&&e.name!=='AbortError'){host.innerHTML='<p role="alert">路線暫時無法載入，請重新整理再試。</p>';host.removeAttribute('aria-busy');}});return dispose;
}
