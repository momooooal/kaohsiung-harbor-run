import {toExitOne,toExitThree} from '../data/kaixuan-station-walk.js';
import {r6WalkLength,r6RestroomAt,sampleR6Walk} from '../data/r6-public-walk.js';
import {createR6StationScene} from './r6-station-scene.js?v=kai27k';
import {MODES} from './explore.js';
import {restingContactY} from './route-actor.js';

// Both street entrances are passed twice on the main course. Keep their
// outward/return occurrences paired when rejoining after a visit.
export function stationPortals(coordinates,chainage) {
  const portals=[];
  for(const [exit,endpoint] of [[3,toExitThree.at(-1)],[1,toExitOne.at(-1)]]){
    let pass=0;
    coordinates.forEach(([lat,lon],index)=>{
      if(lat===endpoint[0] && lon===endpoint[1])portals.push({exit,pass:pass++,at:chainage(index)});
    });
  }
  return portals;
}

export function stationVisit({scene,portals,streetPose,updateStreet,finish,mini,status,access,arrows}) {
  const room=new THREE.Scene();
  room.background=new THREE.Color(0x504d48);
  room.add(new THREE.HemisphereLight(0xfff7e5,0xc1b7ae,1.35));
  const fill=new THREE.DirectionalLight(0xfffbf1,.55);
  fill.position.set(-3,8,-4);
  room.add(fill);
  const ray=new THREE.Raycaster(), point=new THREE.Vector3(), forward=new THREE.Vector3();
  let geometry,entry,streetStart,sideAtStart,lead,travel,side,direction,heading,gait;
  let player,eyeLevel,instruction='';
  const plan=[];
  for(let m=0;m<r6WalkLength;m+=1)plan.push(sampleR6Walk(m));
  plan.push(sampleR6Walk(r6WalkLength));
  const bounds=new THREE.Box2().setFromPoints(plan.map(p=>new THREE.Vector2(p.x,p.z)));
  const centre=bounds.getCenter(new THREE.Vector2()), size=bounds.getSize(new THREE.Vector2());
  const scale=Math.min(134/Math.max(size.x,1),90/Math.max(size.y,1));
  const mapXY=p=>[75+(p.x-centre.x)*scale,55+(p.z-centre.y)*scale];
  const wc=mapXY(sampleR6Walk(r6RestroomAt));

  function drawPlan(p,angle) {
    mini.clearRect(0,0,150,110);
    mini.beginPath();plan.forEach((q,i)=>mini[i?'lineTo':'moveTo'](...mapXY(q)));
    mini.strokeStyle='#155a59';mini.lineWidth=2;mini.stroke();
    mini.font='bold 11px sans-serif';mini.fillStyle='#154d4c';
    for(const [q,label] of [[plan[0],'③'],[plan.at(-1),'①']]){
      const [x,y]=mapXY(q);mini.fillText(label,x-5,y+4);
    }
    mini.fillText('WC',wc[0]+3,wc[1]-3);
    mini.save();mini.translate(...mapXY(p));mini.rotate(Math.atan2(Math.cos(angle),Math.sin(angle)));
    mini.beginPath();mini.moveTo(6,0);mini.lineTo(-4,-3);mini.lineTo(-4,3);mini.closePath();
    mini.fillStyle='#bd491c';mini.fill();mini.restore();
  }
  function stop() {
    if(!entry)return;
    arrows?.hide();instruction='';
    if(player)scene.add(player);
    scene.add(geometry.group);
    entry=null;player=null;
    status.removeAttribute('data-station-distance');status.removeAttribute('data-level');
    mini.canvas.setAttribute('aria-label','路徑與面向');
  }
  function nearest(d) {
    return portals.reduce((best,p)=>!best||Math.abs(d-p.at)<Math.abs(d-best.at)?p:best,null);
  }
  function begin(portal,at,lateral) {
    geometry??=createR6StationScene(scene);
    geometry.group.userData.metroPlaceholder='R6';
    entry=portal;streetStart=at;sideAtStart=lateral;lead=Math.abs(portal.at-at);
    travel=-lead;side=0;direction=1;heading=null;eyeLevel=null;gait=0;
    mini.canvas.setAttribute('aria-label','凱旋站公共通道、廁所與所在位置');
  }
  function render({dt,input,turn,look,pitch,third,avatar,camera,renderer,mode='walk'}) {
    const next=travel+input*MODES.walk.speed*dt;
    if((next>r6WalkLength&&input>0)||(next < -lead&&input<0)){
      const other=next>r6WalkLength;
      const exit=other?portals.find(p=>p.pass===entry.pass&&p.exit!==entry.exit):entry;
      const resumeAt=other?exit.at:streetStart;
      const streetDirection=other?Math.sign(exit.at-entry.at):0;
      stop();finish(resumeAt,streetDirection);return;
    }
    const delta=next-travel;travel=next;gait+=Math.abs(delta);
    if(delta)direction=Math.sign(delta);
    const fromThree=entry.exit===3, sign=fromThree?1:-1;
    const stationD=fromThree?Math.max(0,travel):r6WalkLength-Math.max(0,travel);
    let pose;
    if(travel<0){
      const s=streetPose(entry.at+Math.sign(streetStart-entry.at)*(-travel),sideAtStart*(-travel/lead));
      const t=Math.sign(entry.at-streetStart);
      pose={...s.p,dx:s.tangent.x*t,dz:s.tangent.z*t,label:entry.exit+' 號出口前',halfWidth:0,indoor:false};
    }else{
      const axis=sampleR6Walk(stationD);
      // Stay in the clear strip between rails and walls on each tread.
      side=THREE.MathUtils.clamp(side+turn*dt*1.45*direction,-axis.halfWidth,axis.halfWidth);
      pose=sampleR6Walk(stationD,side*sign);pose={...pose,dx:pose.dx*sign,dz:pose.dz*sign};
    }
    const world=pose.indoor?room:scene;
    if(geometry.group.parent!==world)world.add(geometry.group);
    player=avatar.root;
    if(player.parent!==world)world.add(player);
    const goal=Math.atan2(pose.dx*direction,pose.dz*direction);
    heading=heading===null?goal:heading+Math.atan2(Math.sin(goal-heading),Math.cos(goal-heading))*(1-Math.exp(-dt*12));
    point.set(pose.x,pose.y,pose.z);
    eyeLevel=eyeLevel===null?pose.y:THREE.MathUtils.lerp(eyeLevel,pose.y,1-Math.exp(-dt*14));
    if(!pose.indoor)updateStreet(point);
    player.position.copy(point);player.position.y-=restingContactY(mode);
    player.rotation.y=heading+Math.PI;player.visible=third;avatar.pose(gait,Boolean(delta));
    const gaze=heading+look;
    forward.set(Math.sin(gaze),0,Math.cos(gaze));
    if(third){
      const target=point.clone();target.y=eyeLevel+1.26;
      camera.position.copy(target).addScaledVector(forward,-2.55);
      camera.position.y=Math.min(target.y+.78+pitch,pose.y+(pose.headroom??3)-.24);
      const offset=camera.position.clone().sub(target),gap=offset.length();
      if(gap>.01){
        ray.set(target,offset.normalize());ray.far=gap+.2;
        const hit=ray.intersectObjects(geometry.cameraObstacles??geometry.group.children,true)[0];
        if(hit)camera.position.copy(target).addScaledVector(offset,Math.max(.02,hit.distance-.20));
      }
      player.visible=camera.position.distanceTo(target)>.5;
      camera.lookAt(target);
    }else{
      camera.position.copy(point);camera.position.y=eyeLevel+MODES[mode].eye;
      const ahead=sampleR6Walk(THREE.MathUtils.clamp(stationD+sign*direction*1.8,0,r6WalkLength));
      const slope=travel>0?THREE.MathUtils.clamp((ahead.y-pose.y)/1.8,-.36,.22):0;
      const aim=camera.position.clone().add(forward);aim.y+=Math.tan(pitch-.06+slope*.55);camera.lookAt(aim);
    }
    drawPlan(pose,heading);
    status.dataset.stationDistance=stationD.toFixed(2);
    status.dataset.level=pose.indoor?'B1':'入口';
    status.textContent='凱旋站 · '+pose.label;
    const toOne=direction*sign>0;
    const passed=toOne?stationD>=r6RestroomAt:stationD<=r6RestroomAt;
    const tip=Math.abs(stationD-r6RestroomAt)<3?'已到 B1 廁所入口。':passed?'沿指標出站。':'往 B1 廁所入口。';
    instruction=tip;
    // Only paint the level concourse, not the vertical faces of stairs.
    const end=toOne?r6WalkLength:0;
    if(pose.y< -8.9&&sampleR6Walk(stationD+(toOne?2:-2)).y< -8.9)
      arrows?.draw(stationD,passed?end:r6RestroomAt,sampleR6Walk,world);
    else arrows?.hide();
    access.textContent=tip+' 前進往 '+(toOne?'1':'3')+' 號出口，後退可原路返回。';
    renderer.render(world,camera);
  }
  function dispose(){
    stop();
    if(geometry){geometry.dispose();geometry=null;}
  }
  const doors=[plan[0],plan.at(-1)];
  function updateStreetModel(p){
    // The film walk uses its own vertical datum. Keep it available for
    // that tour but never render its ceiling inside the multi-exit hall.
    if(scene.userData.connectedMetro==='R6')return;
    const gap=Math.min(...doors.map(q=>Math.hypot(p.x-q.x,p.z-q.z)));
    if(!geometry&&gap<105){
      geometry=createR6StationScene(scene);
      geometry.group.userData.metroPlaceholder='R6';
    }
    else if(geometry&&gap>150&&!entry)dispose();
  }
  return {portals,nearest,begin,render,stop,dispose,updateStreetModel,get instruction(){return instruction;},get active(){return Boolean(entry);}};
}
