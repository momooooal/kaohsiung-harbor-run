import {communityPage} from './civic.js?v=20261202-final';
import {previewPage,mountPreview} from './route-preview.js';
let catalog;
import {recommendationsPage,mountRecommendations} from './recommendations.js?v=services-20261130';
import { friendlyDirectory } from './friendly-directory.js';
import {notesSection} from './field-notes.js';
import {reportMap,ride} from './report.js';
import { loadData, publicItems, safeImagePath } from './data.js';
import { mountMap } from './map.js';
import { mountExplore } from './explore.js';
import {stationExitById} from '../data/station-exits.js';

const app = document.getElementById('app');
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  const main = document.getElementById('main');
  if (main) {
    main.focus();
    main.scrollIntoView();
  }
});
let data;
let dispose = () => {};

const links = [
  ['/', '首頁'], ['/map', '友善地圖'], ['/explore', '3D 探索'], ['/community', '公民共創'], ['/about', '計畫介紹']
];
const href = path => `#${path}`;
const logo = `<svg aria-hidden="true" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0b3451"/><path d="M9 43c10-14 19 9 29-5 6-8 12-7 17-4" fill="none" stroke="#26a7a4" stroke-width="6" stroke-linecap="round"/><circle cx="21" cy="20" r="7" fill="#f3a45d"/></svg>`;

function shell(path, content) {
  const nav = links.map(([target, label]) => `<a href="${href(target)}" ${path === target ? 'aria-current="page"' : ''}>${label}</a>`).join('');
  return `
    <header class="site-header"><div class="wrap header-row"><a class="brand" href="#/" aria-label="跑出你的高雄，回首頁">${logo}<span>跑出你的高雄<small>高雄友善跑步地圖</small></span></a><button class="menu-toggle" id="menu-toggle" aria-label="開啟選單" aria-expanded="false" aria-controls="nav-links">☰</button><nav class="nav-links" id="nav-links" aria-label="主要導覽">${nav}</nav></div></header>
    <main id="main" tabindex="-1">${content}</main>
    <footer class="site-footer"><div class="wrap"><div class="footer-grid"><div><div class="eyebrow light">KAOHSIUNG · MOVE TOGETHER</div><h3>跑出你的高雄</h3><p>查跑步路線、交通與沿途補給。</p></div><div><h3>探索網站</h3><div class="footer-links">${links.map(([p,l])=>`<a href="${href(p)}">${l}</a>`).join('')}</div></div><div><h3>資料與素材</h3><p class="small">計畫主辦：高雄市政府運動發展局。</p><p class="small">照片：<a href="https://commons.wikimedia.org/wiki/File:Kaohsiung_Harbour_-_KaohsiungHarbour4515.jpg" target="_blank" rel="noopener">lumoplank / Wikimedia Commons</a>（CC0）<br>地圖：© OpenStreetMap contributors</p></div></div><div class="footer-bottom">© 2026 跑出你的高雄</div></div></footer>`;
}

function intro(label, title, description, crumb) {
  return `<section class="page-intro"><div class="wrap"><div class="breadcrumbs"><a href="#/">首頁</a> / ${crumb || title}</div><div class="eyebrow">${label}</div><h1>${title}</h1><p class="lead">${description}</p></div></section>`;
}

function home() {
  return `<section class="hero"><div class="wrap hero-content"><div class="eyebrow light">KAOHSIUNG · CITY IN MOTION</div><h1>跑出你的<br>高雄</h1><p class="lead">找跑步路線、查沿途廁所與補水。</p><div class="hero-actions"><a class="btn primary" href="#/map">友善地圖 ↗</a></div></div></section>
  <section class="section feature-section" id="discover"><div class="wrap"><div class="section-heading"><h2>網站功能</h2></div><div class="feature-grid">
    <a class="feature-card" href="#/map"><div class="art map-art"><span class="route-line"></span><span class="pin"></span></div><div class="copy"><div class="num">01 / MAP</div><h3>友善地圖</h3><p>找一條適合自己的路線，看看沿途有哪些友善設施。</p><span class="go" aria-hidden="true">↗</span></div></a>
    <a class="feature-card" href="#/explore"><div class="art game-art"><span class="sun"></span><span class="building"></span><span class="runner"></span></div><div class="copy"><div class="num">02 / EXPERIENCE</div><h3>3D 探索</h3><p>出發前，先用不同視角體驗城市運動空間。</p><span class="go" aria-hidden="true">↗</span></div></a>
    <a class="feature-card" href="#/community"><div class="art community-art"><span class="bars"></span><span class="dot"></span></div><div class="copy"><div class="num">03 / COMMUNITY</div><h3>公民共創</h3><p>從市民的想法出發，一起打造更友善的運動城市。</p><span class="go" aria-hidden="true">↗</span></div></a>
    <a class="feature-card" href="#/about"><div class="art about-art"></div><div class="copy"><div class="num">04 / THE PROJECT</div><h3>計畫介紹</h3><p>了解這張地圖如何從市民需求一步步誕生。</p><span class="go" aria-hidden="true">↗</span></div></a>
  </div></div></section>
  <section class="section wrap"><h2>跑者想找到什麼？</h2><p>494 份跑者端問卷中，76.3% 勾選希望途中有廁所。</p><a class="btn dark citizen-button" href="#/community">看市民想法</a></section>`;
}

function mapPriorities(){
  const survey=publicItems(data['survey-results'],'survey-results').find(item=>item.id==='map-info');
  if(!survey)return '';
  const items=survey.items.map(item=>'<li>'+escapeText(item.label)+'：'+Number(item.value)+'%</li>').join('');
  return '<section class="wrap activity-guide"><h2>跑者希望地圖標出什麼？</h2><p>494 份跑者端問卷中，以下是最常被選到的三項資訊，可複選。</p><ul>'+items+'</ul><a class="link-arrow" href="#/community">看更多公民共創成果 ↗</a></section>';
}
function mapPage() {
  if(!data.routes.some(r=>r.kind!=='activity' && r.status==='verified' && r.published) && !publicItems(data.stores,'stores').length && !publicItems(data.facilities,'facilities').length)
    return intro('HARBOR MAP','友善跑步地圖','跟著市民踩線的腳步，探索去程、回程與沿途服務。','友善地圖') + mapPriorities();
  return `${intro('INTERACTIVE MAP', '探索友善地圖', '從駁二 × 亞洲新灣區開始。拖曳與縮放地圖，查看已公開的場域與服務資料。', '友善地圖')}
  <div class="wrap page-body"><div class="status-note"><strong>資料狀態：</strong>地圖只顯示已公開資料；示範場域的圓形是示意焦點，並非正式路徑或邊界。</div><div class="page-grid" style="margin-top:22px"><div><div class="map-toolbar"><label for="map-selection"><strong>地圖範圍</strong></label><select id="map-selection"><option value="bay">駁二 × 亞洲新灣區</option><option value="all">全市總覽</option></select><span class="small muted">可拖曳、縮放；使用地圖上的＋／－縮放</span></div><div id="map-canvas" class="map-frame" aria-label="互動式地圖"></div><p class="small muted" style="margin-top:9px">底圖 © OpenStreetMap contributors。示意焦點不是正式路線或場域邊界。</p><div class="panel" style="margin-top:20px"><h2>設施篩選</h2><p class="small muted">類別已建置。未經確認的設施不會出現在地圖上；取得資料後可依類別篩選。</p><div id="facility-filters" class="filter-grid"></div><p id="map-visible-count" class="small" aria-live="polite" style="margin:15px 0 0"></p></div></div><aside class="panel"><span class="pill warning" id="map-info-status">示範場域</span><h2 id="map-info-title" style="margin-top:15px">駁二 × 亞洲新灣區</h2><p id="map-info-summary"></p><ul class="info-list"><li><span>正式路徑</span><strong id="map-info-path">待確認</strong></li><li><span>路線距離</span><strong id="map-info-length">待確認</strong></li><li><span>合作店家</span><strong id="map-info-stores">資料待更新</strong></li></ul><a id="map-nav-link" class="btn dark" target="_blank" rel="noopener" href="#">導航至示意焦點 ↗</a><p class="small muted">示範場域的導航目標是照片參考座標，並非路線起點。出發前請自行查核現地通行條件。</p><a id="map-detail-link" class="link-arrow" href="#/routes/bay">閱讀場域介紹</a><div id="store-list" class="empty-box" style="margin-top:24px">沿線服務清單待合作店家與公共設施查核後更新。</div></aside></div></div>`;
}

function routePage() {
  const bay=data.routes.find(item=>item.id==='bay');
  if(bay.kind!=='activity')return genericRoutePage(bay);
  return intro('HARBOR RUN',bay.name,bay.summary,'港灣踩線')+'<div class="wrap page-body"><a class="link-arrow" href="#/community">看市民提出的路線與設施需求 ↗</a></div>';
}

function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function genericRoutePage(route) {
  const name = escapeText(route.name);
  const summary = escapeText(route.summary || '已公開路線資訊');
  const photo = safeImagePath(route.image);
  const photoBlock = photo ? `<img class="route-hero-photo" src="${photo}" alt="${escapeText(route.imageAlt || route.name)}">` : '';
  const length = Number.isFinite(route.distanceKm) ? `${route.distanceKm} 公里` : '待確認';
  return `${intro('VERIFIED ROUTE', name, summary, name)}<div class="wrap page-body">${photoBlock}<div class="status-note" style="margin:24px 0"><strong>資料來源：</strong>${escapeText(route.source)} · 查核日期：${escapeText(route.verifiedAt)}</div><div class="split"><div><h2>路線地圖</h2><div id="map-canvas" class="map-frame" aria-label="${name}路線地圖"></div><div style="display:none"><select id="map-selection"><option value="${escapeText(route.id)}">${name}</option></select><div id="map-info-title"></div><div id="map-info-summary"></div><div id="map-info-status"></div><div id="map-info-length"></div><a id="map-nav-link"></a><div id="map-visible-count"></div></div><p class="small muted">底圖 © OpenStreetMap contributors。請以最新現地資訊為準。</p></div><div><div class="section-card"><h2>${name}</h2><p>${summary}</p><ul class="info-list"><li><span>路線距離</span><strong>${length}</strong></li><li><span>路線軌跡</span><strong>${Array.isArray(route.path) ? '已查核' : '待確認'}</strong></li></ul><h3>交通資訊</h3><p>${escapeText(route.traffic || '交通資訊待補充。')}</p><a class="btn dark" href="#/map">開啟完整地圖 ↗</a></div><h2 style="margin-top:25px">沿線合作店家</h2><div id="store-list" class="empty-box">合作店家清單待確認。</div></div></div></div>`;
}

function aboutPage(){
  const repo='https://github.com/momooooal/kaohsiung-harbor-run';
  const link=(url,name)=>`<a href="${url}">${name}</a>`;
  const report='《高雄友善跑步地圖問卷分析報告 v7》';
  const events=[
    ['2024','走跑高雄起步','以運動 App 串聯城市場域，邀請市民走路、跑步。',link('https://takao.kcg.gov.tw/article/3381','高雄畫刊｜App 串聯運動熱點')],
    ['2025','擴大走跑，也探索友善服務','走跑高雄 2.0 延續走跑活動。同年，高雄「跑者驛站－友善運動地圖」參與數位發展部公民科技試驗場域。',link('https://moda.gov.tw/press/press-releases/16574','數發部｜合作場域')+' · '+link('https://moda.gov.tw/press/press-releases/18306','階段成果')],
    ['2026','整理跑者與店家的需求','走跑高雄 3.0 持續辦理。年度公民參與計畫蒐集跑者與沿途店家對路線和服務的想法。',link('https://www.marathonsworld.com/ExploreKaohsiung/3.0/index.php','走跑高雄 3.0')+' · 公民參與成果報告'],
    ['2026.07.10','展開線上問卷','問卷開放至 11 月 4 日，分別詢問跑者需求與店家提供服務的意願。',report+'，p.5'],
    ['2026.10.26','面對面討論與實地踩線','在南鼓山聯合里活動中心討論選線、安全與補給，再到港灣觀察沿途環境。',link('#/routes/bay','港灣踩線紀錄')+' · 公民參與成果報告 p.25–26、33'],
    ['2026.11','完成問卷分析報告','依跑步時段、設施與沿途服務整理回覆，供地圖資訊與店家合作規劃參考。',report+'，表 8-2、8-6、9-1']
  ];
  return `<article class="wrap civic project-story"><header><h1>計畫介紹</h1><p>整理高雄的跑步路線、交通與沿途服務，讓民眾在出發前知道怎麼走、哪裡有需要的設施。</p><small>主辦單位｜高雄市政府運動發展局</small></header>
  <section><h2>發展歷程</h2><ol class="story-list">${events.map(([date,title,body,source])=>`<li><strong>${date}</strong><div><h3>${title}</h3><p>${body}</p><small>${source}</small></div></li>`).join('')}</ol></section>
  <section><h2>目前做到哪裡</h2><small>更新日期 2026.12.02</small><dl><dt>已公開</dt><dd>${link('#/map','友善地圖')}可查看路線與沿途設施，也可進入${link('#/explore','3D 探索')}預覽沿途環境。</dd><dt>持續核對</dt><dd>逐段核對路線、設施入口、服務時間與借用條件。各地點依個別紀錄標示。</dd><dt>後續建議</dt><dd>座談提出的夜間照明、路面坑洞與人行道占用，仍需現場查核並評估改善方式。</dd></dl></section>
  <section><h2>資料與文件</h2><ul><li>${link('#/community','問卷報告摘錄與調查方法')} · ${report}</li><li>${link('#/routes/bay','公民參與活動紀錄')} · 當日行程、路線與據點</li><li>${link(repo+'/blob/main/DATA-SOURCES.md','網站圖資來源')} · 路網、街景與建模依據</li><li>${link(repo+'/blob/main/docs/meeting-followup.md','設施查核與更新紀錄')} · 已查資料與待確認項目</li></ul></section>
  <p id="contact" tabindex="-1">本站目前尚未開放線上聯絡。</p></article>`;
}

function filmPage(){
 return intro('ON LOCATION','港灣實景隨行','從哈瑪星出發，跟著實地拍攝的步行鏡頭看沿途街景。','港灣實景隨行')+
 '<section class="wrap page-body"><iframe title="沿著高雄輕軌散步：現地拍攝" style="width:100%;aspect-ratio:16/9;border:0;background:#182823" src="https://www.youtube-nocookie.com/embed/cwMuB5xZztE" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p>影片由原作者透過 YouTube 播放。可在播放器調整速度；05:00 到駁二蓬萊區，27:30 到高雄流行音樂中心。拍攝行程與報告踩線範圍僅部分重疊。</p><p><a class="btn dark" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=cwMuB5xZztE">在 YouTube 觀看原片 ↗</a> <a class="btn outline" href="#/explore">進入可操作的 3D 路線</a></p></section>';
}
function explorePage() {
  return `${intro('IMMERSIVE DEMO', '沉浸式運動探索', '用五種移動方式，在原創的風格化港灣場景中觀察同一段空間。', '3D 探索')}
  <div class="wrap page-body"><div class="status-note"><strong>互動示範：</strong>場景與任務位置均為原創示意，與真實路況、坡度、騎乘規範及無障礙設施條件可能不同。</div><div class="game-shell" style="margin-top:22px"><div class="game-top"><div><label for="mobility-mode">移動方式</label> <select id="mobility-mode"><option value="run">跑步</option><option value="walk">健走</option><option value="bike">腳踏車</option><option value="wheelchair">輪椅</option><option value="cane">拐杖／輔具</option></select></div><div class="game-controls"><button id="camera-toggle" type="button">第三人稱</button><button id="quality-toggle" type="button">省電畫質</button><button id="pause-toggle" type="button">暫停</button><button id="reset-game" type="button">重設</button></div></div><div id="game-stage" class="game-stage" aria-label="可操作的 3D 港灣示範場景"><div class="game-overlay"><strong id="game-state">準備探索</strong><div id="game-hint">WASD／方向鍵移動；靠近節點按 E 觀察。</div></div><div class="game-minimap" aria-label="示範場景位置圖"><span id="game-dot" class="game-dot"></span></div><div class="touch-pad" aria-label="觸控移動控制"><button class="up" data-move="forward" aria-label="前進">↑</button><button class="left" data-move="left" aria-label="左轉">←</button><button class="down" data-move="back" aria-label="後退">↓</button><button class="right" data-move="right" aria-label="右轉">→</button></div><button id="touch-interact" class="touch-action" type="button">觀察 E</button></div><p class="game-help">桌面：點擊 3D 畫面後使用 WASD／方向鍵移動，E 觀察；拖曳畫面可轉動視線。手機：使用方向按鍵。操作不會儲存個人資料。</p></div><div class="split" style="margin-top:25px"><div class="section-card"><h2>探索任務</h2><p>每種移動方式都能完成。請觀察環境，而不必比速度。</p><ol id="mission-list" class="mission-list"><li data-mission="rest">找到示範休息區</li><li data-mission="surface">觀察步道鋪面</li><li data-mission="crossing">觀察示範路口與通行空間</li></ol></div><div class="section-card"><h2>目前模式</h2><p id="mode-description" class="mode-description">跑步：較快的步伐，留意鋪面與動線。</p><p class="small muted">第一人稱鏡頭高度是示範設定，不代表所有人的實際視角。3D 體驗不構成無障礙通行或騎乘許可認證。</p><a class="link-arrow" href="#/routes/bay">閱讀非遊戲版場域資訊</a></div></div></div>`;
}

function renderResults() {
  const surveys = publicItems(data['survey-results'], 'survey-results');
  const surveyHost = document.getElementById('survey-results');
  if (surveyHost && surveys.length) {
    surveyHost.className = '';
    surveyHost.replaceChildren();
    for (const result of surveys.filter(item => !['respondents','shop-needs'].includes(item.id))) {
      const section = document.createElement('section');
      section.className = 'chart';
      const title = document.createElement('h3'); title.textContent = result.title; section.append(title);
      const max = result.unit === '%' ? 100 : Math.max(...result.items.map(item => Number(item.value) || 0), 1);
      for (const item of result.items) {
        if (!Number.isFinite(item.value) || item.value < 0) continue;
        const row = document.createElement('div'); row.className = 'chart-row';
        const label = document.createElement('span'); label.textContent = item.label;
        const track = document.createElement('span'); track.className = 'chart-track';
        const bar = document.createElement('span'); bar.className = 'chart-bar'; bar.style.width = `${Math.min(100, item.value/max*100)}%`;
        const value = document.createElement('strong'); value.textContent = `${item.value}${result.unit || ''}`;
        track.append(bar); row.append(label, track, value); section.append(row);
      }
      const source=document.createElement("p");source.textContent=result.sourceLocator || result.source;section.append(source);surveyHost.append(section);
    }
  }

}

function render() {
  dispose(); dispose = () => {};
  const requested = (location.hash.slice(1) || '/').replace(/\/$/, '') || '/';
  const midLeg = requested.match(/^\/explore\/walk\/mid\/([1-9])$/);
  const exitId=requested.startsWith('/explore/station/')?requested.slice('/explore/station/'.length):null;
  const entrance=stationExitById.get(exitId);
  const sectionLink=requested.match(/^\/explore\/run\/([^/]+)\/from\/([^/]+)$/);
  const path = sectionLink ? '/explore/run/'+sectionLink[1] : entrance ? '/explore' : midLeg ? '/explore/walk' : requested;
  const pages = { '/': home, '/map': recommendationsPage, '/map/resources': recommendationsPage, '/routes/bay': routePage, '/explore/film': filmPage, '/explore/activity': explorePage, '/explore/short': explorePage, '/explore/walk': explorePage, '/explore': explorePage, '/community': communityPage, '/about/contact': aboutPage, '/about': aboutPage };
  const previewId=path.startsWith('/explore/run/')?path.slice(13):null;const preview=!entrance&&(path==='/explore'||previewId);const chosen=catalog.routes.find(r=>r.variantId===previewId)||catalog.routes[0];
  const recommendedId=path.startsWith('/run/')?path.slice(5):null;
  const routeId = path.startsWith('/routes/') ? path.slice('/routes/'.length) : null;
  const extraRoute = routeId && routeId !== 'bay' ? data.routes.find(item => item.id === routeId && item.status === 'verified' && item.published && item.verifiedAt) : null;
  app.innerHTML = shell(path, preview ? previewPage(catalog,chosen) : recommendedId ? recommendationsPage() : pages[path] ? pages[path]() : extraRoute ? genericRoutePage(extraRoute) : `${intro('404', '找不到這個頁面', '請回首頁繼續探索。')}<div class="wrap page-body"><a class="btn dark" href="#/">返回首頁</a></div>`);
  const toggle = document.getElementById('menu-toggle');
  toggle.addEventListener('click', () => { const nav = document.getElementById('nav-links'); const open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單'); });
  document.querySelectorAll('#nav-links a').forEach(a => a.addEventListener('click', () => { document.getElementById('nav-links').classList.remove('open'); toggle.setAttribute('aria-expanded','false'); }));
  if (path === '/routes/bay' || extraRoute) dispose = mountMap(data, { compact: path !== '/map' });
  if (path === '/routes/bay') {
    const clearBase = dispose, clearReport = reportMap(data.routes.find(r=>r.id==='bay'));
    dispose = () => { clearBase(); clearReport(); };
  }
  if(path==='/map'||path==='/map/resources'||recommendedId) dispose=mountRecommendations(recommendedId||(path==='/map/resources'?'harbor-108':null),path==='/map/resources');
  if(preview)dispose=mountPreview(catalog,chosen,sectionLink?.[2]);
  const isGame=[...(entrance?['/explore']:[]),'/explore/activity','/explore/short','/explore/walk'].includes(path);
  if (isGame) {
    document.querySelector('.status-note').innerHTML = '<a href="#/explore/walk">十站連續步行</a> · <a href="#/explore/short">港灣去程練習</a> · <a href="#/explore/activity">港灣完整往返</a> · <a href="#/explore/station/O1-2">從街口走近捷運出口</a><p>3D 場景依地圖與街景建模。建物細節、尺度及通行空間為示意。</p>';
    document.querySelector('#mission-list').innerHTML='<li>從哈瑪星出發，沿紅線走訪港灣。</li><li>在去程末端觀察折返方向。</li><li>全程模式沿回程路徑返回哈瑪星。</li>';
    document.querySelector('.game-help').textContent='點選畫面後用 WASD 或方向鍵移動及轉向，手機可按住方向鍵。按 E 或「觀察」可觀看鄰近地標全景，再按一次或前進即可返回。';
    document.querySelector('.game-shell').before(friendlyDirectory());
    dispose = ride(path.endsWith('/short'),path.endsWith('/walk'),midLeg ? Number(midLeg[1])-1 : null,entrance);
  }


  if(isGame)document.querySelector('.game-shell').after(notesSection('explore'));
  if (path === '/community') renderResults();
  window.scrollTo(0, 0);
  if(path==='/about/contact') document.getElementById('contact').focus();
  if(path==='/explore/walk'||entrance)document.querySelector('#game-stage')?.scrollIntoView({block:'center'});
  document.title = `${path === '/' ? '跑出你的高雄' : preview ? chosen.name+' · 3D 探索' : document.querySelector('main h1')?.textContent || '跑出你的高雄'}｜友善跑步地圖`;
}

try {
  [data,catalog]=await Promise.all([loadData(),fetch('data/recommendations.json?v=services-20261202').then(r=>r.json())]);
  if (!data.routes.some(route => route.id === 'bay')) throw new Error('缺少駁二示範場域');
  addEventListener('hashchange', render);
  render();
} catch (error) {
  app.innerHTML = `<main id="main" tabindex="-1" class="wrap page-body"><h1 style="font-size:2.5rem">資料暫時無法載入</h1><p id="load-error"></p><p>請稍後重新整理頁面。</p></main>`;

  console.error(error);
}








