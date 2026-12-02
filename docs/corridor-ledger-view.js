import {corridorAtlas} from './corridor-atlas-view.js';
const el=id=>document.getElementById(id);
const node=(name,text)=>{const n=document.createElement(name);if(text!==undefined)n.textContent=text;return n;};
const km=m=>(m/1000).toFixed(3);
const checkNames={unchecked:'尚未測試',partial:'只走過部分範圍',traversed:'加速連續移動通過',obstructed:'移動遇阻，後段另行檢視',previous:'已有較早場景版本的巡覽'};
const evidenceNames={directRecent:'有近期直接取景',directOlder:'有較舊直接取景',directUndated:'有直接取景，拍攝年月未明',side:'有附近側向觀察',insufficient:'此格缺少可對應的街景紀錄'};
const sceneNames={baseline:'已有基礎場景，細節待核',adjusted:'已按證據校正部分設施',issue:'有場景問題待修'};
try{
  const r=await fetch('corridor-ledger.json');if(!r.ok)throw Error('ledger');const {routes}=await r.json();
  const choice=el('route'),section=el('parent');
  for(const route of routes)choice.add(new Option(route.name,route.id));
  const requested=new URL(location.href).searchParams;
  if(routes.some(route=>route.id===requested.get('route')))choice.value=requested.get('route');
  let cursors;
  let videoIndex, atlasResume;
  async function showRecording(host,route,section){
    try{
      videoIndex??=fetch('corridor-videos/clips.json').then(r=>{if(!r.ok)throw Error();return r.json();});
      const index=await videoIndex;
      const clip=index.clips.find(c=>c.route===route&&(c.section===section||c.sections?.includes(section)));
      if(!clip||!host.isConnected)return;
      const details=node('details'),summary=node('summary','播放這段 3D 行進');
      details.append(summary);host.append(details);
      let video;
      details.addEventListener('toggle',()=>{
        if(!details.open){video?.pause();return;}
        if(video)return;
        video=node('video');video.controls=true;video.playsInline=true;video.preload='none';
        video.width=clip.canvas[0];video.height=clip.canvas[1];video.style.maxWidth='100%';video.style.height='auto';
        video.setAttribute('aria-label',clip.title+'，'+clip.perspective+clip.mode+'實錄');
        video.poster='corridor-videos/'+clip.poster;video.src='corridor-videos/'+clip.file;
        const caption=node('figcaption',clip.title+' · '+clip.direction+' '+km(clip.range[0])+' 至 '+km(clip.range[1])+' 公里。');
        const figure=node('figure');figure.append(video,caption);details.append(figure);
        const angle=clip.initialSideViewDegrees?' 鏡頭固定朝行進方向右前方 '+clip.initialSideViewDegrees+'°。':'';
        details.append(node('p',clip.perspective+' · '+clip.mode+' · '+(clip.speedFactor===1?'原速':clip.speedFactor+' 倍速度')+' · '+Math.round(clip.seconds)+' 秒 · 手機尺寸模擬。'+angle));
        const commit=clip.sourceCommit||index.sourceCommit;
        const file=node('a','開啟影片檔'),version=node('a','錄影版本 '+commit.slice(0,7));
        file.href=video.src;version.href='https://github.com/momooooal/kaohsiung-harbor-run/commit/'+commit;
        details.append(file,'　',version);
      });
    }catch{videoIndex=null;}
  }
  function streetWalks(route,group){
    const details=node('details');details.append(node('summary','連續街景看到了哪裡'));
    details.addEventListener('toggle',async()=>{
      if(!details.open||details.dataset.loaded)return;
      details.dataset.loaded='pending';
      try{
        cursors??=fetch('continuous-street-cursors.json').then(r=>{if(!r.ok)throw Error();return r.json();});
        const ledger=await cursors;
        details.querySelector('[role=status]')?.remove();
        const s=ledger.segments.find(s=>s.route===route.id&&s.segment===group&&s.version===route.version);
        if(!s){details.append(node('p','這個版本還沒有連續街景紀錄。'));return;}
        const ranges=a=>a.length?a.map(([a,b])=>a+'–'+b+' 公尺').join('、'):'無';
        details.append(node('p','以下公尺數從本段起點算起。'));
        if (['S05','S09','S10','S36'].includes(group)) {
          const supplement=node('p'),link=node('a');
          if(group==='S36'){
            supplement.append('民生二路另外從側車道順行、逆行及南側巷內補看。');
            link.textContent='查看 2024 年 4 月及 10 月的取景位置';link.href='minsheng-corner-panorama.json';
          }else{
            supplement.append(group==='S05'?'東側三個街口可辨認行穿線、短柱及轉角，街景尚未連續走通路外人行帶。':'向旅運中心南側前進的十四個全景均攝於 2011 年 6 月。現今平台與地面之間的接線仍待確認。');
            link.textContent='查看街口、旅運中心及鄰近位置的補查';link.href='chenggong-terminal-side-views.json';
          }
          supplement.append(' ',link);details.append(supplement);
        }
        for(const [label,spans] of [['有相鄰直接取景',s.directCameraIntervalsM],['有附近道路側向取景',s.sideCameraIntervalsM],['尚缺連續直接取景',s.stillWithoutContinuousDirectObservationsM]]){
          details.append(node('p',label+'　'+ranges(spans)));
        }
        for(const a of s.attempts){
          const p=node('p',a.date+' · '+(a.direction<0?'逆向':'順向')+'　'+a.stop+'。');
          if(a.last?.link){const link=node('a',(a.last.captureMonth||'拍攝年月未確認')+' · 回到 '+a.last.localM+' 公尺取景位置');link.href=a.last.link;p.append(link);}
          details.append(p);
        }
        details.dataset.loaded='yes';
      }catch{
        cursors=null;delete details.dataset.loaded;
        if(!details.querySelector('[role=status]')){const p=node('p','街景紀錄暫時無法載入，收合後可重試。');p.setAttribute('role','status');details.append(p);}
      }
    });
    return details;
  }
  function draw(){
    const route=routes.find(row=>row.id===choice.value),group=section.value;
    const cells=route.cells.filter(c=>c.parent===group),check=route.checks[group];
    el('status').textContent='地理折線 '+km(route.metres)+' 公里，3D 行進線 '+km(route.actorMetres)+' 公里。本段有 '+cells.length+' 格。';
    const corrected=cells.filter(c=>c.scene==='adjusted').length;
    const forward=cells.filter(c=>c.forward==='traversed').length;
    const reverse=cells.filter(c=>c.reverse==='traversed').length;
    el('coverage').textContent='本段有 '+corrected+' 格已依證據校正局部場景。'+(route.tour?(route.tour.current?'本版':'上一版')+'人物完整走過的格數為順向 '+forward+' 格、逆向 '+reverse+' 格。':'本段尚無雙向巡覽紀錄。');
    el('issue').textContent='待確認事項：'+check.issues.join('。');
    const sceneStarts={
      S05:'chenggong-frontage', S07:'exhibition-park', S08:'exhibition-marina', S11:'whale-crossings', S14:'dolphin-deck', S16:'dayi-park-bend',
      S20:'penglai-footway', S21:'guyuan-corner', S22:'binhai-docks', S23:'binhai-stop', S24:'linhai-school',
      S26:'library-boulevard', S30:'whale-central', S33:'kaohsiung-bridge', S34:'shizhong', S36:'minsheng-west-corner', S37:'minsheng-arcades',
      S39:'central-park-lake', S41:'urban-spotlight', S43:'siwei-junction', S46:'xinguang-shops', S51:'west-lake-shore', S52:'west-lake-stairs',
      S54:'lake-crossing', S57:'longgu-bank', S59:'panhua-playground', S61:'wanying-bank', S64:'vision-bridge',
      S67:'tongmeng-bridgefront', S71:'panhua-playground-return', S73:'tongmeng-river-bend', S79:'west-lake-shore'
    };
    const visit=el('visit');visit.replaceChildren();
    if(sceneStarts[group]){
      const link=node('a','從這一段開啟 3D 探索');
      link.href='../#/explore/run/'+route.id+'/from/'+sceneStarts[group];visit.append(link);
    }
    const otherStarts={
      S05:[['chenggong-ballpark-side','經貿園區站北側街口'],['dreammall-track','夢時代輕軌旁'],['chenggong-logistics','台糖物流園區前'],['xinguang-gym-forecourt','新光路總館前廣場（支線）'],['gym','泓荒之力支線折返處']],
      S11:[['whale-roofs','鯨魚館草坡外階旁']],
      S30:[['whale-roofs-central','鯨魚館草坡外階旁']],
      S73:[['panhua-bank-steps','盤花公園南岸高低步道']]
    };
    for(const [id,name] of otherStarts[group]||[]){
      const link=node('a','從'+name+'出發');
      link.href='../#/explore/run/'+route.id+'/from/'+id;visit.append('　',link);
    }
    if(group==='S05'){
      const link=node('a','查看經貿園區站與棒球場（原線在車道內）');
      link.href='../#/explore/run/harbor-108/from/chenggong-c6';visit.append('　',link);
    }
    const runs=el('runs');runs.querySelector('video')?.pause();runs.replaceChildren();
    runs.append(corridorAtlas(route,group,atlasResume,(next,resume)=>{
      section.value=next;atlasResume=resume;draw();saveSelection();
    }));
    atlasResume=null;
    if(route.id==='harbor-108'&&(group==='S01'||group==='S05')){
      const gym=group==='S05', extra=node('details');
      extra.append(node('summary',gym?'展覽館至泓荒之力的支線往返':'從獅甲站起點向後探索'));
      extra.append(node('p',gym?'從展覽館附近的分岔到健身房約 849 公尺，可原路返回。此段另計。':'從正式起點向後可探索約 84 公尺，抵達邊界後可轉向跑回起點。此段另計。'));
      const image=node('img');image.loading='lazy';image.src='corridor-scenes/optional-'+(gym?'gym-service':'station-boundary')+'.jpg';
      image.alt=gym?'手機尺寸實跑的支線折返處與服務選單':'從獅甲站逆向行至邊界後再往前走的實際畫面';
      const photos=node('a','查看前後路段連續畫面'),archive=node('a','下載兩段的 147 張巡覽畫面');
      photos.href='corridor-scenes/optional-harbor-sequences.jpg';archive.href='corridor-scenes/optional-harbor-frames.zip';
      const outlook=node('a','查看逐段街景、取景年月與待查入口');
      outlook.href='https://github.com/momooooal/kaohsiung-harbor-run/blob/main/docs/harbor-optional-paths.md';
      const figure=node('figure');figure.append(image);extra.append(figure,photos,'　',archive,'　',outlook);runs.append(extra);
      if(gym){
        const changes=node('a','比較新光路鋪面、總館前廣場與健身房門面');
        changes.href='corridor-scenes/gym-spur-paving-shopfront.webp';extra.append('　',changes);
      }
    }
    const recording=node('div');runs.append(recording);showRecording(recording,route.id,group);
    runs.append(streetWalks(route,group));
    const localChecks=route.sectionChecks?.filter(s=>s.parent===group)||[];
    for(const local of localChecks){
      const report=node('details');report.append(node('summary','這次修正後的往返與畫面比對'));
      if(local.historicalPassage)report.append(node('p',local.historicalPassage));
      for(const [key,label] of [['forward','順向'],['reverse','逆向']]){
        const {range,frames,blocked}=local[key];report.append(node('p',label+'從 '+km(range[0])+' 到 '+km(range[1])+' 公里，實際繪製 '+frames+' 幀。'+(blocked?'抵達限制邊界後停止。':'')));
      }
      report.append(node('p',local.limit));
      const locations={gate:'鼓波街牌樓',church:'鼓山長老教會',bus:'哈瑪星站公車候車處',heritage:'永光行（原高雄警察署）',louvres:'捷興二街口水平格柵',
        'c6-platform':'經貿園區站玻璃屏','c6-north':'由北往南回望車站','c6-field':'對街的棒球練習場','c6-bus':'球場邊的公車候車亭',
        'expo-west-junction':'遊戲場邊往海側','expo-west-garden':'回看中油海洋天堂','expo-west-round':'22 號碼頭圓形平台','expo-west-shore':'海側廣場與泊區','expo-west-north':'從展覽館入口回望'};
      for(const pair of [local.pair,...local.otherComparisons||[]]){
        let gallery=report;
        if(pair.location in locations){
          gallery=node('details');gallery.append(node('summary',locations[pair.location]));report.append(gallery);
        }
        for(const [index,file] of pair.files.entries()){
          const pic=node('figure'),caption=(index?'修改後':'修改前')+' · '+km(pair.actorM)+' 公里，面向 '+pair.bearing+'°。';
          const img=node('img');img.src=file;img.alt=caption;img.loading='lazy';pic.append(img,node('figcaption',caption));gallery.append(pic);
        }
      }
      runs.append(report);
    }
    if(route.tour){
      const d=node('details'),label=node('summary','這條路線的雙向巡覽結果');d.append(label);
      d.append(node('p','巡覽使用加速跑步，逐幀檢查人物能走到哪裡。遇到通行限制會先停下，再選點檢視後段。下列畫面可對照人物所在位置與街景差異。'));
      for(const [dir,name] of [['forward','順向'],['reverse','逆向']]){
        const t=route.tour[dir];if(!t)continue;
        d.append(node('p',name+'累計 '+km(t.metres)+' 公里，'+t.frames+' 個繪製幀，遇阻後另行選點 '+t.stops+' 次。'));
      }
      if(route.tour.current===false)d.append(node('p','此輪巡覽使用較早的場景版本。'));
      if(route.tour.sourceCommit){const line=node('p'),version=node('a','查看受測程式 '+route.tour.sourceCommit.slice(0,8));version.href='https://github.com/momooooal/kaohsiung-harbor-run/commit/'+route.tour.sourceCommit;line.append(version);d.append(line);}
      for(const frame of route.tour.frames||[]){
        const fig=node('figure'),location=route.checks[frame.parent]?.name||'沿途街段';
        const caption=km(frame.distance)+' 公里 · '+(frame.direction==='forward'?'順向':'逆向')+' · '+(frame.third?'第三':'第一')+'人稱 · '+location;
        const img=node('img');img.loading='lazy';img.src=frame.file;img.alt=caption;fig.append(img,node('figcaption',caption));d.append(fig);
      }
      runs.append(d);
    }
    const content=el('cells');content.replaceChildren();
    for(const c of cells){
      const d=node('details');d.append(node('summary',km(c.m[0])+'–'+km(c.m[1])+' 公里 · '+evidenceNames[c.street]));
      const dl=node('dl');
      const tourLabel=route.tour?.current===false?'上次巡覽的順向／逆向':'順向／逆向';
      for(const [k,v] of [['地理起訖',c.geo.map(p=>p.join(', ')).join(' → ')],['人物路線',km(c.actorM[0])+'–'+km(c.actorM[1])+' 公里'],['場景建置',sceneNames[c.scene]],[tourLabel,checkNames[c.forward]+'／'+checkNames[c.reverse]]]){
        dl.append(node('dt',k),node('dd',v));
      }
      d.append(dl);
      if(c.accessNote)d.append(node('p',c.accessNote));
      if(!c.accessNote&&localChecks.some(local=>['forward','reverse'].every(key=>{
          const r=local[key].range;return Math.min(...r)<=c.actorM[0]&&Math.max(...r)>=c.actorM[1];
        })))d.append(node('p','此格已在局部模型測試中以手機尺寸順向與逆向移動。'));
      for(const part of c.details||[]){
        const source=part.way&&(/^\d+(?:[、–-]\d+)*$/.test(part.way)?'OpenStreetMap '+part.way:part.way);
        d.append(node('p',part.part+(source?'（'+source+'）':'')));
      }
      for(const k of c.views){const p=route.views[k],a=node('a','查看街景'),line=node('p',(p.captured||'拍攝年月未確認')+' · '+p.seen+'　');a.href=p.link;line.append(a);d.append(line);}
      content.append(d);
    }
  }
  function selectRoute(preferred){
    const data=routes.find(row=>row.id===choice.value);section.replaceChildren();
    for(const [id,check] of Object.entries(data.checks))section.add(new Option(id+'　'+check.name,id));
    if(preferred&&Object.hasOwn(data.checks,preferred))section.value=preferred;
    draw();
  }
  function saveSelection(){const u=new URL(location.href);u.searchParams.set('route',choice.value);u.searchParams.set('section',section.value);history.replaceState(null,'',u);}
  choice.onchange=()=>{selectRoute();saveSelection();};section.onchange=()=>{draw();saveSelection();};selectRoute(requested.get('section'));
}catch{el('status').textContent='施工紀錄暫時無法載入，請重新整理。';}
