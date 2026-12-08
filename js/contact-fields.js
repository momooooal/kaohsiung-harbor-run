// This validation is also embedded in the deployed Apps Script.
const services=['補水','借用廁所','短暫休息','寄物','更衣','跑友優惠','其他'];
const validPhone=v=>/^\+?[\d ()（）.－-]+(?:\s*(?:#|分機|ext\.?|x)\s*\d{1,8})?$/i.test(v)&&/^\d{6,15}$/.test(v.split(/#|分機|ext|x/i)[0].replace(/\D/g,''))&&v.length<=48;
const validEmail=v=>v.length<=254&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v);
const webLink=v=>/^https?:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(v);
const mapsLink=v=>/^https:\/\/(?:maps\.app\.goo\.gl\/[^\s/?#]+|goo\.gl\/maps\/[^\s/?#]+|(?:www\.)?google\.com(?:\.tw)?\/maps(?:\/[^\s]+|\?[^\s]+)|maps\.google\.com(?:\.tw)?\/(?:maps\/|\?)[^\s]+)$/i.test(v);
function checkFields(p){
 const required=p.kind==='shop'?['shop','place','services','contact','consent']:['nickname','contact','message'];
 for(const k of required)if(!p[k]?.trim())return [k,'請填寫或選擇這一欄。'];
 if(!validPhone(p.contact)&&!validEmail(p.contact))return ['contact','請填寫可聯絡的電話或完整 Email。'];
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
 for(const k of ['link','social'])if(p[k]&&!webLink(p[k]))return [k,'請填完整網址。'];
 for(const [k,v] of Object.entries(p)){
   if(typeof v!=='string'||v.length>(['message','conditions'].includes(k)?2000:600))return [k,'內容過長，請精簡。'];
   if(['shop','nickname','person','contact'].includes(k)&&/[\r\n]/.test(v))return [k,'請使用單行文字。'];
 }
 return null;
}
export {services,mapsLink,checkFields,validEmail};
