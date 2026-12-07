// Set to the deployed Google Apps Script /exec URL after owner authorization.
export const contactEndpoint = 'https://script.google.com/macros/s/AKfycbxmOEvG-b3nWlN_yE2oQIUAsWtXFtozeP-9rMnYyj38dAoqNFfNbpfI9Sycx3gZAoPx/exec';

const services=['補水','借用廁所','短暫休息','寄物','跑友優惠','其他'];
const validPhone=value=>/^\+?[\d ()（）.－-]+(?:\s*(?:#|分機|ext\.?|x)\s*\d{1,8})?$/i.test(value)&&/^\d{6,15}$/.test(value.split(/#|分機|ext|x/i)[0].replace(/\D/g,''))&&value.length<=48;
const validEmail=value=>value.length<=254&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value);
function form(kind) {
  const shop=kind==='shop';
  return `<form data-kind="${kind}" class="contact-form" id="contact-${kind}" aria-labelledby="${kind}-title">
    <h2 id="${kind}-title">${shop?'留下合作資料':'告訴我們你的想法'}</h2>
    <fieldset disabled>
      ${shop?`<label>店名<input name="shop" maxlength="100" required autocomplete="organization"></label>
      <label>聯絡電話<input name="phone" type="tel" maxlength="48" required autocomplete="tel"></label>
      <fieldset class="services"><legend>想提供哪些服務？（選填）</legend>${services.map(v=>`<label><input type="checkbox" name="services" value="${v}">${v}</label>`).join('')}</fieldset>`:
      `<label>怎麼稱呼你（選填）<input name="nickname" maxlength="80" autocomplete="nickname" placeholder="可以填暱稱"></label>
       <label>聯絡電話或 Email<input name="contact" type="text" required maxlength="254" autocapitalize="none" spellcheck="false" aria-describedby="contact-help"></label>
       <small id="contact-help">留下一種聯絡方式，方便我們回覆你。</small>`}
      <label>${shop?'補充說明（選填）':'意見或想法'}<textarea name="message" maxlength="2000" rows="3" ${shop?'':'required'}></textarea></label>
      <div class="contact-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off" aria-label="請留白"></div>
      <button class="btn dark" type="submit">${shop?'送出合作意願':'送出意見'}</button>
    </fieldset><p role="status" aria-live="polite"></p></form>`;
}

export function contactPage() {
  return `<article class="wrap page-body contact-page"><h1>聯絡我們</h1>
    <p>您提供的資料只用於回覆意見及聯繫合作，不會公開在網站上。</p>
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
      if (!response.ok || status.service !== 'kaohsiung-run-contact' || status.ready !== true || status.version !== 2) throw Error();
      availability.textContent = '';
      forms.forEach(f => f.querySelector('fieldset').disabled=false);
    } catch {
      if (signal.aborted) return;
      availability.textContent='暫時無法連上收件服務。';
      const retry=document.createElement('button');
      retry.type='button'; retry.textContent='重新連線'; retry.onclick=connect; availability.append(' ',retry);
    }
  }
  for (const f of forms) {
    const fields=f.elements;
    const state=f.querySelector('[role=status]');
    let pending=null, busy=false;
    f.addEventListener('input',() => {
      for(const field of f.querySelectorAll('input,textarea')) field.setCustomValidity('');
      state.textContent='';
    },{signal});
    f.addEventListener('submit',async event => {
      event.preventDefault();
      if (busy || !endpoint || f.querySelector('fieldset').disabled) return;
      const values = new URLSearchParams(new FormData(f));
      values.set('services',values.getAll('services').join('、'));
      for(const key of [...values.keys()])values.set(key,values.get(key).trim());
      const kind=f.dataset.kind;
      const contact=values.get('contact')||'';
      if(kind==='runner'&&!(contact.includes('@')?validEmail(contact):validPhone(contact)))fields.contact.setCustomValidity('請填寫可聯絡的電話或完整 Email。');
      if(kind==='shop'&&!validPhone(values.get('phone')))fields.phone.setCustomValidity('請確認電話號碼，可填寫分機。');
      if (kind==='runner' && !values.get('message')) fields.message.setCustomValidity('請填寫意見或想法。');
      if (kind==='shop' && !values.get('shop')) fields.shop.setCustomValidity('請填寫店名。');
      if (!f.reportValidity()) return;
      values.set('kind',kind);
      const draft=values.toString();
      if (pending?.draft !== draft) pending={draft,id:crypto.randomUUID()};
      values.set('id',pending.id);
      const fieldset=f.querySelector('fieldset');
      busy=true; fieldset.disabled=true; state.textContent='傳送中…';
      try {
        const response=await fetch(endpoint,{method:'POST',body:values,credentials:'omit',signal:timeout()});
        const result=await response.json();
        if (!response.ok || result.accepted!==true || result.id!==pending.id) throw Error();
        f.reset(); pending=null;
        state.textContent=kind==='shop' ? '合作意願已送出，謝謝你留下聯絡方式。' : '意見已送出，謝謝你！';
      } catch {
        state.textContent='暫時無法確認是否送出。內容已保留，可再按一次送出確認。';
      } finally { busy=false; fieldset.disabled=false; }
    },{signal});
  }
  if (endpoint) connect();
  return () => controller.abort();
}
