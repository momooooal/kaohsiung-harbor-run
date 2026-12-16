import {history} from '../data/project-history.js';

const drawings=[
 '<rect x="63" y="9" width="48" height="64" rx="9"/><path d="M69 61h36m-20 6h4M30 55l11-8 8 4 14-11m49-9 9-7 9 3 15-12"/><path d="M97 33c0 7-10 17-10 17S77 40 77 33a10 10 0 0 1 20 0Z"/><circle cx="87" cy="33" r="3"/>',
 '<path d="m74 21 4-14h18l4 14m-26 39 4 14h18l4-14"/><rect x="63" y="20" width="47" height="42" rx="10"/><path d="m69 44 8-2 5-10 5 17 6-10h11m-75 13 11-9 8 4 9-8m59-3 9-7 8 2 13-13"/>',
 '<path d="m26 59 34-39 18 21 15-25 39 43H26Zm21-24 12 4 7-10m16 6 9 2 7-11"/><path d="M42 67h58c7 0 8-7 15-7h28"/><circle cx="118" cy="15" r="6"/>'
];
const details=[
 '活動從 2024 年 3 月 21 日到 2025 年 3 月 31 日，累積 12 萬筆運動紀錄。',
 '2025 年 2 月 27 日起跑，到年底累積約 728 萬公里。',
 '截至 2026.12.03，已有 8,900 人參與，累積約 670 萬公里。'
];
export function aboutPage(){
 return `<article class="wrap journey"><header><h1>計畫介紹</h1><p>從城市走跑活動，到出發前查得到的路線與沿途服務。</p><small>主辦單位｜高雄市政府運動發展局</small></header>
 <ol class="journey-track">${history.map((s,i)=>`<li><div class="journey-date">${s.year} <span>走跑高雄 ${s.version}</span></div><svg viewBox="0 0 168 80" aria-hidden="true">${drawings[i]}</svg><h2>${s.title}</h2><p>${s.intro}</p><p class="journey-stat"><b>${s.hotspots}</b> 處運動熱點${i===2?' ＋ <b>8</b> 處登山景點':''}</p>${i===0?'<p>超過 <strong>7,000</strong> 名註冊會員</p>':i===1?'<p><strong>7,525</strong> 人參與 <small>截至 2025.12.31</small></p>':''}
 <details><summary>看 ${s.version} 活動成果</summary><p>${details[i]}</p></details>${i===1?'<aside><strong>一起揪團練跑</strong><p>同年，「跑者驛站」和在地跑者一起規劃免費揪團平台，讓大家找跑友、約練跑。</p></aside>':''}</li>`).join('')}</ol>
 <section class="journey-origin"><img src="assets/discussion.jpg" alt="跑者與店家圍桌討論港灣路線"><div><h2>把跑步途中需要的資訊，整理在一起</h2><ol><li>先問跑者與店家，沿途最需要哪些服務。</li><li>10 月 26 日面對面討論，也一起走過港灣路線。</li><li>把路線、交通與沿途服務整理成友善地圖。</li></ol><a class="btn dark" href="#/community">看公民共創 →</a></div></section></article>`;
}
