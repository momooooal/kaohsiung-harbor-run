import {nearestDistance} from './preview-course.js';
import {marathonShopFront} from '../data/marathons-world-front.js';
import {panhuaApproach} from '../data/panhua-approach.js';

import {stationExitById} from '../data/station-exits.js';
import {gymBay} from './gym-shopfront.js?v=ask2';

import {heartDoors} from './heart-doorways.js?v=court9a';
import {harborDoors} from './harbor-doorways.js?v=concourse27e';
import {parkDoors} from './wang-park-doors.js?v=jamb9b';

const vector=([x,z])=>new THREE.Vector3(x,0,z);
const approach=(id,label,join,points,level,caution)=>({
  id,label,join,points,stop:label,serviceOnly:true,
  floor:()=>level,advice:mode=>(mode==='bike'?'請下車牽行。':'')+caution
});

function doorWalk({id,label,line,note,modes,nearby,wheelStop,wheelLimit,portal,pin,level=.092}){
  const [join,...points]=line.map(vector);
  const walk={...approach(id,label,join,points,level,note),directions:note,modes,nearby,wheelLimit,pin,portal:portal&&points[line.indexOf(portal)-1]};
  if(wheelStop){
    const end=line.indexOf(wheelStop.end);
    if(end<1||end>=line.length-1)throw Error('Invalid service stop '+id);
    walk.wheel={...approach(id,wheelStop.label,join,points.slice(0,end),level,wheelStop.note),
      lookAtDoor:wheelStop.end===portal?points[end]:null,
      modes:wheelStop.modes||['wheelchair'],directions:wheelStop.note,pin:wheelStop.pin,nearby};
  }
  return walk;
}

// Use the scene's local pavement frames. Stop at the verified approach, never at
// a business centroid. The raw tracks and public map are not changed.
export function heartApproaches(saved,project){
  const centre=project(marathonShopFront.entrance);
  const theta=Math.atan2(2.35,10.97);
  const front=(along,depth)=>centre.clone().add(new THREE.Vector3(
    along*Math.sin(theta)+depth*Math.cos(theta),0,
    along*Math.cos(theta)-depth*Math.sin(theta)));
  // Pass between the two tree pits and enter the south bay, clear of
  // the middle post. Don't aim at the centre of the shop sign.
  const shop=approach('marathons-world-kaohsiung','馬拉松世界門市入口',
    front(1.6,-9.05),[front(1.6,-5.2),front(1.6,-.5),front(1.6,.88),front(.54,1.68)],.084,
    '在玻璃門外停下。補水或更衣請先詢問店員。');
  shop.floor=(x,z)=>(x-centre.x)*Math.cos(theta)-(z-centre.z)*Math.sin(theta)>0?.09:.084;
  // The surveyed riverside spur is still paved in the scene, but neither
  // occurrence of the recorded run goes down it. Match both approaches.
  const [join,bend,apron,door]=saved.full.slice(92,96);
  const matches=door&&door.distanceTo(project(panhuaApproach))<=.2&&join.distanceTo(vector([637.28,-4664.24]))<=.2;
  const wc=approach('panhua-restroom','盤花公園河畔公廁入口',join,[bend,apron,door],.069,
    '沿岔路至紅磚花牆旁。門檻高差及淨寬尚未量測。');
  // Turn up the paved apron to the north end of the brick privacy
  // screen, short of the recessed sill. No passage through the lattice.
  wc.points.push(vector([646.72,-4661.07]),vector([647.48,-4661.08]));
  // R13-1 opens south. The two GPX passes share the apron, not the same
  // chainage. Stay in front of the steps, north of the first tree well.
  const r13=approach('aozihdi','凹子底站 1 號出口前',
    vector([1326.2,-5204.8]),[vector([1324.6,-5204.25]),vector([1322.5,-5203.9]),vector([1322.35,-5205.02])],.097,
    '僅到站外。要避開階梯，請沿電梯指標進站。');
  r13.secondJoin=vector([1330.54,-5204.8]);
  const walks=matches?[shop,wc,r13]:[shop,r13];
  return walks.concat(heartDoors.map(doorWalk));
}


// The shop's local frame is shared with gym-shopfront. Approach on red
// brick, stop between the middle and south piers before the glass.
export function harborApproaches(run,saved){
  const walks=[...parkDoors,...harborDoors].map(doorWalk);
  // From the NE landing, take the marked transverse crossing (see
  // binhaiEastGround), then follow the original public apron north.
  // Stop in front of the inbound sign, before the queue dividers.
  const crossing=run.main.find(v=>v.distanceToSquared(vector([-2034.86,-1085.89]))<.01);
  const corner=saved.full[548];
  if(crossing&&corner?.distanceTo(vector([-2047.87,-1075.83]))<.25){
    const ferry=approach('ferry','鼓山輪渡站入口外',crossing,[
      vector([-2035.35,-1085.68]),vector([-2047.15,-1081.5]),corner,vector([-2050.22,-1075.86])
    ],.107,'沿行穿線到站前，再右轉至入口。請留意進出車輛。');
    ferry.floor=(x,z)=>z<-1081.5?.10:.107;
    walks.push(ferry);
  }
  const join=run.main[run.mainLengths.indexOf(run.atOld(310))];
  if(!join||join.distanceTo(vector([1290.78,-273.2]))>1)return walks;
  walks.push(approach('gym','泓荒之力入口外',join,
    [vector(gymBay(2,-3.3)),vector(gymBay(1.52,-.74)),vector(gymBay(1.52,1.02))],
    .069,'先在一樓櫃檯登記。入口高差請現場確認。'));
  return walks;
}

// The wheelchair access to R7 starts at a *crosswalk*, not at the stair.
// At R6 the two passes of both portals are separate even on shared paving.
// Use the existing extended course to reach R6-1 from the short GPX.
export function addStationGates(gates,run,portals,stairs,lift,apron){
  const {main,full,mainLengths,fullLengths,forkIndex,joinIndex}=run;
  const fork=mainLengths[forkIndex],extra=fullLengths[joinIndex]-fork;
  const walking=['run','walk','cane','bike'];
  const first=portals.find(p=>p.exit===1&&p.pass===0);
  for(const [points,list] of gates){
    const extended=points===full;
    const lengths=extended?fullLengths:mainLengths;
    const add=(id,at,code,number,note,modes,extra={})=>{
      const i=Math.max(1,lengths.findIndex(d=>d>=at));
      const foot=points[i-1].clone().lerp(points[i],(at-lengths[i-1])/(lengths[i]-lengths[i-1]));
      list.push({id,at,foot,entrance:foot,exit:number+' 號口',note,modes,
        station:code,exitId:code+'-'+number,onMain:true,
        face:vector(stationExitById.get(code+'-'+number).center),...extra});
    };
    add('shihjia',stairs,'R7',1,'1 號出口走樓梯，寄物櫃在穿堂層，廁所往 4 號出口。',walking);
    const shihjia=list.at(-1);
    shihjia.walk=apron(shihjia.foot);
    shihjia.entrance=shihjia.walk.points.at(-1);
    shihjia.onMain=false;
    add('shihjia',lift,'R7',3,'由民權路口過街，到 3 號出口搭電梯。緣石高差待確認。',['wheelchair'],{turn:true});
    for(const p of portals){
      if(p.exit===1&&!extended)continue;
      const at=extended||p.at<=fork?p.at:p.at-extra;
      add('kaixuan',at,'R6',p.exit,p.exit===3?'3 號出口走樓梯到 B1，廁所與寄物櫃在 1 號出口方向。':'1 號出口，廁所和寄物櫃在 B1。',
        p.exit===3?['run','walk','bike']:undefined);
    }
    if(!extended&&first){
      add('kaixuan',fork,'R6',1,'沿延伸段到 1 號出口前。電梯門前高差待確認。',['wheelchair','cane'],
        {turn:true,detour:first.at});
    }
    add('hamasen',lengths.at(-1),'O1',2,'導引至 2 號出口外。需搭電梯請走 1 號出口。',walking);
  }
}

// Only map previously identified pavement junctions to a route. Repeated
// visits on the same pavement remain independent, including in reverse.
export function serviceGates(points,lengths,walks){
  const gates=[];
  for(const walk of walks){
    for(const join of [walk.join,walk.secondJoin].filter(Boolean)){
      const at=nearestDistance(points,lengths,join);
      const i=Math.max(1,lengths.findIndex(d=>d>=at));
      const foot=points[i-1].clone().lerp(points[i],(at-lengths[i-1])/(lengths[i]-lengths[i-1]));
      if(join.distanceTo(foot)>.85)continue;
      const add=d=>{
        if(!gates.some(g=>g.id===walk.id&&Math.abs(g.at-d)<1)){
          gates.push({id:walk.id,walk,modes:walk.modes,at:d,foot,entrance:walk.points.at(-1),
            via:join===walk.secondJoin?[walk.join]:[]});
        }
      };
      add(at);
      for(let k=0;k<points.length;k++){
        if(points[k].distanceToSquared(foot)<.0025)add(lengths[k]);
      }
    }
  }
  return gates;
}

// Use signed path distance, never the distance across a river, a block,
// a platform or two different levels of a bridge.
export function gatesInReach(gates,at,dir,mode,open){
  const result=new Map();
  for(const entry of gates){
    const wheel=entry.walk?.wheel?.modes.includes(mode)&&entry.walk.wheel;
    const gate=wheel?{...entry,walk:wheel,modes:wheel.modes,entrance:wheel.points.at(-1)}:entry;
    const gap=Math.abs(gate.at-at),ahead=(gate.at-at)*dir;
    if(gap>72||gate.modes&&!gate.modes.includes(mode)||!open(gate.at))continue;
    // An actual threshold outranks another door of the same station
    // ahead on the optional connection, including on the return pass.
    const rank=gap+(ahead< -2&&!(gate.station==='R6'&&gap<6)?80:0);
    if(!result.has(gate.id)||result.get(gate.id).rank>rank)result.set(gate.id,{gate,gap,ahead,rank});
  }
  return Array.from(result.values()).sort((a,b)=>a.rank-b.rank);
}

export function reminderState(){
  const seen=new Set();
  let visible=null,previousMode;
  return {
    get visible(){return visible;},
    dismiss(id=visible){if(id)seen.add(id);visible=null;},
    reset(){visible=null;},
    choose(items,mode){
      // Switching to an incompatible mode temporarily hides the card.
      // It is not an explicit dismissal and should not suppress a later walk.
      if(visible&&previousMode!==mode&&!items.some(x=>x.gate.id===visible))visible=null;
      previousMode=mode;
      if(visible){
        if(items.some(x=>x.gate.id===visible&&x.gap<62))return visible;
        seen.add(visible);visible=null;
      }
      const next=items.find(x=>x.ahead>=-2&&x.gap<=(mode==='bike'?48:38)&&!seen.has(x.gate.id));
      return visible=next?.gate.id??null;
    }
  };
}
