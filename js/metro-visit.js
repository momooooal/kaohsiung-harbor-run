import {makePlan,entrance,connection,stationRoutes,stations,lockerInfo,floors,level} from './metro-plan.js?v=kai27k';
import {navigator,stepFree,floorName} from './metro-motion.js?v=ride29c';
import {buildRoom} from './metro-room.js?v=ride29c';
import {metroExterior,setMetroReplacement} from './metro-exterior.js?v=ride29c';
import {liftModels} from './metro-lifts.js?v=park27i';
import {restingContactY} from './route-actor.js?v=r9-3';
import {streetOpening} from './metro-mouth.js?v=ride29c';
import {MODES} from './explore.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const el=id=>document.getElementById(id);
function label(id,plan){
  if(plan.nodes[id].type==='lift')return plan.nodes[id].name+'・'+floorName(plan.nodes[id]);
  if(plan.code==='R13'&&plan.nodes[id].type==='toilet')return plan.nodes[id].name;
  if(id==='wc')return '廁所與無障礙廁所・'+({R13:1,R8:3,R9:1,R7:4,R6:1})[plan.code]+' 號口側';
  if(id==='platform')return 'B2 月台（需驗票）';
  return plan.nodes[id].name;
}

function drawMini(ctx,plan,walk,p,heading){
  const path=walk.path(),floor=level(p.y);
  const f=n=>level(n.y)===floor;
  const sc=floor===0?.8:1.34;
  const xy=q=>[75+sc*(q.x-p.x),55+sc*(q.z-p.z)];
  ctx.clearRect(0,0,150,110);ctx.lineCap='round';
  const draw=(a,b,color,w)=>{
    ctx.beginPath();ctx.moveTo(...xy(a));ctx.lineTo(...xy(b));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
  };
  for(const {a,b,kind,width} of plan.edges){
    if(!f(a)&&!f(b))continue;
    draw(a,b,kind==='gate'?'#db9064':kind==='stair'?'#b5b799':'#b6cdd4',Math.max(3,width*sc));
  }
  if(!walk.free)for(let i=1;i<path.length&&f(path[i-1]);i++)draw(path[i-1],path[i],'#007063',2.5);
  ctx.font='bold 11px sans-serif';ctx.textAlign='center';
  for(const n of Object.values(plan.nodes)){
    if(!f(n))continue;
    const txt=({exit:n.id.slice(3),lift:'↕',locker:'寄',toilet:'廁'})[n.type];if(!txt)continue;
    ctx.fillStyle='#083d47';ctx.fillText(txt,...xy(n));
  }
  ctx.save();ctx.translate(75,55);ctx.rotate(-heading);
  ctx.fillStyle='#ec591d';ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(-5,-5);ctx.lineTo(5,-5);ctx.closePath();ctx.fill();ctx.restore();
}

export function metroController({home,stage,scene,mini,street,roadGap,begin,finish,focus,redraw,sectionId,modeOf}){
  const codes=stationRoutes[home];if(!codes)return;
  const plans=codes.map(makePlan);
  const panel=document.createElement('section');panel.className='metro-panel';
  panel.hidden=true;
  panel.innerHTML='<div class="metro-start"><button type="button" class="metro-near" hidden></button></div>'+
    '<div class="metro-pick" hidden><label>前往<select id="metro-target"></select></label><button type="button" id="metro-guide">帶我過去</button><button type="button" id="metro-free">自由走動</button><button type="button" id="metro-back">回主線</button></div>';
  const shell=stage.closest('.run-screen')||stage;
  if(shell===stage)stage.before(panel);else shell.prepend(panel);
  const hud=document.createElement('div');hud.className='metro-hud';hud.hidden=true;
  hud.innerHTML='<b></b><span></span><button id="metro-act" type="button" hidden></button>';
  stage.append(hud);
  hud.addEventListener('pointerdown',e=>e.stopPropagation());
  const details=document.createElement('div');details.className='metro-details';details.hidden=true;
  (stage.nextElementSibling||shell).after(details);
  // Keep station-only controls out of the route toolbar, even in fullscreen.
  const picker=document.createElement('dialog');
  picker.className='metro-chooser';picker.setAttribute('aria-labelledby','metro-title');
  picker.innerHTML=`<form method="dialog">
    <header><h3 id="metro-title"></h3><button aria-label="關閉站內服務" value="cancel">關閉</button></header>
    <label>從哪裡出發<select id="metro-entry"></select></label>
    <fieldset><legend>想去哪裡？</legend><div class="metro-purposes">
      <button type="button" data-purpose="toilet">找廁所</button>
      <button type="button" data-purpose="locker">找置物櫃</button>
      <button type="button" data-purpose="lift">使用電梯</button>
      <button type="button" data-purpose="street">選擇出口</button>
    </div></fieldset>
    <label>目的地<select id="metro-destination"></select></label>
    <details class="metro-rates" hidden><summary>置物櫃尺寸與費用</summary><div></div></details>
    <p id="metro-note" role="status"></p>
    <button type="button" id="metro-enter">開始引導</button>
  </form>`;
  panel.after(picker);
  const places=el('metro-destination'),note=el('metro-note');
  const output=el('preview-position'),access=el('preview-access'),entry=el('metro-entry'),target=el('metro-target');
  const near=panel.querySelector('.metro-near'),pick=panel.querySelector('.metro-pick'),action=el('metro-act');
  let tip;const offered=new Set();
  let walk,plan,room,lift,player,heading,elapsed=0,step=0,lastInfo='',nearby,returnTarget;
  const exteriors=plans.map(p=>{
    const ext=metroExterior(p,THREE);scene.add(ext.group);
    return ext;
  });
  const lookup=document.querySelector('select[aria-label="沿途服務資訊"]');
  const disabledBefore=new Map();
  const controls=['preview-mode','preview-travel','preview-guides','preview-stop','preview-reset','o1-start','preview-spur'].map(el).concat(lookup).filter(Boolean);
  // One shell per station, shared by street, service picker and direct
  // visits. Keep it mounted across the threshold, including the lift.
  const windows=new Set(['R9']),opening=streetOpening(plans.filter(p=>windows.has(p.code)));
  let shellPlan,building,standby,clock=0;
  function release(){
    if(!building)return;
    opening.close();
    scene.remove(building.room);
    setMetroReplacement(scene,shellPlan.code,false);
    standby.dispose();building.dispose();building=shellPlan=standby=null;
  }
  function expose(base,p,nav){
    if(!windows.has(base.code))return;
    const fresh=shellPlan?.code!==base.code;
    if(fresh){
      release();shellPlan=base;building=buildRoom(base,THREE);
      building.room.children.filter(o=>o.isLight).forEach(l=>l.visible=false);
      scene.add(building.room);
      standby=liftModels(THREE,building.room,nav.cars);
    }
    if(fresh||nav===walk&&nav!==building.nav){
      if(!fresh){standby.dispose();standby=liftModels(THREE,building.room,nav.cars);}
      building.nav=nav;
    }
    if(fresh)setMetroReplacement(scene,base.code,true);
    opening.open(scene,p,base.code,fresh);
  }
  function stop(){
    if(!walk)return;
    if(player){scene.add(player);player.visible=true;}
    if(room!==building){lift.dispose();room.dispose();setMetroReplacement(scene,plan.code,false);}
    panel.hidden=near.hidden=true;panel.firstElementChild.hidden=false;pick.hidden=hud.hidden=details.hidden=true;stage.classList.remove('in-metro');
    controls.forEach(b=>b.disabled=disabledBefore.get(b));
    for(const k of ['station','metroAt','metroGoal','metroStep','metroMeters','level','metroPose'])delete output.dataset[k];
    mini.canvas.setAttribute('aria-label','路徑與面向');
    walk=plan=player=null;lastInfo='';heading=undefined;
  }
  function guide(id){
    if(!walk)return;
    tip=null;
    if(walk.choose(id))target.value=id;
    else target.value=walk.goal?.id||'';
    el('metro-free').textContent=walk.free?'繼續引導':'自由走動';
    focus();redraw();
    // Keep the destination, the lift control and the direction pad together
    // when returning from the phone's native select sheet.
    if(stage.scrollIntoView&&window.innerWidth<=660)
      stage.scrollIntoView({block:'center',behavior:'instant'});
  }
  function stationChoice(id){
    const code={r8:'R8',r9:'R9',aozihdi:'R13',kaixuan:'R6',shihjia:'R7'}[id];
    const base=plans.find(p=>p.code===code);
    if(walk||!base)return;
    return {code,text:'查看站內服務',open:()=>offer(base)};
  }
  function offer(base){
    if(walk||!base||picker.open)return false;
    const {code,lifts,info,targets,nodes}=base;
    const wheel=stepFree(modeOf()),local=nearby?.[0]===code&&nearby[1];
    const allowed=n=>!wheel||!!lifts[n];
    const entrances=Object.keys(info);
    const preferred=base.joins.find(allowed)||entrances.find(allowed);
    el('metro-title').textContent=code+' '+base.name+'站・站內服務';
    entry.replaceChildren();
    if(local)entry.add(new Option('目前位置・'+local+' 號出口附近','here'));
    for(const n of entrances){
      const opt=new Option(n+' 號出口外'+(lifts[n]?'（有電梯）':''),code+'-'+n);
      opt.disabled=!allowed(n);entry.add(opt);
    }
    entry.value=local?'here':code+'-'+preferred;
    function describe(){
      const here=entry.value==='here',lift=lifts[nodes[places.value]?.lift];
      const dest=nodes[places.value],rates=picker.querySelector('.metro-rates');
      rates.hidden=!dest?.bank;rates.open=false;
      if(dest?.bank)rates.lastElementChild.replaceChildren(...lockerInfo(dest).map(line=>{
        const row=document.createElement('div');row.textContent=line;return row;
      }));
      const alert=code==='R13'&&dest?.type==='toilet'?'無障礙廁所請依 1 號出口側現場標示。':lift?.key==='P'?'月台電梯位於付費區，須通過閘門。':
        wheel?'無階動線請走 '+entrances.filter(n=>lifts[n]).join('、')+' 號出口電梯。':
        modeOf()==='bike'?'請在站外停車，進站後改用步行。':'';
      note.textContent=(here?'從跑步路線走到入口，回程接回原處。':'從指定出口外預覽，回程沿站外通道接回跑線。')+alert;
      el('metro-enter').textContent=here?'從這裡出發':'從入口外預覽';
    }
    function choose(kind){
      for(const b of picker.querySelectorAll('[data-purpose]'))b.setAttribute('aria-pressed',String(b.dataset.purpose===kind));
      places.replaceChildren();
      if(kind==='lift'){
        for(const l of Object.values(lifts)){
          // Select a waiting area, never a cabin or a floor that this lift skips.
          places.add(new Option(label(l.u.id,base)+(l.key==='P'?'（需驗票）':''),l.u.id));
        }
        const n=entry.value==='here'?local:entry.value.split('-')[1];
        if(lifts[n])places.value=lifts[n].u.id;
      }else{
        for(const id of targets.filter(id=>nodes[id].type===kind)){
          const street=kind==='street',n=id.slice(6);
          const opt=new Option(label(id,base),street?entrance(base,n,wheel):id);
          if(street&&!allowed(n)){opt.disabled=true;opt.textContent+='（無地面電梯）';}
          places.add(opt);
        }
        places.selectedIndex=[...places.options].findIndex(o=>!o.disabled);
      }
      describe();
    }
    picker.querySelectorAll('[data-purpose]').forEach(b=>b.onclick=()=>choose(b.dataset.purpose));
    places.onchange=describe;
    entry.onchange=()=>picker.querySelector('[data-purpose="lift"][aria-pressed="true"]')?choose('lift'):describe();
    el('metro-enter').onclick=()=>{
      const here=entry.value==='here',n=here?local:entry.value.split('-')[1];
      if(here&&(nearby?.[0]!==code||nearby[1]!==n)){note.textContent='已離開入口，請重新選擇出發位置。';return;}
      if(places.value&&start(code,n,here,places.value)){picker.close();focus();}
      else note.textContent='請先結束目前的導引，再選擇入口。';
    };
    choose('toilet');picker.showModal();return true;
  }
  function start(code,n,fromRoad=false,goal='wc'){
    if(walk)return;
    const source=plans.find(p=>p.code===code);if(!source?.info[n])return;
    const mode=modeOf(),wheel=stepFree(mode);
    if(wheel&&!source.lifts[n]&&!(fromRoad&&source.accessibleJoin?.[n])){
      access.textContent='無階動線請選 '+source.name+'站 '+Object.keys(source.info).filter(i=>source.lifts[i]).join('、')+' 號出口電梯。';
      entry.value='';return;
    }
    const route=begin(source,n,fromRoad);
    if(!route){entry.value='';return;}
    plan=route.plan;returnTarget=route.join;
    const start=fromRoad?returnTarget:entrance(plan,n,wheel);
    offered.clear();tip=null;
    walk=navigator(plan,start,modeOf());
    if(windows.has(code)){
      street(walk.point());expose(plan,walk.point(),walk);
      room=building;lift=standby;
    }else{
      release();room=buildRoom(plan,THREE);lift=liftModels(THREE,room.room,walk.cars);
      setMetroReplacement(scene,code,true);
    }
    panel.hidden=false;panel.firstElementChild.hidden=true;pick.hidden=hud.hidden=false;stage.classList.add('in-metro');
    controls.forEach(b=>{disabledBefore.set(b,b.disabled);b.disabled=true;});
    output.dataset.station=code;mini.canvas.setAttribute('aria-label',plan.name+'站當層動線');
    target.replaceChildren();
    const serviceTargets=plan.targets.filter(t=>!t.startsWith('street'));
    const streetTargets=plan.targets.filter(t=>t.startsWith('street'));
    // The outdoor and B1 landing of each lift are distinct destinations.
    const landings=Object.values(plan.lifts).flatMap(l=>[l.d.id,l.u.id]);
    for(const id of [...serviceTargets,...streetTargets,...landings,returnTarget]){
      const option=new Option(id===returnTarget?'回到跑步路線':label(id,plan),id.startsWith('street')?entrance(plan,id.slice(6),wheel):id);
      if(wheel&&id.startsWith('street')&&!plan.lifts[id.slice(6)]){option.disabled=true;option.textContent+='（無地面電梯）';}
      target.add(option);
    }
    guide(goal);
    stage.scrollIntoView({block:'center',behavior:'instant'});return true;
  }
  near.onclick=()=>{if(nearby)offer(plans.find(p=>p.code===nearby[0]));};
  el('metro-back').onclick=()=>guide(returnTarget);
  el('metro-guide').onclick=()=>guide(target.value);
  target.onchange=()=>guide(target.value);
  el('metro-free').onclick=()=>{walk.toggle();el('metro-free').textContent=walk.free?'繼續引導':'自由走動';focus();redraw();};
  action.onclick=()=>{
    if(!walk)return;
    if(walk.action)walk.activate();
    else if(walk.at?.id===returnTarget){stop();finish();return;}
    else if(walk.arrived&&!walk.free&&walk.at?.type==='lift'){
      const car=walk.cars[walk.at.lift];
      guide((walk.at===car.u?car.d:car.u).id);
      if(walk.action?.kind==='call')walk.activate();
    }
    else if(walk.arrived)guide(returnTarget);
    else if(tip)guide(tip.id);
    focus();redraw();
  };
  function update(p,mode,hidden,dt=0){
    if(walk)return;
    clock+=dt;
    const local=plans.find(base=>windows.has(base.code)&&Object.keys(base.info).some(n=>
      dist(p,base.nodes['out'+n])<(shellPlan?.code===base.code?125:95)));
    if(local){
      expose(local,p,shellPlan?.code===local.code?building.nav:navigator(local,'street1','walk'));
      building.update(building.nav.cars,false,building.room,p,clock*.62);standby.update(building.room);
    }else release();
    let gap=Infinity;nearby=null;
    if(!hidden)for(const pl of plans)for(const n of pl.joins){
      if(stepFree(mode)&&!pl.lifts[n]&&!pl.accessibleJoin?.[n])continue;
      const d=roadGap?roadGap(pl,n,stepFree(mode)):dist(p,pl.anchors?.[n]||pl.nodes[connection(pl,n,stepFree(mode))]);
      if(d<gap&&d<(roadGap?35:pl.nearRadius?.[n]||10)){gap=d;nearby=[pl.code,n];}
    }
    // The route may already be showing a service card for this station.
    const shown=stage.querySelector('.service-note:not([hidden])');
    const hiddenPrompt=!nearby||el('preview-reminders')?.checked===false||shown?.dataset.station===nearby[0];
    if(panel.hidden!==hiddenPrompt)panel.hidden=near.hidden=hiddenPrompt;
    if(nearby){
      const text=stations[nearby[0]]+'站・查看站內服務';
      if(near.textContent!==text)near.textContent=text;
    }
  }
  function show(p,mode){
    const n=walk.at,e=walk.step,c=Object.values(walk.cars).find(c=>c.state!=='idle'),a=walk.action;
    const id=n?.id||'',here=walk.arrived,goal=walk.goal;
    const floor=level(p.y);
    output.dataset.metroAt=id;output.dataset.metroGoal=goal.id;output.dataset.metroStep=e?e.a.id+'-'+e.b.id:'';
    output.dataset.metroMeters=walk.travel.toFixed(2);output.dataset.level=String(floor);
    output.dataset.metroPose=[p.x,p.y,p.z].map(x=>x.toFixed(2)).join(',');
    const name=plan.code+' '+plan.name+'站・'+floors[floor]+(floor?(walk.paid?'・付費區':'・非付費區'):'');
    const destination=goal.id===returnTarget?'跑步路線':label(goal.id,plan);
    let hint=walk.free?'← → 轉身，↑ ↓ 前進或後退':'按 ↑ 前往'+destination;
    let button='';
    if(here){
      hint='已到達 '+destination;
      if(goal.type==='street')button='引導回跑步路線';
    }
    if(n?.type==='lift'&&!a&&!c&&!here&&walk.cars[n.lift].open===1)hint='門已開，按 ↑ 進入電梯';
    if(n?.type==='cab'&&!a&&!c)hint='已到站，按 ↑ 走出電梯';
    if(id===returnTarget&&here)button='繼續跑步';
    if(c)hint=c.state==='opening'?'開門中':c.state==='closing'?'關門中':c.passenger?'電梯行進中':'等候電梯';
    if(a){
      button=a.label;
      hint=a.kind==='gate'?'需持票通過閘門':a.car.title+(a.kind==='call'?'・請先按鈕':'・請選樓層');
    }
    // Announce only along the same public corridor, never through a floor or wall.
    if(!a&&!c&&!here&&!walk.paid&&floor===1&&(!e||e.kind==='hall')){
      for(const link of plan.edges){
        const dest=link.b;
        if(!['locker','toilet'].includes(dest.type)||dest===goal)continue;
        if(link.a!==n&&link.a!==e?.a&&link.a!==e?.b&&link!==e)continue;
        if(dist(p,link.a)<5&&!offered.has(dest)){
          tip=dest;offered.add(dest);break;
        }
      }
      if(tip&&tip!==goal&&dist(p,tip)<12){
        hint=tip.bank?'這裡可以寄放物品':'需要找廁所嗎？';button='帶我過去';
      }else tip=null;
    }else tip=null;
    if(walk.phase)hint=walk.phase==='leave'?'跨出電扶梯':walk.phase==='level'?'即將抵達，請準備離梯':'電扶梯上行・站穩即可，無須按住前進';
    if(walk.message)hint=walk.message;
    if(n?.type==='lift'&&here&&!walk.free&&!c){
      const car=walk.cars[n.lift];
      hint='已到達 '+label(id,plan);
      button=car.y===n.y&&car.open===1?'引導進入電梯':'呼叫電梯';
    }
    if(e?.kind==='stair'&&!here)hint=(e.escalator==='only'||e.shihjia&&e.ascending?'電扶梯':'樓梯')+'・'+hint;
    const key=[name,hint,button,id,walk.free].join('/');
    if(lastInfo===key)return;lastInfo=key;
    hud.firstElementChild.textContent=name;hud.children[1].textContent=hint;
    action.textContent=button;action.hidden=!button;
    output.textContent=name+'　'+hint;
    access.textContent=stepFree(mode)?'沿電梯動線移動，實際通行與電梯狀態請依現場為準。':'按 ↑ 沿引導走、↓ 折返。自由走動時用左右鍵轉向，可隨時改選目的地。';
    details.replaceChildren();details.hidden=true;
    if(n?.type==='locker'||n?.type==='toilet'){
      details.hidden=false;
      for(const line of n.bank?['B1 穿堂・非付費區',...lockerInfo(n)]:[label(id,plan),'穿堂層・非付費區。開站期間請依現場指標使用。']){
        const item=document.createElement('div');item.textContent=line;details.append(item);
      }
    }
  }
  function render({dt,input,turn,look,pitch,third,avatar,camera,renderer,mode}){
    elapsed+=dt;let delta=0;
    while(dt>0){const h=Math.min(.035,dt);delta+=walk.move(h,input,turn);dt-=h;}
    const p=walk.point(),e=walk.step;
    const connected=building===room;
    const outdoor=level(p.y)===0&&e?.kind!=='stair'&&e?.kind!=='lift';
    // R9's garden is open to the sky. Near its lip draw the park first,
    // then its actual sunken stair court (and the player) above the city's
    // continuous terrain. Leave the road and park meshes intact elsewhere.
    const rim=plan.nodes.out1;
    const openShihjia=plan.code==='R7'&&p.y>-.8&&
      (e?.shihjia||e?.shihjiaApron||outdoor&&Math.hypot(p.x-rim.x,p.z-rim.z)<4.1);
    const openKaixuan=plan.code==='R6'&&p.y>-1.8&&(
      e?.stairHeight||outdoor&&[1,3].some(n=>
        walk.at===plan.nodes['out'+n]||walk.at===plan.nodes['street'+n]||
        e?.kind==='street'&&e.a===plan.nodes['out'+n]));
    const garden=openKaixuan||openShihjia||plan.code==='R9'&&p.y>-3&&
      (e?.garden||outdoor&&Math.hypot(p.x-rim.x,p.z-rim.z)<7);
    const world=connected||outdoor&&!garden?scene:room.room;
    if(connected||outdoor||garden)street(new THREE.Vector3(p.x,p.y,p.z));
    if(connected)expose(plan,p,walk);
    const host=connected?room.room:garden?scene:world;
    room.update(walk.cars,walk.gate,host,p,walk.belt);lift.update(host);
    player=avatar.root;player.userData.metroActor=true;
    if(player.parent!==world)world.add(player);
    const target=walk.heading;
    if(heading==null)heading=target;
    const diff=target-heading;
    heading+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-Math.max(0,elapsed-step)*10));step=elapsed;
    player.position.set(p.x,p.y-restingContactY(mode),p.z);
    player.rotation.y=heading+Math.PI;
    const stepping=delta>.00001&&(!walk.phase||walk.phase==='leave')&&!e?.ascending;
    const feet=p.stair?.foot?side=>{
      const contact=p.stair.foot(side,stepping);
      return {height:contact.h-p.stair.h,z:(p.s-contact.s)*Math.cos(heading-Math.atan2(e.b.x-e.a.x,e.b.z-e.a.z))};
    }:walk.phase&&walk.phase!=='leave'?()=>({height:0,z:0}):null;
    avatar.pose(walk.travel,stepping,false,0,feet);
    const yaw=heading+look,aim=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    const cabin=e?.kind==='lift'||e?.kind==='board'||walk.at?.type==='cab';
    const eye=mode==='wheelchair'?1.23:MODES[mode].eye;
    const centre=new THREE.Vector3(p.x,p.y+eye,p.z);
    const slope=e?.kind==='stair'?(e.b.y-e.a.y)/e.length*Math.cos(Math.atan2(e.b.x-e.a.x,e.b.z-e.a.z)-yaw):0;
    const close=walk.at?.type==='locker'||walk.at?.type==='toilet';
    const boom=cabin?.68:walk.phase?1.97:e?.kind==='stair'?1.65:2.24;
    if(third&&!(cabin&&plan.code==='R9')){
      camera.position.copy(centre).addScaledVector(aim,-boom);
      camera.position.y+=.58+pitch-slope*boom;
      camera.lookAt(centre.clone().addScaledVector(aim,.85));player.visible=true;
    }else{
      camera.position.copy(centre);if(close&&!walk.free&&Math.abs(look)<.5)camera.position.addScaledVector(aim,-1.15);const plaza=plan.code==='R9'&&['court','gardenHall','threshold'].includes(e?.a.id);
      aim.y=Math.tan(pitch+(plaza ? .12 : e?.upOnly ? .09 : -.105))+slope*.82;camera.lookAt(centre.clone().add(aim));player.visible=false;
    }
    // Keep the entire lift doorway in a narrow view without moving the rider.
    if(!third&&walk.at?.type==='lift'){
      const car=walk.cars[walk.at.lift];
      if(car.open<1&&(Math.sin(yaw)*car.dx+Math.cos(yaw)*car.dz)*(car.through&&car.y===car.lower?-1:1)<-.86){
        camera.position.addScaledVector(aim,-.82*(1-car.open));
        camera.lookAt(centre.clone().add(aim).add(new THREE.Vector3(0,.24*(1-car.open),0)));
      }
    }
    drawMini(mini,plan,walk,p,yaw);show(p,mode);
    if(!connected&&garden&&camera.position.y>.18){
      const background=world.background,clear=renderer.autoClear,visible=room.staticGroup.visible;
      try{
        renderer.render(scene,camera);
        if(!openKaixuan)room.staticGroup.visible=false;
        world.background=null;renderer.autoClear=false;
        renderer.clearDepth();renderer.render(world,camera);
      }finally{
        renderer.autoClear=clear;world.background=background;room.staticGroup.visible=visible;
      }
    }else renderer.render(world,camera);
  }
  const direct=/^metro-(r\d+)-(\d)$/.exec(sectionId||'');
  return {get active(){return !!walk;},get choosing(){return picker.open;},start,update,render,stop,plans,stationChoice,
    openDirect(){if(direct)start(direct[1].toUpperCase(),direct[2]);},
    release,dispose(){stop();release();for(const e of exteriors){scene.remove(e.group);e.dispose();}hud.remove();picker.remove();panel.remove();details.remove();}};
}
