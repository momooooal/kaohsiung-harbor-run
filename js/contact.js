// Set to the deployed Google Apps Script /exec URL after owner authorization.
export const contactEndpoint = 'https://script.google.com/macros/s/AKfycbxmOEvG-b3nWlN_yE2oQIUAsWtXFtozeP-9rMnYyj38dAoqNFfNbpfI9Sycx3gZAoPx/exec';

import {categories,services,states,routes,checkFields} from './contact-fields.js';
const input=(name,title,required=false,placeholder='')=>`<label>${title}${required?'（必填）':''}<input name="${name}" ${required?'required':''} maxlength="600" placeholder="${placeholder}"></label>`;
const area=(name,title,required=false,placeholder='')=>`<label>${title}${required?'（必填）':''}<textarea name="${name}" rows="3" maxlength="2000" ${required?'required':''} placeholder="${placeholder}"></textarea></label>`;
const select=(name,title,options)=>`<label>${title}（必填）<select name="${name}" required><option value="">請選擇</option>${options.map(v=>`<option>${v}</option>`).join('')}</select></label>`;
const when=(name,html)=>`<div data-when="${name}" hidden>${html}</div>`;
const contact=input('contact','聯絡電話或 Email',true);
function form(kind){
 const shop=kind==='shop';
 const runner=input('nickname','怎麼稱呼你？',true,'可填暱稱')+contact+'<small>聯絡資料僅供回覆意見，不會公開。</small>'+select('category','意見類別',categories)+when('place',select('route','相關路線',routes)+input('location','相關位置',true,'地名、店名、位置描述或 Google Maps 連結'))+when('site',input('page','在哪個頁面遇到問題？',true))+area('message','意見或想法',true,'請描述遇到的情況，或希望改善的地方。')+input('time','發生時間（選填）')+input('link','補充連結、照片或截圖網址（選填）',false,'請提供收件人可開啟的分享連結');
 const merchant='<fieldset><legend>店家資料</legend>'+input('shop','店名／分店名稱',true)+'<strong>店家位置（必填）</strong><small>貼上 Google Maps 店家連結，讓跑友找得到你。</small><label><input type="checkbox" name="byAddress">沒有 Google Maps 連結，改填完整地址</label>'+when('maps',input('maps','Google Maps 店家連結',true))+when('address',input('address','完整地址',true,'行政區、門牌及必要樓層'))+input('entrance','入口或地標（選填）')+select('status','目前營業狀態',states)+when('reopen',input('reopen','預計開幕／恢復日期',true,'日期或「尚未確定」'))+input('hours','營業時間與公休日',true,'可填分段時間、預約制或時間不固定')+'</fieldset><fieldset><legend>提供的服務</legend><fieldset class="services"><legend>願意提供哪些服務？（至少一項）</legend>'+services.map(s=>`<label><input type="checkbox" name="services" value="${s}">${s}</label>`).join('')+'</fieldset>'+when('other',input('other','其他服務內容',true))+select('schedule','服務時間',['同營業時間','另訂時段'])+when('serviceHours',input('serviceHours','可提供服務的時段',true))+[['free','是否免費'],['ask','是否需先詢問'],['customers','是否限消費者']].map(([k,t])=>select(k,t,['是','否','依服務而異'])).join('')+area('conditions','費用與使用規則',true,'可一併說明各項服務，不同之處請註明服務名稱。')+'</fieldset><fieldset><legend>聯絡方式</legend>'+input('person','聯絡人怎麼稱呼？',true)+contact+input('backup','備用聯絡方式（選填）')+input('social','官網或社群連結（選填）')+input('publicPhone','希望公開的店面電話（選填）')+'<label><input type="checkbox" name="samePhone">同聯絡電話，並同意公開為店面電話</label><small>店名、位置、營業時間與服務內容將於確認後公開；聯絡人資料僅供合作聯繫。</small><label><input type="checkbox" name="consent" required>同意聯繫確認，並於確認後公開指定店家資訊（必填）</label></fieldset>';
 return `<form data-kind="${kind}" class="contact-form" id="contact-${kind}"><h2>${shop?'留下合作資料':'告訴我們你的想法'}</h2><fieldset>${shop?merchant:runner}<div class="contact-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off" aria-label="請留白"></div><button class="btn dark" type="submit" disabled>${shop?'送出合作意願':'送出意見'}</button></fieldset><p role="status" aria-live="polite"></p></form>`;
}
export function contactPage() {
  return `<article class="wrap page-body contact-page"><h1>聯絡我們</h1>
    <p>有跑步建議或想提供沿途服務，歡迎與我們聯絡。</p>
    <nav class="contact-jumps" aria-label="選擇聯絡方式"><a href="#/contact/runner">提供跑步意見 ↓</a><a href="#/contact/shop">我想加入友善店家 ↓</a></nav>
    <p class="contact-availability" role="status"></p>
    ${form('runner')}
    <section id="merchant-invite"><h2>成為友善店家，讓跑友看見你的店</h2>
    <p>早餐店、咖啡店，或是你在沿途經營的小店，都歡迎來聊聊。確認位置和服務後，跑友就能在友善地圖和對應的 3D 路線找到你。</p>
    <div class="merchant-layout"><div><div class="merchant-previews">
    <figure><div class="shop-demo demo-map"><span class="demo-tag">展示示意</span><div class="demo-pin">●</div><div class="demo-place"><b>你的店名</b><span>補水 · 營業時段可用</span></div></div><figcaption><b>在友善地圖找到你</b>點選地點，就能看到服務、時段與使用條件。</figcaption></figure>
    <figure><div class="shop-demo demo-street"><span class="demo-tag">展示示意</span><div class="demo-store">你的店名</div><span class="demo-interact">查看沿途服務</span></div><figcaption><b>在 3D 探索遇見你</b>跑友預覽這段路時，可以開啟店家資訊。</figcaption></figure></div>
    <p>可以先從你方便提供的一項服務開始，時間與使用方式再一起確認。</p>
    <ol class="join-steps"><li>留下資料</li><li>聯繫確認服務</li><li>更新店家資訊</li></ol>
    <a class="btn dark" href="#/contact/shop" data-form-jump>我想加入友善店家</a></div>${form('shop')}</div></section></article>`;
}

export function mountContact(endpoint = contactEndpoint, section) {
  const page = document.querySelector('.contact-page');
  const controller = new AbortController();
  const {signal} = controller;
  const availability = page.querySelector('.contact-availability');
  const forms = [...page.querySelectorAll('form')];
  const jump=(target,focus=false)=>{
    const el=page.querySelector(target);
    if(el){el.scrollIntoView({block:'start'});if(focus)el.querySelector('input:not([type=checkbox])')?.focus({preventScroll:true});}
  };
  if(section)jump(section==='shop'?'#merchant-invite':'#contact-runner');
  page.querySelector('[data-form-jump]').addEventListener('click',event=>{event.preventDefault();jump('#contact-shop',true);},{signal});
  page.querySelector('.contact-jumps').addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(link){event.preventDefault();jump(link.hash.endsWith('/shop')?'#merchant-invite':'#contact-runner');}
  },{signal});
  const timeout = () => AbortSignal.any([signal, AbortSignal.timeout(25000)]);
  async function connect() {
    availability.textContent = '正在確認表單能否收件…';
    try {
      const response = await fetch(endpoint,{cache:'no-store',credentials:'omit',signal:timeout()});
      const status = await response.json();
      if (!response.ok || status.service !== 'kaohsiung-run-contact' || status.ready !== true || status.version !== 3) throw Error();
      availability.textContent = '';
      forms.forEach(f => f.querySelector('[type=submit]').disabled=false);
    } catch {
      if (signal.aborted) return;
      availability.textContent='收件服務暫未就緒，請稍後重新連線。';
      const retry=document.createElement('button');
      retry.type='button'; retry.textContent='重新連線'; retry.onclick=connect; availability.append(' ',retry);
    }
  }
  for (const f of forms) {
    const fields=f.elements;
    const state=f.querySelector('[role=status]');
    let pending=null, busy=false;
    function sync(){
      const val=k=>fields.namedItem(k)?.value;
      const visible={place:categories.slice(0,2).includes(val('category')),site:val('category')==='網站操作',
        maps:!fields.byAddress?.checked,address:fields.byAddress?.checked,reopen:val('status')&&val('status')!==states[0],
        other:!!f.querySelector('[name=services][value=其他]:checked'),serviceHours:val('schedule')==='另訂時段'};
      for(const group of f.querySelectorAll('[data-when]')){
        group.hidden=!visible[group.dataset.when];
        for(const el of group.querySelectorAll('input,select,textarea'))el.disabled=group.hidden;
      }
    }
    sync();
    f.addEventListener('change',sync,{signal});
    f.addEventListener('input',() => {
      for(const field of f.querySelectorAll('input,select,textarea')) field.setCustomValidity('');
      state.textContent='';
    },{signal});
    f.addEventListener('submit',async event => {
      event.preventDefault();
      if (f.querySelector('[type=submit]').disabled || busy || !endpoint || f.querySelector('fieldset').disabled) return;
      const values = new URLSearchParams(new FormData(f));
      values.set('services',values.getAll('services').join('、'));
      for(const key of [...values.keys()])values.set(key,values.get(key).trim());
      const kind=f.dataset.kind;
      values.set('kind',kind);
      values.set('version','3');
      const issue=checkFields(Object.fromEntries(values));
      if(issue){
        const field=f.querySelector('[name="'+issue[0]+'"]');
        if(field){field.setCustomValidity(issue[1]);field.reportValidity();}
        return;
      }
      const draft=values.toString();
      if (pending?.draft !== draft) pending={draft,id:crypto.randomUUID()};
      values.set('id',pending.id);
      const fieldset=f.querySelector('fieldset');
      busy=true; fieldset.disabled=true; state.textContent='傳送中…';
      try {
        const response=await fetch(endpoint,{method:'POST',body:values,credentials:'omit',signal:timeout()});
        const result=await response.json();
        if (!response.ok || result.accepted!==true || result.id!==pending.id) throw Error();
        f.reset(); sync(); pending=null;
        state.textContent=kind==='shop' ? '合作意願已送出，謝謝你留下聯絡方式。' : '意見已送出，謝謝你！';
      } catch {
        state.textContent='暫時無法確認是否送出。內容已保留，可再按一次送出確認。';
      } finally { busy=false; fieldset.disabled=false; }
    },{signal});
  }
  if (endpoint) connect();
  return () => controller.abort();
}
