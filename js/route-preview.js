import {streetTurn,turnTowards} from './street-turn.js?v=turn31';
import {streetWarmup} from './street-warmup.js?v=stream10';
import {bindGreenway} from './chenggong-path.js?v=west31b';
import {approaches,outdoorStart,r13Attachment} from './metro-approach.js?v=stream1';
import {loadAudit,edgeKey,advice,transitLinks} from './mobility.js';
import {visionContactAdjustment} from './vision-bridge.js?v=heart27b';
import {bindVisionLandings} from './vision-landing-surface.js';
import {showcaseContact} from './panhua-showcase.js';
import {restroomApproachFloor} from './panhua-restroom.js?v=lakewalls21';
import {clipHarborStationTerrain} from './station-entrance.js?v=orange31';
import {harborStartSurface} from './harbor-start-surface.js?v=run-music';
import {previewCourse, nearestDistance, clearanceGeometry,stationsAlong} from './preview-course.js';
import {nearbyWalks} from './nearby-walks.js';
import {heartApproaches,harborApproaches,addStationGates,serviceGates,gatesInReach} from './service-paths.js?v=doors31';
import {serviceArrows} from './service-overlay.js?v=dock3';
import {harborServices, endpointActions} from './harbor-services.js?v=dock3';
import {marathonShopFront} from '../data/marathons-world-front.js';
import {centralPosition} from './central-position.js';
import {assemblePreviewLane} from './preview-lane.js?v=r13dec16';
import {bindRouteDecks,deckHeight,dolphinDescent} from './route-decks.js?v=west29';
import {terraceEdge} from './west-lake-terrace.js?v=lakewalls21';
import {centralGroundLegs} from '../data/ground-passages.js';
import {visionTurn} from './vision-course.js';

import {routeActor,restingContactY} from './route-actor.js?v=r9-3';
import {corridorCollisions} from './route-collision.js';
import {daylightSky,surfaceTexture} from './daylight.js';
import {pavingMaps} from './paving-maps.js';
import {MODES} from './explore.js';

export function previewPage(data,route){
 const harbor=route.variantId==='harbor-108';
 const visitPanel=['central-52','heart-5','harbor-108'].includes(route.variantId)?`<div id="nearby-services" class="run-actions"></div><p id="mobility-tip"></p><dialog id="service-visit" aria-labelledby="visit-title"><h3 id="visit-title"></h3><p class="visit-entrance"></p><p class="visit-hours"></p><div class="visit-actions run-actions"></div><p class="visit-reply" role="status"></p><div class="run-actions"><a target="_blank" rel="noopener">查看地點資訊 ↗</a><button class="visit-close btn dark">回到路線</button></div></dialog>`:'';
 const names=new Map(data.pois.map(p=>[p.poiId,p.name]));
 const heading=route.name;
 const recordingRoute=route.variantId==='heart-5';
 const summary=recordingRoute?'凹子底站北側起跑，經西湖南岸到願景橋南端折返。回程走景觀橋與跨路拱橋，終點在忠言路口。':route.display.journey+' · '+route.display.description;
 const endpoints=recordingRoute?[[22.6586729474,120.3028327692],[22.65814628,120.30317545]]:null;
 const itinerary=harbor?['中山三路・獅甲站外','凱旋站 3 號出口','時代大道南側','高雄展覽館',
   '總圖','泓荒之力折返','新光路北側','光榮碼頭','高流','駁二','鼓山輪渡站','西子灣隧道口','哈瑪星站 2 號出口']:
   recordingRoute?['凹子底站北側','博愛橋西側','西湖南岸','盤花公園','願景橋南端折返','西湖景觀橋','東西湖跨路拱橋','博愛橋東側','忠言路口']:route.stopIds.map(id=>names.get(id));
 return `<section class="wrap page-body"><h1>3D 路線探索</h1><label>選擇路線 <select id="preview-route">${data.routes.map(r=>`<option value="${r.variantId}" ${r===route?'selected':''}>${r.name}</option>`).join('')}</select></label><h2>${heading}</h2><p>${summary}</p><p>場景供路線預覽，實際通行請依現場指示。騎乘與無障礙條件請在出發前確認。</p><button class="btn dark" id="preview-start">開始探索</button> <a href="#/run/${route.variantId}">查看路線與資源</a><div class="run-actions">${endpointActions(data,route,endpoints)}</div><output id="preview-error" role="status"></output><section id="preview-controls" hidden><div class="run-actions"><label>移動方式 <select id="preview-mode">${Object.entries(MODES).map(([id,m])=>`<option value="${id}">${m.name}</option>`).join('')}</select></label><select aria-label="探索方式" id="preview-travel"><option>路線導覽</option><option>自由探索</option></select><button id="preview-camera">切換至第三人稱</button><button id="preview-pause">暫停</button><label>前往沿途地點 <select id="preview-stop"><option value="">選擇地點</option></select></label>${harbor?'':route.variantId==='heart-5'?'<label><input id="preview-spur" type="checkbox"> 延伸探索：過願景橋至北岸再返回</label>':''}<label>陰影 <select id="preview-quality"><option value="near">近景日照</option><option value="on">細緻</option><option value="off">關閉陰影</option></select></label><label><input type="checkbox" id="preview-guides"> 顯示地面導引</label><button id="preview-reset">回到起點</button></div>${harbor?'<div class="o1-entry" hidden><label>哈瑪星站導覽 <select id="o1-start"><option value="">找置物櫃、轉輕軌</option><option value="run1">從 1 號出口外出發</option><option value="run2">從 2 號出口外出發</option><option value="platform">從捷運月台出發</option><option value="c14">從輕軌 C14 出發</option></select></label><span>左右拖曳轉身，↑ 前進、↓ 反向。可在店家或車站附近點「互動」。</span></div>':''}<div id="preview-stage"  tabindex="0" aria-label="可用方向鍵移動的路線場景"><canvas id="preview-mini" width="150" height="110" aria-label="路徑與面向"></canvas></div><div class="run-actions" aria-label="移動控制">${['←','↑','↓','→'].map((t,i)=>`<button class="btn outline" data-move="${['a','w','s','d'][i]}">${t}</button>`).join('')}</div>${visitPanel}<p id="preview-access"></p><output id="preview-position"></output><small> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a href="https://github.com/momooooal/kaohsiung-harbor-run/blob/main/DATA-SOURCES.md">場景素材署名</a></small></section><h2>沿途經過</h2><p>${itinerary.join(' → ')}</p></section>`;
}

const waterfrontStarts={
  'marathons-world-approach':{route:'heart-5',name:'博愛一路・往馬拉松世界門市（回程）',coordinates:marathonShopFront.approach,bearing:marathonShopFront.travelBearing},
  'whale-roofs':{route:'harbor-108',name:'鯨魚堤岸・草坡外階旁',coordinates:[22.6162342,120.2928517],travelBearing:26,bearing:280},
  'whale-roofs-central':{route:'central-52',name:'鯨魚堤岸・草坡外階旁',coordinates:[22.6162342,120.2928517],travelBearing:26,bearing:280},
  'tongmeng-river-bend':{route:'heart-5',name:'龍骨橋往龍心橋・南岸河灣',coordinates:[22.651725,120.298071],travelBearing:122,bearing:122},
  'panhua-bank-steps':{route:'heart-5',name:'盤花公園・南岸高低步道',coordinates:[22.651818,120.297911],travelBearing:122,bearing:285},
  'wanying-bank':{route:'heart-5',name:'萬應公祠旁的河岸林帶',coordinates:[22.6501396,120.2937664],travelBearing:224,bearing:166},
  'harbor-108-street':{route:'harbor-108',name:'獅甲站外',coordinates:[22.605124,120.308518],bearing:145},
  'shihjia-school-track':{route:'harbor-108',name:'獅甲國中操場外人行道',coordinates:[22.6047683,120.3087345],travelBearing:144,bearing:234},
  'shihjia-park-gate':{route:'harbor-108',name:'中山三路・台塑王氏昆仲公園前',coordinates:[22.6038841,120.3094756],travelBearing:144,bearing:148},
  'shihjia-guanghua':{route:'harbor-108',name:'中山三路・光華四路口前',coordinates:[22.6016535,120.3112485],travelBearing:144,bearing:144},
  'harbor-5-street':{route:'harbor-5',name:'總館街口',coordinates:[22.610493,120.302016],bearing:342},
  'love-21-street':{route:'love-21',name:'河東路北段',coordinates:[22.62637,120.289294],bearing:336},
  'pier-22-street':{route:'pier-22',name:'駁二倉庫街口',coordinates:[22.618199,120.285096],bearing:295},
  'central-52-street':{route:'central-52',name:'中央公園街廓',coordinates:[22.625607,120.297029],bearing:68},
  'heart-5-street':{route:'heart-5',name:'凹子底站 1 號出口旁（去程）',coordinates:[22.65713,120.302935],bearing:169},
  'chenggong-frontage':{route:'harbor-108',name:'成功二路・中鋼總部沿街',coordinates:[22.6044059,120.3016116],bearing:340},
  'chenggong-c6':{route:'harbor-108',name:'經貿園區站・球場外側步道',coordinates:[22.60102,120.30298],travelBearing:340,bearing:240},
  'chenggong-west-bridge':{route:'harbor-108',name:'成功二路西側・沿自行車道往跨河橋',coordinates:[22.59868,120.30342],travelBearing:340,bearing:340},
  'c6-south-crossing':{route:'harbor-108',name:'經貿園區站・南端道口',coordinates:[22.600573,120.302676],travelBearing:340,bearing:340},
  'chenggong-ballpark-side':{route:'harbor-108',name:'經貿園區站北側・棒球場側街口',coordinates:[22.6016736,120.3026745],travelBearing:340,bearing:340},
  'dreammall-track':{route:'harbor-108',name:'成功二路・夢時代輕軌與時代大道',coordinates:[22.5952948,120.3047524],travelBearing:340,bearing:340},
  'kaixuan-times-junction':{route:'harbor-108',name:'時代大道・西側行穿線',coordinates:[22.5985266,120.3136682],travelBearing:145,bearing:145},
  'kaixuan-ground':{route:'harbor-108',name:'凱旋站・1 號出口前庭',coordinates:[22.5960374,120.3153795],travelBearing:145,bearing:325},
  'times-avenue':{route:'harbor-108',name:'時代大道・南側往中華五路',coordinates:[22.5976756,120.3120182],travelBearing:250,bearing:250},
  'retail-forecourt':{route:'harbor-108',name:'迪卡儂亞灣店・從中華五路轉入廣場',coordinates:[22.597245,120.308519],travelBearing:68,bearing:68},
  'dream-mall-layby':{route:'harbor-108',name:'夢時代廣場・時代大道停靠灣',coordinates:[22.5959506,120.3060245],travelBearing:249,bearing:249},
  'chenggong-logistics':{route:'harbor-108',name:'成功二路・台糖物流園區對側',coordinates:[22.5975986,120.30385],travelBearing:340,bearing:74},
  'exhibition-south':{route:'harbor-108',name:'展覽館南側外牆',coordinates:[22.607179,120.298509],bearing:250},
  'terminal-walk':{route:'harbor-108',name:'旅運中心地面步道',coordinates:[22.6113023,120.2939722],bearing:297},
  'whale-trackside':{route:'harbor-108',name:'鯨魚堤岸軌道側步道',coordinates:[22.6154152,120.2924354],bearing:26},
  'whale-crossings':{route:'harbor-108',name:'鯨魚堤岸・草皮軌道與道口',coordinates:[22.6145640,120.2919770],bearing:26},
  'whale-central':{route:'central-52',name:'鯨魚堤岸・草皮軌道與道口',coordinates:[22.6145640,120.2919770],bearing:26},
  'penglai-footway':{route:'harbor-108',name:'駁二蓬萊區軌道側步道',coordinates:[22.6201056,120.2805565],bearing:291},
  'ferry-approach':{route:'harbor-108',name:'濱海一路輪渡站前',coordinates:[22.6197602,120.2704209],bearing:265},
  'gubo-crossing':{route:'harbor-108',name:'濱海二路・鼓波街口',coordinates:[22.6202374,120.2701857],travelBearing:355,bearing:355},
  'binhai-quay':{route:'harbor-108',name:'濱海二路・鼓南街口往水岸步道',coordinates:[22.62150,120.2699562],travelBearing:355,bearing:355},
  'binhai-stop':{route:'harbor-108',name:'濱海二路・隧道口候車亭',coordinates:[22.6237081,120.2699039],bearing:342},
  'binhai-docks':{route:'harbor-108',name:'濱海二路・港側自行車架',coordinates:[22.6234923,120.2698879],bearing:332},
  'linhai-school':{route:'harbor-108',name:'臨海二路鼓山國小前',coordinates:[22.623420,120.271190],bearing:122},
  'linhai-station':{route:'harbor-108',name:'臨海二路哈瑪星站前',coordinates:[22.622095,120.273520],bearing:122},
  'shizhong':{route:'central-52',name:'民生二路南側・市中一路口',coordinates:[22.6238146,120.291791],travelBearing:69,bearing:70},
  'hedong-east-bank':{route:'central-52',name:'河東路・愛河東岸',coordinates:[22.6219432,120.290675],travelBearing:347,bearing:347},
  'hedong-minsheng':{route:'central-52',name:'河東路・從河岸轉往民生二路',coordinates:[22.62317,120.29036],travelBearing:342,bearing:342},
  'kaohsiung-bridge':{route:'central-52',name:'高雄橋東端・南側人行道',coordinates:[22.620573,120.290590],travelBearing:270,bearing:250},
  'kaohsiung-bridge-approach':{route:'central-52',name:'高雄橋東南岸・沿河步道往橋頭',coordinates:[22.620483,120.290818],travelBearing:325,bearing:325},
  'minsheng-arcades':{route:'central-52',name:'民生二路南側・沿街騎樓旁',coordinates:[22.6252398,120.2961],travelBearing:69,bearing:86},
  'minsheng-south-sidewalk':{route:'central-52',name:'民生二路南側・往文武二街',coordinates:[22.62527,120.29621],travelBearing:69,bearing:69},
  'literature-museum':{route:'central-52',name:'高雄文學館・民生二路館前',coordinates:[22.6255052,120.2977959],travelBearing:160,bearing:90},
  'museum-street-corner':{route:'central-52',name:'高雄文學館・民生二路側前庭',coordinates:[22.6256604,120.297733],travelBearing:56,bearing:93},
  'zhonghua-wufu':{route:'central-52',name:'中華三路接五福三路',coordinates:[22.6226852,120.2991442],travelBearing:70,bearing:70},
  'wufu-zhongshan':{route:'central-52',name:'五福三路接中山二路',coordinates:[22.6232,120.300729],travelBearing:160,bearing:160},
  'sanduo-return':{route:'central-52',name:'三多商圈・返回總館',coordinates:[22.61298,120.30468052],travelBearing:160,bearing:160},
  'changsheng':{route:'central-52',name:'長生里・中華三路回程',coordinates:[22.62400737,120.29816694],bearing:160},
  'central-park-lake':{route:'central-52',name:'中央公園景觀湖畔',coordinates:[22.625439,120.298766],bearing:205},
  'wufu-boarding-walk':{route:'central-52',name:'五福三路・候車亭後方步道',coordinates:[22.6231244,120.3003541],travelBearing:71,bearing:161},
  'library-boulevard':{route:'central-52',name:'新光路總館前庭與公車站',coordinates:[22.610480,120.300945],bearing:250},
  'xinguang-shops':{route:'central-52',name:'新光路回程街角',coordinates:[22.6116431,120.3044630],bearing:240},
  'west-lake-landing':{route:'heart-5',name:'西湖景觀橋入口',coordinates:[22.6527180,120.3030910],bearing:208},
  'west-lake-shore':{route:'heart-5',name:'西湖低岸往博愛橋',coordinates:[22.652944,120.303031],bearing:75},
  'west-lake-stairs':{route:'heart-5',name:'西湖花台旁階梯',coordinates:[22.652782,120.302811],bearing:113},
  'boai-west':{route:'heart-5',name:'博愛橋西側人行道',coordinates:[22.65327,120.303482],bearing:178},
  'panhua-showcase':{route:'heart-5',name:'盤花公園藝術櫥窗旁',coordinates:[22.65123,120.294915],bearing:82},
  'panhua-playground':{route:'heart-5',name:'盤花公園親子區旁（去程）',coordinates:[22.6514858,120.2951401],travelBearing:225,bearing:135},
  'panhua-playground-return':{route:'heart-5',name:'盤花公園親子區旁（回程）',coordinates:[22.6515222,120.2951795],travelBearing:45,bearing:149},
  'longgu-bank':{route:'heart-5',name:'盤花公園龍骨橋下',coordinates:[22.652137,120.29655],bearing:261},
  'lake-crossing':{route:'heart-5',name:'西湖跨湖長橋',coordinates:[22.652375,120.302516],bearing:254},
  'dolphin-deck':{route:'harbor-108',name:'海豚步道橋面',coordinates:[22.619605,120.291184],bearing:271},
  'dayi-park-bend':{route:'harbor-108',name:'大義公園・高架旁彎道',coordinates:[22.618161,120.287937],bearing:228},
  'zhongshan-park-side':{route:'central-52',name:'中山二路停車場旁・西側人行道',coordinates:[22.62251,120.301018],bearing:161},
  'xintian-sidewalk':{route:'central-52',name:'中山二路・新田路西南角',coordinates:[22.6213915,120.3014313],travelBearing:159,bearing:159},
  'sanduo-bus-walk':{route:'central-52',name:'中山二路・大遠百旁候車區',coordinates:[22.6131436,120.3046228],travelBearing:162,bearing:162},
  'siwei-junction':{route:'central-52',name:'中山二路與四維路口',coordinates:[22.6167955,120.303169],bearing:342,travelBearing:162},
  'zhongshan-shop-row':{route:'central-52',name:'中山二路・興中二路口騎樓',coordinates:[22.6155266,120.3037086],travelBearing:159,bearing:70},
  'vision-bridge':{route:'heart-5',name:'願景橋東側橋面',coordinates:visionTurn,bearing:357},
  'vision-south-bank':{route:'heart-5',name:'願景橋南岸・從同盟三路河岸往橋頭',coordinates:[22.649980,120.28839],travelBearing:274,bearing:274},
  'tongmeng-bridgefront':{route:'heart-5',name:'願景橋東側・同盟三路街廓',coordinates:[22.649965,120.288704],travelBearing:100,bearing:156},
  'guyuan-corner':{route:'harbor-108',name:'鼓元街口・灰磚騎樓',coordinates:[22.620311324,120.274303545],travelBearing:210,bearing:270},
  'minsheng-west-corner':{route:'central-52',name:'民生二路西段・側巷街口',coordinates:[22.623951,120.292281],travelBearing:71,bearing:100},
  'river-landing':{route:'love-21',name:'沿愛河親水步道',coordinates:[22.623487,120.290248],bearing:345},
  'river-avenue':{route:'love-21',name:'從河東路街口向北',coordinates:[22.625249,120.289823],bearing:337},
  'terminal-approach':{route:'harbor-5',name:'沿海邊路往旅運中心',coordinates:[22.61030,120.296129],bearing:297},
  'wharf-turn':{route:'harbor-5',name:'從街口轉入鯨魚堤岸',coordinates:[22.61350,120.290976],bearing:296},
  'glory-pier':{route:'harbor-5',name:'光榮碼頭・鯨魚堤岸',coordinates:[22.615958,120.292059],bearing:27}
};

export function mountPreview(data,route,sectionId){
 const el=id=>document.getElementById(id);
 el('preview-route').onchange=e=>location.hash='/explore/run/'+e.target.value;
 const home=route.variantId;
 const originChoice=!sectionId&&outdoorStart(home,el('preview-start'));
 const nearbyScene=route.variantId==='central-52'&&sectionId==='central-park-lake';
 if(route.variantId==='central-52'){
   const links=document.createElement('p');
   if(nearbyScene){
     links.textContent='周邊街景探索 · '+waterfrontStarts[sectionId].name+'　';
     const back=document.createElement('a');back.href='#/explore/run/central-52';back.textContent='返回正式環線';links.append(back);
   }else{
     links.textContent='探索路線旁的街景　';
     for(const id of ['central-park-lake','wufu-boarding-walk']){
       const a=document.createElement('a');a.href='#/explore/run/central-52/from/'+id;a.textContent=waterfrontStarts[id].name;links.append(a,'　');
     }
   }
   el('preview-start').before(links);
 }
 const o1Entry=home==='harbor-108'&&/^o1-(platform|run1|run2|c14)$/.test(sectionId)?sectionId.slice(3):null;
 if(home==='harbor-108'){
   const jump=document.createElement('a');
   jump.href='#/explore/run/harbor-108/from/o1-platform';
   jump.textContent='哈瑪星站・找置物櫃與轉乘輕軌';
   if(o1Entry){
     const start={run1:'1 號出口外',run2:'2 號出口外',platform:'捷運月台',c14:'輕軌 C14'};
     el('preview-start').textContent='哈瑪星站導覽・從'+start[o1Entry]+'出發';
   }else{
     jump.className='o1-link';
     el('o1-start').closest('.o1-entry').append(jump);
   }
 }
 let course=previewCourse(route);
 const harbor=route.variantId==='harbor-108',hasSpur=course.fork!==undefined;
 let audit;
 let cleanup=()=>{};
 el('preview-start').onclick=async e=>{
  if(e.currentTarget.disabled)return;
  const button=e.currentTarget;button.disabled=true;let mappedSurroundings,walkingCity,routeLandmarks,restoredFootprints,clearance,stationModule,shihjiaModule,o1,exterior,recordedLane,recording,heartModule,centralDetails;try{
    audit=await loadAudit(route.variantId);
    if(harbor){
      const run=await import('./recorded-harbor.js?v=west29');
      recordedLane=run.recordedLane;
      [stationModule,shihjiaModule,o1,exterior,recording]=await Promise.all([
      import('./r6-station-visit.js?v=ride29k'),import('./r7-visit.js?v=stream7'),import('./o1-visit.js?v=stream6'),import('./o1-outside.js?v=o1belt1'),run.recordedRun()
      ]);
    }
    if(home==='central-52'){
      const [station,bay,river,shopping,park,waterfront,avenue]=await Promise.all([
        import('./r9-visit.js?v=stream7'),
        import('./central-bay-detail.js?v=central27a'),
        import('./central-river-detail.js?v=central27b'),
        import('./central-shopping-detail.js?v=central27a'),
        import('./central-park-detail.js?v=central27b'),
        import('./central-bay-street.js?v=central27b'),
        import('./central-shopping-street.js?v=central27b')
      ]);
      stationModule=station;
      centralDetails=[bay.centralBayDetail,waterfront.centralBayStreet,river.centralRiverDetail,
        park.centralParkDetail,shopping.centralShoppingDetail,avenue.centralShoppingStreet];
    }
    if(nearbyScene)course=previewCourse({...route,geometry:audit.route.geometry});
    if(route.variantId==='heart-5'){
      heartModule=await import('./recorded-heart.js?v=eastarch21-517');
      recording=await heartModule.heartTrack();
    }
    const entry=(await import('../data/preview-clearance.js')).default[nearbyScene?'central-scenery':route.variantId];
    if(crypto.subtle&&entry){const bytes=new TextEncoder().encode(JSON.stringify(clearanceGeometry(route,course)));
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');if(entry.geometry===digest)clearance=entry.edges;}
    else if(!crypto.subtle&&(harbor||heartModule))clearance=entry?.edges;
    ({routeLandmarks,restoredFootprints}=await import('./route-landmarks.js?v=stream9'));({mappedSurroundings}=await import('./preview-surroundings.js?v=stream10'));if(route.variantId!=='heart-5')({walkingCity}=await import('./walking-city.js?v=stream9'));}catch{button.disabled=false;button.textContent='重新載入場景';return;}if(!button.isConnected)return;
  el('preview-error').textContent='';
  const raw=course.coordinates;
  const project=([y,x])=>new THREE.Vector3((x-120.29)*102820,0,(22.61-y)*110750);
  let savedLane,run,heartRun;
  try{
    savedLane=assemblePreviewLane(course,route.variantId,project,clearance);
    run=harbor?recordedLane(savedLane,recording,project):null;
    heartRun=heartModule?.recordedHeart(savedLane,recording,project);
  }catch{
    button.disabled=false;button.textContent='重新載入場景';
    el('preview-error').textContent='路徑資料版本不一致，請重新整理。';return;
  }
  const retry=()=>{el('preview-controls').hidden=true;button.hidden=false;button.disabled=false;button.textContent='重試 3D 探索';el('preview-error').textContent='場景暫時無法顯示。';button.focus({preventScroll:true});button.scrollIntoView({block:'center'});};
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true});}catch{retry();return;}
  button.hidden=true;el('preview-controls').hidden=false;
  if(originChoice)originChoice.parentElement.hidden=true;
  const stage=el('preview-stage'),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,1,.12,home==='harbor-108'?2380:1580);
  stage.prepend(renderer.domElement);stage.focus({preventScroll:true});stage.scrollIntoView({block:'center'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMappingExposure=.85;const skyDome=daylightSky(scene);skyDome.scale.multiplyScalar(.45);const sky=0xcadfe6;scene.background=new THREE.Color(sky);scene.fog=route.variantId==='heart-5'?new THREE.Fog(sky,132,330):new THREE.Fog(sky,100,280);
  scene.add(new THREE.HemisphereLight(0xfffbef,0x879188,1.02));const sun=new THREE.DirectionalLight(0xffedcc,1.22);sun.position.set(-30,60,25);scene.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(768,768);Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,far:150});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0008;

  const recorded=run??heartRun;
  const onParkRoute=home==='central-52'&&!nearbyScene;
  const warm=(recorded||onParkRoute)?streetWarmup(renderer,scene,camera):null;
  const {full,fullLengths,main,mainLengths,origin,forkIndex,joinIndex}=recorded??savedLane;
  const {rawIndices,laneIndices}=run??savedLane;
  let visit=null,returnPath=null;
  let points=full,lengths=fullLengths,total=fullLengths.at(-1);
  const greenway=run&&bindGreenway(full,fullLengths);
  const streetAt=centralPosition(course,rawIndices,laneIndices,fullLengths);
  const inherited=edges=>recorded?recorded.source.map(i=>i==null?undefined:edges[i]):edges;
  const deckEdges=inherited(bindRouteDecks(raw,project,savedLane.rawIndices,savedLane.laneIndices));
  if(run)dolphinDescent.forEach((edge,j)=>{deckEdges[run.descentStart+j]=edge;});
  const visionLandings=heartRun?inherited(bindVisionLandings(raw,rawIndices,laneIndices)):[];
  const savedTerrace=[];
  if(route.variantId==='heart-5'){
    const source=raw.map(p=>{const q=project(p);return [q.x,q.z];});
    for(let i=1;i<source.length;i++){
      const terrace=terraceEdge(source[i-1],source[i]);
      if(terrace)for(let k=laneIndices[rawIndices[i-1]];k<laneIndices[rawIndices[i]];k++)savedTerrace[k]=terrace;
    }
  }
  const terraceEdges=heartRun?inherited(savedTerrace):savedTerrace;
  heartRun?.decks.forEach((edge,i)=>{if(edge)deckEdges[i]=edge;});
  const toFull=i=>hasSpur&&!spurEnabled&&i>=forkIndex?i+joinIndex-forkIndex:i;
  function floorAt(index,p){
    if(visit){
      if(lengths[index]<returnPath.lead-.01)return 0;
      return visit.floor(p.x,p.z)-.14;
    }
    const westLevel=greenway?.surface(toFull(index),p);
    if(westLevel!=null)return westLevel-.14;
    const deck=deckEdges[toFull(index)];
    return deck?deckHeight(deck,p.x,p.z):(visionLandings[toFull(index)]?.(p)?.offset??terraceEdges[toFull(index)]?.height(p.x,p.z)??0);
  }
  // Same coordinates may belong to different outward and return legs.
  const geometryLegs=course.legIds??(harbor?null:route.geometry.flatMap(leg=>leg.coordinates.map(()=>leg.segmentId)));
  const survey=[];
  if(audit)for(let i=1;i<raw.length;i++){
    const segment=audit.edges.get(edgeKey(raw[i-1],raw[i],geometryLegs?.[i]??route.geometry[0].segmentId));
    const from=savedLane.laneIndices[rawIndices[i-1]],to=savedLane.laneIndices[rawIndices[i]];
    for(let k=from;k<to;k++)survey[k]=segment;
  }
  const segments=inherited(survey);
  heartRun?.zones.forEach((zone,i)=>{
    if(!segments[i])segments[i]=heartModule.recordedAdvice(zone);
  });
  run?.advisories.forEach((record,i)=>{
    const source=survey[record];
    segments[i]=source?.id==='harbor-binhai-gate'
      ?{...source,name:'鼓山輪渡站前・市場口行穿線'}:source;
  });
  if(run)for(let i=0;i<segments.length;i++)if(run.dismount(i)&&!segments[i]){
    const unknown={status:'unverified',reason:'過軌時依號誌通行，留意軌槽及出入口。',action:''};
    segments[i]={name:'駁二蓬萊站・蓬萊路',suggestedHoldModes:[],modes:{
      run:unknown,walk:unknown,
      bike:{status:'dismount',reason:'穿越輕軌及人行通道時，建議下車牽行。',action:''},
      wheelchair:{...unknown,action:'緣石高差、軌槽與轉彎淨寬請現場確認。'},
      cane:{...unknown,action:'請注意杖尖與軌槽的間隙。'}
    }};
  }
  // Keep the stronger survey restrictions when one already exists.
  if(run)for(let i=0;i<segments.length;i++)if(!segments[i])segments[i]=run.railMargin(i);

  const stops=[...new Set(route.stopIds)].map(id=>{const p=data.pois.find(p=>p.poiId===id);return {id,name:p.name,point:p.coordinates&&project(p.coordinates)};}).filter(p=>p.point);
  const nearest=p=>stops.reduce((a,b)=>a.point.distanceToSquared(p)<b.point.distanceToSquared(p)?a:b);
  const box=new THREE.BoxGeometry();
  const sceneryPoints=route.variantId==='central-52'&&audit
    ? [...full,...centralGroundLegs(audit.route.geometry).flatMap(leg=>leg.coordinates.map(project))] : recorded?[...full,...savedLane.full]:full;
  const paving=pavingMaps();
  const city=walkingCity?.(0,true,restoredFootprints,sceneryPoints,home==='central-52',paving);
  if(city)scene.add(city.scene);
  const mapped=mappedSurroundings(project,scene,sceneryPoints,city,home==='central-52',home==='harbor-108',paving);
  const chunks=new Map();
  const grass=surfaceTexture('aerial_grass_rock.jpg');grass.wrapS=grass.wrapT=THREE.RepeatWrapping;grass.repeat.set(90,90);
  const land=new THREE.MeshLambertMaterial({map:grass,color:0xadba99});
  mapped.riverChannel?.cutTerrain(land);
  if(harbor)clipHarborStationTerrain(land,exterior.o1StationExits);
  const guides=el('preview-guides');guides.checked=false;
  guides.onchange=()=>{for(const mesh of chunks.values())mesh.visible=guides.checked;dirty=true;};
  const guide=new THREE.MeshBasicMaterial({color:0xecc87b});
  function build(index){
    const marks=[],end=Math.min(points.length-1,(index+1)*16);
    for(let i=index*16;i<end;i++){
      const a=points[i],axis=points[i+1].clone().sub(a).normalize();
      for(let t=Math.ceil(lengths[i]/9)*9;t<lengths[i+1];t+=9){
        const walk=greenway?.lanes&&!visit&&mode!=='bike'&&greenway.lanes.lane(spurEnabled?t:fullStation(t),false);
        const {p,tangent:dir}=walk?poseAt(t,0):{p:a.clone().addScaledVector(axis,t-lengths[i]),tangent:axis};
        const angle=Math.atan2(dir.x,dir.z),mark=new THREE.Object3D();
        const contact=groundContact(i,p,dir);
        const level=contact?THREE.MathUtils.lerp(.14,contact.level,contact.weight):.14+floorAt(i,p);
        mark.position.set(p.x,level+.014,p.z);mark.rotation.y=angle;mark.scale.set(.14,.012,.62);mark.updateMatrix();marks.push(mark.matrix);
      }
    }
    const mesh=new THREE.InstancedMesh(box,guide,marks.length);marks.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
    mesh.visible=guides.checked;mesh.frustumCulled=false;scene.add(mesh);chunks.set(index,mesh);
  }
  const fixed=new THREE.Group();scene.add(fixed);
  const structures=routeLandmarks(fixed,sceneryPoints,false,home==='central-52',home==='harbor-108',centralDetails,paving);
  const ground=new THREE.Mesh(box,land);ground.scale.set(620,.8,620);ground.position.y=-.6;scene.add(ground);
  const walks=nearbyWalks(home,project);
  if(run)walks.push(...run.accesses,...harborApproaches(run,savedLane));
  const reminders=harbor||home==='heart-5';
  if(heartRun)walks.push(...heartApproaches(savedLane,project));
  const gates=reminders?new Map([[main,serviceGates(main,mainLengths,walks)],[full,serviceGates(full,fullLengths,walks)]]):null;
  const arrows=reminders?serviceArrows(scene):null;
  let trip=null,returning=false;

  const collisions=corridorCollisions(points,walks.map(w=>[w.join,...w.points]));
  if(city)collisions.add(city.scene);
  collisions.add(fixed);
  const controller=new AbortController(),opt={signal:controller.signal},keys=new Set();
  const mini=el('preview-mini').getContext('2d'),bounds=new THREE.Box3().setFromPoints(points);
  const scale=Math.min(134/(bounds.max.x-bounds.min.x||1),94/(bounds.max.z-bounds.min.z||1));
  const flat=p=>[75+(p.x-(bounds.min.x+bounds.max.x)/2)*scale,55+(p.z-(bounds.min.z+bounds.max.z)/2)*scale];
  let mode='run',avatar=routeActor(mode),distance=origin,offset=0,yaw=0,facingSign=1,third=false,paused=false;
  const steering=streetTurn();
  let last=0,frame,dirty=true,phase=0,inStride=false,look=0,pitch=0,drag=null,lastHeading=null,active=true;

  let spurEnabled=false;
  const spur=el('preview-spur');
  points=main;lengths=mainLengths;total=mainLengths.at(-1);
  let joinOne,nearO1,startO1;
  let metro,hamasen,station=null,previousMode=null,kaixuan,shihjia,shihjiaAt,liftAt;
  const clamp=THREE.MathUtils.clamp;
  const portals=stationModule?.stationPortals?.(raw,i=>fullLengths[laneIndices[rawIndices[i]]])??[];
  const focusStage=()=>{keys.clear();stage.focus({preventScroll:true});};
  const parkStation=home==='central-52';
  const services=audit?harborServices(data,route,project,scene,stage,focusStage,
    harbor?enterStation:null,walks,beginWalk,portals.map(p=>full[fullLengths.indexOf(p.at)]),parkStation?viewConcourse:null,reminders?{
      start:startTrip,cancel:cancelTrip,enter:enterStation,redraw(){dirty=true;},
      connected:id=>gates.get(points)?.some(g=>g.id===id)
    }:null,id=>{
      if(trip||visit||station?.active||leadIn||metro?.active)return;
      if(id!=='hamasen')return metro?.stationChoice(id);
      // Only an in-reach entrance can walk in from the current street pose.
      // Further away keep the named preview links in the station card.
      if(nearO1?.closest('.station-dock:not([hidden])'))return {
        code:'O1',text:'查看站內服務',open(service){
          if(service==='toilet'||service==='locker')startO1(nearO1.dataset.start,true,service==='toilet'?'wc':'locker'+nearO1.dataset.start.at(-1));
          else{
            nearO1.closest('.station-dock').scrollIntoView({block:'center',behavior:'instant'});
          }
          return true;
        }
      };
    }):null;
  let streetView;
  if(parkStation){
    station=stationModule.centralParkVisit({scene,stage,camera,renderer,mini,sky:skyDome,
      status:el('preview-position'),access:el('preview-access'),signal:controller.signal,
      loadPark:p=>{
        mapped.update(p);structures.update(p);city?.center(p.x,p.z);
        ground.position.x=p.x;ground.position.z=p.z;grass.offset.set(p.x*90/620,-p.z*90/620);
        for(const chunk of chunks.values())chunk.visible=false;
      },
      finish:(join,stopId)=>{
        restoreStreet();
        if(join){
          // Both exits meet existing vertices before the crossing.
          // The indoor/park walk never enters the official distance table.
          const pos=new THREE.Vector3(join[0],0,join[1]);
          relocate(nearestDistance(points,lengths,pos));
          destination.value=stopId;
        }
        focusStage();
      },focus:focusStage,resetLook:()=>{look=pitch=0;dirty=true;}
    });
  }
  if(harbor){
    station=stationModule.stationVisit({scene,arrows,portals,streetPose:poseAt,updateStreet:p=>{
      mapped.update(p);structures.update(p);city?.center(p.x,p.z);skyDome.position.copy(p);
      ground.position.x=p.x;ground.position.z=p.z;grass.offset.set(p.x*90/620,-p.z*90/620);
    },mini,status:el('preview-position'),access:el('preview-access'),finish:(at,streetDirection)=>{
      const forward=streetDirection!==0&&keys.has('w');
      const original=trip?.sign;
      restoreStreet();relocate(at);
      if(streetDirection)facingSign=streetDirection;
      else if(original)facingSign=original;
      if(forward)keys.add(streetDirection>0?'w':'s');
      stage.focus({preventScroll:true});
    }});
    kaixuan=station;
    const {sidewalk,zebraStart}=shihjiaModule;
    liftAt=nearestDistance(points,lengths,new THREE.Vector3(zebraStart.x,0,zebraStart.z));
    shihjiaAt=nearestDistance(points,lengths,new THREE.Vector3(sidewalk.x,0,sidewalk.z));
    addStationGates(gates,run,portals,shihjiaAt,liftAt,shihjiaModule.entranceApron);
    shihjia=shihjiaModule.shihjiaVisit({scene,arrows,stage,camera,mini,signal:controller.signal,focus:focusStage,
      updateStreet(p){
        mapped.update(p);structures.update(p);city?.center(p.x,p.z);skyDome.position.copy(p);
        ground.position.x=p.x;ground.position.z=p.z;grass.offset.set(p.x*90/620,-p.z*90/620);
      },
      status:el('preview-position'),access:el('preview-access'),finish(){
        restoreStreet();focusStage();
      }});
  }
  function clearGuides(){
    for(const mesh of chunks.values()){scene.remove(mesh);mesh.dispose?.();}
    chunks.clear();
  }
  function accessible(at){
    const a=sample(distance).index,b=sample(at).index;
    for(let i=Math.min(a,b);i<=Math.max(a,b);i++){
      const segment=segments[toFull(i)];
      if(segment?.modes?.[mode]?.status==='blocked'||segment?.suggestedHoldModes?.includes(mode))return false;
    }
    return true;
  }
  function dock(){
    keys.clear();leadIn=null;trip.docked=true;arrows.hide();dirty=true;
    services.setVisiting(true);
    services.atEntrance(trip.id,mode);
  }
  function arriveAtJunction(){
    const moving=keys.has('w');
    if(trip.detour){
      // Stay on the surveyed Kaixuan pavement, including its street
      // crossings, levels and mobility limits. Return by the same fork.
      useSpur(true);
      trip.from=distance;
      trip.at=trip.detour;trip.entrance=poseAt(trip.at,0).p;
      leadIn={at:trip.at,enter:dock,dir:1};
      dirty=true;
    }else if(trip.station==='R7'&&mode==='wheelchair'){
      startR7();
    }else if(trip.onMain){
      dock();
    }else if(!beginWalk(trip.id,trip)){
      clearTrip();
    }
    if(moving&&trip&&!trip.docked)keys.add('w');
  }
  function startTrip(gate){
    if(visit||station?.active||trip||metro?.active||!gates?.has(points))return false;
    // A mode change and a tap can occur before the next render. Resolve
    // the destination again now, including the exterior-only mall stop.
    gate=gatesInReach(gates.get(points),distance,facingSign,mode,accessible)
      .find(item=>item.gate.id===gate.id)?.gate;
    if(!gate)return false;
    trip={...gate,sign:facingSign};
    returning=false;
    const ok=approachDoor(gate.at,arriveAtJunction);
    if(!ok){clearTrip();return false;}
    look=pitch=yaw=0;
    pause(false);focusStage();stage.scrollIntoView({block:'center'});
    return true;
  }
  function clearTrip(){
    if(!trip)return;
    steering.reset();facingSign=trip.sign;trip=null;returning=false;leadIn=null;
    arrows.hide();services.overlay.reset();keys.clear();dirty=true;
    services.setVisiting(false);
  }
  function cancelTrip(){
    if(!trip||returning)return;
    if(visit||station?.active||trip.from!=null){
      returning=true;look=pitch=yaw=0;pause(false);
      if(trip.from!=null){
        trip.docked=false;trip.at=trip.from;
        leadIn={at:trip.from,enter(){useSpur(false);clearTrip();},dir:-1};
      }
      if(station?.active)services.overlay.journey(trip.id,'back','沿原路回到站外',mode);
    }else clearTrip();
    focusStage();
  }
  function drawTrip(){
    const id=trip.id;
    const door=trip.docked||visit&&distance>=total-.02&&!returning;
    const end=visit?(returning?0:total):trip.at;
    const step=door?'door':returning?'back':'go';
    const label=returning?'沿原路返回跑步路線':visit?.pin?'按 ↑ 沿箭頭到'+visit.pin:visit||trip.onMain?'按 ↑ 沿箭頭到入口':'按 ↑ 沿跑線到轉入處';
    services.overlay.journey(id,step,label,mode);
    if(door){arrows.hide();return;}
    if((visit||trip.onMain&&!trip.turn||trip.from!=null)&&!returning){
      const gap=visit?.portal?lengths[points.indexOf(visit.portal)]-distance:Math.abs(end-distance);
      services.overlay.destination(trip,gap,camera);
    }
    arrows.draw(distance,end,d=>{
      const {index,p,tangent}=poseAt(d,0);
      const contact=groundContact(index,p,tangent);
      p.y=contact?THREE.MathUtils.lerp(p.y+.14,contact.level,contact.weight):p.y+.14;
      return p;
    });
  }
  function beginWalk(id,gate){
    const walk=gate?.walk??walks.find(w=>w.id===id);
    if(!walk||visit||station?.active||walk.modes&&!walk.modes.includes(mode))return false;
    const at=gate?.at??nearestDistance(points,lengths,walk.join);
    if(Math.abs(at-distance)>240)return false;
    const start=poseAt(distance,offset),join=poseAt(at,0);
    if(join.p.distanceTo(gate?.foot??walk.join)>3)return false;
    const sign=Math.sign(at-distance)||1;
    const edgePoints=points.filter((p,i)=>(lengths[i]-distance)*sign>0&&(at-lengths[i])*sign>0);
    if(sign<0)edgePoints.reverse();
    const lead=[start.p,...edgePoints,join.p].map(p=>p.clone().setY(0));
    if(!accessible(at))return false;
    const course=[...lead,...(gate?.via??[]),...walk.points].filter((p,i,a)=>!i||p.distanceToSquared(a[i-1])>.0001);
    returnPath={points,lengths,total,distance,offset,yaw,facingSign,sign,
      lead:stationsAlong(lead).at(-1),id:destination.value};
    visit=walk;points=course;lengths=stationsAlong(points);total=lengths.at(-1);
    steering.reset();distance=offset=yaw=0;facingSign=1;keys.clear();
    // Keep the original dashes around the junction during a guided visit.
    // The branch gets its own arrows, plus the two colours on the minimap.
    if(!trip)clearGuides();
    dirty=true;
    services?.setVisiting(true);
    el('preview-access').textContent=walk.advice(mode)+' 往回走可接回原路線。';
    return true;
  }
  function endWalk(){
    if(!visit)return;
    ({points,lengths,total,distance,offset,yaw}=returnPath);
    steering.reset();facingSign=-returnPath.sign;destination.value=returnPath.id;
    visit=null;returnPath=null;keys.clear();clearGuides();dirty=true;
    clearTrip();
    services?.setVisiting(false);delete el('preview-position').dataset.serviceDistance;
    delete el('preview-position').dataset.service;
  }
  // Keep walking the actual course to the junction. A service request
  // never calls depart() or advances the route without a movement key.
  let leadIn=null;
  function approachDoor(at,enter){
    if(visit||station?.active||Math.abs(at-distance)>75)return false;
    if(at===distance&&offset===0){enter();return true;}
    leadIn={at,enter,dir:Math.sign(at-distance)||1};
    steering.reset();look=pitch=yaw=0;pause(false);focusStage();
    return true;
  }
  function restoreStreet(){
    if(metro?.active){metro.stop();leaveMetro();}
    leadIn=null;
    endWalk();clearTrip();services?.overlay?.reset();
    if(previousMode===null)return;
    station.stop();
    if(station===hamasen||station===shihjia)station=kaixuan;
    setMode(previousMode);previousMode=null;
    if(streetView){
      ({look,pitch,paused}=streetView);streetView=null;
      pause(paused);
      for(const mesh of chunks.values())mesh.visible=guides.checked;
    }
    el('preview-mode').disabled=false;el('preview-travel').disabled=false;guides.disabled=false;
    services?.setVisiting(false);
  }
  function viewConcourse(fromPark=false){
    if(!station||station.active||visit)return false;
    if(fromPark)return mode==='wheelchair'&&approachDoor(byId.get('r9').d,()=>startR9(true));
    startR9(false);return true;
  }
  function startR9(fromPark){
    streetView={look,pitch,paused};
    previousMode=mode;
    metro?.release();
    station.begin(mode==='wheelchair',fromPark);
    if(mode==='run'||mode==='bike')setMode('walk');
    el('preview-mode').disabled=el('preview-travel').disabled=guides.disabled=true;
    services.setVisiting(true);
    look=pitch=0;pause(false);focusStage();
    stage.scrollIntoView({block:'center'});
  }
  function startR7(fromApron=false){
    const moving=keys.has('w');
    if(trip){arrows.hide();services.overlay.journey(trip.id,'inside','',mode);}
    const {p,tangent}=poseAt(distance,0);
    streetView={look,pitch,paused};
    previousMode=mode;station=shihjia;
    if(mode==='run')setMode('walk');
    const contact=startSurface?.(p,tangent);
    metro?.release();
    station.begin(p,contact?.level??p.y+.14+restingContactY(mode),mode==='wheelchair',fromApron);
    el('preview-mode').disabled=el('preview-travel').disabled=guides.disabled=true;
    services.setVisiting(true);
    for(const mesh of chunks.values())mesh.visible=false;
    look=pitch=0;pause(false);focusStage();
    if(moving)keys.add('w');
  }
  function enterStation(id){
    if(!station||station.active||mode==='bike')return false;
    if(id==='hamasen'&&trip?.docked){startO1(distance-joinOne<total-distance?'run1':'run2',true,'locker');return true;}
    if(id==='shihjia'&&visit?.id===id&&distance>=total-.02&&mode!=='wheelchair'){
      endWalk();startR7(true);return true;
    }
    if(visit||trip&&!trip.docked)return false;
    if(id==='shihjia')return !!shihjia&&mode!=='bike'&&approachDoor(mode==='wheelchair'?liftAt:shihjiaAt,startR7);
    if(metro){
      // A toilet lies by exit 1, but the walking entrance is the one
      // actually reached. Do not switch the surface route to reach B1.
      const base=metro.plans.find(b=>b.code==='R6');
      if(!base)return false;
      const gate=trip?.exitId?.split('-')[1];
      const choice=gate||gatesInReach(gates.get(points),distance,facingSign,mode,accessible)
        .find(g=>g.gate.station==='R6')?.gate.exitId.split('-')[1];
      if(!choice)return false;
      clearTrip();
      return !!metro.walkIn('R6',false,choice,'wc');
    }
    if(mode==='wheelchair')return false;
    const doorAt=spurEnabled?distance:fullStation(distance);
    const portal=station.nearest(doorAt);
    if(!portal||Math.abs(portal.at-doorAt)>85)return false;
    useSpur(true);
    if(trip){arrows.hide();services.overlay.journey(trip.id,'r6','按 ↑ 進站，沿指標往廁所',mode);}
    metro?.release();
    station.begin(portal,distance,offset);previousMode=mode;if(mode!=='cane')setMode('walk');
    el('preview-mode').disabled=true;el('preview-travel').disabled=true;guides.disabled=true;
    if(spur)spur.disabled=true;
    services?.setVisiting(true);
    keys.clear();look=pitch=0;dirty=true;stage.focus({preventScroll:true});
    return true;
  }
  function useSpur(enabled){
    if(!hasSpur||visit||station?.active||enabled===spurEnabled)return;
    const onMain=distance>lengths[forkIndex];
    if(onMain&&!enabled&&distance<fullLengths[joinIndex])distance=mainLengths[forkIndex];
    else if(onMain)distance+=enabled?fullLengths[joinIndex]-mainLengths[forkIndex]:mainLengths[forkIndex]-fullLengths[joinIndex];
    spurEnabled=enabled;if(spur)spur.checked=enabled;points=enabled?full:main;lengths=enabled?fullLengths:mainLengths;total=lengths.at(-1);
    for(const mesh of chunks.values()){scene.remove(mesh);mesh.dispose?.();}chunks.clear();
    dirty=true;
  }
  if(spur){spur.checked=false;spur.onchange=()=>{useSpur(spur.checked);stage.focus({preventScroll:true});};}
  // Protect the actor before the first street pass, including direct entry.
  avatar.root.userData.metroActor=true;
  scene.add(avatar.root);
  function sample(d){
    d=clamp(d,0,total);let lo=0,hi=points.length-1;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(lengths[mid]<=d)lo=mid;else hi=mid;}
    return {index:lo,p:points[lo].clone().lerp(points[hi],(d-lengths[lo])/(lengths[hi]-lengths[lo]))};
  }
  function footing(d){
    const hit=sample(d);
    if(!visit&&greenway?.lanes){
      const foot=greenway.lanes.lane(spurEnabled?d:fullStation(d),mode==='bike');
      if(foot){hit.p.x=foot[0];hit.p.z=foot[1];}
    }
    return hit;
  }
  function poseAt(d,side){
    const {index,p}=footing(d);
    const tangent=footing(d+1).p.sub(footing(d-1).p);
    if(tangent.lengthSq()<.01)tangent.subVectors(points[index+1],points[index]);
    tangent.normalize();p.x-=tangent.z*side;p.z+=tangent.x*side;
    p.y=floorAt(index,p);
    return {index,p,tangent};
  }
  const destination=el('preview-stop');destination.length=1;
  const visits=[];
  const forkDistance=mainLengths[forkIndex]??Infinity;
  const extraLength=hasSpur?fullLengths[joinIndex]-forkDistance:0;
  const mainStation=d=>d<=forkDistance?d:Math.max(forkDistance,d-extraLength);
  const fullStation=d=>d===mainLengths.at(-1)?fullLengths.at(-1):d>forkDistance?d+extraLength:d;
  // Keep the GPX stationing and full/main indices. Densify only the
  // pedestrian bend on the 3D inset, once for each spur setting.
  const footMaps=new Map();
  function miniPath(){
    if(!greenway?.lanes||visit||mode==='bike')return points;
    if(!footMaps.has(points)){
      const track=[],{entry,end}=greenway.lanes;
      for(let i=0;i<points.length;i++){
        const d=lengths[i],metres=spurEnabled?d:fullStation(d);
        if(metres<entry||metres>=end){track.push(points[i]);continue;}
        for(let t=d;t<lengths[i+1];t+=2)track.push(footing(t).p);
      }
      footMaps.set(points,track);
    }
    return footMaps.get(points);
  }
  function add(id,label,d,bearing,branch=false){
    visits.push({id,label,d,bearing,branch,order:branch?d:fullStation(d)});
  }
  const heart=route.variantId==='heart-5';
  const mapStops=[];
  for(const [i,id] of route.stopIds.entries()){
    const stop=stops.find(p=>p.id===id);
    if(!stop)continue;
    const first=i===0,last=i===route.stopIds.length-1;
    const returning=route.stopIds.indexOf(id)<i;
    const approach=run?.accesses.find(w=>w.id===id);
    let d;
    if(harbor&&id==='c3-star'){
      add(id,stop.name+'（自選延伸）',fullLengths[run.oldToNew[112]],undefined,true);
      continue;
    }
    if(first)d=harbor?shihjiaAt:origin;
    else if(harbor&&id==='kaixuan')d=run.atOld(75);
    else if(harbor&&id==='tunnel')d=run.tunnelAt;
    else if(approach)d=nearestDistance(main,mainLengths,approach.join);
    else if(last)d=mainLengths.at(-1);
    else if(route.variantId==='central-52'&&id==='central')d=nearestDistance(main,mainLengths,project([22.6255052,120.2977959]));
    else if(heart&&id==='vision')d=forkDistance;
    else if(heart){
      const range=returning?[forkIndex]:[0,forkIndex+1];
      d=nearestDistance(main.slice(...range),mainLengths.slice(...range),stop.point);
    }else d=nearestDistance(main,mainLengths,stop.point);
    const suffix=first?(harbor?'1 號出口旁':'起點'):last?'終點':heart&&id==='heart'?(returning?'回程':'去程'):id==='vision'?'折返點':'';
    const visitId=returning?id+(last?'-finish':'-return'):id;
    mapStops.push(sample(d).p);
    const label=heart&&(first||last)?(first?'凹子底站北側':'博愛二路・忠言路口'):harbor&&id==='kaixuan'?'捷運凱旋站 3 號出口':approach?.joinLabel??stop.name;
    add(visitId,label+(suffix?'（'+suffix+'）':''),d);
    if(harbor&&first)mapStops.push(main[0]);
  }
  const startSurface=harbor?harborStartSurface(scene,full,fullLengths,origin,fullLengths.at(-1)):null;
  function groundContact(i,p,direction){
    if(heartRun&&!visit&&deckEdges[toFull(i)]?.span.id==='east-landing'){
      return {weight:1,level:heartRun.eastSurface([p.x])};
    }
    if(heart&&!visit&&p.z< -5135){
      return {weight:clamp((-p.z-5135)/5,0,1),level:.097};
    }
    // The upper bank and both service aprons are laid at 69 mm, not
    // the generic 140 mm deck height. Leave the ramps and decks alone.
    if(heart&&!visit&&!deckEdges[toFull(i)]&&!terraceEdges[toFull(i)]&&p.x>1180){
      const westLake=p.z> -4758.7&&p.z< -4626;
      if(westLake||p.z< -4807)return {weight:1,level:.084};
      if(p.z>=-4807&&p.z<=-4758.7&&p.x>1382)return {weight:1,level:.146};
    }
    if(heart&&!visit&&p.x> -157&&p.x<1146&&p.z< -4280&&
       !deckEdges[toFull(i)]&&!terraceEdges[toFull(i)]&&!visionLandings[toFull(i)]){
      const weight=clamp(Math.min(p.x+157,1146-p.x)/9,0,1);
      return {level:.069,weight};
    }
    const westLevel=!visit?greenway?.surface(toFull(i),p):null;
    if(westLevel!=null)return {weight:1,level:westLevel};
    if(!startSurface||visit||deckEdges[toFull(i)]||terraceEdges[toFull(i)])return null;
    return run?.ferryFloor(toFull(i),p)??startSurface(p,direction);
  }
  if(heartRun){
    add('vision-north-bank','河西一路北岸（願景橋延伸）',fullLengths[heartRun.north],undefined,true);
    for(const [id,name,index] of [
      ['r13-4','凹子底站 4 號出口旁',5],['c24-west','大順一路・C24 西月台旁',27],
      ['heart-south','西湖南岸步道',81],['lake-crossing','西湖跨湖長橋（回程）',390],
      ['west-lake-landing','西湖雙橋平台（回程）',395],['heart-arch','東西湖跨路拱橋（回程）',405],
      ['heart-east','東湖橋頭（回程）',414],['boai-east','博愛橋東側人行道（回程）',425],
      ['c24-east','大順一路・C24 東月台旁（回程）',462]
    ])add(id,name,heartRun.anchors[index]);
  }
  if(harbor){
    for(const p of portals.filter(p=>p.pass===0)){
      add('kaixuan-exit-'+p.exit,'凱旋站 '+p.exit+' 號出口'+(p.exit===1?'（自選延伸）':''),p.at,undefined,p.exit===1);
    }
    add('shihjia-approach','中山三路・獅甲站外（實跑起點）',0);
    add('xinguang-gym-forecourt','新光路總館前廣場',run.atOld(292));
    add('gym','泓荒之力健身房・折返',run.atOld(310));
    for(const {id,label,at} of run.starts)add(id,label,at);
  }
  for(const [id,start] of Object.entries(waterfrontStarts)){
    if(start.route!==route.variantId||heart&&['lake-crossing','west-lake-landing'].includes(id))continue;
    const target=project(start.coordinates),segment=new THREE.Line3(),foot=new THREE.Vector3();
    // The same riverbank occurs on both legs. Match the direction of
    // travel first; the initial view may face a landmark beside the path.
    const alongBearing=start.travelBearing??start.bearing;
    const extension=harbor&&id==='kaixuan-ground'||heart&&id==='vision-bridge';
    const line=extension?full:main,chain=extension?fullLengths:mainLengths;
    let best=Infinity,along=0;
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],bearing=Math.atan2(b.x-a.x,a.z-b.z)*180/Math.PI;
      if(Math.abs((bearing-alongBearing+540)%360-180)>35)continue;
      segment.set(a,b).closestPointToPoint(target,true,foot);
      const gap=foot.distanceTo(target);
      if(gap<best){best=gap;along=chain[i-1]+a.distanceTo(foot);}
    }
    if(best>10)continue;
    add(id,start.name+(extension?'（自選延伸）':''),along,start.bearing,extension);
  }
  for(const walk of walks){
    if(walk.serviceOnly||run?.accesses.includes(walk))continue;
    const join=nearestDistance(points,lengths,walk.join);
    add('access-'+walk.id,walk.joinLabel+'附近人行道',join);
  }
  if(parkStation)add('r9','捷運中央公園站（五福路口附近）',nearestDistance(points,lengths,new THREE.Vector3(station.join[0],0,station.join[1])));
  visits.sort((a,b)=>a.order-b.order||Number(a.label.endsWith('（終點）'))-Number(b.label.endsWith('（終點）')));
  const byId=new Map(visits.map(v=>[v.id,v]));
  // Keep off-course station spurs addressable by old URLs, but offer
  // them only under station services. Outdoor race stops remain selectable.
  const stationSpurs=new Set(['kaixuan-exit-1','kaixuan-ground']);
  const visibleStops=visits.filter(v=>!(harbor&&v.branch&&stationSpurs.has(v.id)));
  for(const [i,v] of visibleStops.entries()){
    const option=new Option((i+1)+'. '+v.label,v.id);
    option.dataset.station=recorded?v.d:v.order;
    destination.add(option);
  }
  function relocate(d,bearing){
    steering.reset();distance=d;facingSign=recorded&&d>=total-.01?-1:1;offset=yaw=look=pitch=0;lastHeading=null;keys.clear();dirty=true;
    if(bearing!=null||facingSign<0){
      const t=poseAt(d,0).tangent;
      orientStreet(bearing!=null?Math.PI-Number(bearing)*Math.PI/180:Math.atan2(t.x,t.z)+Math.PI,t);
    }
  }
  // At a recorded finish and on rejoining the street, start with the
  // same heading for the rendered body, free travel and guided forward.
  function orientStreet(heading,t){
    const base=Math.atan2(t.x,t.z);
    steering.reset();steering.drag(heading,0,base);
    if(el('preview-travel').selectedIndex===1){
      yaw=base-heading;facingSign=1;
    }else facingSign=steering.sign;
  }
  function depart(id){
    const visit=byId.get(id);
    if(!visit)return;
    restoreStreet();
    if(harbor||visit.branch)useSpur(visit.branch);
    relocate(visit.branch||!spurEnabled?visit.d:fullStation(visit.d),visit.bearing);
    destination.value=id;
    stage.focus({preventScroll:true});
  }
  destination.onchange=()=>depart(destination.value);
  const requestGuide=sectionId?.startsWith('guide-')?sectionId.slice(6):null;
  if(requestGuide)depart(requestGuide==='kaixuan-exit-3'?requestGuide:'access-'+requestGuide);
  else if(sectionId)depart(['exhibition-park','exhibition-marina'].includes(sectionId)?'exhibition':sectionId);
  const quality=el('preview-quality');quality.value='near';
  let shadowX=Infinity,shadowZ=Infinity;
  let boom=4.5,raise=0,raisedView=false,lastEye=null;
  function sunlight(){
    const detailed=quality.value==='on',span=detailed?32:23;
    renderer.shadowMap.enabled=quality.value!=='off';renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=detailed;renderer.shadowMap.needsUpdate=true;
    Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span});sun.shadow.camera.updateProjectionMatrix();
    scene.traverse(o=>{
      if(!o.isMesh||o===skyDome||o.material?.isShaderMaterial||o.material?.transparent||o.material?.isMeshBasicMaterial)return;
      o.receiveShadow=true;o.castShadow=o!==ground&&o.geometry?.type!=='PlaneGeometry';
    });
    avatar.root.traverse(o=>{if(o.isMesh)o.castShadow=detailed;});
    shadowX=shadowZ=Infinity;dirty=true;
  }
  quality.onchange=sunlight;sunlight();
  function pause(value){paused=value;keys.clear();drag=null;dirty=true;el('preview-pause').textContent=paused?'繼續':'暫停';}
  const access=transitLinks(audit);access.hidden=true;el('preview-access').after(access);
  el('preview-mode').value=mode;el('preview-mode').disabled=false;el('preview-travel').disabled=false;
  guides.disabled=false;el('preview-travel').selectedIndex=0;
  el('preview-camera').textContent='切換至第三人稱';pause(false);
  // The station is a separate walk. Never insert the transfer or B1
  // corridor into the GPX distance, numbered stops or street collision mesh.
  if(harbor){
    const first=exterior.o1Approaches[1][0];
    joinOne=nearestDistance(main,mainLengths,new THREE.Vector3(first[0],0,first[2]));
    const starts=el('o1-start');
    const resume=(n,{heading,gait})=>{
      const held=[...keys],sight=pitch;
      restoreStreet();distance=n===1?joinOne:total;offset=yaw=look=0;pitch=sight;
      lastHeading=heading;phase=gait;
      orientStreet(heading,poseAt(distance,0).tangent);
      destination.value=n===1?'':'hamasen';focusStage();
      for(const k of held)keys.add(k);
    };
    hamasen=o1.hamasenVisit({scene,renderer,camera,arrows,stage,mini,status:el('preview-position'),access:el('preview-access'),
      focus:()=>{pause(false);focusStage();},finish:resume,obstruction,
      resetLook(){look=pitch=0;dirty=true;},
      updateStreet(p){
        mapped.update(p,warm);structures.update(p,warm);city?.center(p.x,p.z,warm);warm?.step();skyDome.position.copy(p);
        ground.position.x=p.x;ground.position.z=p.z;grass.offset.set(p.x*90/620,-p.z*90/620);
        updateSun(p);
      }
    });
    nearO1=hamasen.enter;
    startO1=(start,fromStreet=false,service=null)=>{
      const stepFree=mode==='wheelchair'||mode==='cane';
      const held=fromStreet?[...keys]:[],options={mode};
      if(fromStreet){
        if(hamasen.active||metro?.active||visit)return;
        clearTrip();
        // The east doorway has no surface lift. Walk the existing main
        // path back to the western lift, never a chord across the block.
        if(stepFree&&start==='run2'&&service!=='c14'){
          el('preview-access').textContent='2 號口沒有地面電梯，按 ↑ 沿臨海路回到 1 號口搭電梯。';
          leadIn={at:joinOne,dir:-1,enter:()=>startO1('run1',true,service)};
          steering.reset();yaw=0;focusStage();for(const k of held)keys.add(k);return;
        }
        const at=start==='run1'?joinOne:total;
        const foot=poseAt(distance,offset).p;
        const h=start==='run1' ? .1 : .16;
        options.p=foot.clone().setY(avatar.root.position.y+restingContactY(mode));
        options.heading=lastHeading;options.gait=phase;
        options.approach=[];
        const a=sample(distance).index,b=sample(at).index;
        for(let i=a;i!==b;i+=Math.sign(b-a)){
          const q=poseAt(lengths[i+(b>a?1:0)],0).p;
          options.approach.push(q.setY(q.y+h));
        }
        options.goal=service==='locker'?'locker'+start.at(-1):service||'hall'+start.at(-1);
      }else{
        // Only a requested location preview can select a different start.
        restoreStreet();useSpur(false);
        relocate(start==='run1'?joinOne:total);destination.value='';
        options.mode=mode;
      }
      previousMode=mode;station=hamasen;
      if(!['wheelchair','cane'].includes(mode))setMode('walk');
      el('preview-mode').disabled=el('preview-travel').disabled=guides.disabled=true;
      for(const mesh of chunks.values())mesh.visible=false;
      streetView={look,pitch,paused:false};services.setVisiting(true,'O1');arrows.hide();
      hamasen.offer(null,true);hamasen.begin(start,options);paused=false;dirty=true;focusStage();
      for(const k of held)keys.add(k);
      if(!fromStreet)stage.parentElement.scrollIntoView({block:'center',behavior:'instant'});
    };
    starts.onchange=()=>{if(starts.value){el('service-visit').close();startO1(starts.value);}starts.value='';};
    nearO1.onclick=()=>startO1(nearO1.dataset.start,true,nearO1.dataset.goal||null);
  }
  function setMode(value){
    if(visit&&(visit.wheel||visit.pin)&&visit.modes&&!visit.modes.includes(value)){
      el('preview-mode').value=mode;
      el('preview-access').textContent='兩種方式的引導終點不同，請先返回跑步路線再切換。';
      return;
    }
    if(visit?.canStand&&!visit.canStand(poseAt(distance,offset).p,value)){
      el('preview-mode').value=mode;
      el('preview-access').textContent='請先走到階梯前或上層前庭，再切換自行車或輪椅。';
      return;
    }
    el('preview-mode').value=value;
    if(visit)el('preview-access').textContent=visit.advice(value);
    if(mode===value)return;
    if(greenway?.lanes&&!visit&&(mode==='bike')!==(value==='bike')){
      const d=spurEnabled?distance:fullStation(distance);
      if(greenway.lanes.lane(d,false))offset=0;
      for(const mesh of chunks.values()){scene.remove(mesh);mesh.dispose?.();}
      chunks.clear();
    }
    avatar.dispose();mode=value;access.hidden=!['wheelchair','cane'].includes(mode);
    avatar=routeActor(mode);avatar.root.userData.metroActor=true;scene.add(avatar.root);avatar.root.traverse(o=>{if(o.isMesh)o.castShadow=quality.value==='on';});dirty=true;
  }
  el('preview-mode').onchange=e=>{
    if(leadIn&&!trip)leadIn=null;
    setMode(e.target.value);
    if(trip?.modes&&!trip.modes.includes(mode)&&(visit||trip.from!=null))cancelTrip();
    if(trip&&!visit&&trip.from==null&&(!accessible(trip.at)||trip.modes&&!trip.modes.includes(mode)))clearTrip();
    dirty=true;
  };
  el('preview-camera').onclick=e=>{third=!third;updateLens();dirty=true;e.currentTarget.textContent=third?'切換至第一人稱':'切換至第三人稱';};
  el('preview-camera').onpointerdown=e=>{if(document.activeElement===stage)e.preventDefault();};
  el('preview-reset').onclick=()=>depart(harbor?'shihjia-approach':route.stopIds[0]);
  el('preview-pause').onclick=()=>pause(!paused);
  el('preview-travel').onchange=()=>{if(!trip)leadIn=null;steering.reset();yaw=look=0;keys.clear();dirty=true;};
  const aliases={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
  // A new press at a shared start/finish can depart along either connected
  // leg. Holding the button through a completed lap still stops at the end.
  const closed=origin===0&&main[0].distanceToSquared(main.at(-1))<.0025;
  function press(key){
    if(!metro?.active&&closed&&!visit&&!station?.active&&!keys.has(key)&&Math.abs(offset)<.01){
      const direction=(key==='w'?1:key==='s'?-1:0)*steering.sign;
      if(direction<0&&distance===0)distance=total;
      else if(direction>0&&distance===total)distance=0;
    }
    keys.add(key);
  }
  stage.addEventListener('keydown',e=>{
    const k=aliases[e.key]||e.key.toLowerCase();
    if(!paused&&['w','a','s','d'].includes(k)){e.preventDefault();press(k);}
  },opt);
  // Menus release keyboard movement. Pointer controls retain individual captures.
  stage.addEventListener('blur',()=>keys.clear(),opt);
  window.addEventListener('keyup',e=>keys.delete(aliases[e.key]||e.key.toLowerCase()),opt);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))pause(true);},opt);
  window.addEventListener('blur',()=>pause(true),opt);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);},opt);
  stage.style.touchAction='none';
  stage.addEventListener('pointerdown',e=>{if(drag||e.button!==0||e.target.closest('button,a,input,select,summary,[role="button"]'))return;stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};},opt);
  stage.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<6)return;
    drag.moved+=Math.hypot(dx,dy);
    if(dx){
      const delta=-dx*.006;
      if(metro?.active)metro.turnBy(delta);
      else if(station?.active&&station.turnBy)station.turnBy(delta);
      else if(station?.active)look+=delta;
      else{
        const t=poseAt(distance,offset).tangent,base=Math.atan2(t.x,t.z);
        steering.drag((lastHeading??base)+look,delta,base);look=0;
        if(!leadIn&&!trip&&el('preview-travel').selectedIndex===1){
          yaw=base-steering.target;facingSign=1;
        }else if(!trip&&!leadIn)facingSign=steering.sign;
      }
    }
    pitch=clamp(pitch+(e.clientY-drag.y)*.004,-.60,.55);
    drag.x=e.clientX;drag.y=e.clientY;dirty=true;
  },opt);
  stage.addEventListener('pointerup',e=>{if(!metro?.active&&!station?.active&&drag?.id===e.pointerId&&drag.moved<6)services?.pick(e,camera);},opt);
  stage.addEventListener('lostpointercapture',()=>{drag=null;},opt);
  el('preview-controls').addEventListener('pointercancel',()=>{keys.clear();drag=null;},opt);
  document.querySelectorAll('[data-move]').forEach(b=>{
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(paused)return;stage.focus({preventScroll:true});b.setPointerCapture(e.pointerId);press(b.dataset.move);},opt);
    b.addEventListener('lostpointercapture',()=>keys.delete(b.dataset.move),opt);
    b.addEventListener('pointerup',()=>keys.delete(b.dataset.move),opt);
  });
  const ray=new THREE.Raycaster();
  function obstruction(from,to,pad=0,moving=false){
    const delta=to.clone().sub(from),length=delta.length();if(length<.00001)return Infinity;
    ray.set(from,delta.divideScalar(length));ray.far=length+pad;
    const hit=ray.intersectObjects(mapped.buildings.children,false)[0];
    return Math.min(hit?.distance??Infinity,collisions.distance(from,to,pad,moving));
  }
  function updateLens(){
    // Keep both sides of the sidewalk in view on a portrait screen. The
    // shorter third-person lens stays unchanged so the full avatar fits.
    const portraitFov=2*Math.atan(Math.tan(Math.PI/6)/camera.aspect)*180/Math.PI;
    camera.fov=third?62:clamp(portraitFov,62,82);camera.updateProjectionMatrix();
  }
  const resize=()=>{if(!active)return;renderer.setSize(stage.clientWidth,stage.clientHeight);camera.aspect=stage.clientWidth/(stage.clientHeight||1);updateLens();dirty=true;};
  const observer=new ResizeObserver(resize);observer.observe(stage);resize();
  function updateSun(p){
    // Project the ground into the light's right/up axes. Snapping world X/Z
    // by 5 m shifted the PCF sample phase by almost half a texel.
    if(!renderer.shadowMap.enabled)return;
    const maps=sun.shadow,texel=2*maps.camera.right/maps.mapSize.x;
    const vertical=48/Math.hypot(48,40);
    const across=-.6*p.x-.8*p.z,along=.8*p.x-.6*p.z;
    // Recenter inside a dead band, even on a diagonal or a reversal.
    if(Math.hypot(across-shadowX,along-shadowZ)<(quality.value==='on'?.7:2.4))return;
    shadowX=Math.round(across/texel)*texel;
    shadowZ=Math.round(along*vertical/texel)*texel/vertical;
    const x=-.6*shadowX+.8*shadowZ,z=-.8*shadowX-.6*shadowZ;
    sun.position.set(x+32,48,z-24);sun.target.position.set(x,0,z);
    renderer.shadowMap.needsUpdate=true;
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    const frameLimit=metro?.active||hamasen?.active ? .45 : .06;
    const dt=paused?0:Math.min(frameLimit,Math.max(0,(now-last)/1000));last=now;
    // A held movement key must not carry someone past the entrance
    // while they read the facility card or choose a station service.
    if(el('service-visit')?.open||metro?.choosing){keys.clear();return;}
    if(paused&&!dirty)return;dirty=false;
    let input=Number(keys.has('w'))-Number(keys.has('s'));
    if(metro?.active){
      metro.render({dt,input,dragging:!!drag?.moved,turn:Number(keys.has('d'))-Number(keys.has('a')),look,pitch,third,avatar,camera,renderer,mode});return;
    }
    if(leadIn&&input<0&&!returning){
      if(trip)cancelTrip();else leadIn=null;
      input=0;
    }
    if(trip?.docked&&!station?.active){
      if(input<0)cancelTrip();
      input=0;
    }
    if(returning)input=leadIn?1:-1;
    if(leadIn&&distance===leadIn.at&&offset===0){
      const {enter}=leadIn;leadIn=null;enter();return;
    }
    if(leadIn)input*=leadIn.dir;
    if(station?.active){
      if(nearO1)hamasen.offer(null,true);
      if(trip&&station===kaixuan&&!returning)
        services.overlay.journey(trip.id,'r6',station.instruction||'按 ↑ 進站，沿指標往廁所',mode);
      station.render({dt,input,returning,dragging:!!drag?.moved,turn:Number(keys.has('d'))-Number(keys.has('a')),look,pitch,third,avatar,camera,renderer,mode});return;
    }
    // A voluntary trip to R6-1 / C3 rejoins at the same R6-3 apron.
    if(harbor&&spurEnabled&&!visit&&!trip&&(distance<forkDistance-16||distance>fullLengths[joinIndex]+16))useSpur(false);
    // Sample just inside the next directed edge so reversing at its first
    // vertex also selects the correct walking speed and posture.
    const free=!leadIn&&!trip&&el('preview-travel').selectedIndex===1;
    if(!leadIn&&!trip&&!free)input*=steering.sign;
    if(visit&&input<0&&distance<=.001){endWalk();return;}
    const speedSegment=visit?null:segments[toFull(sample(distance+input*Math.cos(yaw)*.01).index)];
    const pushing=mode==='bike'&&(visit||speedSegment?.modes.bike.status==='dismount');
    const move=input*MODES[pushing?'walk':mode].speed*dt;
    const turn=Number(keys.has('d'))-Number(keys.has('a'));
    if(free&&turn){steering.follow();yaw+=turn*dt*MODES[mode].turn;}
    const stride=move*Math.cos(yaw);
    const travel=greenway?.lanes&&!visit?greenway.lanes.step(spurEnabled?distance:fullStation(distance),stride,mode==='bike'):stride;
    const next=leadIn?distance+Math.sign(move)*Math.min(Math.abs(travel),Math.abs(leadIn.at-distance)):
      clamp(distance+travel,0,total);
    const idx=sample(next).index,previousIndex=sample(distance).index;
    const restricted=s=>s?.modes[mode].status==='blocked'||s?.suggestedHoldModes.includes(mode);
    let seg=segments[toFull(idx)],hold=false;
    if(!visit&&next!==distance){
      const step=next>distance?1:-1;
      const lo=Math.min(next,distance),hi=Math.max(next,distance);
      for(let i=previousIndex;;i+=step){
        const crossed=segments[toFull(i)];
        // Touching a common endpoint does not enter the neighbouring edge.
        // A runner stopped exactly at its boundary can retreat on the open side.
        if(lo<lengths[i+1]&&hi>lengths[i]&&restricted(crossed)){seg=crossed;hold=true;break;}
        if(i===idx)break;
      }
    }
    const upcoming=segments[toFull(sample(next+Math.sign(move||facingSign)*12).index)];
    if(audit&&!visit){
      const warning=upcoming!==seg&&restricted(upcoming)?' '+(upcoming.approach||'前方路段需改道。'):'';
      const stop=seg?.viewOnly||(hold?'此模式在此段停止導引，可選其他沿途地點查看。':'');
      // The optional detour has its own chainage on both halves of the trip.
      // Its street-side observations do not reclassify the official route.
      const along=spurEnabled?mainStation(next):next;
      const spurMetres=run&&along<run.atOld(296)?along-run.atOld(288):-1;
      const frontage=spurMetres>=0&&spurMetres<=285;
      const location=spurMetres<10?'成功二路東側轉角有樹穴與短柱。':
        spurMetres<165?'新光路南側有車輛出入口與間斷植栽帶。':'總館前方是鋪面廣場，留意樹池與路口。';
      const tip=mode==='wheelchair'?'路緣高差及可用淨寬尚未量測。':
        mode==='cane'?'請留意地面接縫和樹池邊緣。':mode==='bike'?'路口請減速，依現場標誌決定是否牽行。':'經過出入口請留意進出車輛。';
      const msg=(frontage&&!seg?location+tip:advice(seg,mode))+warning+(stop?' '+stop:'');
      const out=el('preview-access');const cue=leadIn&&!hold?'按 ↑ 沿跑線到入口接點，按 ↓ 取消導引。'+warning:msg;
      if(out.textContent!==cue)out.textContent=cue;
    }
    const previousOffset=offset;
    // Ease lateral movement inside the retaining edge and the red road
    // margin in both directions. Do not constrain service walks or detours.
    let sideLimit=visit ? .8 : free ? 3.5 : 2.1;
    if(run&&!visit){
      const [first,last]=run.railEdges;
      const d=spurEnabled?next:fullStation(next);
      const gap=Math.max(0,fullLengths[first]-d,d-fullLengths[last]);
      sideLimit=Math.min(sideLimit,.47+gap*.25,greenway?.limit(d,mode==='bike')??Infinity);
    }
    const side=leadIn||trip?Math.sign(offset)*Math.max(0,Math.abs(offset)-Math.abs(move)):clamp(offset+(free?move*Math.sin(yaw):turn*dt*2),-sideLimit,sideLimit);
    let pose=poseAt(next,side),walked=next-distance;
    if(walked||side!==offset){
      const old=poseAt(distance,offset);
      // Sweep each traversed edge, including turns inside a single frame.
      // The offline lane offsets leave space around permanent street furniture.
      const sweep=[old.p],direction=Math.sign(walked);
      if(direction){
        for(let i=direction>0?old.index+1:old.index;i>=0&&i<points.length&&direction*(next-lengths[i])>0;i+=direction){
          const fraction=clamp((lengths[i]-distance)/walked,0,1);
          sweep.push(poseAt(lengths[i],THREE.MathUtils.lerp(offset,side,fraction)).p);
        }
      }
      sweep.push(pose.p);
      let blocked=Boolean(hold||visit?.stairsBetween?.(old.p,pose.p,mode));
      for(let i=1;i<sweep.length&&!blocked;i++){
        const a=sweep[i-1],b=sweep[i];if(a.distanceToSquared(b)<.000001)continue;
        const deck=visit?null:deckEdges[toFull(pose.index)];
        const width=deck?.span.width??terraceEdges[toFull(pose.index)]?.width;
        const outsideDeck=width!==undefined&&Math.abs(side)>width*.5-.18;
        blocked=outsideDeck||(!deck&&Math.abs(side)>.05&&mapped.leavesBank(a,b))||[.45,1.05].some(h=>Number.isFinite(obstruction(a.clone().setY(a.y+h),b.clone().setY(b.y+h),0,true)));
      }
      if(blocked){
        pose=old;walked=0;
        if(trip?.from!=null&&!returning)cancelTrip();
        else if(!visit){leadIn=null;clearTrip();}
      }else{distance=next;offset=side;}
    }
    const {index,p,tangent}=pose,chunk=Math.floor(index/16);
    if(!trip||!visit){
      for(const [i,g] of chunks)if(Math.abs(i-chunk)>2){scene.remove(g);g.dispose?.();chunks.delete(i);}
      for(let i=Math.max(0,chunk-2);i<=Math.min(Math.floor((points.length-2)/16),chunk+2);i++)if(!chunks.has(i))build(i);
    }
    // Zhongshan Rd on the recorded run. On the park loop prepare the
    // workshop corner, terminal envelope and waterfront paving before
    // the turns on Chenggong and Haibian Rd. Keep the original visibility
    // distances, including the smaller corridor batches in walkingCity.
    // The heart recording sees the lake bridge, banks and Panhua tiles
    // from both directions. Prepare them on their first approach; the
    // same queue remembers those finishes on the way back and after R13.
    const approach=run?p.z>700&&p.z<1575&&p.x>2000:
      !visit&&(!!heartRun||onParkRoute&&distance<1250);
    const street=(run||approach)?warm:null;
    // Street and deck finishes can enter view well ahead of the runner,
    // e.g. the Xinguang paving and the southeast end of Kaohsiung Bridge.
    mapped.update(p,street);structures.update(p,street);city?.center(p.x,p.z,approach?warm:null);
    warm?.step();
    // Northbound from Shidai the logistics frontage is visible across
    // the open tram corridor. Fade to the usual range on side streets.
    if(greenway){
      const along=(1620.405-p.z)*.94+(1513.922-p.x)*.341;
      const across=(p.x-1513.922)*.94-(p.z-1620.405)*.341;
      const lift=90*clamp(Math.min((along+80)/70,(310-along)/160,(70-Math.abs(across))/48),0,1);
      scene.fog.near=100+lift;scene.fog.far=280+lift;
    }
    // Cache the near shadow map between route cells. Camera pans and paused
    // frames reuse the static street shadows without a second geometry pass.
    updateSun(p);
    if(nearO1){
      const one=Math.abs(distance-joinOne)<29,two=total-distance<29;
      hamasen.offer(one?'run1':'run2',!!(trip||visit||leadIn)||!(one||two),mode);
    }
    if(move&&(walked||offset!==previousOffset)){
      facingSign=Math.sign(move);
      if(!drag)steering.follow();
    }
    // At an exterior stop face the entrance, never advance through it.
    const face=trip?.docked&&trip.face||(!free&&!returning&&facingSign>0&&distance>=total-.5&&visit?.lookAtDoor);
    const heading=steering.target??(face?Math.atan2(face.x-p.x,face.z-p.z):Math.atan2(tangent.x,tangent.z)-yaw+(facingSign<0?Math.PI:0));
    lastHeading=turnTowards(lastHeading,heading,dt);
    const hud=el('preview-position').dataset;
    hud.heading=lastHeading.toFixed(4);hud.side=offset.toFixed(3);
    const facing=new THREE.Vector3(Math.sin(lastHeading),0,Math.cos(lastHeading));
    const sole=restingContactY(mode);
    const streetFloor=station?.streetContact?.(p)??groundContact(index,p,tangent)??restroomApproachFloor(p.x,p.z);
    const streetOffset=streetFloor?(streetFloor.level-p.y-.14-sole)*streetFloor.weight:0;
    const groundOffset=visit?-sole:streetFloor?streetOffset:showcaseContact(p.x,p.z,sole);
    avatar.root.position.copy(p);avatar.root.position.y+=.14+visionContactAdjustment(p.x,p.z,mode,visionLandings[toFull(index)]?.(p))+groundOffset;avatar.root.rotation.y=lastHeading+Math.PI;avatar.root.visible=third;
    const step=free?Math.sign(move)*Math.hypot(walked,offset-previousOffset):
      walked&&travel!==stride?stride:walked;
    const walkingBike=mode==='bike'&&(visit||segments[toFull(index)]?.modes.bike.status==='dismount');
    const walkingHeight=walkingBike&&streetFloor?(sole-restingContactY('walk'))*streetFloor.weight:0;
    phase+=Math.abs(step);if(!paused)inStride=Math.abs(step)>.0001;avatar.pose(phase,inStride,walkingBike,walkingHeight);
    const gaze=lastHeading+look,forward=new THREE.Vector3(Math.sin(gaze),0,Math.cos(gaze));
    if(third){
      const target=p.clone().setY(p.y+(mode==='wheelchair'?1.12:1.32));
      const right=new THREE.Vector3(-forward.z,0,forward.x);
      // Centre the chase view over the narrow east-side paint. A
      // full shoulder offset peers through the colonnade or the trees.
      // The normal right shoulder touches the coloured shop shutters
      // going west and crosses the warehouse glass on the return. Taper
      // separately on the two sides of the parking area. The camera stays
      // centred from the warehouse to the arch and past the ferry.
      const shops=run&&!visit ? clamp((-p.x-1855)/16,0,1)*clamp((p.x+2015)/12,0,1)
        *clamp((25-Math.abs(p.z+995))/12,0,1) : 0;
      const warehouse=run&&!visit ? clamp((-p.x-2014)/10,0,1)*clamp((-p.z-950)/14,0,1) : 0;
      const market=Math.max(shops,warehouse*clamp((1264+p.z)/10,0,1));
      // Ease the camera back over the walker in both directions. The
      // side view at the Linhai shops would otherwise enter the pillars.
      const arcade=run&&!visit?clamp(((spurEnabled?mainStation(distance):distance)-run.linhaiAt+15)/15,0,1):0;
      // On the west walk the usual shoulder offset puts the camera beyond
      // the C6 glazing or the canal railing. Approach and leave gradually.
      const westWalk=run&&!visit&&Math.abs(p.x-1304.14-(p.z-1046.18)*.36)<8
        ?clamp((1370-p.z)/28,0,1)*clamp((p.z-963)/19,0,1):0;
      const corridor=run&&!visit&&Math.abs(p.x-930-p.z*.36)<23
        ?clamp((557-p.z)/27,0,1)*clamp((p.z-390)/20,0,1):0;
      // Ease the chase camera away from the trunks in both directions.
      const forecourt=heart&&!visit?clamp((-p.z-5119)/16,0,1):0;
      const longde=heart&&!visit?clamp((p.z+4929)/16,0,1)*clamp((-4847-p.z)/16,0,1):0;
      const grove=heart&&!visit?clamp((p.x-210)/35,0,1)*clamp((650-p.x)/45,0,1):0;
      // Stay within the opening when crossing the double doors in either direction.
      const lobby=visit?.portal?clamp((14-p.distanceTo(visit.portal))/6,0,1):0;
      const westAxis=greenway?.lanes&&!visit?clamp((1657-p.z)/18,0,1)*clamp((p.z-1295)/25,0,1)
        *clamp((28-Math.abs(p.x-1514-(p.z-1620)*.363))/11,0,1):0;
      // Keep the boom on the park walk while rounding the row of trees
      // near the literature museum. A full right shoulder clipped at 3554.5 m.
      const parkBend=parkStation&&!visit?clamp((24-Math.hypot(p.x-735,p.z+1716))/12,0,1):0;
      const shoulder=1.65-1.48*Math.max(market,arcade,westWalk,westAxis,corridor,forecourt,longde,grove,lobby,parkBend);
      camera.position.copy(target).addScaledVector(forward,-3.85).addScaledVector(right,shoulder);
      camera.position.y=target.y+1.18+pitch*2;
      const reset=!lastEye||lastEye.distanceToSquared(target)>25;
      if(reset){raisedView=false;raise=0;boom=4.5;}
      const drift=reset?null:target.clone().sub(lastEye);
      lastEye=target;
      const direct=obstruction(target,camera.position);
      if(direct<(raisedView?2.2:1.65)){
        const raised=target.clone().addScaledVector(forward,-1.55);raised.y+=2.65;
        raisedView=obstruction(target,raised)>direct+(raisedView?.12:.4);
      }else raisedView=false;
      // Contract immediately at a real obstacle. Ease back out after it,
      // rechecking the interpolated line rather than lerping through a wall.
      raise+=((raisedView?1:0)-raise)*(reset?1:1-Math.exp(-dt*8));
      if(raise>.001){
        const raised=target.clone().addScaledVector(forward,-1.55);raised.y+=2.65;
        camera.position.lerp(raised,raise);
      }
      const length=target.distanceTo(camera.position);
      const hit=raise>.001?obstruction(target,camera.position):direct;
      const limit=clamp(hit-.16,.04*length,length);
      let desired=length;
      // A quick about-turn beside the C6 fence can sweep the camera
      // into it in one frame. Probe only while turning, over the next
      // tenth of a second, and reduce the boom before reaching the post.
      const angle=heading-lastHeading;
      if(!reset&&dt>0&&Math.cos(angle)<.98&&raise<.01){
        const local=camera.position.clone().sub(target);
        const axis=new THREE.Vector3(0,1,0);
        let predicted=lastHeading;
        for(let i=1;i<=5;i++){
          predicted=turnTowards(predicted,heading,.02);
          const start=target.clone().addScaledVector(drift,.02*i/dt);
          const end=local.clone().applyAxisAngle(axis,predicted-lastHeading).add(start);
          const room=obstruction(start,end)-.16;
          desired=Math.min(desired,Math.max(length*.35,room));
        }
      }
      const easing=desired<boom?17:5;
      boom=Math.min(limit,boom+(desired-boom)*(1-Math.exp(-dt*easing)));
      camera.position.lerpVectors(target,camera.position,boom/length);
      camera.lookAt(target);
    }else{
      lastEye=null;camera.position.copy(p);camera.position.y+=MODES[walkingBike?'walk':mode].eye+.14+groundOffset+walkingHeight;
      const aim=camera.position.clone().add(forward);
      // Look up to the wayfinding sign only on the interior approach.
      const signLift=visit?.id==='dreammall'&&visit.portal&&facingSign>0
        ?.42*clamp((distance-total+3.6)/3.6,0,1):0;
      aim.y+=Math.tan(pitch-.055+signLift);
      camera.lookAt(aim);
    }
    skyDome.position.copy(p);ground.position.x=p.x;ground.position.z=p.z;grass.offset.set(p.x*90/620,-p.z*90/620);
    const toMap=visit?v=>[75+(v.x-p.x)*.8,55+(v.z-p.z)*.8]:flat;
    function drawPath(path,ink){
      mini.beginPath();path.forEach((v,i)=>mini[i?'lineTo':'moveTo'](...toMap(v)));mini.strokeStyle=ink;mini.lineWidth=1.8;mini.stroke();
    }
    mini.clearRect(0,0,150,110);
    if(visit)drawPath(returnPath.points,'#a9b4b0');
    drawPath(miniPath(),'#155a59');
    for(const point of mapStops){mini.beginPath();mini.arc(...toMap(point),2.3,0,Math.PI*2);mini.fillStyle='#fff';mini.fill();mini.stroke();}
    mini.save();mini.translate(...toMap(p));mini.rotate(Math.atan2(facing.z,facing.x));mini.beginPath();mini.moveTo(7,0);mini.lineTo(-4,-4);mini.lineTo(-4,4);mini.closePath();mini.fillStyle='#bd491c';mini.fill();mini.restore();
    const closest=nearest(p);

    if(spur)spur.disabled=Boolean(visit||trip)||Boolean(station?.active)||(spurEnabled&&distance>fullLengths[forkIndex]+.01&&distance<fullLengths[joinIndex]-.01);
    if(trip){drawTrip();if(trip.docked)services.atEntrance(trip.id,mode);}
    else if(!visit)services?.update(p,mode,closest,camera,reminders?
      gatesInReach(gates.get(points),distance,facingSign,mode,accessible):[]);
    hamasen?.expose(p,dt);
    if(station)station.updateStreetModel(p);
    metro?.update(p,mode,visit||trip||station?.active||leadIn,dt);
    shihjia?.updateStreetModel(p);
    if(visit){
      const status=el('preview-position');
      // The C9 walk is shared with the park route, so it comes from
      // nearbyWalks, not the GPX-specific stops. Reuse the same POI card.
      if(trip||run&&(visit.id==='terminal'||run.accesses.includes(visit))){
        services?.atEntrance(total-distance<4?visit.id:null,mode);
      }
      status.dataset.service=visit.id;status.dataset.serviceDistance=distance.toFixed(2);
      const at=heartRun&&spurEnabled?mainStation(returnPath.distance):returnPath.distance;
      status.dataset.distance=(heartRun?heartRun.progress(at):at).toFixed(2);
      status.textContent=(distance>=total-.02?visit.stop:visit.label)+' · 往回走可接回跑步路線';
      el('preview-access').textContent=visit.advice(mode);
      renderer.render(scene,camera);return;
    }
    const walkedMain=recorded&&spurEnabled?mainStation(distance):distance;
    const along=heartRun?heartRun.progress(walkedMain):walkedMain;
    const end=heartRun?.distanceM??(run?mainLengths.at(-1):total);
    const pct=along>=end-.01?100:Math.floor(Math.max(0,along-origin)/(end-origin)*100);
    const selected=byId.get(destination.value);
    const nearby=selected&&Math.abs(distance-(selected.branch||!spurEnabled?selected.d:fullStation(selected.d)))<(selected.id==='r9'?13:2)&&(!selected.branch||spurEnabled);
    if(selected&&!nearby)destination.value='';
    el('preview-position').dataset.distance=along.toFixed(2);
    const stationAt=run&&!spurEnabled?fullStation(distance):distance;
    const portal=station?.nearest?.(stationAt);
    const localWalk=walks.find(w=>!w.serviceOnly&&w.join.distanceToSquared(p)<34*34);
    const detour=run&&spurEnabled&&distance>forkDistance&&distance<fullLengths[joinIndex];
    const locationName=portal&&Math.abs(portal.at-stationAt)<24?'凱旋站 '+portal.exit+' 號出口附近':
      detour?'凱旋站・前鎮之星延伸':localWalk?localWalk.joinLabel+'附近':heartRun?.zones[toFull(index)]??run?.street(along)??streetAt?.(distance)??(closest.name+'附近');
    el('preview-position').textContent=(nearby?selected.label:heartRun&&spurEnabled&&distance>forkDistance&&distance<fullLengths[joinIndex]?'願景橋東側・過橋延伸':locationName)+' · '+pct+'%'+(heartRun?' · '+heartRun.kmAt(along)+' 公里':'');
    renderer.render(scene,camera);
  }
  cleanup=()=>{if(!active)return;active=false;cancelAnimationFrame(frame);observer.disconnect();controller.abort();keys.clear();metro?.dispose();station?.stop();(kaixuan??station)?.dispose();shihjia?.dispose();hamasen?.dispose();access.remove();arrows?.dispose();services?.dispose();for(const mesh of chunks.values())mesh.dispose?.();chunks.clear();sun.shadow.map?.dispose();avatar.dispose();city?.dispose();skyDome.geometry.dispose();skyDome.material.dispose();mapped.dispose();structures.dispose();paving.dispose();grass.dispose();box.dispose();guide.dispose();land.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cleanup();retry();},opt);
  let savedMetro;
  function leaveMetro(){
    if(!savedMetro)return;
    setMode(savedMetro.mode);
    ({look,pitch,yaw,facingSign}=savedMetro);savedMetro=null;
    for(const m of chunks.values())m.visible=guides.checked;
    lastHeading=null;services?.setVisiting(false);pause(false);focusStage();
  }
  if(!nearbyScene){
    try{
      const {connection,stationReturn,routeJoin}=await import('./metro-plan.js?v=dock1');
      const {metroController}=await import('./metro-visit.js?v=stream9');
      if(!active)return;
      // Measure proximity on this traversal of the recorded route, not
      // across a road. A detour walks back over the same GPX bends and
      // does not advance the main route's distance or change its heading.
      const links=new WeakMap();
      function stationLink(base,n,wheel){
        if(!links.has(points))links.set(points,new Map());
        const inbound=base.code==='R13'&&distance>forkDistance;
        const cache=links.get(points),key=base.code+'-'+n+'-'+wheel+'-'+inbound;
        if(!cache.has(key)){
          const approach=stationReturn(base,n,wheel,full,forkIndex,joinIndex,spurEnabled);
          const start=base.nodes[connection(base,approach.length?'1':n,wheel)];
          const link=heartRun&&base.code==='R13'?r13Attachment(base,n,start,heartRun,inbound):null;
          const street=link?.street??start;
          const anchor=approach.length?full[forkIndex]:base.anchors?.[n]||street;
          const target=new THREE.Vector3(anchor.x,0,anchor.z);
          const d=link?(spurEnabled?fullStation(link.d):link.d):nearestDistance(points,lengths,target);
          const foot=poseAt(d,0).p;
          // Trigger at this leg's turn off the route. The rest of the
          // R13 walk (including westKerb → fore4) is on the street graph,
          // not an extra straight-line gap across the forecourt.
          let extra=0,prev=street;
          for(const [x,z] of [...approach,[foot.x,foot.z]]){
            extra+=Math.hypot(x-prev.x,z-prev.z);prev={x,z};
          }
          cache.set(key,{approach,street,d,foot,extra});
        }
        return cache.get(key);
      }
      metro=metroController({home,stage,scene,mini,renderer,camera,terrain:land,sectionId,modeOf:()=>mode,redraw(){dirty=true;},
        focus(){pause(false);focusStage();look=pitch=0;},
        finish:leaveMetro,
        roadGap(base,n,wheel){
          // Offer the accessible detour at the branch, without pretending
          // that the other end of the detour is a nearby entrance.
          const {d,extra}=stationLink(base,n,wheel&&!base.accessibleJoin?.[n]);
          return Math.abs(d-distance)+extra;
        },
        street(p){
          station?.updateStreetModel(p);shihjia?.updateStreetModel(p);mapped.update(p);structures.update(p);city?.center(p.x,p.z);skyDome.position.copy(p);
          ground.position.x=p.x;ground.position.z=p.z;grass.offset.set(p.x*90/620,-p.z*90/620);
          updateSun(p);
        },
        begin(base,n,fromRoad){
          if(visit||trip||station?.active||leadIn){
            el('preview-access').textContent='請先結束目前的導覽，再選擇捷運站入口。';return;
          }
          const plan={...base,edges:[...base.edges],nodes:{...base.nodes}};
          const wheel=mode==='wheelchair'||mode==='cane';
          const joinN=routeJoin(base,n,wheel);
          if(!joinN)return;
          const {approach,street,d,foot}=stationLink(base,joinN,wheel);
          const outside=plan.nodes['street'+n];
          if(base.code==='R7')shihjia?.updateStreetModel(outside);
          if(base.code==='R9')station?.updateStreetModel(outside);
          // The explicit start selector is a stop jump, like preview-stop.
          // An on-foot detour instead starts and ends at the saved position.
          if(!fromRoad){relocate(d);destination.value='';}
          const p=poseAt(distance,offset).p;
          const trace=[...approach,[foot.x,foot.z]];
          if(fromRoad){
            const a=sample(d).index,b=sample(distance).index;
            for(let k=a;k!==b;k+=Math.sign(b-a)){
              const q=poseAt(lengths[k+(b>a?1:0)],0).p;trace.push([q.x,q.z]);
            }
            trace.push([p.x,p.z]);
          }
          function attach(start,vertices,prefix){
            let prev=start;
            for(const [i,[x,z]] of vertices.entries()){
              const q={x,y:.2,z,id:prefix+i,type:'street',name:'回到跑步路線'};
              const len=Math.hypot(prev.x-x,prev.z-z,prev.y-q.y);
              if(len<.01)continue;
              plan.nodes[q.id]=q;plan.edges.push({a:prev,b:q,width:2.6,kind:'street',length:len});prev=q;
            }
            return prev.id;
          }
          const join=attach(street,trace,'join'),returns=new Map();
          savedMetro={look,pitch,yaw,facingSign,mode};look=pitch=0;
          if(mode==='bike')setMode('walk');
          services?.setVisiting(true,base.code);arrows?.hide();if(nearO1)hamasen.offer(null,true);
          for(const m of chunks.values())m.visible=false;
          const at=recorded&&spurEnabled?mainStation(distance):distance;
          el('preview-position').dataset.distance=(heartRun?heartRun.progress(at):at).toFixed(2);
          return {plan,join,heading:fromRoad?lastHeading:undefined,rejoin(exit){
            const other=routeJoin(base,exit,wheel);
            if(!other||other===joinN||wheel&&base.accessibleJoin?.[joinN]===exit)return;
            if(!returns.has(other)){
              const link=stationLink(base,other,wheel);
              const end=attach(link.street,[...link.approach,[link.foot.x,link.foot.z]],'return'+other+'-');
              returns.set(other,{join:end,finish(){
                distance=link.d;offset=0;destination.value='';steering.reset();
              }});
            }
            return returns.get(other);
          }};
        }});
      if(originChoice?.value&&metro){
        const code=originChoice.value,base=metro.plans.find(p=>p.code===code);
        const {exit,park}=approaches[home][code];
        const {d}=stationLink(base,exit,false);
        // Outdoor park approaches already exceed 10 metres. At a roadside
        // portal include the actual approach bends of the preceding run.
        distance=park?d:Math.max(origin,d-12);
        setMode('walk');
        metro.walkIn(code,true);
      }else metro?.openDirect();
    }catch(error){console.error(error);el('preview-error').textContent='站內場景載入失敗，請重新整理。';}
  }
  if(o1Entry)startO1(o1Entry);
  else if(requestGuide==='kaixuan-exit-3'&&metro)metro.start('R6','3',false,'wc');
  else if(requestGuide)beginWalk(requestGuide);
  if(heartRun)warm.primeRiverBend(fixed);
  tick(performance.now());
 };
 return ()=>cleanup();
}
