import {passage,onFlight,kaixuanPose} from './metro-flight.js?v=dock1';
import {shihjiaStairPose,shihjiaApronPose} from './r7-entrance.js?v=ride29k';
import {local as shihjiaLocal,comb,lower,base,lip,footing,pitch as shihjiaPitch} from '../data/r7-concourse.js';
import {kaixuanFlights} from './r6-treads.js';
import {parkWalk} from '../data/r9-park-walk.js?v=r9-5';
import {stairPose} from './r9-stair-pose.js';
import {landing,inclineLength,treadY} from '../data/r9-concourse.js?v=r9-7';
import {level,floors} from './metro-plan.js?v=dock1';

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const stepFree=mode=>['wheelchair','cane'].includes(mode);
export const floorName=n=>floors[level(n.y)];
const other=(e,n)=>e.a===n?e.b:e.a;
const toll=(e,goal)=>e.kind==='gate'?1000:e.kind==='lift'&&goal.type!=='lift'?250:0;
// The external doors, the top of the shallow steps and the first descending
// tread are three distinct places. Positive values are still on the landing.
export function beforeDescent(e,p){
  if(!e?.exit||e.kind!=='stair'||e.motor||e.upOnly||e.ascending)return;
  if(e.shihjia)return lip-shihjiaLocal(p)[1];
  const x=e.a.x-e.b.x,z=e.a.z-e.b.z;
  const depth=((p.x-e.b.x)*x+(p.z-e.b.z)*z)/Math.hypot(x,z);
  const ledge=e.stairHeight?kaixuanFlights[e.exit][2].s:e.garden?landing-inclineLength:e.apron;
  return ledge-depth;
}
// Leave paid space via an acknowledged gate. It can never win as a shortcut.
export function directions(plan,goal,mode,surface=false){
  const table=new Map([[goal,{cost:0}]]),queue=[goal];
  while(queue.length){
    const n=queue.shift();
    for(const edge of plan.edges){
      if(edge.a!==n&&edge.b!==n||surface&&edge.kind!=='street'||stepFree(mode)&&(edge.steps||edge.kind==='stair'))continue;
      const v=other(edge,n);
      if(edge.escalator==='only'&&v.y>n.y&&edge.upOnly)continue;
      // A walk from A to B inside the station must not be shortened
      // by a newly connected zebra. Exterior journeys use street edges
      // exclusively, including on the walk back to a different run join.
      const cost=table.get(n).cost+edge.length+toll(edge,goal)+(!surface&&edge.branch?5000:0);
      if((table.get(v)?.cost??Infinity)<=cost)continue;
      table.set(v,{cost,edge,next:n});queue.push(v);
    }
  }
  return table;
}
function pose(e,t,side=0){
  const {a,b,length}=e,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
  const u=t/length;
  if(e.stairHeight)return kaixuanPose(e,t);
  if(e.grade)return onFlight(e,t);
  if(e.shihjia)return shihjiaStairPose(e,u);
  if(e.shihjiaApron){
    const q=shihjiaApronPose(e,u),s=shihjiaLocal(q)[1],stance=footing(s,e.b.y);
    if(stance.foot){
      q.s=-s;q.stair={h:stance.h,foot(side,moving){
        const plant=stance.foot(side,moving);
        return {s:-plant.s,h:plant.h};
      }};
    }
    return q;
  }
  if(e.steps){
    // Both feet use the outdoor step nosings, not an invisible ramp.
    // R9 has the same five park treads as the full park walk.
    const s=u*l,park=e.a.id==='street1',q={x:a.x+u*dx,z:a.z+u*dz,s};
    if(park){
      const pose=parkWalk.pose(parkWalk.stations[1]+s);
      q.y=a.y+pose.h-parkWalk.stepTops[0].h;
      if(pose.foot)q.stair={h:pose.h,foot(side,moving){
        const f=pose.foot(side,moving);
        return {s:f.s-parkWalk.points[1][1],h:f.h};
      }};
    }else{
      const {count,run,rise}=e.risers;
      const k=Math.min(count-1,Math.floor(s/run));
      const centre=(k+.5)*run,f=s/run-k;
      q.y=a.y+(b.y-a.y)*u;
      q.stair={h:q.y,foot(side,moving){
        const swing=moving&&(side===1)!==(k%2===0);
        const d=swing?2*f*f*(3-2*f)-1:0;
        return {s:centre+d*run,h:a.y-clamp(k+d,0,count)*rise+(swing?.12*Math.sin(Math.PI*f):0)};
      }};
    }
    return q;
  }
  if(e.garden&&e.upOnly)return {x:a.x+u*dx,z:a.z+u*dz,y:a.y+treadY(u*landing)};
  if(e.garden){
    const stair=stairPose(u*landing);
    return {x:a.x+u*dx,z:a.z+u*dz,y:a.y+stair.h,stair,s:u*landing};
  }
  return {x:a.x+u*dx+side*dz/l,z:a.z+u*dz-side*dx/l,y:a.y+u*(b.y-a.y)};
}
const edgeAngle=(e,s)=>Math.atan2((e.b.x-e.a.x)*s,(e.b.z-e.a.z)*s);
export function navigator(plan,start,mode){
  const {nodes,edges,lifts}=plan;
  const cars={};
  // Before crossing a stair mouth or fare barrier, bring the avatar
  // back into its clear approach. Keep other open corridors walkable.
  const landings=new Set(edges.filter(link=>['gate','stair'].includes(link.kind)).flatMap(link=>[link.a,link.b]));
  const directionsCache=new Set(directions({...plan,edges:edges.filter(e=>e.kind!=='gate')},nodes.wc,'walk').keys());
  for(const l of Object.values(lifts))cars[l.key]={...l,y:l.lower,open:0,state:'idle'};
  let at=nodes[start],e,t=0,s=1,side=0,prev=null,goal,route,free=false;
  // The guide owns the route tangent. Dragging owns the person's heading,
  // including while standing on a moving tread. Keep those independent so
  // rotating the passenger can never reverse the drive or open a gate.
  let manualHeading,mountedLook=false,origin=at;
  let surface=false,stairs=false,downBelt=false;
  let heading=at.type==='street'?Math.PI-(plan.info[start.slice(6)]?.bearing||0)*Math.PI/180+Math.PI:0;
  // Distance along the moving belt is independent of the walking stride.
  // Synchronise the tread at the lower comb, then carry the rider even
  // after keyup. The horizontal run includes the level exit plate.
  let belt=0;
  const r7=()=>e?.shihjia&&e.ascending;
  const r7S=()=>shihjiaLocal(point())[1];
  const progress=(at=t)=>e.run*(e.motor===1?at/e.length:1-at/e.length);
  const boarded=()=>e?.motor&&progress()>=e.enter&&progress()<e.leave;
  const rider=()=>boarded()||e?.garden&&e.upOnly||r7()&&r7S()<=base;

  const phase=()=>!rider()?'':boarded()?
    (progress()<e.enter+.66?'board':progress()<e.crest-.45?'ride':progress()<e.crest+.28?'level':'leave'):
    r7()?
    (r7S()>lower?'board':r7S()>comb?'ride':r7S()>comb-.76?'level':'leave'):
    t/e.length*landing<.91?'board':
    t/e.length*landing<inclineLength-.91?'ride':t/e.length*landing<inclineLength?'level':'leave';
  let gate=null,action,arrived=false,travel=0,message='',hold=false;
  const point=()=>at?{x:at.x,y:at.y,z:at.z}:pose(e,t,side);
  function face(newAngle){if(Number.isFinite(newAngle))heading=angle(newAngle);}
  function turnBy(delta){
    if(!Number.isFinite(delta)||!delta)return;
    mountedLook=!!rider()||e?.kind==='lift'||at?.type==='cab';
    if(free)face(heading+delta);
    else manualHeading=angle((manualHeading??heading)+delta);
  }
  function choose(id,options={}){
    const g=nodes[id];
    if(!g)return false;
    const r=directions(plan,g,mode,options.surface);
    const door=/^street(\d+)$/.exec(id)?.[1];
    if(!options.surface&&door&&stepFree(mode)&&!lifts[door]&&!plan.accessibleJoin?.[door]||
      !(at?r.has(at):r.has(e.a)||r.has(e.b))){
      message='這個出口只有階梯或電扶梯，請改走 '+Object.keys(lifts).filter(i=>i!=='P').join('、')+' 號出口的電梯。';return false;
    }
    if(at&&at!==g)origin=at;
    manualHeading=undefined;
    surface=!!options.surface;stairs=!!options.stairs;downBelt=!!options.downBelt;
    route=r;goal=g;arrived=at===goal;free=false;message='';hold=false;
    if(e&&e.kind!=='lift'&&!rider()){
      const cost=(n,d)=>(r.get(n)?.cost??Infinity)+d;
      s=!e.upOnly&&!e.ascending&&cost(e.a,t)<cost(e.b,e.length-t)?-1:1;
      face(edgeAngle(e,s));
    }
    refresh();return true;
  }
  function refresh(){
    action=null;
    if(at){
      const link=route?.get(at);
      if(at===goal){arrived=true;face(at.facing);}
      if(link?.edge&&!free)face(edgeAngle(link.edge,link.next===link.edge.b?1:-1));
      if(at.type==='cab'||at.type==='lift'){
        const car=cars[at.lift];
        if(car.state!=='idle')return;
        if(at.type==='cab'){
          const dst=car.y===car.upper?car.lower:car.upper;
          if(free||link?.edge?.kind==='lift'){
            action={kind:'ride',label:'搭往'+floorName({y:dst}),car,dst};
            face(Math.atan2(car.dx,car.dz)+(car.through&&dst===car.lower?Math.PI:0));
          }
        }else if((free||link?.edge?.kind==='board')&&(car.y!==at.y||car.open<1)){
          action={kind:'call',label:'呼叫電梯',car,dst:at.y};
        }
      }
    }else if(e.kind==='gate'&&gate!==e&&Math.abs(t-e.length/2)<.82){
      const entering=t<e.length/2;
      action={kind:'gate',label:entering?'模擬刷卡進站':'模擬刷卡出站'};
    }
  }
  function activate(){
    const a=action;if(!a)return;
    if(a.kind==='gate'){gate=e;action=null;return;}
    const {car,dst}=a;
    car.from=car.y;car.elapsed=0;car.duration=Math.max(.18,Math.abs(dst-car.y)/1.8);
    car.dst=dst;car.passenger=a.kind==='ride';car.state=car.open?'closing':'moving';
    if(car.passenger){e=edges.find(x=>x.lift===car.key&&x.kind==='lift');t=at===e.a?0:e.length;at=null;side=0;}
    action=null;
  }
  function tickCars(dt){
    for(const c of Object.values(cars)){
      if(c.state==='closing'){
        c.open=Math.max(0,c.open-dt*1.5);if(!c.open)c.state='moving';
      }else if(c.state==='moving'){
        c.elapsed+=dt;
        const u=Math.min(1,c.elapsed/c.duration);
        c.y=c.from+(c.dst-c.from)*u*u*(3-2*u);
        if(u===1){c.y=c.dst;c.state='opening';}
        if(c.passenger)t=c.upper-c.y;
      }else if(c.state==='opening'){
        c.open=Math.min(1,c.open+dt*1.5);
        if(c.open===1){
          c.state='idle';
          if(c.passenger){
            at=c.y===c.upper?c.cabu:c.cabd;prev=null;e=null;c.passenger=false;
            face(Math.atan2(c.dx,c.dz)+(c.through&&c.y===c.lower?Math.PI:0));arrived=at===goal;
          }
          refresh();
        }
      }
    }
  }
  function allowed(edge,node){
    if(edge.upOnly&&node===edge.b||edge.kind==='lift'||(edge.steps||edge.kind==='stair')&&stepFree(mode))return false;
    if(edge.kind==='board'){
      const c=cars[edge.lift];
      if(c.open!==1||c.state!=='idle'||c.y!==node.y)return false;
    }
    return true;
  }
  function startEdge(input){
    let best,rank=-Infinity;
    if(!free&&input>0){
      best=route?.get(at)?.edge;
    }else if(!free&&prev){
      best=prev;
    }else{
      for(const edge of edges){
        if(edge.a!==at&&edge.b!==at||!allowed(edge,at))continue;
        const dir=edge.a===at?1:-1;
        const r=Math.cos(edgeAngle(edge,dir)-heading)*input;
        if(r>rank&&r>.15){rank=r;best=edge;}
      }
    }
    if(!best||!allowed(best,at))return false;
    // Direction is local to this trip, never stored in the shared plan.
    e=passage(best,plan.code,at===best.a,free||stairs,downBelt);
    t=e.a===at?0:e.length;s=(e.a===at?1:-1)*input;
    if(rider()){s=1;belt=0;}
    if(!free||rider())face(edgeAngle(e,s));
    at=null;arrived=false;prev=null;action=null;
    return true;
  }
  function move(dt,input,turn,dragging=false){
    if(dt<=0)return 0;
    tickCars(dt);
    if(!rider())belt+=dt*.62;
    if(e?.kind==='lift')return 0;
    if(!input)hold=false;
    if(free&&!rider())face(heading-turn*dt*2.3);
    if(!free&&!rider()&&!dragging&&input&&manualHeading!=null){
      // Sideways looks resume guidance. A deliberate turn behind the
      // shoulder retraces the trip, including across intermediate landings.
      const back=input>0&&!mountedLook&&Math.cos(manualHeading-heading)<-.4;
      manualHeading=undefined;
      if(back&&goal&&origin!==at&&origin!==goal){
        const nextOrigin=goal;
        if(choose(origin.id,{surface,stairs}))origin=nextOrigin;
      }
    }
    if(!rider()&&(!input||hold||!free&&input>0&&arrived))return 0;
    if(at&&!startEdge(input))return 0;
    if(boarded())s=e.motor;
    const speed=mode==='wheelchair'?2.4:mode==='cane'?1.9:mode==='run'?4.2:3.2;
    const forward=free?Math.cos(heading-edgeAngle(e,1)):s;
    const v=rider()?e.motor||1:e.upOnly||e.ascending?1:forward*input;
    if(free&&Math.abs(v)>.01)s=Math.sign(v);
    const half=Math.max(0,Math.min(e.kind==='hall'?1.38:e.kind==='street'?.64:0,e.width/2-.72));
    const setback=n=>e.kind==='hall'&&landings.has(n)?2.55:0;
    const taper=clamp(Math.min(t-setback(e.a),e.length-t-setback(e.b))*.36,0,Math.min(half,e.clearHalf??half));
    if(free)side+=Math.sin(heading-edgeAngle(e,1))*input*dt*speed;
    else side=turn?side-turn*s*dt*1.35:side*Math.exp(-dt*3);
    side=clamp(side,-taper,taper);
    let next=clamp(t+v*dt*(e.upOnly||e.ascending?.95:e.motor?1.58:e.kind==='stair'?Math.min(2.7,speed):speed),0,e.length);
    if(boarded()){
      const speed=phase()==='leave'?1.38:.62;
      next=clamp(t+e.motor*dt*speed*e.length/e.run,0,e.length);
      // Align the tread under both shoes while the rider is on the incline.
      belt=progress(next)-(e.stairHeight?e.enter:e.apron)+36;
    }else if(rider()){
      const leaving=phase()==='leave';
      const span=r7()?shihjiaLocal(e.a)[1]-shihjiaLocal(e.b)[1]:landing;
      next=Math.min(e.length,t+dt*(leaving?1.38:.62)*e.length/span);
      belt=leaving?belt+dt*.62:r7()?comb-shihjiaLocal(pose(e,next))[1]+shihjiaPitch*80:next*landing/e.length;
    }
    // Having cleared the upper balustrade at R6, finish crossing its
    // landing before turning toward a new destination. Never step back
    // onto the up-only track.
    if(e.stairHeight&&e.motor&&progress()>=e.leave){
      if(s!==e.motor){s=e.motor;face(edgeAngle(e,s));}
      next=e.motor===1?Math.max(t,next):Math.min(t,next);
    }
    if(e.motor&&!boarded()&&progress()<e.enter&&progress(next)>=e.enter){
      s=e.motor;face(edgeAngle(e,s));
      belt=progress(next)-(e.stairHeight?e.enter:e.apron)+36;
    }
    if(e.kind==='gate'&&gate!==e){
      // A running frame can step over the entire 0.82–0.69 m prompt
      // band. Stop at its inside edge and refresh from the new position.
      // Backing away from a closed gate must always remain possible.
      const mid=e.length/2;
      if(t<mid&&next>t)next=Math.min(next,Math.max(t,mid-.69));
      if(t>mid&&next<t)next=Math.max(next,Math.min(t,mid+.69));
    }
    if(!free&&e.motor&&Math.abs(next-t)>.00001){
      // Follow the horizontal turn between the stairs and the belt,
      // including the two corners around the R6 handrail returns.
      const p=point(),q=pose(e,next);
      const f=Math.sign(next-t)*s;
      face(Math.atan2((q.x-p.x)*f,(q.z-p.z)*f));
    }
    const delta=Math.abs(next-t);travel+=delta;t=next;
    if(t===0||t===e.length){
      at=t===0?e.a:e.b;prev=e.kind==='stair'?edges.find(link=>link.a===e.a&&link.b===e.b):e;gate=null;e=null;side=0;
      arrived=at===goal;
      if(arrived&&input>0)hold=true;
      if(input<0)prev=null;
      refresh();
    }else refresh();
    return delta;
  }
  function path(){
    const result=[point()];let node=at;
    // Trace the offset escalator lane as well as the fixed stair lane.
    function sample(link,from,to){
      if(!link?.shihjia&&!link?.motor&&!link?.stairHeight)return;
      const n=Math.ceil(Math.abs(to-from)/.5);
      for(let i=1;i<n;i++)result.push(pose(link,from+i*(to-from)/n));
    }
    if(!at){
      node=s===1?e.b:e.a;
      sample(e,t,s===1?e.length:0);
    }
    for(let i=0;node&&i<=edges.length;i++){
      result.push(node);
      const link=route?.get(node)?.edge;
      if(link?.exit&&link.kind==='stair'){
        const up=node===link.a,trip=passage(link,plan.code,up,free||stairs,downBelt);
        sample(trip,up?0:trip.length,up?trip.length:0);
      }
      node=route?.get(node)?.next;
    }
    return result;
  }
  function toggle(){
    if(e?.kind==='lift'||rider())return;
    if(free)choose(goal.id,{surface,stairs,downBelt});
    else{free=true;face(manualHeading);manualHeading=undefined;message='';refresh();}
  }
  return {move,activate,choose,point,path,cars,toggle,turnBy,get belt(){return belt;},get phase(){return phase();},get free(){return free;},get heading(){return manualHeading??heading;},
    get action(){return action;},get goal(){return goal;},get step(){return e;},get at(){return at;},
    get gate(){return gate;},get arrived(){return arrived;},get travel(){return travel;},get message(){return message;},
    get paid(){
      // Turning around or changing destinations cannot change fare zones.
      return !directionsCache.has(at??(t<e.length/2?e.a:e.b));
    }};

}
