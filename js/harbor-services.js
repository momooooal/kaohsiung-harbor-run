import {serviceOverlay} from './service-overlay.js?v=dock3';
import {detailServices,groupResources,mapsUrl,openingHours} from './recommendations.js';
import {panhuaApproach} from '../data/panhua-approach.js';
import {marathonShopFront} from '../data/marathons-world-front.js';

const names = {ferry:'鼓山輪渡站',shihjia:'捷運獅甲站', decathlon:'迪卡儂亞灣店', ruh5:'路人咖啡五號店', ice:'福泉冰店'};
const actions = {water:'詢問補水',toilet:'找廁所',storage:'查寄物',shower:'詢問淋浴',changing:'詢問更衣',transit:'查看轉乘'};
const entranceAdvice = {
  kaixuan: {
    run:'3 號出口可走樓梯下到 B1。要搭電梯，請沿站外人行道前往 1 號出口。',
    walk:'從 3 號出口走樓梯或從 1 號出口搭電梯到穿堂層，循指標找置物櫃與廁所。',
    bike:'凱旋站全天不開放一般自行車進站，請先在站外合法停放，再步行使用站內服務。',
    wheelchair:'由 1 號出口的地面電梯到 B1，可使用無障礙廁所。站前鋪面到電梯門的高差與淨寬尚未量測。',
    cane:'1 號出口有電梯與雙向電扶梯。需避開階梯時，請循電梯標示到 B1。'
  },
  'c3-star': {
    run:'前鎮之星延伸段在月台東端外折回，過街請看行人號誌。',
    walk:'要搭輕軌，請先確認月台行向。要回捷運站，走凱旋四路的行人穿越處。',
    bike:'月台內請牽行。可攜上輕軌的是非動力折疊車，上車前須先收折。',
    wheelchair:'在月台東端找坡道，勿走階梯。過街緣石與坡道轉彎空間尚未量測。',
    cane:'在月台東端依坡道或階梯進出。過街時留意路緣，行走時避開軌槽。'
  }
};

export function mobilityTip(mode, place, metres) {
  if (metres < 15 && entranceAdvice[place]?.[mode]) return entranceAdvice[place][mode];
  const station = {shihjia:[3,4],hamasen:[1,2]}[place];
  if (station && metres < 170) {
    if (mode === 'wheelchair' || mode === 'cane') return '進出捷運可搭 '+station[0]+' 號出口電梯。廁所在 '+station[1]+' 號出口方向。';
    if (mode === 'bike') return place === 'shihjia' ? '帶一般自行車搭捷運，請用電梯，站內牽行。進台塑公園也請下車牽行。' : '本站全天不開放一般自行車進出捷運。請先安排停車或其他接駁。';
    return '進站借用廁所可先詢問站務人員，往 '+station[1]+' 號出口方向。';
  }
  if (['coral','whale','music'].includes(place) && metres < 220 && ['wheelchair','cane'].includes(mode))
    return '鯨魚堤岸、珊瑚礁群設有坡道、電梯與無障礙廁所，請循場館指標。';
  if (mode === 'bike') return '請確認現場自行車通行標誌；遇人潮請下車牽行。';
  if (mode === 'wheelchair') return '全線路緣、坡度與便道寬度尚未逐段實測。過街請找斜坡銜接處。';
  if (mode === 'cane') return '過街請走行穿線。遇軌道、鋪面接縫時留意杖尖落點。';
  return mode === 'run' ? '經過路口或輕軌平交道時放慢腳步，依號誌穿越。' : '沿步道健走，經過街口請沿行穿線通過。';
}

export function harborServices(data, route, project, scene, stage, focusStage, enterStation, walks=[], beginWalk, portals=[], viewConcourse, guide=null, stationChoice=null) {
  const host = document.getElementById('nearby-services'), dialog = document.getElementById('service-visit');
  const menu = dialog.querySelector('.visit-actions'), reply = dialog.querySelector('.visit-reply');
  const tips = document.getElementById('mobility-tip');
  const materials = new Map();
  function markerMaterial(label) {
    if (materials.has(label)) return materials.get(label);
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#105952'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(48,48,40,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 50px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label,48,66);
    const material = new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false});
    materials.set(label,material);
    return material;
  }
  const places = [];
  const resources=groupResources(data,route,{includeOnRequest:true});
  for(const walk of walks)if(!resources.some(r=>r.poiId===walk.id))
    resources.push({poiId:walk.id,records:[],services:[]});
  for (const resource of resources) {
    const walk=walks.find(w=>w.id===resource.poiId);
    // Keep the scenic lake reference and its original resource separate.
    // Only the confirmed nearby toilet has a physical 3D walk.
    const p = walk?.nearby ? {poiId:walk.id,...walk.nearby} : data.pois.find(p => p.poiId === resource.poiId);
    if(!p)continue;
    const coords = p?.coordinates || p?.mapPlaces?.find(x => x.infoUrl)?.coordinates;
    const services = detailServices(resource).filter(s => actions[s.type] && (s.type!=='transit' || s.visitorAdvice));
    if(walk?.nearby)services.push({type:'toilet'});
    if ((!coords&&!guide) || (!walk&&!services.length)) continue;
    const shop = p.poiId === 'marathons-world-kaohsiung' ? marathonShopFront : null;
    const point = coords&&project(shop?.entrance ?? (p.poiId==='panhua-restroom' ? panhuaApproach : coords));
    const marker = guide?null:new THREE.Sprite(markerMaterial(shop ? '水' : 'i'));
    const interactionRadius = shop?.radius ?? resource.interactionRadius;
    if(marker){marker.position.copy(point); marker.position.y = 2.7; marker.scale.set(1.7,1.7,1); scene.add(marker);}
    const doors=walk?[walk.join,walk.points.at(-1)]:p.poiId==='kaixuan'?portals:[];
    places.push({p,point,marker,resource,services,walk,doors,interactionRadius,name:p.poiId==='kaixuan'?'捷運凱旋站':guide&&p.poiId==='hamasen'?'捷運哈瑪星站 O1':names[p.poiId]||p.name});
  }
  const overlay=guide?serviceOverlay({places,stage,dialog,visit,focusStage,guide,stationChoice}):null;
  // Central Park has no reminder overlay. Offer the same service lookup
  // without adding station paths or new POIs to its route data.
  let lookup;
  if(viewConcourse){
    lookup=document.createElement('select');
    lookup.setAttribute('aria-label','沿途服務資訊');
    lookup.add(new Option('沿途服務資訊',''));
    for(const place of places)lookup.add(new Option(place.name,place.p.poiId));
    for(const [id,label] of [['r8','捷運三多商圈站 R8'],['r9','捷運中央公園站 R9']]){
      if(!places.some(o=>o.p.poiId===id))lookup.add(new Option(label,id));
    }
    lookup.onchange=()=>{
      const id=lookup.value;lookup.value='';
      const place=places.find(o=>o.p.poiId===id);
      if(place)visit(place,true);
      else if(id)stationChoice?.(id)?.open();
    };
    document.getElementById('preview-reset').parentElement.append(lookup);
  }
  const o1=document.getElementById('o1-start')?.closest('.o1-entry');
  if(o1)menu.before(o1);
  const escBoard = () => {dialog.close();};
  const closeButton=dialog.querySelector('.visit-close'),closeLabel=closeButton.textContent;
  closeButton.onclick = escBoard;
  // close fires asynchronously. Do not clear a movement key that was
  // already pressed after the player returned focus to the scene.
  dialog.onclose = () => { if(document.activeElement!==stage)focusStage(); };
  let nearby = [], signature = '', priorTip = '',currentMode,arrived=null;
  const mallPlan='https://www.dreammall.com.tw/files/FLOORGUIDE/202307_1F.png';
  const mallAccess='https://www.dreammall.com.tw/static/web/styles/img/service.webp';
  function visit(place,viaLookup=false) {
    if (!viaLookup&&!overlay&&!nearby.includes(place)&&!(viewConcourse&&place.p.poiId==='r9')) return;
    const {p,resource,services,name} = place;
    const choice=stationChoice?.(p.poiId);
    if(o1)o1.hidden=p.poiId!=='hamasen'||!!arrived||!!choice;
    dialog.querySelector('h3').textContent = name;
    const entrance=resource.display?.entrance || p.address || '';
    const antai=place.walk?.id==='antai-wc',museum=place.walk?.id==='hakka';
    const lobby=arrived==='terminal'&&p.poiId===arrived;
    closeButton.textContent=lobby?'關閉資訊':closeLabel;
    const directions=place.interactionRadius||overlay?.has(p.poiId)||arrived===p.poiId ? entrance : entrance.replace(/[。.]$/,'')+'。附近設施可能需繞行至入口。';
    const gate=overlay?.gate(p.poiId);
    dialog.querySelector('.visit-entrance').textContent = gate?.station?
      gate.note+(gate.station==='R6'?' B1 置物櫃在 1、2 號出口附近。':''):lobby ?
      entrance.replace(/[。.]$/,'')+'。一樓門廳外，按 ↓ 可原路走回 C9。' :
      antai||museum ? p.address.replace(/。?$/,'。')+place.walk.directions : gate?.walk?.directions || directions;
    const entry=dialog.querySelector('.visit-entrance');
    if(overlay&&p.poiId==='heart')entry.textContent='龍德路 2 號是園區位置。園內公廁入口尚未確認。';
    if(overlay&&place.walk){
      const {wheelLimit,wheel,directions}=place.walk;
      if(wheel?.modes.includes(currentMode))entry.textContent=(antai?p.address:'')+wheel.directions;
      else if(currentMode==='wheelchair'&&wheelLimit)entry.textContent=wheelLimit;
      else if(directions&&!antai&&!museum)entry.textContent=directions;
    }
    dialog.querySelector('.visit-hours').textContent = antai?'公廁開放時段與收費請看現場公告。':
      museum?'館舍平常開放時間為'+resource.display.hours:openingHours(p,resource,'開放時段請先詢問。');
    dialog.querySelector('details')?.remove();
    menu.replaceChildren(); reply.textContent = '';
    for (const s of services) {
      const b = document.createElement('button'); b.type='button'; b.className='btn outline'; b.textContent=s.publicLabel || actions[s.type];
      const respond = () => {
        for (const other of menu.children) other.setAttribute('aria-pressed',String(other===b));
        const condition=resource.display?.condition || '使用前請先詢問。';
        if(antai)reply.textContent='三民一號公園 B 區有無障礙廁所登錄。藍白牆內的無障礙廁間位置及門檻請現場確認。';
        else if(museum)reply.textContent='館內 1 樓與地下 1 樓有免費廁所。展示廳因修繕暫停開放至 2027/3/31，廁所是否開放請先詢問館方。'+
          (currentMode==='wheelchair'?'暫不提供輪椅導引。':'步行導引只到階梯前。');
        else if(overlay&&p.poiId==='heart'){
          const nearbyWC=places.find(item=>item.p.poiId==='antai-wc');
          reply.textContent=nearbyWC?'可從西湖南岸步道轉往安泰里公廁，在'+nearbyWC.p.address:'請依園區現場指標找廁所。';
        }
        else if(s.inquiryNote||s.visitorAdvice)reply.textContent=s.inquiryNote||s.visitorAdvice;
        else if(s.runnerAccessConfirmed&&s.publicNote){
          const note=/[。！？]$/.test(s.publicNote)?s.publicNote:s.publicNote+'。';
          reply.textContent=[note,resource.display?.condition||s.restrictions].filter(Boolean).join(' ');
        }else reply.textContent=[condition,s.type==='water' ? '是否需消費、是否收費，請以現場答覆為準。' : resource.display?.fee].filter(Boolean).join(' ');
        const park=overlay&&['park-office-toilet','park-g-toilet'].includes(p.poiId);
        const coral=overlay&&p.poiId==='coral';
        if(overlay&&s.type==='toilet'&&(park||coral||p.poiId==='dreammall')){
          const plan=document.createElement('a');
          if(coral){
            if(currentMode==='wheelchair')reply.textContent='請在白牆入口外確認無障礙廁間方向。內牆左為女廁、右為男廁，尚未確認輪椅由哪一側進入。';
            plan.href='https://kpmc.com.tw/newslist/accessible_facilities/';
            plan.textContent='高流無障礙設施 ↗';
          }else if(park){
            if(p.poiId==='park-g-toilet')reply.textContent=resource.display.fee+'園區圖標有無障礙廁所。西側指標指向階梯，請洽園方確認無階走法。';
            plan.href='https://static.wixstatic.com/media/b85db7_51423059d42d49bc92c2d2d8269bdb3b~mv2.jpg';
            plan.textContent='園方設施位置圖 ↗';
          }else{
            reply.textContent='進藍 1 門後右轉，導引到 STUDIO A 旁的通道口，請依廁所指標往內走。多功能廁所在另一側的 1 樓綠區，靠紅區交界、停車場通道旁。';
            plan.href=currentMode==='wheelchair'?mallAccess:mallPlan;
            plan.textContent=currentMode==='wheelchair'?'館方無障礙設施圖 ↗':'館方一樓平面圖 ↗';
          }
          plan.target='_blank';plan.rel='noopener noreferrer';
          reply.append(document.createElement('br'),plan);
        }
        if(overlay&&currentMode==='wheelchair'&&s.type==='toilet'){
          // Public switchboards, not the booking or venue rental extensions.
          const contact=park?['園方','07-333-1101']:coral?['高流','07-521-8012']:
            museum?['客委會','07-316-5666']:p.poiId==='dreammall'?['夢時代','07-813-5678']:null;
          if(contact){
            const [venue,number]=contact,call=document.createElement('a');
            call.href='tel:+886'+number.slice(1).replaceAll('-','');
            call.textContent='洽'+venue+' '+number;
            reply.append(document.createElement('br'),call);
          }
        }
        if(guide&&s.type==='storage'&&s.fee&&!s.visitorAdvice&&!s.publicNote)
          reply.textContent=[s.restrictions,s.fee].filter(Boolean).join(' · ');
        if(choice&&['storage','toilet'].includes(s.type)){
          const dest=s.type==='storage'?'locker':'toilet';
          const walk=document.createElement('button');
          walk.type='button';walk.className='btn dark metro-option';
          walk.textContent=dest==='locker'?'找置物櫃':'找廁所';
          walk.onclick=()=>{if(choice.open(dest))dialog.close();};
          reply.append(document.createElement('br'),walk);
        }
        if(!choice&&p.poiId==='kaixuan'&&s.type==='toilet'&&enterStation){
          if(currentMode==='bike'){
            reply.append(' 請先在站外停車。');
          }else if(currentMode==='wheelchair'){
            reply.append(' 無階進站請使用 1 號出口的地面電梯。');
          }else if(!overlay||arrived===p.poiId){
            const walk=document.createElement('button');
            walk.type='button';walk.className='btn dark';walk.textContent='帶我到廁所';
            walk.onclick=()=>{
              if(enterStation())dialog.close();
              else reply.textContent='請沿人行道靠近凱旋站 1 號或 3 號出口，從站前步行進入。';
            };
            reply.append(document.createElement('br'),'3D 站內步行　',walk);
          }
        }
      };
      b.onclick = respond; menu.append(b);
    }
    const target = p.mapPlaces?.find(v=>v.name.includes(name)) || p.mapPlaces?.find(v=>v.infoUrl && v.infoUrl===p.venueSource) || (p.mapPlaces?.length===1?p.mapPlaces[0]:null);
    const link=closeButton.parentElement.querySelector('a'),url=target?.infoUrl||p.publicGuide?.url;
    link.hidden=!url;
    if(url){link.href=url;link.textContent=(target?.infoUrl?'查看地點資訊':p.publicGuide.label)+' ↗';}
    menu.firstChild?.click();
    if(overlay&&p.poiId==='dreammall'){
      // Wayfinding only. The plaza doors are not a continuous verified
      // wheelchair path, so these landmarks cannot start a service trip.
      const panel=document.createElement('details'),heading=document.createElement('summary');
      panel.className='station-preview';
      heading.textContent='從藍 1 門辨認綠區多功能廁所';
      panel.append(heading);
      const route=document.createElement('ol');
      for(const landmark of [
        '藍 1 門內外都有地墊。入館後左轉，沿電扶梯旁平面走道往廣場。右方是一般廁所。',
        '藍館出口通往跨館廣場。請先確認旋轉門旁的玻璃側門能否開啟，留意金屬收邊及外側地墊。',
        '廣場另一端是綠 1 門。請洽館方確認可用的側門與地墊高差，不要推輪椅走旋轉門。',
        '綠區服務台往前，到電梯前右轉。往紅區方向，在左側找輪椅圖示。'
      ]){
        const li=document.createElement('li');li.textContent=landmark;route.append(li);
      }
      const note=document.createElement('p');
      note.textContent='輪椅導引只到藍 1 門外。三處門檻、側門淨寬與廁間轉角仍需現場確認。';
      const other=document.createElement('a'),wheel=currentMode==='wheelchair';
      other.href=wheel?mallPlan:mallAccess;
      other.textContent=wheel?'館方一樓平面圖 ↗':'館方無障礙設施圖 ↗';
      other.target='_blank';other.rel='noopener noreferrer';
      note.append(document.createElement('br'),other);
      panel.append(route,note);reply.after(panel);
    }
    if(!choice&&p.poiId==='shihjia'&&enterStation){
      const panel=document.createElement('details'),summary=document.createElement('summary');
      const intro=document.createElement('p');
      panel.className='station-preview';
      const viaLift=currentMode==='wheelchair';
      summary.textContent=viaLift?'3 號出口電梯、寄物與廁所':'1 號出口、寄物與廁所';
      panel.append(summary,intro);
      if(currentMode==='bike'){
        intro.textContent=
          '站內不能騎乘。請先停車，再選擇健走模式進站。';
      }else{
        intro.textContent=viaLift?'在民權二路口依號誌過中山三路，沿勞工公園側到 3 號出口搭電梯。寄物櫃和廁所在穿堂層，沿途緣石、坡度與淨寬請現場確認。':'從 1 號出口走樓梯下樓，沿驗票口外側經過寄物櫃，再往 4 號出口方向找廁所。';
        const enter=document.createElement('button');
        enter.type='button';enter.className='btn dark';enter.textContent='進站找服務';
        enter.onclick=()=>{
          if(enterStation('shihjia')){dialog.close();stage.scrollIntoView({block:'center'});}
          else intro.textContent=viaLift?'請靠近獅甲站與民權二路口間的人行道。':'請靠近獅甲站 1 號出口前的人行道。';
        };
        if(!overlay||arrived===p.poiId)panel.append(enter);
      }
      reply.after(panel);
    }
    if(!choice&&p.poiId==='r9'&&viewConcourse){
      const panel=document.createElement('details'),summary=document.createElement('summary');
      const intro=document.createElement('p'),button=document.createElement('button');
      panel.className='station-preview';
      summary.textContent='穿堂廁所與 1 號出口';
      const wheel=document.getElementById('preview-mode').value==='wheelchair';
      intro.textContent='模擬驗票出站後往左，廁所在聯邦銀行 ATM 右側。'+(wheel?'搭電梯到地面，出門左轉走北側坡道，再沿中山一路公園側接回五福路口。坡度、門檻及淨寬未量測。':'從 1 號出口搭電扶梯，再下短階梯，穿過公園可接回中華三路。');
      button.type='button';button.className='btn dark';button.textContent='查看站內';
      button.onclick=()=>{viewConcourse();dialog.close();};
      panel.append(summary);
      if(wheel){
        const enter=document.createElement('button'),note=document.createElement('p');
        enter.type='button';enter.className='btn dark';enter.textContent='從五福路口進站找廁所';
        note.textContent='從目前位置沿公園東緣到北側坡道，搭電梯下樓。回程可原路返回。';
        enter.onclick=()=>{
          if(viewConcourse(true))dialog.close();
          else note.textContent='請先沿主線靠近五福路與中山路口。';
        };
        panel.append(note,enter);
      }
      panel.append(intro,button);reply.after(panel);
    }
    if(place.walk&&!place.walk.serviceOnly&&arrived!==p.poiId&&!overlay&&nearby.includes(place)){
      const details=document.createElement('details'),heading=document.createElement('summary');
      const explanation=document.createElement('p'),go=document.createElement('button');
      heading.textContent='入口導引';go.type='button';go.className='btn dark';
      go.textContent=place.walk.action??(place.walk.id==='terminal'?'帶我到入口':'帶我到正門');
      explanation.textContent='沿目前 3D 場景步行，返回時可原路接回跑線。';
      go.onclick=()=>{if(beginWalk(place.walk.id))dialog.close();else explanation.textContent='請先沿跑線靠近入口旁的人行道。';};
      details.append(heading,explanation,go);menu.after(details);
    }
    overlay?.decorate(place);
    dialog.querySelector('.metro-option')?.remove();
    if(choice){
      const enter=document.createElement('button');
      enter.type='button';enter.className='btn dark metro-option';enter.textContent=choice.text;
      enter.onclick=()=>{if(choice.open())dialog.close();};
      menu.before(enter);
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
  }
  function update(position,mode,closest,camera,items=[]) {
    currentMode=mode;
    const available=[];
    overlay?.update(items,position,camera,mode);
    for (const place of places) {
      if(overlay){
        const item=items.find(x=>x.gate.id===place.p.poiId);
        if(item)available.push({place,distance:item.gap});
        else if(!guide.connected(place.p.poiId)&&place.point&&place.point.distanceTo(position)<52)
          available.push({place,distance:place.point.distanceTo(position)});
        continue;
      }
      const anchor=place.doors.reduce((best,door)=>door.distanceToSquared(position)<best.distanceToSquared(position)?door:best,place.point);
      const distance=anchor.distanceTo(position);
      // Show the station card at Wufu, keeping the marker at the station.
      const isParkStation=viewConcourse&&place.p.poiId==='r9';
      const radius=place.interactionRadius ?? 52;
      const entranceRange=place.doors.length?Math.max(24,radius):radius;
      place.marker.position.set(anchor.x,anchor.y+2.7,anchor.z);
      place.marker.visible=distance < entranceRange;
      if(place.marker.visible){
        // A world-sized sprite used to cover the door as the camera reached it.
        const size=Math.min(1.7,place.marker.position.distanceTo(camera.position)*.063);
        place.marker.scale.set(size,size,1);
      }
      if (distance < entranceRange || (isParkStation&&distance<211)) available.push({place,distance});
    }
    available.sort((a,b)=>a.distance-b.distance);
    nearby=available.map(a=>a.place);
    const next=nearby.map(x=>x.p.poiId).join('|');
    if (signature!==next) {
      signature=next;host.replaceChildren();
      for (const place of nearby) {
        const b=document.createElement('button');b.type='button';b.className='btn dark';
        const label=document.createElement('span');label.style.whiteSpace='nowrap';
        label.textContent=place.services.length===1 ? place.services[0].publicLabel || '互動' : '互動';
        b.append(place.name+' · ',label);b.onclick=()=>visit(place);host.append(b);
      }
    }
    const local=available.find(a=>['coral','whale'].includes(a.place.p.poiId));
    const tip=mobilityTip(mode,local?.place.p.poiId||closest.id,local?.distance??closest.point.distanceTo(position));
    if(tip!==priorTip){tips.textContent=tip;priorTip=tip;}
  }
  const ray=new THREE.Raycaster();
  function pick(event,camera) {
    if(overlay)return;
    const r=stage.getBoundingClientRect();
    ray.setFromCamera({x:(event.clientX-r.left)/r.width*2-1,y:1-(event.clientY-r.top)/r.height*2},camera);
    const hit=ray.intersectObjects(nearby.map(p=>p.marker))[0];
    if(hit)visit(nearby.find(p=>p.marker===hit.object));
  }
  function setVisiting(inside,stationCode){
    arrived=null;signature=null;
    if(stationCode||!inside)overlay?.station(stationCode);
    if(lookup)lookup.disabled=inside;
    host.hidden=inside;tips.hidden=inside;
    if(inside&&!overlay)for(const place of places)place.marker.visible=false;
  }
  // At an optional door, keep the actual service and its use conditions
  // available, but don't offer a second trip while still on this walk.
  function atEntrance(id,mode){
    currentMode=mode;
    if(arrived===id)return;
    arrived=id;
    const place=id&&places.find(item=>item.p.poiId===id);
    signature=null;host.replaceChildren();host.hidden=!place;
    nearby=place?[place]:[];
    if(!place)return;
    const button=document.createElement('button');
    button.type='button';button.className='btn dark';
    button.textContent=place.name+' · 查看資訊';
    button.onclick=()=>visit(place);host.append(button);
  }
  function openStationCard(){
    const place=places.find(item=>item.p.poiId==='r9');
    if(place)visit(place);
  }
  return {update,pick,setVisiting,atEntrance,openStationCard,overlay,dispose(){
    lookup?.remove();overlay?.dispose();
    host.hidden=false;tips.hidden=false;
    dialog.onclose=null;if(dialog.open)dialog.close();host.replaceChildren();
    for(const p of places)if(p.marker)scene.remove(p.marker);
    for(const material of materials.values()){material.map.dispose();material.dispose();}
  }};
}

export function endpointActions(data,route,endpoints) {
  if(endpoints)return endpoints.map((p,i)=>{
    const url='https://www.google.com/maps/dir/?api=1&amp;destination='+encodeURIComponent(p.join())+'&amp;travelmode=walking';
    return '<a class="btn outline" href="'+url+'" target="_blank" rel="noopener noreferrer">'+(i?'前往終點':'前往起點')+' ↗</a>';
  }).join(' ');
  if(route.variantId==='heart-5'){
    // Only for the original geographic itinerary. The recording has distinct endpoints.
    const exit=data.pois.find(p=>p.poiId==='aozihdi')?.exits?.find(e=>String(e.number)==='2');
    if(exit){
      const url='https://www.google.com/maps/dir/?api=1&amp;destination='+encodeURIComponent(exit.coordinates.join())+'&amp;travelmode=walking';
      return ['前往起點','前往終點'].map(label=>'<a class="btn outline" href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>').join(' ');
    }
  }
  if(route.variantId==='harbor-108'){
    // Use the recorded street start and the clear apron at O1-2.
    // These are walking directions to points, not an accessible route.
    const direction=(point,label)=>'<a class="btn outline" href="https://www.google.com/maps/dir/?api=1&amp;destination='+point+'&amp;travelmode=walking" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
    return direction('22.6069421,120.3070541','前往起點')+' '+direction('22.621634,120.275373','前往終點');
  }
  const link=(id,label)=>'<a class="btn outline" href="'+mapsUrl(data.pois.find(p=>p.poiId===id),true)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
  return link(route.stopIds[0],'前往起點')+' '+link(route.stopIds.at(-1),'前往終點');
}

