import {floor,base,lockerS} from '../data/r7-concourse.js';
import {stationModel} from './r9-model.js?v=r9-5';
import {exit3} from '../data/r7-access.js';
import {align} from './r7-entrance.js';

const steel=0xb6bdc2,panel=0xebeae6,dark=0x66635f,warm=0xfffcf0,red=0xc73442;
const right=Math.PI/2,left=-right,back=Math.PI,lit='glow',metal='metal';

// All measurements below refer to one unpaid concourse, not the camera's
// elapsed time. x increases toward the paid side, s towards exits 3 / 4.
export function shihjiaHall(scene){
  const m=stationModel(scene,true);align(m);m.group.position.y=floor;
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
  const russet=stone('brown','#9b7a66','#826755');
  function room(a,b,u,v,ceiling=3.16,brown=false,openings=false){
    const x=(a+b)/2,s=(u+v)/2,w=b-a,d=v-u;
    const light=(i,j)=>{
      const margin=Math.min(i-a,b-i,j-u,v-j);
      return .58+.25*Math.min(1,margin*1.16)+.06*Math.cos(j*1.8);
    };
    if(openings){
      for(const [p,q] of [[a,21],[26.68,b]])m.tile((p+q)/2,s,0,q-p,d,gray,1.66,light);
      for(const [p,q] of [[u,37],[52,72],[87,v]])m.tile(23.84,(p+q)/2,0,5.68,q-p,gray,1.66,light);
    }else m.tile(x,s,0,w,d,brown?russet:gray,brown?2.22:1.66,light);
    box(x,s,ceiling+.076,w,d,.15,0xc8c9cb);
    for(let i=a+.61;i<b;i+=.61)box(i,s,ceiling-.008,.011,d,.016,0x878686);
    for(let j=u+.61;j<v;j+=.61){
      box(x,j,ceiling-.008,w,.012,.016,0x868789);
      const row=Math.round((j-u)/.61);
      if(row%5===2){
        for(let i=a+1.22;i<=b-.94;i+=3.66){
          const cx=w<4?x:i+.27;
          box(cx,j,ceiling-.037,.65,1.23,.063,steel,metal);
          for(const dx of [-.18,0,.18])box(cx+dx,j,ceiling-.075,.15,1.14,.018,warm,lit);
        }
      }else if(row%8===3&&w>4){
        box(x,j,ceiling-.02,.58,.57,.025,0x585d62);
        for(let k=-3;k<=3;k++)box(x+k*.076,j,ceiling-.04,.014,.56,.03,steel);
      }
    }
  }
  function wall(x,a,b,across=false){
    const put=(t,h,z,w,y,color,solid=false)=>{
      if(across)box(t,x,h,w,z,y,color,'stone',solid);
      else box(x,t,h,z,w,y,color,'stone',solid);
    };
    const s=(a+b)/2,d=b-a;
    put(s,1.65,.16,d,3.47,panel,true);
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
    const opposite=title.includes('月台')?'月台':toward;
    sign(x-.076*Math.sin(rotation),s+.076*Math.cos(rotation),2.44,width-.03,.456,opposite,
      opposite==='月台'?'Platform':opposite.includes('1')?'Exit 1':opposite.includes('2')?'Exit 2':'Exit 4',rotation+back);
    for(const d of [-1,1])box(x+(turn?0:d*width*.36),s+(turn?d*width*.36:0),2.91,.038,.038,.56,steel,metal);
  }
  function lightBox(x,s,width,angle,chart=false){
    const map=m.texture(chart?'rail diagram':'poster',768,414,(c,w,h)=>{
      c.fillStyle=chart?'#eeeae1':'#72bcd2';c.fillRect(0,0,w,h);
      if(chart){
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
      for(const y of [188,380,566])c.fillText('↑',128,y);
    });
    const plane=m.poster(x,s,.023,.32,.84,map);plane.rotation.set(-right,0,rotation);
  }
  // Southern landing. A right turn off the stairs, then left outside the gates.
  room(-1.66,1.66,base,17.6,3.44,true);
  room(-1.66,32,17.6,24.8);
  wall(-1.66,base,24.8);wall(1.66,base,17.6);
  wall(17.6,1.66,32,true);wall(24.8,-1.66,14,true);wall(32,17.6,24.8);
  box(0,base+.51,.009,3.18,.54,.015,0xf8c65f);
  for(let i=-12;i<=12;i++)box(i*.122,base+.51,.022,.05,.52,.015,0xe3a933);
  for(const d of [.05,1.03,1.19]){
    for(const s of [17.69+d,24.72-d])box(8,s,.007,19,.08,.012,0x8e6d5a);
  }
  lightBox(4.28,24.63,3,0,true);lightBox(9.9,24.63,2.76,0);
  for(let i=0;i<2;i++){
    const x=3.3+i*.87;
    box(x,18.13,1,.8,.76,2,0x529fbd,'stone',true);
    box(x,18.55,1.35,.68,.1,.85,0xe3dfca);
    box(x,18.63,1.43,.4,.09,.3,0x22394d);
    box(x,18.75,.91,.72,.4,.08,steel,metal);
  }
  hanging(12.1,20.8,'←  4 出口    ↑  2 出口','Exit 4             Exit 2',3.12,left);
  hanging(6.75,20.8,'1 出口  ↑','Exit 1',2.46,right);
  hanging(17.25,26.1,'1 出口  →','Exit 1',2.69,back);
  // Long hall and paid island. The platform openings are behind glazing.
  room(14,20.3,24.8,101.4);
  room(20.3,32,24.8,101.4,3.16,false,true);
  wall(14,24.8,101.4);wall(32,24.8,101.4);
  box(15.61,63.1,.002,3.21,76.6,.004,0x976f59);
  m.tile(15.61,63.1,.005,3.21,76.6,russet,2.16,(x,s)=>.68+Math.min(.19,(x-14)*.18)+.05*Math.cos(s*1.95));
  box(16.48,63.1,.011,.114,76.6,.01,0xf3e1c1);
  for(let j=26;j<101;j+=3.61){
    box(14.23,j,2.84,.19,3.48,.056,0xf5f5fc,lit);
    if(j<99&&Math.round(j)%3===0)box(14.12,j,.47,.06,.74,.17,0xfdf5d4,lit);
  }
  for(const s of [33,55,68,81,94,113])floorMark(s>102?8:15.79,s);
  for(const [s,chart] of [[30,true],[46,false],[64,true],[75,false]])lightBox(14.15,s,3.08,right,chart);
  for(const s of [40,57,93])fire(14.19,s);
  rail(20.32,25,101.3);
  for(const s of [26,99]){
    const signDir=s<60?1:-1;
    for(let k=0;k<6;k++){
      const x=21.05+1.22*k;
      box(x,s,.475,.33,1.82,.95,steel,metal,true);
      box(x,s,1.01,.32,1.84,.13,0x434951,metal);
      box(x,s-.56*signDir,1.09,.19,.39,.029,0x4eabc0,lit);
      if(k<5)box(x+.62,s,.56,.88,.055,.64,0x459c94,'glass',true);
    }
    hanging(24,s,'↑　月台','Platform',3,signDir>0?0:back);
    const desk=s+signDir*5.7;
    box(22.32,desk,.52,3.55,4,1.04,0x788487,metal,true);
    box(22.32,desk,1.09,3.72,4.18,.1,steel,metal);
    box(22.32,desk,1.91,3.46,3.94,1.7,0x5d969c,'glass');
    box(22.32,desk,2.94,3.73,4.17,.31,steel,metal);
    for(const x of [20.59,24.05])for(const d of [-1.94,0,1.94])box(x,desk+d,2,.06,.07,1.8,steel,metal);
    for(const dx of [-1,1])box(22.32+dx,desk,1.36,.14,.68,.46,0x23373b);
    sign(20.45,desk,2.91,2.35,.31,'服務台','',left);
    for(let i=0;i<2;i++){
      const x=30.7-i*1.32;
      box(x,s,1.03,1.22,.87,2.06,0xf3f0e8,'stone',true);
      box(x,s-signDir*.45,1.34,.55,.09,.47,0x356d98);
    }
  }
  for(const s of [19,105]){
    const x=24;
    box(x,s,1.06,1,.84,2.12,0x388ba7,'stone',true);
    box(x-.46,s,1.29,.15,.55,.46,0x1b3547);
    sign(x-.57,s,1.91,1.1,.34,'ATM','',left,'#17699a','#ffffff');
  }
  for(let s=34;s<94;s+=8.7){
    box(27.9,s,1.59,.86,.92,3.2,panel,'stone',true);
    box(27.9,s,.37,.91,.95,.74,dark);
    box(26,s,2.96,11.2,.9,.38,0xc0c2c4);
  }
  for(const start of [37,72]){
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
  box(24.2,62,1.56,4.14,3.68,3.12,0x72a099,'glass');
  for(const x of [22.1,26.3])for(const s of [60.1,63.9])box(x,s,1.55,.09,.09,3.1,steel,metal);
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
      box(14.858,s+.19,bottom+h*.69,.05,.04,.135,steel,metal);
      const number=n*3+j+1;
      if(number>=4)sign(14.846,s-.032,bottom+h-.127,.235,.117,String(number).padStart(3,'0'),'',right,'#62676d','#fafafa');
      if([7,9,13,15,18].includes(number))box(14.848,s,bottom+.24,.011,.145,.192,number%2?red:panel);
    }
  }
  // Exit 4 lobby: the light-coloured bank faces the short hall, not the
  // dark electronic cabinets above. No service type inferred from its doors.
  room(1.7,32,101.4,109.2);
  wall(1.7,101.4,109.2);wall(101.4,1.7,14,true);
  wall(109.2,1.7,6.46,true);wall(109.2,9.55,32,true);
  // Continue the north unpaid cross-passage to the lift, beside exit 3.
  const {x:lx,s:ls}=exit3;
  room(32,67.9,101.4,109.2);
  room(lx-1.7,67.9,109.2,ls-1.41);
  wall(101.4,32,67.9,true);wall(109.2,32,lx-1.7,true);
  wall(67.9,101.4,ls-1.41);wall(lx-1.7,109.2,ls-1.41);
  wall(ls-1.41,lx+1.35,67.9,true);
  for(const j of [-1,1])box(lx+j*1.29,ls-1.38,1.15,.94,.13,2.3,steel,metal,true);
  box(lx,ls-1.38,2.77,3.6,.25,1.1,panel);
  sign(lx,ls-1.53,2.53,2.62,.42,'3 出口　電梯','Exit 3   Lift');
  for(const xx of [29,53]){
    box(xx,105.2,2.56,.13,3.31,.5,dark);
    sign(xx+.07,105.2,2.56,3.29,.48,'↑ 4 出口　廁所','Exit 4    Toilets',right);
    sign(xx-.07,105.2,2.56,3.29,.48,'↑ 3 出口　電梯','Exit 3    Lift',left);
  }
  hanging(12.6,105.36,'↑ 4 出口　　廁所 →','Exit 4           Toilets',3.52,right);
  hanging(8,108.75,'廁所 Toilets','',2.22);
  hanging(16.9,102.47,'← 4 出口　廁所','Exit 4     Toilets',3.23);
  hanging(15.83,100.14,'↑ 1 出口','Exit 1',2.55,back);
  lightBox(6.96,101.55,3.21,back,true);lightBox(1.86,105.44,3.6,right);
  box(4.04,101.82,1.03,2.36,.695,2.06,0x929a9c,'stone',true);
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    box(3.09+.38*i,102.18,.2+j*.406,.366,.04,.387,0xf3f2ee);
    box(3.19+.38*i,102.22,.24+j*.406,.036,.04,.102,0x4d667b);
  }
  box(10.49,101.9,1,1.62,.82,2,0xb27e5a,'stone',true);
  for(let i=0;i<5;i++)for(let j=0;j<6;j++)
    box(9.93+.224*j,102.35,.82+i*.206,.156,.044,.164,[0xf2dba9,0xc44a42,0x246982][(i+j)%3],lit);
  for(const x of [10.1,10.59]){
    beam([x,108.82,0],[x,108.82,.86],.212,steel);
    beam([x,108.82,.85],[x,108.82,.869],.182,0x282c2d);
    box(x,108.609,.67,.187,.014,.196,x===10.1?red:0x57905a);
  }
  // A relief panel and the edge of the exit sign by the turn.
  sign(12.68,109.1,1.83,.82,.68,'出口 4','Exit',0,'#efdfc9','#1b3046');
  box(3.3,105.44,2.68,1.1,.14,.19,0x40282a,'metal');
  // Only the public approach and visible recesses. No invented cubicle layout.
  room(6.46,9.55,109.2,127,2.87,true);
  wall(9.55,109.2,127);wall(127,6.46,9.55,true);
  for(const s of [111.8,116.41,121.3,125.52])box(9.44,s,.38,.04,.48,.18,0xfff4c7,lit);
  box(9.45,120,1.07,.06,1.08,2.14,0xd7d3c8,'stone',true);
  box(9.406,120.39,.98,.05,.15,.041,steel,metal);
  function symbol(x,s,rotation,female){
    const map=m.texture('person-'+female,256,256,c=>{
      c.fillStyle='#eef2f4';c.fillRect(0,0,256,256);
      c.fillStyle=female?'#cf3755':'#1362b2';
      c.beginPath();c.arc(128,43,23,0,Math.PI*2);c.fill();
      c.fillRect(97,75,62,83);
      for(const i of [-1,1]){
        c.fillRect(119+i*18,148,18,84);
        c.save();c.translate(128+i*41,76);c.rotate(-i*(female?.36:.05));c.fillRect(-9,0,18,81);c.restore();
      }
      if(female){c.beginPath();c.moveTo(97,79);c.lineTo(70,174);c.lineTo(186,174);c.lineTo(159,79);c.fill();}
    });
    m.poster(x,s,1.61,.58,.62,map,rotation);
  }
  let a=109.2;
  for(const [s,title,ink] of [[113.63,'親子　♿','#175896'],[117.9,'女','#cb324e'],[125.46,'男','#175896']]){
    wall(6.46,a,s-.77);
    room(5.25,6.46,s-.77,s+.77,2.82);
    wall(5.25,s-.77,s+.77);
    for(const j of [s-.77,s+.77])wall(j,5.25,6.46,true);
    box(6.4,s,2.6,.28,1.61,.72,panel);
    box(5.84,s,2.74,.5,1.1,.079,0xffedc6,lit);
    for(const z of [s-1.19,s+1.18]){
      if(title.length===1)symbol(6.56,z,right,title==='女');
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
  fire(9.35,122.8,-1);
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
