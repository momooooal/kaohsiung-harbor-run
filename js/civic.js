const period = '2026 年 7 月 10 日至 11 月 4 日';
const runner = 494, shop = 25;
const sample = `${runner} 份跑者回覆、${shop} 份店家回覆`;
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
 const ageTable=ages.map(([age,n,...times])=>[age+'（'+n+' 份）',...times.map(pct)]);
 const serviceHeads=['服務',`跑者期待（${runner} 份）`,`店家願意提供（${shop} 份）`];
 return `<article class="wrap civic"><header class="civic-head"><div><h1>公民共創</h1><p>從跑者與店家的回覆，整理路線和服務需求。</p><small>${period}<br>${sample}</small></div><aside><strong>${pct(418/runner*100)}</strong><b>願意為友善服務調整路線</b><small>五分量表選 4 或 5 分，418／${runner} 份。報告 p.16，表 4-3。</small></aside></header>
 <section><h2>問卷裡的不同需求</h2><div class="chart-pair"><section><h3>不同年齡，何時出門跑？</h3><p>節錄清晨（08:00 前）與傍晚（17:00–20:00）。</p>
 ${ages.map(([age,n,early,,evening])=>pair(age+' · '+n+' 份',['清晨','傍晚'],[early,evening])).join('')}
 <p>設施的開放時間，也需要配合不同跑步時段。</p><small>單選，以各年齡組回覆數為分母。依報告 p.30 表 8-2 重繪，原圖見 p.31。</small>
 ${fold('查看四個時段',table(['年齡','清晨','日間','傍晚','夜間'],ageTable)+'<small>日間為 08:00–17:00，夜間為 20:00 後。</small>')}</section>
 <section><h3>照明、遮陽與盥洗，各有需求</h3><p>節錄四項設施需求。女性 277 份，男性 214 份。</p>
 ${facilities.slice(0,4).map(([name,...values])=>pair(name,['女性','男性'],values)).join('')}
 <p>這次回覆中，不同群體勾選的設施需求有所差異。</p><small>複選，以各組回覆數為分母。另有 3 份非二元性別回覆未納入。依報告 p.33 表 8-6 重繪，原圖見 p.34。</small>
 ${fold('查看表 8-6 全部項目',table(['項目','女性','男性'],facilities.map(([name,...v])=>[name,...v.map(pct)])))}</section></div></section>
 <section><h2>跑者期待什麼，店家願意提供什麼？</h2>${table(serviceHeads,services.slice(0,3).map(([name,r,s])=>[name,pct(r/runner*100),pct(s/shop*100)]))}
 <small>不同群體的複選回覆；實際服務與時段仍需逐一確認。報告 p.37，表 9-1，圖見 p.38。</small>${fold('查看完整 12 項服務與回覆份數','<p>跑者題「您最希望友善跑步店家提供哪些服務？」；店家題「您若成為友善店家，願意提供哪些友善服務？」</p>'+table(serviceHeads,services.map(([name,r,s])=>[name,r+' 份（'+pct(r/runner*100)+'）',s+' 份（'+pct(s/shop*100)+'）'])))}
 <h3>合作前，先確認使用條件</h3><p>開放時間、借用方式、清潔管理與寄物責任，都會影響服務能否長期提供。</p></section>
 <section><h2>從現場討論，整理下一步</h2><div class="field-grid"><figure><img loading="lazy" src="assets/discussion.jpg" alt="參與者在南鼓山聯合里活動中心分桌討論跑步路線"><figcaption>2026 年 10 月 26 日，南鼓山聯合里活動中心。</figcaption></figure><div><p>當天有 32 人出席座談，分桌討論選線、安全與沿途補給。港灣踩線記錄 105 人次。</p>
 <h3>安全與人行空間</h3><p>參與者提到人車分流、夜間照明、坑洞與人行道占用。後續建議逐段記錄位置，供改善評估。</p>
 <h3>設施使用</h3><p>活動行程已列出當日寄物與補給地點。設施入口、平日開放時間與借用方式仍需現場確認。</p>
 <h3>店家合作</h3><p>座談提出清潔管理與寄物責任。後續建議與店家逐項確認服務及時段，再列為常態服務。</p>
 <small>整理日期 2026.12.02。公民參與成果報告 p.25–26，表 16、17；當日據點見 p.33，表 19。</small><p><a href="#/routes/bay">看當日紀錄 →</a></p></div></div></section>
 <section><h2>不同使用需求，也要繼續聽</h2><p>12 份視障／聽障相關跑團回覆中，有 11 份勾選學校操場。後續可再討論路面、車流及引導方式。</p><small>報告 p.53–55。依跑團名稱辨識，包含陪跑者；小樣本不能代表所有身障跑者。</small></section>
 ${fold('更多問卷發現','<h3>跑團與優惠</h3><p>148 份參加跑團的回覆中，116 份（78.4%）勾選跑友／跑團專屬折扣。複選，見 p.36 表／圖 8-8。</p><h3>跑步頻率與記錄習慣</h3><p>使用智慧裝置或 APP 的比例，每週跑 3 次以上為 90.1%（209／232），每週跑 1–2 次為 72.8%（99／136），偶爾或從未跑步為 34.1%（43／126）。可作為評估路線匯出功能的參考。見 p.31–32 表／圖 8-3。</p><h3>民眾期待合作的日常店家</h3><p>356 份有實質內容的回覆中，80 份提到便利商店、64 份提到早餐／豆漿店、34 份提到咖啡店。一份可歸入多類。見 p.28–29。</p>')}
 ${fold('看其他問卷題目','<div id="survey-results"></div>')}
 ${fold('這份調查怎麼做？',`<p>${period}開放線上自願填答，收到${sample}，合計 ${runner+shop} 份。同一人多次填答各計一份。結果無法代表全體高雄市民。各題依有效回覆數計算，複選題比例加總可超過 100%。見報告 p.5。</p>`)}
 <p><a href="#/about">計畫介紹與資料來源 →</a></p></article>`;
}
