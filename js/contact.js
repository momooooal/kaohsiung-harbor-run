// Set to the deployed Google Apps Script /exec URL after owner authorization.
export const contactEndpoint = 'https://script.google.com/macros/s/AKfycbxmOEvG-b3nWlN_yE2oQIUAsWtXFtozeP-9rMnYyj38dAoqNFfNbpfI9Sycx3gZAoPx/exec';

import {services,mapsLink,checkFields} from './contact-fields.js?v=5';
const previews=`<div class="merchant-previews">
    <figure><div class="shop-demo demo-map"><span class="demo-tag">展示示意</span><div class="demo-pin">●</div><div class="demo-place"><b>你的店名</b><span>補水 · 營業時段可用</span></div></div><figcaption><b>在友善地圖找到你</b>點選地點，就能看到服務、時段與使用條件。</figcaption></figure>
    <figure><div class="shop-demo demo-street"><span class="demo-tag">展示示意</span><div class="demo-store">你的店名</div><span class="demo-interact">查看沿途服務</span></div><figcaption><b>在 3D 探索遇見你</b>跑友預覽這段路時，可以開啟店家資訊。</figcaption></figure></div>`;
function field(name,label,{required=false,hint='',area=false}={}){
 const attrs=`name="${name}" ${required?'required':''} maxlength="${area?2000:600}" placeholder="${hint}"`;
 return `<label>${label}${required?'＊':''}${area?`<textarea ${attrs} rows="4"></textarea>`:`<input ${attrs}>`}</label>`;
}
const contact=field('contact','聯絡電話或 Email',{required:true,hint:'0912345678、07-1234567 分機123 或 name@example.com'});
const optional=html=>`<details><summary>補充資料（選填）</summary>${html}</details>`;
function form(kind){
 const runner=kind==='runner';
 const fields=runner?
 field('nickname','怎麼稱呼你？',{required:true,hint:'可填暱稱'})+contact+'<small>聯絡資料僅供回覆，不會公開。</small>'+
 field('message','你的意見或發現',{required:true,area:true,hint:'例如哪個地點的資訊有誤、哪裡不好走，或使用網站時遇到什麼問題。'})+
 optional(field('location','相關路線、地點或頁面')+field('link','照片、截圖或其他參考連結')):
 field('shop','店名／分店名稱',{required:true})+field('place','Google Maps 連結或店家地址',{required:true})+
 '<small>建議貼上 Google Maps 店家連結；沒有連結也可以填完整地址。</small>'+
 '<fieldset data-part="mode" class="services" hidden><legend>營業時間＊</legend><label><input type="radio" name="hoursMode" value="maps">營業時間與 Google Maps 相同</label><label><input type="radio" name="hoursMode" value="manual">我要另外填寫</label></fieldset>'+
 '<div data-part="hours">'+field('hours','營業時間',{required:true,hint:'請填營業時間與公休日，也可註明預約制或時間不固定。'})+'</div>'+
 '<fieldset class="services"><legend>願意提供的服務＊（可複選）</legend>'+services.map(s=>`<label><input type="checkbox" name="services" value="${s}">${s}</label>`).join('')+'</fieldset>'+
 '<div data-part="other" hidden>'+field('other','其他服務說明',{required:true})+'</div>'+contact+
 optional(field('person','聯絡人稱呼')+field('conditions','服務限制或其他說明',{area:true,hint:'例如需先詢問、僅限特定時段、寄物收費，或不同服務有不同使用方式。'})+field('social','官網或社群連結（選填）',{hint:'沒有可免填；有的話請貼上網址'}))+
 '<label><input type="checkbox" name="consent" required>同意團隊聯繫，並在確認後刊登店家與服務資訊。＊</label><small>聯絡資料不會直接公開。</small>';
 return `<form id="contact-${kind}" data-kind="${kind}" class="contact-form"><fieldset><legend>＊為必填</legend>${fields}<div class="contact-trap" aria-hidden="true" inert><input name="website" tabindex="-1" autocomplete="off"></div><div class="challenge"></div><button type="submit" class="btn dark" disabled>${runner?'送出意見':'送出合作意願'}</button></fieldset><p role="status"></p></form>`;
}
export function contactPage(){
 return `<article class="wrap page-body contact-page contact-simple"><h1>聯絡我們</h1><p>有路線建議，或想加入友善店家？歡迎告訴我們。</p>
 <div class="contact-switch"><button type="button" data-show="runner">提供意見</button><button type="button" data-show="shop">加入友善店家</button></div>
 <p class="contact-availability" role="status"></p><section data-panel="runner">${form('runner')}</section>
 <section data-panel="shop" hidden><p>你的小店，也能成為跑友沿途的一站。從一項方便提供的服務開始，資料與服務確認後，我們會安排更新友善地圖，並依位置整合至對應的 3D 路線。</p>${previews}${form('shop')}</section></article>`;
}
let challengeLoad;
function loadChallenge(){
 if(window.turnstile)return Promise.resolve(window.turnstile);
 if(!challengeLoad)challengeLoad=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   script.onload=()=>resolve(window.turnstile);
   script.onerror=()=>{challengeLoad=null;script.remove();reject(Error())};document.head.append(script);
 });
 return challengeLoad;
}
export function mountContact(endpoint=contactEndpoint,section){
 const page=document.querySelector('.contact-simple'), forms=[...page.querySelectorAll('form')];
 const controller=new AbortController(),signal=controller.signal;
 const availability=page.querySelector('.contact-availability');
 const widgets=new Map();let active,api,siteKey;
 function show(kind){
   active=kind==='shop'?'shop':'runner';
   for(const panel of page.querySelectorAll('[data-panel]'))panel.hidden=panel.dataset.panel!==active;
   for(const btn of page.querySelectorAll('[data-show]'))btn.setAttribute('aria-pressed',String(btn.dataset.show===active));
   const f=forms.find(f=>f.dataset.kind===active);
   if(api&&siteKey&&!widgets.has(f))widgets.set(f,api.render(f.querySelector('.challenge'),{sitekey:siteKey,action:active,'response-field':false,'refresh-expired':'auto'}));
 }
 for(const btn of page.querySelectorAll('[data-show]'))btn.onclick=()=>{history.replaceState(null,'','#/contact/'+btn.dataset.show);show(btn.dataset.show)};
 show(section);
 const timeout=()=>AbortSignal.any([signal,AbortSignal.timeout(30000)]);
 async function connect(){
   availability.textContent='正在連線…';
   try{
     const res=await fetch(endpoint,{cache:'no-store',signal:timeout()});const status=await res.json();
     if(!res.ok||status.service!=='kaohsiung-run-contact'||status.version!==4||!status.ready)throw Error();
     siteKey=status.siteKey;if(siteKey)api=await loadChallenge();if(signal.aborted)return;
     show(active);availability.textContent='';for(const f of forms)f.querySelector('[type=submit]').disabled=false;
   }catch{if(signal.aborted)return;availability.textContent='收件服務暫未就緒。';const b=document.createElement('button');b.textContent='重新連線';b.onclick=connect;availability.append(b)}
 }
 for(const f of forms){
   let pending,busy=false;
   const kind=f.dataset.kind,fields=f.elements,state=f.querySelector('[role=status]');
   function sync(){
     if(kind!=='shop')return;
     const maps=mapsLink(fields.place.value.trim());
     const visible={mode:maps,hours:!maps||fields.hoursMode.value==='manual',other:f.querySelector('[value=其他]').checked};
     for(const part of f.querySelectorAll('[data-part]')){
       part.hidden=!visible[part.dataset.part];
       for(const el of part.querySelectorAll('input'))el.disabled=part.hidden;
     }
   }
   sync();f.oninput=()=>{sync();state.textContent='';for(const el of f.querySelectorAll('input,textarea'))el.setCustomValidity('')};
   f.onsubmit=async event=>{
     event.preventDefault();if(busy||f.querySelector('[type=submit]').disabled)return;
     const values=new URLSearchParams(new FormData(f));values.set('services',values.getAll('services').join('、'));
     for(const key of [...values.keys()])values.set(key,values.get(key).trim());
     values.set('kind',kind);values.set('version','4');
     const issue=checkFields(Object.fromEntries(values));
     if(issue){const el=f.querySelector('[name="'+issue[0]+'"]');if(el){const fold=el.closest('details');if(fold)fold.open=true;el.setCustomValidity(issue[1]);el.reportValidity()}return}
     const draft=values.toString();
     if(pending?.draft!==draft)pending={draft,id:crypto.randomUUID()};
     values.set('id',pending.id);
     if(siteKey){const token=api.getResponse(widgets.get(f));if(!token){state.textContent='請先完成人機驗證，再按送出。';api.reset(widgets.get(f));return}values.set('token',token)}
     busy=true;fields[0].disabled=true;state.textContent='傳送中…';
     try{
       const response=await fetch(endpoint,{method:'POST',body:values,signal:timeout()});const result=await response.json();
       if(result.error){state.textContent=result.error;return}
       if(!response.ok||!result.accepted||result.id!==pending.id)throw Error();
       f.reset();sync();pending=null;state.textContent=kind==='shop'?'合作意願已送出，我們會再與你確認服務內容，謝謝你的參與。':'意見已送出，謝謝你的提醒與建議。';
     }catch{state.textContent='暫時無法確認是否送出。內容已保留，請再按一次送出確認。'}
     finally{busy=false;fields[0].disabled=false;if(siteKey&&!signal.aborted)api.reset(widgets.get(f))}
   };
 }
 connect();return ()=>{controller.abort();for(const id of widgets.values())api.remove(id)};
}
