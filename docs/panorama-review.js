const get=id=>document.getElementById(id);
function el(tag,text){const item=document.createElement(tag);if(text!=null)item.textContent=text;return item;}
function link(label,url){const a=el('a',label);a.href=url;return a;}
function details(title){const d=el('details');d.append(el('summary',title));return d;}
function table(labels,rows){
  const wrap=el('div');wrap.className='table-wrap';
  const t=el('table'),head=t.createTHead().insertRow(),body=t.createTBody();
  for(const name of labels){const h=el('th',name);h.scope='col';head.append(h);}
  for(const row of rows){const tr=body.insertRow();for(const value of row)tr.insertCell().textContent=value;}
  wrap.append(t);return wrap;
}
const modes={run:'跑步',walk:'健走',bike:'腳踏車',wheelchair:'輪椅',cane:'拐杖／輔具'};
const status={conditional:'有條件通行',blocked:'需改道或確認通路',unverified:'尚未確認',dismount:'下車牽行',supported:'有證據支持可通行'};
const coords=p=>p?p.map(x=>x.toFixed(6)).join(', '):'未取得座標';
function photoLine(p,v){
  const li=el('li'),label=(p.viewerLabel||p.approach||v.role[0])+'（'+(p.captureMonth||'拍攝日期未確認')+'）';
  li.append(p.link?link(label,p.link):el('strong',p.approach||v.role[0]),' · '+v.type+'。'+p.seen);
  const meta=el('small',p.camera?'相機 '+coords(p.camera)+'，朝 '+Math.round(p.bearing)+'°。':'本次嘗試位置 '+coords(p.requested)+'。');
  if(p.pegmanRetry)meta.append(' 黃色小人重新取景'+(p.pegmanRetry.result==='成功'?'成功。':'仍未載入。'));
  if(p.revisitOf)meta.append(' 重新查看 #'+p.revisitOf+' 的歷史選單。');
  li.append(el('br'),meta);return li;
}
function segmentRow(s,d){
  const row=details(s.key+'　'+s.name);
  row.addEventListener('toggle',()=>{
    if(!row.open||row.dataset.ready)return;row.dataset.ready='true';
    row.append(el('p',s.summary),el('p','起訖座標 '+coords(s.from)+' → '+coords(s.to)));
    if(s.scene)row.append(el('p','本次場景調整了'+s.scene+'。'));
    const m=details('五種移動方式');for(const [id,info] of Object.entries(s.modes)){
      const p=el('p');p.append(el('strong',modes[id]+' · '+status[info.status]),el('br'),info.reason+' '+info.action);
      if(info.newAdvice?.length)p.append(el('br'),info.newAdvice.join(' '));m.append(p);
    }row.append(m);
    const obs=details('取景、補查與觀看方向（'+s.distinctPositions+' 個不同位置）');const list=el('ul');
    for(const v of s.observations)list.append(photoLine(d.photos[v.n],v));obs.append(list);
    const w=d.pegmanWalks[s.key];if(w){const p=el('p');p.append(el('strong','黃色小人實際操作'),el('br'),w.seen);
      for(const [field,name] of [['before','起始全景'],['after','操作後全景']]){const pt=w[field];if(pt?.link)p.append('　',link(name+'（'+(pt.date||'年月未明')+'）',pt.link));}
      if(!w.cameraPositionChanged)p.append(' 這次操作沒有辨認出不同的相機位置。');obs.append(p);}
    for(const attempt of d.repeatWalks?.[s.key]||[]){
      const p=el('p');p.append(el('strong','再次取景 · '+attempt.type),el('br'),attempt.seen);
      const entry=attempt.entered;if(entry)p.append('　',link('進入位置（'+(entry.captureMonth||'拍攝日期未確認')+'）',entry.link));
      const after=attempt.after;
      if(after){
        p.append('　',link('操作後視野（'+(after.captureMonth||'拍攝日期未確認')+'）',after.link),el('br'),
          coords(after.position)+'，朝 '+Math.round(after.bearing)+'°。');
        if(attempt.shifted)p.append(' 兩次全景相機位置相距約 '+attempt.distanceFromPreviousM+' 公尺。');
      }
      obs.append(p);
    }
    row.append(obs);
    const field=el('ul');for(const note of s.fieldCheck)field.append(el('li',note));
    row.append(el('h3','待確認'));
    if(s.flags.length)row.append(el('p',s.flags.join('。')+'。'));
    row.append(field);
    if(s.official.length){const refs=el('p');refs.className='refs';for(const r of s.official)refs.append(link('管理單位資料（'+(r.published||'未標發布日期')+'）',r.url),' ');row.append(refs);}
  });return row;
}
function display(d){
  const st=d.stats,total=st.total,all=st.allReviewed;
  get('status').textContent='共檢視 '+total.sections+' 個正式路段，其中 '+total.recentDirect+' 段有近三年的局部直接影像。全段能否連續通行，請看各段紀錄。';
  const values=s=>[s.sections,s.recentDirect,s.recentAdjacentOnly,s.sections-s.recentDirect-s.recentAdjacentOnly,s.olderDirectNoRecent,s.document,s.stillInsufficient,s.fieldMeasurement];
  const metrics=['段數','近期直接','近期僅側看','欠缺近期可辨影像','僅有較舊直接影像','另有管理單位資料','關鍵仍未拍清','需量測'];
  const totals=get('totals'),wide=table(['路線',...metrics],[...d.geometry.map(g=>[g.name,...values(st.routes[g.id])]),['合計',...values(total)]]);
  wide.classList.add('wide-coverage');
  const routeValues=d.geometry.map(g=>values(st.routes[g.id])),overall=values(total);
  const compact=table(['項目','主推薦線','中央公園線','願景橋線','合計'],metrics.map((label,i)=>[label,...routeValues.map(route=>route[i]),overall[i]]));
  compact.classList.add('compact-coverage');totals.append(wide,compact);
  const method=get('method');
  method.append(el('p','近期從 2023 年 12 月算起。按全景識別去重後，位置查詢及實際移動合計判讀 '+all.panoramas+' 張全景。其中 '+all.recent+' 張在近三年內，'+all.older+' 張較早，'+all.unknown+' 張拍攝年月不明。年月取自 Google Maps 畫面的「圖像拍攝日期」。'),
   el('p','逐點查詢含 '+st.searches+' 筆指定位置、方向或歷史版本，'+st.images+' 筆載入可判讀影像，'+st.failed+' 筆未取得畫面。來回、重選月份或轉向可能開到同一張。另在 '+st.pegmanOpened+' 段實際拖放黃色小人，'+total.shifted+' 段讀到移動前後不同的相機位置。走入店內、對岸或其他樓層的影像只保留為補查紀錄。'),
   el('p','前三類覆蓋互斥，按正式路段計算。直接影像須看得到所述環境且相機在折線約 15 公尺內；不同層級、對岸或側看另分。後四欄可重疊。「關鍵仍未拍清」指至少查過三個實際位置後，仍無近期局部直接影像，或指定入口、階梯旁路等關鍵問題仍未解決。「需量測」依交接清單中的具體尺寸、坡度、接縫或高差需求計數。'),
   el('p','另有歷史選單比實際載入影像更新的情形。紀錄保留選單月份及畫面月份。能開啟舊圖但不能載入較新版本時，沿用實際看到的舊圖。'));
  if(st.repeatSections)method.append(el('p','第一輪未讀到明確位移的 '+st.repeatSections+' 段，另從附近位置進入街景重走。其中 '+st.repeatShifted+' 段又取得相隔至少 3 公尺的不同全景。完整嘗試列在各段的「取景、補查與觀看方向」。相機可移動的範圍與實際可通行的步道分別判斷。'));
  const years=new Map();for(const [month,count] of Object.entries(all.months)){const [year,m]=month.split('-');if(!years.has(year))years.set(year,[]);years.get(year).push((m?Number(m)+' 月':'日期未明')+'（'+count+'）');}
  method.append(table(['拍攝年','拍攝月份（全景數）'],[...years].map(([y,ms])=>[y,ms.join('、')])));
  const r=get('route'),scope=get('scope');
  for(const g of d.geometry)r.add(new Option(g.name,g.id));
  const initialRoute=new URLSearchParams(location.search).get('route');
  if(d.geometry.some(g=>g.id===initialRoute))r.value=initialRoute;
  function render(){
    const rows=d.rows.filter(s=>(!r.value||s.route===r.value)&&({all:true,recent:s.recentDirect.length,near:!s.recentDirect.length&&s.recentAdjacent.length,none:!s.recentDirect.length&&!s.recentAdjacent.length,gap:s.insufficientAfterNearby,field:s.needsFieldMeasurement}[scope.value]));
    get('count').textContent=rows.length+' 個路段。展開可看觀察、取景連結與限制。';
    get('sections').replaceChildren(...rows.map(s=>segmentRow(s,d)));
  }
  r.addEventListener('change',render);scope.addEventListener('change',render);render();
  const scenes=[
    [14,'展覽館南側外牆','harbor-108','exhibition-south','區分靠牆硬鋪面與外側格磚，補上貼牆落水管。照片與場景面向相反，可轉身比對。'],
    [260,'旅運中心地面步道','harbor-108','terminal-walk','樹池位在靠軌一側。地面與車道坡道分開；穿越點兩端仍待確認。'],
    [98,'市中一路','central-52','shizhong','加入這個街段的雙黃線。圖卡的河東路與目前的車道中心線仍有差異。'],
    [158,'西湖景觀橋入口','heart-5','west-lake-landing','在同一座拱橋西端調整橋面起伏、斜欄杆與橋頭磚面。另一座較長的跨湖步橋保留獨立紀錄。'],
    [190,'願景橋','heart-5','vision-bridge','校正車道箭頭、拱架及西南側橋頭短柱。橋頭寬度與車道側分隔均為場景近似。'],
    ['ferry','濱海一路輪渡站前','harbor-108','ferry-approach','面向輪渡站時，兩條車道的白色箭頭都朝向身後。3D 同步調整了離站箭頭與車道分隔線。']
  ];
  for(const [n,name,id,spot,note] of scenes){
    const ref=n==='ferry'?d.repeatWalks?.S21?.find(a=>a.after)?.after:d.photos[n];
    if(!ref)continue;
    const fig=el('figure'),cap=el('figcaption'),img=el('img'),file='./panorama-figures/scene-'+n+'.jpg';
    img.src=file;img.alt=name+'的同位置修改前後畫面';img.loading='lazy';const zoom=link('',file);zoom.append(img);
    cap.append(el('strong',name),el('br'),note,'　',link('進入 3D','../#/explore/run/'+id+'/from/'+spot),' · ',link('查看參考街景（'+ref.captureMonth+'）',ref.link));
    if(n===190)cap.append(' · ',link('西南側橋頭（2026-06）',d.photos[413].link));
    if(n===260)cap.append(' · ',link('穿越指示（2026-03）',d.pegmanWalks.S29.after.link));
    fig.append(zoom,cap);get('figures').append(fig);
  }
  const mobile=details('手機寬度的實際 3D 畫面');
  mobile.append(el('p','使用桌面瀏覽器在 390 像素寬的視窗執行三條路線，切到第三人稱與拐杖模式後截取。'));
  const shots=el('div');shots.className='mobile-scenes';
  for(const route of d.geometry){
    const fig=el('figure'),img=el('img'),file='./panorama-figures/mobile-'+route.id+'.jpg';
    img.alt=route.name+'第三人稱畫面';img.loading='lazy';img.src=file;
    const zoom=link('',file);zoom.append(img);fig.append(zoom,el('figcaption',route.name));shots.append(fig);
  }
  mobile.append(shots);get('figures').append(mobile);
  const v=get('versions');
  v.append(el('p','程式比對基準 '+d.base+'。主線採用 harbor-12.jpg 的 12 公里圖卡。地理線依已採用座標計算。以有向相鄰座標和去回程所屬分段比對附件原線，舊 h05 由已採用的成功路連接取代；附件 68 段候選均未納入。'),
    table(['路線','已採用幾何 SHA-256'],d.geometry.map(g=>[g.id,g.version.slice(0,16)+'…'])));
  const opt=details('獅甲起點延伸與健身房支線');opt.append(el('p','兩段可由主線進入自由探索，單獨取景，不計入正式主線段數或圖卡里程。'));
  const ul=el('ul');for(const o of d.optional)ul.append(photoLine(d.photos[o.n],{role:[o.area],type:o.area}));opt.append(ul);v.append(opt);
}
try{
  const response=await fetch('./panorama-evidence.json');
  if(!response.ok)throw Error();
  display(await response.json());
}catch{
  get('status').textContent='未能讀取紀錄。';get('status').append(' ',link('重新載入',location.href),' · ',link('開啟逐筆資料','./panorama-evidence.json'));
}
