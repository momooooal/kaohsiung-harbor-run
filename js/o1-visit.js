import {o1Stops,o1Path} from './o1-path.js';
import {createO1Interior} from './o1-interior.js';
import {stationLockers,lockerSizes} from '../data/station-lockers.js';
import {restingContactY} from './route-actor.js?v=r9-3';

const destinations={
  locker2:'2 號出口・驗票口旁置物櫃',locker3:'2 號出口・另一組置物櫃',locker1:'1 號出口・置物櫃',
  wc:'2 號出口・洗手間',c14:'C14 輕軌哈瑪星站',run2:'2 號出口外・跑步終點',run1:'1 號出口外・臨海二路',
  hall1:'1 號出口・穿堂',hall2:'2 號出口・穿堂',platform:'O1 捷運月台（需進站）'
};
const defaultGoal={platform:'c14',run1:'locker1',run2:'locker2',c14:'locker2'};
const faces={locker1:-Math.PI/2,locker2:Math.PI,locker3:Math.PI/2,wc:0,run2:.86};
const steps=['top1','top2','street1','street2'];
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
  // Show only the connected part of this floor around the walker. The two
  // street entrances are not joined by a straight line across city blocks.
  const pairs=[];
  for(const [i,node] of route.path.entries()){
    if(node.indoor===indoor)pairs.push(node);
    else if(pairs.length){
      if(route.cuts[i]>d)break;
      pairs.length=0;
    }
  }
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

export function hamasenVisit({stage,scene,mini,status,access,updateStreet,arrows,focus,finish,resetLook,obstruction}){
  const room=new THREE.Scene(),ray=new THREE.Raycaster();
  room.background=new THREE.Color(0xbdd8e3);
  room.add(new THREE.HemisphereLight(0xfffefa,0xd4d9e0,1.32));
  const key=new THREE.DirectionalLight(0xfff8e8,.48);
  key.position.set(-4,9,3);room.add(key);
  let model,player,route,d,gait,heading,sideLook,auto,sign,where,source,exit,oldMessage;
  const tools=document.createElement('div'),badge=document.createElement('div');
  tools.className='o1-dock';badge.className='o1-level';
  tools.hidden=badge.hidden=true;
  tools.innerHTML='<label>前往 <select aria-label="哈瑪星站內目的地"></select></label><button class="o1-go">自動前進</button><button class="o1-return">回跑線</button><div role="status"></div>';
  stage.after(tools);stage.append(badge);
  const choose=tools.querySelector('select'),go=tools.querySelector('.o1-go'),note=tools.querySelector('[role=status]');
  for(const [id,name] of Object.entries(destinations))choose.add(new Option(name,id));
  function automate(on){
    auto=on;
    go.textContent=auto?'停止前進':d!==route.length?'自動前進':destinations[route.path[0].id]&&route.length?'原路返回':'回出發點';
  }
  function plan(to){
    route=o1Path(where,to);choose.value=to;
    d=0;sign=1;heading=null;sideLook=0;oldMessage='';automate(false);resetLook();
  }
  choose.onchange=()=>{plan(choose.value);focus();};
  go.onclick=()=>{
    if(!auto&&d===route.length){
      const back=route.path[0].id||source;
      plan(destinations[back]&&back!==where.id?back:defaultGoal[source]===where.id?source:defaultGoal[source]);
    }
    automate(!auto);focus();
  };
  tools.querySelector('.o1-return').onclick=()=>finish(exit);
  function begin(start){
    source=start;where=o1Stops[start];exit=start==='run1'?1:2;
    plan(defaultGoal[start]);gait=0;
    tools.hidden=badge.hidden=false;
    mini.canvas.setAttribute('aria-label','哈瑪星站導引方向與所在位置');
    access.textContent='↑ 前進、↓ 原路退回，拖曳可環顧。站內採步行示意，櫃位與收費請以現場為準。無障礙電梯在 1 號出口。';
  }
  function stop(){
    if(!route)return;
    if(player)scene.add(player);
    route=player=null;arrows.hide();tools.hidden=badge.hidden=true;
    mini.canvas.setAttribute('aria-label','路徑與面向');
    for(const name of ['level','stationDistance','stationTarget','stationAt'])delete status.dataset[name];
    access.textContent='';
  }
  function describe(level){
    const arrived=d===route.length;
    const target=route.to;
    const remaining=id=>route.path.some((n,i)=>n.id===id&&route.cuts[i]>d);
    const fromPlatform=route.path.some(n=>n.id==='gate2');
    const passage=remaining('hallTurn')&&remaining('turn2')||
      where.edge?.every(n=>['hallTurn','turn2'].includes(n.id));
    let msg;
    if(arrived){
      msg=target.startsWith('locker')?lockerInfo(target):'已到'+destinations[target]+'。可再選下一站。';
    }else if(sign<0){
      msg=d===0?'已回到這段起點。按 ↑ 再出發。':'正在原路退回。按 ↑ 繼續前往目的地。';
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
    const label=level+(arrived?'・已抵達':auto?'・導引中':'');
    if(badge.textContent!==label)badge.textContent=label;
    Object.assign(status.dataset,{stationDistance:d.toFixed(2),level,stationTarget:target,stationAt:arrived?target:''});
    const desc='哈瑪星站 · '+level+'　'+(arrived?'已到':'前往')+destinations[target];
    if(desc!==status.textContent)status.textContent=desc;
  }
  function render({dt,input,turn,look,pitch,third,avatar,camera,renderer,mode}){
    if(input&&auto)automate(false);
    const prev=d,old=where;
    d=THREE.MathUtils.clamp(d+(auto?2.65:input*1.95)*dt,0,route.length);
    if(d!==prev){sign=Math.sign(d-prev);gait+=Math.abs(d-prev);}
    if((d===route.length||prev===route.length)&&d!==prev)automate(false);
    where=route.sample(d);
    const {indoor}=where,world=indoor?room:scene;
    const p=coord(where),arrived=d===route.length;
    if(indoor){
      model??=createO1Interior(room);
      if(p.x>55)exit=1;else if(p.x< -39)exit=2;
    }else{
      exit=p.x< -1610?1:2;
      updateStreet(p);
    }
    if(indoor!==old.indoor){heading=null;sideLook=0;resetLook();look=pitch=0;}
    player=avatar.root;
    if(player.parent!==world)world.add(player);
    const ahead=route.sample(d+sign*.55),behind=route.sample(d-sign*.4);
    const a=behind.indoor===indoor?coord(behind):p;
    const b=ahead.indoor===indoor?coord(ahead):p;
    const goal=arrived&&faces[where.id]!=null?faces[where.id]:a.distanceToSquared(b)>.00001?direction(a,b):heading??0;
    heading=heading===null?goal:heading+Math.atan2(Math.sin(goal-heading),Math.cos(goal-heading))*(1-Math.exp(-dt*13));
    sideLook-=turn*dt*1.85;
    player.position.copy(p);player.position.y-=restingContactY(mode);
    player.rotation.y=heading+Math.PI;player.visible=third;avatar.pose(gait,d!==prev);
    const gaze=heading+look+sideLook,forward=new THREE.Vector3(Math.sin(gaze),0,Math.cos(gaze));
    const slope=Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z)||1);
    if(third){
      const aim=p.clone();aim.y+=1.22;
      const offset=forward.clone().multiplyScalar(-2.45);offset.y=.73+pitch-slope*1.8;
      let gap=offset.length();offset.normalize();
      if(indoor){
        ray.set(aim,offset);ray.far=gap+.2;
        const hit=ray.intersectObjects(model.cameraObstacles,false)[0];
        if(hit)gap=Math.min(gap,Math.max(.01,hit.distance-.2));
      }else{
        const hit=obstruction(aim,aim.clone().addScaledVector(offset,gap));
        gap=Math.min(gap,Math.max(.01,hit-.18));
      }
      player.visible=gap>.62;
      camera.position.copy(aim).addScaledVector(offset,gap);
      camera.lookAt(aim);
    }else{
      camera.position.copy(p);camera.position.y+=1.58;
      const aim=camera.position.clone().add(forward);
      aim.y+=Math.tan(pitch+(arrived&&where.id?.startsWith('locker')?-.11:-.058)+slope*.78);
      camera.lookAt(aim);
    }
    const level=!indoor?exit===1?'1 號出口外':where.id==='c14'?'輕軌 C14':'2 號出口外':
      p.y< -5.99?'B2 月台':p.y>5.99?exit+' 號出口':Math.abs(p.y)<.01?'B1 穿堂':'樓梯與電扶梯';
    const end=sign>0?route.length:0;
    // Never connect local and street coordinates with a line across the city.
    let bound=d+sign*Math.min(25,Math.abs(end-d));
    for(let i=1;i<route.path.length;i++){
      const cut=route.cuts[i];
      if(route.path[i].indoor===route.path[i-1].indoor)continue;
      if(sign>0&&cut>d&&cut<=bound)bound=cut-.3;
      if(sign<0&&cut<=d&&cut>=bound)bound=cut+.3;
    }
    if((bound-d)*sign>1&&!arrived)arrows.draw(d,bound,t=>{
      const point=route.sample(t),v=coord(point.indoor===indoor?point:where);
      if(indoor&&point.edge?.some(n=>steps.includes(n.id)))v.y+=.12;
      return v;
    },world);
    else arrows.hide();
    drawPlan(mini,route,where,gaze,d);describe(level);
    renderer.render(world,camera);
  }
  return {begin,stop,render,get active(){return !!route;},dispose(){stop();model?.dispose();tools.remove();badge.remove();}};
}
