// Set to the deployed Google Apps Script /exec URL after owner authorization.
export const contactEndpoint = 'https://script.google.com/macros/s/AKfycbxmOEvG-b3nWlN_yE2oQIUAsWtXFtozeP-9rMnYyj38dAoqNFfNbpfI9Sycx3gZAoPx/exec';

function form(kind) {
  const shop = kind === 'shop';
  return `<form data-kind="${kind}" class="contact-form">
    <h2>${shop ? '成為友善店家' : '告訴我們你的想法'}</h2>
    <p>${shop ? '留下店名與電話，方便我們聯繫合作細節。' : 'Email 與電話至少留一種，方便我們回覆你。'}</p>
    <fieldset disabled>
      ${shop ? '<label>店名<input name="shop" required maxlength="100" autocomplete="organization"></label>' : '<label>Email<input type="email" maxlength="254" autocomplete="email" name="email"></label>'}
      <label>聯絡電話<input type="tel" name="phone" maxlength="30" autocomplete="tel" ${shop ? 'required' : ''}></label>
      <label>${shop ? '補充說明（選填）' : '意見或想法'}<textarea name="message" maxlength="2000" rows="4" ${shop ? '' : 'required'}></textarea></label>
      <div class="contact-trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off" aria-label="請留白"></div>
      <button class="btn dark" type="submit">${shop ? '送出合作意願' : '送出意見'}</button>
    </fieldset><p role="status" aria-live="polite"></p></form>`;
}

export function contactPage() {
  return `<article class="wrap page-body contact-page"><h1>聯絡我們</h1>
    <p>您提供的資料只用於回覆意見及聯繫合作，不會公開在網站上。</p>
    <p class="contact-availability" role="status">${contactEndpoint ? '正在確認表單能否收件…' : '線上表單尚未開放收件。'}</p>
    <div class="contact-grid">${form('runner')}${form('shop')}</div></article>`;
}

export function mountContact(endpoint = contactEndpoint) {
  const page = document.querySelector('.contact-page');
  const controller = new AbortController();
  const {signal} = controller;
  const availability = page.querySelector('.contact-availability');
  const forms = [...page.querySelectorAll('form')];
  const timeout = () => AbortSignal.any([signal, AbortSignal.timeout(25000)]);
  async function connect() {
    availability.textContent = '正在確認表單能否收件…';
    try {
      const response = await fetch(endpoint,{cache:'no-store',credentials:'omit',signal:timeout()});
      const status = await response.json();
      if (!response.ok || status.service !== 'kaohsiung-run-contact' || status.ready !== true) throw Error();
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
      for(const [key,val] of values) values.set(key,val.trim());
      const kind=f.dataset.kind;
      if (kind==='runner' && !values.get('email') && !values.get('phone')) fields.email.setCustomValidity('請填寫 Email 或聯絡電話。');
      if (values.get('phone') && !/^[+\d() #ext.\-]{6,30}$/i.test(values.get('phone'))) fields.phone.setCustomValidity('請確認電話號碼。');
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
