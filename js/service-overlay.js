import {reminderState} from './service-paths.js?v=doors31';
import {stationExitById} from '../data/station-exits.js';
import {mapsUrl,openingHours} from './recommendations.js';

const symbols={
  toilet:['廁所','M5 3a1.7 1.7 0 1 0 3.4 0A1.7 1.7 0 1 0 5 3 M3 13V9q0-2 2-2h3q2 0 2 2v4M5 11v10m3 0V11M16 3a1.7 1.7 0 1 0 3.4 0A1.7 1.7 0 1 0 16 3 M16 21v-5h-3l3-9h3l3 9h-3v5'],
  water:['補水','M12 2C9 7 5 10 5 14a7 7 0 1 0 14 0c0-4-4-7-7-12ZM9 15q0 2 2 2.5'],
  changing:['更衣','M8 3a4 4 0 0 0 8 0l6 3-2 5-3-1v11H7V10l-3 1-2-5Z'],
  storage:['寄物','M6 7h12q2 0 2 2v10H4V9q0-2 2-2ZM9 7V4q0-1 1-1h4q1 0 1 1v3M8 7v12m8 0V7M7 19v2m10-2v2'],
  shower:['淋浴','M3 21V6a4 4 0 0 1 8 0M6 11a5 5 0 0 1 10 0ZM9 14v1m4-1v1m4-1v1m-6 3v1m4-1v1m4-1v1'],
  snack:['補給','M4 7h14v6q0 6-7 6t-7-6ZM18 8h2a3 3 0 0 1 0 6h-2M3 22h16M8 2v2m5-2v2'],
  door:['入口','M4 21V3h13v18M10 12h12m-4-4 4 4-4 4'],
  transit:['轉乘','M5 16V6q0-3 7-3t7 3v10q0 2-2 2H7q-2 0-2-2ZM5 11h14M8 14v.5m8-.5v.5M8 18l-3 4m11-4 3 4']
};
const question={toilet:'想找洗手間嗎？',water:'補個水再繼續跑？',storage:'想先寄放隨身物品嗎？',
  changing:'想換件衣服再繼續跑嗎？',shower:'想沖個澡再出發嗎？',snack:'需要補給嗎？',door:'想看看入口在哪裡嗎？'};
function icon(type){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="'+symbols[type][1]+'"/></svg>';
}
export function serviceTypes(place){
  const types=place.services.map(s=>s.publicLabel==='補給'?'snack':s.type).filter(t=>symbols[t]&&t!=='transit');
  return types.length?types:[place.services.some(s=>s.type==='transit')?'transit':'door'];
}
function badges(types,compact=false){
  return types.map(t=>'<span>'+icon(t)+(compact?'':symbols[t][0])+'</span>').join('');
}

export function essentials(place,mode,gate){
  const {p,resource,services}=place;
  const hours=openingHours(p,resource,'時段請洽現場');
  const fee=t=>services.find(s=>s.type===t)?.fee;
  const station=mode==='bike'?'請先停車。':mode==='wheelchair'?'電梯前高差待確認。':'';
  let note;
  if(services.some(s=>s.accessPolicy==='staff-consent')){
    note='飲水機在店內。補水、更衣都請先詢問店員，取得同意後再使用。';
  }else switch(p.poiId){
    case 'aozihdi':note='1 號出口附近。廁所免費，寄物依櫃型計費。'+station;break;
    case 'antai-wc':return mode==='wheelchair'?'只到花台旁。藍白格柵旁的洗手台前淨寬、門檻及降緣待確認。時段與收費依公告。':'三民一號公園玻璃屋旁。時段與收費依現場公告，請走引道行穿線。'+(mode==='bike'?'單車請牽行。':'');
    case 'hakka':return '僅到館前階梯。展示廳公告修繕至 2027/3/31，廁所開放請先問館方。'+(mode==='bike'?'單車請牽行。':'');
    case 'panhua-restroom':return '收費、開放時段請看現場公告。門檻高差和淨寬尚未量測。';
    case 'shihjia':case 'kaixuan':case 'hamasen':
      return '開站期間。'+resource.display.fee.replace('；','，')+(gate?.note||'')+
        (mode==='bike'?'請先停車。':mode==='wheelchair'&&gate?.station==='R6'?'進站請走 1 號出口電梯。':'');
    case 'dreammall':
      if(mode==='wheelchair')return '只到藍 1 門外。綠區多功能廁所須跨館，三處門檻待確認。營業時間內請洽服務台。';
      if(mode==='bike')return '導引到大門外。請先停車，營業時間內步行入館。';
      return '營業時間內可使用免費廁所。從時代大道側繞過花台，進藍 1 門右轉，沿藍鯨館 1 樓走到 STUDIO A 旁的廁所通道口。';
    case 'coral':return '一樓棚下白牆，免費，時段依公告。只到門外，'+(mode==='wheelchair'?'金屬收邊高差及無障礙廁間方向待確認。':'門檻高差待確認。');
    case 'park-g-toilet':return resource.display.fee+'開放依現場公告。'+(mode==='wheelchair'?
      '只到西側指標前。入口有階梯，南北兩座坡道通往不同門，尚未確認可到廁所。':
      'G 棟西側有階梯。'+(mode==='bike'?'單車請牽行。':''));
    case 'park-office-toilet':
      return resource.display.fee+'時段未公布，單車請牽行。'+
        '只到木平台前。平台邊緣有高差，無階入口待確認。';
    case 'decathlon':note=resource.display.fee+resource.display.condition;break;
    case 'exhibition':note='廁所不另收費，管制區依展會規定。';break;
    case 'ferry':return resource.display.fee+'開放時段看現場公告。過街後到候船室入口外，入內請循廁所指標。';
    case 'ice':note='補給與廁所的費用、消費條件請先詢問。';break;
    case 'gym':note='先到一樓登記。補水、廁所及運動期間寄物免費，淋浴 '+fee('shower')+'。'+(mode==='wheelchair'?'門前高差待確認。':'');break;
    default:note=resource.display?.condition||'請先詢問使用條件。';
  }
  return hours.replace('週一至週日','每日').replaceAll('；',' · ')+'　'+note;
}

function makeButton(label,action,kind=''){
  const b=document.createElement('button');
  b.type='button';b.textContent=label;b.className=kind;b.onclick=action;
  return b;
}

// All controls live with the original canvas, also in fullscreen. Buttons
// deliberately do not feed pointer drags into the camera.
export function serviceOverlay({places,stage,dialog,visit,focusStage,guide,stationChoice}){
  const signals=new AbortController(),opts={signal:signals.signal};
  const shell=document.createElement('div'),moves=stage.nextElementSibling;
  shell.className='run-screen';stage.before(shell);shell.append(stage,moves);
  const tool=document.getElementById('preview-reset').parentElement;
  const setting=document.createElement('label');
  setting.innerHTML='<input type="checkbox" id="preview-reminders" checked> 附近服務提醒';
  const enabled=setting.firstChild;
  const expand=makeButton('全螢幕',async()=>{
    if(document.fullscreenElement===shell)await document.exitFullscreen();
    else if(shell.classList.contains('expanded'))shell.classList.remove('expanded');
    else if(shell.requestFullscreen){
      try{await shell.requestFullscreen();}catch{shell.classList.add('expanded');}
    }else shell.classList.add('expanded');
    fullscreen();focusStage();
  });
  const shrink=makeButton('離開全螢幕',()=>expand.click(),'leave-screen');
  const fullscreen=()=>{shrink.hidden=!(document.fullscreenElement===shell||shell.classList.contains('expanded'));};
  document.addEventListener('fullscreenchange',fullscreen,opts);
  fullscreen();moves.append(shrink);tool.append(setting,expand);
  const root=document.createElement('div');
  root.className='service-layer';
  root.innerHTML='<div class="service-pins"></div><section class="service-note" hidden aria-label="附近服務"><div class="note-body" aria-live="polite" aria-atomic="true"><b></b><strong></strong><div class="service-tags"></div><p></p></div><div class="note-buttons"></div></section><div class="service-trip" hidden><div><b></b><span></span></div></div>';
  stage.append(root);
  root.addEventListener('pointerdown',e=>e.stopPropagation());
  const get=s=>root.querySelector(s),pins=get('.service-pins'),card=get('.service-note'),trip=get('.service-trip');
  const state=reminderState(),byId=new Map(places.map(p=>[p.p.poiId,p]));
  const signMap=new Map();
  let options=new Map(),reading=null,mode,selection='',phase='',activeId=null;
  const info=makeButton('查看服務資訊',()=>open(reading),'note-link');
  const go=makeButton('帶我過去',()=>{
    const station=stationChoice?.(reading);
    if(station){if(station.open()){state.dismiss(reading);hideCard();}}
    else start(reading);
  },'note-go');
  const skip=makeButton('先繼續跑',()=>{
    state.dismiss(reading);hideCard();focusStage();
  },'note-skip');
  const back=makeButton('返回跑步路線',()=>guide.cancel(),'note-go');
  const enter=makeButton('進站找服務',()=>guide.enter(reading),'note-enter');
  const cancel=makeButton('取消導引',()=>guide.cancel());
  const details=makeButton('服務資訊',()=>open(activeId));
  get('.note-buttons').append(go,skip,info,enter,back);
  trip.append(details,cancel);
  const find=document.createElement('select');
  find.setAttribute('aria-label','沿途服務資訊');find.add(new Option('沿途服務資訊',''));
  for(const p of places)find.add(new Option(p.name,p.p.poiId));
  find.onchange=()=>{const id=find.value;find.value='';if(id)open(id);};
  tool.append(find);
  function hideCard(){selection='';card.hidden=true;reading=null;}
  enabled.onchange=()=>{if(!activeId){state.reset();hideCard();}guide.redraw();};
  function open(id){if(byId.has(id))visit(byId.get(id));}
  function start(id){
    const item=options.get(id);
    if(!item||!guide.start(item.gate))return false;
    state.dismiss(id);hideCard();clearPins();return true;
  }
  function show(id,atDoor=false){
    const place=byId.get(id);
    if(!place){hideCard();return;}
    const gate=options.get(id)?.gate;
    const stamp=[id,mode,atDoor,gate?.note].join('|');
    if(stamp===selection)return;
    selection=stamp;reading=id;
    const types=serviceTypes(place);
    const kind=['changing','shower','storage','snack','water','toilet'].find(t=>types.includes(t))||'door';
    const arrival={coral:'已到公廁入口外','park-office-toilet':'已到木平台前','park-g-toilet':mode==='wheelchair'?'已到指標前，入口有階梯':'已到入口階梯前',
      dreammall:['bike','wheelchair'].includes(mode)?'已到藍 1 門外':'已到 STUDIO A 旁廁所通道口',hakka:'已到館前階梯','antai-wc':mode==='wheelchair'?'已到公廁前庭':'已到公廁入口外'};
    get('.note-body b').textContent=atDoor?(arrival[id]||'已到入口'):id==='hakka'?'想找文物館入口嗎？':question[kind];
    get('.note-body strong').textContent=place.name;
    get('.service-tags').innerHTML=badges(types);
    get('.note-body p').textContent=essentials(place,mode,gate);
    const station=stationChoice?.(id);
    card.dataset.station=station?.code||'';
    go.textContent=station?'查看站內服務':'帶我過去';
    back.hidden=!atDoor;skip.hidden=go.hidden=atDoor;
    enter.hidden=!atDoor||!['R6','R7','O1'].includes(gate?.station)||mode==='bike'||
      (mode==='wheelchair'&&!(gate?.station==='R6'&&gate.exitId==='R6-1'));
    enter.textContent=gate?.station==='O1'?'進站找置物櫃':gate?.station==='R6'?'進站找廁所':'進站找服務';
    card.hidden=false;
  }
  function clearPins(){for(const pin of signMap.values())pin.hidden=true;}
  function pinFor(place){
    if(signMap.has(place))return signMap.get(place);
    const button=makeButton('',()=>open(place.p.poiId),'service-pin');
    const types=serviceTypes(place);
    button.innerHTML='<i>'+badges(types,true)+'</i><span></span><small></small>';
    button.children[1].textContent=place.p.poiId==='antai-wc'?'安泰里公廁':place.name;
    button.setAttribute('aria-label',place.name+' · '+types.map(t=>symbols[t][0]).join('、'));
    pins.append(button);signMap.set(place,button);return button;
  }
  const projected=new THREE.Vector3();
  function drawPins(items,camera){
    camera.updateMatrixWorld();
    const used=new Set(),w=stage.clientWidth,h=stage.clientHeight;
    const taken=[];
    const floating=!card.hidden?card:!trip.hidden?trip:null;
    const right=floating?floating.offsetLeft+floating.offsetWidth:0;
    const bottom=floating?floating.offsetTop+floating.offsetHeight:0;
    for(const item of items){
      const place=byId.get(item.gate.id);if(!place)continue;
      const {foot,entrance}=item.gate;
      const junction=!item.final&&(item.gate.turn||foot.distanceTo(entrance)>28||
        place.p.poiId==='panhua-restroom'&&item.gap>16);
      const portal=item.gate.walk?.portal;
      const point=junction?foot:portal||entrance;
      projected.copy(point);projected.y+=2.25;projected.project(camera);
      if(Math.abs(projected.z)>1||Math.abs(projected.x)>.96||Math.abs(projected.y)>.98)continue;
      const x=(projected.x+1)*w/2,y=(1-projected.y)*h/2;
      if(y<69||x>w-114&&y<132)continue;
      if(taken.some(([a,b])=>Math.abs(a-x)<152&&Math.abs(b-y)<60))continue;
      const wide=item.gap<44&&x>80&&x<w-80;
      const half=wide?78:48;
      const left=Math.max(half,Math.min(w-half,x));
      // Suppress only the labels covered by the prompt, not the other
      // nearby pins. Dismissing it restores the manual target.
      if(floating&&left-half<right+3&&y-(wide?62:45)<bottom+3)continue;
      const b=pinFor(place);
      const caption=junction?'轉入':portal?'大門':item.gate.walk?.pin||item.gate.exit||'入口';
      if(b.lastChild.textContent!==caption)b.lastChild.textContent=caption;
      b.classList.toggle('compact',!wide);
      // Keep the pointer on the door, even when the label hugs an edge.
      b.style.left=left+'px';b.style.bottom=(h-y)+'px';b.style.setProperty('--tip',(x-left)+'px');
      b.hidden=false;used.add(b);taken.push([x,y]);
    }
    for(const b of signMap.values())if(!used.has(b))b.hidden=true;
  }

  const nav=document.createElement('a');
  nav.target='_blank';nav.rel='noopener noreferrer';nav.className='service-nav';
  nav.textContent='開啟 Google Maps 導航 ↗';
  const launch=makeButton('帶我過去',()=>{
    if(start(launch.dataset.id))dialog.close();
    else launch.textContent='請先靠近跑線接點';
  },'btn dark');
  const extra=document.createElement('div');extra.className='service-options';
  const alternative=makeButton('查看附近的安泰里公廁',()=>open('antai-wc'),'btn outline');
  extra.append(launch,alternative,nav);
  dialog.querySelector('.visit-close').parentElement.before(extra);
  dialog.classList.add('service-sheet');
  function update(items,position,camera,value){
    mode=value;
    options=new Map(items.map(x=>[x.gate.id,x]));
    if(dialog.open||activeId)return;
    drawPins(items,camera);
    if(!card.hidden&&card.contains(document.activeElement)&&options.has(reading))return;
    const id=enabled.checked&&state.choose(items.filter(i=>byId.get(i.gate.id)?.services.length),mode);
    if(id)show(id);else hideCard();
  }
  function journey(id,step,text,value){
    activeId=id;mode=value;
    find.disabled=!!id;
    const stamp=[id,step,text,mode].join('|');if(phase===stamp)return;
    if(id)clearPins();
    phase=stamp;trip.hidden=!id||step==='door'||step==='inside';
    if(step==='door'){show(id,true);return;}
    hideCard();
    if(!id)return;
    get('.service-trip b').textContent=byId.get(id)?.name||'入口導引';
    get('.service-trip span').textContent=text;
    cancel.hidden=step==='back';details.hidden=step==='back';
    cancel.textContent=step==='r6'?'返回跑步路線':'取消導引';
  }
  function destination(gate,gap,camera){
    if(gap>3&&gap<31)drawPins([{gate,gap,final:true}],camera);
    else clearPins();
  }
  function decorate(place){
    const id=place.p.poiId;
    launch.dataset.id=id;launch.textContent='帶我過去';
    launch.hidden=!!activeId||!options.has(id)||!!stationChoice?.(id);
    const pin=place.p.poiId==='aozihdi'?place.p.exits?.find(e=>String(e.number)==='1'):null;
    const exit=stationExitById.get(options.get(id)?.gate.exitId);
    const gate=options.get(id)?.gate;
    const approach=place.walk?.wheel?.modes.includes(mode)?place.walk.wheel:place.walk;
    const entrance=approach?.portal??gate?.entrance??approach?.points.at(-1);
    const destination=(id==='ferry'||place.walk?.directions)&&entrance?{coordinates:[22.61-entrance.z/110750,120.29+entrance.x/102820]}:pin||place.p;
    const url=mapsUrl(exit?{coordinates:[exit.lat,exit.lon]}:destination,true);
    const lake=id==='heart'&&byId.has('antai-wc');
    alternative.hidden=!lake;
    nav.hidden=lake||!url||mode==='wheelchair'&&!!place.walk?.wheelLimit;
    if(nav.hidden)nav.removeAttribute('href');else nav.href=url;
    extra.hidden=launch.hidden&&nav.hidden&&alternative.hidden;
  }
  function reset(){
    state.reset();options.clear();hideCard();clearPins();
    activeId=null;phase='';find.disabled=false;trip.hidden=true;
  }
  // An entrance reached on foot can still have its street card and
  // projected pins on screen. Street updates stop until the run resumes.
  function station(code){
    if(code){
      if(reading&&card.dataset.station===code)state.dismiss(reading);
      reset();
    }
    find.disabled=!!code||!!activeId;
  }
  return {update,journey,destination,decorate,reset,station,gate:id=>options.get(id)?.gate,has:id=>options.has(id),
    dispose(){
      signals.abort();root.remove();setting.remove();expand.remove();shrink.remove();find.remove();
      extra.remove();dialog.classList.remove('service-sheet');
      shell.replaceWith(stage,moves);
    }};
}

// Short, two-tone chevrons remain visible even when the optional GPX marks
// are off. Only the portion in front of the walker is drawn.
export function serviceArrows(scene){
  const geo=new THREE.BufferGeometry(),verts=new Float32Array(18*2*10);
  const attribute=new THREE.BufferAttribute(verts,3);
  geo.setAttribute('position',attribute);
  const colors=[];
  for(let n=0;n<10;n++)for(const color of [0x064f55,0xffec94]){
    const ink=new THREE.Color(color);
    for(let i=0;i<6;i++)colors.push(ink.r,ink.g,ink.b);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
  const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  return {
    draw(from,to,getPoint,world=scene,layer=0){
      if(mesh.parent!==world)world.add(mesh);
      mesh.layers.set(layer);
      const dir=Math.sign(to-from);let i=0;
      const delta=Math.abs(to-from);
      for(let d=delta%2.5+.34;d<=delta+.01&&i<verts.length;d+=2.5){
        const at=from+dir*d;
        const a=getPoint(at),b=getPoint(at+dir*.26);
        const dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz)||1;
        const v=(s,t,h)=>{verts[i++]=a.x+(s*dx-t*dz)/n;verts[i++]=a.y+h;verts[i++]=a.z+(s*dz+t*dx)/n;};
        for(const [w,y] of [[.39,.047],[.26,.052]])for(const side of [-1,1]){
          v(-.12*w,0,y);v(-w,side*w,y);v(w,0,y);
        }
      }
      attribute.needsUpdate=true;geo.setDrawRange(0,i/3);mesh.visible=i>0;
    },
    hide(){mesh.visible=false;},dispose(){mesh.parent?.remove(mesh);mat.dispose();geo.dispose();}
  };
}
