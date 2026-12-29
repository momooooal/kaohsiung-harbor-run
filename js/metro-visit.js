import {makePlan,entrance,connection,hallAt,routeJoin,stationRoutes,stations,lockerInfo,floors,level} from './metro-plan.js?v=doors31';
import {navigator,stepFree,floorName,directions,beforeDescent} from './metro-motion.js?v=doors31';
import {approaches,outsideFooting} from './metro-approach.js?v=doors31';
import {buildRoom} from './metro-room.js?v=doors31';
import {metroExterior,setMetroReplacement} from './metro-exterior.js?v=ride29k';
import {liftModels} from './metro-lifts.js?v=ride29k';
import {restingContactY} from './route-actor.js?v=r9-3';
import {streetOpening} from './metro-mouth.js?v=ride29p';
import {MODES} from './explore.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const el=id=>document.getElementById(id);
function label(id,plan){
  if(id==='court'||/^base\d+$/.test(id))return 'B1 非付費穿堂・'+(id==='court'?'1':id.slice(4))+' 號口側';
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
  // Distances to secondary doors follow their actual pavement and zebra.
  // A nearby station must not activate a portal across a carriageway.
  const approachesByMode=[false,true].map(wheel=>plans.flatMap(base=>
    Object.keys(base.info).flatMap(n=>{
      const join=routeJoin(base,n,wheel);
      if(!join)return [];
      const start=base.nodes[connection(base,join,wheel)];
      const end=base.nodes[entrance(base,n,wheel)];
      const extra=n===join?0:directions(base,end,wheel?'wheelchair':'walk',true).get(start)?.cost;
      return Number.isFinite(extra)?[{base,n,join,start,extra}]:[];
    })));
  const panel=document.createElement('section');panel.className='metro-panel';
  panel.hidden=true;
  panel.innerHTML='<div class="metro-start"><button type="button" id="metro-walk" hidden></button><button type="button" class="metro-near" hidden></button></div>'+
    '<div class="metro-pick" hidden><label>前往<select id="metro-target"></select></label><button type="button" id="metro-guide">帶我過去</button><button type="button" id="metro-free">自由走動</button><button type="button" id="metro-steps" hidden>走樓梯出站</button><button type="button" id="metro-back">回主線</button></div>';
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
      <button type="button" data-purpose="hall">非付費穿堂</button>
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
  const enter=el('metro-walk'),walks=approaches[home];
  let tip;const offered=new Set();
  let walk,plan,player,heading,elapsed=0,step=0,lastInfo='',nearby,returnTarget;
  let door,route,rejoining,returning,previousInput=0,legs=[];
  const stairButton=el('metro-steps');
  let ridingView=0,tilt=0;
  const exteriors=plans.map(p=>{
    const ext=metroExterior(p,THREE);scene.add(ext.group);
    return ext;
  });
  const lookup=document.querySelector('select[aria-label="沿途服務資訊"]');
  const disabledBefore=new Map();
  const controls=['preview-mode','preview-travel','preview-guides','preview-stop','preview-reset','o1-start','preview-spur'].map(el).concat(lookup).filter(Boolean);
  // One shell per station, shared by street, service picker and direct
  // visits. Keep it mounted across the threshold, including the lift.
  const opening=streetOpening(plans);
  let shellPlan,building,standby,clock=0;
  function release(){
    if(!building)return;
    opening.close();
    scene.remove(building.room);
    setMetroReplacement(scene,shellPlan.code,false);
    standby.dispose();building.dispose();building=shellPlan=standby=null;
  }
  function expose(base,p,nav){
    const fresh=shellPlan?.code!==base.code;
    if(fresh){
      release();shellPlan=base;building=buildRoom(base,THREE);
      building.room.children.filter(o=>o.isLight).forEach(l=>l.visible=false);
      building.room.userData.metroShell=true;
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
    panel.hidden=enter.hidden=near.hidden=true;panel.firstElementChild.hidden=false;pick.hidden=hud.hidden=details.hidden=true;stage.classList.remove('in-metro');
    controls.forEach(b=>b.disabled=disabledBefore.get(b));
    for(const k of ['station','outside','metroAt','metroGoal','metroStep','metroMeters','level','metroPose','metroHeading','metroDoor','ridePhase'])delete output.dataset[k];
    mini.canvas.setAttribute('aria-label','路徑與面向');
    walk=plan=player=route=rejoining=null;lastInfo='';heading=undefined;ridingView=tilt=previousInput=0;legs=[];
  }
  function streetDoor(node){
    const wheel=stepFree(modeOf());
    return node&&Object.keys(plan.info).find(n=>(!wheel||plan.lifts[n])&&node.id===entrance(plan,n,wheel));
  }
  function outsideNow(){
    const p=walk.point(),e=walk.step;
    return level(p.y)===0&&(!e||e.kind==='street'||beforeDescent(e,p)>=0);
  }
  function advance(){
    while(walk.arrived&&legs.length){
      const [id,options]=legs.shift();
      if(!walk.choose(id,options)){legs=[];break;}
    }
  }
  function guide(id,options={},keepInput=false){
    if(!walk)return;
    const enRoute=legs.length&&walk.goal?.id===entrance(plan,door,stepFree(modeOf()));
    tip=null;legs=[];returning=id==='run';
    const wheel=stepFree(modeOf());
    const from=streetDoor(walk.at);
    if(from&&!options.approach)door=from;
    const street=entrance(plan,door,wheel);
    if(returning){
      rejoining=route.rejoin?.(door);
      returnTarget=rejoining?.join||route.join;
      if(!outsideNow())legs.push([street,options]);
      legs.push([returnTarget,{surface:true}]);
    }else if(id.startsWith('outside-')){
      legs.push([id.slice(8),{surface:true}]);
    }else{
      // Walking from the run uses a surface path to this particular door.
      // Choosing the same exit still means going down to B1 first.
      if((options.approach||enRoute||walk.free&&outsideNow())&&walk.at?.id!==street)legs.push([street,{surface:true}]);
      if(outsideNow()&&id===street)legs.push([hallAt(plan,door,wheel),options]);
      legs.push([id,options]);
    }
    const first=legs.shift();
    if(walk.choose(...first)){target.value=id;advance();}
    else{legs=[];returning=false;target.value=walk.goal?.id||'';}
    el('metro-free').textContent=walk.free?'繼續引導':'自由走動';
    // A held forward control can enter the doorway during render. Focusing
    // or scrolling here would release the active key / pointer capture.
    if(keepInput)return;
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
    const primary=walks[code].exit;
    const preferred=allowed(primary)?primary:base.accessibleJoin?.[primary]||entrances.find(allowed);
    el('metro-title').textContent=code+' '+base.name+'站・站內服務';
    entry.replaceChildren();
    if(local)entry.add(new Option('目前位置・'+local+' 號出口附近','here'));
    if(local)for(const n of entrances)if(n!==local&&allowed(n))
      entry.add(new Option('沿站外步道前往 '+n+' 號口','walk-'+n));
    for(const n of entrances){
      const opt=new Option(n+' 號出口外'+(lifts[n]?'（有電梯）':''),code+'-'+n);
      opt.disabled=!allowed(n);entry.add(opt);
    }
    entry.value=local?'here':code+'-'+preferred;
    function selected(){
      const n=entry.value==='here'?local:entry.value.split('-')[1];
      return wheel&&!lifts[n]?base.accessibleJoin?.[n]:n;
    }
    function describe(){
      const here=entry.value==='here'||entry.value.startsWith('walk-'),lift=lifts[nodes[places.value]?.lift];
      const dest=nodes[places.value],rates=picker.querySelector('.metro-rates');
      rates.hidden=!dest?.bank;rates.open=false;
      if(dest?.bank)rates.lastElementChild.replaceChildren(...lockerInfo(dest).map(line=>{
        const row=document.createElement('div');row.textContent=line;return row;
      }));
      const alert=code==='R13'&&dest?.type==='toilet'?'無障礙廁所請依 1 號出口側現場標示。':lift?.key==='P'?'月台電梯位於付費區，須通過閘門。':
        wheel?'無階動線請走 '+selected()+' 號口電梯。'+(code==='R6'?'3 號口只有樓梯與上行扶梯。':''):
        modeOf()==='bike'?'請在站外停車，進站後改用步行。':'';
      note.textContent=(here?'沿站外步道走到 '+selected()+' 號口。':'從指定出口外預覽。')+alert;
      el('metro-enter').textContent=here?'從這裡出發':'從入口外預覽';
    }
    function choose(kind){
      for(const b of picker.querySelectorAll('[data-purpose]'))b.setAttribute('aria-pressed',String(b.dataset.purpose===kind));
      places.replaceChildren();
      if(kind==='hall'){
        const n=selected();
        places.add(new Option('B1 非付費穿堂・'+n+' 號口側',hallAt(base,n,wheel)));
      }else if(kind==='lift'){
        for(const l of Object.values(lifts)){
          // Select a waiting area, never a cabin or a floor that this lift skips.
          places.add(new Option(label(l.u.id,base)+(l.key==='P'?'（需驗票）':''),l.u.id));
        }
        const n=selected();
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
    entry.onchange=()=>{
      const kind=picker.querySelector('[data-purpose][aria-pressed="true"]').dataset.purpose;
      if(kind==='lift'||kind==='hall')choose(kind);else describe();
    };
    el('metro-enter').onclick=()=>{
      const here=entry.value==='here'||entry.value.startsWith('walk-'),n=entry.value==='here'?local:selected();
      if(here&&(nearby?.[0]!==code||nearby[1]!==local)){note.textContent='已離開入口，請重新選擇出發位置。';return;}
      if(places.value&&start(code,n,here,places.value)){picker.close();focus();}
      else note.textContent='請先結束目前的導引，再選擇入口。';
    };
    choose('hall');picker.showModal();return true;
  }
  function walkIn(code,initial=false,n,goal){
    if(!walks[code]||modeOf()==='bike')return;
    return start(code,n||(nearby?.[0]===code&&nearby[1])||walks[code].exit,true,goal,initial);
  }
  enter.onclick=()=>{if(nearby)walkIn(nearby[0]);};
  function start(code,n,fromRoad=false,goal,initial=false){
    if(walk)return;
    n=String(n);
    const source=plans.find(p=>p.code===code);if(!source?.info[n])return;
    const mode=modeOf(),wheel=stepFree(mode);
    if(wheel&&!source.lifts[n]&&!(fromRoad&&source.accessibleJoin?.[n])){
      access.textContent='無階動線請選 '+source.name+'站 '+Object.keys(source.info).filter(i=>source.lifts[i]).join('、')+' 號出口電梯。';
      entry.value='';return;
    }
    route=begin(source,n,fromRoad);
    if(!route){entry.value='';return;}
    plan=route.plan;returnTarget=route.join;
    door=wheel&&!source.lifts[n]?source.accessibleJoin[n]:n;
    const start=initial&&!wheel?outsideFooting(plan,returnTarget,n,directions):fromRoad?returnTarget:entrance(plan,door,wheel);
    offered.clear();tip=null;
    walk=navigator(plan,start,modeOf());
    street(walk.point());expose(plan,walk.point(),walk);
    panel.hidden=false;panel.firstElementChild.hidden=true;pick.hidden=hud.hidden=false;
    controls.forEach(b=>{disabledBefore.set(b,b.disabled);b.disabled=true;});
    mini.canvas.setAttribute('aria-label',plan.name+'站當層動線');
    target.replaceChildren();
    const serviceTargets=plan.targets.filter(t=>!t.startsWith('street'));
    const halls=Object.keys(plan.info).filter(i=>!wheel||plan.lifts[i]).map(i=>hallAt(plan,i,wheel));
    const streetTargets=plan.targets.filter(t=>t.startsWith('street'));
    // The outdoor and B1 landing of each lift are distinct destinations.
    const landings=Object.values(plan.lifts).flatMap(l=>wheel&&l.key!=='P'&&l.u.id===entrance(plan,l.key,true)?[l.d.id]:[l.d.id,l.u.id]);
    for(const id of new Set([...halls,...serviceTargets,...streetTargets,...landings])){
      const option=new Option(label(id,plan),id.startsWith('street')?entrance(plan,id.slice(6),wheel):id);
      if(wheel&&id.startsWith('street')&&!plan.lifts[id.slice(6)]){option.disabled=true;option.textContent+='（無地面電梯）';}
      target.add(option);
    }
    for(const n of Object.keys(plan.info))if(!wheel||plan.lifts[n])
      target.add(new Option('沿站外步道到 '+n+' 號口','outside-'+entrance(plan,n,wheel)));
    target.add(new Option('回到跑步路線','run'));
    guide(goal||hallAt(plan,door,wheel),{approach:fromRoad&&!initial});
    stage.scrollIntoView({block:'center',behavior:'instant'});return true;
  }
  near.onclick=()=>{if(nearby)offer(plans.find(p=>p.code===nearby[0]));};
  el('metro-back').onclick=()=>guide('run');
  stairButton.onclick=()=>door==='1'&&outsideNow()?guide('base1',{downBelt:true}):guide('street'+door,{stairs:true});
  el('metro-guide').onclick=()=>guide(target.value);
  target.onchange=()=>guide(target.value);
  el('metro-free').onclick=()=>{walk.toggle();el('metro-free').textContent=walk.free?'繼續引導':'自由走動';focus();redraw();};
  action.onclick=()=>{
    if(!walk)return;
    if(walk.action)walk.activate();
    else if(walk.arrived&&returning&&walk.at?.id===returnTarget){
      const onReturn=rejoining?.finish;stop();onReturn?.();finish();return;
    }
    else if(outsideNow()&&(walk.free||walk.arrived)){guide(hallAt(plan,door,stepFree(modeOf())));return;}
    else if(walk.arrived&&walk.at?.id===hallAt(plan,door,stepFree(modeOf()))){
      guide(entrance(plan,door,stepFree(modeOf())));return;
    }
    else if(walk.arrived&&!walk.free&&walk.at?.type==='lift'){
      const car=walk.cars[walk.at.lift];
      guide((walk.at===car.u?car.d:car.u).id);
      if(walk.action?.kind==='call')walk.activate();
    }
    else if(walk.arrived)guide('run');
    else if(tip)guide(tip.id);
    focus();redraw();
  };
  function update(p,mode,hidden,dt=0){
    if(walk)return;
    clock+=dt;
    const local=plans.find(base=>Object.keys(base.info).some(n=>
      dist(p,base.nodes['out'+n])<(shellPlan?.code===base.code?180:145)));
    if(local){
      expose(local,p,shellPlan?.code===local.code?building.nav:navigator(local,'street1','walk'));
      building.update(building.nav.cars,false,building.room,p,clock*.62);standby.update(building.room);
    }else release();
    let gap=Infinity;nearby=null;
    if(!hidden)for(const {base:pl,n,join,start,extra} of approachesByMode[Number(stepFree(mode))]){
      const d=extra+(roadGap?roadGap(pl,join,stepFree(mode)):dist(p,pl.anchors?.[join]||start));
      if(d<gap&&d<(roadGap?35:pl.nearRadius?.[n]||10)){gap=d;nearby=[pl.code,n];}
    }
    // The route may already be showing a service card for this station.
    const shown=stage.querySelector('.service-note:not([hidden])');
    const hiddenPrompt=!nearby||el('preview-reminders')?.checked===false||shown?.dataset.station===nearby[0];
    const turn=nearby&&mode!=='bike';
    enter.hidden=!turn;near.hidden=hiddenPrompt;panel.hidden=hiddenPrompt&&!turn;
    if(nearby){
      if(turn){
        const base=plans.find(p=>p.code===nearby[0]);
        const n=stepFree(mode)&&!base.lifts[nearby[1]]?base.accessibleJoin[nearby[1]]:nearby[1];
        const name=base.name+'站 '+n+' 號口・'+(stepFree(mode)?'電梯進站':'步行進站');
        if(enter.textContent!==name)enter.textContent=name;
      }
      const text=stations[nearby[0]]+'站・查看站內服務';
      if(near.textContent!==text)near.textContent=text;
    }
  }
  function show(p,mode){
    const n=walk.at,e=walk.step,c=Object.values(walk.cars).find(c=>c.state!=='idle'),a=walk.action;
    const id=n?.id||'',here=walk.arrived&&!legs.length,goal=plan.nodes[legs.at(-1)?.[0]]||walk.goal;
    const floor=level(p.y);
    output.dataset.metroAt=id;output.dataset.metroGoal=goal.id;output.dataset.metroStep=e?e.a.id+'-'+e.b.id:'';
    output.dataset.metroMeters=walk.travel.toFixed(2);output.dataset.level=String(floor);
    output.dataset.metroPose=[p.x,p.y,p.z].map(x=>x.toFixed(2)).join(',');
    const outside=outsideNow(),wheel=stepFree(mode);
    const close=outside&&Object.keys(plan.info).find(i=>(!wheel||plan.lifts[i])&&dist(p,plan.nodes[entrance(plan,i,wheel)])<5);
    if(e?.exit)door=String(e.exit);
    else if(e?.lift&&e.lift!=='P')door=e.lift;
    else if(walk.free&&close)door=close;
    else if(here&&streetDoor(n))door=streetDoor(n);
    output.dataset.metroDoor=door;
    if(outside){output.dataset.outside=plan.code;delete output.dataset.station;}
    else{output.dataset.station=plan.code;delete output.dataset.outside;}
    stage.classList.toggle('in-metro',!outside);
    output.dataset.ridePhase=walk.phase;
    const name=plan.code+' '+plan.name+'站・'+(outside?(close||door)+' 號出口外':floors[floor])+(floor?(walk.paid?'・付費區':'・非付費區'):'');
    const destination=returning?'跑步路線':label(goal.id,plan)||'站外步道';
    let hint=walk.free?'← → 轉身，↑ ↓ 前進或後退':'按 ↑ 前往'+destination;
    let button='';
    if(here){
      hint='已到達 '+destination;
      if(outside&&streetDoor(n))button=door+' 號口・'+(wheel?'電梯進站':'步行進站');
      if(id===hallAt(plan,door,wheel))button=wheel?'搭電梯出站':plan.info[door].escalator==='none'?'走樓梯出站':'搭上行電扶梯';
      if(n?.bank||n?.type==='toilet')button='從 '+door+' 號口回主線';
    }
    if(walk.free&&close)button=door+' 號口・'+(wheel?'電梯進站':'步行進站');
    if(n?.type==='lift'&&!a&&!c&&!here&&walk.cars[n.lift].open===1)hint='門已開，按 ↑ 進入電梯';
    if(n?.type==='cab'&&!a&&!c)hint='已到站，按 ↑ 走出電梯';
    if(returning&&id===returnTarget&&here)button='繼續跑步';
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
    if(walk.phase)hint=walk.phase==='leave'?'跨出電扶梯':walk.phase==='level'?'即將抵達，請準備離梯':(e?.motor===-1?'電扶梯下行':'電扶梯上行')+'・站穩即可，無須按住前進';
    if(walk.message)hint=walk.message;
    if(n?.type==='lift'&&here&&!walk.free&&!c&&!outside){
      const car=walk.cars[n.lift];
      hint='已到達 '+label(id,plan);
      button=car.y===n.y&&car.open===1?'引導進入電梯':'呼叫電梯';
    }
    if(e?.kind==='stair'&&!here&&!walk.phase&&!outside)hint=(e.escalator==='only'||e.shihjia&&e.ascending?'電扶梯':'樓梯')+'・'+hint;
    const key=[name,hint,button,id,walk.free,door].join('/');
    if(lastInfo===key)return;lastInfo=key;
    stairButton.hidden=wheel||plan.code!=='R6'||(outside?door!=='1'||!close:!here||floor!==1||walk.paid);
    stairButton.textContent=outside?'搭下行電扶梯':'走樓梯出站';
    const connected=outside&&directions(plan,walk.at||walk.step.a,mode,true);
    for(const option of target.options)if(option.value.startsWith('outside-'))
      option.disabled=!connected||!connected.has(plan.nodes[option.value.slice(8)]);
    hud.firstElementChild.textContent=name;hud.children[1].textContent=hint;
    action.textContent=button;action.hidden=!button;
    output.textContent=name+'　'+hint;
    access.textContent=wheel?(plan.code==='R6'?'3 號口只有樓梯與上行扶梯，沿站外步道至 1 號口搭電梯。':'沿電梯動線移動，實際通行與電梯狀態請依現場為準。'):'按 ↑ 沿引導走、↓ 折返。拖曳可轉身，可隨時改選目的地。';
    details.replaceChildren();details.hidden=true;
    if(n?.type==='locker'||n?.type==='toilet'){
      details.hidden=false;
      for(const line of n.bank?['B1 穿堂・非付費區',...lockerInfo(n)]:[label(id,plan),'穿堂層・非付費區。開站期間請依現場指標使用。']){
        const item=document.createElement('div');item.textContent=line;details.append(item);
      }
    }
  }
  function render({dt,input,turn,dragging,pitch,third,avatar,camera,renderer,mode}){
    elapsed+=dt;let delta=0;
    if(!walk.free&&walk.arrived&&!returning&&streetDoor(walk.at)&&input>0&&previousInput<=0){
      const outward=Math.PI-plan.info[door].bearing*Math.PI/180;
      if(Math.cos(walk.heading-outward)<-.4)guide(hallAt(plan,door,stepFree(mode)),{},true);
      else{walk.toggle();el('metro-free').textContent='繼續引導';}
    }
    previousInput=input;
    while(dt>0){
      const h=Math.min(.035,dt),priorGoal=walk.goal;
      delta+=walk.move(h,input,turn,dragging);dt-=h;
      if(priorGoal!==walk.goal){
        // A turn can retrace a private approach leg. Only the actual run
        // join can resume the run. Keep an intermediate outdoor starting
        // point on the path and continue over the remaining pavement.
        const goal=walk.goal;
        legs=[];returning=false;
        if(goal.id===route.join||goal.id===rejoining?.join||
           goal.type==='street'&&![...target.options].some(o=>o.value===goal.id)){
          if(goal.id===route.join)rejoining=null;
          returnTarget=rejoining?.join||route.join;
          returning=true;target.value='run';
          if(goal.id!==returnTarget)legs.push([returnTarget,{surface:true}]);
        }else target.value=goal.id;
      }
      if(!walk.free)advance();
    }
    const p=walk.point(),e=walk.step;
    // A single depth buffer and the same upper landing on either side of
    // the threshold. The camera, car and walker all remain in world space.
    street(new THREE.Vector3(p.x,p.y,p.z));
    expose(plan,p,walk);
    building.update(walk.cars,walk.gate,building.room,p,walk.belt);
    standby.update(building.room);
    player=avatar.root;
    if(player.parent!==scene)scene.add(player);
    const facing=walk.heading;
    if(heading==null)heading=facing;
    const diff=facing-heading;
    const smoothing=1-Math.exp(-Math.max(0,elapsed-step)*10);
    heading+=Math.atan2(Math.sin(diff),Math.cos(diff))*smoothing;step=elapsed;
    player.position.set(p.x,p.y-restingContactY(mode),p.z);
    player.rotation.y=heading+Math.PI;
    const stepping=delta>.00001&&(!walk.phase||walk.phase==='leave');
    const feet=p.stair?.foot?side=>{
      const contact=p.stair.foot(side,stepping);
      return {height:contact.h-p.stair.h,z:(p.s-contact.s)*Math.cos(heading-Math.atan2(e.b.x-e.a.x,e.b.z-e.a.z))};
    }:walk.phase&&walk.phase!=='leave'?()=>({height:0,z:0}):null;
    avatar.pose(walk.travel,stepping,false,0,feet);
    const yaw=heading,aim=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    const cabin=e?.kind==='lift'||e?.kind==='board'||walk.at?.type==='cab';
    const eye=mode==='wheelchair'?1.23:MODES[mode].eye;
    const centre=new THREE.Vector3(p.x,p.y+eye,p.z);
    const slope=e?.kind==='stair'?(e.b.y-e.a.y)/e.length*Math.cos(Math.atan2(e.b.x-e.a.x,e.b.z-e.a.z)-yaw):0;
    // Start looking down from the landing, before taking the first step.
    // Blend into and out of the incline without moving the actor or the lip.
    const ledge=beforeDescent(e,p);
    const grade=ledge>0?slope*Math.min(1,Math.max(0,(3.1-ledge)/1.75)):slope;
    tilt+=(grade-tilt)*smoothing;
    ridingView+=((walk.phase?1:0)-ridingView)*smoothing;
    const close=walk.at?.type==='locker'||walk.at?.type==='toilet';
    const boom=cabin?.68:e?.kind==='stair'?1.65+ridingView*.59:2.24;
    if(third&&!(cabin&&plan.code==='R9')){
      camera.position.copy(centre).addScaledVector(aim,-boom);
      camera.position.y+=.58+pitch-tilt*boom;
      const focus=centre.clone().addScaledVector(aim,.85);
      // Keep both shoes and the tread visible while the belt carries the rider.
      focus.y-=cabin?0:.46+.44*ridingView;
      camera.lookAt(focus);player.visible=true;
    }else{
      camera.position.copy(centre);if(close&&!walk.free)camera.position.addScaledVector(aim,-1.15);const plaza=plan.code==='R9'&&['court','gardenHall','threshold'].includes(e?.a.id);
      aim.y=Math.tan(pitch+(plaza ? .12 : e?.upOnly ? .09 : -.105))+tilt*.91;camera.lookAt(centre.clone().add(aim));player.visible=false;
    }
    // Keep the entire lift doorway in a narrow view without moving the rider.
    if(!third&&walk.at?.type==='lift'){
      const car=walk.cars[walk.at.lift];
      if(car.open<1&&(Math.sin(yaw)*car.dx+Math.cos(yaw)*car.dz)*(car.through&&car.y===car.lower?-1:1)<-.86){
        camera.position.addScaledVector(aim,-.82*(1-car.open));
        camera.lookAt(centre.clone().add(aim).add(new THREE.Vector3(0,.24*(1-car.open),0)));
      }
    }
    output.dataset.metroHeading=yaw.toFixed(4);
    drawMini(mini,plan,walk,p,yaw);show(p,mode);
    renderer.render(scene,camera);
  }
  const direct=/^metro-(r\d+)-(\d)$/.exec(sectionId||'');
  return {get active(){return !!walk;},get choosing(){return picker.open;},start,walkIn,update,render,stop,plans,stationChoice,
    turnBy(delta){walk?.turnBy(delta);},
    openDirect(){if(direct)start(direct[1].toUpperCase(),direct[2]);},
    release,dispose(){stop();release();for(const e of exteriors){scene.remove(e.group);e.dispose();}hud.remove();picker.remove();panel.remove();details.remove();}};
}
