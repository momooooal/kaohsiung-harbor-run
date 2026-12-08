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
export {categories,services,states,routes,checkFields,validEmail};
