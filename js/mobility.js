import audit from '../data/mobility-audit.js';

export const mobilityModes={run:'跑步',walk:'健走',bike:'腳踏車',wheelchair:'輪椅',cane:'拐杖／輔具'};
export const mobilityStates={
 conditional:{label:'有條件通行',color:'#286b78'},
 dismount:{label:'下車牽行',color:'#a35113'},
 unverified:{label:'尚待確認',color:'#667381'},
 blocked:{label:'此段需改道',color:'#aa3444'}
};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const recordsByRoute=new WeakMap();
export function geometrySignature(route){let hash=2166136261;for(const char of JSON.stringify(route.geometry.map(g=>({id:g.segmentId,coordinates:g.coordinates})))){hash^=char.charCodeAt(0);hash=Math.imul(hash,16777619);}return (hash>>>0).toString(16);}
export function getMobilityAudit(route){
 if(typeof route==='object'&&recordsByRoute.has(route))return recordsByRoute.get(route);
 const record=audit.routes[typeof route==='string'?route:route.variantId]||null;
 if(record&&typeof route==='object'&&record.geometrySignature&&record.geometrySignature!==geometrySignature(route)){
  const reason='路線座標已更新，通行查核尚未同步。';
  const mismatch={...record,summary:reason,segments:route.geometry.map(g=>({id:g.segmentId+'-review',geometryId:g.segmentId,from:0,to:g.coordinates.length-1,name:'路線更新待核對',geometryGap:true,finding:reason,sources:[],modes:Object.fromEntries(Object.keys(mobilityModes).map(m=>[m,{status:'blocked',reason,action:'完成逐段核對前停止連續導覽。'}]))}))};
  recordsByRoute.set(route,mismatch);return mismatch;
 }
 if(typeof route==='object')recordsByRoute.set(route,record);
 return record;
}
export function savedMobilityMode(){try{const m=sessionStorage.getItem('harbor-mobility');return mobilityModes[m]?m:'run';}catch{return 'run';}}
export function saveMobilityMode(mode){if(mobilityModes[mode])try{sessionStorage.setItem('harbor-mobility',mode);}catch{}}
export function segmentAt(route,geometryId,index){
 const segments=getMobilityAudit(route)?.segments||[];
 return segments.find(s=>s.geometryId===geometryId&&index>=s.from&&index<s.to)||segments.findLast(s=>s.geometryId===geometryId&&index===s.to)||null;
}
export function mobilityPolicy(segment,mode){
 const condition=segment?.modes?.[mode];
 const status=condition?.status||'unverified';
 const stop=segment?.geometryGap===true||status==='blocked'||segment?.previewHoldModes?.includes(mode)===true;
 return {status,stop,effectiveMode:mode==='bike'&&['dismount','unverified'].includes(status)?'push':mode,reason:condition?.reason||'這一段尚未完成通行查核。',action:condition?.action||'請先確認現場動線。'};
}
export function mobilitySummary(route,mode){
 const record=getMobilityAudit(route);
 if(!record)return {title:'這條路線尚未完成分段查核',text:'移動方式僅供視角預覽，不能據此判斷實際可通行。'};
 const sections=record.segments,blocked=sections.filter(s=>mobilityPolicy(s,mode).stop),push=sections.filter(s=>s.modes[mode]?.status==='dismount'),unknown=sections.filter(s=>s.modes[mode]?.status==='unverified');
 let title=blocked.length?'有路段需改道，不能直接走完全線':mode==='bike'&&push.length?'部分路段要牽車，不能全程騎乘':mode==='wheelchair'?'尚未確認全線可連續使用輪椅':'請依各段條件通行';
 const text=record.summary?.[mode]||record.summary||'逐段資料已核對公開來源；坡度、淨寬、路緣及當日障礙仍需現場確認。';
 return {title,text:typeof text==='string'?text:'',blocked:blocked.length,push:push.length,unknown:unknown.length,total:sections.length};
}
export function routeMobilityLines(route,mode){
 const record=getMobilityAudit(route);if(!record)return null;
 return record.segments.map(s=>{
  const g=route.geometry.find(g=>g.segmentId===s.geometryId),policy=mobilityPolicy(s,mode);
  const omitted=s.geometryGap||route.mapOmissions?.some(o=>o.segmentId===s.geometryId&&s.from>=o.from&&s.to<=o.to);
  return {...s,...policy,omitted,path:g?.coordinates.slice(s.from,s.to+1)||[]};
 });
}
export function previewRanges(route,metadata,lengths,mode,vertexDistances=null){
 const sections=getMobilityAudit(route)?.segments||[];
 const locate=(geometryId,index)=>{
  const key=geometryId+':'+index;
  if(vertexDistances?.has(key))return vertexDistances.get(key);
  let found=metadata.findIndex(p=>p.geometryId===geometryId&&p.index>=index);
  if(found<0)found=metadata.findLastIndex(p=>p.geometryId===geometryId);
  return found<0?null:lengths[found];
 };
 return sections.map(section=>({section,start:locate(section.geometryId,section.from),end:locate(section.geometryId,section.to),...mobilityPolicy(section,mode)})).filter(r=>r.start!==null&&r.end!==null).sort((a,b)=>a.start-b.start);
}
// Check every crossed interval, so a large frame, reverse motion, or jump cannot
// tunnel through a restricted edge. Stops are in the preview, not closure claims.
export function constrainPreviewTravel(from,to,ranges){
 if(from===to)return {distance:to,blocked:null};
 const forward=to>=from,ordered=forward?ranges:[...ranges].reverse();
 for(const r of ordered){
  if(!r.stop||r.end<=r.start)continue;
  if(forward&&from<r.end&&to>r.start){
   if(from>=r.start&&to<=from)continue;
   return {distance:Math.max(0,Math.min(from,r.start-.2)),blocked:r.section};
  }
  if(!forward&&from>r.start&&to<r.end){
   return {distance:Math.max(from,r.end+.2),blocked:r.section};
  }
 }
 return {distance:to,blocked:null};
}
export function nextPreviewSection(distance,ranges){
 let next=distance+.5;
 for(const r of ranges)if(r.stop&&next>=r.start-.5&&next<=r.end+.5)next=r.end+.5;
 return next;
}
export function safePreviewPosition(target,ranges){
 const blocked=ranges.find(r=>r.stop&&target>=r.start&&target<r.end);
 if(!blocked)return {distance:target,blocked:null};
 let start=blocked.start;
 for(const r of [...ranges].reverse())if(r.stop&&r.start<start&&r.end>=start)start=r.start;
 return {distance:Math.max(0,start-.2),blocked:blocked.section};
}
export function sourceLink(id){
 const s=audit.sources[id];if(!s)return '';
 const dates=[s.date?`${s.url.includes('openstreetmap.org')?'圖資更新':'發布日期'}：${s.date}`:'',`資料查核：${s.checkedAt||audit.checkedAt}`].filter(Boolean).join('；');
 return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a> <small>（${esc(dates)}）</small>${s.scope?`<span>${esc(s.scope)}</span>`:''}</li>`;
}
export function arrivalSource(route){const r=getMobilityAudit(route);return audit.sources[r?.arrivals?.find(a=>a.role==='start')?.sources?.[0]]||null;}
export function stationArrivalSource(poiId){const station=Object.values(audit.routes).flatMap(r=>r.arrivals||[]).find(a=>a.poiId===poiId);return audit.sources[station?.sources?.[0]]||null;}
export function stationMobilityNote(poiId){
 const station=Object.values(audit.routes).flatMap(r=>r.arrivals||[]).find(a=>a.poiId===poiId);
 if(!station)return '';
 return `<section class="mobility-station"><h3>需要電梯的走法</h3><p>${esc(station.text)}</p><ul class="mobility-sources">${(station.sources||[]).map(sourceLink).join('')}</ul></section>`;
}
function modeButtons(mode){return Object.entries(mobilityModes).map(([id,name])=>`<button type="button" data-mobility-mode="${id}" aria-pressed="${id===mode}">${name}</button>`).join('');}
function summaryHTML(route,mode){
 const s=mobilitySummary(route,mode),record=getMobilityAudit(route);
 return `<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${s.total?`<p class="mobility-count">共 ${s.total} 個查核區段${s.blocked?` · ${s.blocked} 段停止連續預覽`:''}${s.push?` · ${s.push} 段牽行`:''}${s.unknown?` · ${s.unknown} 段待確認`:''}</p>`:''}${['wheelchair','cane'].includes(mode)&&record?.arrivals?.length?`<div class="mobility-arrivals"><strong>捷運電梯出口</strong>${record.arrivals.map(a=>`<p>${esc(a.text)}</p>`).join('')}</div>`:''}`;
}
function segmentHTML(section,mode,prefix,preview){
 const p=mobilityPolicy(section,mode),state=mobilityStates[p.status],surface=section.surface;
 return `<details class="mobility-segment" id="${prefix}-${esc(section.id)}" data-segment-id="${esc(section.id)}"><summary><span>${esc(section.name)}</span><span class="mobility-badge ${p.status}">${section.geometryGap?'走法待核對':state.label}</span></summary><div class="mobility-segment-body"><p class="mobility-reason">${esc(p.reason)}</p><p><strong>怎麼走：</strong>${esc(p.action)}</p><p>${esc(section.finding)}</p>${surface?.text?`<p><strong>${surface.evidence==='documented'?'圖資／公開紀錄':surface.evidence==='historical'?'過往紀錄，現況待查':'尚未量測的路面條件'}：</strong>${esc(surface.text)}</p>`:''}${section.checks?.length?`<details class="mobility-checks"><summary>這一段還要確認什麼</summary><ul>${section.checks.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></details>`:''}<button type="button" class="btn outline" data-mobility-focus="${esc(section.id)}">${preview?'從這段查看 3D':'在地理地圖定位'}</button><details class="mobility-evidence"><summary>查核依據與適用範圍</summary><ul class="mobility-sources">${(section.sources||[]).map(sourceLink).join('')}</ul></details></div></details>`;
}
function matrixHTML(record){return `<div class="mobility-table-scroll" role="region" aria-label="五種移動方式比較" tabindex="0"><table class="mobility-table"><thead><tr><th scope="col">路段</th>${Object.values(mobilityModes).map(m=>`<th scope="col">${m}</th>`).join('')}</tr></thead><tbody>${record.segments.map(s=>`<tr><th scope="row">${esc(s.name)}</th>${Object.keys(mobilityModes).map(m=>`<td class="${s.modes[m]?.status||'unverified'}">${s.geometryGap?'走法待核對':mobilityStates[s.modes[m]?.status||'unverified'].label}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
export function mobilityPanel(route,{prefix='run-mobility',preview=false}={}){
 const record=getMobilityAudit(route);if(!record)return '';
 const mode=savedMobilityMode();
 return `<section id="${prefix}" class="mobility-panel" aria-label="移動方式與分段通行條件"><div class="mobility-title"><h2>這條路適合怎麼走？</h2><small>公開資料查核 ${audit.checkedAt}</small></div><div class="mobility-modes" role="group" aria-label="選擇要查核的移動方式">${modeButtons(mode)}</div><div class="mobility-summary" data-mobility-summary aria-live="polite">${summaryHTML(route,mode)}</div><p class="mobility-note">查核範圍含去程、回程與接駁。下列「有條件」不代表已完成現勘；目前三條線均未取得全線無障礙通行驗證。</p><details class="mobility-details"><summary>查看每一段的走法與原因（${record.segments.length} 段）</summary><div data-mobility-segments>${record.segments.map(s=>segmentHTML(s,mode,prefix,preview)).join('')}</div></details><details class="mobility-matrix"><summary>一次比較五種移動方式</summary>${matrixHTML(record)}</details>${record.exclusions?.length?`<details class="mobility-exclusions"><summary>鄰近景點與本線的差別</summary><ul>${record.exclusions.map(x=>`<li>${esc(typeof x==='string'?x:x.text)}</li>`).join('')}</ul></details>`:''}<p class="mobility-note">社群圖資的階梯、禁行標籤先用來排除有疑慮的走法；未測量的孔洞、積水或坡度不會寫成現場已確認的缺陷。停止預覽表示本網站不提供該段連續導覽，不等於主管機關公告封閉。</p></section>`;
}
export function mountMobility(host,route,{onMode=()=>{},onFocus=()=>{},preview=false}={}){
 let mode=savedMobilityMode();
 if(!host)return {mode:()=>mode,setMode:()=>{},focus:()=>{},destroy:()=>{}};
 const prefix=host.id;
 function setMode(value,notify=true){
  if(!mobilityModes[value])return;mode=value;saveMobilityMode(mode);
  host.querySelectorAll('[data-mobility-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mobilityMode===mode)));
  host.querySelector('[data-mobility-summary]').innerHTML=summaryHTML(route,mode);
  const openIds=[...host.querySelectorAll('[data-segment-id][open]')].map(e=>e.dataset.segmentId);
  host.querySelector('[data-mobility-segments]').innerHTML=getMobilityAudit(route).segments.map(s=>segmentHTML(s,mode,prefix,preview)).join('');
  host.querySelectorAll('[data-segment-id]').forEach(e=>e.open=openIds.includes(e.dataset.segmentId));
  if(notify)onMode(mode);
 }
 function focus(id){
  const target=[...host.querySelectorAll('[data-segment-id]')].find(e=>e.dataset.segmentId===id);if(!target)return;
  host.querySelector('.mobility-details').open=true;target.open=true;target.scrollIntoView({block:'center',behavior:'smooth'});target.querySelector('summary').focus({preventScroll:true});
 }
 const click=e=>{const modeButton=e.target.closest('[data-mobility-mode]');if(modeButton)setMode(modeButton.dataset.mobilityMode);const focusButton=e.target.closest('[data-mobility-focus]');if(focusButton)onFocus(focusButton.dataset.mobilityFocus);};
 host.addEventListener('click',click);
 return {mode:()=>mode,setMode,focus,destroy:()=>host.removeEventListener('click',click)};
}
