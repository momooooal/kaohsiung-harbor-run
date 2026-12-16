import {workshopRegistrations} from '../data/project-history.js?v=workshop-1216';

const runner = 494, shop = 25;
const sample = `${runner} 份民眾問卷、${shop} 份店家問卷`;
const ages = [
 ['未滿 30 歲',50,10,6,68,16],['30–39 歲',114,23.7,5.3,50.9,20.2],
 ['40–49 歲',188,28.2,5.9,47.3,18.6],['50 歲以上',142,37.3,7.7,37.3,17.6]
];
const facilities = [
 ['夜間照明',39.4,28],['遮陽空間',36.5,24.3],['沐浴設備',17.3,32.2],['更衣空間',17.7,26.2],
 ['置物櫃',30.7,29.4],['廁所',76.5,76.2],['救護用品',19.9,20.6],['標註 LGBTQ+ 友善空間',15.5,15],
 ['寄物服務',37.5,37.9],['借用沐浴空間',16.6,33.2]
];
const services = [['借用廁所',384,14],['免費飲水',372,19],['寄物服務',185,4],
 ['借用更衣空間',140,6],['販售運動補給品',134,8],['借用沐浴空間',119,2],['停車空間',118,2],
 ['簡易醫藥箱',102,5],['手機充電',87,5],['提供冰塊',55,3],['借用吹風機',44,1],['提供免費 Wi-Fi',42,9]];
const pct = n => n.toFixed(1)+'%';
const fold = (name,body) => `<details><summary>${name}</summary>${body}</details>`;
const table = (heads,rows) => `<table><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([name,...cells])=>`<tr><th scope="row">${name}</th>${cells.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function pair(title,labels,values){
 return `<div class="pair"><strong>${title}</strong>${values.map((v,i)=>`<div class="reading"><span>${labels[i]}</span><span class="rail" aria-hidden="true"><i style="width:${v}%"></i></span><b>${pct(v)}</b></div>`).join('')}</div>`;
}
const pictures={
  'route-sharing':['跑步路線桌代表拿著麥克風，指向貼滿便利貼的綠色海報','跑步路線桌分享大家推薦的地點。'],
  sharing:['友善店家桌的參與者圍坐在便利貼旁交換想法','跑友和店家聊起沿途用得到的服務。'],
  workshop:['參與者站在桌邊，一起整理寫滿意見的海報','10 月 26 日，參與者在世界咖啡館座談中圍桌交流，將意見記錄在海報上。'],
  voting:['座談參與者站在共識海報前貼上圓點','每個圓點，都是現場參與者的一票。'],
  gathering:['跑友在哈瑪星站外集合聽說明','10 月 26 日，跑友在哈瑪星集合出發。'],
  refreshment:['跑友在活動補給桌前取用飲品','當天經過路人咖啡五號店時，大家停下來補給。'],
  finish:['跑友在傍晚的終點廣場休息、聊天','回到終點，聊聊剛剛走過的路。'],
  'route-votes':['跑步路線桌的手寫海報，上面有便利貼和票選圓點','大家把推薦的路線寫下來，再貼點選擇。'],
  'route-notes':['跑步路線桌的另一張海報，貼滿粉紅色便利貼','跑步路線桌的便利貼。'],
  'shop-poster':['友善店家桌的共識海報，寫有沿途服務和合作方式','友善店家桌留下的服務需求與合作想法。'],
  'public-poster':['公共環境桌把建議分成硬體與軟體寫在黃色海報上','公共環境桌把建議分成硬體與軟體兩類。']
};
function photo(id,hero=false){
 const [alt,caption]=pictures[id];
 return `<figure><button type="button" class="civic-photo" data-photo="${id}" aria-label="放大：${alt}"><img ${hero?'fetchpriority="high"':'loading="lazy"'} src="assets/community/${id}.webp" alt="${alt}"><span aria-hidden="true">放大 ↗</span></button><figcaption>${caption}</figcaption></figure>`;
}
const chapters=[
 ['提出需求','跑到一半，最希望遇見什麼？','2026 年 7 月 10 日至 11 月 4 日，我們透過問卷了解跑友常跑的路線、出門的時段和沿途需要的設施，也請店家分享願意提供的服務。',['sharing']],
 ['圍桌討論','把跑步經驗寫在海報上','10 月 26 日的世界咖啡館座談在南鼓山聯合里活動中心舉行。跑友、跑團與店家圍桌分享經驗，把建議寫在便利貼和海報上。',['workshop']],
 ['選出重點','把圓點貼在最想優先做的事上','座談現場，各桌先分享討論成果，再由參與者貼點投票。海報上的圓點，代表大家想優先關注的方向。',['voting']],
 ['走到現場','沿著港灣，把討論過的路走一趟','10 月 26 日下午，大家從哈瑪星出發，在站內體驗寄物、途中停下補給，回到終點再交換感想。',['gathering','refreshment','finish']]
];
const posters=[
 ['跑步路線',['route-votes','route-notes'],['推薦駁二到海音館這一段。','希望出發前就能知道路面平不平、夜間照明如何。']],
 ['友善店家',['shop-poster'],['優先討論借用廁所的需求。','期待店家能提供跑者優惠。']],
 ['公共環境',['public-poster'],['希望優先改善人行道。','建議多介紹友善店家，讓跑友知道沿途有哪些選擇。']]
];
function choices(group,buttons,panels){
 return `<div class="civic-choices" role="group" aria-label="${group}">${buttons.map((name,i)=>`<button type="button" aria-controls="${group}-${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>${panels.map((html,i)=>`<div class="civic-panel" id="${group}-${i}" ${i?'hidden':''}>${html}</div>`).join('')}`;
}
export function communityPage(){
 const serviceHeads=['服務','跑者期待','店家願意提供'];
 const serviceRows=services.map(([name,r,s])=>[name,pct(r/runner*100),pct(s/shop*100)]);
 const featuredCount=3;
 const charts=[
 `<h3>大家什麼時候出門跑？</h3><p>未滿 30 歲的跑友有 68% 選傍晚，50 歲以上選清晨和傍晚的比例都是 37.3%。</p>
 <div class="time-key">${['清晨（8 點前）','日間（8–17 點）','傍晚（17–20 點）','夜間（20 點後）'].map((v,i)=>`<span><i class="time-${i}" aria-hidden="true"></i>${v}</span>`).join('')}</div>
 ${ages.map(([age,,...v])=>`<div class="time-row"><b>${age}</b><div class="time-bar" role="img" aria-label="${age}：${v.map((n,i)=>['清晨','日間','傍晚','夜間'][i]+pct(n)).join('、')}">${v.map((n,i)=>`<span class="time-${i}" style="flex:${n}" aria-hidden="true">${n>=15?pct(n):''}</span>`).join('')}</div></div>`).join('')}
 ${fold('看完整四個時段',table(['年齡','8 點前','8–17 點','17–20 點','20 點後'],ages.map(([age,,...v])=>[age,...v.map(pct)])))}`,
 `<h3>不同跑友在意哪些設施？</h3><p>勾選夜間照明的女性占 39.4%，男性占 28.0%，相差 11.4 個百分點。</p><div class="civic-pairs">${facilities.slice(0,4).map(([name,...v])=>pair(name,['女性','男性'],v)).join('')}</div>
 ${fold('看更多設施',table(['項目','女性','男性'],facilities.map(([name,...v])=>[name,...v.map(pct)])))}`,
 `<h3>跑者想要的服務，店家願意提供嗎？</h3><p>75.3% 的跑者期待免費飲水，76.0% 的店家願意提供。</p>${table(serviceHeads,serviceRows.slice(0,featuredCount))}
 ${fold('看其餘 '+(serviceRows.length-featuredCount)+' 項服務',table(serviceHeads,serviceRows.slice(featuredCount)))}`
 ];
 return `<article class="wrap civic civic-stories"><header class="participation-hero"><div><h1>公民共創</h1><p>為了讓跑友出發前能查到合適的路線與沿途服務，高雄市政府運動發展局於2026年7-11月辦理<strong>線上問卷</strong>，了解大家平常怎麼跑、沿途需要哪些設施，以及店家願意提供哪些服務。</p><p><strong>2026 年 10 月 26 日</strong>，我們舉辦<strong>「世界咖啡館」公民參與座談</strong>，邀請跑友、跑團與店家一起討論跑步路線、友善店家與公共環境，將大家的經驗整理成地圖上的實用資訊。</p><dl><div><dt>問卷回覆</dt><dd>519 <small>份</small></dd></div><div><dt>報名座談</dt><dd>${workshopRegistrations} <small>人</small></dd></div><div><dt>參與踩線</dt><dd>105 <small>人次</small></dd></div></dl></div>${photo('workshop',true)}</header>
 <section><h2>大家怎麼參與？</h2>
 <div class="cafe-intro"><h3>世界咖啡館怎麼進行？</h3><p>世界咖啡館是一種分桌交流的討論方式。當天設置三個主題桌，參與者輪流換桌，先看前一組留下的意見，再補上自己的經驗與建議，讓每個主題都能聽到不同的看法。</p>
 <dl class="cafe-topics"><div><dt>跑步路線</dt><dd>哪些路線值得推薦？沿途有哪些需要注意的地方？</dd></div><div><dt>友善店家</dt><dd>跑友需要什麼服務？店家可以如何參與？</dd></div><div><dt>公共環境</dt><dd>步道與設施有哪些地方需要改善？</dd></div></dl></div>${choices('參與過程',chapters.map(c=>c[0]),chapters.map(([,title,desc,imgs])=>`<div class="chapter-story"><div><h3>${title}</h3><p>${desc}</p></div><div class="story-photos count-${imgs.length}">${imgs.map(id=>photo(id)).join('')}</div></div>`))}</section>
 <section class="poster-exhibit"><div><h2>三桌討論，留下哪些想法？</h2><p>大家把意見寫在海報上，再透過分享與貼點投票整理優先方向。點開海報，可以看看當天留下的建議。</p></div>${choices('三桌海報',posters.map(p=>p[0]),posters.map(([title,imgs,notes],i)=>`<div class="poster-spread"><div class="poster-images">${imgs.map(id=>photo(id)).join('')}</div><div><h3>${title}桌的共識</h3><ul>${notes.map(note=>`<li>${note}</li>`).join('')}</ul><div class="poster-field">${photo(['route-sharing','sharing','workshop'][i])}</div></div></div>`))}</section>
 <section><h2>問卷裡的跑步日常</h2><p>${sample}。</p>${choices('問卷主題',['跑步時段','設施需求','店家服務'],charts)}
 ${fold('更多問卷發現','<p>84.6% 的跑友願意為了友善服務調整跑步路線。</p><p>視障、聽障跑團與陪跑者的 12 份問卷裡，有 11 份選了學校操場。跑團成員中有 78.4% 勾選跑友或跑團折扣。</p><p>談到希望合作的店家，80 份問卷提到便利商店、64 份提到早餐或豆漿店、34 份提到咖啡店。</p><h3>有多少人用智慧手錶等裝置或 App 記錄運動？</h3>'+table(['平常多久跑一次','該組使用比例'],[['每週 3 次以上','90.1%'],['每週 1–2 次','72.8%'],['偶爾或從未跑步','34.1%']])+'<div id="survey-results"></div>')}</section>
 <section><h2>從討論走到地圖上</h2><p><a href="#/run/harbor-108">查沿途設施</a>　<a href="#/explore">用 3D 預覽路線</a>　<a href="#/routes/bay">看當天的踩線行程</a></p><div class="civic-actions"><a class="btn dark" href="#/contact/runner">我也想提供意見</a><a class="btn outline" href="#/contact/shop">我想成為友善店家</a></div></section>
 <dialog class="photo-lightbox" aria-label="放大照片"><button class="photo-close" type="button" autofocus>關閉 ×</button><img alt=""><p></p><a target="_blank" rel="noopener">開啟原尺寸圖片 ↗</a></dialog></article>`;
}
export function mountCivic(){
 const root=document.querySelector('.civic-stories'),dialog=root.querySelector('dialog'),events=new AbortController();
 root.addEventListener('click',event=>{
   const button=event.target.closest('button');
   if(button?.matches('.civic-choices button')){
     for(const tab of button.parentElement.children){
       tab.setAttribute('aria-pressed',String(tab===button));document.getElementById(tab.getAttribute('aria-controls')).hidden=tab!==button;
     }
   }else if(button?.dataset.photo){
     const id=button.dataset.photo,src='assets/community/'+id+'.webp';
     dialog.querySelector('img').src=src;dialog.querySelector('img').alt=pictures[id][0];dialog.querySelector('p').textContent=pictures[id][1];dialog.querySelector('a').href=src;dialog.showModal();
   }else if(button?.matches('.photo-close')||event.target===dialog)dialog.close();
 },{signal:events.signal});
 return ()=>{events.abort();if(dialog.open)dialog.close();};
}
