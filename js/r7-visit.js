import {MODES} from './explore.js';
import {restingContactY} from './route-actor.js?v=r9-3';
import {angle,world,walkways,footing,floor,base,lip,lower,comb,liftY,lockerS,sidewalk} from '../data/r7-concourse.js';
import {exit3,zebraStart,accessPaths,outdoorLevel} from '../data/r7-access.js';
import {parkEntrance,liftCabin} from './r7-lift.js?v=stream7';
import {entrance} from './r7-entrance.js?v=stream7';
import {shihjiaHall} from './r7-hall.js?v=stream7';
import {turnTowards} from './street-turn.js?v=turn31';

export {sidewalk,zebraStart};

// Share the forecourt vertices and the exact hand-off with the indoor
// stair walk. The pedestrian line turns south of the first riser.
const apronIndex=4;
export function entranceApron(street){
  const ends=walkways(street).fixed.points.slice(1,apronIndex+1);
  return {
    id:'shihjia',label:'獅甲站 1 號出口',stop:'1 號出口樓梯前',join:street,
    points:ends.map(({x,s})=>{const q=world(x,s);return new THREE.Vector3(q.x,0,q.z);}),
    floor:()=>.118,advice:mode=>mode==='bike'?'請先在站外停車。':'沿人行道到樓梯前。'
  };
}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const service={
  locker:['查看寄物資訊','深灰色電子置物櫃','穿堂層，1、4 號出口之間。每 2 小時中型 20 元、大型 40 元，未滿 2 小時以 2 小時計。使用前請看櫃上公告。'],
  wc:['查看廁所','4 號出口方向的廁所','穿堂層，驗票口外。由飲水機旁進入，沿走廊可找到親子、無障礙與男女廁所。需要協助請洽站務人員。']
};

export function shihjiaVisit({scene,stage,mini,status,access,camera,focus,finish,signal,updateStreet,arrows}){
  const ui=document.createElement('div'),popup=document.createElement('dialog');
  ui.className='r9-controls';ui.hidden=true;
  ui.innerHTML='<div><span></span><button type="button">往回走</button></div><button type="button" class="r9-action r7-action" hidden></button>';
  popup.className='r7-service';
  popup.innerHTML='<h3></h3><p></p><button class="btn dark" type="button">繼續探索</button>';
  popup.setAttribute('aria-labelledby','r7-service-name');
  popup.firstChild.id='r7-service-name';
  const label=ui.querySelector('span'),flip=ui.querySelector('button'),action=ui.lastChild;
  stage.append(ui);stage.after(popup);
  const l=new THREE.HemisphereLight(0xfffefa,0xd7e2ee,.89),sun=new THREE.DirectionalLight(0xfffbf0,.28);
  sun.position.set(7,9,3);
  for(const obj of [l,sun]){obj.layers.set(1);scene.add(obj);}
  let placeholder,stub,park,cabin,wheel,rideTime=null,streetScale;
  scene.traverse(o=>{if(o.userData.r7PreviewStairs)placeholder=o;if(o.userData.r7LiftStub)stub=o;});
  const shell=placeholder?.parent;
  let entry,hall,player,path,section,d,side,stride,heading,streetY,belt,going,sign,decision,active=false;
  let shadow,atTop=false,manual;
  function turnBy(delta){
    if(!active||popup.open||!delta)return;
    // Local angles increase towards +x while world yaw decreases.
    manual=(manual??heading)-delta;
    if(section==='ramp'||decision||rideTime!==null)return;
    const along=Math.cos(manual-path[section].at(d).theta);
    if(Math.abs(along)>.28)sign=going=Math.sign(along);
  }
  function updateStreetModel(p){
    // During a linked station walk, crossing Minquan can pass through
    // both culling thresholds. Keep the existing entrance layers stable
    // until the shared walk restores the earlier visibility.
    if(placeholder?.userData.beforeMetro!=null)return;
    const gap=Math.hypot(p.x-sidewalk.x,p.z-sidewalk.z);
    if(gap<295&&!park){
      park=parkEntrance(scene);
      if(stub)stub.visible=false;
    }else if(park&&!active&&gap>340){
      park.dispose();park=null;
      if(stub)stub.visible=true;
    }
    if(!entry&&gap<85){
      entry=entrance(scene);
      entry.model.group.userData.metroPlaceholder='R7';
      if(placeholder)placeholder.visible=false;
      entry.model.group.traverse(o=>o.layers.set(0));
    }
    if(entry&&!active&&gap>125){
      entry.model.dispose();entry=null;
      if(placeholder)placeholder.visible=true;
    }
  }
  function begin(street,y,useLift=false,fromApron=false){
    updateStreetModel(street);
    active=true;
    path=walkways(street);streetY=y;wheel=useLift;rideTime=null;
    if(wheel){
      path=accessPaths(street,path.hall);
      cabin=liftCabin(scene);
    }
    hall=shihjiaHall(scene);
    atTop=false;
    const soft=hall.texture('contact',128,128,c=>{
      const brush=c.createRadialGradient(64,64,3,64,64,64);
      brush.addColorStop(0,'rgba(34,20,15,.45)');brush.addColorStop(1,'rgba(34,20,15,0)');
      c.fillStyle=brush;c.fillRect(0,0,128,128);
    });
    shadow=hall.mesh(new THREE.PlaneGeometry(1.15,.82),new THREE.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;shadow.layers.set(1);
    entry.model.group.traverse(o=>o.layers.set(1));
    shell?.traverse(o=>o.layers.enable(1));
    camera.layers.set(1);
    section=wheel?'road':'fixed';d=side=stride=belt=0;heading=path[section].at(0).theta;
    if(fromApron&&!wheel){
      d=path.fixed.points[apronIndex].d;heading=path.fixed.at(d).theta;
    }
    sign=going=1;decision=false;manual=undefined;
    ui.hidden=false;
    mini.canvas.setAttribute('aria-label',wheel?'民權路口、獅甲站 3 號出口電梯、寄物與廁所':'獅甲站 1 號出口、寄物櫃與廁所位置');
  }
  function stop(){
    if(!active)return;
    arrows?.hide();
    active=false;
    hall.dispose();hall=null;
    cabin?.dispose();cabin=null;
    if(streetScale&&player){player.scale.copy(streetScale);streetScale=null;}
    player?.traverse(o=>o.layers.set(0));player=null;
    shell?.traverse(o=>o.layers.disable(1));
    entry.model.group.traverse(o=>o.layers.set(0));camera.layers.set(0);
    if(popup.open)popup.close();
    for(const key of ['r7','r7X','r7S','r7Height','stationDistance','stationHeading','level'])delete status.dataset[key];
    mini.canvas.setAttribute('aria-label','路徑與面向');
    access.textContent='';action.hidden=ui.hidden=true;
  }
  function choose(){
    if(!active||action.hidden)return;
    if(action.dataset.key==='elevator'){
      if(rideTime!==null)return;
      manual=undefined;sign=section==='road'?1:-1;
      if(section==='road')going=1;
      rideTime=0;action.hidden=true;focus();return;
    }
    if(decision){
      manual=undefined;decision=false;section='ramp';d=path.ramp.length;sign=going=-1;side=0;
      action.hidden=true;focus();return;
    }
    const data=service[action.dataset.key];
    if(!data)return;
    focus();
    popup.querySelector('h3').textContent=data[1];
    popup.querySelector('p').textContent=data[2];popup.showModal();
  }
  popup.lastChild.onclick=()=>popup.close();
  // The native close event can arrive a frame after focus was restored.
  // Do not discard a fresh movement key pressed in that frame.
  popup.onclose=()=>{if(active&&document.activeElement!==stage)stage.focus({preventScroll:true});};
  function reverse(){
    if(!active||section==='ramp'||rideTime!==null)return;
    manual=undefined;
    if(decision){decision=false;section='fixed';d=path.fixed.length;going=-1;}
    else going=-sign;
    sign=going;
    focus();
  }
  for(const button of [action,flip])button.onpointerdown=e=>e.stopPropagation();
  action.onclick=choose;flip.onclick=reverse;
  stage.addEventListener('keydown',e=>{
    if(!active||e.target!==stage||e.repeat)return;
    if(e.key.toLowerCase()==='e'&&!action.hidden){e.preventDefault();choose();}
    if(e.key.toLowerCase()==='r'){e.preventDefault();reverse();}
  },{signal});
  function contact(p,at=d){
    if(wheel){
      const h=section==='road'?outdoorLevel(p,streetY,at):floor;
      if(rideTime===null)return {...p,h};
      const f=THREE.MathUtils.smoothstep(rideTime,.85,7.25);
      return {...p,h:h+((section==='road'?floor:exit3.h)-h)*f};
    }
    if(section==='hall')return {...p,h:floor};
    if(section==='ramp'&&p.s>=lip-1)return {...p,h:liftY(p.s)};
    return {...p,...footing(p.s,streetY)};
  }
  function roll(dt,input,turn){
    if(!dt||popup.open)return 0;
    if(rideTime!==null){
      rideTime+=dt;
      if(rideTime>=8.1){
        const down=section==='road';
        section=down?'lobby':'road';d=down?0:path.road.length;
        side=0;rideTime=null;focus();
      }
      return 0;
    }
    const line=path[section],request=going*input;
    if(request)sign=request;
    const next=clamp(d+request*dt*1.43,0,line.length);
    let q=contact(line.at(next,side+turn*dt*sign),next);
    const blocked=v=>section==='road'?park.blocked(v.x,v.s,v.h,.44):hall.blocked(v.x,v.s,0,.44);
    if(blocked(q)){
      q=contact(line.at(next,side),next);
      if(blocked(q))return 0;
    }
    const moved=Math.hypot(d-next,side-q.side);
    d=next;side=q.side;stride+=moved;
    if(section==='road'&&d===0&&request<0){finish();return 0;}
    // Stop next to the cabinet before the U-turn back to the north lobby.
    if(section==='lobby'&&request>0&&d===line.length){
      section='toilets';d=side=0;focus();
    }else if(section==='toilets'&&request<0&&d===0){
      section='lobby';d=path.lobby.length;side=0;focus();
    }
    return moved;
  }
  function advance(dt,input,turn,mode){
    if(wheel)return roll(dt,input,turn);
    const line=path[section],p=line.at(d,side);
    const boarding=section==='ramp';
    const ride=boarding&&p.s>=comb-.18&&p.s<=lower+.26;
    if(!dt||decision||popup.open)return 0;
    // Resume on foot after disembarking. Never feed reverse input to the belt.
    const request=boarding?(atTop&&!input?0:-1):going*input;
    if(request)sign=request;
    const speed=ride?.76:section==='fixed'&&p.s>lip-2.32&&p.s<base?.96:mode==='cane'?1.04:1.62;
    const next=clamp(d+request*dt*speed,0,line.length);
    const offset=boarding?0:side+turn*dt*1.22*sign;
    let q=contact(line.at(next,offset));
    function obstructed(q){
      return section==='hall'?hall.blocked(q.x,q.s,q.h-floor,.284):entry.model.blocked(q.x,q.s,q.h,.249);
    }
    if(obstructed(q)){
      q=contact(line.at(next,side));
      if(obstructed(q))return 0;
    }
    const moved=Math.hypot(d-next,q.side-side);
    d=next;side=q.side;
    if(!ride)stride+=moved;
    if(boarding&&!atTop&&d<=line.points[3].d){
      atTop=true;focus();
    }
    if(section==='fixed'&&d===line.length&&request>0){
      section='hall';d=side=0;
    }else if(section==='hall'&&d===0&&request<0){
      // Choose at the shared landing, before the two sets of handrails.
      decision=true;side=0;focus();
    }else if(section!=='hall'&&d===0&&request<0){
      finish();return 0;
    }
    return ride?0:moved;
  }
  function liftDisplay(p){
    const outside=section==='road',moving=rideTime!==null;
    const insideCab=outside?d===path.road.length:section==='lobby'&&d===0;
    const key=moving?'':insideCab?'elevator':outside?'':p.s>109&&p.x<9.6?'wc':
      Math.abs(p.s-lockerS)<2.5&&p.x<17.32?'locker':'';
    const button=key==='elevator'?(outside?'搭電梯到 B1':'搭電梯到地面'):service[key]?.[0];
    const area=moving?(outside?'電梯下行':'電梯上行'):insideCab?'3 號出口電梯':
      outside?(p.s<-39?'民權路口 · 依號誌過街':p.s<13?'2 號出口外':p.s<111?'勞工公園側':'3 號出口坡道'):
      key==='locker'?'寄物櫃':key==='wc'?'廁所走廊':p.x>20?'3 號出口通道':'驗票口外';
    label.textContent='獅甲站 · '+area;
    action.dataset.key=key;action.hidden=!button;action.textContent=button||'';
    flip.hidden=moving;flip.textContent=sign===1?'返回跑步路線':'轉身往站內';
    status.textContent=label.textContent+(moving?'':sign>0?' · 往站內':' · 回主線');
    Object.assign(status.dataset,{r7:section,r7S:p.s.toFixed(2),r7X:p.x.toFixed(2),r7Height:p.h.toFixed(3),
      stationDistance:d.toFixed(2),level:moving?'lift':outside?'street':'B1'});
    access.textContent=moving?'請等電梯門開啟。':insideCab?(outside&&sign<0?'已回地面。按 '+(going>0?'↓':'↑')+' 沿原路回主線。':!outside&&sign>0?'已到穿堂層。按 ↑ 往寄物櫃。':'按 E 或點選搭電梯。'):
      key==='locker'?'寄物櫃在牆邊。按 ↑ 繼續，按 ↓ 往回。':
      section==='toilets'&&d===path.toilets.length?'已到廁所入口。按 ↓ 原路返回，寄物櫃前再按一次 ↓。':
      outside?'沿行穿線與公園步道移動，緣石、坡度及淨寬請現場確認。':
      going>0?'↑ 往站內、↓ 原路回電梯，拖曳轉身。':'↑ 往電梯、↓ 往站內，拖曳轉身。';
    const uv=(a,b)=>outside?[14+(a+6)*1.65,98-(b+44)*.52]:[16+(a-6)*2.06,96-(b-84)*2.04];
    mini.fillStyle='#113143';mini.fillRect(0,0,150,110);
    mini.strokeStyle='#ebedda';mini.lineWidth=2.2;
    for(const line of outside?[path.road]:[path.lobby,path.toilets]){
      mini.beginPath();for(const v of line.points)mini.lineTo(...uv(v.x,v.s));mini.stroke();
    }
    mini.fillStyle='white';mini.font='12px sans-serif';
    if(outside){mini.fillText('主線',5,87);mini.fillText('勞工公園',28,53);}
    else{mini.fillText('寄物',42,97);mini.fillText('廁所',32,17);}
    mini.fillText('電梯',91,17);
    mini.save();mini.translate(...uv(p.x,p.s));mini.rotate(heading);
    mini.beginPath();mini.moveTo(0,-7);mini.lineTo(5,5);mini.lineTo(-5,5);mini.fillStyle='#ffbc42';mini.fill();mini.restore();
  }
  function display(p){
    if(wheel)return liftDisplay(p);
    const hallSide=section==='hall',choice=path[section];
    const key=hallSide&&p.s>=109&&p.x<9.6?'wc':
      hallSide&&Math.abs(p.s-lockerS)<2.62&&p.x<17.3?'locker':'';
    const area=atTop?'↑ 走回主線':decision?'1 號出口下方':key==='locker'?'寄物櫃':key==='wc'?'廁所走廊':
      hallSide?(p.s>101?'4 號出口方向':p.s>24?'驗票口外長廊':'穿堂'):
      p.s<=lip?'1 號出口':p.s>=base?'樓梯下方':section==='ramp'?'電扶梯上行':'1 號出口樓梯';
    const button=decision?'搭上行電扶梯':service[key]?.[0];
    if(action.dataset.key!==key||action.textContent!==(button||'')){
      action.dataset.key=key;action.hidden=!button;action.textContent=button||'';
    }
    label.textContent='獅甲站 · '+area;
    flip.hidden=section==='ramp';
    flip.textContent=decision?'走樓梯出站':sign===1?'返回跑步路線':'轉身往廁所';
    status.textContent='獅甲站 · '+area+(decision?'':sign>0?' · 往廁所':' · 往 1 號出口');
    Object.assign(status.dataset,{r7:section,r7S:p.s.toFixed(2),r7X:p.x.toFixed(2),r7Height:p.h.toFixed(3),
      stationDistance:d.toFixed(2),level:decision?'choose':p.h<floor+.01?'B1':p.h>=0?'street':'stairs'});
    const cue=decision?'請選擇搭上行電扶梯或走樓梯出站。':
      atTop?'已抵達上端平台，按 ↑ 沿人行道走回主線。':section==='ramp'?'手扶梯上行，出站後沿人行道接回跑線。':
      hallSide&&d===choice.length?'已到廁所入口。按 ↓ 原路返回，或點「返回跑步路線」再按 ↑。':
      '↑ 前進、↓ 回走、← → 左右移動。拖曳轉身。'+(button?'按 E 查看服務。':'');
    if(access.textContent!==cue)access.textContent=cue;
    mini.fillStyle='#113143';mini.fillRect(0,0,150,110);
    const uv=(x,s)=>[18+x*5.56,98-(s+9)*.65];
    for(const [name,line] of Object.entries(path)){
      mini.strokeStyle=name==='ramp'?'#89c2c4':'#ebedda';mini.lineWidth=2.1;mini.beginPath();
      for(const v of line.points)mini.lineTo(...uv(v.x,v.s));
      mini.stroke();
    }
    mini.fillStyle='white';mini.font='12px sans-serif';
    mini.fillText('出口 1',32,99);mini.fillText('寄物',68,43);mini.fillText('廁所',16,15);
    mini.save();mini.translate(...uv(p.x,p.s));mini.rotate(heading);
    mini.beginPath();mini.moveTo(0,-7);mini.lineTo(5,5);mini.lineTo(-5,5);mini.closePath();
    mini.fillStyle='#ffbc42';mini.fill();mini.restore();
  }
  function render({dt,input,turn,dragging,returning,pitch,third,avatar,renderer,mode}){
    // A return requested by the service panel already supplies negative
    // input. A previous turn must not invert that command a second time.
    if(returning)going=1;
    if(input&&!dragging&&rideTime===null&&(section!=='ramp'||atTop)&&!decision)manual=undefined;
    const moved=advance(dt,input,turn,mode);
    if(!active)return;
    const p=contact(path[section].at(d,side));
    const riding=section==='ramp'&&p.s>=comb-.18&&p.s<=lower+.26;
    if(!popup.open){
      belt+=dt*.76;
      if(riding)belt=comb-p.s;
      entry.animate(belt);
    }
    if(!player){
      player=avatar.root;player.traverse(o=>o.layers.set(1));
      if(wheel){streetScale=player.scale.clone();player.scale.set(.65,.84,.84);}
    }
    heading=turnTowards(heading,manual??(p.theta+(sign<0?Math.PI:0)),dt);
    status.dataset.stationHeading=(angle-heading+Math.PI).toFixed(4);
    const v=world(p.x,p.s,p.h);
    const street=wheel&&section==='road'&&rideTime===null;
    if(rideTime===null&&['road','lobby','hall','toilets'].includes(section)){
      const line=path[section];
      arrows?.draw(d,sign>0?line.length:0,at=>{
        const q=contact(line.at(at),at);
        return world(q.x,q.s,q.h);
      },scene,street?0:1);
    }else arrows?.hide();
    const incline=street&&p.s>113&&p.s<125&&p.x<60?Math.atan2(exit3.h-.118,12)*Math.cos(heading):0;
    player.position.set(v.x,v.y-restingContactY(mode)*player.scale.y+.2*Math.sin(incline),v.z);
    player.rotation.set(incline,angle-heading,0,'YXZ');
    if(wheel){
      if(street)updateStreet(player.position);
      cabin.set(street?exit3.h:rideTime===null?floor:p.h,rideTime===null?1:1-THREE.MathUtils.smoothstep(Math.min(rideTime,8.1-rideTime),0,.85));
    }
    const foot=p.foot?side=>{
      const step=p.foot(side,!!moved);
      return {height:step.h-p.h,z:(p.s-step.s)*Math.cos(heading)};
    }:null;
    avatar.pose(stride,!!moved,false,0,foot);
    const sole=p.foot?.(1,false);
    shadow.position.set(p.x,(sole?.h??p.h)-floor+.015,-(sole?.s??p.s));
    shadow.scale.y=(p.foot||riding) ? .36 : 1;
    const dx=Math.sin(heading),ds=Math.cos(heading);
    const slope=wheel||section==='hall'?0:THREE.MathUtils.smoothstep(p.s,lip-1.3,lip+1.9)*
      (1-THREE.MathUtils.smoothstep(p.s,base-1,base+1.3));
    const forecourt=section==='fixed'?Math.max(0,ds)*(1-THREE.MathUtils.smoothstep(p.s,-8.18,-6.4)):0;
    const y=p.h+(third?1.22:MODES[mode].eye),dy=.266+.45*ds*slope-pitch*.35-.21*forecourt;
    let range=0;
    const doorway=wheel&&Math.abs(p.x-exit3.x)<1.57&&Math.abs(p.s-exit3.s)<3.64;
    if(third&&!doorway){
      range=street?park.cameraRange({x:p.x,s:p.s,h:y},-dx,-ds,dy,2.55):Math.min(entry.model.cameraRange({x:p.x,s:p.s,h:y},-dx,-ds,dy,2.55),
        hall.cameraRange({x:p.x,s:p.s,h:y-floor},-dx,-ds,dy,2.55));
      if(slope&&Math.abs(dx)>.08)range=Math.min(range,(riding?.45:.59)/Math.abs(dx));
      if(range<.72)range=0;
    }
    player.visible=range>0;
    const eye=range?world(p.x-dx*range,p.s-ds*range,y+dy*range):world(p.x,p.s,p.h+MODES[mode].eye);
    const aim=range?world(p.x,p.s,y):world(p.x+dx,p.s+ds,eye.y+Math.tan(pitch-.065-.45*slope*ds+.17*forecourt));
    camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(aim.x,aim.y,aim.z);
    display(p);
    if(wheel){
      // Interlock doors before changing visibility of the surrounding level.
      const ground=street||rideTime!==null&&p.h>=exit3.h-.001;
      if(ground){camera.layers.enable(0);l.visible=sun.visible=false;}
      try{renderer.render(scene,camera);}
      finally{camera.layers.set(1);l.visible=sun.visible=true;}
      return;
    }
    // Draw the real streets through the mouth, without letting the city
    // terrain obscure the lower stair flights or the underground hall.
    if(p.s>7||p.s>2&&ds>.82){renderer.render(scene,camera);return;}
    if(p.s<=lip-.32&&eye.y>0){
      // Keep depth shared at the apron, where the paving masks the shaft.
      camera.layers.enable(0);l.visible=sun.visible=false;
      try{renderer.render(scene,camera);}
      finally{camera.layers.set(1);l.visible=sun.visible=true;}
      return;
    }
    const bg=scene.background,auto=renderer.autoClear;
    try{
      camera.layers.set(0);renderer.render(scene,camera);
      camera.layers.set(1);renderer.autoClear=false;scene.background=null;
      renderer.clearDepth();renderer.render(scene,camera);
    }finally{renderer.autoClear=auto;scene.background=bg;camera.layers.set(1);}
  }
  return {begin,render,stop,turnBy,updateStreetModel,get active(){return active;},
    dispose(){stop();park?.dispose();if(stub)stub.visible=true;entry?.model.dispose();scene.remove(l,sun);ui.remove();popup.remove();}};
}
