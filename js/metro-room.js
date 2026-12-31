import {movingSteps} from './metro-drives.js?v=ride29k';
import {crossSection,dimensions,wellDepth} from './metro-flight.js?v=dock1';
import {kaixuanFit} from './metro-kaixuan.js?v=dock1';
import {shihjiaRoom} from './metro-shihjia.js?v=stream7';
import {directions} from './metro-motion.js?v=stream7';
import {stationModel} from './r9-model.js?v=stream7';
import {canopy,exitCourt} from './r9-exit.js?v=ride29k';
import {upperSquare} from './r9-square.js?v=r9-7';
import {concourse} from './r9-hall.js?v=dock1';
import {passengerLift,liftApron} from './r9-lift.js?v=r9-7';
import {b1 as parkB1} from '../data/r9-concourse.js?v=r9-7';
// Concourse coordinates come from the walking network. All positions are in
// the same east/up/south frame as the outdoor station. Trim the walls at the
// union of adjacent floor plates, including the approaches to the lift doors.
const PI=Math.PI, steel=0xbac5cb, dark=0x343b42, trim=0x798890, cream=0xeceae2;
const finishes={
  R13:{wall:0xeae6dd,base:0x797873,band:0x497e73,paving:'#e2dfd9',height:3.85,ribs:true},
  R8:{wall:0xdcd8cf,base:0x494543,band:0x986a43,paving:'#a8a5a0',height:3.65},
  R9:{wall:0xe4e3dd,base:0x696867,band:0x428e8f,paving:'#d2d0cc',height:3.92,ribs:true},
  R7:{wall:0xe4e2de,base:0x878481,band:0x99735f,paving:'#dedbd4',height:3.22},
  R6:{wall:0xf2f1ef,base:0x292c30,band:0x486880,paving:'#c2bfb7',height:3.48}
};
const titles={R13:'凹子底',R8:'三多商圈',R9:'中央公園',R7:'獅甲',R6:'凱旋'};
function frame(a,b){
  const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z),u=x/d,v=z/d;
  return {a,b,d,u,v,angle:Math.atan2(x,z),at:(s,t,h=0)=>({x:a.x+s*v+t*u,y:a.y+h,z:a.z-s*u+t*v})};
}
function spans(start,end,p,q,plates,own){
  // Liang–Barsky clipping in each neighbour's local frame.
  let pieces=[[start,end]];
  for(const f of plates){
    if(f===own || Math.abs(p.y-f.a.y)>.05)continue;
    const x=p.x-f.a.x,z=p.z-f.a.z,dx=q.x-p.x,dz=q.z-p.z;
    let lo=0,hi=1;
    for(const [origin,delta,left,right] of [
      [x*f.v-z*f.u,dx*f.v-dz*f.u,-f.r,f.r],
      [x*f.u+z*f.v,dx*f.u+dz*f.v,f.from,f.end]
    ]){
      if(Math.abs(delta)<.00001){
        if(origin<left-.002||origin>right+.002){hi=-1;break;}
      }else{
        const v1=(left-origin)/delta,v2=(right-origin)/delta;
        lo=Math.max(lo,Math.min(v1,v2));hi=Math.min(hi,Math.max(v1,v2));
      }
    }
    if(hi<=lo)continue;
    const a=start+lo*(end-start),b=start+hi*(end-start);
    pieces=pieces.flatMap(([l,r])=>b<=l||r<=a?[[l,r]]:[[l,Math.min(r,a)],[Math.max(l,b),r]].filter(([m,n])=>n-m>.025));
  }
  return pieces;
}

export function buildRoom(plan,THREE,paintQueue=null){
  const room=new THREE.Scene(),code=plan.code,F=finishes[code],hall=F.height;
  room.background=new THREE.Color(0xc4c5c2);
  room.add(new THREE.HemisphereLight(0xfffdf7,0xd9e0ec,.79));
  const sun=new THREE.DirectionalLight(0xfff7e9,.24);sun.position.set(-9,23,11);room.add(sun);
  const staticGroup=new THREE.Group();room.add(staticGroup);
  const flat=new THREE.MeshBasicMaterial(),stone=new THREE.MeshLambertMaterial();
  const cube=new THREE.BoxGeometry(),round=new THREE.CylinderGeometry(.5,.5,1,16);
  const motors=movingSteps(THREE,staticGroup,cube,stone);
  const batches=new Map(),maps=new Map(),materials=new Set(),geometries=new Set([cube,round]);
  const tmp=new THREE.Object3D();
  function solid(p,w,h,d,c,angle=0,glow=false,shape=cube,tilt=0){
    if(!(w>0&&h>0&&d>0))return;
    const mat=glow?flat:stone,key=shape.uuid+mat.uuid;
    if(!batches.has(key))batches.set(key,{mat,shape,items:[]});
    tmp.position.set(p.x,p.y,p.z);tmp.rotation.set(tilt,angle,0,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();
    batches.get(key).items.push([tmp.matrix.clone(),new THREE.Color(c).convertSRGBToLinear()]);
  }
  function canvas(key,w,h,paint){
    if(maps.has(key))return maps.get(key);
    const el=document.createElement('canvas');el.width=w;el.height=h;
    const tex=new THREE.CanvasTexture(el);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=4;
    // A staged room has no parent until its final paint. Keep the original
    // resolution, UVs and closures, including the seeded stone finishes.
    const draw=()=>{
      paint(el.getContext('2d'),w,h);
      tex.needsUpdate=true;
      return tex;
    };
    if(paintQueue)paintQueue.push(draw);
    else draw();
    const mat=new THREE.MeshBasicMaterial({map:tex});
    maps.set(key,mat);materials.add(mat);return mat;
  }
  function sign(p,angle,w,h,title,sub='',bg='#202c34',fg='#fff'){
    const mat=canvas([title,sub,bg,fg,w,h].join('/'),Math.min(1024,Math.max(256,Math.round(160*w/h))),160,(c,W,H)=>{
      c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
      c.font='bold '+(sub?83:110)+'px sans-serif';c.fillText(title,W/2,sub?57:84,W*.93);
      if(sub){c.font='44px sans-serif';c.fillText(sub,W/2,128,W*.94);}
    });
    const g=new THREE.PlaneGeometry(w,h),m=new THREE.Mesh(g,mat);
    geometries.add(g);m.position.copy(p);m.rotation.y=angle;staticGroup.add(m);
  }
  // World-space UVs keep tile joints aligned across skew intersections.
  const floorMat=canvas('stone',512,512,(c,w,h)=>{
    let s=321;const rnd=()=>((s=s*48271%2147483647)/2147483647);
    c.fillStyle='#928f8b';c.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      c.fillStyle=F.paving;c.fillRect(i*128,j*128,127,127);
      c.fillStyle='rgba(67,59,53,'+rnd()*.052+')';c.fillRect(i*128,j*128,127,127);
      c.fillStyle='#ffffff45';c.fillRect(i*128,j*128,127,1);
    }
    for(let i=0;i<18000;i++){
      c.fillStyle=i%2?'#ffffff17':'#24181115';c.fillRect(w*rnd(),h*rnd(),rnd()*2.6,1.4);
    }
  });
  const ceilingMat=canvas('ceiling',256,256,(c,w,h)=>{
    c.fillStyle=F.ribs?'#73797b':'#8e8e8d';c.fillRect(0,0,w,h);
    if(F.ribs){
      for(let i=0;i<w;i+=16){
        c.fillStyle='#bcbebd';c.fillRect(i,0,12,h-2);c.fillStyle='#ccc';c.fillRect(i,0,3,h-2);
      }
    }else{
      c.fillStyle='#c6c7c4';
      for(let i=0;i<w;i+=64)for(let j=0;j<h;j+=64)c.fillRect(i,j,63,63);
    }
  });
  const sheets=[[],[]];
  for(const mat of [floorMat,ceilingMat]){
    mat.map.wrapS=mat.map.wrapT=THREE.RepeatWrapping;mat.side=THREE.DoubleSide;
  }
  function plate(f,r,start,end,height,floor=true){
    const corners=[[r,start],[-r,start],[-r,end],[r,end]];
    for(const layer of [0,1]){
      if(!layer&&!floor)continue;
      // Cut stair openings into both intersecting slabs. Leave the floor
      // under ascending stairs and the upper landing ceiling intact.
      const inset=f.e?.kind==='landing' ? .006 : 0;
      let parts=[corners.map(([x,t])=>f.at(x,t,layer?height+inset:-inset))];
      for(const g of openings){
        if(!g.shaft||Math.abs(g.a.y-f.a.y)>.05||layer!==Number(g.a.y<g.b.y))continue;
        const x=p=>(p.x-g.a.x)*g.v-(p.z-g.a.z)*g.u;
        const z=p=>(p.x-g.a.x)*g.u+(p.z-g.a.z)*g.v;
        const edges=[p=>x(p)-g.r,p=>-x(p)-g.r,p=>-z(p)+.01,p=>z(p)-g.end];
        parts=parts.flatMap(part=>{
          if(edges.some(dist=>part.every(p=>dist(p)>=0)))return [part];
          const keep=[];
          for(const dist of edges){
            const inside=[],outside=[];
            part.forEach((p,i)=>{
              const q=part[(i+1)%part.length],d=dist(p),e=dist(q);
              (d>0?outside:inside).push(p);
              if((d>0)!==(e>0)){
                const t=d/(d-e),cross={x:p.x+t*(q.x-p.x),y:p.y,z:p.z+t*(q.z-p.z)};
                inside.push(cross);outside.push(cross);
              }
            });
            if(outside.length>=3)keep.push(outside);
            part=inside;
          }
          return keep;
        });
      }
      for(const polygon of parts)for(let i=2;i<polygon.length;i++){
        for(const p of [polygon[0],polygon[i-1],polygon[i]])sheets[layer].push(p.x,p.y,p.z);
      }
    }
  }
  const b1=plan.nodes.wc.y,b2=plan.nodes.platform.y;
  const horizontal=[],openings=[],stairs=[];
  const indoor=plan.edges.filter(e=>['hall','gate','board','stair'].includes(e.kind));
  // Use the same first turn as the pedestrian guide. A flood fill would
  // point both ways to every exit in a station with a loop around the gates.
  const publicFloor={edges:indoor.filter(e=>!['gate','board'].includes(e.kind))};
  // Direction plates are generated from the same unpaid paths as guidance.
  // Keep the nearest WC, locker bank and street lift in each corridor.
  const arrows=Object.values(plan.nodes).filter(n=>['exit','toilet','locker','desk'].includes(n.type)||
    (n.type==='lift'&&n.y===b1&&n.lift!=='P')).map(n=>({
      type:n.type,label:n.type==='exit'?n.id.slice(3):
        n.type==='desk'?'服務台':n.type==='locker'?'寄物':n.type==='lift'?n.lift+' 電梯':'廁所',
      paths:directions(publicFloor,n,'walk')
    }));
  const ends=new Set(indoor.filter(e=>e.kind==='stair'||e.kind==='board').flatMap(e=>[e.a.id,e.b.id]));
  for(const e of indoor){
    if(e.insideHall)continue;
    let {a,b}=e;
    if(e.kind==='stair'&&b.y<a.y)[a,b]=[b,a];
    if(a.y===b2&&b.y===b2)continue;
    if(code==='R9'&&e.upOnly)continue; // rendered with the outer stairs
    if(['locker','toilet'].includes(a.type))[a,b]=[b,a];
    if(Math.hypot(a.x-b.x,a.z-b.z)<.01)continue;
    const f=frame(a,b);f.e=e;f.r=(e.width||4.4)/2;
    if(e.kind==='stair'){
      stairs.push(f);
      if(e.garden)continue;
      for(const [i,j] of [[a,b],[b,a]]){
        openings.push({...frame(i,j),r:f.r,from:-1.05,end:i.y===b2?11:Math.min(5.5,f.d),shaft:true});
        if(i.y!==b1)continue;
        const landing=frame(i,j);
        const stop=landing.at(0,-1.22);
        // Coordinates are relative to the far edge of the landing.
        // Include the full distance to the stair nose at a turn.
        const pad=frame(stop,i);
        horizontal.push({...pad,from:-.03,end:pad.d+.01,r:f.r,e:{kind:'landing'}});
      }
    }else if(e.kind==='board')openings.push({...f,from:-.92,end:f.d+.12,r:1.05});
    else{
      f.from=ends.has(a.id)?0:-Math.min(1.3,f.r);
      if(code==='R9'&&['pass2','pass3'].includes(a.id)){
        f.from=0;
        openings.push({...f,from:-1.5,end:.35,r:3});
      }
      f.end=f.d+(ends.has(b.id)?0:['locker','toilet'].includes(b.type)?1.29+(b.recess||0):Math.min(1.3,f.r));
      if(e.kind==='gate'&&e.booth&&code!=='R6'){
        f.from=-5.9;f.end=f.d;
      }
      // A side-facing cabin needs a full turning area beyond the wait
      // marker. Otherwise half the landing ends in the open as its door
      // slides apart (R13/1 and R8/2,4). Leave head-on approaches alone.
      if(b.type==='lift'&&b.y===b1){
        const cab=indoor.find(g=>g.kind==='board'&&g.a===b)?.b;
        if(cab&&Math.abs(f.u*(cab.x-b.x)+f.v*(cab.z-b.z))<1)
          f.end=f.d+1.85;
      }
      horizontal.push(f);
    }
  }
  const plates=[...horizontal,...openings];
  function details(f){
    const {r,d,angle,a,b,e}=f,at=f.at;
    const box=(x,y,z,w,h,l,c,glow=false,shape=cube)=>solid(at(x,z,y),w,h,l,c,angle,glow,shape);
    const H=a.id==='landA'?3.01:a.y< -10?3.45:hall;
    plate(f,r,f.from,f.end,H);
    function wall(start,end,p,q,position,rot){
      for(const [l,h] of spans(start,end,p,q,plates,f)){
        const m=(l+h)/2,len=h-l;
        const panel=(t,y,x,w,hh,dd,c,glow=false)=>solid(position(t,y,x),w,hh,dd,c,rot,glow);
        panel(m,H/2,0,len+.01,H,.145,F.wall);
        const dado=code==='R6'?.78:code==='R7'?.67:.52;
        panel(m,dado*.5,.067,len,dado,.032,F.base);
        panel(m,.058,.09,len,.116,.036,dark);
        panel(m,dado+.01,.079,len,.034,.032,steel);
        panel(m,H-.2,.07,len,.4,.08,F.base);
        panel(m,H-.385,.1,len,.044,.032,F.band);
        if(code==='R6'||code==='R7'){
          for(let t=l+2.3;t<h-1.5;t+=8.5){
            panel(t,.41,.091,1.24,.226,.045,trim);
            panel(t,.41,.12,1.18,.174,.018,0xf5f9e9,true);
          }
        }
        for(let j=l+1.21;j<h;j+=1.21)panel(j,H*.5,.074,.013,H-1,.016,0xb7b7b1);
        for(const y of [1.41,2.3])panel(m,y,.073,len,.014,.013,0xb5b4b0);
        if(len>5.2&&e.kind!=='gate'&&b.type!=='locker'&&!(code==='R7'&&(b.id==='wcHall'||b.id==='wc')))interior(code,{panel,m,len,l,h,position,rot,H,a,angle,f,at});
      }
    }
    for(const s of [-1,1]){
      const t=s*(r+.014);
      wall(f.from,f.end,at(t,f.from),at(t,f.end),(v,y,x)=>at(s*(r-x),v,y),angle-s*PI/2);
      const end=s>0?f.end:f.from;
      wall(-r,r,at(-r,end+s*.014),at(r,end+s*.014),(v,y,x)=>at(v,end-s*x,y),angle+(s>0?PI:0));
    }
    for(let t=1.6;t<d-.2;t+=3.75){
      const spacing=r>3?[.51,-.51]:[0];
      for(const k of spacing){
        if(code==='R8'){
          box(k*r,H-.04,t,.97,.078,.97,trim);
          box(k*r,H-.09,t,.85,.031,.85,0xfff9df,true);continue;
        }
        if(code==='R6'){
          box(k*r,H-.054,t,.39,.105,3.7,steel);
          box(k*r,H-.111,t,.285,.031,3.46,0xf4fbea,true);continue;
        }
        box(k*r,H-.055,t,.5,.102,1.48,trim);
        for(const n of [-1,1])box(k*r+n*.104,H-.108,t,.163,.016,1.385,0xffffef,true);
      }
      if((code==='R13'||code==='R9') && a.y===b1 && r>3 && t>3.5 && t<d-3.5){
        box(0,.004,t,r*2,.008,.21,0x534e49);
        box(0,.004,t+.19,r*2,.008,.058,0x726a66);
      }
      if(r>3.3 && t>3.5 && t<d-3.5 && e.kind!=='gate'&&b.type!=='locker'){
        for(const s of [-1,1]){
          const x=(r-.56)*s;
          if(horizontal.some(g=>g!==f&&near(at(x,t),g,g.e.kind==='gate'?g.r+.6:1.3)))continue;
          column(box,x,t,H);
        }
      }
    }
    if(code==='R6'&&['base3','hall3','nw','pass'].includes(a.id)){
      // Match the filmed hall's cross tile motifs, displays at 40/42/56
      // and glass balustrade on the public side of the fare boundary.
      for(let z=4;z<d-3;z+=10.7){
        for(const [dx,dz] of [[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6],[.6,1.2],[-.6,1.2]])
          box(dx,.005,z+dz,.574,.01,.574,0xa6a7a6);
      }
      if(a.id==='hall3'){
        for(const [z,c] of [[8,0x983e35],[10,0xe2dfd5],[24,0xb5c0a5]]){
          const x=r-.53;
          box(x,1.24,z,.65,2.48,1.24,c);
          box(x-.36,1.62,z,.08,1.04,.98,0xfff3dc,true);
          box(x-.36,.58,z,.03,.24,.53,dark);
          for(let i=0;i<4;i++)for(let j=0;j<3;j++)
            box(x-.43,1.33+j*.31,z-.37+i*.239,.08,.208,.104,[0xa88d67,0x7e9775,0xc3a88c,0x8da3ac][(i+j)%4]);
        }
      }
      if(a.id==='pass'){
        for(let z=2.1;z<d-2;z+=2.16){
          box(r-.47,.52,z,.065,1.04,.064,steel);
          box(r-.47,.51,z+1.08,.043,.72,2.08,0xacc8c3);
          box(r-.47,1.02,z+1.08,.081,.08,2.165,steel);
        }
      }
    }
    if(code==='R7'&&b.id==='wcHall'){
      // Shihjia 01:52–02:00, 02:21–02:29. Brown flooring starts at
      // the junction. Keep the centre and the turn clear for a chair.
      box(0,.006,(d+2.88)/2,2*r-.13,.012,d-2.88,0xad9687);
      for(let z=3;z<d;z+=1.2)box(0,.013,z,2*r-.17,.002,.009,0x755958);
      for(const t of [5.4,9.6,13.36]){
        box(r-.129,.424,t,.058,.203,.57,steel);
        box(r-.162,.424,t,.022,.136,.49,0xffe097,true);
      }
      // The wall on the right when returning to the public hall.
      box(r-.26,.84,3.89,.324,.152,.8,steel);
      box(r-.26,.68,3.89,.25,.244,.71,trim);
      box(r-.25,.921,3.83,.209,.021,.5,0x66737a);
      box(r-.205,1.01,4.11,.052,.171,.057,steel);
      sign(at(r-.126,3.9,1.57),angle-PI/2,.61,.26,'飲水','','#eff1f2','#24415d');
    }else if(code==='R7'&&a.y===b1&&d>6){
      for(const s of [-1,1])box(s*(r-.44),.005,d*.5,.81,.01,d,0xbd8769);
    }
    if(e.kind==='gate')gates(f,box,H);
    if(b.type==='locker'||b.type==='toilet')service(f,box);
    if(a.y===b1&&d>6&&e.kind==='hall'&&!['locker','toilet'].includes(b.type)){
      const ahead=wayfinding(a,b),back=wayfinding(b,a);
      if(!ahead.length&&!back.length)return;
      // A turn arrow belongs at the approaching end. On long corridors
      // repeat the reassurance number, not a premature turn indication.
      const w=Math.min(4.15,r*1.72),top=Math.min(2.86,H-.48);
      const ends=d>18?[4,d-4]:[d*.5];
      for(const z of ends){
        box(0,top,z,w,.75,.15,dark);
        for(const x of [w*.37,-w*.37])box(x,(top+H)/2,z,.042,H-top,.04,trim);
        directionBoard(at(0,z-.079,top),angle+PI,w,ahead,z<d*.5);
        directionBoard(at(0,z+.079,top),angle,w,back,z>d*.5);
      }
    }
  }
  function near(p,f,r){
    const x=p.x-f.a.x,z=p.z-f.a.z;
    const l=x*f.u+z*f.v;
    return Math.abs(p.y-f.a.y)<.1&&Math.abs(x*f.v-z*f.u)<r&&l>-r&&l<f.d+r;
  }
  function wayfinding(a,b){
    // R9 has a clipped garden wall. Match its original navigation node.
    a=plan.nodes[a.id];b=plan.nodes[b.id];
    const groups=new Map(),seen=new Map();
    const destinations=arrows.filter(g=>g.paths.get(a)?.next===b)
      .sort((p,q)=>p.paths.get(a).cost-q.paths.get(a).cost);
    for(const {type,label,paths} of destinations){
      if(type!=='exit'&&seen.has(type)&&seen.get(type)!==paths.get(a).cost)continue;
      seen.set(type,paths.get(a).cost);
      const n=paths.get(b).next;
      const v=frame(a,b),w=n&&frame(b,n);
      const turn=w?v.u*w.v-v.v*w.u:0;
      const symbol=turn>.48?'→':turn<-.48?'←':'↑';
      if(!groups.has(symbol))groups.set(symbol,{symbol,exits:[],services:[]});
      const group=groups.get(symbol);
      if(type==='exit')group.exits.push(label);
      else if(!group.services.includes(label))group.services.push(label);
    }
    // Keep a left-hand branch on the left of the board even where the
    // opposite doorway is closer, e.g. the two R13 WC approaches.
    return ['←','↑','→'].map(symbol=>groups.get(symbol)).filter(Boolean);
  }
  function directionBoard(p,angle,w,groups,far){
    if(!groups.length){
      sign(p,angle,w-.04,.69,code+'  '+titles[code],'B1   穿堂層');return;
    }
    const key='direction'+JSON.stringify([w,groups,far]);
    const mat=canvas(key,Math.round(w*172),124,(c,W,H)=>{
      c.fillStyle='#18262d';c.fillRect(0,0,W,H);c.textBaseline='middle';c.textAlign='center';
      const plates=far?[{
        symbol:'↑',exits:groups.flatMap(g=>g.exits),services:[...new Set(groups.flatMap(g=>g.services))]
      }]:groups;
      const rows=plates.map(({symbol,exits,services})=>[
        symbol,exits.length?'出口 '+exits.sort().join('·'):'',services.join('  ')
      ]);
      // Separate destination groups by arrow, leaving the lower strip for
      // services. No route goes through the ticket gates to reach an exit.
      const widths=rows.map(([,a,b])=>Math.max(4,a.length,b.length)+2);
      const total=widths.reduce((a,b)=>a+b);
      let x=0;
      rows.forEach(([dir,exits,services],i)=>{
        const dx=W*widths[i]/total;
        c.fillStyle='#ffda48';c.fillRect(x+2,2,dx-4,services&&exits?69:H-4);
        c.fillStyle='#1a2324';c.font='bold 54px sans-serif';
        c.fillText(dir+' '+(exits||services),x+dx/2,services&&exits?37:63,dx-12);
        if(exits&&services){
          c.fillStyle='#faf8ea';c.font='bold 39px sans-serif';
          c.fillText(services,x+dx/2,99,dx-10);
        }
        x+=dx;
      });
    });
    const g=new THREE.PlaneGeometry(w-.045,.716);
    const m=new THREE.Mesh(g,mat);geometries.add(g);m.position.copy(p);
    m.rotation.y=angle;staticGroup.add(m);
  }
  function column(box,x,z,h){
    const roundPillar=code==='R8'||code==='R13';
    const profile=roundPillar?round:cube;
    box(x,h/2,z,.72,h,.72,F.wall,false,profile);
    for(const [y,width,hh,c] of [[.15,.79,.3,F.base],[.39,.74,.055,trim],[2.36,.74,.095,F.band],[h-.16,.83,.31,steel]])
      box(x,y,z,width,hh,width,c,false,profile);
  }
  function interior(station,{panel,m,len,l,h,position,rot,H,a}){
    if(station==='R13' && len>11 && Math.sin(rot+.72)>0){
      // Long blue skyline mural behind stainless and glazed balustrades.
      const n=Math.floor((len-1)/.8),width=n*.8;
      panel(m,1.68,.125,width+.1,1.92,.10,trim);
      panel(m,1.68,.19,width,1.81,.063,0x233357);
      panel(m,1,.231,width,.139,.022,0x526797);
      panel(m,1.105,.237,width,.047,.021,0xa5b8c8);
      // Clear glazed rail and silver posts stand off the mural face.
      const glass=new THREE.MeshBasicMaterial({color:0x9dc5ca,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
      const shape=new THREE.PlaneGeometry(width,.79);
      const mesh=new THREE.Mesh(shape,glass);
      geometries.add(shape);materials.add(glass);mesh.position.copy(position(m,.57,.467));mesh.rotation.y=rot;
      staticGroup.add(mesh);
      panel(m,.142,.47,width,.105,.066,steel);
      for(let j=0;j<n;j++){
        const x=m+(j-(n-1)*.5)*.8,high=.34+Math.pow(Math.sin(j*4.5),2)*.67;
        panel(x,1.18+high/2,.23,.75,high,.054,j%2?0x3c6982:0x34476c);
        // Rhythms of lit windows and the waterfront, not a photographed texture.
        for(let k=0;k<4;k++){
          const u=x+(k-1.5)*.163;
          panel(u,1.10+high*(.75-.08*(k%2)),.269,.099,.041,.012,k%3?0xeec76d:0x8bbbc8,true);
          panel(u,1.17+high*.28,.271,.099,.059,.012,(j+k)%2?0x9ebbd0:0xdec28d,true);
        }
        panel(x,1.62,.279,.017,1.72,.019,0xc8d6d8);
        if(j%2===0)panel(x,.527,.47,.044,1.04,.056,steel);
      }
      panel(m,1.01,.47,width,.061,.062,steel);
      panel(m,.71,.47,width,.042,.041,steel);
      return;
    }
    if(station==='R8'&&len>8&&['se','arcade','turn5','shops','ne','south'].includes(a.id)){
      const count=Math.ceil(len/6),w=len/count;
      // The orange, yellow and green DUO finishes are ornamental accents.
      // Keep the north and south retail runs visually distinct from the hall.
      const shade=[0xed8237,0xf3c44d,0x45a479][Math.abs(Math.round(a.z/13))%3];
      panel(m,.006,.81,len,.011,1.27,0xece0ce);
      panel(m,.006,1.45,len,.012,.07,0x7f7771);
      for(let t=l+.25;t<h-.25;t+=.46)panel(t,.012,.81,.008,.002,1.25,0xb4a694);
      panel(m,2.64,.32,len,.034,.157,0xfff5ce,true);
      panel(m,3.33,.31,len,.072,.177,0x342f2e);
      for(let i=0;i<count;i++){
        const t=l+(i+.5)*w;
        panel(t,1.46,.105,w-.18,2.9,.09,0x24272b);
        panel(t,1.4,.18,w-.32,2.66,.068,0x212329);
        panel(t,3.0,.20,w-.18,.58,.12,0xffefcf,true);
        panel(t,2.69,.23,w-.18,.094,.107,shade);
        for(let k=0;k<3;k++){
          const u=t+(k-1)*w*.29;
          panel(u,1.47,.221,w*.274,2.52,.026,k===1?0x7c827e:0x667479);
          if(k!==1){
            // Lit shelves visible through the shop windows. No invented brands.
            panel(u,1.35,.244,w*.257,1.79,.03,0x715945);
            for(let j=0;j<3;j++){
              const y=.57+j*.52;
              panel(u,y,.283,w*.26,.064,.116,0xe3d5b5);
              for(let p=0;p<5;p++){
                const ink=[0xefb479,0xffecd2,0xb4c1a1,0xb47a59,0xf4d2a1][(p+j+i)%5];
                const height=.205+.05*((p+j)%3);
                panel(u+(p-2)*w*.045,y+.04+height/2,.302,w*.038,height,.04,ink);
              }
              panel(u,y+.37,.273,w*.25,.022,.07,0xffcc7e,true);
            }
          }else{
            panel(u,.88,.248,w*.27,.05,.022,0xddd8c7);
            panel(u,1.43,.26,.048,2.56,.036,0x27323c);
            for(const s of [-1,1]){
              panel(u+s*.102,1.19,.315,.028,.59,.052,steel);
              panel(u+s*w*.073,.213,.31,w*.125,.193,.091,0x4a403b);
            }
          }
          panel(u,2.58,.264,w*.25,.02,.055,0xffdc96,true);
        }
        for(const side of [-1,1]){
          panel(t+side*w*.465,1.46,.24,.12,2.86,.29,0x232528);
          for(let u=0;u<4;u++)panel(t+side*w*(.255+u*.041),2.99,.3,.083,.41,.12,shade);
        }
        if(i%2===0)sign(position(t,2.96,.35),rot,2.18,.44,'参 DUO','Sanduo','#fff1cd','#37312a');
        else{
          // Pendant lights and wood fascia over the retail strip are set
          // back from the concourse lanes, just inside the light flooring.
          for(const s of [-1,1]){
            const u=t+s*w*.295;
            panel(u,H-.29,.986,.019,.58,.022,dark);
            panel(u,H-.59,.986,.201,.131,.225,shade);
            panel(u,H-.666,.986,.145,.028,.159,0xfff4d5,true);
            for(let k=0;k<9;k++)
              panel(u+w*(k-4)*.028,.25,.375,w*.024,.465,.083,k%3?0xc3a078:0xb28861);
          }
        }
      }
      return;
    }
    if(station==='R9'&&len>10&&Math.cos(rot+.43)>0&&['west','SwestPublic','NwestPublic','se','ne'].includes(a.id)){
      // Illuminated artwork in the public passage, between pale wall joints.
      const start=m-4,stop=m+4;
      panel(m,1.67,.11,8.25,2.205,.076,0x515256);
      panel(m,.67,.143,8.22,.13,.04,0xfffdec,true);
      panel(m,2.66,.143,8.22,.12,.04,0xfffdec,true);
      for(let t=start+.32;t<stop-.32;t+=.64){
        for(let k=0;k<5;k++){
          const v=(t-start)/8;
          const color=k>2?(Math.sin(v*6+k*.13)>.1?0x365692:0x7c8bc3):k===0?0xb35b50:0xdedacb;
          panel(t,.95+k*.365,.174,.632,.357,.049,color);
        }
      }
      return;
    }
    if(station==='R9'||station==='R8')return;
    if(station==='R7'){
      panel(m,2.88,.092,len,.125,.055,0x8f6955);
      if(a.z<460&&Math.sin(rot)>0&&len>8&&['north','middle','nw','Nbend','ne'].includes(a.id)){
        // Train artwork along the concourse toward 3 / 4.
        const span=Math.min(len-1,15),count=Math.max(2,Math.floor(span/3.2)),dx=span/count;
        panel(m,1.62,.136,span+.13,1.77,.10,0x232936);
        panel(m,1.078,.20,span-.08,.032,.044,0xc8bb9a);
        for(let i=0;i<count;i++){
          const t=m+(i-(count-1)/2)*dx;
          panel(t,1.56,.24,dx-.07,.73,.073,0xccc9be);
          panel(t,1.34,.281,dx-.07,.068,.019,0xad2631);
          for(let j=0;j<5;j++){
            const u=t+dx*(j-2)*.166;
            panel(u,1.66,.29,dx*.137,.252,.055,0x283441);
            panel(u,1.73,.32,dx*.12,.039,.012,j%2?0xe9bd49:0x68b8bc,true);
          }
          panel(t,1.24,.292,dx-.18,.043,.031,0x57a490);
          panel(t,1.886,.29,dx-.19,.065,.024,0xe6b660);

          for(const side of [-1,1])panel(t+side*dx*.32,1.163,.24,.45,.125,.064,0x717282);
        }
      }else if(len>7){
        sign(position(m,1.54,.149),rot,2.64,.48,'R7  獅甲站','Shihjia','#f2efe9','#403e3b');
      }
      return;
    }
    if(station==='R6'&&a.id==='shop'&&len>8){
      // Grey plinth and framed station / network diagram by exit 2.
      panel(m,1.59,.119,3.74,1.52,.08,steel);
      panel(m,1.59,.17,3.59,1.42,.04,0xefefea);
      sign(position(m,2.106,.206),rot,3.51,.308,'R6  凱旋  Kaisyuan','','#edede9','#222c36');
      panel(m,1.83,.202,3.55,.054,.026,0xbb273c);
      for(let i=-2;i<=2;i++){
        panel(m+i*.64,1.83,.233,.071,.08,.02,dark);
        panel(m+i*.64,1.83,.246,.047,.056,.012,cream);
        // Diagram anchors only, no claimed train arrival time.
        sign(position(m+i*.64,1.59,.213),rot,.57,.186,['草衙','前鎮高中','凱旋','獅甲','三多商圈'][i+2],'','#edede9','#303841');
      }
    }
    if(len<8)return;
    for(let t=l+4.6;t<h-1.8;t+=24){
      if(station==='R6'&&a.id==='shop'&&Math.abs(t-m)<4)continue;
      panel(t,1.58,.102,3.18,.74,.09,trim);
      sign(position(t,1.58,.153),rot,3.09,.68,code+'   '+titles[code],station==='R6'?'Kaisyuan':'Aozihdi','#f5f3ed','#28363a');
      panel(t,1.29,.154,3.07,.08,.017,0xb13246);
    }
  }
  // One B2 island. The platform edge is continuous on both long sides.
  // Keep the passenger lift, stair landings and centre lane clear. Dimensions
  // of furniture and bay divisions are visual estimates, not a train stop map.
  function platform(){
    const {Sfoot,Nfoot}=plan.nodes;
    if(!Sfoot||!Nfoot)return;
    const f=frame(Sfoot,Nfoot),half=f.d*.5,span=58.5,r=12.45,H=3.62;
    const at=(x,y,z)=>f.at(x,z+half,y);
    const box=(x,y,z,w,h,d,c,glow=false,profile=cube)=>solid(at(x,y,z),w,h,d,c,f.angle,glow,profile);
    plate(f,r,half-span,half+span,H);
    const red=0xba293c;
    for(const side of [-1,1]){
      const dir=side===1?'小港':'岡山車站';
      const face=f.angle-side*PI/2;
      box(0,H/2,side*span,r*2,H,.21,F.wall);
      box(0,.27,side*span,r*2.01,.54,.25,F.base);
      box(0,1.53,side*(span-.13),3.8,3.06,.14,steel);
      box(side*r,H/2,0,.17,H,span*2,0x18232c);
      box(side*(r-.17),H-.48,0,.26,.96,span*2,dark);
      box(side*(r-.23),2.65,0,.19,.085,span*2,red);
      for(let j=-12;j<=12;j++){
        const z=j*4.68;
        for(const k of [-1,1]){
          // Fixed glazed bays and stainless sliding screen-door leaves.
          const u=z+k*.535;
          box(side*(r-.18),1.32,u,.18,2.64,1.05,0x929da2);
          box(side*(r-.28),1.45,u,.027,1.99,.93,0x233544);
          box(side*(r-.19),1.32,z+k*1.71,.064,2.5,1.204,0x2d404d);
          box(side*(r-.25),.19,z+k*1.71,.068,.38,1.205,trim);
          box(side*(r-.28),1.53,z+k*1.71,.08,.056,1.22,0xcfd0ca);
          box(side*(r-.33),1.54,u,.06,.085,.941,red);
          box(side*(r-.17),1.31,z+k*2.31,.29,2.62,.055,steel);
          box(side*(r-1.28),.007,z+k*.99,1.28,.014,.07,0x777473);
        }
        box(side*(r-.31),2.68,z,.055,.127,.25,0xf0aa42,true);
        if(j%3===0){
          const msg=j%2?code+'  '+titles[code]:'往'+dir;
          sign(at(side*(r-.31),3.06,z),face,3.48,.59,msg,'','#161e25','#fff9de');
        }
      }
      // Contrasting edge band and tactile strip, set back from the doors.
      box(side*(r-.77),.008,0,.32,.016,span*2,0xe2ba51);
      box(side*(r-1.04),.012,0,.036,.01,span*2,0x595a55);
      for(let z=-54;z<=54;z+=3.0){
        const x=side*6.08;
        box(x,H-.05,z,.69,.092,2.85,trim);
        for(const k of [-1,1])box(x+k*.125,H-.106,z,.208,.024,2.75,0xfffceb,true);
        box(side*10.34,H-.058,z,.29,.12,2.43,0xfffdeb,true);
      }
      // R9's shorter B2 cross-aisle meets the stair at ±11 metres.
      // Keep the turning radius clear of the edge of the column sleeve.
      const pair=code==='R9'?14.5:code==='R6'?17:code==='R8'?16:12;
      for(const z of [-52,-42,-32,-22,-pair,-4.8,4.8,pair,22,32,42,52]){
        const x=side*3.75;
        column(box,x,z,H);
        box(x,1.57,z,.762,1.22,.73,F.band);
        sign(at(x+side*.39,1.58,z),face+PI,.71,1.16,code,titles[code],'#ac263f');
      }
      const seat=code==='R13'||code==='R7'?2.4:6.6;
      for(const z of [-38,-seat,seat,38]){
        const x=side*3.78;
        for(const n of [-1,1])box(x,.222,z+n*.73,.51,.44,.083,steel);
        for(let i=-1;i<=1;i++){
          box(x,.463,z+i*.62,.59,.099,.598,steel);
          box(x-side*.263,.704,z+i*.62,.083,.472,.598,0xa4b7bb);
        }
      }
      // Readable from the stairs as well as the lift and both aisles.
      const head=side*6.56;
      for(const z of [-26,0,26]){
        box(head,2.82,z,.29,.74,4.1,dark);
        for(const n of [-1,1]){
          box(head,3.37,z+n*1.55,.046,.36,.046,steel);
          const towardTrack=n===-side;
          sign(at(head+n*.154,2.82,z),f.angle+n*PI/2,3.99,.71,
            towardTrack?'往'+dir:z===0&&side<0?'月台電梯':'出口・穿堂',
            towardTrack?'B2  '+code+'  '+titles[code]:'B1  '+titles[code]);
        }
      }
    }
  }
  // Public approach only. The pictograms are surface decals, not
  // traversable cubicles or the claimed location of accessible stalls.
  function restroomMark(p,rot,women){
    const mat=canvas(women?'women':'men',128,304,c=>{
      c.fillStyle='#ecebe6';c.fillRect(0,0,128,304);
      c.fillStyle=women?'#c4336b':'#2161a1';
      c.beginPath();c.arc(64,25,21,0,2*PI);c.fill();
      c.lineWidth=14;c.lineCap='round';
      c.strokeStyle=c.fillStyle;
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(64+s*30,62);c.lineTo(64+s*(women?55:45),157);c.stroke();
        c.beginPath();c.moveTo(64+s*14,165);c.lineTo(64+s*14,288);c.stroke();
      }
      c.beginPath();c.moveTo(34,55);c.lineTo(94,55);c.lineTo(women?110:94,194);
      c.lineTo(women?18:34,194);c.fill();
    });
    const plane=new THREE.PlaneGeometry(.43,1.02),mesh=new THREE.Mesh(plane,mat);
    geometries.add(plane);mesh.position.copy(p);mesh.rotation.y=rot;staticGroup.add(mesh);
  }
  function publicFoyer({at,d,angle},box,end){
    const shihjia=code==='R7',front=angle+PI;
    // The two bearings differ: ahead at R7, oblique on the right at R6.
    const frontX=shihjia?0:-1.054;
    const material=shihjia?0xad9687:0x84848a;
    const from=shihjia?0:2.31;
    box(0,.007,(from+end)/2,3.275,.014,end-from,material);
    box(0,.015,from+.062,3.265,.006,.12,shihjia?0x906a5c:0x222427);
    for(let z=from+.7;z<end;z+=.7)box(0,.015,z,3.19,.003,.008,0x74716e);
    for(const x of [-1.05,-.35,.35,1.05])box(x,.015,(from+end)/2,.007,.003,end-from,0x74716e);
    box(0,1.13,end,3.29,2.25,.16,0xedece8);
    const base=shihjia?.67:.78;
    box(0,base/2,end-.09,3.26,base,.038,F.base);
    box(0,base,end-.11,3.26,.024,.028,steel);
    restroomMark(at(frontX,end-.104,1.392),front,false);
    const left=shihjia?2.63:3.46;
    restroomMark(at(1.545,left,1.4),angle-PI/2,true);
    // Only the lit reveal seen from the corridor, no invented interior.
    function reveal(x,z,side){
      const place=(across,up,inset,w,h,depth,color,lit=false)=>{
        const p=side?at(x-inset,z+across,up):at(x+across,z-inset,up);
        solid(p,w,h,depth,color,side?angle-PI/2:front,lit);
      };
      place(0,1.063,0,1.20,2.126,.052,0x49443f);
      place(0,1.013,.034,1.076,2.026,.036,0xddcba5,true);
      place(0,1.81,.059,1.074,.335,.007,0xffe6ad,true);
      place(0,.112,.059,1.07,.224,.011,0xb6a789);
      place(-.42,1.017,.061,.134,2.025,.02,0xc0b38f);
      place(.447,1.017,.061,.10,2.025,.02,0x8e785e);
    }
    reveal(1.546,left-.93,true);
    if(!shihjia){
      // Kaisyuan 03:33–03:41. Twin cylinders beside the dark tile sill.
      reveal(.532,end-.138,false);
      for(const t of [1.65,2.058]){
        const x=1.392;
        box(x,.365,t,.343,.73,.343,steel,false,round);
        box(x,.73,t,.355,.051,.355,trim,false,round);
        box(x,.76,t,.285,.022,.285,0x272728,false,round);
        box(x-.161,.392,t,.028,.41,.123,t<2?0x862939:0x394047);
      }
    }
    if(!shihjia)for(const s of [-1,1])for(let z=2.87;z<end-.1;z+=1.12){
      box(.96*s,hall-.065,z,.19,.073,.19,trim,false,round);
      box(.96*s,hall-.112,z,.157,.033,.157,0xfff7e5,true,round);
    }
  }
  function service(f,box){
    const {d,b,angle,at}=f,locker=b.type==='locker',end=d+1.14+(b.recess||0);
    const facing=angle+PI;
    box(0,2.55,end,3.23,.61,.18,dark);
    const side={R13:1,R8:3,R9:1,R7:4,R6:1}[code];
    const wcLabel=code==='R13'?'廁所':'廁所  ♿';
    sign(at(0,end-.096,2.55),facing,3.21,.58,locker?'置物櫃':wcLabel,
      locker?'B1  '+(b.bank[2]?'5、6 號口間  店內':b.bank[0]):'B1  '+side+' 號出口側  Toilets');
    if(!locker&&(code==='R6'||code==='R7')){
      publicFoyer(f,box,end);return;
    }
    // Thin recessed threshold and an illuminated reveal on the approach.
    for(const s of [-1,1]){
      const jamb=locker&&code==='R8'?f.r-.19:1.58;
      box(s*jamb,1.13,end-.296,.044,2.26,.167,trim);
      box(s*(jamb-.006),1.53,end-.389,.033,1.46,.018,0xf5f4c9,true);
      // A tiny recess (R7's electronic bank) has no side wall of its
      // own. Never float a plaque in the intersecting passage.
      if(d>5.8){
        box(s*1.563,1.53,d-.72,.116,.549,.59,0x254e64);
        sign(at(s*1.489,d-.72,1.53),angle-s*PI/2,.565,.49,locker?'寄物':'廁所',locker?'Lockers':'WC','#264960');
      }
    }
    box(0,.005,d+.365,3.14,.01,.202,0x807e74);
    box(0,2.225,end-.185,3.14,.046,.368,0xfff4db,true);
    if(locker){
      if(code==='R8'&&b.bank[2]){
        // Shop threshold behind the arcade. The public aisle, customer
        // turning area and lockers inside the shop remain distinct.
        box(0,2.71,3.66,4.76,.71,.27,0x825032);
        sign(at(0,3.51,2.71),facing,4.65,.61,'店內置物櫃','依店家營業時間開放','#78492c');
        for(const s of [-1,1]){
          box(s*1.91,1.18,3.66,1.01,2.36,.104,0x84a9a6);
          box(s*1.37,1.18,3.66,.075,2.36,.186,trim);
          box(s*1.91,.21,3.66,1.02,.42,.193,0x71472d);
          box(s*1.91,1.52,3.6,1,.084,.025,cream);
        }
        box(0,.008,5.8,4.71,.016,4.27,0xe2cfb4);
      }
      if(code==='R8'&&b.id==='store2'){
        // A single shared location and stock figure, with both bank IDs.
        for(const s of [-1,1]){
          sign(at(s*.776,end-.44,2.17),facing,1.48,.31,s>0?'806001':'806002','','#234762');
        }
      }
      const keys=Object.keys(b.bank[1]),electronic=keys.includes('M2');
      const enamel=electronic?0xe2dfd5:code==='R6'?0xb03c38:0xabc5ce;
      const slots=[];
      // Each template column represents a physical stack. Mixed-size banks
      // may be compressed horizontally to keep the grouped footprint clear.
      for(const [key,count] of Object.entries(b.bank[1])){
        const capacity={S1:10,S2:6,S3:5,S4:4,M2:4,L2:2,L3:2}[key]||4;
        for(let n=count;n>0;n-=capacity)slots.push([key,Math.min(capacity,n)]);
      }
      const width=code==='R8'?slots.length*.37+(electronic?.54:.08):3.14;
      const w=(width-(electronic?.55:.09))/slots.length;
      box(0,1.06,end-.13,width,2.12,.42,0x414949);
      let index=0;
      for(const [k,n] of slots){
        const x=-width/2+.05+(index+.5)*w;index++;
        const h=Math.min(1.93/n,{S1:.171,S2:.261,S3:.37,S4:.46,M2:.479,L2:.952,L3:.966}[k]||.4);
        for(let i=0;i<n;i++){
          const y=2.019-h*(i+.5);
          box(x,y,end-.35,w-.012,h-.016,.064,enamel);
          box(x+w*.31,y,end-.397,.044,Math.min(.1,h*.54),.034,dark);
          box(x-w*.23,y+h*.27,end-.391,w*.28,.031,.018,0xe6f5f6);
          box(x+w*.31,y+.018,end-.418,.018,.022,.009,steel);
          if(h>.336)for(let v=0;v<3;v++)
            box(x,y-h*.36+v*.023,end-.386,w*.446,.008,.009,trim);
        }
      }
      if(electronic){
        const x=width/2-.29;
        box(x,1.06,end-.342,.422,1.99,.10,0x617781);
        box(x,1.43,end-.413,.342,.43,.061,dark);
        box(x,1.43,end-.453,.292,.32,.018,0x92d1f2,true);
        box(x,1.03,end-.438,.22,.085,.079,0x283233);
      }
    }else{
      // Stop at the signed public vestibule. The plans do not specify
      // how many doors there are or their individual users / order.
      box(0,1.08,end,3.24,2.16,.22,F.wall);
      box(0,1.08,end-.119,2.176,2.169,.066,0x687676);
      for(const s of [-1,1]){
        box(s*1.154,1.08,end-.225,.141,2.16,.38,steel);
        box(s*1.329,.35,end-.189,.23,.7,.186,F.base);
      }
      box(0,2.099,end-.211,2.196,.105,.31,steel);
      box(0,.318,end-.171,2.106,.632,.064,0x515861);
      sign(at(0,end-.183,1.48),facing,1.456,.59,wcLabel,'Toilets','#285367');
    }
  }
  const shutters=[];
  function gates(f,box,H){
    const {at,angle,d,r}=f,t=d/2;
    const short=code==='R8'&&f.a.id==='south';
    for(const s of [-1,1]){
      for(const k of short?[.87,1.86]:[.87,1.86,2.77]){
        const x=s*k;
        if(k>r-.16)continue;
        box(x,.49,t,.32,.98,1.49,steel);
        box(x,1.01,t,.339,.088,1.523,dark);
        box(x,1.066,t-.49,.219,.045,.245,0x3e8479);
        box(x,.71,t-.752,.191,.21,.041,0x279457,true);
        box(x,1.094,t-.49,.145,.012,.154,0xdeeab9,true);
        box(x,1.066,t+.49,.219,.045,.245,0x3e8479);
        box(x,1.094,t+.49,.145,.012,.154,0xdeeab9,true);
        box(x,.71,t+.752,.191,.21,.041,0x299261,true);
        for(const z of [-.78,.78]){
          box(x,.227,t+z,.266,.39,.03,0x929b9c);
          box(x,.639,t+z,.167,.018,.024,cream,true);
        }
        if(k>.88){
          const wing=s*(k-(k===1.86?.495:.455));
          box(wing,.651,t,k===1.86?.681:.593,.538,.068,0xbb303c);
          box(wing,.77,t,k===1.86?.64:.56,.049,.079,0xf4eddf);
        }
      }
      const m=new THREE.Mesh(cube,barrier);
      m.scale.set(.717,.596,.11);
      m.position.copy(at(s*.3565,t,.675));m.rotation.y=angle;
      staticGroup.add(m);shutters.push({mesh:m,edge:f.e});
      box(s*1.08,(2.99+H)/2,t,.035,H-2.99,.035,steel);
    }
    box(0,2.72,t,3.06,.56,.18,dark);
    sign(at(0,t-.097,2.72),angle+PI,3,.53,'進站   月台','Paid area · Platform');
    sign(at(0,t+.097,2.72),angle,3,.53,'出站   出口','Way out');
    // The kiosk sits beside the row rather than in the queue. Its opening
    // faces the public cross-aisle. Window, sill and floor are measured
    // from the same datum as the desk goal in metro-plan.
    const {x}=f.e.booth;
    box(x,.49,t,2.68,.98,1.68,F.base);
    box(x,1.01,t,2.83,.083,1.84,steel);
    box(x,1.61,t+.035,2.58,1.12,1.56,0x678e91);
    for(const u of [-1.29,0,1.29])box(x+u,1.62,t-.76,.052,1.14,.056,steel);
    box(x,1.199,t-.783,2.62,.071,.053,0xcedbd8);
    box(x,1.116,t-.862,2.74,.042,.334,cream);
    box(x,.43,t-.852,2.39,.746,.045,0xbfc5c1);
    box(x,2.28,t,2.86,.295,1.85,trim);
    sign(at(x,t-.931,2.28),angle+PI,2.66,.279,'服務台　 Information');
    for(const s of [-1,1]){
      const door=s===Math.sign(x),limit=code==='R6'?9.2:r;
      const rail=(a,b)=>{
        const cx=s*(a+b)*.5;
        box(cx,.57,t,b-a,1.05,.056,0x9bb6bc);
        for(const h of [.12,1.115])box(cx,h,t,b-a,.074,.073,steel);
        for(let j=a+.08;j<b;j+=1.6)box(s*j,.59,t,.063,1.11,.075,steel);
      };
      if(code!=='R6'||door){
        rail(short?2.035:2.945,door?Math.abs(x)-1.35:limit);
        if(door&&short){
          rail(Math.abs(x)+1.35,5.50);rail(7.60,limit);
        }else if(door)rail(Math.abs(x)+1.35,limit);
      }
    }
    if(short){
      for(const s of [-1,1]){
        const rx=-6.55+s*.87;
        box(rx,.49,t,.32,.98,1.49,steel);
        box(rx,1.01,t,.339,.088,1.523,dark);
        for(const z of [-1,1]){
          box(rx,1.066,t+z*.49,.219,.045,.245,0x3e8479);
          box(rx,.71,t+z*.752,.191,.21,.041,0x279457,true);
        }
        const m=new THREE.Mesh(cube,barrier);
        m.scale.set(.717,.596,.11);
        m.position.copy(at(-6.55+s*.3565,t,.675));m.rotation.y=angle;
        staticGroup.add(m);shutters.push({mesh:m,edge:f.e.second});
      }
      box(-6.55,2.72,t,2.52,.56,.18,dark);
      sign(at(-6.55,t-.097,2.72),angle+PI,2.45,.53,'進站　♿','Platform');
      sign(at(-6.55,t+.097,2.72),angle,2.45,.53,'出站　♿','Exit');
    }
    // Kaisyuan has two filmed banks at the far walls, supplied by counter().
    if(code==='R6')return;
    // Across the R8 public hall the pair on each side faces the gates.
    // Keep the double service doors and the map between the terminals.
    if(short){
      for(const s of [-1,1]){
        box(s*.545,1.19,-5.70,1.076,2.38,.116,trim);
        box(s*.122,1.06,-5.619,.042,.5,.062,steel);
      }
      sign(at(0,-5.602,2.58),angle,1.86,.34,'站務專用','','#575b60');
    }
    const centers=short?[-3.3,-2.41,2.41,3.3]:[-2.735,-1.845,-.955,-.065];
    for(const x of centers){
      function ticket(x,h,z,w,height,depth,color,lit){
        box(x,h,-4.95-z+.97,w,height,depth,color,lit);
      }
      ticket(x,1.03,.97,.83,2.06,.58,0x89959c);
      ticket(x,1.33,.67,.65,.57,.041,dark);
      ticket(x,1.36,.636,.56,.394,.028,0x2863a1,true);
      for(let i=0;i<4;i++){
        ticket(x+.115,1.245+i*.073,.614,.239,.049,.02,0xcde3ec,true);
        ticket(x-.148,1.245+i*.073,.614,.178,.049,.02,i%2?0xe1c57f:0x78bed4,true);
      }
      ticket(x,1.659,.622,.661,.089,.049,0xe7e4d8);
      ticket(x,.996,.645,.22,.096,.067,0x323d40);
      ticket(x,.993,.601,.149,.019,.029,steel);
      ticket(x,.174,.668,.71,.348,.02,0x647074);
      for(let i=-2;i<=2;i++)ticket(x,.169+i*.047,.65,.35,.018,.027,dark);
      ticket(x,.776,.62,.57,.11,.13,0x2d383c);
      sign(at(x,-4.629,1.86),angle,.793,.245,'售票加值');
    }
    const mapX=short?2.85:2.67;
    box(mapX,2.7,-5.68,3.15,.99,.10,steel);
    box(mapX,2.7,-5.61,3.04,.91,.06,cream);
    box(mapX,2.7,-5.567,2.79,.042,.022,0xad3040);
    for(let i=-5;i<=5;i++)box(mapX+i*.259,2.7,-5.55,.065,.092,.025,dark);
    sign(at(mapX,-5.56,2.97),angle,2.14,.21,'高雄捷運　路線圖','','#eee9df','#42484d');
  }
  const barrier=new THREE.MeshLambertMaterial({color:0xb44543});
  materials.add(barrier);
  let garden,updateGarden,readers,tower,setTower;
  function parkStairs(){
    // Keep the entire film-built public concourse in the same unscaled
    // coordinate frame as the escalator, the street and the accessible lift.
    garden=stationModel(room,false,[],paintQueue);
    readers=concourse(garden,true);
    canopy(garden);upperSquare(garden);liftApron(garden);updateGarden=exitCourt(garden);
    tower=stationModel(room,false,[],paintQueue);setTower=passengerLift(tower);
    for(const m of [garden,tower]){
      m.finish();m.group.traverse(o=>o.layers.enable(0));
    }
    room.background.set(0x87bdef);
    sun.intensity=.38;
  }
  function parkHall(f){
    // Original side walls finish at the two doorways in the east aisle.
    if(['pass2','pass3','turn2','turn3','lockerBend'].includes(f.a.id)||
        f.e.kind==='landing'&&f.b.type==='hall'&&['base2','base3'].includes(f.b.id))details(f);
    else if(f.b.id==='store1'){
      const box=(x,y,z,w,h,l,c,glow=false,shape=cube)=>solid(f.at(x,z,y),w,h,l,c,f.angle,glow,shape);
      service(f,box);
    }
  }
  function flight(f){
    if(code==='R9'&&f.e.exit===1)return parkStairs(f);
    const {a,b,d,angle,r,e,at}=f;
    const rise=b.y-a.y;
    const only=e.escalator==='only',up=e.escalator==='up';
    const profile=dimensions({a,b}),{apron,pitch,steps}=profile;
    const {clear,up:upLane,down:downLane}=crossSection(e,code);
    const floor=s=>rise*profile.grade(s);
    const box=(x,h,t,w,y,l,c,glow=false)=>solid(at(x,t,h+floor(t)),w,y,l,c,angle,glow);
    const ramp=(x,y,w,h,c,t0=0,t1=d,glow=false)=>{
      for(const [u,v] of [[0,apron],[apron,d-apron],[d-apron,d]]){
        const i=Math.max(t0,u),j=Math.min(t1,v);
        if(j<=i)continue;
        const t=(i+j)*.5,dy=floor(j)-floor(i);
        solid(at(x,t,y+floor(t)),w,h,Math.hypot(j-i,dy)+.006,c,angle,glow,cube,-Math.atan2(dy,j-i));
      }
    };
    const clearA=apron,clearB=d-apron;
    // A level, full-width approach at both ends leaves room to fan into
    // the selected lane before any rail begins.
    for(const s of [0,d]){
      const dir=s===0?1:-1;
      box(0,-.085,s+dir*apron/2,r*2,.17,apron+.006,code==='R13'?0xbab7ae:0xaaa59d);
      box(0,.003,s+dir*(apron-.39),r*2-.21,.012,.29,0xd0a745);
      for(let i=1;i<r*16;i++)box(-r+i/8,.011,s+dir*(apron-.39),.036,.011,.16,0xeac879);
    }
    if(!only){
      const h=rise/steps;
      for(let i=0;i<steps;i++){
        const t=apron+(i+.5)*pitch;
        box(0,-h*.56,t,2*clear,h*1.12,pitch+.002,code==='R13'?0xbcbab1:0xaaa79e);
        box(0,.003,t,2*clear-.02,.01,pitch*.12,i===0||i===steps-1?0xf0c442:0x656668);
      }
    }
    function rail(x,glass){
      ramp(x,.91,.108,.087,glass?0x25282b:steel,clearA,clearB);
      ramp(x,.14,.124,.16,trim,clearA,clearB);
      if(glass){
        ramp(x,.52,.056,.697,0x92aeb3,clearA,clearB);
        ramp(x,.835,.095,.032,0xe6eef0,clearA,clearB);
        for(let t=clearA+.57;t<clearB;t+=1.73)box(x,.51,t,.072,.73,.028,steel);
      }else{
        ramp(x,.62,.053,.052,steel,clearA,clearB);
        for(let i=clearA;i<=clearB;i+=1.41)box(x,.486,i,.047,.872,.047,steel);
      }
    }
    if(only)rail(0,true);
    for(const s of [-1,1]){
      const x=s*(r+clear)/2;
      const moves=e.escalator!=='none'&&(x===upLane||x===downLane);
      if(!only)rail(s*clear,moves);
      if(moves){
        const lane=x===upLane?1:-1;
        motors.add({at:(u,t,h)=>at(x+u,t+apron,h),angle,width:r-clear-.12,
          length:d-apron*2,height:t=>floor(t+apron),sign:lane});
        rail(s*(r-.083),true);
      }else if(up){
        // Side cheek beside a single escalator, outside the stair rail.
        ramp(x,-.092,r-clear,.18,F.base,clearA,clearB);
      }
    }
    for(const s of [-1,1]){
      // Open the common stair cheeks on lateral approaches. The rail
      // returns start at the sloping section, not across the level apron.
      const inset=Math.min(apron,1.56),count=Math.ceil((d-inset)/.78),depth=(d-inset)/count;
      for(let i=0;i<count;i++){
        const t=inset+depth*(i+.5);
        box(s*r,1.49,t,.147,4.28,depth+.006,F.wall);
        box(s*(r-.08),1.65,t,.024,3.15,.018,0xb4b5b3);
      }
      ramp(s*(r-.085),.19,.06,.352,F.base,clearA,clearB);
      ramp(s*(r-.092),1.15,.048,.145,F.band,clearA,clearB);
      ramp(s*(r-.147),.91,.085,.053,steel,clearA,clearB);

    }
    const outdoor=b.type==='exit';
    const end=outdoor?d-wellDepth(e)+.14:d;
    // R6/2 has an intermediate corridor at -3.4. Its ceiling must
    // continue below the pavement, including the two level aprons.
    const soffit=code==='R6'&&e.exit===2?3.095:3.52;
    ramp(0,soffit,r*2,.17,0xcacbc5,0,end);
    for(let t=1.6;t<end-.25;t+=2.88){
      box(0,soffit-.25,t,r*1.5,.106,.32,trim);
      box(0,soffit-.314,t,r*1.45,.027,.23,0xfffef2,true);
    }
    if(outdoor){
        // Terminate the well at the soffit. Cover the cut edge of the
        // paving, leaving full headroom under the lintel and direction sign.
        const fascia=code==='R6'?steel:F.base;
        solid(at(0,end,.17-a.y),2*r,1.39,.28,fascia,angle);
        if(code==='R6'){
          // Continue the brushed metal surround above the B1 sign.
          for(const x of [-1,0,1])solid(at(x*r*.5,end+.144,.17-a.y),.014,1.39,.012,trim,angle);
        }
        solid(at(0,end, .888-a.y),2*r+.13,.066,.33,steel,angle);
      if(code==='R7' || code==='R6'){
        for(const side of [-1,1]){
          const x=side*(r-.24);
          box(x,1.42,end,.425,2.84,.4,0xf3f3ee);
          sign(at(x,end-.21,2.49+floor(end)),angle+PI,.402,.40,code,'','#ad2539');
          sign(at(x,end-.21,2.02+floor(end)),angle+PI,.402,.47,String(e.exit),'','#ffcf39','#20252b');
        }
      }
      box(0,2.77,end,2.76,.535,.128,dark);
      sign(at(0,end-.071,2.77+floor(end)),angle+PI,2.75,.51,'↑ '+b.name,'Exit '+e.exit,'#ffdc51','#192429');
      sign(at(0,end+.071,2.77+floor(end)),angle,2.75,.51,'↓ B1 穿堂層',code+'  '+titles[code]);
    }
  }
  let shihjia,kai;
  if(code==='R7'){
    shihjia=shihjiaRoom(room,plan);
    stairs.filter(f=>f.e.exit&&f.e.exit!==1).forEach(flight);
  }else if(code==='R6'){
    kai=kaixuanFit({plan,THREE,staticGroup,motors,solid,canvas,sign,cube,round,materials,geometries,gates,service});
    for(const f of horizontal)if(!kai.hall(f))details(f);
    for(const f of stairs)if(!kai.stairs(f))flight(f);
  }else{
    horizontal.forEach(code==='R9'?parkHall:details);
    stairs.forEach(flight);
  }
  platform();
  sheets.forEach((arr,i)=>{
    if(!arr.length)return;
    const g=new THREE.BufferGeometry(),uv=[];
    const scale=i?2.4:2.56;
    for(let j=0;j<arr.length;j+=3)uv.push(arr[j]/scale,arr[j+2]/scale);
    g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometries.add(g);
    staticGroup.add(new THREE.Mesh(g,i?ceilingMat:floorMat));
  });
  for(const {mat,shape,items} of batches.values()){
    const batch=new THREE.InstancedMesh(shape,mat,items.length);
    items.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,color);});
    batch.frustumCulled=false;staticGroup.add(batch);
  }
  batches.clear();
  maps.clear();
  return {room,staticGroup,update(_lifts,gateOpen=false,world=room,pose,belt=0){
    motors.tick(belt,pose);
    shihjia?.update(gateOpen,belt);
    if(updateGarden){
      const c=_lifts[1];
      readers(gateOpen);
      updateGarden(belt);
      setTower({h:c.y-parkB1,lowerDoor:c.y===c.lower?c.open:0,upperDoor:c.y===c.upper?c.open:0});
      if(tower.group.parent!==world)world.add(tower.group);
    }
    for(const {mesh,edge} of shutters)mesh.visible=gateOpen!==true&&gateOpen!==edge;
  },dispose(drop=item=>item.dispose()){
    shihjia?.dispose(drop);
    garden?.dispose(drop);
    if(tower){tower.group.parent?.remove(tower.group);tower.dispose(drop);}
    staticGroup.traverse(m=>{if(m.isInstancedMesh&&m.dispose)drop(m);});
    room.remove(staticGroup);
    for(const mat of materials){if(mat.map)drop(mat.map);drop(mat);}
    drop(stone);drop(flat);
    for(const geo of geometries)drop(geo);
  }};
}
