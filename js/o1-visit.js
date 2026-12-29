import {o1Stops,o1Path,o1Approach} from './o1-path.js?v=o1belt1';
import {createO1Interior} from './o1-interior.js?v=o1belt2';
import {o1Local,o1Yaw,o1TreadCount} from './o1-layout.js?v=o1belt1';
import {o1Portals,o1WestLift} from './o1-outside.js?v=o1belt1';
import {streetOpening} from './metro-mouth.js?v=orange31';
import {stationLockers,lockerSizes} from '../data/station-lockers.js';
import {restingContactY} from './route-actor.js?v=r9-3';

const destinations={
  locker2:'2 號出口・驗票口旁置物櫃',locker3:'2 號出口・另一組置物櫃',locker1:'1 號出口・置物櫃',
  wc:'2 號出口・洗手間',c14:'C14 輕軌哈瑪星站',run2:'2 號出口外・跑步終點',run1:'1 號出口外・臨海二路',
  hall1:'1 號出口・穿堂',hall2:'2 號出口・穿堂',platform:'O1 捷運月台（需進站）'
};
const defaultGoal={platform:'c14',run1:'locker1',run2:'locker2',c14:'locker2'};
const faces={locker1:-Math.PI/2,locker2:Math.PI,locker3:Math.PI/2,wc:0};
const steps=['top1','top2','street1','street2','stairTop1','stairTop2'];
const lockerHints={
  locker1:'1 號出口下樓，往驗票口方向找置物櫃。櫃位為示意。',
  locker2:'從 2 號出口進站，面向驗票口，置物櫃在左手邊。',
  locker3:'往 2 號出口穿堂找另一組置物櫃。櫃位為示意。'
};
function lockerInfo(id){
  const [label,groups]=stationLockers.hamasen[Number(id.at(-1))-1];
  return label+(id==='locker2'?'':'（位置示意）')+'　'+Object.entries(groups).map(([code,count])=>{
    const [size,,,,price,hours]=lockerSizes[code];
    return size+'櫃 '+count+' 格・'+price+' 元／'+hours+' 小時';
  }).join('　');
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
export function hamasenVisit({stage,scene,mini,status,access,updateStreet,arrows,focus,finish,obstruction}){
  const ray=new THREE.Raycaster(),opening=apertures();
  let model,player,route,d,gait,heading,auto,sign,where,source,exit,oldMessage;
  let stepFree,forwardSign,turnInput=0,ride,queued,rideLook,manual,boom,slope,joining,steering;
  let useBelts,seconds=0,reveal=0;
  function expose(p,dt=0){
    const near=o1Portals.some(({exit:{center:[x,z]}})=>Math.hypot(p.x-x,p.z-z)<(model?.group.visible?170:145));
    if(!route&&!near){
      if(model?.group.visible){model.group.visible=false;opening.close();}
      return;
    }
    const fresh=!model?.group.visible;
    model??=createO1Interior(scene);
    model.group.visible=true;
    seconds+=dt;
    // Height fraction matches the same moving tread in either direction.
    model.updateBelts(seconds,ride?.name,ride?.name?clamp(o1Local(where.xyz)[1]/6,0,1):0);
    opening.open(scene,p,'O1',fresh);
  }
  const tools=document.createElement('div'),badge=document.createElement('div');
  tools.className='o1-dock';badge.className='o1-level';
  tools.hidden=badge.hidden=true;
  tools.innerHTML='<label>前往 <select aria-label="哈瑪星站內目的地"></select></label><button class="o1-stairs">改走樓梯</button><button class="o1-go">自動前進</button><button class="o1-return">回跑線</button><div role="status"></div>';
  stage.after(tools);stage.append(badge);
  const choose=tools.querySelector('select'),go=tools.querySelector('.o1-go'),note=tools.querySelector('[role=status]');
  const stairs=tools.querySelector('.o1-stairs');
  stairs.onclick=()=>{
    if(ride||stepFree)return;
    useBelts=!useBelts;
    stairs.textContent=useBelts?'改走樓梯':'搭電扶梯';
    plan(route.to);focus();
  };
  for(const [id,name] of Object.entries(destinations))choose.add(new Option(name,id));
  function automate(on){
    auto=on;
    go.textContent=auto?'停止前進':d!==route.length?'自動前進':destinations[route.path[0].id]&&route.length?'原路返回':'回出發點';
  }
  function plan(to){
    if(ride){queued=to;return;}
    const next=o1Path(where,to,stepFree,useBelts);
    if(!next)return;
    route=next;choose.value=to;
    d=0;sign=forwardSign=1;oldMessage='';automate(false);
    manual=false;
  }
  choose.onchange=()=>{plan(choose.value);focus();};
  go.onclick=()=>{
    if(!auto&&d===route.length){
      const back=route.path[0].id||source;
      plan(destinations[back]&&back!==where.id?back:defaultGoal[source]===where.id?source:defaultGoal[source]);
    }
    automate(!auto);focus();
  };
  // The return control is a walk from the current foot. Only relinquish
  // the station once the walker reaches the matching main-route join.
  tools.querySelector('.o1-return').onclick=()=>{
    const n=stepFree&&!['run2','c14'].includes(source)?1:exit;
    const target='run'+n;
    if(where.id===target)finish(n,{heading,gait});
    else{plan(target);automate(true);focus();}
  };
  function begin(start,options={}){
    const {p,approach=[],mode,goal}=options;
    stepFree=mode==='wheelchair'||mode==='cane';
    useBelts=!stepFree;
    stairs.hidden=stepFree;stairs.disabled=false;stairs.textContent='改走樓梯';
    route=null;source=start;where=p?o1Approach(start,p,approach):o1Stops[start];exit=start==='run1'?1:2;
    heading=options.heading??null;gait=options.gait??0;
    reveal=0;joining=p?1:0;boom=Infinity;slope=0;ride=queued=null;turnInput=rideLook=steering=0;
    const outsideOnly=stepFree&&['run2','c14'].includes(start);
    const target=outsideOnly?start==='run2'?'c14':'run2':
      goal??(stepFree&&start==='platform'?'hall2':defaultGoal[start]);
    for(const option of choose.options)option.disabled=!o1Path(where,option.value,stepFree);
    plan(target);
    if(!route)plan(outsideOnly?'run2':stepFree?'hall1':defaultGoal[start]);
    expose(coord(where));
    tools.hidden=badge.hidden=false;
    mini.canvas.setAttribute('aria-label','哈瑪星站導引方向與所在位置');
    access.textContent='↑ 前進、↓ 倒退，左右拖曳轉身。'+(stepFree?
      '2 號出口沒有地面電梯，無階進出請走 1 號出口。':'無障礙電梯在 1 號出口。')+
      '站內動線及櫃位為示意，請依現場指示。';
  }
  function stop(){
    if(!route)return;
    if(player)scene.add(player);
    route=player=null;arrows.hide();tools.hidden=badge.hidden=true;
    mini.canvas.setAttribute('aria-label','路徑與面向');
    for(const name of ['level','stationDistance','stationTarget','stationAt','station','outside','metroAt','metroGoal','metroStep','metroMeters','metroPose','metroHeading','metroCamera','metroDoor','ridePhase','beltName'])delete status.dataset[name];
    access.textContent='';
  }
  function describe(level){
    const arrived=d===route.length;
    const target=route.to;
    const remaining=id=>route.path.some((n,i)=>n.id===id&&route.cuts[i]>d);
    const fromPlatform=route.path.some(n=>n.id==='gate2');
    const passage=remaining('hallTurn')&&remaining('turn2')||
      where.edge?.every(n=>['hallTurn','turn2'].includes(n.id));
    const upcoming=route.rides.find(r=>r.name&&d<r.start&&r.start-d<14&&sign>0);
    stairs.disabled=!!ride||arrived;
    let msg;
    if(ride){
      msg=(ride.kind==='belt'?(ride.side==='down'?'電扶梯下行中':'電扶梯上行中'):'電梯運行中')+'，可放開前進並拖曳環顧。'+(queued?'下梯後轉往'+destinations[queued]+'。':'');
    }else if(arrived){
      msg=target.startsWith('locker')?lockerInfo(target):'已到'+destinations[target]+'。可再選下一站。';
    }else if(sign<0){
      msg=d===0?'已回到這段起點。可轉身或改選目的地。':'正在原路退回。可隨時轉身或改選目的地。';
    }else if(upcoming){
      msg='沿箭頭踏上'+(upcoming.side==='up'?'上行':'下行')+'電扶梯，放開前進即可搭到另一端。';
    }else if(remaining('liftBase')||remaining('liftStreet')){
      msg='沿無階通道前往 1 號出口電梯。';
    }else if(remaining('gate2')||remaining('gate1')){
      msg=target==='platform'?'往捷運月台需刷卡進站。':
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
    const label=ride?.name?exit+' 號口・'+(ride.side==='up'?'上行':'下行')+'中，可放手':level+(arrived?'・已抵達':auto?'・導引中':'');
    if(badge.textContent!==label)badge.textContent=label;
    Object.assign(status.dataset,{stationDistance:d.toFixed(2),level,stationTarget:target,stationAt:arrived?target:''});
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
    else turnInput+=angle;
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
    let travel=auto?1:input*forwardSign;
    if(!ride){
      const speed=auto?2.65:1.95;
      const next=clamp(d+travel*speed*dt,0,route.length);
      const entering=route.rides.find(r=>travel>0?d<=r.start&&next>r.start:d>=r.end&&next<r.end);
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
    where=route.sample(d);
    const moving=d!==prev;
    if(moving){
      sign=Math.sign(d-prev);
      if(!ride)gait+=Math.abs(d-prev);
      if(d===route.length||prev===route.length)automate(false);
    }
    for(const r of route.rides){
      if(r.kind==='belt')continue;
      const h=route.sample(clamp(d,r.start,r.end)).xyz[1]+5.36;
      const open=clamp(Math.max(r.start-d,d-r.end)*2,0,1);
      model.cars[r.kind](h,open);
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
    if(ride&&d===(ride.dir>0?ride.end:ride.start)){
      heading+=rideLook;rideLook=0;ride=null;
      if(queued){const to=queued;queued=null;plan(to);}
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
    updateStreet(p);expose(p,dt);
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
    if(!ride&&Math.abs(bound-d)>1)arrows.draw(d,bound,t=>{
      const point=route.sample(t),v=coord(point);
      if(point.edge?.some(n=>steps.includes(n.id)||/^(up|down)[12](Foot|Head)$/.test(n.id)))v.y+=.12;
      return v;
    },scene);
    else arrows.hide();
    drawPlan(mini,route,where,gaze,d);describe(level);
    status.dataset.metroCamera=camera.position.toArray().map(v=>v.toFixed(3)).join(',');
    renderer.render(scene,camera);
  }
  return {begin,stop,render,turnBy,expose,get active(){return !!route;},dispose(){
    stop();opening.close();model?.dispose();tools.remove();badge.remove();
  }};
}
