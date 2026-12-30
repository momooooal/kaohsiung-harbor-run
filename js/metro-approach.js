import {nearestDistance} from './preview-course.js';

// The same forecourt faces both legs of the recording. Select the leg
// first, then project onto that leg only. Use the existing sidewalk nodes
// for the short connections, never a chord through the stair enclosure.
export function r13Attachment(plan,n,street,run,returning){
  const split=run.forkIndex;
  if(n==='1'&&!returning)street=plan.edges.find(e=>e.branch&&e.b===plan.nodes.street1).a;
  if(n==='4'&&returning)street=plan.nodes.westKerb;
  const p=new THREE.Vector3(street.x,0,street.z);
  const start=returning?split:0,end=returning?run.main.length:split+1;
  return {street,d:nearestDistance(run.main.slice(start,end),run.mainLengths.slice(start,end),p)};
}

// Public approaches on the three running routes. "hall" is the unpaid
// landing reached on foot, never a service or a position across a gate.
export const approaches={
  'central-52':{R9:{exit:'1',name:'中央公園',hall:'court',park:true},R8:{exit:'7',name:'三多商圈',hall:'base7'}},
  'harbor-108':{R7:{exit:'1',name:'獅甲',hall:'base1'},R6:{exit:'3',name:'凱旋',hall:'base3'}},
  'heart-5':{R13:{exit:'4',name:'凹子底',hall:'base4',park:true}}
};

// A choice of initial outdoor footing only. No change of position once
// rendering has started. The normal default is always the run start.
export function outdoorStart(home,button){
  if(!approaches[home])return;
  const label=document.createElement('label'),select=document.createElement('select');
  label.className='metro-origin';label.append('起步位置 ',select);
  select.id='preview-origin';select.add(new Option('跑步路線起點',''));
  for(const [code,{name,exit}] of Object.entries(approaches[home])){
    select.add(new Option(code+' '+name+'站 '+exit+' 號出口外步道',code));
  }
  button.before(label);
  return select;
}

// Walk back out on the connected STREET graph from the first external
// threshold. Split only a level outdoor link, in this visit's private plan.
// A direct ten-metre projection would put the walker off the sidewalk.
export function outsideFooting(plan,join,n,directions,metres=10){
  const end=plan.nodes[join],route=directions(plan,end,'walk',true);
  let a=plan.nodes['apron'+n]||plan.nodes[plan.code==='R9'?'street'+n:'out'+n];
  for(let i=0;i<plan.edges.length&&a!==end;i++){
    const {edge,next:b}=route.get(a)||{};
    if(edge?.kind!=='street')throw new Error('入口未連到站外步道');
    if(metres<edge.length-.01&&!edge.steps&&!edge.shihjiaApron){
      const u=metres/edge.length;
      const foot={id:'forecourtStart',type:'street',name:'站外步道'};
      for(const k of ['x','y','z'])foot[k]=a[k]+(b[k]-a[k])*u;
      plan.nodes[foot.id]=foot;
      plan.edges.splice(plan.edges.indexOf(edge),1,
        {...edge,a,b:foot,length:metres},{...edge,a:foot,b,length:edge.length-metres});
      return foot.id;
    }
    metres-=edge.length;
    if(metres<=.01)return b.id;
    a=b;
  }
  return end.id;
}
