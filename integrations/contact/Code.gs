// This validation is also embedded in the deployed Apps Script.
const services=['補水','借用廁所','短暫休息','寄物','更衣','跑友優惠','其他'];
function phoneKey(value){
 const match=value.normalize('NFKC').trim().match(/^(\+?[\d()\s.-]+?)(?:\s*(?:#|分機|轉|ext\.?|x)\s*:?\s*(\d{1,8}))?$/i);
 if(!match||value.length>48)return '';
 const number=match[1].replace(/[()\s.-]/g,'').replace(/^\+8860?/,'0');
 if(!/^(?:0\d{8,9}|\+[1-9]\d{6,14})$/.test(number))return '';
 return number+(match[2]?'#'+match[2]:'');
}
const validPhone=v=>Boolean(phoneKey(v));
const validEmail=v=>v.length<=254&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v);
const webLink=v=>/^https?:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(v);
const mapsLink=v=>/^https:\/\/(?:maps\.app\.goo\.gl\/[^\s/?#]+|goo\.gl\/maps\/[^\s/?#]+|(?:www\.)?google\.com(?:\.tw)?\/maps(?:\/[^\s]+|\?[^\s]+)|maps\.google\.com(?:\.tw)?\/(?:maps\/|\?)[^\s]+)$/i.test(v);
function checkFields(p){
 const required=p.kind==='shop'?['shop','place','services','contact','consent']:['nickname','contact','message'];
 for(const k of required)if(!p[k]?.trim())return [k,'請填寫或選擇這一欄。'];
 if(!validPhone(p.contact)&&!validEmail(p.contact))return ['contact','請填寫含區碼的市話（可加分機）、手機或完整 Email。'];
 if(p.kind==='shop'){
   if(mapsLink(p.place)){
     if(!['maps','manual'].includes(p.hoursMode))return ['hoursMode','請確認營業時間。'];
   }else if(/^https?:/i.test(p.place)||!/(區|鄉|鎮|市).+號/.test(p.place))return ['place','請貼 Google Maps 地點連結，或填含行政區及門牌的地址。'];
   if(!(mapsLink(p.place)&&p.hoursMode==='maps')&&!p.hours?.trim())return ['hours','請填營業時間與公休日。'];
   const selected=p.services.split('、');
   if(selected.some(s=>!services.includes(s)))return ['services','請選擇清單中的服務。'];
   if(selected.includes('其他')&&!p.other?.trim())return ['other','請簡短說明其他服務。'];
   if(p.consent!=='on')return ['consent','請確認聯繫與刊登方式。'];
 }
 for(const k of ['link','social'])if(p[k]&&!(k==='social'&&p[k].trim()==='無')&&!webLink(p[k]))return [k,'請填完整網址。'];
 for(const [k,v] of Object.entries(p)){
   if(typeof v!=='string'||v.length>(['message','conditions'].includes(k)?2000:600))return [k,'內容過長，請精簡。'];
   if(['shop','nickname','person','contact'].includes(k)&&/[\r\n]/.test(v))return [k,'請使用單行文字。'];
 }
 return null;
}

const CONTACT_RECIPIENT='ksd5813680@gmail.com';
const WINDOW=10*60*1000, MAX_CONTACT=3;
function reply(data){
 return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
function settings(){
 const props=PropertiesService.getScriptProperties();
 return {siteKey:props.getProperty('TURNSTILE_SITE_KEY')||'',secret:props.getProperty('TURNSTILE_SECRET_KEY')||''};
}
function doGet(){
 const cfg=settings();
 return reply({service:'kaohsiung-run-contact',version:4,ready:!!cfg.siteKey===!!cfg.secret&&MailApp.getRemainingDailyQuota()>0,siteKey:cfg.siteKey});
}
function verifyChallenge(token,kind,cfg){
 if(!cfg.secret&&!cfg.siteKey)return true;
 if(!cfg.secret||!cfg.siteKey||!token||token.length>2048)return false;
 const res=UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'post',payload:{secret:cfg.secret,response:token},muteHttpExceptions:true});
 const check=JSON.parse(res.getContentText());
 return res.getResponseCode()===200&&check.success===true&&check.hostname==='momooooal.github.io'&&check.action===kind;
}
function notification(p,date){
 const runner=p.kind==='runner';
 const lines=[];
 function line(k,v){if(v)lines.push(k+'：'+v)}
 if(runner){line('稱呼',p.nickname);line('聯絡方式',p.contact);line('你的意見或發現',p.message);line('相關路線、地點或頁面',p.location);line('補充連結',p.link)}
 else{
   line('店名／分店名稱',p.shop);line('位置',p.place);line('營業時間',p.hoursMode==='maps'&&mapsLink(p.place)?'店家確認與 Google Maps 相同':p.hours);
   line('願意提供的服務',p.services);line('其他服務',p.other);line('使用條件',p.conditions||'尚待確認');
   line('聯絡方式（僅供合作聯繫）',p.contact);line('聯絡人',p.person);line('官網或社群',p.social);line('刊登同意','同意確認後刊登');
 }
 line('送出時間（臺灣）',date);
 const testName=runner?'【測試｜可忽略】跑友意見':'【測試｜可忽略】友善店家申請';
 const mail={to:CONTACT_RECIPIENT,subject:(runner?p.nickname:p.shop)===testName?testName:runner?'【跑友意見】':'【友善店家申請】'+p.shop,body:lines.join('\n'),name:'高雄友善跑步地圖'};
 if(validEmail(p.contact))mail.replyTo=p.contact;
 return mail;
}
function hash(v){
 return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,v,Utilities.Charset.UTF_8));
}
function doPost(e){
 const raw=e.parameter||{},id=raw.id,kind=raw.kind;
 if(raw.version!=='4'||!['runner','shop'].includes(kind)||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id||'')||raw.website||e.postData.length>50000)return reply({error:'請重新整理頁面再送出。'});
 const names=kind==='runner'?['nickname','contact','message','location','link']:['shop','place','hoursMode','hours','services','other','contact','conditions','person','social','consent'];
 const p={kind};
 for(const k of names)p[k]=String(raw[k]||'').trim();
 if(p.social==='無')p.social='';
 const issue=checkFields(p);if(issue)return reply({error:issue[1],field:issue[0]});
 const normalized=validEmail(p.contact)?p.contact.toLowerCase():phoneKey(p.contact);
 const person=hash(normalized),digest=hash(JSON.stringify({...p,contact:normalized}));
 const lock=LockService.getScriptLock();
 if(!lock.tryLock(6000))return reply({error:'目前有人正在送出，請稍後重試。'});
 try{
   const props=PropertiesService.getScriptProperties(),now=Date.now(),key='submission:'+id;
   const result={accepted:true,id},pending={error:'正在確認這筆寄送，請保留內容，稍後再試。'};
   let hourly=0,count=0,duplicate;
   for(const [k,v] of Object.entries(props.getProperties())){
     if(!k.startsWith('submission:'))continue;
     const [stamp,state,body,who]=v.split('|'),age=now-Number(stamp);
     if(age>7*86400000){props.deleteProperty(k);continue}
     if(k===key)return reply(body===digest&&state==='sent'?result:pending);
     if(age<3600000)hourly++;
     if(age<WINDOW&&person===who){
       if(state==='sent')count++;
       if(body===digest)duplicate=state;
     }else if(age>=WINDOW&&who)props.setProperty(k,[stamp,state,body].join('|'));
   }
   if(duplicate)return reply(duplicate==='sent'?result:pending);
   if(count>=MAX_CONTACT)return reply({error:'此聯絡方式在 10 分鐘內已送出 3 筆，請稍後再試。'});
   if(hourly>=30||MailApp.getRemainingDailyQuota()<1)return reply({error:'目前來信較多，請稍後再試。'});
   if(!verifyChallenge(raw.token,kind,settings()))return reply({error:'人機驗證已失效，請重新驗證再送出。'});
   const entry=[now,'pending',digest,person];
   props.setProperty(key,entry.join('|'));
   MailApp.sendEmail(notification(p,Utilities.formatDate(new Date(now),'Asia/Taipei','yyyy-MM-dd HH:mm:ss')));
   entry[1]='sent';props.setProperty(key,entry.join('|'));return reply(result);
 }catch(_){return reply({error:'暫時無法確認寄送結果。內容已保留，請稍後重試。'})}
 finally{lock.releaseLock()}
}
