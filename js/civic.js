const period = '2026 年 7 月 10 日至 11 月 4 日';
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
export function communityPage(){
 const serviceHeads=['服務','跑者期待','店家願意提供'];
 const ageTable=ages.map(([age,,...times])=>[age,...times.map(pct)]);
 return `<article class="wrap civic"><header class="civic-head"><div><h1>公民共創</h1><p>出門跑步時，大家最想在哪裡補水、休息？</p><small>問卷結果｜${period}<br>${sample}</small></div><aside><strong>${pct(418/runner*100)}</strong><b>的跑者願意為了友善服務調整路線</b></aside></header>
 <section><h2>大家怎麼跑、在意什麼？</h2><div class="chart-pair"><section><h3>大家什麼時候出門跑？</h3><p>清晨是早上 8 點前，傍晚是下午 5 點到晚上 8 點。</p>
 ${ages.map(([age,,early,,evening])=>pair(age,['清晨','傍晚'],[early,evening])).join('')}
 ${fold('看四個時段',table(['年齡','清晨','日間','傍晚','夜間'],ageTable)+'<small>日間為 08:00–17:00，夜間為 20:00 後。</small>')}</section>
 <section><h3>大家在意哪些設施？</h3>${facilities.slice(0,4).map(([name,...v])=>pair(name,['女性','男性'],v)).join('')}
 ${fold('看更多設施',table(['項目','女性','男性'],facilities.map(([name,...v])=>[name,...v.map(pct)])))}</section></div></section>
 <section><h2>跑者期待哪些服務？</h2>${table(serviceHeads,services.slice(0,3).map(([name,r,s])=>[name,pct(r/runner*100),pct(s/shop*100)]))}
 <p>跑者提到想合作的店家，有 80 份問卷提到便利商店、64 份提到早餐或豆漿店、34 份提到咖啡店。</p><p>出發前可到<a href="#/map">友善地圖</a>查看各地點的服務與開放時間。</p>${fold('看全部 12 項服務',table(serviceHeads,services.map(([name,r,s])=>[name,pct(r/runner*100),pct(s/shop*100)])))}</section>
 <section><h2>大家一起討論了什麼？</h2><div class="field-grid"><figure><img loading="lazy" src="assets/discussion.jpg" alt="跑者與店家圍桌討論跑步路線"><figcaption>2026 年 10 月 26 日，南鼓山聯合里活動中心。</figcaption></figure><div><p>32 人出席座談，當天的港灣踩線共有 105 人次參加。</p>
 <h3>路好不好走？</h3><p>大家談到夜間照明、路面坑洞，也希望跑步時能和車流分開。</p>
 <h3>沿途服務怎麼用？</h3><p>當天在哈瑪星站寄物、到路人咖啡五號店補給。店家也提出清潔和物品保管的考量。</p><a href="#/routes/bay">看當天走過的路線 →</a></div><figure><img loading="lazy" src="assets/departure.jpg" alt="跑友在戶外集合，出發前一起聽路線說明"><figcaption>座談後，大家集合出發走訪港灣。</figcaption></figure></div></section>
 <section><h2>哪些地方適合一起練跑？</h2><p>視障、聽障跑團與陪跑者填的 12 份問卷裡，有 11 份選了學校操場。</p></section>
 ${fold('更多問卷發現','<h3>跑團成員喜歡哪些優惠？</h3><p>78.4% 勾選跑友或跑團專屬折扣。</p><h3>誰會用手錶或 App 記錄運動？</h3>'+table(['跑步頻率','使用比例'],[['每週 3 次以上','90.1%'],['每週 1–2 次','72.8%'],['偶爾或從未跑步','34.1%']])+'')}
 ${fold('看其他問卷題目','<div id="survey-results"></div>')}
 <p><a href="#/about">看計畫介紹 →</a></p></article>`;
}
