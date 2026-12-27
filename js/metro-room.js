import {directions} from './metro-motion.js?v=metro27b';
import {stationModel} from './r9-model.js?v=metro27b';
import {canopy,exitCourt} from './r9-exit.js?v=r9-7';
import {upperSquare} from './r9-square.js?v=r9-7';
import {rise as parkRise} from '../data/r9-concourse.js?v=r9-7';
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

export function buildRoom(plan,THREE){
  const room=new THREE.Scene(),code=plan.code,F=finishes[code],hall=F.height;
  room.background=new THREE.Color(0xc4c5c2);
  room.add(new THREE.HemisphereLight(0xfffdf7,0xd9e0ec,.79));
  const sun=new THREE.DirectionalLight(0xfff7e9,.24);sun.position.set(-9,23,11);room.add(sun);
  const staticGroup=new THREE.Group();room.add(staticGroup);
  const flat=new THREE.MeshBasicMaterial(),stone=new THREE.MeshLambertMaterial();
  const cube=new THREE.BoxGeometry(),round=new THREE.CylinderGeometry(.5,.5,1,16);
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
    paint(el.getContext('2d'),w,h);
    const tex=new THREE.CanvasTexture(el);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=4;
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
      let parts=[corners.map(([x,t])=>f.at(x,t,layer?height:0))];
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
  const horizontal=[],openings=[],stairs=[];
  const indoor=plan.edges.filter(e=>['hall','gate','board','stair'].includes(e.kind));
  // Use the same first turn as the pedestrian guide. A flood fill would
  // point both ways to every exit in a station with a loop around the gates.
  const publicFloor={edges:indoor.filter(e=>!['gate','board'].includes(e.kind))};
  const arrows=Object.values(plan.nodes).filter(n=>n.type==='exit'||
    (n.type==='lift'&&n.y===-7&&n.lift!=='P')).map(n=>({
      label:n.type==='exit'?n.name.match(/\d+/)?.[0]:n.lift+' 電梯',
      paths:directions(publicFloor,n,'walk')
    }));
  const ends=new Set(indoor.filter(e=>e.kind==='stair'||e.kind==='board').flatMap(e=>[e.a.id,e.b.id]));
  for(const e of indoor){
    let {a,b}=e;
    if(e.kind==='stair'&&b.y<a.y)[a,b]=[b,a];
    if(a.y===-14&&b.y===-14)continue;
    if(code==='R9'){
      // The sunken forecourt has a much higher canopy and flared banks.
      // Keep the standard walls and low ceiling behind its glazed soffit.
      if(a.id==='base1'&&b.id==='gardenHall')continue;
      if(a.id==='gardenHall'&&b.id==='west')a={...a,x:1111.5,z:-1655.82};
    }
    if(['locker','toilet'].includes(a.type))[a,b]=[b,a];
    if(Math.hypot(a.x-b.x,a.z-b.z)<.01)continue;
    const f=frame(a,b);f.e=e;f.r=(e.width||4.4)/2;
    if(e.kind==='stair'){
      stairs.push(f);
      if(e.garden)continue;
      for(const [i,j] of [[a,b],[b,a]]){
        openings.push({...frame(i,j),r:f.r,from:-1.05,end:i.y===-14?11:Math.min(5.5,f.d),shaft:true});
        if(i.y!==-7)continue;
        const landing=frame(i,j);
        const stop=landing.at(0,-1.22);
        horizontal.push({...frame(stop,i),from:-.03,end:.01,r:f.r,e:{kind:'landing'}});
      }
    }else if(e.kind==='board')openings.push({...f,from:-.92,end:f.d+.12,r:1.05});
    else{
      f.from=ends.has(a.id)?0:-Math.min(1.3,f.r);
      if(code==='R9'&&a.id==='gardenHall'){
        openings.push({...f,from:-3.4,end:.25,r:5.5});
      }
      f.end=f.d+(ends.has(b.id)?0:['locker','toilet'].includes(b.type)?1.29:Math.min(1.3,f.r));
      horizontal.push(f);
    }
  }
  const plates=[...horizontal,...openings];
  function details(f){
    const {r,d,angle,a,b,e}=f,at=f.at;
    const box=(x,y,z,w,h,l,c,glow=false,shape=cube)=>solid(at(x,z,y),w,h,l,c,angle,glow,shape);
    const H=a.y< -10?3.45:hall;
    plate(f,r,f.from,f.end,H);
    function wall(start,end,p,q,position,rot){
      for(const [l,h] of spans(start,end,p,q,plates,f)){
        const m=(l+h)/2,len=h-l;
        const panel=(t,y,x,w,hh,dd,c,glow=false)=>solid(position(t,y,x),w,hh,dd,c,rot,glow);
        panel(m,H/2,0,len+.01,H,.145,F.wall);
        panel(m,.26,.067,len,.52,.032,F.base);
        panel(m,.058,.09,len,.116,.036,dark);
        panel(m,.53,.079,len,.034,.032,steel);
        panel(m,H-.2,.07,len,.4,.08,F.base);
        panel(m,H-.385,.1,len,.044,.032,F.band);
        for(let j=l+1.21;j<h;j+=1.21)panel(j,H*.5,.074,.013,H-1,.016,0xb7b7b1);
        for(const y of [1.41,2.3])panel(m,y,.073,len,.014,.013,0xb5b4b0);
        if(len>5.2)interior(code,{panel,m,len,l,h,position,rot,H,a,angle,f,at});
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
      if((code==='R13'||code==='R9') && a.y===-7 && r>3 && t>3.5 && t<d-3.5){
        box(0,.004,t,r*2,.008,.21,0x534e49);
        box(0,.004,t+.19,r*2,.008,.058,0x726a66);
      }
      if(r>3.3 && t>3.5 && t<d-3.5 && e.kind!=='gate'){
        for(const s of [-1,1]){
          const x=(r-.56)*s;
          if(horizontal.some(g=>g!==f&&near(at(x,t),g,1.3)))continue;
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
    if(code==='R7'&&a.y===-7&&d>6){
      for(const s of [-1,1])box(s*(r-.44),.005,d*.5,.81,.01,d,0xbd8769);
    }
    if(e.kind==='gate')gates(f,box,H);
    if(b.type==='locker'||b.type==='toilet')service(f,box);
    if(d>7.5&&e.kind!=='gate'&&b.type!=='locker'&&b.type!=='toilet'){
      const info=exitLabels(b,a);
      const back=exitLabels(a,b);
      if(info||back){
        const m=d*.48,w=Math.min(3.35,r*1.62),top=Math.min(2.82,H-.47);
        box(0,top,m,w,.62,.15,dark);
        for(const x of [w*.36,-w*.36])box(x,(top+H)/2,m,.042,H-top,.04,trim);
        sign(at(0,m-.078,top),angle+PI,w-.04,.58,info||titles[code],code+'   '+titles[code]);
        sign(at(0,m+.078,top),angle,w-.04,.58,back||titles[code],code+'   '+titles[code]);
      }
    }
  }
  function near(p,f,r){
    const x=p.x-f.a.x,z=p.z-f.a.z;
    const l=x*f.u+z*f.v;
    return Math.abs(p.y-f.a.y)<.1&&Math.abs(x*f.v-z*f.u)<r&&l>-r&&l<f.d+r;
  }
  function exitLabels(node,origin){
    const labels=arrows.filter(a=>a.paths.get(origin)?.next===node)
      .sort((p,q)=>p.paths.get(origin).cost-q.paths.get(origin).cost).slice(0,4)
      .map(a=>a.label).filter(Boolean).sort();
    const distinct=labels.filter(label=>!labels.includes(label+' 電梯'));
    return distinct.length?'↑ 出口 '+distinct.join('・'):null;
  }
  function column(box,x,z,h){
    const roundPillar=code==='R8'||code==='R13';
    const profile=roundPillar?round:cube;
    box(x,h/2,z,.72,h,.72,F.wall,false,profile);
    for(const [y,width,hh,c] of [[.15,.79,.3,F.base],[.39,.74,.055,trim],[2.36,.74,.095,F.band],[h-.16,.83,.31,steel]])
      box(x,y,z,width,hh,width,c,false,profile);
  }
  function interior(station,{panel,m,len,l,h,position,rot,H,a}){
    if(station==='R13' && len>11){
      // Long blue skyline mural behind stainless and glazed balustrades.
      const n=Math.floor((len-1)/.8),width=n*.8;
      panel(m,1.68,.125,width+.1,1.92,.10,trim);
      panel(m,1.68,.19,width,1.81,.063,0x233357);
      for(let j=0;j<n;j++){
        const x=m+(j-(n-1)*.5)*.8,high=.34+Math.pow(Math.sin(j*4.5),2)*.67;
        panel(x,1.18+high/2,.23,.75,high,.054,j%2?0x3c6982:0x34476c);
        for(let z=0;z<2;z++)panel(x+z*.31-.15,1.05+high,.26,.119,.065,.016,0xe9c784,true);
        panel(x,1.62,.279,.017,1.72,.019,0xc8d6d8);
        if(j%2===0)panel(x,.527,.47,.044,1.04,.056,steel);
      }
      panel(m,1.01,.47,width,.061,.062,steel);
      panel(m,.71,.47,width,.042,.041,steel);
      return;
    }
    if(station==='R8'&&len>8&&['se','arcade','turn5','shops','ne','south'].includes(a.id)){
      const count=Math.ceil(len/6),w=len/count;
      const shade=[0xed8237,0xf3c44d,0x45a479][Math.abs(Math.round(a.z/13))%3];
      panel(m,.006,.81,len,.011,1.27,0xece0ce);
      panel(m,.006,1.45,len,.012,.07,0x7f7771);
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
          }
          panel(u,2.58,.264,w*.25,.02,.055,0xffdc96,true);
        }
        for(const side of [-1,1]){
          panel(t+side*w*.465,1.46,.24,.12,2.86,.29,0x232528);
          for(let u=0;u<4;u++)panel(t+side*w*(.255+u*.041),2.99,.3,.083,.41,.12,shade);
        }
        if(i%2===0)sign(position(t,2.96,.35),rot,2.18,.44,'参 DUO','Sanduo','#fff1cd','#37312a');
      }
      return;
    }
    if(station==='R9'&&len>10&&l<0){
      // Illuminated artwork in the public passage, between pale wall joints.
      const start=m-4,stop=m+4;
      panel(m,1.67,.11,8.25,2.205,.076,0x515256);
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
          for(let j=0;j<5;j++)panel(t+dx*(j-2)*.166,1.66,.29,dx*.137,.252,.055,0x283441);
          for(const side of [-1,1])panel(t+side*dx*.32,1.163,.24,.45,.125,.064,0x717282);
        }
      }else if(len>7){
        sign(position(m,1.54,.149),rot,2.64,.48,'R7  獅甲站','Shihjia','#f2efe9','#403e3b');
      }
      return;
    }
    if(len<8)return;
    for(let t=l+4.6;t<h-1.8;t+=24){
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
      for(const z of [-52,-42,-32,-22,-12,-4.8,4.8,12,22,32,42,52]){
        const x=side*3.75;
        column(box,x,z,H);
        box(x,1.57,z,.762,1.22,.73,F.band);
        sign(at(x+side*.39,1.58,z),face+PI,.71,1.16,code,titles[code],'#ac263f');
      }
      for(const z of [-38,-6.6,6.6,38]){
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
  function service(f,box){
    const {d,b,angle,at}=f,locker=b.type==='locker',end=d+1.14;
    const facing=angle+PI;
    box(0,2.55,end,3.23,.61,.18,dark);
    sign(at(0,end-.096,2.55),facing,3.21,.58,locker?'置物櫃':'廁所   ♿',locker?'Lockers':'Toilets');
    if(locker){
      if(code==='R8'&&b.id==='store2'){
        // A single shared location and stock figure, with both bank IDs.
        for(const s of [-1,1]){
          sign(at(s*.776,end-.44,2.17),facing,1.48,.31,s>0?'806001':'806002','','#234762');
        }
      }
      const keys=Object.keys(b.bank[1]),electronic=keys.includes('M2');
      const slots=[];
      // Each template column represents a physical stack. Mixed-size banks
      // may be compressed horizontally to keep the grouped footprint clear.
      for(const [key,count] of Object.entries(b.bank[1])){
        const capacity={S1:10,S2:6,S3:5,S4:4,M2:4,L2:2,L3:2}[key]||4;
        for(let n=count;n>0;n-=capacity)slots.push([key,Math.min(capacity,n)]);
      }
      const w=(electronic?2.59:3.05)/slots.length;
      box(0,1.06,end-.13,3.14,2.12,.42,0x414949);
      let index=0;
      for(const [k,n] of slots){
        const x=-1.52+(index+.5)*w;index++;
        const h=Math.min(1.93/n,{S1:.171,S2:.261,S3:.37,S4:.46,M2:.479,L2:.952,L3:.966}[k]||.4);
        for(let i=0;i<n;i++){
          const y=2.019-h*(i+.5);
          box(x,y,end-.35,w-.012,h-.016,.064,electronic?0xe2dfd5:0xabc5ce);
          box(x+w*.31,y,end-.397,.044,Math.min(.1,h*.54),.034,dark);
          box(x-w*.23,y+h*.27,end-.391,w*.28,.031,.018,0xe6f5f6);
        }
      }
      if(electronic){
        box(1.28,1.06,end-.342,.422,1.99,.10,0x617781);
        box(1.28,1.43,end-.413,.342,.43,.061,dark);
        box(1.28,1.43,end-.453,.292,.32,.018,0x92d1f2,true);
        box(1.28,1.03,end-.438,.22,.085,.079,0x283233);
      }
    }else{
      // Only the public-facing WC entrance. Do not invent a private interior.
      box(0,1.08,end,3.25,2.16,.22,F.wall);
      for(const [i,t,c] of [[-1,'女','#a53549'],[0,'♿','#285c91'],[1,'男','#29557e']]){
        box(i*1.05,1.07,end-.131,.98,2.14,.085,0x585f60);
        box(i*1.05,1.04,end-.188,.862,2.07,.04,0x737874);
        sign(at(i*1.05,end-.225,1.54),facing,.45,.48,t,'',c);
      }
    }
  }
  const shutters=[];
  function gates(f,box,H){
    const {at,angle,d,r}=f,t=d/2;
    for(const s of [-1,1]){
      for(const k of [.87,1.86,2.77]){
        const x=s*k;
        if(k>r-.16)continue;
        box(x,.49,t,.32,.98,1.49,steel);
        box(x,1.01,t,.339,.088,1.523,dark);
        box(x,1.066,t-.49,.219,.045,.245,0x3e8479);
        box(x,.71,t-.752,.191,.21,.041,0x279457,true);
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
    // Concourse fixtures placed on the shoulder outside the walking centre.
    const side=code==='R7'?1:-1;
    for(const s of [-1,1]){
      const x=side*2.05+s*.423;
      box(x,1.03,.97,.83,2.06,.58,0x89959c);
      box(x,1.33,.67,.65,.57,.041,dark);
      box(x,1.36,.636,.56,.394,.028,0x81cae4,true);
      box(x,.776,.62,.57,.11,.13,0x2d383c);
      sign(at(x,.649,1.86),angle+PI,.793,.245,'售票加值');
    }
    const x=-side*1.93;
    // Leave a clear transverse lane where a diagonal approach meets a gate.
    const shift=(code==='R7'&&f.a.id==='north')||(code==='R9'&&f.a.id==='south')?1.17:0;
    box(x,.49,.927+shift,1.69,.98,.896,F.base);
    box(x,1.01,.93+shift,1.83,.083,1.02,steel);
    box(x,1.62,.998+shift,1.67,1.14,.76,0x72878b);
    sign(at(x,.6+shift,1.96),angle+PI,1.68,.374,'服務台','Information');
  }
  const barrier=new THREE.MeshLambertMaterial({color:0xb44543});
  materials.add(barrier);
  let garden,updateGarden;
  function parkStairs(f){
    // The independent park visit already models the real garden, four
    // escalators and cascade. Reuse those parts here, aligning the two
    // vertical datums without shifting the stair or entrance in plan.
    garden=stationModel(room);
    garden.group.position.y=f.a.y;
    garden.group.scale.y=(f.b.y-f.a.y)/parkRise;
    canopy(garden);
    upperSquare(garden);
    updateGarden=exitCourt(garden);
    garden.box(0,-12.1,-.12,39,24.2,.22,0xc4c1bc);
    for(let x=-14;x<=14;x+=2.8)for(let s=-23.5;s<-.5;s+=3.2){
      garden.box(x,s,.004,.10,.10,.008,steel,'metal');
      garden.box(x,s,.009,.055,.055,.005,0xd9e1dc,'glow');
    }
    for(const [x,w] of [[-8.9,20.65],[17.6,2.1]]){
      garden.box(x,-24.14,1.82,w,.28,3.65,0xd8d9d7);
      garden.box(x,-24,.2,w,.13,.38,0x777871);
    }
    garden.sign(6.77,-23.83,3.12,4.6,.56,'↑ 出口 2・3    廁所  →','Concourse');
    garden.sign(6.77,-23.79,3.12,4.6,.56,'↑ 出口 1    中央公園','Central Park',Math.PI);
    garden.finish();
    garden.group.traverse(o=>o.layers.enable(0));
    room.background.set(0xcce7f3);
  }
  function flight(f){
    if(code==='R9'&&f.e.exit===1)return parkStairs(f);
    const {a,b,d,angle,r,e,at}=f;
    const rise=b.y-a.y,slope=rise/d,tilt=-Math.atan(slope),length=Math.hypot(d,rise);
    const paired=e.escalator==='both',only=e.escalator==='only',up=e.escalator==='up';
    const box=(x,y,t,w,h,l,c,glow=false)=>solid(at(x,t,y+slope*t),w,h,l,c,angle,glow);
    const ramp=(x,y,w,h,c,t0=0,t1=d,glow=false)=>{
      const t=(t0+t1)*.5;
      solid(at(x,t,y+slope*t),w,h,(t1-t0)*length/d,c,angle,glow,cube,tilt);
    };
    const step=(x,w,escalator)=>{
      const n=Math.max(1,Math.ceil(rise/.16)),step=d/n,h=rise/n;
      for(let i=0;i<n;i++){
        const t=(i+.5)*step;
        box(x,-h*.55,t,w,h*1.18,step+.002,escalator?0x586064:0xaaa79e);
        // box() follows the sloped centreline. Compensate for the tread
        // offset so the nosing stays on top, visible when looking down.
        box(x,h*.426,t-step*.37,w,.012,step*.13,escalator||!i||i===n-1?0xe2b443:0x61635f);
        if(escalator)for(const s of [-1,1])box(x+s*(w/2-.018),h*.077,t,.032,.012,step*.86,0xf2c64f);
      }
    };
    const clearA=1.05,clearB=d-1.05;
    function rail(x,glass){
      ramp(x,.91,.116,.087,glass?0x262d30:steel,clearA,clearB);
      ramp(x,.14,.124,.16,trim,clearA,clearB);
      if(glass)ramp(x,.52,.056,.697,0x92aeb3,clearA,clearB);
      else for(let i=clearA;i<=clearB;i+=1.41)box(x,.486,i,.047,.872,.047,steel);
    }
    if(only){
      step(0,2*r,true);
      rail(-r+.15,true);rail(r-.15,true);
    }else{
      const width=paired?2*r-3:up?2*r-2.55:2*r-.31;
      step(0,width,false);
      for(const s of [-1,1]){
        const escalator=paired||(up&&s===1);
        rail(s*width/2,escalator);
        if(escalator){
          step(s*(r/2+width/4),r-width/2-.063,true);
          rail(s*(r-.127),true);
        }else if(up)step(s*(r+width/2)*.5,r-width/2,false);
      }
    }
    for(const s of [-1,1]){
      const count=Math.ceil((clearB-clearA)/.78),depth=(clearB-clearA)/count;
      for(let i=0;i<count;i++){
        const t=clearA+depth*(i+.5);
        box(s*r,1.49,t,.147,4.28,depth+.006,F.wall);
        box(s*(r-.08),1.65,t,.024,3.15,.018,0xb4b5b3);
      }
      ramp(s*(r-.085),.19,.06,.352,F.base,clearA,clearB);
      ramp(s*(r-.092),1.15,.048,.145,F.band,clearA,clearB);
      ramp(s*(r-.147),.91,.085,.053,steel,clearA,clearB);

    }
    const outdoor=b.type==='exit';
    const end=outdoor?d*.78:d;
    ramp(0,3.52,r*2,.17,0xcacbc5,0,end);
    for(let t=1.6;t<end-.25;t+=2.88){
      box(0,3.27,t,r*1.5,.106,.32,trim);
      box(0,3.206,t,r*1.45,.027,.23,0xfffef2,true);
    }
    if(outdoor){
      box(0,1.85,d+.95,r*2.6,4,.17,0xcde8f9,true);
      if(code==='R7' || code==='R6'){
        for(const side of [-1,1]){
          const x=side*(r-.24);
          box(x,1.42,end,.425,2.84,.4,0xf3f3ee);
          sign(at(x,end-.21,2.49+slope*end),angle+PI,.402,.40,code,'','#ad2539');
          sign(at(x,end-.21,2.02+slope*end),angle+PI,.402,.47,String(e.exit),'','#ffcf39','#20252b');
        }
      }
      box(0,2.77,end,2.76,.535,.128,dark);
      sign(at(0,end-.071,2.77+slope*end),angle+PI,2.75,.51,'↑ '+b.name,'Exit '+e.exit);
      sign(at(0,end+.071,2.77+slope*end),angle,2.75,.51,'↓ B1 穿堂層',code+'  '+titles[code]);
    }
  }
  horizontal.forEach(details);stairs.forEach(flight);platform();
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
  return {room,staticGroup,update(_lifts,gateOpen=false){
    if(updateGarden)updateGarden(performance.now()*.0005);
    for(const {mesh,edge} of shutters)mesh.visible=gateOpen!==true&&gateOpen!==edge;
  },dispose(){
    garden?.dispose();
    staticGroup.traverse(m=>{if(m.isInstancedMesh)m.dispose?.();});
    room.remove(staticGroup);
    for(const mat of materials){mat.map?.dispose();mat.dispose();}
    stone.dispose();flat.dispose();
    for(const geo of geometries)geo.dispose();
  }};
}
