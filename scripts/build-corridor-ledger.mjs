import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {mainLegs, edgeKey} from '../js/mobility.js';
import {c6Access} from '../data/chenggong-c6-access.js';
import {previewCourse} from '../js/preview-course.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {bindRouteDecks} from '../js/route-decks.js';
import offsets from '../data/preview-clearance.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'));
const panorama=read('docs/panorama-evidence.json'), data=read('data/recommendations.json');
const optional=name=>fs.existsSync(path.join(root,name))?read(name):null;
const walks=optional('docs/continuous-street-review.json')?.chains||[];
const tours=optional('docs/corridor-tour.json')?.routes||[];
const sectionChecks=optional('docs/corridor-section-checks.json')?.checks||[];
// Use the same local Three.js and point operations as the browser.
const scope=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,'assets/three.min.js'),'utf8'),scope);
const V=scope.THREE.Vector3;
const project=([y,x])=>new V((x-120.29)*102820,0,(22.61-y)*110750);
const digest=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex');
const fixed=(n,k=2)=>Number(n.toFixed(k)), ll=(a,b,t)=>a.map((n,i)=>fixed(n+(b[i]-n)*t,7));
const xz=p=>[fixed(p.x),fixed(p.z)];
function actorAt(lane,d){
  const {main,mainLengths}=lane;
  let lo=0,hi=main.length-1;
  while(lo+1<hi){const mid=(lo+hi)>>1;if(mainLengths[mid]<=d)lo=mid;else hi=mid;}
  return main[lo].clone().lerp(main[hi],Math.min(1,Math.max(0,(d-mainLengths[lo])/(mainLengths[hi]-mainLengths[lo]))));
}
function nearest(p,a,b){
  const delta=b.clone().sub(a),rel=p.clone().sub(a);
  const t=Math.min(1,Math.max(0,delta.dot(rel)/(delta.lengthSq()||1)));
  return p.distanceTo(a.clone().addScaledVector(delta,t));
}
function photosFor(row){
  const accepted=new Map();
  for(const o of row.observations){
    const p=panorama.photos[o.n];if(!p.pano||!p.camera||!['局部直接','側面可見部分'].includes(o.type))continue;
    const kind=o.type==='側面可見部分'?'side':!p.captureMonth?'directUndated':p.withinThreeYears?'directRecent':'directOlder';
    const key=p.pano+'|'+kind;if(!accepted.has(key))accepted.set(key,{n:o.n,p:project(p.camera),kind});
  }
  for(const chain of walks.filter(w=>w.route===row.route&&w.version===row.geometryVersion)){
    for(const s of chain.steps){
      // The first two northbound road cameras in this sequence precede the
      // westward turn that starts S23. Their side views show the S22 dock row.
      const target=chain.id==='steady-S23'&&['--rFOUYmFGGk80pPsxFIfg','nSbqc05ybRg9NHEXbmf_ig'].includes(s.pano)?'S22':s.segment;
      if(target!==row.key||!s.camera||!['direct','side'].includes(s.view))continue;
      const kind=s.view==='side'?'side':!s.captured?'directUndated':s.withinThreeYears?'directRecent':'directOlder';
      accepted.set(s.pano+'|'+kind,{n:chain.id+'#'+s.index,p:project(s.camera),kind,ref:{camera:s.camera,heading:s.headingFRBL[0],captured:s.captured,checked:chain.checked,pano:s.pano,link:s.link,seen:s.seen}});
    }
  }
  return [...accepted.values()];
}
function tested(cells,tour,limit){
  if(!tour)return;
  const matches=Object.entries(tour.sources).every(([file,hash])=>fs.existsSync(path.join(root,file))&&createHash('sha256').update(fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r\n','\n')).digest('hex')===hash);
  const summary={checked:tour.checked,sourceCommit:tour.sourceCommit,current:matches,frames:tour.frames};
  for(const name of ['forward','reverse']){
    const r=tour[name];if(!r)continue;
    const norm=([a,b])=>[Math.max(0,Math.min(a,b)),Math.min(limit,Math.max(a,b))];
    const runs=r.walked.map(norm),stops=r.gaps.map(s=>norm(s.range));
    const overlap=([a,b],[c,d])=>Math.max(0,Math.min(b,d)-Math.max(a,c));
    for(const c of cells){
      const [x,y]=c.actorM,span=y-x;
      const walked=runs.reduce((n,range)=>n+overlap(range,[x,y]),0);
      const interrupted=stops.some(range=>overlap(range,[x,y])>.025);
      c[name]=interrupted?'obstructed':walked>=span-.015?'traversed':walked>.015?'partial':'unchecked';
    }
    summary[name]={metres:fixed(runs.reduce((n,[a,b])=>n+b-a,0)),frames:r.frames,stops:r.gaps.length};
  }
  return summary;
}
const allPhysical=new Map();
function build(g){
  const route=data.routes.find(r=>r.variantId===g.id),course=previewCourse(route),legs=mainLegs(route);
  assert.equal(digest(legs.map(l=>l.coordinates)),g.version,'Adopted geometry changed. Reconcile the panorama audit first.');
  const harbor=course.fork!==undefined,clearanceVersion=digest(harbor?[course.coordinates]:route.geometry.map(l=>l.coordinates));
  const clearance=offsets[g.id]?.geometry===clearanceVersion&&offsets[g.id].edges;
  const lane=assemblePreviewLane(course,g.id,project,clearance);
  const decks=bindRouteDecks(course.coordinates,project,lane.rawIndices,lane.laneIndices);
  const laneIndex=i=>lane.laneIndices[lane.rawIndices[i]];
  const rawIds=course.coordinates.map((_,i)=>i).filter(i=>!harbor||i>=course.start&&(i<=course.fork||i>course.join));
  const formal=legs.flatMap(l=>l.coordinates),legIds=legs.flatMap(l=>l.coordinates.map(()=>l.segmentId));
  assert.deepEqual(rawIds.map(i=>course.coordinates[i]),formal);
  function actorChain(i){
    let j=laneIndex(rawIds[i]);if(harbor&&rawIds[i]>course.join)j-=lane.joinIndex-lane.forkIndex;
    return lane.mainLengths[j];
  }
  const rows=panorama.rows.filter(r=>r.route===g.id), parents=new Map(),evidence=new Map();
  for(const row of rows){
    evidence.set(row.key,photosFor(row));
    for(let i=1;i<row.line.length;i++){
      const k=edgeKey(row.line[i-1],row.line[i],row.geometryLeg);
      if(!parents.has(k))parents.set(k,[]);parents.get(k).push(row);
    }
  }
  const physical=new Map(),cells=[],refs={},parentStarts=new Map();let length=0;
  for(let i=1;i<formal.length;i++){
    const a=formal[i-1],b=formal[i],pa=project(a),pb=project(b),metres=pa.distanceTo(pb);if(metres<.001)continue;
    const parent=parents.get(edgeKey(a,b,legIds[i]))?.shift();
    assert(parent,'No directed parent for '+JSON.stringify([g.id,i,a,b]));
    if(!parentStarts.has(parent.key))parentStarts.set(parent.key,length);
    const undirected=JSON.stringify([a,b].sort((u,v)=>u[0]-v[0]||u[1]-v[1]));
    allPhysical.set(undirected,metres);physical.set(undirected,metres);
    const start=actorChain(i-1),end=actorChain(i),deck=decks[laneIndex(rawIds[i])-1];
    const steps=Math.max(1,Math.ceil(Math.max(end-start,metres)/25)),cuts=new Set([0,1]);
    for(let j=1;j<steps;j++)cuts.add(j/steps);
    // Split again near mapped bends and the actual ends of parent access/bridge sections.
    const sensitive=/路口|銜接|入口|穿越|橋頭|坡|階梯|支段|短支|折返|鋪面/.test(parent.name);
    const bendAt=j=>{
      if(j<=0||j>=formal.length-1)return false;
      const p=project(formal[j]),v=p.clone().sub(project(formal[j-1])),w=project(formal[j+1]).sub(p);
      return v.lengthSq()>.05&&w.lengthSq()>.05&&v.angleTo(w)>Math.PI/6;
    };
    if(metres>=12){
      if(bendAt(i-1)||sensitive&&JSON.stringify(a)===JSON.stringify(parent.from))cuts.add(5/metres);
      if(bendAt(i)||sensitive&&JSON.stringify(b)===JSON.stringify(parent.to))cuts.add(1-5/metres);
    }
    const fractions=[...cuts].sort((u,v)=>u-v);
    for(let j=1;j<fractions.length;j++){
      const t=fractions[j-1],u=fractions[j],x=start+(end-start)*t,y=start+(end-start)*u;
      const p0=pa.clone().lerp(pb,t),p1=pa.clone().lerp(pb,u);
      const observed=evidence.get(parent.key).filter(c=>nearest(c.p,p0,p1)<=(c.kind==='side'?28:12));
      // Only record an existing, correctly classified observation local to this cell.
      // A camera on an adjacent block cannot supply evidence for the entire span.
      const ranked=['directRecent','directOlder','directUndated','side'];
      observed.sort((a,b)=>ranked.indexOf(a.kind)-ranked.indexOf(b.kind)||nearest(a.p,p0,p1)-nearest(b.p,p0,p1));
      const status=observed[0]?.kind??'insufficient';
      const closest=observed.filter(v=>v.kind===status).slice(0,3),chosen=closest.map(v=>v.n);
      const details=[];
      if(deck){
        const part=deck.span.id==='1016085105'?'高雄橋車道、人行帶、側梁和臨水欄杆；機動車道上的原折返停止導行':
          deck.span.id==='71001367'?'西湖長橋的木面、側欄與角色高度':'海豚步道的橋面、側欄與角色高度';
        details.push({part,way:deck.span.id});
      }
      if(parent.key==='S06'&&closest.some(v=>v.ref?.seen?.includes('服務門')||v.ref?.seen?.includes('雙門')))details.push({part:'長牆基座的雙扇服務門與支撐'});
      const localStart=length+t*metres-parentStarts.get(parent.key),localEnd=length+u*metres-parentStarts.get(parent.key);
      if(parent.key==='S07'&&localEnd>7.7)details.push({part:'中油海洋天堂遊戲區的黑色安全鋪面、圓塔與滑梯；草格線與現況遊戲場邊界待核對',way:'823309613；街景 18、19；國土測繪中心正射影像'});
      if(parent.key==='S08'&&localStart<157){
        details.push({part:localStart<85?'22號碼頭圓形架高露台、陸域廣場、臨水白欄與海側步道':'南北泊區、碼頭錨泊支棧與展覽館西入口前草坪；角色留在陸上',way:'427358204、1136363107、823309599；街景 21；國土測繪中心正射影像'});
      }
      if(parent.key==='S05'){
        if(localEnd>578&&localStart<617)details.push({part:'時代大道、地面道口，以及路口南側夢時代站的側式月台與站棚',way:'427358216、427358217、1056803916、1056803917'});
        if(localEnd>613&&localStart<811)details.push({part:'開敞用地與成功路之間的輕軌雙線、草軌、路側綠帶，東側為停車場',way:'1559431696、1559431698；國土測繪中心正射影像'});
        if(localEnd>807&&localStart<898)details.push({part:'成功物流園區前的過軌接點、退縮門崗、玻璃圓塔與兩翼立面',way:'205022437、1268733641；台糖園區照片'});
        if(localEnd>1225&&localStart<1374)details.push({part:'經貿園區站的兩個側式月台、玻璃屏與軌道，對街為棒球場紅土內野、網欄與公車候車亭',way:'292137712、427358210、427358215、1056803918、1056803919；街景 closeout-chenggong-mid'});
        if(localEnd>1404&&localStart<1464)details.push({part:'兩組街屋的紅棕色柱廊與退縮店面，中間保留巷口',way:'292515484 · 246576624'});
        if(localEnd>1720&&localStart<1838)details.push({part:'中鋼總部四個轉折樓體、菱格帷幕與臨路前庭',way:'198038582'});
      }
      if(parent.key==='S24'){
        for(const [from,to,part,way] of [
          [19.6,537.2,'臨海二路車道路面、跨街線與分段標線；行進線所在街側仍待核對','232769121、232769117、249154068、211139350'],
          [73.4,207.3,'鼓山國小沿街樹蔭與矮牆、校門開口及後方校舍','66069776、310010753、1388408941'],
          [220.5,238.5,'鼓波街南巷牌樓及街口留空','232769121'],
          [269.5,285,'鼓山教會退縮門廊及路側紅磚立面','310011039'],
          [395,465,'哈瑪星站公車棚、前庭分段樹籬；對街原警察署及南側郵局','node/2470169306、310227406、310010935'],
          [505,531.6,'臨海一路至捷興二街南側的水平格柵與深色玻璃立面','211139350']
        ])if(localEnd>from&&localStart<to)details.push({part,way});
      }
      if(parent.key==='S26'){
        if(localEnd>52.3&&localStart<99)details.push({part:'總館前庭石鋪面、臨街花台，以及側車道對面的樹籬分隔帶',way:'way/110041387 · way/28567451'});
        if(localEnd>99&&localStart<149)details.push({part:'新光路橫向穿越線分止於等候島，藍頂候車棚、樹列缺口與設備箱各有位置',way:'node/3470829696 · way/1251524286'});
        if(localEnd>149&&localStart<249.2)details.push({part:'西側街廓的主、側車道和分段樹籬；工地出入位置留缺口',way:'way/28567451 · way/28567623'});
      }
      if(parent.key==='S22'&&localEnd>405&&localStart<447.3){
        details.push({part:'港側自行車停放架、服務資訊牌與紅磚帶；對街騎樓另行定位',way:'node/8270288867 · way/25356220'});
      }
      if(parent.key==='S23'&&localEnd>0&&localStart<51){
        details.push({part:'隧道口公車站紅色拱棚、座椅和通告板，兩端保留停車場出入口',way:'way/1388687894 · way/1388687893 · way/775991494'});
      }
      if(parent.key==='S33'&&Math.min(p0.x,p1.x)<=115&&Math.max(p0.x,p1.x)>=78&&Math.min(p0.z,p1.z)<=-1163&&Math.max(p0.z,p1.z)>=-1199){
        details.push({part:'高雄橋東端的行人斑馬紋、自行車穿越邊線及路側號誌',way:'way/1019760720 · way/1019915754'});
      }
      if(parent.key==='S11'||parent.key==='S30'){
        // Both routes follow the same northern trackside alignment. S30 starts
        // at a different location, so register against the actual positions.
        const z=(p0.z+p1.z)/2;
        const x=(p0.x+p1.x)/2;
        if(z>=-712&&z<=-660&&Math.abs(x-(278.8+(-z-660.8)*.485))<4){
          details.push({part:'臨軌步道西側北三座鯨魚館，草坡屋面和北側外階向西升高'});
        }
        if(z>=-557.4&&z<=-440.5&&Math.abs((p0.x+p1.x)/2-(173+(-z-440)*.47))<5){
          details.push({part:'軌道側六角鋪面、西側停車場與平台分界、分設的木板道口',way:'way/597011577 · way/782670998 · way/782671000'});
        }
        if(parent.key==='S11'&&localEnd>459.1&&localStart<526.7)details.push({part:'軌道側六角鋪面與西側白欄；沿水步道另行定位'});
      }
      if(parent.key==='S16'&&localEnd>19.5&&localStart<221.3){
        details.push({part:'高架旁的公園彎道、六角磚、路側斜紋、柱腳花台，以及兩處樹蔭間的開放草坪',way:'way/894199893 · way/224343173 · way/435657353'});
      }
      if(parent.key==='S20'){
        if(localEnd>75&&localStart<266.9)details.push({part:'蓬萊區窄瀝青步道、黃色虛線，以及軌道、候車棚與停車場之間的分隔',way:'526535896、753276573'});
        if(localEnd>279.9&&localStart<351)details.push({part:'駁遊路轉入一般道路，雙黃線與人行段在路口分開'});
      }
      if(parent.key==='S34'&&localEnd>210.7&&localStart<234.8){
        details.push({part:'光復二街口的路幅、路側號誌、停止線及綠帶，兩側人行銜接仍待確認',way:'way/267234705 · way/1342652631–1342652633'});
      }
      if(parent.key==='S21'&&(localStart+localEnd)/2>123.4&&(localStart+localEnd)/2<155.3){
        details.push({part:'鼓元街西南角退縮的街屋、灰色小磁磚和白圓柱，可從鼓山一路兩個方向看見',way:'way/60881241 · way/205152895'});
      }
      if(parent.key==='S36'&&(localStart+localEnd)/2>=4&&(localStart+localEnd)/2<=50){
        details.push({part:'民生二路南側巷口的短柱、樹地邊緣與鋪面前場。人行銜接的淨寬及高差未量測',way:'way/1337646433 · way/1337646434 · way/215078054'});
      }
      if(parent.key==='S37'&&localEnd>3.2&&localStart<87.9){
        details.push({part:'民生二路南側騎樓、柱列和花台；北側綠島隔開側車道與主車道',way:'way/28553150 · way/909621616 · way/380341048'});
      }
      if(parent.key==='S39'&&localEnd>22.5&&localStart<107.4){
        if(localStart<41)details.push({part:'景觀湖北側分岔的樹蔭'});
        if(localEnd>41)details.push({part:'景觀湖岸、湖心島、岸植與對面的彩虹大橋',way:'relation/17059403 · way/617203425'});
      }
      if(parent.key==='S41'){
        if(localEnd>149&&localStart<182)details.push({part:'五福路側狹長植栽帶的三支城市光廊燈柱',way:'兩個 2026-06 五福路相機交會；園內鋪面未查明'});
        if(localEnd>184&&localStart<244)details.push({part:'公園側兩組候車亭、四面公告框及中間開口',way:'way/1335860851 · node/1305101359 · way/1571285585'});
      }
      if(parent.key==='S46'){
        if(localEnd>16&&localStart<91.7)details.push({part:'新光路南側店面、捲門與退縮門廊，米灰花磚、路樹之間的車格和西端轉角',way:'way/1257068167 · way/229155785 · way/229155787'});
        if(localEnd>103.5&&localStart<202)details.push({part:'過街後的灰色鋪面、深色石材帶、分段花台和退縮大樓的近街首層',way:'way/1257068165 · way/434885024'});
      }
      if(parent.key==='S50'&&localEnd>103&&localStart<150||parent.key==='S80'&&localEnd>1&&localStart<48){
        details.push({part:'博愛橋西側的混凝土矮緣、方柱與水平金屬欄；南北橋頭開口',way:'1093723500'});
      }
      if(parent.key==='S51'||parent.key==='S79'){
        const shoreStart=parent.key==='S79'?localStart:79.8-localEnd;
        const shoreEnd=parent.key==='S79'?localEnd:79.8-localStart;
        if(shoreStart<49.8&&shoreEnd>9.1)details.push({part:'西湖低岸深灰步道、淺色石緣，北側湖岸短欄與塊石、南側草坡與矮燈柱',way:'way/753276554'});
        if(shoreStart<79.8&&shoreEnd>70.8)details.push({part:'博愛橋頭方磚與立式牌；南側景觀橋另有實腹梁、橋墩。兩期街景之間約 21 公尺的鋪面轉換位置未明',way:'way/753276554 · way/71001369'});
      }
      if(parent.key==='S52'||parent.key==='S78'){
        details.push({part:'西湖花台旁兩段階梯、中段平台及矮擋牆，人物隨踏面升降；旁路尚未證實可通行',way:'914568045'});
      }
      if(parent.key==='S54'||parent.key==='S76'){
        const from=parent.key==='S54'?localStart:115.1-localEnd;
        const to=parent.key==='S54'?localEnd:115.1-localStart;
        if(to>25&&from<62.3)details.push({part:'西湖跨湖長木橋南側的下層觀景區、兩端下梯、紅褐棚面與淺色支柱；今日開放情形未確認',way:'way/71001367 · way/914568046 · way/1093723499'});
        if(to>108)details.push({part:'西端欄杆在橋面邊線收尾，落地後轉入岸邊園路',way:'way/1093723499'});
      }
      if(parent.key==='S67'&&localEnd>136&&localStart<366){
        details.push({part:'同盟三路實際分隔島上的棕櫚，河岸鋪面仍待查',way:'751873650–751873652'});
      }
      if(parent.key==='S67'&&(localStart+localEnd)/2>=18.41&&(localStart+localEnd)/2<=85.80){
        details.push({part:'願景橋東側同盟三路的拱窗門廳、退縮塔樓、玻璃街角及球館山牆；隔路側看的人行入口未量測',way:'way/374649197 · way/1232427015 · way/374649167'});
      }
      if(parent.key==='S60'||parent.key==='S70'){
        details.push({part:'藝術櫥窗的紅磚色平頂、退縮玻璃外牆及四角支柱，入口淨寬未量測',way:'1274634217'});
      }
      if(['S61','S69'].includes(parent.key)){
        const west=Math.min(p0.x,p1.x),east=Math.max(p0.x,p1.x);
        if(east>250&&west<501)details.push({part:'從河岸看向同盟路的西區樹蔭與開敞處，樹冠成群分布；岸邊護欄和高差待現查'});
        if(east>361&&west<414)details.push({part:'陸側萬應公祠的綠色翹簷、紅色小祠與兩側白柱棚',way:'node/2937042664'});
      }
      if(parent.key==='S59'&&localEnd>108&&localStart<154||parent.key==='S71'&&localEnd>15&&localStart<61){
        details.push({part:'從河岸往園內看，親子遊戲區的粉色飄帶座椅、紅色小圓凳與綠色鞦韆；區內位置為近似',way:'客委會中區圖 03 · way/215797516 · way/890555481'});
      }
      if(parent.key==='S56'||parent.key==='S74'){
        details.push({part:'龍心橋車道、兩邊人行帶、白色斜撐與橋頭行穿線；保留車道中心線限制',way:'43103883、1093723498'});
      }
      if(parent.key==='S57'&&localEnd>510&&localStart<573||parent.key==='S73'&&localEnd>15&&localStart<78){
        details.push({part:'龍骨橋白色拱架、懸吊橋面與兩岸金屬梯；地面路線下穿南端引橋',way:'215797520、215797502、215797510、215797511、1093723497'});
      }
      if(['S57','S73'].includes(parent.key)){
        const west=Math.min(p0.x,p1.x),east=Math.max(p0.x,p1.x);
        if(east>680&&west<1050)details.push({part:'南岸河灣的行道與園地間有成群樹冠和林間空地。正射圖用於位置，北岸側看只能辨認輪廓'});
        if((east>800&&west<872)||(east>927&&west<967))details.push({part:'對岸博愛一路433巷的陸側矮牆與綠籬，南岸步道門檻及淨寬未實測'});
      }
      if(parent.key==='S62'||parent.key==='S68'){
        details.push({part:'治平橋南端的橋側人行面、分隔、東側樹列與箱體，過街後路徑仍依原限制',way:'1093723496、918134013、918134015'});
      }
      if(parent.key==='S59'&&localEnd>5&&localStart<72||parent.key==='S71'&&localEnd>98&&localStart<165){
        details.push({part:'視野南側光之塔及對岸博愛一路433巷石柱鏈條；未據對岸影像判定本岸通行'});
      }
      const trafficReview=parent.key==='S05'&&c6Access(a,b,null);
      cells.push({id:g.id+'/'+String(cells.length+1).padStart(4,'0'),parent:parent.key,leg:legIds[i],edge:i,
        ...(trafficReview&&{accessNote:trafficReview.modes.run.reason+' 五種方式均停止沿此線導行。'}),
        m:[fixed(length+t*metres),fixed(length+u*metres)],geo:[ll(a,b,t),ll(a,b,u)],
        actorM:[fixed(x-lane.origin),fixed(y-lane.origin)],actorXZ:[xz(actorAt(lane,x)),xz(actorAt(lane,y))],
        street:status,views:chosen,scene:details.length?'adjusted':'baseline',...(details.length&&{details}),forward:'unchecked',reverse:'unchecked'});
      for(const v of closest){const p=panorama.photos[v.n];refs[v.n]=v.ref||{camera:p.camera,heading:p.bearing,captured:p.captureMonth,checked:p.checked,pano:p.pano,link:p.link,seen:p.seen};}
    }
    length+=metres;
  }
  const uniqueM=fixed([...physical.values()].reduce((a,b)=>a+b,0));
  const actorVersion=digest(lane.main.map(xz));
  const tour=tested(cells,tours.find(t=>t.id===g.id&&t.geometry===g.version&&t.actorVersion===actorVersion),lane.mainLengths.at(-1)-lane.origin);
  const localChecks=sectionChecks.filter(s=>s.route===g.id&&s.geometry===g.version&&s.actorVersion===actorVersion);
  return {id:g.id,name:g.name,version:g.version,clearanceVersion:clearance?clearanceVersion:null,actorVersion,tour,sectionChecks:localChecks,
    metres:fixed(length),uniqueExactEdgeMetres:uniqueM,actorMetres:fixed(lane.mainLengths.at(-1)-lane.origin),startExtensionMetres:fixed(lane.origin),
    checks:Object.fromEntries(rows.map(s=>[s.key,{name:s.name,issues:s.fieldCheck,flags:s.flags,documents:s.official}])),views:refs,cells};
}
const routes=panorama.geometry.map(build);
const ledger={version:1,base:'0c5eb791a73bb1f804aa5329f523e4c07f3223a5',sourceDate:panorama.checked,
  uniqueExactEdgeMetres:fixed([...allPhysical.values()].reduce((a,b)=>a+b,0)),routes};
const out=path.join(root,'docs/corridor-ledger.json');
fs.writeFileSync(out,JSON.stringify(ledger)+'\n');
console.log(routes.map(r=>[r.id,r.cells.length,r.metres,r.actorMetres,r.uniqueExactEdgeMetres]));
