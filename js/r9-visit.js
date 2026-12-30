import {stepFree,slopeHeight,cabinPose,cycleTime,wufuJoin,liftMarks,liftRise,cornerY} from '../data/r9-access.js?v=r9-7';
import {passengerLift,liftApron} from './r9-lift.js?v=r9-7';
import {b1,liftTower,gateS,hallPath,toiletDoor,walkToRide,walkToLift,downPath,walkLine,treadY,
  r9World,r9Azimuth,landing,rightUp,inclineLength,rise} from '../data/r9-concourse.js?v=r9-7';
import {stairPose} from './r9-stair-pose.js?v=r9-5';
import {stationModel} from './r9-model.js?v=metro27b';
import {concourse} from './r9-hall.js?v=park28d';
import {canopy,exitCourt} from './r9-exit.js?v=ride29k';
import {MODES} from './explore.js';
import {parkWalk,marks,parkJoin} from '../data/r9-park-walk.js?v=r9-5';
import {upperSquare} from './r9-square.js?v=r9-5';
import {prepareGarden} from './r9-garden.js?v=stream3';
import {streetWarmup} from './street-warmup.js?v=stream2';
import {restingContactY} from './route-actor.js?v=r9-3';
import {turnTowards} from './street-turn.js?v=turn31';

const approach=walkLine([...hallPath,...walkToRide]);
const lift=walkLine([...hallPath,...walkToLift]);
const descent=walkLine(downPath);
const fareAt=gateS-hallPath[0][1];
const toiletAt=walkLine(hallPath.slice(0,hallPath.indexOf(toiletDoor)+1)).length;
const clip=THREE.MathUtils.clamp;
const hallEnd=approach.length-(walkToRide.at(-1)[1]-downPath.at(-1)[1]);

export function centralParkVisit({scene,stage,camera,renderer,mini,status,access,sky,finish,focus,resetLook,signal,loadPark}){
  // Separate the old shaft from the park canopy. Keep all of its
  // original collision boxes for the filmed visit, including ramp edges.
  const solids=[],roof=stationModel(scene,false,solids);
  const shaft=stationModel(roof.group,true,solids);
  roof.group.userData.metroPlaceholder='R9';
  // This roof and lift are replaced together when the live R9 opens.
  // They are never the pavement over a well. Do not invalidate their
  // prepared shaders as the subterranean station comes into range.
  roof.group.userData.metroShell=true;
  canopy(roof);upperSquare(roof);liftApron(roof);
  const setCar=passengerLift(shaft);
  shaft.finish();
  roof.finish();
  roof.group.traverse(o=>o.layers.enable(0));
  let garden,loadedAt,staging,gardenWarm;
  const warm=()=>renderer&&camera?streetWarmup(renderer,scene,camera):null;
  const roofWarm=warm();
  function updateStreetModel(p){
    const toRoof=Math.hypot(p.x-roof.group.position.x,p.z-roof.group.position.z);
    if(roof.group.userData.beforeMetro==null)roof.group.visible=toRoof<360;
    if(toRoof<470){roofWarm?.queue(roof.group);roofWarm?.step();}
    const distance=Math.hypot(Math.max(0,Math.abs(p.x-938)-155),Math.max(0,Math.abs(p.z+1603)-104));
    if(!garden&&distance<325){
      staging??=prepareGarden();
      if(distance<257){
        garden=staging.attach(scene);
        staging=gardenWarm=null;
      }else{
        const ready=staging.step();
        if(ready&&renderer&&!gardenWarm){
          gardenWarm=warm();
          gardenWarm?.queue(ready);
        }
        gardenWarm?.step();
      }
    }
    if(distance>350){
      garden?.dispose();staging?.dispose();
      garden=staging=gardenWarm=null;
    }
  }
  function syncPark(point){
    const v=new THREE.Vector3(point.x,point.y,point.z);
    if(loadedAt&&loadedAt.distanceToSquared(v)<121)return;
    updateStreetModel(v);loadPark(v);loadedAt=v;
  }
  const light=new THREE.HemisphereLight(0xfffcf4,0xb1b8c2,1.06);
  const sun=new THREE.DirectionalLight(0xfff6dd,.46);sun.position.set(28,32,11);
  for(const lamp of [sun,light]){lamp.layers.set(1);scene.add(lamp);}
  sky.layers.enable(1);
  const ui=document.createElement('div');
  ui.className='r9-controls';ui.hidden=true;
  ui.innerHTML='<div><span></span><button type="button">回到跑線</button></div><button type="button" class="r9-action"></button>';
  const label=ui.querySelector('span'),back=ui.querySelector('button'),action=ui.lastElementChild;
  action.hidden=true;stage.append(ui);
  let model,gate,escalator,player,path,phase,at,offset,heading,sign,stride,shadow;
  let goingUp=true,streetScale,fromStreet=false,inbound=false;
  let enabled=false,open=0,requested=false,eye,manualLook=0,returningToGate=false;
  let manual,tangent,direction=1;
  function turnBy(delta){
    if(!enabled||!delta)return;
    manual=(manual??heading)-delta;manualLook=0;
    if(phase==='ride'||phase==='elevator')return;
    // Resolve the direction only on horizontal input. Path bends, the
    // spring following the actor, and camera changes cannot switch it.
    const along=Math.cos(manual-tangent);
    if(Math.abs(along)>.28){
      const guide=(inbound?-1:1)*(returningToGate?-1:1);
      direction=guide*Math.sign(along);
    }
  }
  function stop(){
    if(!enabled)return;
    enabled=false;setCar();
    camera.layers.set(0);
    if(player){
      player.traverse(o=>o.layers.set(0));
      player.rotation.set(0,player.rotation.y,0);
      if(streetScale)player.scale.copy(streetScale);
    }
    player=streetScale=null;
    model.dispose();model=gate=escalator=shadow=loadedAt=null;
    for(const key of ['stationDistance','stationHeading','level','r9','r9S','r9Height'])delete status.dataset[key];
    ui.hidden=action.hidden=true;mini.canvas.setAttribute('aria-label','路徑與面向');
    access.textContent='';
  }
  function leave(){stop();finish();}
  function begin(wheelchair,fromPark=false){
    fromStreet=inbound=wheelchair&&fromPark;
    back.hidden=fromStreet;
    const park=r9World(rightUp,landing,rise);
    syncPark(park);
    model=stationModel(scene);
    gate=concourse(model);
    escalator=exitCourt(model);
    const contact=model.texture('contact',64,64,c=>{
      const fade=c.createRadialGradient(32,32,3,32,32,32);
      fade.addColorStop(0,'rgba(23,23,20,.53)');fade.addColorStop(1,'rgba(24,24,22,0)');
      c.fillStyle=fade;c.fillRect(0,0,64,64);
    });
    shadow=model.mesh(new THREE.PlaneGeometry(wheelchair?1.14:.81,1.14),
      new THREE.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;
    model.finish();
    roof.group.visible=true;
    enabled=true;camera.layers.set(1);
    path=wheelchair?lift:approach;
    phase='hall';at=offset=stride=open=0;requested=false;returningToGate=false;
    sign=1;tangent=0;heading=manualLook=1.29;eye=0;manual=undefined;direction=1;
    mini.canvas.setAttribute('aria-label','中央公園站穿堂、驗票口及 1 號出口');
    if(fromStreet){
      phase='promenade';at=stepFree.length;sign=-1;manualLook=0;
      const p=stepFree.pose(at);tangent=Math.atan2(p.dx,p.ds);heading=Math.atan2(-p.dx,-p.ds);eye=p.h;
      mini.canvas.setAttribute('aria-label','五福路口沿公園東緣至 1 號出口北側坡道');
    }
    ui.hidden=false;
  }
  function choose(){
    if(!enabled||action.hidden)return;
    // Preserve a return through the same reader. Boarding a vehicle or
    // explicitly choosing the next leg establishes its own forward path.
    if(phase!=='hall'||at===toiletAt||at===path.length){manual=undefined;direction=1;}
    if(fromStreet&&phase==='hall'&&at===toiletAt){
      inbound=false;sign=1;
    }else if(phase==='promenade'&&at===stepFree.length){
      stop();finish(wufuJoin,'r9');return;
    }else if(path===lift&&(phase==='hall'&&at===lift.length||phase==='promenade'&&at===0)){
      goingUp=phase==='hall';if(fromStreet)inbound=!goingUp;
      phase='elevator';at=offset=0;sign=1;
    }else if(phase==='park'&&at===parkWalk.length){
      stop();finish(parkJoin,'changsheng');return;
    }else if(phase==='top'){
      phase='stairs';at=0;offset=0;
    }else if(phase==='board'){
      phase='ride';at=walkToRide.at(-1)[1];offset=0;sign=1;
    }else if(phase==='hall'){
      requested=true;
    }
    action.hidden=true;resetLook();focus();
  }
  back.onclick=leave;action.onclick=choose;
  for(const event of ['pointerdown','pointerup','pointermove'])ui.addEventListener(event,e=>e.stopPropagation());
  stage.addEventListener('keydown',event=>{
    if(!enabled||event.target!==stage||event.repeat)return;
    if(event.key==='Enter'||event.key===' '){event.preventDefault();choose();}
  },{signal});
  const miniPoint=(x,s)=>[81+x*1.49,35-s*1.39];
  const miniPark=(x,s)=>{const p=r9World(x,s);return [9+(p.x-836)*.56,13+(p.z+1676)*.53];};
  function map(p,theta){
    mini.clearRect(0,0,150,110);
    mini.beginPath();
    const east=phase==='promenade',park=phase==='park';
    const pixel=east?(x,s)=>{
      const q=r9World(x,s);
      return [74+(q.x-1114)*.427,9+(q.z+1684)*.417];
    }:park?miniPark:miniPoint;
    const line=east?stepFree.points:park?parkWalk.points:[...hallPath,...(path===lift?walkToLift:walkToRide)];
    if(!park&&path!==lift)line.push([rightUp,landing],...downPath);
    line.forEach(([x,s],i)=>mini[i?'lineTo':'moveTo'](...pixel(x,s)));
    mini.strokeStyle='#136958';mini.lineWidth=1.8;mini.stroke();
    mini.fillStyle='#164240';mini.font='bold 12px sans-serif';
    if(east){
      mini.fillText('電梯',37,22);mini.fillText('中山一路',88,55);mini.fillText('五福路口',14,99);
    }else if(park){
      mini.fillText('1 號出口',91,43);mini.fillText('橋前',31,24);mini.fillText('中華三路',29,94);
    }else{
      mini.fillText('閘門',80,94);mini.fillText('1 號出口',23,15);
      mini.fillText('電梯',107,56);mini.fillText('廁所',11,78);
    }
    mini.save();mini.translate(...pixel(p.x,p.s));mini.rotate(theta-(park||east?r9Azimuth:0));
    mini.beginPath();mini.moveTo(0,-6);mini.lineTo(-4,4);mini.lineTo(4,4);mini.closePath();
    mini.fillStyle='#bc4714';mini.fill();mini.restore();
  }
  function advance(dt,input,turn){
    let motion=0;
    if(inbound)input=-input;
    if(phase==='top'&&input>0){
      phase='park';at=offset=0;sign=1;
      mini.canvas.setAttribute('aria-label','1 號出口經公園至中華三路公園側');
    }
    if(phase==='elevator'){
      const before=cabinPose(at,goingUp);
      at=Math.min(cycleTime,at+dt);
      const rider=cabinPose(at,goingUp);
      setCar(rider);motion=rider.rolled-before.rolled;
      if(at===cycleTime){
        if(goingUp){
          phase='promenade';at=0;sign=1;
          mini.canvas.setAttribute('aria-label','1 號出口北側坡道沿公園東緣至五福路口');
        }else{
          phase='hall';at=lift.length;sign=-1;returningToGate=false;
          mini.canvas.setAttribute('aria-label','中央公園站穿堂、驗票口及 1 號出口');
        }
      }
    }else if(phase==='promenade'){
      const bend=at<liftMarks.top+1||at>liftMarks.foot-1&&at<liftMarks.street+1;
      const speed=bend ? .87:at<liftMarks.foot?1.08:1.55;
      const next=clip(at+input*speed*dt,0,stepFree.length);
      let q=stepFree.pose(next,offset+turn*dt*(input||sign)*.84);
      const blocked=t=>roof.blocked(t.x,t.s,t.h,.51)||garden.obstruct(t,.51);
      if(blocked(q))q=stepFree.pose(next);
      if(!blocked(q)){
        offset=q.side;motion=next-at;at=next;
      }
    }else if(phase==='park'){
      const onStone=at>marks.pivot+3.7&&at<marks.edge-3;
      const speed=at<marks.plaza ? .82 : onStone ? 1.08 : at>marks.gate ? 1.38 : 1.84;
      const next=clip(at+dt*speed*input,0,parkWalk.length);
      const goal=parkWalk.pose(next,offset+turn*dt*(input||sign)*1.12);
      const blocked=q=>next<11?roof.blocked(q.x,q.s,q.h,.28):garden.obstruct(q,.28);
      const obstructed=blocked(goal);
      if(!obstructed||!blocked(parkWalk.pose(next))){
        offset=obstructed?0:goal.side;motion=next-at;at=next;
      }
      if(at===0&&input<0){
        phase='top';at=landing;offset=0;sign=-1;
        mini.canvas.setAttribute('aria-label','中央公園站穿堂、驗票口及 1 號出口');
      }
    }else if(phase==='ride'){
      // Once on the escalator, stay on one tread. Pausing also stops the belt.
      const last=at;
      at=Math.min(landing,at+dt*.62);
      if(at<0||at>inclineLength)motion=at-last;
      if(at>=landing)phase='top';
    }else if(phase==='stairs'){
      const s=descent.at(at).s;
      const flat=THREE.MathUtils.smoothstep(Math.max(-s,s-inclineLength),0,1);
      const next=clip(at+input*dt*(.67+.75*flat),0,descent.length);
      motion=next-at;at=next;
      if(at===0&&input<0){
        phase='top';at=landing;sign=-1;offset=0;direction=1;
      }else if(at>=descent.length){
        phase='hall';at=hallEnd;sign=-1;offset=0;
        // On reaching the lower landing, guide the user back with ↑.
        returningToGate=true;
      }
    }else if(phase==='hall'||phase==='board'){
      const follow=returningToGate?-input:input;
      if(phase==='board'&&follow<0)phase='hall';
      // Give the turn at the narrow restroom recess a walking pace.
      const speed=.48+1.37*THREE.MathUtils.smoothstep(Math.abs(at-toiletAt),1.5,3.9);
      let next=clip(at+follow*dt*speed,fromStreet?toiletAt:0,path.length);
      if(requested){
        open=Math.min(1,open+dt*2.2);
        if(Math.abs(at-fareAt)>2.1){requested=false;}
      }else open=Math.max(0,open-dt*3.5);
      if(open<1){
        if(at<fareAt)next=Math.min(fareAt-1.42,next);
        else next=Math.max(fareAt+1.42,next);
      }
      gate(open);
      const axis=path.at(next,offset+turn*(follow?Math.sign(follow):sign)*dt*1.1);
      const r=path===lift ? .51 : .278;
      const isBlocked=q=>model.blocked(q.x,q.s,0,r)||roof.blocked(q.x,q.s,0,r);
      if(!isBlocked(axis))offset=axis.side;
      else if(!isBlocked(path.at(next,0)))offset=0;
      else next=at;
      motion=next-at;at=next;
      // A held ↑ must stop at the mural after re-entry. Switch back to
      // outbound controls only after the user lets go.
      if(at===0&&!input&&returningToGate&&manual==null){returningToGate=false;direction=1;}
      if(at>=path.length&&path===approach)phase='board';
    }
    if(motion)sign=Math.sign(motion);
    stride+=Math.abs(motion);
    return motion;
  }
  function pose(){
    if(phase==='elevator')return cabinPose(at,goingUp);
    if(phase==='promenade')return stepFree.pose(at,offset);
    if(phase==='park')return parkWalk.pose(at,offset);
    if(phase==='ride'||phase==='top'){
      escalator(at);
      return {x:rightUp,s:at,h:treadY(at),ds:1,dx:0};
    }
    if(phase==='stairs'){
      const p=descent.at(at);
      return {...p,...stairPose(p.s)};
    }
    return {...path.at(at,offset),h:0};
  }
  function describe(p){
    const fareStop=phase==='hall'&&Math.abs(Math.abs(at-fareAt)-1.42)<.025&&!requested;
    let button='',hint='',name;
    if(fromStreet&&phase==='hall'&&at===toiletAt){
      name='B1 · 廁所入口';button='原路回電梯';
      hint='已到廁所門口。點「原路回電梯」再按 ↑ 返回，沿途不用過閘門。';
    }else if(phase==='elevator'){
      name=at<4.36?'電梯 · 進入車廂':at<10?(goingUp?'電梯上行 · 往地面':'電梯下行 · 往穿堂'):'電梯 · 出車廂';
      hint=goingUp?'出電梯左轉，往北側坡道。':'出電梯後，可沿原路回到穿堂。';
    }else if(phase==='promenade'){
      if(at===stepFree.length){
        name='五福路口 · 公園側';button='接回原路線';
        hint='已到原路線，尚未過街。按 ↓ 可沿原路返回電梯。';
      }else if(at===0){
        name='1 號出口 · 地面電梯';button='搭電梯回穿堂';
        hint='按 ↑ 左轉往北側坡道。右側有階梯。';
      }else if(at<liftMarks.foot){
        name='1 號出口 · 北側坡道';
        hint=sign>0?'下坡後向右繞到候車亭後方。坡度與淨寬未量測。':'上坡後右轉至電梯。';
      }else if(at<liftMarks.street){
        name='北側坡腳 · 公園步道';
        hint=sign>0?'沿鋪面向右轉，往五福路口。':'沿坡道回電梯，避開南側階梯。';
      }else{
        name=at<liftMarks.south?'中山一路 · 候車亭後方':'中山一路 · 公園東緣';
        hint='按 ↑ 往五福路口，按 ↓ 往電梯。留意車站與路口人流。';
      }
    }else if(phase==='park'){
      name=at<marks.plaza?'廣場短階梯':at<53?'水舞廣場':at<marks.turn?'棕櫚步道':
        at<marks.green?'彩虹橋前':at<marks.pivot?'綠色步道':at<marks.lip?'草地石板':
        at<marks.gate?'扇形石塊步道':'中華三路 · 公園側';
      if(at===parkWalk.length){
        button='沿中華三路續跑';hint='留在公園這一側。按 ↓ 可沿園路回到車站。';
      }else if(at>=marks.turn-9&&at<marks.green&&sign>0)hint='在彩虹橋前左轉，沿綠色步道前進。';
      else if(at>marks.pivot-7&&at<marks.lip+3)hint='草地上是分離石板，請留意間隔。';
      else hint='按 ↑ 往中華三路，按 ↓ 往車站。';
    }else if(phase==='top'){
      name='1 號出口 · ↑ 往公園';button='走旁側樓梯回穿堂';
      hint='按 ↑ 下短階梯往公園。回穿堂請走旁側樓梯。';
    }else if(phase==='ride'){
      name='1 號出口 · 上行電扶梯';hint='自動上行中，可拖曳環視。';
    }else if(phase==='stairs'){
      name='1 號出口 · 固定樓梯';hint='按 ↑ 沿樓梯回到穿堂。';
    }else if(phase==='board'){
      name='1 號出口 · 右側';button='搭上行電扶梯';hint='按下按鈕或 Enter 搭乘。';
    }else if(path===lift&&at===path.length){
      name='1 號出口 · 電梯前';button='搭電梯到地面';hint='按 ↓ 返回穿堂。電梯門檻高差未量測。';
    }else if(fareStop){
      name='驗票口';button=at<fareAt?'模擬驗票出站':'模擬驗票進站';
      hint='點選模擬驗票或按 Enter 開閘，再繼續前進。';
    }else if(at<fareAt-1.4){
      name='B1 · 付費區';hint=returningToGate?'按 ↑ 回到畫作旁，按 ↓ 轉向閘門。':'按 ↑ 前往驗票口，拖曳可轉身。';
    }else if(at<fareAt+1.4)name='驗票口';
    else if(p.x<-26.45&&p.s>-30.5){
      name='B1 · 廁所入口';hint='沿商店前方回到穿堂，再往 1 號出口。';
    }else if(p.x<-11.3){
      name='B1 · 商店通道';
      if(p.ds>0&&p.dx<0)hint='面向聯邦銀行 ATM，右邊是廁所入口。';
    }
    else if(p.s<-23.6)name='B1 · 閘門外';
    else name=path===lift?'1 號出口 · 往電梯':'1 號出口 · 開放廣場';
    if(fromStreet){
      if(phase==='promenade'&&at===stepFree.length&&inbound){
        hint='按 ↑ 沿公園側前往電梯。';button='留在主線';
      }else if(phase==='promenade'&&at===0&&inbound){
        button='搭電梯到 B1';hint='按 ↓ 可原路返回五福路口。';
      }else if(phase==='promenade'&&inbound){
        hint=at<liftMarks.foot?'按 ↑ 上北側坡道，右轉到電梯。':'按 ↑ 沿公園側經候車亭後方往北側坡道。';
      }else if(phase==='hall'&&at!==toiletAt){
        hint=inbound?'按 ↑ 沿穿堂往廁所，↓ 返回電梯。':'按 ↑ 返回電梯，↓ 回廁所。';
      }
    }
    if(label.textContent!==name)label.textContent=name;
    action.hidden=!button;
    if(button&&action.textContent!==button)action.textContent=button;
    const note=direction<0&&!button?'已轉身，按 ↑ 沿原路折返，↓ 反向移動。':
      hint||(returningToGate?'按 ↑ 往回走，按 ↓ 轉向出口。':'按 ↑ 前進、↓ 回走，可拖曳轉身。');
    if(access.textContent!==note)access.textContent=note;
    const title=(phase==='park'||phase==='promenade'?'中央公園 · ':'中央公園站 · ')+name;
    if(status.textContent!==title)status.textContent=title;
    status.dataset.level=phase==='park'||phase==='promenade'||p.h>=(path===lift?liftRise:rise)-.01?'1F':p.h>.01?'樓層間':'B1';
    status.dataset.stationDistance=at.toFixed(2);status.dataset.r9=phase;
    status.dataset.r9S=p.s.toFixed(2);status.dataset.r9Height=(p.h+b1).toFixed(3);
  }
  function render({dt,input,turn,dragging,pitch,third,avatar,renderer,mode}){
    if(input&&!dragging&&phase!=='ride'&&phase!=='elevator')manual=undefined;
    const motion=advance(dt,input*direction,turn),p=pose();
    if(motion)manualLook*=Math.exp(-dt*3.6);
    tangent=Math.atan2(p.dx,p.ds);
    // Include the mural and crossing views in the body turn as well.
    const turnAtExit=phase==='park'&&sign>0?THREE.MathUtils.smoothstep(at,parkWalk.length-3.9,parkWalk.length):0;
    const faceCrossing=phase==='promenade'&&sign>0?THREE.MathUtils.smoothstep(at,stepFree.length-4.4,stepFree.length):0;
    const targetAngle=tangent+(sign<0?Math.PI:0)+manualLook+turnAtExit*1.61-faceCrossing*1.23;
    heading=turnTowards(heading,manual??targetAngle,dt);
    status.dataset.stationHeading=(r9Azimuth-heading+Math.PI).toFixed(4);
    if(!player){
      player=avatar.root;player.traverse(o=>o.layers.set(1));
      if(path===lift){
        // The default street avatar's wheel rims span 1.33 model metres.
        // Use the station-sized seated rig, including its front casters.
        streetScale=player.scale.clone();player.scale.set(.65,.84,.84);
      }
    }
    const point=r9World(p.x,p.s,p.h);
    const rolling=phase==='promenade',elevating=phase==='elevator';
    const outside=rolling||phase==='park'&&at>7;
    if(phase==='park'||rolling)syncPark(point);
    if(player.layers.mask!==(outside?1:2)){
      player.traverse(o=>o.layers.set(outside?0:1));
      shadow.layers.set(outside?0:1);
    }
    // Sample the two axles separately across each change in gradient.
    let pitchFrame=0,axleHeight=point.y;
    if(rolling&&at<liftMarks.foot+1){
      const reach=Math.sin(heading)*player.scale.z;
      const front=slopeHeight(p.x+.5*reach),rear=slopeHeight(p.x-.1*reach);
      pitchFrame=Math.atan2(front-rear,.6*player.scale.z);
      axleHeight=b1+(front+5*rear)/6;
    }
    player.position.set(point.x,axleHeight-restingContactY(mode)*player.scale.y,point.z);
    player.rotation.set(pitchFrame,r9Azimuth-heading,0,'YXZ');
    // Inside the cabin there is no space behind the chair for a chase
    // camera. Use the rider's eye until the doors have cleared the chair.
    const follow=third&&!elevating;
    player.visible=follow;
    const contact=p.foot?side=>{
      const step=p.foot(side,!!motion);
      return {height:step.h-p.h,z:(p.s-step.s)*Math.cos(heading)+(p.x-(step.x??p.x))*Math.sin(heading)};
    }:null;
    avatar.pose(stride,!!motion,false,0,contact);
    const support=p.foot?.(1,false);
    shadow.position.set(support?.x??p.x,(support?.h??p.h)+.026,-(support?.s??p.s));
    shadow.scale.y=phase==='ride'||p.foot ? .28 : 1;
    const dx=Math.sin(heading),ds=Math.cos(heading);
    eye+= (p.h-eye)*(1-Math.exp(-dt*18));
    const stairView=phase==='stairs'?THREE.MathUtils.smoothstep(Math.min(p.s,inclineLength-p.s),-.4,1):0;
    if(follow){
      const target={x:p.x,s:p.s,h:eye+(mode==='wheelchair'?1.04:1.23)};
      const onSteps=phase==='stairs'&&p.s>0&&p.s<inclineLength;
      const incline=phase==='ride'?-.38*clip((landing-at)/3,0,1):
        phase==='park'&&at<6 ? .165*sign : .49*stairView*sign;
      const dy=.27+incline+pitch*.46;
      let range=Math.min(2.63,model.cameraRange(target,-dx,-ds,dy,2.63),roof.cameraRange(target,-dx,-ds,dy,2.63));
      // Sliding doors move separately from the fixed jambs.
      if(path===lift&&Math.abs(p.x-liftTower.x)<2.8&&ds<-.001){
        const gap=liftTower.s-liftTower.door-p.s;
        if(gap>=0&&Math.abs(p.x-liftTower.x+gap*dx/ds)<1.7)
          range=Math.min(range,Math.max(.18,(gap-.28)/-ds));
      }
      if(outside)for(let d=.32;d<range;d+=.12){
        if(garden.obstruct({x:p.x-dx*d,s:p.s-ds*d},.11)){range=d;break;}
      }
      if(phase==='ride'||onSteps){
        const clearance=phase==='ride' ? .56 : 1.28;
        range=Math.min(range,clearance/Math.max(.01,Math.abs(dx)));
      }
      player.visible=range>(path===lift?1.42:.65);
      const behind=r9World(p.x-dx*range,p.s-ds*range,target.h+dy*range);
      camera.position.set(behind.x,behind.y,behind.z);
      const centre=r9World(p.x,p.s,target.h);
      camera.lookAt(centre.x,centre.y,centre.z);
    }else{
      const toCourt=clip((p.s+26)/10,0,1)*clip((inclineLength-p.s)/6,0,1);
      const fade=THREE.MathUtils.smoothstep;
      let angle=(phase==='ride' ? .36 : .245)*toCourt*Math.max(0,ds);
      if(phase==='stairs')angle=.35*stairView*ds;
      if(path===lift)angle=rolling?(at<liftMarks.foot?-.129:-.05):elevating?-.035:0;
      if(phase==='park'){
        const low=fade(at,0,1.5)*(1-fade(at,3.3,6));
        const stones=1-fade(Math.abs(at-marks.slabs-3.6),4.5,10.5);
        angle=-.11*fade(at,0,2)-(sign>0 ? .58 : .12)*low-.28*stones-.14*turnAtExit;
      }
      camera.position.set(point.x,b1+eye+MODES[mode].eye,point.z);
      const aim=r9World(p.x+dx,p.s+ds,eye+MODES[mode].eye+Math.tan(pitch+angle-.035));
      camera.lookAt(aim.x,aim.y,aim.z);
    }
    const outdoor=clip((p.s+28)/10,0,1);
    light.intensity=.75+.03*outdoor;sun.intensity=.18+.81*outdoor;
    sky.position.copy(player.position);
    map(p,heading);describe(p);
    if(outside){
      if(!(model.group.layers.mask&1))model.group.traverse(o=>o.layers.enable(0));
      // Below-grade objects stay on their own layer. The walk and the
      // through runners share the same park, roof, sunlight and depth test.
      camera.layers.set(0);
      try{renderer.render(scene,camera);}finally{camera.layers.set(1);}
      return;
    }
    if(model.group.layers.mask&1)model.group.traverse(o=>o.layers.disable(0));
    if(camera.position.y<.18){renderer.render(scene,camera);return;}
    // The original park is the backdrop above the rim. Draw the cutaway
    // over it so the city's terrain never covers the stairwell below grade.
    const background=scene.background,clear=renderer.autoClear;
    try{
      camera.layers.set(0);
      renderer.render(scene,camera);
      camera.layers.set(1);sky.visible=false;
      scene.background=null;renderer.autoClear=false;
      renderer.clearDepth();
      renderer.render(scene,camera);
    }finally{
      renderer.autoClear=clear;scene.background=background;sky.visible=true;camera.layers.set(1);
    }
  }
  function streetContact(p){
    const d=Math.hypot(p.x-wufuJoin[0],p.z-wufuJoin[1]);
    if(d<4)return {level:cornerY,weight:1-THREE.MathUtils.smoothstep(d,.12,4)};
  }
  return {begin,render,stop,turnBy,streetContact,join:wufuJoin,get active(){return enabled;},
    updateStreetModel,
    dispose(){stop();ui.remove();garden?.dispose();staging?.dispose();shaft.dispose();roof.dispose();scene.remove(light,sun);sky.layers.disable(1);}
  };
}
