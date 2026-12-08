// This validation is also embedded in the deployed Apps Script.
const categories=['路線與地圖','設施與店家','網站操作','其他建議'];
const services=['補水','借用廁所','短暫休息','寄物','更衣','跑友優惠','其他'];
const states=['正常營業','試營運或準備開幕','暫停營業'];
const routes=['不確定是哪條路線','「公民參與討論」最推薦的跑步路線','愛河中央公園線','愛河之心願景橋線'];
const validPhone=v=>/^\+?[\d ()（）.－-]+(?:\s*(?:#|分機|ext\.?|x)\s*\d{1,8})?$/i.test(v)&&/^\d{6,15}$/.test(v.split(/#|分機|ext|x/i)[0].replace(/\D/g,''))&&v.length<=48;
const validEmail=v=>v.length<=254&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v);
const webLink=v=>/^https?:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(v);
const mapsLink=v=>/^https:\/\/(?:maps\.app\.goo\.gl\/[^\s/?#]+|goo\.gl\/maps\/[^\s/?#]+|(?:www\.)?google\.com(?:\.tw)?\/maps(?:\/[^\s]+|\?[^\s]+)|maps\.google\.com(?:\.tw)?\/(?:maps\/|\?)[^\s]+)$/i.test(v);
function checkFields(p){
 const required=p.kind==='runner'?['nickname','contact','category','message']:['shop','contact','person','status','hours','services','schedule','free','ask','customers','conditions','consent'];
 if(p.kind==='runner'){
   if(categories.slice(0,2).includes(p.category))required.push('route','location');
   if(p.category==='網站操作')required.push('page');
 }else{
   required.push(p.byAddress==='on'?'address':'maps');
   if(p.status!==states[0])required.push('reopen');
   if(p.schedule==='另訂時段')required.push('serviceHours');
   if((p.services||'').split('、').includes('其他'))required.push('other');
 }
 for(const k of required)if(!p[k])return [k,'請填寫或選擇這一欄。'];
 if(!(validEmail(p.contact)||validPhone(p.contact)))return ['contact','請填寫完整 Email 或電話（可含分機）。'];
 if(p.kind==='runner'){
   if(!categories.includes(p.category))return ['category','請選擇意見類別。'];
   if(p.route&&!routes.includes(p.route))return ['route','請選擇相關路線。'];
 }else{
   if(!states.includes(p.status))return ['status','請選擇營業狀態。'];
   if(p.byAddress==='on'&&!/(區|鄉|鎮|市).+號/.test(p.address))return ['address','請填行政區、門牌與必要樓層。'];
   if(p.byAddress!=='on'&&!mapsLink(p.maps))return ['maps','請貼上 Google Maps 地點連結，或改填地址。'];
   if(p.services.split('、').some(s=>!services.includes(s)))return ['services','請勾選服務項目。'];
   if(!['同營業時間','另訂時段'].includes(p.schedule))return ['schedule','請選擇服務時段。'];
   for(const k of ['free','ask','customers'])if(!['是','否','依服務而異'].includes(p[k]))return [k,'請選擇使用條件。'];
   if(p.consent!=='on')return ['consent','請確認資料使用方式。'];
   if(p.samePhone&&!validPhone(p.contact))return ['samePhone','聯絡方式須填電話才能公開同一號碼。'];
   if(p.publicPhone&&!validPhone(p.publicPhone))return ['publicPhone','請確認店面電話。'];
 }
 for(const k of ['link','social'])if(p[k]&&!webLink(p[k]))return [k,'請填完整網址。'];
 for(const [k,v] of Object.entries(p)){
   if(typeof v!=='string'||v.length>(['message','conditions','exceptions'].includes(k)?2000:600))return [k,'內容過長，請精簡。'];
   if(['shop','nickname','person','contact'].includes(k)&&/[\r\n]/.test(v))return [k,'請使用單行文字。'];
 }
 return null;
}

const CONTACT_RECIPIENT='ksd5813680@gmail.com';
function reply(data){
 return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(){
 return reply({service:'kaohsiung-run-contact',version:3,ready:MailApp.getRemainingDailyQuota()>0});
}
function notification(p,date){
 const runner=p.kind==='runner';
 const lines=[];
 function line(label,value){if(value)lines.push(label+'：'+value);}
 if(runner){
   line('稱呼',p.nickname);line('聯絡方式',p.contact);line('意見類別',p.category);
   line('相關頁面',p.page);line('路線',p.route);line('位置',p.location);line('發生時間',p.time);
   line('意見內容',p.message);line('補充資料',p.link);
 }else{
   lines.push('【店家資料】');line('店名',p.shop);line('位置',p.byAddress==='on'?p.address:p.maps);
   line('入口',p.entrance);line('營業狀態',p.status);line('預計開幕／恢復日期',p.reopen);line('營業時間與公休日',p.hours);
   lines.push('','【服務內容】');line('服務',p.services);line('其他服務',p.other);
   line('服務時段',p.schedule==='另訂時段'?p.serviceHours:p.schedule);line('是否免費',p.free);
   line('是否需先詢問',p.ask);line('是否限消費者',p.customers);line('費用與使用規則',p.conditions);
   lines.push('','【內部聯絡資料】');line('聯絡人',p.person);line('聯絡方式',p.contact);line('備用聯絡方式',p.backup);
   lines.push('','【其他資料】');line('官網或社群',p.social);line('公開店面電話',p.samePhone?p.contact:p.publicPhone);
   line('資料使用確認','同意聯繫並於確認後公開指定店家資訊');
 }
 line('送出時間（臺灣）',date);
 const subject=runner?'【跑友意見】'+p.category:'【友善店家申請】'+p.shop;
 const test=runner?p.nickname==='【測試｜可忽略】跑友意見':p.shop==='【測試｜可忽略】友善店家申請';
 const mail={to:CONTACT_RECIPIENT,name:'高雄友善跑步地圖',subject:test?(runner?p.nickname:p.shop):subject,body:lines.join('\n')};
 if(validEmail(p.contact))mail.replyTo=p.contact;
 return mail;
}
function doPost(e){
 const p=Object.fromEntries(Object.entries(e.parameter||{}).map(([k,v])=>[k,String(v).trim()]));
 const id=p.id,kind=p.kind;
 if(p.version!=='3'||!['runner','shop'].includes(kind)||!id||!/^[a-f0-9-]{36}$/.test(id)||p.website||e.postData.length>90000)return reply({error:'請重新整理表單再試。'});
 const issue=checkFields(p);if(issue)return reply({error:issue[1],field:issue[0]});
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return reply({error:'目前有人正在送出，請稍後重試。'});
  try {
    const properties = PropertiesService.getScriptProperties();
    const now = Date.now();
    const prefix = 'submission:';
    const key = prefix + id;
    const all = properties.getProperties();
    let recent = 0;
    for (const k in all) {
      if (!k.startsWith(prefix)) continue;
      const stamp = Number(all[k].split('|')[0]);
      if (now-stamp > 7*86400000) properties.deleteProperty(k);
      else if (now-stamp < 3600000) recent++;
    }
    const digest = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
      JSON.stringify(Object.keys(p).filter(k=>k!=="id").sort().map(k=>[k,p[k]])),Utilities.Charset.UTF_8));
    const previous = properties.getProperty(key);
    if (previous) {
      const [, state, fingerprint] = previous.split('|');
      return reply(state === 'sent' && fingerprint === digest ? {accepted:true,id} :
        {error:'這筆資料正在確認，請保留內容，稍後再試。'});
    }
    if (!CONTACT_RECIPIENT || recent >= 30 || MailApp.getRemainingDailyQuota() < 1)
      return reply({error:'目前來信較多，請稍後再試。'});
    const date=Utilities.formatDate(new Date(now),'Asia/Taipei','yyyy-MM-dd HH:mm:ss');
    const mail=notification(p,date);
    properties.setProperty(key,[now,'pending',digest].join('|'));
    MailApp.sendEmail(mail);
    properties.setProperty(key,[now,'sent',digest].join('|'));
    return reply({accepted:true,id});
  } catch (_) {
    return reply({error:'目前無法確認寄送結果，請保留資料，稍後再試。'});
  } finally { lock.releaseLock(); }
}
