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
  function draw(){
    const route=routes.find(row=>row.id===choice.value),group=section.value;
    const cells=route.cells.filter(c=>c.parent===group),check=route.checks[group];
    el('status').textContent='地理折線 '+km(route.metres)+' 公里，3D 行進線 '+km(route.actorMetres)+' 公里。本段有 '+cells.length+' 格。';
    el('issue').textContent='待確認事項：'+check.issues.join('。');
    const runs=el('runs');runs.replaceChildren();
    const local=route.sectionChecks?.find(s=>s.parent===group);
    if(local){
      const report=node('details');report.append(node('summary','這次修正後的往返與畫面比對'));
      for(const [key,label] of [['forward','順向'],['reverse','逆向']]){
        const {range,frames,blocked}=local[key];report.append(node('p',label+'從 '+km(range[0])+' 到 '+km(range[1])+' 公里，實際繪製 '+frames+' 幀。'+(blocked?'抵達限制邊界後停止。':'')));
      }
      report.append(node('p',local.limit));
      for(const [index,file] of local.pair.files.entries()){
        const pic=node('figure'),caption=(index?'修改後':'修改前')+' · '+km(local.pair.actorM)+' 公里，面向 '+local.pair.bearing+'°。';
        const img=node('img');img.src=file;img.alt=caption;img.loading='lazy';pic.append(img,node('figcaption',caption));report.append(pic);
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
      for(const [k,v] of [['地理起訖',c.geo.map(p=>p.join(', ')).join(' → ')],['人物路線',km(c.actorM[0])+'–'+km(c.actorM[1])+' 公里'],['場景建置',sceneNames[c.scene]],['順向／逆向',checkNames[c.forward]+'／'+checkNames[c.reverse]]]){
        dl.append(node('dt',k),node('dd',v));
      }
      d.append(dl);
      if(local){
        const tested=['forward','reverse'].every(key=>{
          const r=local[key].range;return Math.min(...r)<=c.actorM[0]&&Math.max(...r)>=c.actorM[1];
        });
        if(tested)d.append(node('p',local.checked+' 模型更新後，此格手機尺寸順向與逆向皆實際走過。'));
      }
      for(const part of c.details||[])d.append(node('p',part.part+(part.way?'（OpenStreetMap '+part.way+'）':'')));
      for(const k of c.views){const p=route.views[k],a=node('a','查看街景'),line=node('p',(p.captured||'拍攝年月未確認')+' · '+p.seen+'　');a.href=p.link;line.append(a);d.append(line);}
      content.append(d);
    }
  }
  function selectRoute(){
    const data=routes.find(row=>row.id===choice.value);section.replaceChildren();
    for(const [id,check] of Object.entries(data.checks))section.add(new Option(id+'　'+check.name,id));
    draw();
  }
  choice.onchange=selectRoute;section.onchange=draw;selectRoute();
}catch{el('status').textContent='施工紀錄暫時無法載入，請重新整理。';}
