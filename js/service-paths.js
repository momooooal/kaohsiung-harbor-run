import {nearestDistance} from './preview-course.js';
import {marathonShopFront} from '../data/marathons-world-front.js';
import {panhuaApproach} from '../data/panhua-approach.js';

const vector=([x,z])=>new THREE.Vector3(x,0,z);
const approach=(id,label,join,points,level,caution)=>({
  id,label,join,points,stop:label,serviceOnly:true,
  floor:()=>level,advice:mode=>(mode==='bike'?'請下車牽行。':'')+caution
});

// Use the scene's local pavement frames. Stop outside the doors, never at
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
  return matches?[shop,wc,r13]:[shop,r13];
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
          gates.push({id:walk.id,walk,at:d,foot,entrance:walk.points.at(-1),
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
  for(const gate of gates){
    const gap=Math.abs(gate.at-at),ahead=(gate.at-at)*dir;
    if(gap>72||gate.modes&&!gate.modes.includes(mode)||!open(gate.at))continue;
    const rank=gap+(ahead< -2?80:0);
    if(!result.has(gate.id)||result.get(gate.id).rank>rank)result.set(gate.id,{gate,gap,ahead,rank});
  }
  return Array.from(result.values()).sort((a,b)=>a.rank-b.rank);
}

export function reminderState(){
  const seen=new Set();
  let visible=null;
  return {
    get visible(){return visible;},
    dismiss(id=visible){if(id)seen.add(id);visible=null;},
    reset(){visible=null;},
    choose(items,mode){
      if(visible){
        if(items.some(x=>x.gate.id===visible&&x.gap<62))return visible;
        seen.add(visible);visible=null;
      }
      const next=items.find(x=>x.ahead>=-2&&x.gap<=(mode==='bike'?48:38)&&!seen.has(x.gate.id));
      return visible=next?.gate.id??null;
    }
  };
}
