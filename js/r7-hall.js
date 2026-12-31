import {floor,base,lockerS,local} from '../data/r7-concourse.js';
import {stationModel} from './r9-model.js?v=stream7';
import {exit3} from '../data/r7-access.js';
import {align} from './r7-entrance.js?v=stream7';

const steel=0xb6bdc2,panel=0xebeae6,dark=0x66635f,warm=0xfffcf0,red=0xc73442;
const right=Math.PI/2,left=-right,back=Math.PI,lit='glow',metal='metal';

// All measurements below refer to one unpaid concourse, not the camera's
// elapsed time. x increases toward the paid side, s towards exits 3 / 4.
export function shihjiaHall(scene,plan=null){
  const m=stationModel(scene,true);align(m);m.group.position.y=plan?.nodes.west.y??floor;
  m.shutters=[];
  const {box,beam,sign}=m;
  function stone(name,base,grid){
    return m.texture(name,512,512,(c,w,h)=>{
      c.fillStyle=base;c.fillRect(0,0,w,h);
      let seed=901;
      const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
      for(let n=0;n<32000;n++){
        c.fillStyle=rnd()>.48?'#17100a12':'#fff9e915';
        c.fillRect(rnd()*512,rnd()*512,rnd()*4,rnd()*3);
      }
      c.fillStyle=grid;
      for(let i=0;i<4;i++){
        c.fillRect(i*128,0,2,512);c.fillRect(0,i*128,512,2);
      }
    });
  }
  const gray=stone('light','rgb(209,204,194)','#807970');
  const russet=stone('brown',plan?'#876d64':'#9b7a66',plan?'#79625b':'#826755');
  function room(a,b,u,v,ceiling=3.16,brown=false,openings=false){
    const x=(a+b)/2,s=(u+v)/2,w=b-a,d=v-u;
    const light=(i,j)=>{
      const margin=Math.min(i-a,b-i,j-u,v-j);
      return .58+.25*Math.min(1,margin*1.16)+.06*Math.cos(j*1.8);
    };
    if(openings&&plan){
      // Reopen the shaft for the real B1–B2 lift. Cut both wells to fit the
      // existing paid graph; its top and foot are at opposite ends.
      const tile=(a,b,u,v)=>m.tile((a+b)/2,(u+v)/2,0,b-a,v-u,gray,1.66,light);
      tile(a,21.2,u,v);tile(27.2,b,u,v);
      for(const [p,q] of [[u,37],[52,60.36],[63.64,72],[87,v]])tile(21.2,27.2,p,q);
      tile(21.2,22.8,60.36,63.64);tile(25.51,27.2,60.36,63.64);
    }else if(openings){
      for(const [p,q] of [[a,21],[26.68,b]])m.tile((p+q)/2,s,0,q-p,d,gray,1.66,light);
      for(const [p,q] of [[u,37],[52,72],[87,v]])m.tile(23.84,(p+q)/2,0,5.68,q-p,gray,1.66,light);
    }else if(plan&&a===14){
      // Lay abutting floor fields. Overlaying two tile meshes here
      // caused orange flashes down the length of the gallery.
      m.tile((a+17.215)/2,s,0,17.215-a,d,russet,2.16,(x,s)=>.68+Math.min(.19,(x-14)*.18)+.05*Math.cos(s*1.95));
      m.tile((17.215+b)/2,s,0,b-17.215,d,gray,1.66,light);
    }else m.tile(x,s,0,w,d,brown?russet:gray,brown?2.22:1.66,light);
    box(x,s,ceiling+.076,w,d,.15,0xc8c9cb);
    // Paid concourse and the outer edge of the gallery, 49c766b6
    // 01:00–01:26 / cbd4eccf 00:02–00:31. The public side keeps a
    // flat ceiling with twin strips. Deeper coffers span the rail.
    if(plan&&(openings||a===14)){
      const p=openings?a:17.13,pitch=.795;
      for(let k=p;k<=b;k+=pitch)box(k,s,ceiling-.074,.043,d,.14,0xe4e1d9);
      for(let j=u+.4;j<v;j+=pitch){
        box((p+b)/2,j,ceiling-.074,b-p,.043,.14,0xe4e1d9);
        if(Math.round((j-u-.4)/pitch)%3===0){
          for(let i=p+.4;i<b-.3;i+=pitch*3){
            box(i,j+.395,ceiling-.023,.55,.55,.04,0xeeeee6);
            box(i,j+.395,ceiling-.056,.39,.39,.03,0xfffcf1,lit);
          }
        }
      }
      if(openings)return;
    }
    // The WC passage has a continuous recessed tray with single strips.
    // Leave the reveals at the edges open; the return at each end is lower.
    if(plan&&a===6.46){
      for(const dir of [-1,1]){
        box(x+dir*1.19,s,ceiling-.084,.68,d,.17,0xd6d7d6);
        box(x+dir*.9,s,ceiling-.169,.095,d,.015,0xa0a4a6);
        box(x+dir*.806,s,ceiling-.045,.09,d,.09,0x787f84);
      }
      for(let j=u+.6;j<v;j+=.6){
        box(x,j,ceiling-.005,1.535,.009,.008,0xb4b6bb);
        if(Math.round((j-u)/.6)%5===0){
          box(x,j,ceiling-.027,.302,1.24,.045,0xc0c3c8,metal);
          box(x,j,ceiling-.055,.236,1.187,.019,0xfaffff,lit);
        }
      }
      return;
    }
    const flatEnd=plan&&a===14?17.13:b;
    for(let i=a+.61;i<flatEnd;i+=.61)box(i,s,ceiling-.008,.009,d,.016,0xa7a6a4);
    for(let j=u+.61;j<v;j+=.61){
      box((a+flatEnd)/2,j,ceiling-.008,flatEnd-a,.009,.016,0xa8a6a3);
      const row=Math.round((j-u)/.61);
      if(row%5===2){
        for(let i=a+1.22;i<=flatEnd-.94;i+=3.66){
          const cx=w<4?x:i+.27;
          if(plan&&(a===14||a===1.7)){
            const across=a===1.7;
            box(cx,j,ceiling-.033,across?1.21:.61,across?.23:1.21,.047,0x7b8287,metal);
            for(const shift of (across?[0]:[-.162,.162]))
              box(cx+shift,j,ceiling-.065,across?1.19:.205,across?.155:1.19,.022,0xf5fcff,lit);
            if(!across)for(let k=-5;k<=5;k++)box(cx,j+k*.106,ceiling-.079,.595,.012,.013,steel,metal);
            if(row%10===2){
              const vent=cx+(across?1.16:1.213);
              box(vent,j,ceiling-.024,.58,.58,.032,0x595e61);
              for(const a of [.55,.435,.317,.20]){
                for(const d of [-a/2,a/2]){
                  box(vent+d,j,ceiling-.062,.037,a,.05,0xbabbb8);
                  box(vent,j+d,ceiling-.062,a,.037,.05,0xbabbb8);
                }
              }
            }
            continue;
          }
          box(cx,j,ceiling-.037,.65,1.23,.063,steel,metal);
          for(const dx of [-.18,0,.18])box(cx+dx,j,ceiling-.075,.15,1.14,.018,warm,lit);
        }
      }else if(row%8===3&&w>4&&flatEnd===b){
        box(x,j,ceiling-.02,.58,.57,.025,0x585d62);
        for(let k=-3;k<=3;k++)box(x+k*.076,j,ceiling-.04,.014,.56,.03,steel);
      }
    }
  }
  // Connect the ends of the legacy hallway walls to the three paired
  // landings. Shared upper flights start 1.05 m beyond each base.
  if(plan)for(const edge of plan.edges){
    if(!edge.exit||edge.exit===1)continue;
    const [x,s]=local(edge.a),[x1,s1]=local(edge.b),dir=Math.sign(s1-s);
    const gap=1.08,mid=s+dir*gap*.5;
    for(const side of [-1,1]){
      const r=x+side*edge.width/2+(x1-x)*gap*.5/Math.abs(s1-s);
      box(r,mid,1.62,.152,gap,3.53,panel);
      box(r,mid,.22,.16,gap,.59,dark);
    }
  }
  // 49c766b6 01:00–01:24 and 01:54–02:09. Subtle highlights on
  // glazed panels and matte plinths. Bake the repeated reflections once.
  function glazedWall(x,a,b,angle){
    const corridor=x!==14;
    const map=m.texture('glazed-'+corridor,768,704,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);
      for(const [y,v] of [[0,'#a6a8a8'],[.11,'#cbd0d6'],[.27,'#dadee1'],[.63,'#ced0cc'],[.745,'#bbbfbd'],[.75,'#979690'],[.95,'#878480'],[1,'#686765']])g.addColorStop(y,v);
      c.fillStyle=g;c.fillRect(0,0,w,h);
      for(let j=0;j<3;j++){
        c.fillStyle='#68707b44';c.fillRect(j*256,0,1.7,h);
        c.fillStyle='#ffffff55';c.fillRect(j*256+2,0,1,h);
      }
      for(const y of [106,524,604]){
        c.fillStyle='#a1a5a777';c.fillRect(0,y,w,2);
        c.fillStyle='#ffffffaa';c.fillRect(0,y+2,w,1.4);
      }
      const gleam=c.createRadialGradient(w/2,0,2,w/2,0,w/2);
      gleam.addColorStop(0,'#f3faff99');gleam.addColorStop(1,'#e1f3ff00');
      c.fillStyle=gleam;c.fillRect(0,0,w,h);
      c.fillStyle='#f4fbffbd';c.shadowColor='#f4fbff';c.shadowBlur=20;
      if(corridor){
        c.fillRect(270,168,197,10);c.fillRect(274,183,192,3);
      }else c.fillRect(15,93,738,5);
    });
    const face=m.poster(x+.087*Math.sin(angle),(a+b)/2,1.67,b-a,corridor?2.50:2.87,map,angle);
    const uv=face.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*(b-a)/3.56);
  }
  function wall(x,a,b,across=false){
    const put=(t,h,z,w,y,color,solid=false)=>{
      if(across)box(t,x,h,w,z,y,color,'stone',solid);
      else box(x,t,h,z,w,y,color,'stone',solid);
    };
    const s=(a+b)/2,d=b-a;
    put(s,1.65,.16,d,3.47,panel,true);
    if(plan&&!across&&(x===14||x===6.46||x===9.55)){
      glazedWall(x,a,b,x===9.55?left:right);
      put(s,.379,.201,d,.755,0x95918d);put(s,.055,.214,d,.11,0x615c59);
      for(const h of [.116,.644,.765])put(s,h,.204,d,.012,0xb6b5b1);
      for(let j=a+1.19;j<b;j+=1.19)put(j,.44,.205,.01,.644,0x777574);
      return;
    }
    put(s,.32,.2,d,.64,0x878481);put(s,.057,.217,d,.115,dark);
    for(const h of [.65,1.49,2.36,2.89])put(s,h,.167,d,.013,0xafaeae);
    for(let j=a+1.19;j<b;j+=1.19)put(j,1.8,.164,.009,2.6,0xb2b3b4);
  }
  function rail(x,a,b){
    const n=Math.ceil((b-a)/1.37),d=(b-a)/n;
    for(let i=0;i<=n;i++){
      const s=a+i*d;
      box(x,s,.57,.074,.075,1.14,steel,metal);
      if(i<n)box(x,s+d/2,.59,.035,d-.07,.91,0x8daeab,'glass',true);
    }
    for(const h of [.14,1.01,1.12])beam([x,a,h],[x,b,h],h>1?.049:.032,steel);
    box(x,(a+b)/2,.055,.16,b-a,.11,dark);
    if(plan){
      box(x,(a+b)/2,1.029,.099,b-a,.052,0x77818a,metal);
      box(x,(a+b)/2,1.076,.125,b-a,.047,steel,metal);
      for(let j=0;j<n;j++)for(const h of [.22,.945])
        box(x,a+j*d+.13,h,.066,.12,.074,0x647179,metal);
    }
  }
  function hanging(x,s,title,en,width=3.1,rotation=0){
    const turn=Math.abs(rotation)===right;
    box(x,s,2.44,turn?.14:width,turn?width:.14,.48,0x22272a);
    if(title==='廁所 Toilets'){
      sign(x-.28,s-.076,2.44,width-.63,.456,title,'',0,'#1b222c','#fff');
      sign(x+.67,s-.076,2.44,.22,.33,'女','',0,'#fff','#bd3846');
      sign(x+.92,s-.076,2.44,.22,.33,'男','',0,'#fff','#1865b7');
    }else sign(x+.076*Math.sin(rotation),s-.076*Math.cos(rotation),2.44,width-.03,.456,title,en,rotation);
    const toward=rotation===right?(s<30?'↑ 2 出口':'1 出口'):rotation===left?'↑ 1 出口':s>=108?'1 出口 ←':s<30?'4 出口':'1 出口';
    const opposite=title.includes('月台')?(plan?'出口　↑':'月台'):toward;
    sign(x-.076*Math.sin(rotation),s+.076*Math.cos(rotation),2.44,width-.03,.456,opposite,
      opposite==='出口　↑'?'Exit':opposite==='月台'?'Platform':opposite.includes('1')?'Exit 1':opposite.includes('2')?'Exit 2':'Exit 4',rotation+back);
    for(const d of [-1,1])box(x+(turn?0:d*width*.36),s+(turn?d*width*.36:0),2.91,.038,.038,.56,steel,metal);
  }
  function lightBox(x,s,width,angle,chart=false){
    const map=m.texture(chart?'rail diagram':'poster',768,414,(c,w,h)=>{
      c.fillStyle=chart?'#eeeae1':'#72bcd2';c.fillRect(0,0,w,h);
      if(chart&&plan){
        // Paired network and local blow-up in one pale metal frame. The
        // simplified orientation panel is scenery, not a navigation map.
        c.fillStyle='#cfd0cf';c.fillRect(0,0,w,37);
        c.font='bold 22px sans-serif';c.fillStyle='#54575a';
        c.fillText('路線圖',112,26);c.fillText('R7　獅甲站',477,26);
        c.fillRect(0,36,w,4);c.fillRect(321,37,2,h-37);
        for(const [color,points] of [['#b36866',[[64,53],[64,274],[158,369],[293,369]]],['#d99165',[[13,233],[290,233]]],['#74a698',[[49,303],[49,198],[150,198],[256,303],[49,303]]]]){
          c.strokeStyle=color;c.lineWidth=3;c.beginPath();
          for(const [a,b] of points)c.lineTo(a,b);c.stroke();
        }
        c.fillStyle='#868989';
        for(let i=0;i<16;i++){
          c.fillRect(69,56+i*14,35,3);c.fillRect(138,62+i*8,70,2);
          c.fillRect(21+i*17,239,3,18);
        }
        c.strokeStyle='#8a979f';c.strokeRect(394,134,297,96);c.fillStyle='#bac4c3';
        c.fillRect(436,169,214,57);
        for(const x of [400,664])for(const y of [78,231]){
          c.strokeRect(x,y,20,54);c.fillRect(x+2,y+18,16,25);
        }
        for(let j=0;j<3;j++)for(let i=0;i<4;i++){
          c.fillStyle='#84949d';c.fillRect(377+i*93,315+j*20,11,11);
          c.fillStyle='#91918f';c.fillRect(394+i*93,317+j*20,48,4);
        }
      }else if(chart){
        c.fillStyle='#234161';c.fillRect(0,0,w,32);
        for(let i=0;i<3;i++){
          c.lineWidth=5;c.strokeStyle=['#b73d3b','#e8893c','#56a684'][i];c.beginPath();
          for(let j=0;j<16;j++){
            const a=i===0?330+Math.min(5,j)*8:j*42+34,b=i===0?49+j*23:i===1?208+Math.min(4,j)*9:145+72*Math.sin(j*.39);
            c.lineTo(a,b);c.stroke();c.fillStyle='white';c.beginPath();c.arc(a,b,5,0,Math.PI*2);c.fill();c.stroke();
            c.fillStyle='#a1a0a2';c.fillRect(a+9,b-4,17,4);c.beginPath();c.moveTo(a,b);
          }
        }
      }else{
        for(let i=0;i<17;i++){c.fillStyle=['#17688c','#f1ac4b','#32a784','#e5ece9'][i%4];c.fillRect(i*48,h-68-58*(i%5),43,330);}
        c.fillStyle='#ffda65';c.beginPath();c.arc(438,105,77,0,7);c.fill();
      }
    });
    const side=Math.abs(angle)===right;
    box(x,s,1.6,side?.13:width,side?width:.13,1.62,steel,metal);
    m.poster(x+.071*Math.sin(angle),s-.071*Math.cos(angle),1.6,width-.07,1.55,map,angle);
  }
  function fire(x,s,side=1){
    box(x,s,1.08,.17,1.04,1.6,steel,metal,true);
    for(const h of [.79,1.55])box(x+side*.092,s,h,.028,.92,.027,dark);
    box(x+side*.094,s,1.69,.035,.11,.11,0xff433b,lit);
    sign(x+side*.102,s,1.16,.62,.22,'消防栓','',side*right,'#d1d1cb','#bb2b2a');
  }
  function floorMark(x,s,rotation=0){
    const map=m.texture('floor',256,640,(c,w,h)=>{
      c.fillStyle='#047e68';c.fillRect(0,0,w,h);c.fillStyle='white';c.font='bold 142px sans-serif';c.textAlign='center';
      for(const y of [167,335,503])c.fillText('↑',128,y);
      c.font='bold 43px sans-serif';c.fillText('出口',128,557);c.fillText('EXIT',128,601);
      c.strokeStyle='white';c.lineWidth=8;c.strokeRect(7,7,w-14,h-14);
    });
    const plane=m.poster(x,s,.023,.32,.84,map);plane.rotation.set(-right,0,rotation);
  }
  // Southern landing. A right turn off the stairs, then left outside the gates.
  room(-1.66,1.66,base,17.6,3.44,true);
  room(-1.66,32,17.6,24.8);
  wall(-1.66,base,24.8);wall(1.66,base,17.6);
  wall(17.6,1.66,32,true);wall(24.8,-1.66,14,true);
  if(plan){
    // Keep the real unpaid east arm clear to the down escalator of exit 2.
    room(32,58.38,17.6,24.8);
    room(53.78,58.38,15.58,17.6);
    wall(17.6,32,53.78,true);wall(24.8,32,58.38,true);
    wall(53.78,15.58,17.6);wall(58.38,15.58,24.8);
    hanging(39,20.58,'↑ 2 出口','Exit 2',2.75,left);
    hanging(56,17.27,'↑ 2 出口','Exit 2',2.82,back);
  }else wall(32,17.6,24.8);
  box(0,base+.51,.009,3.18,.54,.015,0xf8c65f);
  for(let i=-12;i<=12;i++)box(i*.122,base+.51,.022,.05,.52,.015,0xe3a933);
  for(const d of [.05,1.03,1.19]){
    for(const s of [17.69+d,24.72-d])box(8,s,.007,19,.08,.012,0x8e6d5a);
  }
  if(plan){
    // Short entrance lobby, pale inset floor and four public phones.
    // 49c766b6 00:34–00:51; reverse shot cbd4eccf 00:41–01:03.
    m.tile(4.62,21.2,.009,12.48,7.12,russet,2.16,()=>.82);
    m.tile(3.69,21.2,.012,7.55,3.77,gray,1.66,()=>.88);
    for(const x of [2.01,2.68,3.35,4.02]){
      box(x,24.38,1.24,.66,.56,1.65,0x899195,metal);
      box(x,24.06,1.26,.604,.15,1.51,steel,metal);
      box(x,23.97,1.01,.59,.39,.057,steel,metal);
      box(x,23.91,1.36,.28,.14,.47,0x5a6c75,metal);
      box(x-.09,23.83,1.38,.07,.07,.38,0x25343d);
      box(x+.047,23.835,1.45,.141,.019,.08,0x86afc0,lit);
      for(let a=0;a<4;a++)box(x+.047,23.835,1.22+a*.041,.12,.019,.028,steel,metal);
    }
    for(const x of [5.16,6.46,7.76]){
      box(x,24.53,1.18,1.31,.18,2.36,0xdee2da);
      box(x,24.42,1.58,1.21,.07,1.43,0xfff3c7,lit);
      box(x,24.24,1.58,1.23,.035,1.45,0x739397,'glass');
      for(const side of [-.61,.61])box(x+side,24.32,1.32,.057,.28,2.55,steel,metal);
      box(x,24.29,2.32,1.23,.027,.067,steel,metal);
      for(let j=0;j<4;j++)for(let i=0;i<2;i++)
        box(x-.403+j*.27,24.33,1.27+i*.53,.24,.05,.33,j%2?0xad7055:0xd3a875);
    }
    for(let i=0;i<3;i++)box(8.91+i*.124,21.22,.017,.036,7.08,.016,steel,metal);
    box(9.07,21.22,.013,.52,7.09,.012,0x9b9b97,metal);
    lightBox(12.1,24.63,2.66,0,true);
    // Bank and shutter opposite the southern barriers.
    box(17.32,17.72,1.06,1.46,.24,2.12,0x328cac);
    box(17.32,17.91,1.19,1.064,.21,1.44,0x577684,metal);
    box(17.32,18.027,1.34,.62,.06,.45,0x8dd0cf,lit);
    box(17.32,18.10,.96,.78,.24,.06,steel,metal);
    sign(17.32,17.91,2.33,2.03,.405,'ATM','',back,'#207f9b','#ffffff');
    fire(14.09,24.24);
    box(23.7,17.71,1.26,3.37,.12,2.52,0x73787a,metal);
    for(let i=0;i<23;i++)box(23.7,17.8,.07+i*.106,3.27,.069,.04,steel,metal);
    sign(.17,24.51,2.43,1.71,.21,'獅甲　　R7','',0,'#291918','#ff7457');
    for(const z of [20.9,105.06]){
      for(let x=13.68;x<32;x+=5.28){
        for(const [w,h,c] of [[2.64,.016,0x9e7a67],[1.58,.019,0xeee4d8],[.51,.021,0x9b7764]]){
          box(x,z,h,w,w,.003,c);
        }
      }
    }
    floorMark(9.83,20.68,-right);floorMark(17.72,22.85);
  }else{
    lightBox(4.28,24.63,3,0,true);lightBox(9.9,24.63,2.76,0);
    for(let i=0;i<2;i++){
      const x=3.3+i*.87;
      box(x,18.13,1,.8,.76,2,0x529fbd,'stone',true);
      box(x,18.55,1.35,.68,.1,.85,0xe3dfca);
      box(x,18.63,1.43,.4,.09,.3,0x22394d);
      box(x,18.75,.91,.72,.4,.08,steel,metal);
    }
  }
  hanging(12.1,20.8,'←  4 出口    ↑  2 出口','Exit 4             Exit 2',3.12,left);
  hanging(6.75,20.8,'1 出口  ↑','Exit 1',2.46,right);
  hanging(17.25,26.1,'1 出口  →','Exit 1',2.69,back);
  // Long hall and paid island. The platform openings are behind glazing.
  room(14,20.3,24.8,101.4);
  room(20.3,32,24.8,101.4,3.16,false,true);
  wall(14,24.8,101.4);wall(32,24.8,101.4);
  if(!plan){
    box(15.61,63.1,.002,3.21,76.6,.004,0x976f59);
    m.tile(15.61,63.1,.005,3.21,76.6,russet,2.16,(x,s)=>.68+Math.min(.19,(x-14)*.18)+.05*Math.cos(s*1.95));
  }
  box(16.48,63.1,.011,.114,76.6,.01,0xf3e1c1);
  for(let j=26;j<101;j+=3.61){
    box(14.23,j,2.84,.19,3.48,.056,0xf5f5fc,lit);
    if(j<99&&Math.round(j)%3===0)box(14.12,j,.47,.06,.74,.17,0xfdf5d4,lit);
  }
  for(const s of [33,55,68,81,94,113])floorMark(s>102?8:15.79,s);
  // Posters are clustered by the south entrance. The long centre is bare.
  for(const [s,chart] of (plan?[[30,true],[33.35,false],[64,true],[75,false]]:[[30,true],[46,false],[64,true],[75,false]]))
    lightBox(14.15,s,3.08,right,chart);
  for(const s of [40,57,93])fire(14.19,s);
  if(plan){
    // The filmed booths interrupt the glass balustrade. The public sill
    // must be reachable from the gallery without crossing the rail.
    const [,south]=local(plan.nodes.deskS),[,north]=local(plan.nodes.deskN);
    rail(20.32,25,south-2.03);rail(20.32,south+2.03,north-2.03);rail(20.32,north+2.03,101.3);
  }else rail(20.32,25,101.3);
  const gates=plan?.edges.filter(e=>e.kind==='gate');
  if(plan){
    // Dark tile and warm ceiling wash along the non-paid wall.
    for(let s=27.4;s<100;s+=3.64){
      box(14.092,s,2.83,.038,3.42,.085,0xf3f6ff,lit);
      box(14.092,s,2.74,.025,3.36,.025,0xf0eeed,lit);
    }
    // Small projecting WC sign ahead of the dark bank, not an entrance.
    box(14.67,90.73,2.553,1.15,.103,.325,0xd4d4cd,metal);
    sign(14.664,90.668,2.553,1.093,.295,'↑　廁所','Toilets',0,'#e9edec','#395477');
    box(14.155,90.73,2.536,.116,.229,.384,steel,metal);
    floorMark(18.18,41);floorMark(18.18,66);floorMark(18.18,86);
    for(const s of [29,93]){
      const facing=s<60?0:back;
      hanging(17.12,s,s<60?'↑ 3・4 出口　廁所':'↑ 1・2 出口','Exit',2.76,facing);
      const z=s+(s<60?-3:3);
      sign(17.11,z,2.65,2.18,.19,'獅甲站　R7','',facing,'#2f2121','#ff9168');
    }
  }
  const gatePosition=e=>(local(e.a)[1]+local(e.b)[1])/2;
  for(const s of plan?gates.map(gatePosition):[26,99]){
    const signDir=s<60?1:-1;
    for(let k=0;k<6;k++){
      const x=plan?24.2+Math.sign(k-2.5)*(.91+Math.floor(Math.abs(k-2.5))*1.10):21.05+1.22*k;
      box(x,s,.475,.33,1.82,.95,steel,metal,true);
      box(x,s,1.01,.32,1.84,.13,0x434951,metal);
      if(!plan)box(x,s-.56*signDir,1.09,.19,.39,.029,0x4eabc0,lit);
      if(plan){
        for(const d of [1,-1]){
          box(x,s+d*.929,.76,.175,.028,.164,0x3cc6a7,lit);
          box(x,s+d*.56,1.09,.209,.39,.033,0x40abb9,lit);
        }
        if(k===2){
          const mesh=m.mesh(new THREE.BoxGeometry(1.49,.58,.068),
            new THREE.MeshLambertMaterial({color:0xae3244}));
          mesh.position.set(24.2,.663,-s);
          m.shutters.push({mesh,edge:gates.find(e=>e.a.id===(s<60?'south':'north'))});
        }else if(k<5)box(x+.55,s,.6,.77,.055,.59,0xac3742);
      }else if(k<5)box(x+.62,s,.56,.88,.055,.64,0x459c94,'glass',true);
    }
    hanging(24,s,'↑　月台','Platform',3,signDir>0?0:back);
    const desk=plan?local(plan.nodes[s<60?'deskS':'deskN'])[1]:s+signDir*5.7,cx=plan?21.77:22.32,w=plan?2.45:3.55;
    box(cx,desk,.52,w,4,1.04,0x788487,metal,true);
    box(cx,desk,1.09,w+.17,4.18,.1,steel,metal);
    box(cx,desk,1.91,w-.09,3.94,1.7,0x5d969c,'glass');
    box(cx,desk,2.94,w+.18,4.17,.31,steel,metal);
    for(const x of [cx-w/2+.045,cx+w/2-.045])for(const d of [-1.94,0,1.94])box(x,desk+d,2,.06,.07,1.8,steel,metal);
    for(const dx of [-1,1])box(cx+dx*(w/2-.61),desk,1.36,.14,.68,.46,0x23373b);
    sign(20.45,desk,2.91,2.35,.31,'服務台','',left);
    if(plan){
      box(20.36,desk,1.105,.44,4.04,.075,steel,metal);
      box(20.46,desk,.51,.20,4.04,1.02,0x788487,metal,true);
      for(const end of [-1,1])box(20.43,desk+end*1.86,1.96,.06,.09,1.65,steel,metal);
      for(const h of [.08,.47,.88,2.72])box(cx,desk,h,w+.018,4.022,.04,steel,metal);
      for(const n of [-1,1])box(cx,desk+n*1.6,2.75,w-.25,.145,.05,0xd6f5fa,lit);
      box(cx,desk,.63,w,4.02,.35,0xabb3b7,metal);
      for(const d of [-1.2,0,1.2]){
        box(cx,desk+d,2.717,w-.15,.17,.036,0xf0ffff,lit);
        box(cx,desk+d,.28,w+.028,.037,.57,0x727e84,metal);
      }
    }
    const bank=plan?(s<60?18.24:108.53):s,face=plan?signDir:-signDir;
    for(let i=0;i<2;i++){
      const x=30.7-i*1.32;
      box(x,bank,1.03,1.22,.87,2.06,0xf3f0e8,'stone',true);
      box(x,bank+face*.45,1.34,.55,.09,.47,0x356d98);
      if(plan)box(x,bank+face*.50,.96,.79,.16,.084,steel,metal);
    }
    if(plan)sign(30.04,bank+face*.46,1.88,2.46,.26,'售票及加值','Tickets',face>0?back:0);
  }
  if(!plan)for(const s of [19,105]){
    const x=24;
    box(x,s,1.06,1,.84,2.12,0x388ba7,'stone',true);
    box(x-.46,s,1.29,.15,.55,.46,0x1b3547);
    sign(x-.57,s,1.91,1.1,.34,'ATM','',left,'#17699a','#ffffff');
  }
  for(let s=34;s<94;s+=8.7){
    if(plan&&[37,62,87].some(k=>Math.abs(k-s)<2.6))continue;
    box(27.9,s,1.59,.86,.92,3.2,panel,'stone',true);
    box(27.9,s,.37,.91,.95,.74,dark);
    box(26,s,2.96,11.2,.9,.38,0xc0c2c4);
  }
  if(plan){
    // Open wells behind the rail at 00:27 on cbd4eccf. Align each lip
    // and its drop to the upper and lower nodes, not the old display stair.
    for(const k of ['S','N']){
      const top=plan.nodes[k+'top'],foot=plan.nodes[k+'foot'];
      const [,head]=local(top),[,end]=local(foot),dir=Math.sign(end-head);
      const depth=top.y-foot.y,length=Math.abs(end-head),steps=Math.ceil(depth/.16);
      const tread=length/steps,dh=depth/steps;
      for(const x of [21.2,27.2]){
        rail(x,Math.min(head,end)+1,Math.max(head,end)-1);
        box(x,(head+end)/2,-depth*.5,.065,length-2,depth,panel);
        for(let j=0;j<13;j++)box(x,head+dir*(1.57+j),-depth*.5,.072,.016,depth,steel,metal);
      }
      for(const x of [21.29,22.74,25.66,27.11]){
        beam([x,head+.9*dir,.47],[x,end-.9*dir,.47-depth+dh*5.4],.053,0x303336);
        beam([x,head+.9*dir,-.29],[x,end-.9*dir,-.29-depth+dh*5.4],.082,steel,metal);
      }
      for(let i=0;i<steps;i++){
        const s=head+dir*(i+.5)*tread,y=-dh*i;
        box(24.2,s,y-dh,2.92,tread+.005,dh*1.20,0xb0a799);
        box(24.2,s+dir*tread*.36,y-.39*dh,2.91,.042,.014,0x78756d);
        for(const x of [22.01,26.39]){
          box(x,s,y-dh,1.465,tread+.005,dh*1.20,0x485055,metal);
          box(x,s+dir*tread*.36,y-.39*dh,1.46,.026,.014,0xf3c354);
          box(x+(x<24?.74:-.74),s,y-.15,.064,tread,1.56,0x81b2ba,'glass');
        }
      }
      // Above the foot the floor carries on at B1, with a transverse rail.
      box(24.2,end,.55,6.05,.055,1.06,0x9ab6b4,'glass');
      box(24.2,end,1.11,6.1,.084,.08,steel,metal);
      box(24.2,end,-1.61,6.04,.116,3.22,panel);
      hanging(24.2,head-dir,'↓　月台','Platform',2.7,k==='S'?0:back);
    }
  }else for(const start of [37,72]){
    const end=start+15;
    for(const x of [21,22.7,24.95,26.68]){
      rail(x,start,end);
      beam([x,start===37?end:start,.97],[x,start===37?start:end,-5.05],.065,0x373c41);
    }
    const dir=start===37?-1:1,head=dir===1?start:end;
    for(const x of [21,26.68])box(x,start+7.5,-3,.048,15,6,0x636d70);
    box(23.84,start+7.5+7.5*dir,-3,5.68,.034,6,0x57646a);
    box(23.84,start+7.5,-5.89,5.68,15,.16,0x323334);
    for(let k=0;k<38;k++){
      box(23.84,head+dir*(.2+k*.394),-.10-k*.154,5.64,.40,.2,0x686f78);
      box(23.84,head+dir*(.04+k*.394),.008-k*.154,2.23,.035,.014,0xd5b66c);
    }
    hanging(23.83,start+1,'↓　月台','Platform',2.6);
  }
  if(!plan)box(24.2,62,1.56,4.14,3.68,3.12,0x72a099,'glass');
  if(!plan)for(const x of [22.1,26.3])for(const s of [60.1,63.9])box(x,s,1.55,.09,.09,3.1,steel,metal);
  // Dark electronic cabinet, with a recessed control panel between the banks.
  box(14.44,lockerS,1,.73,4.04,2,0x3d424a,metal,true);
  for(let i=0;i<7;i++){
    const s=lockerS+(i-3)*.567;
    if(i===2){
      box(14.824,s,1.01,.049,.545,1.94,0x535961,metal);
      box(14.86,s,1.376,.03,.392,.41,0x21272d);
      box(14.88,s,1.39,.012,.337,.256,0x9bd5f3,lit);
      box(14.87,s,1.06,.05,.34,.09,0x161b24);
      for(const d of [-.13,0,.13])box(14.88,s+d,.84,.087,.087,.134,d===0?0x62b258:0xe3b547,metal);
      box(14.88,s,.54,.044,.265,.08,0x191e23);
      sign(14.86,s,1.81,.47,.105,'獅甲站','',right,'#555c64','#ffffff');
      continue;
    }
    const n=i>2?i-1:i;
    for(const [j,bottom,h] of [[0,1.39,.571],[1,.8,.57],[2,.06,.72]]){
      box(14.822,s,bottom+h/2,.035,.55,h,0x62676d,metal);
      const number=n*3+j+1;
      if(plan){
        // 01:32. Recessed handles alternate at the shared edge of
        // each pair. The third column contains the payment panel.
        const side=n%2?-1:1, slot=s+side*.192;
        box(14.858,slot,bottom+h*.57,.044,.084,.162,steel,metal);
        box(14.883,slot,bottom+h*.57,.009,.049,.124,0x47494b);
        box(14.891,slot+side*.019,bottom+h*.57,.009,.019,.125,0x888987,metal);
        const label=m.texture('R7 door '+number,176,96,c=>{
          c.fillStyle='#54585b';c.fillRect(0,0,176,96);
          c.fillStyle='#e1e4e7';c.font='bold 79px sans-serif';
          c.fillText(String(number).padStart(3,'0'),20,70,136);
          c.fillStyle='#b4bec6';c.fillRect(24,77,129,5);
        });
        m.poster(14.843,s-side*.030,bottom+h-.147,.304,.166,label,right);
        if([1,3,13,15].includes(number)){
          box(14.847,s,bottom+h-.349,.009,.178,.193,red);
          for(const dy of [.04,.018,-.045])box(14.853,s,bottom+h-.349+dy,.006,.131,.012,0xebc2bc);
        }
        if(number===8||number===9){
          const y=bottom+(h-.217)*.50;
          box(14.846,s,y,.009,.199,.209,panel);
          box(14.845,s,y+.136,.006,.096,.074,steel);
          box(14.849,s,y+.134,.004,.074,.058,0x515659);
          sign(14.855,s,y,.161,.072,number===8?'20 吋':'28 吋','',right,'#e3e4e2','#535456');
        }
        continue;
      }
      box(14.858,s+.19,bottom+h*.69,.05,.04,.135,steel,metal);
      if(number>=4)sign(14.846,s-.032,bottom+h-.127,.235,.117,String(number).padStart(3,'0'),'',right,'#62676d','#fafafa');
      if([7,9,13,15,18].includes(number))box(14.848,s,bottom+.24,.011,.145,.192,number%2?red:panel);
    }
  }
  // Exit 4 lobby: the light-coloured bank faces the short hall, not the
  // dark electronic cabinets above. No service type inferred from its doors.
  room(1.7,32,101.4,109.2);
  wall(1.7,101.4,109.2);wall(101.4,1.7,14,true);
  wall(109.2,1.7,6.46,true);
  // The WC approach is independent of the adjacent stairs to exit 4.
  const {x:lx,s:ls}=exit3;
  if(plan){
    wall(109.2,14.4,32,true);
    room(9.55,14.4,109.2,120.59);
    wall(14.4,109.2,120.59);
    hanging(12.04,117.82,'↑ 4 出口','Exit 4',2.73);
    room(32,63.79,101.4,109.2);room(63.79,68.39,101.4,107.31);
    wall(101.4,32,68.39,true);wall(68.39,101.4,107.31);
    wall(109.2,32,lx-1.7,true);
    room(lx-1.7,63.79,109.2,ls-1.36);
    wall(lx-1.7,109.2,ls-1.36);wall(63.79,107.31,ls-1.36);
    hanging(66.05,106.4,'↑ 3 出口','Exit 3',2.65);
    hanging(lx,111.49,'↑ 3 出口　電梯','Exit 3    Lift',2.64);
    for(const j of [-1,1])box(lx+j*1.35,ls-1.4,1.15,.58,.14,2.3,steel,metal);
  }else{
    wall(109.2,9.55,32,true);
    room(32,67.9,101.4,109.2);
    room(lx-1.7,67.9,109.2,ls-1.41);
    wall(101.4,32,67.9,true);wall(109.2,32,lx-1.7,true);
    wall(67.9,101.4,ls-1.41);wall(lx-1.7,109.2,ls-1.41);
    wall(ls-1.41,lx+1.35,67.9,true);
    for(const j of [-1,1])box(lx+j*1.29,ls-1.38,1.15,.94,.13,2.3,steel,metal,true);
    box(lx,ls-1.38,2.77,3.6,.25,1.1,panel);
    sign(lx,ls-1.53,2.53,2.62,.42,'3 出口　電梯','Exit 3   Lift');
  }
  for(const xx of [29,53]){
    box(xx,105.2,2.56,.13,3.31,.5,dark);
    sign(xx+.07,105.2,2.56,3.29,.48,'↑ 4 出口　廁所','Exit 4    Toilets',right);
    sign(xx-.07,105.2,2.56,3.29,.48,'↑ 3 出口　電梯','Exit 3    Lift',left);
  }
  hanging(12.6,105.36,'↑ 4 出口　　廁所 →','Exit 4           Toilets',3.52,right);
  hanging(8,108.75,'廁所 Toilets','',2.22);
  hanging(16.9,102.47,'← 4 出口　廁所','Exit 4     Toilets',3.23);
  hanging(15.83,100.14,'↑ 1 出口','Exit 1',2.55,back);
  lightBox(plan?7.31:6.96,101.55,plan?2.64:3.21,back,true);lightBox(1.86,105.44,3.6,right);
  box(4.04,101.82,1.03,2.36,.695,2.06,0x929a9c,'stone',true);
  // 49c766b6 02:25–02:33. Two short banks flank the payment
  // panel. The station list gives 10 + 8 small and 4 large doors.
  if(plan){
    let x=2.85;
    for(const count of [5,5,4,0,4,2,2]){
      const width=count===0?.33:.34;
      if(!count){
        box(x+width/2,102.2,1,.326,.095,1.95,0xbfc5cd,metal);
        box(x+width/2,102.26,1.4,.242,.026,.25,0x192f4a);
        box(x+width/2,102.26,1,.187,.026,.039,0x25455b);
      }
      for(let j=0;j<count;j++){
        const h=1.93/count,y=.06+(j+.5)*h;
        box(x+width/2,102.18,y,width-.015,.052,h-.017,0xf5f4f1);
        box(x+.057,102.22,y,.024,.034,.11,0x555a64,metal);
        box(x+.052,102.225,y+.09,.041,.021,.027,0x4d618a);
      }
      x+=width;
    }
    box(2.6,101.82,1,.41,.695,2.06,0x343c6a);
    sign(2.6,102.175,1.67,.399,.22,'寄物','Lockers',back,'#243869','#ffffff');
    floorMark(4.46,104.04,right);
    sign(10.49,102.336,1.951,1.27,.187,'手機配件','',back,'#366ca0','#7ffbff');
    box(5.53,101.79,1,.562,.57,1.988,0xc7b6c0);
    box(5.53,102.084,1.39,.524,.03,.91,0xe3e1de);
    box(5.53,102.103,1.49,.267,.016,.569,0xc890aa);
    box(5.53,102.111,1.051,.398,.016,.061,0x656364);
    for(let j=0;j<6;j++)box(10.49,102.347,.72+j*.206,1.389,.048,.026,steel,metal);
    box(10.49,102.347,.426,.68,.048,.148,0x584741);
    sign(1.98,105.28,2.81,1.48,.16,'獅甲　R7','',right,'#271918','#ff624a');
  }else for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    box(3.09+.38*i,102.18,.2+j*.406,.366,.04,.387,0xf3f2ee);
    box(3.19+.38*i,102.22,.24+j*.406,.036,.04,.102,0x4d667b);
  }
  box(10.49,101.9,1,1.62,.82,2,0xb27e5a,'stone',true);
  if(plan)box(10.49,102.318,1.23,1.45,.013,1.194,0xffebcf,lit);
  for(let i=0;i<5;i++)for(let j=0;j<6;j++)
    box(9.93+.224*j,102.35,.82+i*.206,.156,.044,.164,[0xf2dba9,0xc44a42,0x246982][(i+j)%3],lit);
    // Projecting round bin rims at the WC corner used to catch a
    // wheelchair steering towards Exit 4. Keep both beside the return.
    for(const [i,x] of (plan?[9.8,10.29]:[10.1,10.59]).entries()){
    beam([x,108.82,0],[x,108.82,.86],.212,steel);
    beam([x,108.82,.85],[x,108.82,.869],.182,0x282c2d);
      box(x,108.609,.67,.187,.014,.196,i?0x57905a:red);
  }
  // A relief panel and the edge of the exit sign by the turn.
  sign(plan?14.98:12.68,109.1,1.83,.82,.68,'出口 4','Exit',0,'#efdfc9','#1b3046');
  box(3.3,105.44,2.68,1.1,.14,.19,0x40282a,'metal');
  // Only the public approach and visible recesses. No invented cubicle layout.
  room(6.46,9.55,109.2,127,2.87,true);
  wall(9.55,109.2,127);wall(127,6.46,9.55,true);
  if(!plan)for(const s of [111.8,116.41,121.3,125.52])box(9.44,s,.38,.04,.48,.18,0xfff4c7,lit);
  if(plan){
    // Passing the last recess: pale panel on the left and flush metal
    // fire equipment on the right (49c766b6, 02:00–02:05).
    box(6.56,123.37,1.11,.05,1.04,2.22,0xe1dbcc,'stone',true);
    box(6.60,123.12,.99,.04,.161,.039,steel,metal);
  }else{
    box(9.45,120,1.07,.06,1.08,2.14,0xd7d3c8,'stone',true);
    box(9.406,120.39,.98,.05,.15,.041,steel,metal);
  }
  function symbol(x,s,rotation,female){
    const map=m.texture('person-'+female,256,256,c=>{
      if(!plan){c.fillStyle='#eef2f4';c.fillRect(0,0,256,256);}
      c.fillStyle=female?'#cf3755':'#1362b2';
      c.beginPath();c.arc(128,43,23,0,Math.PI*2);c.fill();
      c.fillRect(97,75,62,83);
      for(const i of [-1,1]){
        c.fillRect(119+i*18,148,18,84);
        c.save();c.translate(128+i*41,76);c.rotate(-i*(female?.36:.05));c.fillRect(-9,0,18,81);c.restore();
      }
      if(female){c.beginPath();c.moveTo(97,79);c.lineTo(70,174);c.lineTo(186,174);c.lineTo(159,79);c.fill();}
    });
    const size=plan&&(female||rotation===0)?.992:.60;
    const decal=m.poster(x,s,plan?1.35:1.61,plan?.863*size:size,size,map,rotation);
    if(plan)decal.material.alphaTest=.55;
  }
  let a=109.2;
  for(const [s,title,ink] of [[113.63,'親子　♿','#175896'],[117.9,'女','#cb324e'],[125.46,'男','#175896']]){
    wall(6.46,a,s-.77);
    room(5.25,6.46,s-.77,s+.77,2.82);
    wall(5.25,s-.77,s+.77);
    for(const j of [s-.77,s+.77])wall(j,5.25,6.46,true);
    box(6.4,s,2.6,.28,1.61,.72,panel);
    if(plan){
      // Public reveal with warm side light visible at 01:54. Do not
      // extend the corridor beyond the observed doorway.
      box(5.86,s,2.267,1.06,1.363,.064,0xf9dfae);
      box(5.85,s,2.231,.69,.42,.023,0xfff5d2,lit);
      for(const d of [-1,1]){
        box(5.86,s+d*.664,1.399,1.05,.024,1.708,0xf1d4aa);
        box(5.84,s+d*.644,2.076,.96,.022,.031,0xffefc7,lit);
        box(6.51,s+d*.68,1.115,.035,.038,2.23,0xafa9a2,metal);
      }
      if(title==='女'){
        sign(6.56,s-1.094,1.61,.44,.22,'女廁　←','Women',right,'#f1f0e9','#bc466a');
        sign(6.56,s+.99,1.67,.269,.23,'←','',right,'#e8e2d7','#514d4a');
      }
    }
    box(5.84,s,2.74,.5,1.1,.079,0xffedc6,lit);
    for(const z of [s-1.19,s+1.18]){
      if(title.length===1){
        if(!plan||title==='女'&&z>s)symbol(6.56,z+(plan?.453:0),right,title==='女');
      }
      else sign(6.56,z,1.68,.84,.48,title,'',right,'#ebebea',ink);
    }
    if(s===113.63){
      box(5.39,s,1.47,.08,1.15,.91,0x9eaeb7,'metal');
      box(5.56,s,.75,.55,.7,.21,0xe7e5d9);
      beam([5.48,s,.86],[5.48,s,1.03],.028,steel);
      beam([5.48,s,1.03],[5.61,s,1.03],.028,steel);
    }
    a=s+.77;
  }
  wall(6.46,a,127);
  symbol(8.02,126.9,0,false);
  if(plan){
    // Thin glowing insets on the left-hand skirting, 01:53–02:04.
    for(const s of [111.3,119.48,124.1]){
      box(6.57,s,.407,.042,.48,.197,0xdbcec1,metal);
      sign(6.597,s,.406,.439,.149,'← 出口','',right,'#fff7c8','#687851');
    }
    floorMark(8.04,117.34,back);
    floorMark(8.04,124.11,back);
    for(const x of [6.92,7.46,8,8.54,9.08])box(x,118.07,.006,.008,17.68,.006,0x836357);
  }
  if(plan){
    // Flush fire panel visible across from the last WC return at 02:01.
    box(9.43,122.8,1.09,.022,1.04,1.58,0xacb0b2,metal);
    for(const h of [.61,1.46])box(9.415,122.8,h,.014,1,.018,dark);
    for(const d of [-.29,.29])box(9.417,122.8+d,1.62,.036,.084,.085,0xe34d56,lit);
    box(9.427,121.87,.389,.032,.168,.125,steel,metal);
    box(9.404,121.87,.389,.018,.093,.066,dark);
  }else fire(9.35,122.8,-1);
  for(let i=0;i<2;i++){
    const s=109.87+i*.59,h=1.05-i*.25;
    box(6.8,s,h*.5,.541,.557,h,steel,metal,true);
    box(6.58,s,1.16,.06,.55,1.24,steel,metal);
    box(6.83,s,h,.55,.51,.032,0x677780,metal);
    beam([6.74,s,h],[6.74,s,h+.1],.029,steel);
  }
  m.finish();
  return m;
}
