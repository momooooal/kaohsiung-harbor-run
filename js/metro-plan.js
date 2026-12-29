import {kaixuanStairY} from './r6-treads.js?v=kai27k';
import {world as r7World,sidewalk as r7Sidewalk} from '../data/r7-concourse.js';
import {accessPaths,zebraStart,outdoorLevel} from '../data/r7-access.js';
import {stepFree as rampWalk,slopeHeight,liftRise} from '../data/r9-access.js?v=r9-7';
import {parkWalk} from '../data/r9-park-walk.js?v=r9-5';
import {r9World,b1 as parkB1,rise,landing,rightUp,stairCentre,gateX,gateS,toiletDoor} from '../data/r9-concourse.js?v=r9-7';
// B1 topology from KRTC plans. Dimensions and facing are visual estimates.
// All coordinates share the outdoor east/south frame. Never splice into GPX.
import {metroStreets} from './metro-streets.js?v=metro27c';
import {stationLockers,lockerSizes} from '../data/station-lockers.js';
import {addSidewalks} from './metro-sidewalks.js?v=doors31';

export const stations={R13:'凹子底',R8:'三多商圈',R9:'中央公園',R7:'獅甲',R6:'凱旋'};
export const stationRoutes={'heart-5':['R13'],'central-52':['R8','R9'],'harbor-108':['R7','R6']};
const lockers={R13:stationLockers.aozihdi,R7:stationLockers.shihjia,
  R6:stationLockers.kaixuan,R9:stationLockers.r9,
  R8:[['4 號出口・電子櫃',{M2:32,L2:16}],
      ['5 號出口・公共區兩櫃組合計',{S1:10,S2:4,S3:2,S4:24,L3:12}],
      ['5、6 號出口間店內（依店家營業時間）',{S4:16,L3:8},true]]};
export function entrance(plan,n,accessible){
  return accessible&&(plan.streetLift?.[n]||plan.lifts[n]?.u.id)||'street'+n;
}
export function connection(plan,n,accessible){
  return accessible&&plan.liftJunctions?.[n]||plan.junctions?.[n]||'street'+n;
}
// Keys describe physical street attachments, independent of the entrance
// used for the visit. Never substitute the first key for a missing portal.
export function routeJoin(plan,n,wheel=false){
  n=String(n);
  if(!plan.info[n]||wheel&&!plan.lifts[n]&&!plan.accessibleJoin?.[n])return;
  return plan.joins.includes(n)?n:plan.via?.[n];
}
export function hallAt(plan,n,wheel=false){
  if(wheel){
    const lift=plan.lifts[n]||plan.lifts[plan.accessibleJoin?.[n]];
    return lift?.d.id;
  }
  return plan.code==='R9'&&n==='1'?'court':'base'+n;
}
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
  // Use the original station's level, including the height of its open court.
  const b1=code==='R9'?parkB1:-7,b2=b1-7;
  function pt(id,x,z,name='',type='hall',y=b1){
    if(nodes[id]||!Number.isFinite(x+z+y))throw Error(code+' '+id);
    return nodes[id]={id,x,z,y,type,name};
  }
  function edge(i,j,width=6,kind='hall',extra={}){
    const a=nodes[i],b=nodes[j],length=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
    if(length<.01)throw Error(code+' '+i+'-'+j);
    const segment={a,b,width,kind,length,...extra};
    edges.push(segment);return segment;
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
    node.facing=Math.atan2(x-nodes[at].x,z-nodes[at].z);
    if(bank&&code!=='R7'){
      // The destination is the visitor's stance, with the face of the
      // cabinet set further back in the recess.
      node.recess=.25;
      node.x-=Math.sin(node.facing)*node.recess;
      node.z-=Math.cos(node.facing)*node.recess;
    }
    const aisle=edge(at,id,code==='R8'&&bank?[7.35,6.55,5][k]:3.4);
    if(bank?.[2])aisle.clearHalf=.78; // between the two shop door posts
    targets.push(id);
  }
  // A counter is reached from the public side. These short paths use the
  // existing hall slab. Extruding them as corridors would cut the counter.
  function desk(key,side,from,via,end){
    if(via){
      const turn=pt('deskTurn'+key,...via);
      edge(from,turn.id,2.4,'hall',{insideHall:true});
      from=turn.id;
    }
    const target=pt('desk'+key,...end,'服務台・'+side,'desk');
    target.facing=Math.atan2(target.x-nodes[from].x,target.z-nodes[from].z);
    edge(from,target.id,2.4,'hall',{insideHall:true});
    targets.push(target.id);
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
    const dx=Math.sin(b),dz=-Math.cos(b);
    pt('street'+n,x+3*dx,z+3*dz,name+'・'+ext.street,'street',.2);
    if(ext.risers){
      const {count,run,rise,y,top}=ext.risers,head=y+count*rise;
      pt('apron'+n,x,z,'','street',y);
      pt('landing'+n,x-dx*count*run,z-dz*count*run,'','street',head);
      pt('out'+n,x-dx*top,z-dz*top,name,'exit',head);
      edge('out'+n,'landing'+n,3.32,'street');
      edge('landing'+n,'apron'+n,3.32,'street',{steps:true,risers:ext.risers});
      edge('apron'+n,'street'+n,3.32,'street');
    }else{
      pt('out'+n,x,z,name,'exit',.2);
      edge('out'+n,'street'+n,3.6,'street');
    }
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
      add('bend',half+1.45,6); add('top',half,0);
      add('lip',half+1.45,0);add('landing',half-16.45,0,b2);
      add('foot',half-15,0,b2);add('track',half-16.45,6,b2);
      row(['aisleu',k+'bend',k+'lip',k+'top'],5.5);
      // The landing takes a right-angle turn beside the stair cheek.
      // Keep lateral steering inside the flat part of the turning pad.
      edges.at(-2).clearHalf=code==='R7'?.42:.78;
      if(code==='R7')edges.at(-3).clearHalf=.92;
      row(['aisled',k+'track',k+'landing',k+'foot'],5);
      if(code==='R13')edges.at(-2).clearHalf=.80;
      edge(k+'top',k+'foot',6,'stair',{escalator:'both'});
      for(const id of links[k]){
        const n=nodes[id],top=nodes[k+'top'],len=Math.hypot(top.x-n.x,top.z-n.z);
        const ux=(top.x-n.x)/len,uz=(top.z-n.z)/len;
        const at=(x,t)=>[n.x+ux*t+uz*x,n.z+uz*t-ux*x];
        const broad=code==='R13'||code==='R8';
        const depth=broad?Math.min(10,len-2.1):len/2;
        const approach=pt('paid'+id,...at(0,depth),'驗票閘門');
        const gate={};
        if(code!=='R7'){
          // R13-406 and R8-406: tickets face the bank from the opposite
          // wall. R6-406 has its own ticket alcoves in the filmed hall.
          const x=code==='R8'&&sign<0?-3.75:(code==='R6'?sign:-sign)*4.95;
          const front=depth*.5;
          gate.booth={x,t:front};
          const names=code==='R6'?['1、2 號出口側','3 號出口側']:
            code==='R8'?['1 至 4 號出口側','5 至 7 號出口側']:['1、2 號出口側','3、4 號出口側'];
          desk(k,names[Number(sign>0)],id,at(x,-.9),at(x,front-1.94));
        }
        const split=code==='R8'&&sign<0;
        const bank=edge(id,approach.id,split?16:broad?13.6:6,'gate',gate);
        if(split){
          // The other opening around the same booth leads into the paid
          // cross-aisle. Both banks use their own reader and fare action.
          const side=pt('paidSide',...at(-6.55,depth),'驗票閘門');
          bank.second=edge('sideGate',side.id,2.1,'gate',{insideHall:true});
          edge(side.id,approach.id,3.4,'hall',{insideHall:true});
        }
        edge(approach.id,k+'lip',6);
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
    row(['west',['sw',1312,-5199],['southLift',1324,-5199],'wait1d'],4.6);
    stair(1,'base1');
    // The two symbol 5 alcoves on the KRTC R13 plan face one another
    // across the same approach. Do not infer gender or accessible side.
    service('rest','wc',1328,-5222);
    service('rest','wcNorth',1328,-5236);
    nodes.wc.name='廁所・1 號口通道南側';
    nodes.wcNorth.name='廁所・1 號口通道北側';
    service('west','store1',1305,-5229,0);
    row(['se',['turn2',1356,-5208],['corner2',1375,-5190],['lane2',1391,-5191],['base2',1389,-5207]],5);
    stair(2,'base2');
    row(['ne',['base3',1359,-5300]],4);
    stair(3,'base3');
    row(['north',['elbow',1328,-5294],['nw',1318,-5304],['pass',1318,-5329],
      ['turn4',1318,-5340.7],['north4',1318,-5366],['aisle4',1318,-5389.8],['base4',1305.6,-5389.8]],5.4);
    row(['turn4','wait4d'],4.2);
    stair(4,'base4');
    service('pass','store2',1325,-5329,1);service('north4','store3',1311,-5366,2);
    // Stay west of the tree at 1324.7, -5200.4 in r13-west-verge.
    street('street1',['r13LiftFront',1323.15,-5200],['r13LiftToe',1324.1,-5195],'wait1u');
    // Exit 4: the stairs open onto the park. Reach the east-facing
    // elevator by rounding the south side of the tent and the long bed.
    street('street4',['park4',1282.6,-5374],['corner4',1287,-5370],
      ['fore4',1313.02,-5370],['toe4',1313.03,-5358.7]);
    const l=lifts[4];
    l.upper=l.u.y=l.cabu.y=.64;
    pt('top4',1312.91,-5343.3,'','street',.64);
    edges.at(-1).width=1.49;
    edge('toe4','top4',1.49,'street');edge('top4','wait4u',1.49,'street');
    for(const edge of edges)edge.length=Math.hypot(edge.a.x-edge.b.x,edge.a.y-edge.b.y,edge.a.z-edge.b.z);
    paid(1342,-5261,0,23,{S:['south'],N:['north']});
  }
  if(code==='R8'){
    // Local s along Zhongshan towards R7, r towards the west. The open
    // eastern arcade connects both ticket halls outside the paid island.
    const t=161*Math.PI/180;
    const at=(s,r)=>[1490+s*Math.sin(t)+r*Math.cos(t),-444-s*Math.cos(t)+r*Math.sin(t)];
    row([['south',...at(43,0)],['sideGate',...at(43,-6.55)],['se',...at(43,-15)],['arcade',...at(0,-15)],
      ['ne',...at(-48,-15)],['north',...at(-48,0)]],8);
    row(['south',['base1',...at(43,21)],['west',...at(61,21)],['base2',...at(74,24)]],6);
    row(['west',['alcove2',...at(61,30)],'wait2d'],4.2);
    stair(1,'base1');stair(2,'base2');
    row(['se',['rest',...at(59,-14)],['base3',...at(75,-14)]],6);
    service('rest','wc',...at(59,-7));
    stair(3,'base3');
    row(['se',['turn4',...at(43,-31)],['base4',...at(25,-37)]],7);
    service('turn4','store1',...at(50,-31),0);
    stair(4,'base4');
    row(['base4',['lane4',...at(15,-37)],['alcove4',...at(15,-58)],'wait4d'],4.8);
    row(['ne',['turn5',...at(-48,-24)],['base5',...at(-40,-24)]],5);
    row(['turn5',['shops',...at(-61,-24)],['base6',...at(-74,-19)]],6);
    service('turn5','store2',...at(-48,-31),1);
    service('shops','store3',...at(-61,-31),2);
    stair(5,'base5');stair(6,'base6');
    row(['north',['turn7',...at(-48,20)],['base7',...at(-68,20)]],5.4);
    stair(7,'base7');
    street('street2',['front2',1504.95,-344.22],['side2',1495.55,-371.7],['fore2',1483.49,-371.88],'wait2u');
    street('street4',['fore4',1557.4,-428.95],'wait4u');
    paid(1490,-444,-19,30,{S:['south'],N:['north']});
  }

  if(code==='R6'){
    // Use the same local metres as r6-public-walk.js, for the observed
    // western passage, WC approach, and opposite ends of Zhongshan Road.
    const t=144*Math.PI/180;
    const at=(s,r)=>[2505+s*Math.sin(t)+r*Math.cos(t),1379-s*Math.cos(t)+r*Math.sin(t)];
    row([['base3',...at(16.55,.58)],['hall3',...at(32,.95)],
      ['nw',...at(70,.95)],['pass',...at(83,2.2)],['sw',...at(140,2.2)],
      ['corner',...at(146.7,2.4)],['bend',...at(148.5,4.5)],['rest',...at(148.5,13.7)],
      ['alcove',...at(159,13.7)],['base1',...at(167.38,13.23)]],4.7);
    // Allow for the vending machines in the public hall beside exit 3.
    edges.find(e=>e.a.id==='hall3').clearHalf=.91;
    stair(3,'base3');stair(1,'base1');
    // Do not remap exit 2's separate intermediate level or paid stairs.
    for(const e of edges)if(e.kind==='stair'&&(e.exit===1||e.exit===3))
      e.stairHeight=u=>kaixuanStairY(e.exit,u);
    service('rest','wc',...at(143.1,13.7));
    service('alcove','store1',...at(159,20),0);
    row(['nw',['north',...at(70,-8)]],6);
    row(['corner',['south',...at(146.7,-8)],['shop',...at(180,-8)],
      ['turn2',...at(205,-8)],['base2',...at(205,-33)]],6);
    // The second exit has two distinct flights and a mid-level passage.
    pt('landA',...at(204.4,-46),'中間平台','hall',-3.4);
    pt('landB',...at(202.7,-69),'中間平台','hall',-3.4);
    edge('base2','landA',4.6,'stair',{escalator:'up',exit:2});
    edge('landA','landB',4.6);
    edge('landB','out2',4.6,'stair',{escalator:'up',exit:2});
    service('shop','store2',...at(180,-15),1);
    row(['shop',['bend1',...at(184,-4)],['alcove1',...at(184,7.36)],'wait1d'],4.3);
    street('street1',['fore1',...at(196.6,7.36)],'wait1u');
    paid(...at(108,-8),-36,29,{S:['south'],N:['north']});
  }

  if(code==='R7'){
    // Match r7-hall, r7-concourse and r7-access exactly at the public
    // gallery, both locker banks, north lobby, WC and park-side lift.
    const xy=(r,s)=>{const {x,z}=r7World(r,s);return [x,z];};
    const q=(id,r,s)=>[id,...xy(r,s)];
    row([q('base1',.71,17.4),q('sw',.71,20.58),q('west',17.08,20.58),
      q('south',24.2,20.58),q('se',56.08,20.58),q('base2',56.08,15.58)],5.1);
    row(['west',q('windowS',17.08,30.385),q('middle',17.28,87),
      q('windowN',17.08,96.24),q('nw',16.85,105.26)],5.1);
    desk('S','1、2 號出口側','windowS',null,xy(19.12,30.385));
    desk('N','3、4 號出口側','windowN',null,xy(19.12,96.24));
    row([q('cabinets',4.04,105.37),q('rest',8,105.37),q('turn4',11.6,105.37),'nw',
      q('north',24.2,106.92),q('ne',62.15,105.26),q('base3',66.09,107.31)],5.8);
    row(['turn4',q('base4',12.1,120.59)],4.2);
    row(['rest',q('wcHall',8,120)],3.12);
    service('wcHall','wc',...xy(7.68,125.5));
    service('cabinets','store4',...xy(4.04,103.22),0);
    service('middle','store1',...xy(15.94,87),1);
    for(let i=1;i<=4;i++)stair(i,'base'+i);
    // The forecourt has four shallow steps before the interior flights.
    nodes.out1.y=.32;nodes.street1.y=.096;
    for(const e of edges){
      if(e.exit===1)e.shihjia=true;
      if(e.a.id==='out1')e.shihjiaApron=true;
      if(e.shihjia||e.shihjiaApron)
        e.length=Math.hypot(e.b.x-e.a.x,e.b.y-e.a.y,e.b.z-e.a.z);
      if(e.b.id==='wc'||e.b.id==='wcHall')e.clearHalf=.48;
      if(e.b.id==='base4')e.clearHalf=.62;
      if(e.a.id==='south'||e.a.id==='north')e.clearHalf=.67;
    }
    paid(...xy(24.2,62),320,25,{S:['south'],N:['north']});
    // R7-3 has a through car. The upper door faces the north landing;
    // downstairs the south door opens towards the unpaid east arm.
    const l=lifts[3];
    l.through=true;l.d.x=l.x-l.dx*2.65;l.d.z=l.z-l.dz*2.65;
    l.upper=l.u.y=l.cabu.y=.8;
    row(['ne','wait3d'],3.3);
    // Reuse the park approach via the north zebra at Minquan. The descent
    // is stepless and turns back at the landing. Preserve original run km.
    const road=accessPaths(zebraStart,{points:[]}).road;
    const approach=road.points.slice(0,-2).map((p,i)=>{
      const y=outdoorLevel(p,.096,p.d);
      return pt('zebra'+i,...xy(p.x,p.s),'','street',y).id;
    });
    street('street1',['sidewalk',r7Sidewalk.x,r7Sidewalk.z],
      q('corner',-3.89,-21.02),...approach,'wait3u');
    // The raised landing is enclosed. Walk around the front, never over
    // its parapet, to reach the stair entrance on the opposite flank.
    street('street3',q('parkFront',57.42,131),q('parkSide',57.42,112),'zebra16');
    for(const edge of edges.slice(-3))edge.width=1.45;
    for(const edge of edges)edge.length=Math.hypot(edge.a.x-edge.b.x,edge.a.y-edge.b.y,edge.a.z-edge.b.z);
    return addSidewalks({code,name:stations[code],nodes,edges,lifts,targets,info,
      joins:['1'],via:{2:'1',3:'1',4:'1'},junctions:{1:'sidewalk'},anchors:{1:r7Sidewalk},accessibleJoin:{1:'3'},nearRadius:{1:8}});
  }

  if(code==='R9'){
    // Use the authored B1 frame throughout (x to the right when looking
    // towards the garden, s increasing towards the park). Do not project
    // the film onto the schematic plan or move the surface portals.
    const xy=(x,s)=>{const p=r9World(x,s);return [p.x,p.z];};
    const q=(id,x,s)=>[id,...xy(x,s)];
    const place=(id,x,s,y)=>Object.assign(nodes[id],r9World(x,s,y-parkB1));
    // 00:36–01:06. Both approaches meet between the two glazed leaves.
    row([q('sw',-26.93,-32.1),q('shop',-20,-32.2),q('glass',-12.36,-32.22),
      q('SwestPublic',gateX,-32.4),q('west',1.75,-30.75),
      q('NwestPublic',-gateX,-32.4),q('nw',27.65,-32.2)],4.3);
    service('sw','wc',...xy(...toiletDoor));
    service('NwestPublic','store1',...xy(10.1,-28.4),0);
    row(['sw',q('vend',-26.93,-39),q('south',-27.8,-43),q('se',-27.8,-59.15)],3.65);
    row(['nw',q('north',27.8,-43),q('ne',27.8,-59.15)],3.65);
    row(['se',q('SeastPublic',gateX,-59.15),q('east',0,-60.15),
      q('NeastPublic',-gateX,-59.15),'ne'],4.5);
    desk('S','1 號出口・下沉廣場側','west',null,xy(1.75,-33.46));
    desk('N','2、3 號出口側','east',null,xy(0,-58.65));
    row(['se',q('pass2',-30,-59.15),['turn2',1139,-1550],['base2',1149,-1529]],5.8);
    row(['ne',q('pass3',30,-59.15),q('lockerBend',42.7,-59.15),
      ['turn3',1160,-1740],['base3',1174.4,-1749.3]],5.8);
    service('lockerBend','store2',1161,-1685,1);
    service('turn3','store3',1168,-1739,2);
    stair(2,'base2');stair(3,'base3');
    // Two banks on each side of the paid island, with the original
    // 1-side mural, reader and shop axes. No public path crosses a gate.
    const az=98.0648;
    lift('P',...xy(0,-49.5),az,b1,b2);
    for(const [suffix,y] of [['u',b1],['d',b2]]){
      pt('aisle'+suffix,...xy(0,suffix==='u'?-54:-55.5),'付費區','hall',y);
      edge('aisle'+suffix,'waitP'+suffix,3.3);
    }
    for(const [k,side] of [['S',-1],['N',1]]){
      const add=(id,x,s,y=b1)=>pt(k+id,...xy(side*x,s),y===b2?'月台':'付費區','hall',y);
      add('west',-gateX,2*gateS+32.4);
      add('east',-gateX,-54);
      add('bend',27.3,-54);add('lip',27.3,-49.5);add('top',26,-49.5);
      add('foot',11,-49.5,b2);add('track',9.55,-55.5,b2);add('landing',9.55,-49.5,b2);
      row(['aisleu',k+'east',k+'bend',k+'lip',k+'top'],3.8);
      row([k+'west',k+'east'],4);
      for(const a of ['east','west'])edge(k+a+'Public',k+a,5.2,'gate');
      row(['aisled',k+'track',k+'landing',k+'foot'],4.5);
      edge(k+'top',k+'foot',6,'stair',{escalator:'both'});
    }
    pt('platform',...xy(0,-59.5),'月台','platform',b2);
    edge('aisled','platform',4);targets.push('platform');
    // 01:07–01:59. The tower and moving stair are separate. On the
    // way down use the outer stairs, never the upward belt in reverse.
    row(['west',q('threshold',1.75,-24.8),q('gardenHall',3.5,-13.1),
      q('court',rightUp,-3.21),q('stepFoot',stairCentre,-1.5),q('base1',stairCentre,0)],4);
    row(['threshold',q('liftFoyer',10.32,-24.65),q('liftCorner',12.6,-24.3),'wait1d'],3.6);
    place('out1',stairCentre,landing,parkB1+rise);
    place('street1',rightUp,parkWalk.points[1][1],parkB1+rise);
    const top=pt('rideTop',...xy(rightUp,landing),'','street',parkB1+rise);
    const head=edges.find(e=>e.a.id==='out1');head.b=top;head.width=1.25;
    edge('rideTop','street1',1.3,'street');
    stair(1,'base1');Object.assign(edges.at(-1),{garden:true,escalator:'none'});
    pt('rideFoot',...xy(rightUp,0));
    edge('court','rideFoot',1.3);
    edge('rideFoot','rideTop',1.3,'stair',{garden:true,upOnly:true,escalator:'only',exit:1});
    for(const e of edges)if(e.kind==='hall')e.clearHalf=.42;
    const car=lifts[1];car.parkTower=true;
    car.upper=car.u.y=car.cabu.y=liftRise+parkB1;
    nodes.out1.y=nodes.street1.y=rise+parkB1;
    const rampPath=rampWalk.points.slice(1).map(([x,s],i)=>{
      const {x:e,z,y}=r9World(x,s,slopeHeight(x));
      return pt('ramp'+i,e,z,'1 號出口電梯・中山一路側','street',y).id;
    });
    street('wait1u',...rampPath);
    const plaza=[];
    parkWalk.points.forEach(([x,s],i)=>{
      if(i<2)return;
      const {x:e,z,y}=r9World(x,s,parkWalk.pose(parkWalk.stations[i]).h);
      const last=nodes[plaza.at(-1)];
      if(last&&i!==parkWalk.points.length-1&&Math.hypot(e-last.x,z-last.z)<1.5)return;
      plaza.push(pt('park'+i,e,z,'','street',y).id);
    });
    street('street1',...plaza);
    const shortSteps=edges.find(e=>e.a.id==='street1'&&e.b.id===plaza[0]);
    shortSteps.steps=true;
    // In step-free mode the accessible entrance replaces the *destination*,
    // not the physical stair head. Use the accessible park connection.
    for(const edge of edges)edge.length=Math.hypot(edge.a.x-edge.b.x,edge.a.y-edge.b.y,edge.a.z-edge.b.z);
    return addSidewalks({code,name:stations[code],nodes,edges,lifts,targets,info,joins:['1','2'],via:{3:'2'},accessibleJoin:{2:'1'},
      streetLift:{1:rampPath[4]},junctions:{1:plaza.at(-1),2:rampPath.at(-1)},liftJunctions:{1:rampPath.at(-1)}});
  }

  for(const edge of edges)edge.length=Math.hypot(edge.a.x-edge.b.x,edge.a.y-edge.b.y,edge.a.z-edge.b.z);
  const access=code==='R6'?{joins:['1','3'],via:{2:'1'},accessibleJoin:{3:'1'}}
    :code==='R8'?{joins:['1','2','7'],via:{3:'2',4:'2',5:'7',6:'7'},accessibleJoin:{1:'2',7:'2'},junctions:{1:'westKerb',2:'front2'}}
    :{joins:['4','1'],via:{2:'4',3:'4'},junctions:{4:'fore4'}};
  return addSidewalks({...access,code,name:stations[code],nodes,edges,lifts,targets,info});
}

// R6-1 lies on the optional station walk, not on the recorded turn at R6-3.
// Retrace the actual curb and crossings in reverse. A straight chord here
// would cross the station block. Never insert this distance into run progress.
export function stationReturn(plan,n,stepFree,full,fork,join,extended){
  if(plan.code!=='R6'||n!=='1'&&!(n==='3'&&stepFree))return [];
  if(extended&&n==='1')return [];
  const door=plan.nodes.street1;
  let end=fork,best=Infinity;
  for(let i=fork;i<join;i++){
    const distance=Math.hypot(full[i].x-door.x,full[i].z-door.z);
    if(distance<best){end=i;best=distance;}
    if(distance<.6)break;
  }
  if(best>2||end===fork)throw new Error('R6 站外接點與支線不符');
  return full.slice(fork,end+1).reverse().map(p=>[p.x,p.z]);
}
