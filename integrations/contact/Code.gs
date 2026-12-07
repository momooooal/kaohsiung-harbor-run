// Web app: execute as the owner, allow anonymous submissions. No inbox access.
// Configure CONTACT_RECIPIENT in the private script project settings.
const RECIPIENT = PropertiesService.getScriptProperties().getProperty('CONTACT_RECIPIENT');
const TITLES = {runner: '跑友意見', shop: '友善店家合作'};
function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() {
  return reply({service:'kaohsiung-run-contact', version:2, ready:!!RECIPIENT && MailApp.getRemainingDailyQuota() > 0});
}
function doPost(e) {
  const p = e.parameter;
  const kind = p.kind;
  const id = String(p.id || '');
  const contact=String(p.contact||'').trim();
  const email=contact ? (contact.includes('@')?contact:'') : String(p.email||'').trim();
  const phone=contact ? (email?'':contact) : String(p.phone||'').trim();
  const nickname=String(p.nickname||'').trim();
  const services=p.services?String(p.services).split('、'):[];
  const allowed=['補水','借用廁所','短暫休息','寄物','跑友優惠','其他'];
  const validPhone=value=>/^\+?[\d ()（）.－-]+(?:\s*(?:#|分機|ext\.?|x)\s*\d{1,8})?$/i.test(value)&&/^\d{6,15}$/.test(value.split(/#|分機|ext|x/i)[0].replace(/\D/g,''))&&value.length<=48;
  const name = String(p.shop || '').trim();
  const note = String(p.message || '').trim();
  if (!Object.prototype.hasOwnProperty.call(TITLES,kind) || !/^[a-f0-9-]{36}$/.test(id) ||
      p.website || e.postData.length > 18000 || note.length > 2000 || name.length > 100 || nickname.length>80 || /[\r\n]/.test(nickname) ||
      services.length>allowed.length || services.some(s=>!allowed.includes(s)) || (kind==='shop'&&(contact||email||nickname)) || (kind==='runner'&&(name||services.length)) ||
      /[\r\n]/.test(name) || (phone && !validPhone(phone)) ||
      (email && (email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email))) ||
      (kind === 'runner' ? (!phone && !email) || !note : !name || !phone)) {
    return reply({error:'請確認聯絡方式及必填欄位。'});
  }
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
      JSON.stringify(nickname||services.length?[kind,email,phone,name,note,nickname,services]:[kind,email,phone,name,note]),Utilities.Charset.UTF_8));
    const previous = properties.getProperty(key);
    if (previous) {
      const [, state, fingerprint] = previous.split('|');
      return reply(state === 'sent' && fingerprint === digest ? {accepted:true,id} :
        {error:'這筆資料正在確認，請保留內容，稍後再試。'});
    }
    if (!RECIPIENT || recent >= 30 || MailApp.getRemainingDailyQuota() < 1)
      return reply({error:'目前來信較多，請稍後再試。'});
    const title = TITLES[kind];
    const date = Utilities.formatDate(new Date(now),'Asia/Taipei','yyyy-MM-dd HH:mm:ss');
    const fields = ['提交類型：'+title,'時間（臺灣）：'+date,'編號：'+id];
    if (nickname) fields.push('跑友稱呼：'+nickname);
    if (services.length) fields.push('希望提供：'+services.join('、'));
    if (name) fields.push('店名：'+name);
    if (email) fields.push('Email：'+email);
    if (phone) fields.push('聯絡電話：'+phone);
    fields.push((kind==='shop'?'補充說明：':'意見或想法：')+(note||'未填'));
    const mail = {to:RECIPIENT, subject:'【高雄友善跑步地圖｜'+title+'】'+(kind==='shop'?name:''),
      body:fields.join('\n'),name:'高雄友善跑步地圖'};
    if(email) mail.replyTo=email;
    properties.setProperty(key,[now,'pending',digest].join('|'));
    MailApp.sendEmail(mail);
    properties.setProperty(key,[now,'sent',digest].join('|'));
    return reply({accepted:true,id});
  } catch (_) {
    return reply({error:'目前無法確認寄送結果，請保留資料，稍後再試。'});
  } finally { lock.releaseLock(); }
}
