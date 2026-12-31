import {o1Stops,o1Path,o1Approach} from './o1-path.js?v=dock2';
import {createO1Interior} from './o1-interior.js?v=stream2';
import {streetWarmup} from './street-warmup.js?v=stream2';
import {hallView} from './o1-street-buffer.js?v=stream6';
import {o1Local,o1Nodes,o1Yaw,o1TreadCount,o1Faces as faces} from './o1-layout.js?v=dock2';
import {o1Portals,o1WestLift} from './o1-outside.js?v=o1belt1';
import {streetOpening} from './metro-mouth.js?v=stream3';
import {stationLockers,lockerSizes} from '../data/station-lockers.js';
import {restingContactY} from './route-actor.js?v=r9-3';
import {stationDock} from './station-dock.js?v=dock1';

const destinations={
  hall1:'穿堂｜1 號口',hall2:'穿堂｜2 號口',wc:'洗手間｜2 號口',
  counter1:'服務台｜1 號口',counter2:'服務台｜2 號口',
  ticket1:'售票加值機｜1 號口',ticket2:'售票加值機｜2 號口',
  locker1:'置物櫃｜1 號口',locker2:'置物櫃｜2 號口・驗票口旁',locker3:'置物櫃｜2 號口・下樓後左側',
  liftLobby:'電梯｜1 號口・B1',liftApron:'電梯｜1 號口・地面',
  paid:'電梯｜B1 付費區',liftLower:'電梯｜B2 月台',
  platform:'捷運月台｜需刷卡',c14:'輕軌 C14｜2 號口外步道',
  run1:'1 號出口｜臨海二路',run2:'2 號出口｜跑步終點'
};
const groups=[
  ['穿堂與服務',['hall1','hall2','wc','counter1','counter2','ticket1','ticket2']],
  ['置物櫃',['locker1','locker2','locker3']],
  ['無障礙電梯',['liftLobby','liftApron']],
  ['付費區・進出需刷卡',['platform','paid','liftLower']],
  ['經站內通道出站',['run1','run2']],['站外步道轉乘',['c14']]
];
const connects={liftLobby:'liftApron',liftApron:'liftLobby',paid:'liftLower',liftLower:'paid'};
const defaultGoal={platform:'c14',run1:'hall1',run2:'hall2',c14:'hall2'};
const steps=['top1','top2','street1','street2','stairTop1','stairTop2'];
const lockerHints={
  locker1:'從 1 號口下樓，往驗票口方向找置物櫃。',
  locker2:'面向 2 號口的驗票閘門，置物櫃在左手邊。',
  locker3:'從 2 號口下樓，往左看，置物櫃在雙扇門旁。'
};
function lockerInfo(id){
  const [,sizes]=stationLockers.hamasen[Number(id.at(-1))-1];
  return Object.entries(sizes).map(([code,count])=>{
    const [size,h,w,d,price,hours]=lockerSizes[code];
    return size+'櫃 '+count+' 格・高寬深 '+h+' × '+w+' × '+d+' 公分・'+hours+' 小時 '+price+' 元';
  });
}
const coord=({xyz})=>new THREE.Vector3(...xyz);
const direction=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);

function drawPlan(ctx,route,current,yaw,d){
  const {indoor,xyz:[x,,z]}=current;
  // A continuous world-space window follows the walker through each
  // threshold. Include the current segment even on the long public passage.
  const near=Math.max(0,d-27),far=Math.min(route.length,d+27);
  const pairs=[route.sample(near),...route.path.filter((_,i)=>route.cuts[i]>near&&route.cuts[i]<far),route.sample(far)];
  const span=v=>Math.max(...v)-Math.min(...v);
  const xs=pairs.map(p=>p.xyz[0]),zs=pairs.map(p=>p.xyz[2]);
  const scale=Math.min(3.2,122/Math.max(1,span(xs)),74/Math.max(1,span(zs)));
  const mx=(Math.min(...xs)+Math.max(...xs))/2,mz=(Math.min(...zs)+Math.max(...zs))/2;
  const xy=([x,,z])=>[75+(x-mx)*scale,55+(z-mz)*scale];
  ctx.clearRect(0,0,150,110);ctx.save();
  ctx.beginPath();pairs.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...xy(p.xyz)));
  ctx.lineWidth=3;ctx.strokeStyle='#087072';ctx.stroke();
  ctx.font='bold 13px sans-serif';ctx.textAlign='center';
  for(const [id,label] of indoor?[['exit1','①'],['exit2','②'],['locker2','寄'],['locker1','寄'],['locker3','寄'],['wc','WC']]:
    [['door1','①'],['door2','②'],['c14','C14']]){
    const [u,v]=xy(o1Stops[id].xyz);
    if(u<8||u>142||v<6||v>105)continue;
    ctx.fillStyle='#123755';ctx.fillText(label,u,v+(id.startsWith('locker')?-6:5));
  }
  const target=route.to;
  if(indoor&&/^(ticket|counter|lift|paid|platform)/.test(target)){
    const [u,v]=xy(o1Stops[target].xyz);
    ctx.fillStyle='#923a10';
    if(u>6&&u<144&&v>12&&v<103)ctx.fillText(target.startsWith('counter')?'服':target.startsWith('ticket')?'票':target==='platform'?'台':'梯',u,v-7);
  }
  ctx.translate(...xy([x,0,z]));ctx.rotate(-yaw);
  ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(-5,-5);ctx.lineTo(5,-5);ctx.closePath();
  ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#c44015';ctx.fill();ctx.restore();
}

const deltaAngle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
// The camera follows the smooth centreline. Plant each shoe on the actual
// horizontal tread, also while facing back up a flight after a replan.
export function o1Footing(where,heading,moving){
  if(!where.edge?.every(node=>/^(stairs|street|stairTop|stairBottom)[12]$/.test(node.id)))return null;
  const [a,b]=where.edge.map(n=>n.xyz).sort((a,b)=>a[1]-b[1]);
  const rise=b[1]-a[1],pitch=Math.hypot(b[0]-a[0],b[2]-a[2])/o1TreadCount;
  const at=(where.xyz[1]-a[1])/rise*o1TreadCount,k=clamp(Math.floor(at),0,o1TreadCount-1);
  const t=at-k,axis=Math.atan2(b[0]-a[0],b[2]-a[2]);
  return side=>{
    const swing=moving&&(side===1)!==(k%2===1);
    const target=clamp(k+(swing?2*t*t*(3-2*t)-1:0),0,o1TreadCount-1)+.5;
    return {height:(target-at)*rise/o1TreadCount+(swing?.14*Math.sin(t*Math.PI):0),
      z:(at-target)*pitch*Math.cos(heading-axis)};
  };
}
// Cut every streamed ground layer, including the plane under the walking
// city. The full shafts and the curved entrance steps remain opaque.
function apertures(){
  const openings=o1Portals.map(({exit,foot})=>{
    const [x,,z]=foot(0,1),[bx,,bz]=foot(0,2);
    return {x,z,u:bx-x,v:bz-z,r:4.25,depth:exit.length-2};
  });
  const {u,v}=openings[0],[x,,z]=o1WestLift;
  openings.push({x:x-u*1.29,z:z-v*1.29,u,v,r:1.32,depth:2.58});
  return streetOpening([{code:'O1',openings}]);
}
export function hamasenVisit({stage,scene,mini,status,access,updateStreet,arrows,focus,finish,obstruction,renderer,camera}){
  const ray=new THREE.Raycaster(),opening=apertures();
  // A second camera layer in this same scene, used only behind the solid
  // B1 ceiling. Keep both street wells and the outside lift in full view.
  const hallLayer=30,include=o=>o.layers.enable(hallLayer);
  const corridor=hallView(hallLayer);
  let model,player,route,d,gait,heading,auto,sign,where,source,exit,oldMessage;
  let stepFree,forwardSign,turnInput=0,ride,queued,rideLook,manual,boom,slope,joining,steering;
  let useBelts,seconds=0,reveal=0;
  let warming=null,priming=false;
  const paints=[];
  function expose(p,dt=0,enclosed=false){
    const distance=Math.min(...o1Portals.map(({exit:{center:[x,z]}})=>Math.hypot(p.x-x,p.z-z)));
    if(!route&&distance>=(model?.group.visible?170:145)){
      if(model?.group.visible){model.group.visible=false;opening.close();}
      // On the approach from Linhai Rd, keep the cut closed and the real
      // station invisible until the usual exposure boundary. The route
      // also passes near O1 earlier at the waterfront, beyond 240 m.
      if(distance<240){
        priming=true;
        opening.prime(scene,p);
        if(!model){
          model=createO1Interior(scene,paints);
          if(renderer&&camera)warming=streetWarmup(renderer,scene,camera);
        }else if(paints.length){
          paints.shift()();
          if(!paints.length)warming?.queue(model.group);
        }else warming?.step();
      }else if(priming&&distance>275){
        priming=false;opening.close();
        if(paints.length||warming){
          paints.length=0;warming=null;model.dispose();model=null;
        }
      }
      return;
    }
    const fresh=!model?.group.visible;
    model??=createO1Interior(scene);
    // A user can also start at the station or reach it before a frame
    // budget has been available. Never show an unfinished sign or floor.
    if(fresh){
      for(const paint of paints)paint();
      paints.length=0;warming=null;priming=false;
      model.group.traverse(include);
      for(const light of scene.children)if(light.isLight)include(light);
    }
    model.group.visible=true;
    seconds+=dt;
    // Height fraction matches the same moving tread in either direction.
    model.updateBelts(seconds,ride?.name,ride?.name?clamp(o1Local(where.xyz)[1]/6,0,1):0);
    if(!enclosed||fresh)opening.open(scene,p,'O1',fresh);
    else opening.prime(scene,p);
  }
  const dock=stationDock(stage,true),{badge,select:choose,go,stairs,back,act,enter,note}=dock;
  let offerKey,feeFor,pending,openGate,called,closing,returnTo,paid,stepOption;
  const cabins={west:{h:o1Local(o1Stops.liftStreet.xyz)[1],open:1},paid:{h:0,open:1}};
  function choices(start,accessible,road=false){
    const options=groups.map(([name,ids])=>[name,ids.filter(id=>!road||id!==start).map(id=>{
      const blocked=accessible&&!o1Path(o1Stops[start],id,true);
      const viaLift=road&&blocked&&start==='run2';
      const text=destinations[id]+(viaLift?'・繞至 1 號口':blocked?'・無階不通':'');
      return [id,text,blocked&&!viaLift];
    })]);
    dock.options(options,road?'選擇站內服務':null);
  }
  // Offers share the same dock as the walk. Repeated frame updates must
  // not recreate an open menu or consume a previously requested service.
  function offer(start,hidden,mode){
    if(route)return;
    if(hidden||!start){
      if(offerKey)dock.hide();
      offerKey=null;return;
    }
    const accessible=mode==='wheelchair'||mode==='cane';
    const key=start+'-'+accessible;
    if(offerKey===key)return;
    offerKey=key;enter.dataset.start=start;delete enter.dataset.goal;
    enter.hidden=false;choices(start,accessible,true);
    enter.textContent=accessible?'從這裡搭電梯進站':'從這裡進站';
    dock.show('哈瑪星站・'+start.at(-1)+' 號出口');
    if(start==='run2'&&accessible)note.textContent='無階進站請沿跑線前往 1 號口電梯。';
  }
  stairs.onclick=()=>{
    if(!route||ride||stepFree||pending||closing||!stepOption)return;
    useBelts=!useBelts;
    plan(route.to,auto,returnTo);focus();
  };
  function automate(on){
    auto=!!on&&d!==route.length;
    if(auto)forwardSign=1;
    go.textContent=auto?'停止前進':d!==route.length?'自動前進':destinations[route.path[0].id]&&route.length?'原路返回':'回出發點';
  }
  function plan(to,resume=false,leave=null){
    if(!destinations[to])return;
    if(ride||closing){
      queued={to,resume,leave};choose.value=to;return;
    }
    const next=o1Path(where,to,stepFree||connects[where.id]===to,useBelts);
    if(!next){choose.value=route?.to??'';return;}
    route=next;choose.value=to;
    returnTo=leave;pending=null;called=null;feeFor=null;dock.fees();
    d=0;sign=forwardSign=1;oldMessage='';automate(resume);
    manual=false;
    stepOption=!stepFree&&route.path.some(n=>/^(stairs|street)[12]$/.test(n.id)||/^(up|down)[12](Foot|Head)$/.test(n.id));
    stairs.hidden=!stepOption;stairs.textContent=useBelts?'改走樓梯':'搭電扶梯';
    act.hidden=true;go.hidden=false;
  }
  choose.onchange=()=>{
    if(!choose.value)return;
    if(!route){
      enter.dataset.goal=choose.value;
      enter.onclick?.();
      delete enter.dataset.goal;
    }else{plan(choose.value);focus();}
  };
  go.onclick=()=>{
    if(!route||pending||closing)return;
    if(!auto&&d===route.length){
      const previous=route.path[0].id||source;
      plan(destinations[previous]&&previous!==where.id?previous:defaultGoal[source]===where.id?source:defaultGoal[source]);
    }
    automate(!auto);focus();
  };
  // Rejoin the running route at the end of the walk, not at the moment
  // the return button is pressed inside the station.
  back.onclick=()=>{
    if(!route)return;
    const n=stepFree&&!['run2','c14'].includes(source)?1:exit;
    const target='run'+n;
    if(where.id===target)finish(n,{heading,gait});
    else{plan(target,true,n);focus();}
  };
  function begin(start,options={}){
    const {p,approach=[],mode,goal}=options;
    stepFree=mode==='wheelchair'||mode==='cane';
    useBelts=!stepFree;
    stairs.disabled=false;
    route=null;source=start;where=p?o1Approach(start,p,approach):o1Stops[start];exit=start==='run1'?1:2;
    heading=options.heading??null;gait=options.gait??0;
    reveal=0;joining=p?1:0;boom=Infinity;slope=0;ride=queued=null;turnInput=rideLook=steering=0;
    pending=openGate=called=closing=offerKey=null;paid=!!where.paid;
    choices(start,stepFree);
    const outsideOnly=stepFree&&['run2','c14'].includes(start);
    const target=outsideOnly?start==='run2'?'c14':'run2':
      goal??(stepFree&&start==='platform'?'hall2':defaultGoal[start]);
    plan(target);
    if(!route)plan(outsideOnly?'run2':stepFree?'hall1':defaultGoal[start]??'hall2');
    expose(coord(where));model.updateGates(1,null);
    dock.show();
    mini.canvas.setAttribute('aria-label','哈瑪星站導引方向與所在位置');
    access.textContent='↑ 前進、↓ 倒退，左右拖曳轉身。'+(stepFree?
      '2 號出口沒有地面電梯，無階進出請走 1 號出口。':'無障礙電梯在 1 號出口。')+
      '站內動線及櫃位為示意，請依現場指示。';
  }
  function stop(){
    corridor.clear(renderer);
    dock.hide();offerKey=null;
    if(!route)return;
    if(player)scene.add(player);
    route=player=ride=queued=pending=closing=called=openGate=returnTo=null;arrows.hide();
    model.updateGates(1,null);
    mini.canvas.setAttribute('aria-label','路徑與面向');
    for(const name of ['level','stationDistance','stationTarget','stationAt','station','outside','metroAt','metroGoal','metroStep','metroMeters','metroPose','metroHeading','metroCamera','metroDoor','ridePhase','beltName','metroAction','metroPaid','metroGate'])delete status.dataset[name];
    access.textContent='';
  }
  const levelOf=node=>o1Local(node.xyz)[1];
  const entrance=(r,dir)=>dir>0?r.a:r.b;
  function callLift(r,dir){
    called={r,dir,h:levelOf(entrance(r,dir)),ready:false};
  }
  act.onclick=()=>{
    if(!route||closing||ride||act.hidden)return;
    act.hidden=true;
    if(pending){
      const {kind,gate,r,dir}=pending;
      if(kind==='gate')openGate={id:gate.id,p:coord(o1Stops[gate.id])};
      else if(kind==='call')callLift(r,dir);
      else{closing={...r,dir};called=null;}
      pending=null;
    }else if(d===route.length&&connects[where.id]){
      // A lift chosen as a destination can continue straight to its other
      // floor. Use the shaft itself even when stairs would be preferred.
      plan(connects[where.id],true);
      callLift(route.rides[0],1);
    }
    focus();
  };
  // Check the whole proposed step so a long frame cannot skip a reader.
  // Travelling backwards must use the reader on the other side.
  function checkpoint(next,dir){
    if(!dir||next===d)return next;
    for(const gate of route.gates){
      if(openGate?.id===gate.id)continue;
      const stop=dir>0?gate.start:gate.end;
      if(dir*(d-gate.center)<0&&dir*(next-stop)>=0){
        pending={kind:'gate',gate,dir};
        return dir*(stop-d)<0?d:stop;
      }
    }
    for(const r of route.rides){
      if(r.kind==='belt')continue;
      const centre=dir>0?r.start:r.end;
      if(dir*(centre-d)<0)continue;
      const lobby=centre-dir*2.45;
      if(dir*(next-lobby)<0)continue;
      if(called?.r!==r||called.dir!==dir){
        pending={kind:'call',r,dir};
        return dir*(lobby-d)<0?d:lobby;
      }
      if(dir*(next-centre)>=0){
        pending={kind:'floor',r,dir};return centre;
      }
    }
    return next;
  }
  function actuate(dt){
    // Latch the physical lane, not a path index that changes on replan.
    if(openGate&&openGate.p.distanceTo(coord(where))>1.56)openGate=null;
    const aperture=model.updateGates(dt,openGate?.id);
    if(called){
      const car=cabins[called.r.kind];
      if(Math.abs(car.h-called.h)>.001){
        car.open=Math.max(0,car.open-dt/.36);
        if(!car.open)car.h+=clamp(called.h-car.h,-dt*1.8,dt*1.8);
      }else{
        car.h=called.h;car.open=Math.min(1,car.open+dt/.36);
        called.ready=car.open===1;
      }
      model.cars[called.r.kind](car.h,car.open);
    }
    if(closing){
      const car=cabins[closing.kind];
      car.open=Math.max(0,car.open-dt/.36);
      model.cars[closing.kind](car.h,car.open);
      if(!car.open){ride=closing;closing=null;}
    }
    return closing||pending||(called&&!called.ready)||(openGate&&aperture<.99);
  }
  function action(){
    if(pending?.kind==='gate'){
      const entering=pending.dir>0?pending.gate.entering:!pending.gate.entering;
      return ['gate',entering?'模擬刷卡進站':'模擬刷卡出站'];
    }
    if(pending?.kind==='floor'){
      const h=levelOf(entrance(pending.r,-pending.dir));
      return ['floor',h>1?'前往地面':h< -1?'前往 B2 月台':'前往 B1 穿堂'];
    }
    if(pending?.kind==='call'||d===route.length&&connects[where.id])return ['call','叫梯'];
    return ['',''];
  }
  function describe(level){
    const arrived=d===route.length;
    const target=route.to;
    const remaining=id=>route.path.some((n,i)=>n.id===id&&route.cuts[i]>d);
    const fromPlatform=route.path.some(n=>n.id==='gate2');
    const passage=remaining('hallTurn')&&remaining('turn2')||
      where.edge?.every(n=>['hallTurn','turn2'].includes(n.id));
    const upcoming=route.rides.find(r=>r.name&&d<r.start&&r.start-d<14&&sign>0);
    const [actionId,title]=action();
    act.hidden=!actionId;
    if(title&&act.textContent!==title)act.textContent=title;
    go.hidden=!!actionId||!!closing||!!called&&!called.ready;
    stairs.hidden=!stepOption||arrived;
    stairs.disabled=!!ride||arrived||!!pending||!!closing;
    const locker=arrived&&target.startsWith('locker')?target:null;
    if(feeFor!==locker){feeFor=locker;dock.fees(locker?lockerInfo(locker):[]);}
    let msg;
    if(actionId==='gate')msg='請在寬閘門前模擬刷卡。';
    else if(actionId==='call')msg='按叫梯，等門開後再進入。';
    else if(actionId==='floor')msg='已進入電梯，請選擇停靠樓層。';
    else if(closing)msg='電梯關門中。';
    else if(called&&!called.ready)msg='已叫梯，請等候開門。';
    else if(called)msg='電梯已開門，請前進到車廂內。';
    else if(openGate)msg='已驗票，等候綠燈後通過寬閘門。';
    else if(ride){
      msg=(ride.kind==='belt'?(ride.side==='down'?'電扶梯下行中':'電扶梯上行中'):'電梯運行中')+'，可放開前進並拖曳環顧。'+(queued?'下梯後轉往'+destinations[queued.to]+'。':'');
    }else if(arrived){
      msg='已到'+destinations[target]+'。'+(locker?'可展開尺寸與費用。':'可再選目的地。');
    }else if(sign<0){
      msg=d===0?'已回到這段起點。可轉身或改選目的地。':'正在原路退回。可隨時轉身或改選目的地。';
    }else if(upcoming){
      msg='沿箭頭踏上'+(upcoming.side==='up'?'上行':'下行')+'電扶梯，放開前進即可搭到另一端。';
    }else if(remaining('liftBase')||remaining('liftStreet')){
      msg='沿無階通道前往 1 號出口電梯。';
    }else if(remaining('gate2')||remaining('gate1')){
      msg=o1Stops[target]?.paid?'前往付費區，請在閘門前刷卡。':
        remaining('gate2')?'往 2 號出口上穿堂，出閘後右手邊有置物櫃。':'往 1 號出口上穿堂，刷卡出站後可寄物。';
    }else if(passage){
      msg='沿閘門外的通道走，不用進入付費區。';
    }else if(target==='c14'){
      msg=where.indoor?'跟著 2 號出口指標上樓。':remaining('door1')?'從 1 號口下樓，走閘外通道到 2 號口。':'沿站前步道往輕軌月台。';
    }else if(target.startsWith('locker')){
      msg=target==='locker2'&&fromPlatform?'出閘後往右看，深灰色櫃子就是置物櫃。':lockerHints[target];
    }else msg='沿箭頭前進，可隨時改選目的地。';
    if(oldMessage!==msg){
      oldMessage=msg;
      note.replaceChildren(...msg.split('　').map(label=>{
        const span=document.createElement('span');span.textContent=label;return span;
      }));
    }
    const label='哈瑪星站・'+level+(where.indoor?(paid?'・付費區':'・未付費區'):'');
    if(badge.textContent!==label)badge.textContent=label;
    Object.assign(status.dataset,{metroAction:actionId,metroGate:openGate?.id??pending?.gate?.id??'',metroPaid:String(paid),stationDistance:d.toFixed(2),level,stationTarget:target,stationAt:arrived?target:''});
    const i=Math.max(0,route.cuts.findLastIndex(c=>c<=d));
    const at=where.id??route.path[i]?.id??'approach';
    const step=route.path[i+1]?[at,route.path[i+1].id??'approach'].join('-'):'';
    Object.assign(status.dataset,{metroAt:at,metroGoal:target,metroStep:step,metroMeters:d.toFixed(2),metroDoor:String(exit),
      metroPose:where.xyz.map(v=>v.toFixed(3)).join(','),metroHeading:heading.toFixed(4),ridePhase:ride?.kind??'',beltName:ride?.name??''});
    if(where.indoor){status.dataset.station='O1';delete status.dataset.outside;}
    else{status.dataset.outside='O1';delete status.dataset.station;}
    const desc='哈瑪星站 · '+level+'　'+(arrived?'已到':'前往')+destinations[target];
    if(desc!==status.textContent)status.textContent=desc;
  }
  function turnBy(angle){
    if(ride)rideLook+=angle;
    else{
      if(auto)automate(false);
      turnInput+=angle;
    }
  }
  function tangent(at){
    const a=coord(route.sample(at-.45)),b=coord(route.sample(at+.45));
    const run=Math.hypot(b.x-a.x,b.z-a.z);
    return {yaw:run>.00001?direction(a,b):heading??0,grade:run>.00001?Math.atan2(b.y-a.y,run):0};
  }
  function advance(dt,input){
    if(input&&auto)automate(false);
    const axis=tangent(d).yaw;
    heading??=axis;
    if(turnInput){
      heading+=turnInput;turnInput=0;manual=true;steering=.16;
      // A wide neutral sector keeps looking sideways stable. Only a
      // deliberate turn through the rear sector changes forward travel.
      const dot=Math.cos(heading-axis);
      if(Math.abs(dot)>.38)forwardSign=Math.sign(dot);
    }else steering=Math.max(0,steering-dt);
    const prev=d;
    const travel=auto?1:input*forwardSign;
    if(pending&&travel*pending.dir<0)pending=null;
    if(called&&travel*called.dir<0)called=null;
    const hold=actuate(dt);
    if(!ride&&!hold){
      const speed=auto?2.65:1.95;
      const next=checkpoint(clamp(d+travel*speed*dt,0,route.length),travel);
      const entering=route.rides.find(r=>r.kind==='belt'&&(travel>0?d<=r.start&&next>r.start:d>=r.end&&next<r.end));
      if(entering?.kind==='belt'&&travel<0){
        const back=route.path[0].id||source;
        plan(back);forwardSign=input||1;
        return false;
      }
      if(entering){
        ride={...entering,dir:travel};
        d=travel>0?ride.start:ride.end;
      }else d=next;
    }
    if(ride){
      const end=ride.dir>0?ride.end:ride.start;
      d+=ride.dir*Math.min(Math.abs(end-d),dt*(ride.kind==='belt'?1.12:1.8));
    }
    where=route.sample(d);paid=where.paid??(where.indoor?paid:false);
    const moving=d!==prev;
    if(moving){
      sign=Math.sign(d-prev);
      if(!ride)gait+=Math.abs(d-prev);
      if(d===route.length||prev===route.length)automate(false);
    }
    const landed=ride&&d===(ride.dir>0?ride.end:ride.start);
    if(ride&&ride.kind!=='belt'){
      const car=cabins[ride.kind];
      car.h=levelOf(where);
      if(landed)car.open=Math.min(1,car.open+dt/.36);
      model.cars[ride.kind](car.h,car.open);
    }
    const {yaw,grade}=tangent(d);
    if(moving&&!ride&&!steering){
      const goal=yaw+(forwardSign<0&&!auto?Math.PI:0);
      heading+=deltaAngle(heading,goal)*(1-Math.exp(-dt*10));
      manual=false;
    }else if(ride?.kind==='belt')heading+=deltaAngle(heading,yaw)*(1-Math.exp(-dt*10));
    if(!manual&&d===route.length&&faces[where.id]!=null){
      heading+=deltaAngle(heading,faces[where.id]+o1Yaw)*(1-Math.exp(-dt*9));
    }
    if(landed&&(ride.kind==='belt'||cabins[ride.kind].open===1)){
      heading+=rideLook;rideLook=0;ride=null;
      if(queued){const {to,resume,leave}=queued;queued=null;plan(to,resume,leave);}
    }
    const incline=ride&&ride.kind!=='belt'?0:grade*Math.cos(heading+rideLook-yaw);
    slope+=(incline-slope)*(1-Math.exp(-dt*8));
    return moving&&!ride;
  }
  function render({dt,input,turn,pitch,third,avatar,camera,renderer,mode}){
    if(turn)turnBy(-turn*dt*1.85);
    let moving=false;
    const count=Math.max(1,Math.ceil(dt/.05));
    for(let i=0;i<count;i++)moving=advance(dt/count,input)||moving;
    const p=coord(where),[x,y]=o1Local(where.xyz);
    if(!where.indoor)exit=p.x< -1610?1:2;
    else if(x>55)exit=1;else if(x< -39)exit=2;
    // Stream the surrounding blocks as before, so whichever door the
    // player chooses is ready. There are no street cuts in this corridor.
    const enclosed=where.indoor&&p.y<=-5&&x>o1Nodes.stairs2[0]+16&&x<o1Nodes.westTurn[0]-10;
    updateStreet(p);expose(p,dt,enclosed);
    player=avatar.root;
    if(player.parent!==scene)scene.add(player);
    player.position.copy(p);player.position.y-=restingContactY(mode);
    player.rotation.y=heading+Math.PI;player.visible=third;
    avatar.pose(gait,moving,false,0,ride?()=>({height:0,z:0}):o1Footing(where,heading,moving));
    const gaze=heading+rideLook,forward=new THREE.Vector3(Math.sin(gaze),0,Math.cos(gaze));
    const inside=clamp((.64-p.y)*.32,0,1),wheel=mode==='wheelchair';
    // On the live street keep the existing lens and shoulder distance.
    // Lower the boom gradually within the well, including on a reversal.
    // A narrow phone otherwise frames the walker directly over the
    // stair. Ease the shoulder toward the opening only on approach.
    // Leave the body, hand-steered view and riding camera untouched.
    const descent=route.rides.find(r=>r.side==='down'&&r.start>=d&&r.start-d<11);
    const ahead=descent?descent.start-d:0;
    const target=!manual&&sign>0&&!ride?clamp(Math.min((11-ahead)/4,(ahead-.65)/1.4),0,1):0;
    reveal+=(target-reveal)*(1-Math.exp(-dt*10));
    const offsetSide=(exit===1?1:-1)*reveal*(camera.aspect<1?.62:.33);
    if(third){
      const aim=p.clone();aim.y+=wheel?1.02:1.22;
      aim.x-=forward.z*offsetSide;aim.z+=forward.x*offsetSide;aim.y-=.32*reveal;
      const offset=forward.clone().multiplyScalar(-3.85+1.4*inside);
      offset.y=1.18+.74*reveal+pitch*2-(.45+pitch)*inside-slope*1.8;
      let gap=offset.length();offset.normalize();
      ray.set(aim,offset);ray.far=gap+.2;
      const hit=ray.intersectObjects(model.cameraObstacles,false)[0];
      if(hit)gap=Math.min(gap,Math.max(.04,hit.distance-.2));
      if(p.y>-.1){
        const street=obstruction(aim,aim.clone().addScaledVector(offset,gap));
        if(Number.isFinite(street))gap=Math.min(gap,Math.max(.04,street-.18));
      }
      // At the east street corner the shop wall can leave only a metre
      // behind the walker. Raise the camera on the same clear side of that
      // wall, re-checking the entire new ray including the station canopy.
      if(gap<2.35&&p.y>-.1){
        const high=offset.clone().multiplyScalar(gap);
        high.y+=Math.min(1.65,(2.35-gap)*1.55);
        const length=high.length(),street=obstruction(aim,aim.clone().add(high));
        high.normalize();ray.set(aim,high);ray.far=length+.2;
        const hit=ray.intersectObjects(model.cameraObstacles,false)[0];
        const limit=Math.min(length,street-.18,(hit?.distance??Infinity)-.20);
        if(limit>gap){offset.copy(high);gap=limit;}
      }
      boom=Math.min(gap,boom+dt*4.2);
      player.visible=boom>.62;
      const next=aim.clone().addScaledVector(offset,boom);
      camera.position.lerp(next,1-joining);
      camera.lookAt(aim);
    }else{
      const next=p.clone();next.y+=wheel?1.18:mode==='cane'?1.53:1.58;
      camera.position.lerp(next,1-joining);
      const aim=camera.position.clone().add(forward);
      aim.y+=Math.tan(pitch-.18*reveal+(where.id?.startsWith('locker')?-.11:-.055)+slope*.78);
      camera.lookAt(aim);
    }
    joining*=Math.exp(-dt*7);
    const level=ride&&ride.kind!=='belt'?'電梯':!where.indoor?exit===1?'1 號出口外':where.id==='c14'?'輕軌 C14':'2 號出口外':
      y< -5.99?'B2 月台':y>5.99?exit+' 號出口':Math.abs(y)<.01?'B1 穿堂':'樓梯與電扶梯';
    const dir=auto?1:forwardSign,end=dir>0?route.length:0;
    const bound=d+dir*Math.min(25,Math.abs(end-d));
    const underRoof=enclosed&&camera.position.y< -1.6;
    if(!ride&&Math.abs(bound-d)>1)arrows.draw(d,bound,t=>{
      const point=route.sample(t),v=coord(point);
      if(point.edge?.some(n=>steps.includes(n.id)||/^(up|down)[12](Foot|Head)$/.test(n.id)))v.y+=.12;
      return v;
    },scene,underRoof?hallLayer:0);
    else arrows.hide();
    drawPlan(mini,route,where,gaze,d);describe(level);
    status.dataset.metroCamera=camera.position.toArray().map(v=>v.toFixed(3)).join(',');
    if(underRoof){
      player.traverse(include);
      corridor.draw(scene,camera,renderer,x);
    }else{
      corridor.clear(renderer);
      renderer.render(scene,camera);
    }
    if(returnTo&&where.id==='run'+returnTo){
      const n=returnTo;returnTo=null;finish(n,{heading,gait});
    }
  }
  return {begin,stop,render,turnBy,expose,enter,offer,get active(){return !!route;},dispose(){
    stop();opening.close();model?.dispose();dock.dispose();
  }};
}
