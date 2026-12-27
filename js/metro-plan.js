// B1 topology from KRTC plans. Dimensions and facing are visual estimates.
// All coordinates share the outdoor east/south frame. Never splice into GPX.
import {metroStreets} from './metro-streets.js';
import {stationLockers,lockerSizes} from '../data/station-lockers.js';

export const stations={R13:'凹子底'};
export const stationRoutes={'heart-5':['R13']};
const lockers={R13:stationLockers.aozihdi,R7:stationLockers.shihjia,
  R6:stationLockers.kaixuan,R9:stationLockers.r9};
export const floors=['地面','B1 穿堂','B2 月台'];
export const level=y=>y>-3?0:y>-11?1:2;
export function lockerInfo(node){
  const [side,items,shop]=node.bank;
  const list=Object.entries(items).map(([key,n])=>{
    const [size,h,w,d,price,hours]=lockerSizes[key];
    return size+'櫃 '+h+' × '+w+' × '+d+' 公分・'+n+' 格・'+(shop?3:hours)+' 小時 '+(shop?(key==='L3'?50:30):price)+' 元';
  });
  return [side,...list,'尺寸為高 × 寬 × 深。格數為設置數，費用與使用時間依現場公告。'];
}
export function makePlan(code){
  const info=metroStreets[code],nodes={},edges=[],lifts={},targets=[];
  const b1=-7,b2=-14;
  function pt(id,x,z,name='',type='hall',y=b1){
    if(nodes[id]||!Number.isFinite(x+z+y))throw Error(code+' '+id);
    return nodes[id]={id,x,z,y,type,name};
  }
  function edge(i,j,width=6,kind='hall',extra={}){
    const a=nodes[i],b=nodes[j],length=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
    if(length<.01)throw Error(code+' '+i+'-'+j);
    edges.push({a,b,width,kind,length,...extra});
  }
  function row(path,width){
    let prev;
    for(const t of path){
      const id=typeof t==='string'?t:pt(...t).id;
      if(prev)edge(prev,id,width);
      prev=id;
    }
  }
  function service(at,id,x,z,k){
    const bank=k==null?null:lockers[code][k];
    const node=pt(id,x,z,bank?'置物櫃・'+bank[0]:'廁所・無障礙廁所',bank?'locker':'toilet');
    node.bank=bank;
    edge(at,id,3.4);targets.push(id);
  }
  const xy=([lat,lng])=>[(lng-120.29)*102820,(22.61-lat)*110750];
  function lift(key,x,z,bearing,upper,lower){
    const dx=Math.sin(bearing*Math.PI/180),dz=-Math.cos(bearing*Math.PI/180);
    const title=key==='P'?'月台電梯':key+' 號口電梯';
    const l=lifts[key]={key,x,z,dx,dz,bearing,title,upper,lower};
    for(const [suffix,y] of [['u',upper],['d',lower]]){
      const wait=pt('wait'+key+suffix,x+2.65*dx,z+2.65*dz,title,'lift',y);
      const cab=pt('cab'+key+suffix,x,z,title,'cab',y);
      wait.lift=cab.lift=key;
      l[suffix]=wait;l['cab'+suffix]=cab;
      edge(wait.id,cab.id,1.65,'board',{lift:key});
    }
    edge(l.cabu.id,l.cabd.id,2.5,'lift',{lift:key});
  }
  for(const [n,ext] of Object.entries(info)){
    const [x,z]=xy([ext.lat,ext.lng]),b=ext.bearing*Math.PI/180;
    const name=n+' 號出口';
    pt('out'+n,x,z,name,'exit',.2);
    pt('street'+n,x+3*Math.sin(b),z-3*Math.cos(b),name+'・'+ext.street,'street',.2);
    edge('out'+n,'street'+n,3.6,'street');
    if(ext.lift)lift(n,...xy(ext.lift),ext.lift[2],.2,b1);
    targets.push('street'+n);
  }
  function stair(n,from,mid){
    const t=info[n],escalator=(code==='R7'||code==='R9')&&n===2?'only':t.escalator;
    const add=(a,b)=>edge(a,b,escalator==='none'?3.2:escalator==='both'?6:4.6,'stair',{escalator,exit:n});
    if(mid){
      pt('land'+n,...mid,'中間平台','hall',-3.4);
      add(from,'land'+n);add('land'+n,'out'+n);
    }else add(from,'out'+n);
  }
  const street=(...path)=>{
    let last;
    for(const item of path){
      const id=typeof item==='string'?item:pt(item[0],item[1],item[2],'','street',.2).id;
      if(last)edge(last,id,2.75,'street');
      last=id;
    }
  };
  // Internal paid circulation is not a shortcut between the street exits.
  // Local s is positive northbound along the tracks; lateral positive east.
  function paid(x,z,bearing,half,links){
    const t=bearing*Math.PI/180;
    const loc=(s,r)=>[x+Math.sin(t)*s+Math.cos(t)*r,z-Math.cos(t)*s+Math.sin(t)*r];
    lift('P',x,z,90+bearing,b1,b2);
    for(const [suffix,y] of [['u',b1],['d',b2]]){
      pt('aisle'+suffix,...loc(0,6),'付費區','hall',y);
      edge('aisle'+suffix,'waitP'+suffix,3.3);
    }
    for(const sign of [-1,1]){
      const k=sign<0?'S':'N';
      const add=(id,s,r,y=b1)=>pt(k+id,...loc(s*sign,r),y===b2?'月台':'付費區','hall',y);
      add('bend',half,6); add('top',half,0);
      add('foot',half-15,0,b2);add('track',half-15,6,b2);
      row(['aisleu',k+'bend',k+'top'],5.5);
      row(['aisled',k+'track',k+'foot'],5);
      edge(k+'top',k+'foot',6,'stair',{escalator:'both'});
      for(const id of links[k]){
        const n=nodes[id];
        const approach=pt('paid'+id,(n.x+nodes[k+'top'].x)/2,(n.z+nodes[k+'top'].z)/2,'驗票閘門');
        edge(id,approach.id,6,'gate');
        edge(approach.id,k+'top',6);
      }
    }
    pt('platform',...loc(0,10),'月台','platform',b2);
    edge('aisled','platform',5);
    targets.push('platform');
  }
  if(code==='R13'){
    // SE corner and NE dogleg meet at the public passage EAST of the gates.
    row([['south',1342,-5229],['se',1356,-5229],['middle',1356,-5262],
      ['ne',1356,-5294],['north',1342,-5294]],8);
    row(['south',['rest',1328,-5229],['base1',1320,-5229],['west',1312,-5229]],6.6);
    row(['west',['sw',1312,-5199],'wait1d'],4.6);
    stair(1,'base1');
    service('rest','wc',1328,-5222); service('west','store1',1305,-5229,0);
    row(['se',['turn2',1356,-5208],['corner2',1375,-5190],['lane2',1391,-5191],['base2',1389,-5207]],5);
    stair(2,'base2');
    row(['ne',['base3',1359,-5300]],4);
    stair(3,'base3');
    row(['north',['elbow',1328,-5294],['nw',1318,-5304],['pass',1318,-5329],
      ['turn4',1297,-5329],['base4',1297,-5341],['north4',1297,-5366],['aisle4',1313,-5366],'wait4d'],5.4);
    stair(4,'base4');
    service('pass','store2',1325,-5329,1);service('north4','store3',1290,-5366,2);
    street('street1','wait1u');street('street4',['fore4',1316.8,-5359.5],'wait4u');
    paid(1342,-5261,0,25,{S:['south'],N:['north']});
  }
  return {joins:['4','1'],code,name:stations[code],nodes,edges,lifts,targets,info};
}
