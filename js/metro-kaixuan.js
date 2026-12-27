// Kaisyuan, R6. Reuse the public-walk axes, thresholds and three-sided
// vestibule. The higher B1 datum, fare gates, lifts and exit 2 are shared
// with the multi-exit navigator. s increases from exit 3 towards exit 1,
// r to the right while entering. The plan is schematic, not a survey.
// KRTC R6-406(1110815), original walk 68fdfe2f, times below.
import {stationWorld,exitOneLocal} from '../data/r6-public-walk.js';
import {kaixuanFlights} from './r6-treads.js?v=kai27k';
import {r6PublicFoyer} from './r6-station-scene.js?v=kai27k';

const PI=Math.PI,white=0xf3f0ea,steel=0xc2c2c0,black=0x29282a,grey=0x888a8d;
const marble=0x363537,silver=0xe2e3e3,light=0xfcffff;
export function kaixuanFit({plan,THREE,staticGroup,solid,canvas,sign,cube,round,materials,geometries,gates,service}){
  const B1=plan.nodes.base3.y,H=3.48;
  const a=stationWorld(0,0),b=stationWorld(1,0),yaw=-Math.atan2(b.z-a.z,b.x-a.x);
  const group=new THREE.Group();
  group.name='R6 凱旋站 3 號出口至 1 號出口公共穿堂';
  group.rotation.y=yaw;group.position.set(a.x,B1,a.z);staticGroup.add(group);
  const at=(s,r,h)=>({...stationWorld(s,r),y:B1+h});
  const box=(s,r,h,l,w,d,c,lit=false)=>solid(at(s,r,h),l,d,w,c,yaw,lit);
  function beam([s,r,y],[x,z,h],diam,c,shape=round,width=diam){
    const pitch=-Math.atan2(h-y,Math.hypot(s-x,r-z));
    const beta=yaw+Math.atan2(x-s,z-r);
    const p=at((x+s)/2,(z+r)/2,(y+h)/2),len=Math.hypot(h-y,x-s,z-r);
    if(shape===round)solid(p,diam,len,diam,c,beta,false,round,pitch+PI/2);
    else solid(p,width,diam,len,c,beta,false,cube,pitch);
  }
  const post=(s,r,y,d,h,c,lit=false)=>solid(at(s,r,y),d,h,d,c,yaw,lit,round);
  function letter(s,r,h,heading,w,d,text,sub='',bg='#222328',fg='#fff5c1'){
    sign(at(s,r,h),yaw+heading,w,d,text,sub,bg,fg);
  }

  // UVs stay aligned with the long corridor instead of cutting across
  // adjoining floor plates at every bend. Batch all faces by finish.
  const batches=new Map();
  function finish(key,width,height,paint){
    const m=canvas('R6/'+key,width,height,paint);
    m.side=THREE.DoubleSide;m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;
    m.toneMapped=false;
    return m;
  }
  function quad(mat,corners,uv){
    if(!batches.has(mat))batches.set(mat,{v:[],t:[]});
    const {v,t}=batches.get(mat);
    for(const i of [0,1,2,2,3,0]){v.push(...corners[i]);t.push(...uv[i]);}
  }
  function bake(){
    for(const [mat,{v,t}] of batches){
      const g=new THREE.BufferGeometry();geometries.add(g);
      g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(t,2));
      group.add(new THREE.Mesh(g,mat));
    }
  }
  function noise(c,size,seed){
    let s=seed;const rand=()=>((s=s*48271%2147483647)/2147483647);
    for(let j=0;j<28000;j++){
      c.fillStyle=j%3?'#23191510':'#ffffff24';
      c.fillRect(rand()*size,rand()*size,rand()*3+1,1.4);
    }
  }
  function paving(key,col,count){
    return finish(key,512,512,c=>{
      c.fillStyle='#858689';c.fillRect(0,0,512,512);
      for(let x=0;x<count;x++)for(let z=0;z<count;z++){
        const w=512/count;
        c.fillStyle=col;c.fillRect(x*w,z*w,w-1.7,w-1.7);
        c.fillStyle='rgba(104,92,80,'+((x*11+z*5)%7)/72+')';
        c.fillRect(x*w,z*w,w-1.7,w-1.7);
        c.fillStyle='#ffffff48';c.fillRect(x*w,z*w,w-1.7,1.35);
      }
      noise(c,512,127);
    });
  }
  const floor=paving('porcelain','#dbdadd',6),granite=paving('apron','#a9a8aa',2);
  const soffit=finish('white-panels',512,512,c=>{
    c.fillStyle='#898786';c.fillRect(0,0,512,512);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      c.fillStyle=['#dededc','#dadada','#d3d3d1','#d8d8d6'][(i+j*3)%4];
      c.fillRect(i*128+1,j*128+1,126.5,126.5);
    }
    c.fillStyle='#bbbcbf';c.fillRect(1,1,126,126);
    c.fillStyle='#88898f';for(let x=11;x<118;x+=5)c.fillRect(x,12,1.7,102);
  });
  const wallMat=finish('enamel',512,512,c=>{
    const g=c.createLinearGradient(0,0,0,512);
    for(const [stop,color] of [[0,'#b0aeac'],[.06,'#dedddc'],[.46,'#efeeeb'],[.73,'#e8e7e5'],[.735,'#a09c99'],[.74,'#383739'],[.97,'#323234'],[1,'#212022']])g.addColorStop(stop,color);
    c.fillStyle=g;c.fillRect(0,0,512,512);
    for(let j=0;j<3;j++){
      c.fillStyle='#828188';c.fillRect(171*j,0,1,512);
      c.fillStyle='#ffffff50';c.fillRect(171*j+1,0,1,512);
      const glow=c.createRadialGradient(171*j+49,91,2,171*j+49,91,35);
      glow.addColorStop(0,'#ffffffbf');glow.addColorStop(1,'#ffffff00');
      c.fillStyle=glow;c.fillRect(j*171,0,171,201);
    }
    // Glazed panels reflect the twin banks of lights (01:06, 02:29).
    // Keep the dark toe kick distinct from the charcoal dado.
    for(const y of [78,103,466]){
      for(let x=28;x<512;x+=128){
        const glow=c.createRadialGradient(x,y,0,x,y,24);
        glow.addColorStop(0,y===466?'#fff8':'#fff');
        glow.addColorStop(.3,'#fff5');glow.addColorStop(1,'#fff0');
        c.fillStyle=glow;c.save();c.translate(x,y);c.scale(1,.54);c.translate(-x,-y);
        c.fillRect(x-24,y-24,48,48);c.restore();
      }
    }
    c.fillStyle='#fafcff38';c.fillRect(0,374,512,2);
    c.fillStyle='#1f2024';c.fillRect(0,491,512,21);
    c.fillStyle='#ffffff33';c.fillRect(0,490,512,1);
  });
  const brush=finish('steel-lining',512,512,c=>{
    const g=c.createLinearGradient(0,0,0,512);
    for(const [p,v] of [[0,'#777777'],[.26,'#aaa8a7'],[.35,'#d2d2d2'],[.41,'#969491'],[.62,'#aaa7a4'],[.77,'#858489'],[1,'#555556']])g.addColorStop(p,v);
    c.fillStyle=g;c.fillRect(0,0,512,512);
    c.fillStyle='#303031';c.fillRect(0,0,2,512);
    c.fillStyle='#ffffff44';c.fillRect(2,0,3,512);
    // Reflected pin lights on the brushed partition, 00:20–00:46.
    for(const h of [85,138,192]){
      const band=c.createLinearGradient(0,h-19,0,h+19);
      band.addColorStop(0,'#fff0');band.addColorStop(.5,'#fff7');band.addColorStop(1,'#fff0');
      c.fillStyle=band;c.fillRect(0,h-19,512,38);
      c.fillStyle='#fff8';c.fillRect(137,h-1,136,3);
    }
    for(let i=0;i<512;i+=3){
      c.fillStyle=i%2?'#ffffff17':'#12121210';c.fillRect(0,i,512,1);
    }
  });
  const darkInlay=finish('entrance-marble',512,512,c=>{
    const g=c.createLinearGradient(0,0,0,512);
    for(const [p,v] of [[0,'#44484b'],[.24,'#38383b'],[.4,'#626066'],[.52,'#3c3939'],[.93,'#2f3035'],[1,'#222327']])g.addColorStop(p,v);
    c.fillStyle=g;c.fillRect(0,0,512,512);
    for(const i of [0,256]){
      c.fillStyle='#d7d3ce';c.fillRect(i,0,1.8,512);
      const haze=c.createRadialGradient(i+96,126,1,i+96,126,60);
      haze.addColorStop(0,'#fff');haze.addColorStop(.16,'#e4e1da77');haze.addColorStop(1,'#bdbcd800');
      c.fillStyle=haze;c.fillRect(i+30,58,132,130);
    }
    noise(c,512,5657);
  });
  const slopeCeiling=finish('ramp-soffit',512,512,c=>{
    const g=c.createLinearGradient(0,0,0,512);
    for(const [p,v] of [[0,'#85847f'],[.5,'#cfcdc7'],[1,'#b8b7b1']])g.addColorStop(p,v);
    c.fillStyle=g;c.fillRect(0,0,512,512);
    for(let y=0;y<512;y+=128){
      c.fillStyle='#777673';c.fillRect(0,y,512,3);
      c.fillStyle='#fff4';c.fillRect(0,y+3,512,3);
    }
    for(const x of [62,218,354,449]){
      const glow=c.createRadialGradient(x,267,7,x,267,56);
      glow.addColorStop(0,'#fff');glow.addColorStop(.21,'#fffd');glow.addColorStop(1,'#fff0');
      c.fillStyle=glow;c.fillRect(x-60,205,120,120);
    }
  });
  // 03:39. A distinct, darker stone finish inside the vestibule.
  const foyerStone=finish('foyer-stone',512,512,c=>{
    c.fillStyle='#555455';c.fillRect(0,0,512,512);
    for(const [x,y] of [[61,319],[266,57],[407,305]]){
      const g=c.createRadialGradient(x,y,0,x,y,120);
      g.addColorStop(0,'#fffc');g.addColorStop(.14,'#fff4');g.addColorStop(1,'#fff0');
      c.fillStyle=g;c.fillRect(0,0,512,512);
    }
    noise(c,512,757);
  });
  const glass=new THREE.MeshBasicMaterial({color:0x86a9ae,transparent:true,opacity:.23,side:THREE.DoubleSide,depthWrite:false});
  materials.add(glass);
  const unit=[[0,0],[1,0],[1,1],[0,1]];
  function deck(s,t,r,z,h=0,mat=floor){
    const p=[[s,h,r],[t,h,r],[t,h,z],[s,h,z]];
    quad(mat,p,p.map(([x,,w])=>[x/2.4,w/2.4]));
  }
  function wall(s,t,r,z){
    const len=Math.hypot(t-s,z-r),x=(s+t)/2,y=(r+z)/2;
    quad(wallMat,[[s,0,r],[t,0,z],[t,H,z],[s,H,r]],[[0,0],[len/H,0],[len/H,1],[0,1]]);
    box(x,y,.016,Math.abs(t-s)+.18,Math.abs(z-r)+.18,.031,marble);
    box(x,y,H-.034,Math.abs(t-s)+.07,Math.abs(z-r)+.07,.067,grey);
  }
  const side=(l,u,x)=>wall(l,u,x,x),end=(x,l,u)=>wall(x,x,l,u);
  function strip(x,z,h,w,d){
    box(x,z,h,w,d,.056,steel);
    box(x,z,h-.039,w-.035,d-.035,.032,light,true);
  }
  function dots(x,z,h){post(x,z,h,.216,.05,grey);post(x,z,h-.034,.157,.024,light,true);}
  function lightGrid(start,stop,min,max,spacing=3.2){
    for(let x=start;x<=stop;x+=spacing){
      for(let z=min;z<=max;z+=2.68){
        strip(x,z,H-.05,1.41,.32);
        if(x+1.55<stop)dots(x+1.58,z,H-.035);
      }
    }
  }
  function crossing(x,z,wide){
    for(const j of [-1,0,1])for(let i=-4;i<=4;i++){
      if(j!==0&&(i%2||Math.abs(i)===4))continue;
      const r=z+j*(wide?.8:.4);
      box(x+i*.4,r,.004,.389,.389,.008,0xb5b2b6);
    }
  }
  function board(s,r,text,reverse,w=3.26,rot=-PI/2){
    const cross=rot===0||rot===PI;
    box(s,r,2.87,cross?w:.095,cross?.095:w,.464,black);
    for(const i of [-1,1])post(s+(cross?i*w*.36:0),r+(cross?0:i*w*.36),3.265,.032,.43,steel);
    const face=(turn,msg)=>letter(s+.051*Math.sin(turn),r+.051*Math.cos(turn),2.87,turn,w-.018,.446,msg);
    face(rot,text);face(rot+PI,reverse);
  }
  function poster(s,r,w,h,mat,front=-1,y=1.74){
    box(s,r,y,w+.12,.075,h+.12,steel);
    const z=r+.042*front;
    quad(mat,[[s-front*w/2,y-h/2,z],[s+front*w/2,y-h/2,z],[s+front*w/2,y+h/2,z],[s-front*w/2,y+h/2,z]],unit);
  }
  function colours(c,paint){
    c.fillStyle=paint;c.fillRect(0,0,1024,512);
  }
  const diagram=finish('map',1024,512,c=>{
    colours(c,'#f8f8f3');c.fillStyle='#f3dd53';c.fillRect(0,0,240,512);c.fillRect(804,0,220,512);
    c.fillStyle='#242329';c.font='bold 55px sans-serif';c.fillText('出口 1・2',12,78);c.fillText('出口 3',831,78);
    c.font='bold 29px sans-serif';c.fillText('凱旋站  R6',443,56);
    c.strokeStyle='#cad1ce';c.lineWidth=8;
    for(let j=0;j<8;j++){
      c.beginPath();c.moveTo(249,102+j*47);c.lineTo(792,153+j*47);c.stroke();
      c.beginPath();c.moveTo(259+j*60,71);c.lineTo(343+j*60,474);c.stroke();
    }
    c.fillStyle='#c9e2ce';c.fillRect(430,227,190,65);
    c.fillStyle='#c9475b';c.fillRect(424,262,230,12);
  });
  const sea=finish('waterfront',1024,512,c=>{
    const g=c.createLinearGradient(0,0,0,512);
    for(const [p,v] of [[0,'#638ab6'],[.38,'#e4e1d0'],[.42,'#bdc9c9'],[1,'#47779b']])g.addColorStop(p,v);
    colours(c,g);c.fillStyle='#486676';c.beginPath();c.moveTo(0,256);
    for(let i=0;i<1030;i+=7)c.lineTo(i,217+Math.sin(i*.032)*15+Math.sin(i*.063)*8+Math.cos(i*.014)*17);
    c.lineTo(1024,256);c.fill();
    for(let i=0;i<62;i++){c.fillStyle=i%2?'#eae6d0':'#93a0a5';c.fillRect(292+6*i,243+Math.sin(i)*3,7,-15-Math.cos(i*.8)*12);}
    for(let i=0;i<228;i++){c.fillStyle='#f9fbfc6a';c.fillRect(i*113%1003,258+i*29%234,5+i%23,1);}
    c.fillStyle='#e5e4de';c.beginPath();c.arc(554,342,111,0,2*PI);c.fill();
    c.fillStyle='#417190';c.font='bold 34px sans-serif';c.fillText('高雄港',505,345);
  });
  const sunset=finish('sunset',1024,512,c=>{
    const g=c.createLinearGradient(0,0,0,512);
    for(const [p,v] of [[0,'#516075'],[.39,'#ffb764'],[.53,'#dd753f'],[1,'#3f3b4d']])g.addColorStop(p,v);
    colours(c,g);c.fillStyle='#fff4b5';c.beginPath();c.arc(618,254,28,0,2*PI);c.fill();
    for(let i=0;i<15;i++){c.fillStyle='#fdb6648f';c.fillRect(406+13*i,285+i*8,324-21*i,3);}
    c.fillStyle='#3c3b43';
    for(let i=0;i<8;i++)c.fillRect(i*154%1003,460,218,-82-(i*11%82));
  });
  const snacks=finish('cabinet',512,512,c=>{
    c.fillStyle='#fffcf0';c.fillRect(0,0,512,512);
    const colors=['#a6cfdb','#c44136','#fdc854','#587361','#ed9c4a','#8d8e93'];
    for(let j=0;j<4;j++){
      c.fillStyle='#aea8a4';c.fillRect(0,j*128+108,512,14);
      for(let i=0;i<8;i++){
        c.fillStyle=colors[(j*7+i*11)%6];c.fillRect(i*64+8,j*128+23,45,82);
        c.fillStyle='#fbfbda';c.fillRect(i*64+12,j*128+49,37,28);
        c.fillStyle='#b4aea0';c.fillRect(i*64+19,j*128+9,23,14);
      }
    }
  });
  // Local S-facing graphics. The two opposite faces must not mirror text.
  function front(mat,s,r,y,w,h,dir=1){
    const l=r+dir*w/2,u=r-dir*w/2;
    quad(mat,[[s,y-h/2,l],[s,y-h/2,u],[s,y+h/2,u],[s,y+h/2,l]],unit);
  }
  const display=finish('info-display',256,512,c=>{
    colours(c,'#374e98');c.fillStyle='#fff';c.textAlign='center';c.font='bold 42px sans-serif';
    c.fillText('沖洗照片',128,58);
    for(let i=0;i<6;i++){
      c.fillStyle='#f1f3ff';c.fillRect(14,78+i*69,228,57);
      for(let j=0;j<5;j++){
        c.fillStyle=['#bebde7','#758ab2','#d7bed3','#9194b5'][(i+j)%4];
        c.fillRect(20+j*44,82+i*69,37,37);
      }
    }
  });
  // 01:25–01:35. Charging console, red dispenser, then the recessed
  // photo booth with blue price board, lit alcove and folded curtain.
  function photoKiosk(){
    box(38.43,-3.49,.044,.71,.52,.08,white);
    box(38.43,-3.56,1.075,.57,.265,2.04,silver);
    box(38.43,-3.41,1.56,.414,.036,.75,0x8bbedf,true);
    for(let i=0;i<5;i++)for(let x of [38.31,38.55]){
      box(x,-3.409,1.04-i*.078,.184,.04,.041,0x83909f);
      box(x+.069,-3.38,1.04-i*.078,.028,.016,.018,0x98cffe,true);
    }
    letter(38.43,-3.389,.537,0,.43,.211,'行動電源','租借站','#eeeeed','#486985');
    const mid=42.24;
    for(const h of [.079,2.246])box(mid,-3.05,h,1.83,1.33,.119,white);
    for(const [x,w] of [[41.666,.681],[42.971,.368]]){
      box(x,-3.05,1.16,w,1.33,2.173,white);
      for(let j=0;j<4;j++)box(x,-2.379,.253+.046*j,w*.38,.007,.013,steel);
    }
    box(mid,-3.634,1.141,1.68,.132,2.115,0xbccaf8,true);
    box(mid+.143,-3.14,2.171,.49,.76,.032,0xe3f2ff,true);
    for(let j=0;j<8;j++)box(42.5+j*.04,-2.486+.045*(j%2),1.32,.056,.074,1.74,j%2?0x6c739a:0x8793b5);
    box(41.67,-2.359,.638,.35,.04,.132,grey);
    box(41.74,-2.327,.638,.131,.033,.045,black);
    poster(41.667,-2.37,.55,1.341,display,1,1.508);
    letter(42.958,-2.377,1.988,0,.351,.16,'快照','','#414f96','#fff');
    letter(41.311,-3.05,1.715,-PI/2,1.038,.312,'證件快照','ID Photo','#f4f4f6','#343268');
    for(let i=0;i<7;i++)box(40,-3.69,.14+i*.055,1.25,.011,.017,grey);
    for(const x of [39.37,40.63])box(x,-2.899,1.13,.052,.046,2.195,0xd3b585);
    box(40,-2.89,.124,1.28,.05,.128,silver);
    box(40.44,-2.815,.647,.117,.022,.12,steel);
    letter(39.343,-3.30,1.967,-PI/2,.672,.147,'冷飲','','#91202a','#ffffff');
    front(snacks,39.345,-3.30,.396,.727,.36,-1);
  }
  function vending(s,r,ink,banner){
    box(s,r,1.11,1.3,.76,2.22,ink);
    poster(s,r+.384,1.074,1.01,snacks,1,1.46);
    box(s+.3,r+.41,.625,.47,.085,.22,black);
    box(s+.2,r+.46,.63,.18,.033,.055,0x9fce8b,true);
    box(s,r+.39,.275,.73,.065,.207,grey);
    letter(s,r+.432,2.092,0,1.06,.194,banner,'','#fafaf4','#434755');
  }
  function plaque(s,r,text){
    const d=r>0?-1:1;
    letter(s,r+.016*d,.64,d<0?PI:0,.72,.178,text,'','#f8fff6','#26724a');
  }
  function alarm(s,r){
    const d=r>0?-1:1;
    box(s,r,1.08,.78,.091,2.16,steel);
    for(const x of [-.23,.23])box(s+x,r+d*.06,1.73,.087,.061,.098,0xb11e21,true);
    box(s,r+d*.058,1.22,.36,.035,.238,grey);
  }
  // 01:00–02:05. A stone apron, square porcelain tiles and inlaid grey
  // motifs. Looking in from exit 3, the vending recess is on the LEFT.
  function passage(){
    deck(16.55,22,-3.75,4.32,0,granite);deck(22,66,-3.75,4.32);
    deck(16.55,66,-3.75,4.32,H,soffit);
    side(16.55,66,-3.75);side(16.55,144.2,4.32);
    box(22,.26,.004,.17,8,.008,marble);
    for(let s=27;s<67;s+=10.4)crossing(s,.4,true);
    for(let s=18;s<66;s+=2.04){
      for(const r of [-2.7,2.98])dots(s,r,H-.033);
      // Twin light rows cross the passage. The circular spots flank them.
      for(const r of [-.95,1.32])strip(s,r,H-.04,.272,1.844);
    }
    box(20,.264,.013,.12,8,.018,silver);
    // Exit 3, 01:06–01:12: the wall map precedes the first double door.
    const wallPlan=finish('route-panel',1024,256,c=>{
      colours(c,'#f8f8f5');c.fillStyle='#575759';c.fillRect(0,0,1024,10);
      c.font='bold 18px sans-serif';c.fillText('凱旋站  Kaisyuan',15,39);
      for(let i=0;i<28;i++){
        c.beginPath();c.moveTo(i*24,46);c.lineTo(i*24-112,256);
        c.moveTo(0,48+i*8);c.lineTo(581,104+i*8);c.strokeStyle='#d1d2d0';c.stroke();
      }
      c.fillStyle='#cee4d2';c.fillRect(141,139,241,41);c.fillStyle='#d3dfea';c.fillRect(71,52,93,113);
      for(const [x,y,dx,dy,n,color] of [[784,24,0,10,22,'#cc6670'],[649,128,22,0,16,'#d09354']]){
        for(let j=0;j<n;j++){
          const u=x+j*dx,v=y+j*dy;c.fillStyle=color;
          c.fillRect(u-2,v-2,dx+4,dy+4);c.fillStyle='#fff';c.fillRect(u-1,v-1,2,2);
          c.fillStyle='#999';c.fillRect(u+5,v+4,dx?2:27,dx?18:2);
        }
      }
    });
    poster(25.79,-3.695,6.33,1.53,wallPlan,1,1.685);
    const retreat=finish('floor-arrow',512,128,c=>{
      colours(c,'#266a51');c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(3,3,506,122);
      c.fillStyle='#fff';c.font='bold 65px sans-serif';c.fillText('← ← ←  出口',19,83,476);
    });
    for(const s of [29,39.4,49.8,60.2]){
      quad(retreat,[[s-.82,.012,.593],[s+.82,.012,.593],[s+.82,.012,.207],[s-.82,.012,.207]],unit);
    }
    for(let s=24;s<65;s+=10)for(const r of [-3.75,4.32])plaque(s,r,'出口  ↔');
    for(const s of [26,57])alarm(s,4.32);
    for(const s of [31,46,48]){
      box(s,-3.674,1.11,1.86,.086,2.22,0xe4e0d9);
      box(s,-3.617,1.075,.02,.022,2.15,grey);
      box(s-.11,-3.596,1.05,.076,.052,.11,marble);
    }
    for(const s of [33,51]){
      box(s,-3.26,.42,2.14,.45,.132,steel);
      for(const x of [s-.74,s+.74])post(x,-3.22,.211,.082,.422,grey);
    }
    vending(40,-3.30,0xa6333d,'飲料');vending(56,-3.30,0xedeee5,'冷飲');
    photoKiosk();
    box(58,-3.684,1.22,2.44,.081,2.44,steel);
    for(let i=0;i<23;i++)box(58,-3.63,.12+i*.1,2.42,.062,.027,grey);
    for(const s of [61,61.74,62.48]){
      box(s,-3.495,1.39,.708,.491,1.09,steel);box(s,-3.22,1.39,.417,.119,.602,0x3c577d);
      box(s-.125,-3.146,1.41,.082,.067,.421,black);
    }
    poster(62,4.252,3.34,1.58,diagram);
    board(64,.48,'← 售票   月台 ↑    廁所 ↑','↑ 3 號出口  時代大道',3.7);
  }
  function rail(s,t,r){
    for(let i=s;i<t;i+=2.16){
      const u=Math.min(i+2.16,t);
      box(i,r,.535,.081, .107,1.07,steel);
      quad(glass,[[i,.12,r],[u,.12,r],[u,.95,r],[i,.95,r]],unit);
    }
    box((s+t)/2,r,.114,t-s,.065,.111,steel);
    box((s+t)/2,r,.036,t-s,.201,.068,0x666465);
    box((s+t)/2,r,.154,t-s,.073,.023,silver);
    box((s+t)/2,r,.986,t-s,.114,.033,0x565658);
    box((s+t)/2,r,1.058,t-s,.096,.009,0xf1f1ec,true);
    beam([s,r,1.028],[t,r,1.028],.107,steel);
    box((s+t)/2,r,.958,t-s,.068,.055,grey);
  }
  function counter(s,r,toward){
    box(s,r,1.16,.671,5.84,2.32,steel);
    for(const j of [-2,-1,0,1,2]){
      box(s+toward*.375,r+j,1.15,.101,.916,1.58,grey);
      box(s+toward*.451,r+j,1.36,.072,.593,.411,0x375789,true);
      box(s+toward*.471,r+j,.89,.102,.637,.15,black);
      box(s+toward*.471,r+j,1.78,.129,.672,.119,0xfefff8,true);
    }
    letter(s+toward*.411,r,2.11,toward*PI/2,4.4,.342,'售票及加值   Tickets','','#468aa3','#fff');
  }
  // 02:05–03:20. Restore sightlines across both gate banks and the island.
  // The rail, not the wall of an extruded path, bounds the unpaid passage.
  function concourse(){
    // Floor openings follow both B2 stair shafts. No floor at their lips.
    deck(66,151.8,-17.2,4.32,H,soffit);
    deck(66,151.8,-17.2,-11);deck(66,151.8,-5,-.55,0,granite);deck(66,151.8,-.55,4.32);
    for(const [x,y] of [[66,79],[94,122],[137,151.8]])deck(x,y,-11,-5,0,granite);
    side(66,151.8,-17.2);
    end(66,-17.2,-3.75);end(151.8,-17.2,-11.05);end(151.8,-4.95,4.32);
    side(151.8,155,-11.05);side(151.8,155,-4.95);
    deck(151.8,155,-11.05,-4.95);deck(151.8,155,-11.05,-4.95,H,soffit);
    for(const s of [66,73,140,148])deck(s,s+1.48,-5,4.32,.008,granite);
    for(const s of [67,86,100,124,146])crossing(s+.4,2,false);
    for(const r of [-16.02,3.15])for(let s=67;s<152;s+=2.22)dots(s,r,H-.035);
    for(let r=-14;r<3;r+=3.2)for(let s=67;s<152;s+=3.4)strip(s,r,H-.038,3.34,.239);
    for(const s of [77,98,118,139]){
      for(const r of [-16.55,-2.16]){
        box(s,r,H/2,.85,.85,H,white);
        box(s,r,.457,.891,.891,.918,marble);box(s,r,H-.17,.965,.965,.341,steel);
      }
    }
    counter(66.43,-10.89,1);counter(151.36,-1.05,-1);
    // Continue the paid boundary on either side of the live shutters.
    rail(72.25,144.275,-.55);
    for(const s of [72.25,144.275])for(const [a,b] of [[-5.02,-.55],[-17.2,-10.98]]){
      for(let z=a;z<b;z+=1.74)box(s,z,.51,.078,.078,1.02,steel);
      quad(glass,[[s,.14,a],[s,.14,b],[s,.949,b],[s,.949,a]],unit);
      box(s,(a+b)/2,.12,.092,b-a,.132,steel);
      box(s,(a+b)/2,.986,.106,b-a,.091,steel);
    }
    // B1 access turns onto each landing from the track-side aisle.
    // Recess the glass as well as its handrail at the turn.
    for(const s of [79,122]){
      rail(s+(s===79?1.14:0),s+15-(s===122?1.14:0),-11);
      rail(s,s+15,-5);
      deck(s===79?s:s+13.86,s===79?s+1.14:s+15,-11,-9.59,0,granite);
    }
    letter(67,4.285,1.94,PI,.86,.88,'3','','#e5c54c','#302b32');
    poster(72.4,4.235,3.62,1.82,diagram);
    poster(81,4.235,6.34,1.91,diagram);
    // The wrap seen at 02:42–02:53 goes from sunset via a green
    // railcar to the bay. Use the original two views either side of it.
    const railcar=finish('harbour-train',768,512,c=>{
      const sky=c.createLinearGradient(0,0,0,512);
      sky.addColorStop(0,'#92a2c3');sky.addColorStop(.52,'#d2d9df');sky.addColorStop(.54,'#506b54');sky.addColorStop(1,'#44413f');
      colours(c,sky);c.fillStyle='#777';
      for(const x of [181,564])c.fillRect(x,40,6,288);
      for(const y of [72,121,167])c.fillRect(0,y,768,2);
      c.fillStyle='#6e9466';c.fillRect(0,231,768,178);
      c.fillStyle='#e3ddbc';c.fillRect(0,243,768,119);
      for(let i=0;i<12;i++){
        const x=9+i*64;c.fillStyle='#3c4c49';c.fillRect(x,255,47,66);
        c.fillStyle='#7b9292';c.fillRect(x+3,258,41,53);
        if(i%4===0){c.fillStyle='#9b9c89';c.fillRect(x,324,45,85);}
        c.fillStyle='#232425';c.fillRect(x,409,43,22);
      }
      c.fillStyle='#aaa28b';for(let y of [439,466])c.fillRect(0,y,768,4);
      noise(c,512,300);
    });
    poster(105.94,4.235,6.34,2.79,sunset);
    poster(111.20,4.235,4.08,2.79,railcar);
    poster(116.45,4.235,6.34,2.79,sea);
    poster(135,4.235,6.66,1.94,sea);
    for(const s of [76,87,99,120,131,142])plaque(s,4.32,'出口  ↔');
    // The cabinets further into the gallery are narrow flush call points,
    // unlike the full-height fire box in the first passage (02:42, 03:04).
    for(const s of [92,127]){
      box(s,4.278,1.46,.876,.076,.218,steel);
      for(const i of [-1,1]){
        box(s+i*.246,4.234,1.47,.117,.065,.148,marble);
        box(s+i*.246,4.18,1.47,.097,.058,.118,0xc52736,true);
      }
    }
    for(const s of [86.24,132.14]){
      // White header with compact WC arrow above the free passage.
      box(s,1.892,3.223,.457,4.845,.507,white);
      letter(s-.235,3.65,3.13,-PI/2,.893,.321,'↑ 廁所','','#fff','#303239');
      box(s,1.892,2.962,.461,4.845,.028,steel);
    }
    deck(74.5,147,4.014,4.32,.014,darkInlay);
    for(let i=0;i<8;i++)box(139+i*.37,4.125,.47,.369,.385,.085,steel);
    board(79,2.14,'↑ 1、2 出口　廁所','↑ 3 出口');
    poster(116,-17.14,4.9,1.62,diagram,1);
    poster(122,-17.14,5.39,1.84,sunset,1);
    poster(132,-17.14,6.65,1.74,sea,1);
    board(123,-4.21,'↑ 1、2 出口  電梯','↑ 3 出口',3.87);
    board(113,2.14,'↑ 1、2 出口　廁所','↑ 3 出口');
    board(141,2.14,'← 2 出口　1 出口、廁所 →','↑ 3 出口',3.68);
    board(149.55,-8,'↑ 2 出口　電梯 ↑','↑ 1、3 出口',3.77);
    letter(151.555,3.46,1.99,-PI/2,.79,.85,'1','','#f8da52','#262333');
  }
  // 03:21–03:40. Turn right away from the gates into the exit-1 forecourt.
  // The camera then looks at the vending recess, toward the escalators
  // and back toward the WC. Its successive pans aren't extra path bends.
  function vestibule(){
    deck(144.2,151.8,4.32,10.033,0,granite);deck(144.2,151.8,4.32,10.033,H,soffit);
    end(144.2,4.32,10.033);end(151.8,4.32,10.033);
    for(const s of [145,147.8,150.6])for(const r of [5.5,8.22])strip(s,r,H-.055,.33,1.32);
    // 03:26. A wood-trimmed, multi-shelf machine, followed by a white
    // dispenser. Keep both in the recess and clear of the public turn.
    const shelves=finish('packet-rows',512,512,c=>{
      colours(c,'#785744');
      for(let j=0;j<7;j++)for(let i=0;i<7;i++){
        const x=i*72+3,y=j*73;
        c.fillStyle='#493732';c.fillRect(x,y,72,63);
        c.fillStyle=['#f6deb8','#eee0d6','#f8f2db','#fce2bf','#e0e8ed'][(i*4+j*3)%5];
        c.beginPath();c.moveTo(x+6,y+5);c.lineTo(x+55,y+6);c.lineTo(x+67,y+62);c.lineTo(x+16,y+62);c.fill();
        c.fillStyle=['#ab8376','#b091a3','#9db5b3','#dfb585'][(i+j)%4];
        c.fillRect(x+17,y+29,36,21);
        c.fillStyle='#faf6ed';c.fillRect(x+4,y+65,63,8);
      }
    });
    const flower=finish('enamel-pattern',256,256,c=>{
      colours(c,'#eef2ee');c.fillStyle='#ac202b';
      for(const [x,z] of [[9,41],[185,215],[251,47],[33,191]]){
        for(let j=0;j<5;j++){
          const t=j*PI*.4;c.beginPath();c.arc(x+18*Math.cos(t),z+18*Math.sin(t),20,0,PI*2);c.fill();
        }
      }
    });
    for(const z of [6.26,7.84]){
      const wood=z===6.26,x=145.352;
      box(144.774,z,1.09,1.087,1.432,2.09,wood?0xbd975a:white);
      for(const r of [z-.62,z+.62])post(145.19,r,.04,.105,.08,grey);
      if(wood){
        front(shelves,x,z+.185,1.304,1.003,1.472);
        box(x,z-.502,1.31,.049,.306,1.457,0x846640);
        box(x+.032,z-.502,1.677,.027,.24,.404,0x432b6a);
        box(x+.055,z-.502,1.677,.027,.21,.343,0xdacef1,true);
        box(x+.047,z-.502,1.063,.059,.213,.15,black);
        box(x+.085,z-.502,1.058,.013,.154,.026,0xbde4bd,true);
        box(x,z+.185,.327,.03,.954,.362,0x977246);
        box(x+.02,z+.185,.327,.03,.892,.311,0xc29c62);
        letter(x+.048,z-.504,.42,PI/2,.314,.175,'退貨箱','RETURNS','#f0e9d7','#40362c');
      }else{
        front(flower,x,z,1.096,1.42,2.061);
        poster(144.774,z+.721,1.069,2.062,flower,1,1.096);
        box(x,z+.253,1.302,.057,.649,1.13,0xbab8ac);
        box(x+.042,z+.253,1.302,.039,.587,1.052,0xe6edf0,true);
        for(let i=0;i<4;i++){
          box(x+.075,z+.253,.797+i*.256,.056,.578,.033,white,true);
          for(const j of [-1,0,1])box(x+.084,z+.253+j*.145,.901+i*.256,.084,.092,.147,0xbbd6cc);
        }
        box(x+.046,z-.314,1.584,.07,.37,.489,0x343347);
        box(x+.091,z-.314,1.582,.039,.322,.441,0xb4d2e6,true);
        box(x+.051,z-.314,1.144,.093,.235,.149,black);
        box(x+.041,z+.253,.405,.058,.526,.198,0x9b2730);
      }
    }
    // 03:35–03:40. The red panel beside the bins is the *side* of
    // the dispenser. Its product window faces the exit stairs.
    for(const z of [16.36,17.114]){
      const x=142.35;
      box(x,z,1.042,.055,.713,2.015,steel);
      front(snacks,x+.032,z,1.513,.627,.924);
      box(x+.068,z,.433,.058,.45,.143,0x514f54);
      box(x+.053,z-.129,.88,.058,.248,.231,0x404246);
      box(x+.089,z-.129,.924,.02,.168,.043,0xc1d9ec,true);
      for(let k=0;k<5;k++)box(x+.036,z,.113+.021*k,.035,.58,.01,grey);
    }
    box(141.99,17.114,1.06,.69,.736,2.12,steel);
    const sideArt=finish('red-panel',256,512,c=>{
      colours(c,'#a3212c');c.fillStyle='#f4ca68';c.font='bold 69px sans-serif';c.textAlign='center';
      c.fillText('飲料',128,132);
      for(let i=0;i<3;i++){
        const x=48+74*i,y=242+(i%2)*93;
        c.fillStyle=['#e29c4f','#8aaf97','#eed78b'][i];
        c.strokeStyle='#faf7ef';c.lineWidth=4;c.fillRect(x-28,y-58,56,116);c.strokeRect(x-28,y-58,56,116);
        c.fillStyle='#fff';c.fillRect(x-23,y-5,46,33);
      }
    });
    poster(141.905,16.005,.77,1.971,sideArt,-1,1.06);
    box(148,9.923,.016,7.7,.175,.021,marble);
    for(const z of [9.3,9.39,9.48])box(148,z,.014,7.61,.042,.024,steel);
    board(148.62,9.45,'← 出口 1     廁所 →','出口 2、3 ↑',3.41,PI);
    deck(139.5,167.38,10.033,17.58);
    deck(139.5,167.38,10.033,17.58,H,soffit);
    lightGrid(141,166,11.14,16.55);
    side(139.5,144.2,10.033);side(151.8,167.38,10.033);
    side(139.5,157.23,17.58);side(160.77,167.38,17.58);
    end(139.5,10.033,12.08);end(139.5,15.30,17.58);
    poster(146.82,17.521,5.63,1.69,sea);
    plaque(146.8,17.58,'← 出口 1');
    alarm(152.49,17.58);
    letter(163,10.07,1.82,0,3.83,.682,'← 電梯  經 2 號口通道');
    board(163.44,13.53,'↑ 1 出口  前鎮之星','↑ 廁所　出口 2、3');
    // Paired wayfinding bands between the public hall and exit-1 lobby.
    const directions=finish('wc-directions',512,256,c=>{
      c.fillStyle='#edd95c';c.fillRect(0,0,512,256);
      c.fillStyle='#473e30';c.font='bold 56px sans-serif';c.fillText('←  出口 1',22,91);c.fillText('廁所  →',216,201);
    });
    const band=(s,r,dir,w,h)=>quad(directions,[[s+dir*w/2,.015,r-dir*h/2],[s-dir*w/2,.015,r-dir*h/2],[s-dir*w/2,.015,r+dir*h/2],[s+dir*w/2,.015,r+dir*h/2]],unit);
    band(148.55,8.42,1,1.72,.88);
    // Keep the historical, articulated vestibule in its original frame.
    // It stops behind the visible door reveals, without modelling cubicles.
    const signMaterials=new Map();
    const groupFloor=(s,t,r,z)=>box((s+t)/2,(r+z)/2,-.037,t-s,z-r,.074,0x666666);
    r6PublicFoyer({box:(s,r,h,l,w,d,c)=>box(s,r,h,l,w,d,c),
      rod:(a,b,radius,c)=>beam([a[0],a[2],a[1]],[b[0],b[2],b[1]],radius*2,c),
      floor:groupFloor,wall:side,endWall:end,ceiling:(s,t,r,z)=>deck(s,t,r,z,H,soffit),group,signMaterials,B1:0});
    group.children.forEach(m=>geometries.add(m.geometry));
    for(const m of signMaterials.values())materials.add(m);
    deck(138.54,142.425,12.087,15.29,.025,foyerStone);
    // Brushed silver inserts directly beside the painted WC pictograms.
    // Stop at the threshold: no unseen cubicle layout is inferred here.
    for(const dir of [-1,1]){
      const r=13.69+dir*1.61,s=dir===1?141.462:142.093;
      box(s,r-dir*.039,1.336,.316,.052,1.588,0xb0b5b7);
      box(s,r-dir*.135,.827,.323,.268,.16,steel);
      box(s,r-dir*.165,.906,.251,.182,.019,0x77767a);
      post(s+.074,r-dir*.151,.953,.037,.124,silver);
    }
    for(const [i,z] of [15.82,15.43].entries()){
      const x=141.94;
      post(x,z,.721,.344,.047,silver);post(x,z,.746,.29,.011,black);
      post(x,z,.046,.344,.055,grey);
      letter(x+.18,z,.412,PI/2,.196,.279,i?'回收':'一般','',i?'#454743':'#9f2836','#fff');
    }
    for(const s of [140.66,141.45,142.24])box(s,13.69,.027,.009,3.15,.004,0x555353);
    for(const r of [12.89,13.68,14.47])box(140.32,r,.027,4.11,.011,.004,0x585757);
    for(const r of [12.71,14.67])post(142.49,r,3.258,.026,.444,steel);
    box(142.461,13.69,2.868,.081,2.32,.367,steel);
    letter(142.51,13.69,2.868,PI/2,2.27,.352,'廁所  Toilets','','#f5f5ec','#28354a');
    box(138.45,13.69,3.415,.19,3.34,.137,white);
    for(const r of [12.08,15.3])box(140,r,3.415,3.19,.18,.137,white);
    for(const r of [12.53,14.59])dots(140.8,r,H-.032);
    // Recess at the back of the locker bank keeps the original capacity model.
    deck(157.23,160.77,17.58,21.32);deck(157.23,160.77,17.58,21.32,H,soffit);
    for(const x of [157.23,160.77])end(x,17.58,21.32);
    side(157.23,160.77,21.32);strip(159,19.3,H-.038,1.35,.34);
  }
  // Retain the transverse connection and the separate B1 lift approach.
  function access(){
    deck(155,208,-11.05,-4.95);deck(155,208,-11.05,-4.95,H,soffit);
    side(155,178.23,-11.05);side(181.77,202,-11.05);side(155,179.82,-4.95);side(186.64,208,-4.95);
    deck(178.23,181.77,-16.33,-11.05);deck(178.23,181.77,-16.33,-11.05,H,soffit);
    for(const x of [178.23,181.77])end(x,-16.33,-11.05);
    side(178.23,181.77,-16.33);strip(180,-14.1,H-.038,1.25,.27);
    deck(202,208,-33,-11.05);deck(202,208,-33,-11.05,H,soffit);
    end(202,-33,-11.05);end(208,-33,-4.95);
    for(const s of [202.85,207.15])side(s-.86,s+.86,-33);
    lightGrid(154,207,-9.4,-6.6);
    for(let z=-31;z<-11;z+=2.7)strip(205,z,H-.037,.34,1.81);
    poster(168,-5.01,4,1.73,diagram);
    board(174,-8,'↑ 出口 2　 電梯 →','↑ 出口 1、3　廁所',3.65);
    board(198,-8,'← 2 出口','↑ 出口 1、3　廁所');
    board(205,-25,'↑ 2 出口','出口 1、3 ↑',3.18,0);
    deck(179.82,186.64,-4.95,5.15);deck(179.82,186.64,-4.95,5.15,H,soffit);
    deck(177.75,186.64,5.15,9.53);deck(177.75,186.64,5.15,9.53,H,soffit);
    end(179.82,-4.95,5.15);end(186.64,-4.95,9.53);
    side(177.75,179.82,5.15);side(177.75,186.64,9.53);
    end(177.75,5.15,5.9);end(177.75,8.84,9.53);
    lightGrid(181,186,-4,8);
    board(183.3,3.12,'電梯  →','↑ 1、2、3 出口',3.14,PI);
  }

  // 00:11–01:01. A raised apron, centre handrails and landings on the
  // walking side. The uninterrupted inclined run sits on the other side
  // of a steel partition; never make this the wheelchair route.
  function stairs(n){
    const inc=n===3?1:-1,lip=n===3?-9.7:exitOneLocal.s+9.60;
    const knots=kaixuanFlights[n],mid=n===3?0:exitOneLocal.r;
    const p=(s,r,y)=>[lip+inc*s,mid+inc*r,y-B1];
    const block=(s,r,y,l,w,h,c,lit=false)=>box(...p(s,r,y),l,w,h,c,lit);
    const bar=(s,r,h,t,v,k,size,c,shape=round,width=size)=>beam(p(s,r,h),p(t,v,k),size,c,shape,width);
    const edge=-1.21,centre=1.56,right=3.74,left=-3.74;
    const upper=knots[2],foot=knots.at(-1),hand=0x969393;
    const roofY=s=>s<=6.4?3.73:Math.max(B1+H,3.73-(s-6.4)*.373);
    function panel(a,b,r,lo,hi,mat){
      const points=[[a,lo(a)],[b,lo(b)],[b,hi(b)],[a,hi(a)]];
      quad(mat,points.map(([s,y])=>{const [x,z,h]=p(s,r,y);return [x,h,z];}),
        [[a/2.38,0],[b/2.38,0],[b/2.38,1],[a/2.38,1]]);
    }
    function turnback(s,r,y,dir){
      let prev=[s,r,y+.963];
      for(let i=1;i<=8;i++){
        const t=i*PI/8,next=[s+dir*.169*Math.sin(t),r,y+.794+.169*Math.cos(t)];
        bar(...prev,...next,.055,hand);prev=next;
      }
    }
    for(let i=1;i<knots.length;i++){
      const a=knots[i-1],b=knots[i],d=b.s-a.s,h=b.y-a.y,steps=b.steps||1;
      const x=i<=2?left:edge,z=right,run=d/steps;
      for(let j=0;j<steps;j++){
        const s=a.s+run*(j+.5),y=a.y+h*(j+.5)/steps;
        block(s,(x+z)/2,y-.105,run+.002,z-x,.21,i===1?0x606165:0xcac9cb);
        if(b.steps){
          const front=s-Math.sign(h)*run*.392;
          block(front,(x+z)/2,y+.004,.038,z-x-.04,.009,j===0||j===steps-1?0xddbb6f:0x6d6d72);
          if(i>1)block(front-.051,(x+z)/2,y+.004,.012,z-x-.04,.009,grey);
          if(i>2){
            block(front-.088,(x+z)/2,y+.004,.01,z-x-.04,.009,grey);
            block(s+run*.49,(x+z)/2,y-.075,.017,z-x,.14,0x787578);
          }
        }else if(i===2){
          for(let s=a.s+.71;s<b.s-.14;s+=.144)for(let r=x+.12;r<z-.11;r+=.133)
            post(...p(s,r,a.y+.004),.052,.012,silver);
        }
      }
      const rails=i<3?[left+.1,centre,right-.07]:[edge+.123,centre,right-.074];
      for(const r of rails){
        if((i===1||n===3&&i===2)&&r===centre)continue;
        for(const dy of [.625,.963]){
          bar(a.s,r,a.y+dy,b.s,r,b.y+dy,dy>.9?.066:.047,0x919191);
          const stripe=dy>.9?.029:.021;
          bar(a.s,r,a.y+dy+stripe,b.s,r,b.y+dy+stripe,.016,0xf2f0e9);
        }
        const count=Math.ceil(d/1.26);
        for(let j=0;j<count;j++){
          const ratio=(j+.38)/count;
          const y=a.y+h*ratio;
          post(...p(a.s+ratio*d,r,y+.452),.052,.989,hand);
          if(i>2){
            const footHeight=b.steps?a.y+h*(Math.floor(ratio*steps)+.5)/steps:a.y;
            post(...p(a.s+ratio*d,r,footHeight+.012),.122,.026,steel);
          }
        }
      }
      // A single skin follows the nosings and stays vertical at the
      // landings. Rotating wall boxes with the flights tore open corners.
      for(const r of [left,right]){
        const surface=s=>a.y+h*(s-a.s)/d,low=s=>surface(s)-.19;
        const sill=s=>surface(s)+(i===3&&r===right?1.84:i<=3?1.04:.8);
        if(i<=3){
          panel(a.s,b.s,r,low,sill,r===right?darkInlay:brush);
          panel(a.s,b.s,r,sill,roofY,glass);
          bar(a.s,r,sill(a.s),b.s,r,sill(b.s),.065,hand);
          const count=Math.ceil(d/1.65);
          for(let k=0;k<count;k++){
            const s=a.s+k*d/count;
            post(...p(s,r,(roofY(s)+sill(s))/2),.075,roofY(s)-sill(s),hand);
          }
        }else{
          panel(a.s,b.s,r,low,roofY,wallMat);
          if(i===4)panel(a.s,b.s,r-.024*Math.sign(r),low,roofY,r===right?darkInlay:brush);
        }
        if(i>2&&r===left){
          // Brushed metal on the wall between the steps and up escalator.
          const top=s=>i===3?sill(s):i===knots.length-1?sill(s):roofY(s);
          panel(a.s,b.s,edge+.03,low,top,brush);
          if(i===3)panel(a.s,b.s,edge+.03,sill,roofY,glass);
        }
      }
    }
    turnback(n===3?upper.s:1.65,centre,upper.y,-1);
    if(n===3){
      // 00:06–00:17. The street handrail divides the broad black front
      // steps. It returns before the offset, divided B1 stair starts.
      const lip=knots[1],porchRail=.68; // keep clear of the street3 → base3 lane
      for(const h of [.605,.967]){
        bar(-.16,porchRail,.2+h,lip.s,porchRail,lip.y+h,.061,steel);
        bar(lip.s,porchRail,lip.y+h,lip.s+.35,porchRail,lip.y+h,.061,steel);
      }
      for(const s of [.19,1.43]){
        const y=.2+(lip.y-.2)*s/lip.s;
        post(...p(s,porchRail,y+.466),.057,1.018,hand);
        post(...p(s,porchRail,y+.019),.112,.044,steel);
      }
      turnback(-.16,porchRail,.2,-1);turnback(lip.s+.35,porchRail,lip.y,1);
    }
    for(const r of [edge+.123,centre,right-.074])turnback(foot.s,r,foot.y,1);
    for(const r of [edge+.123,right-.074]){
      for(const dy of [.625,.963])bar(upper.s-.35,r,upper.y+dy,upper.s,r,upper.y+dy,.056,hand);
      turnback(upper.s-.35,r,upper.y,-1);
    }
    // Flat tactile apron at the foot of the steps.
    for(let i=0;i<5;i++)for(let j=0;j<34;j++)
      post(...p(foot.s+.22+i*.117,edge+.19+j*.139,foot.y+.005),.043,.009,hand);
    // Continuous escalator, one flight at #3 and two at #1.
    const esc=n===3?[left,edge]:[left,(left+edge)*.5,edge];
    const slope=(foot.y-upper.y)/(foot.s-upper.s);
    const escalatorY=s=>upper.y+slope*(s-upper.s);
    for(const r of esc){
      bar(upper.s,r,upper.y+.418,foot.s,r,foot.y+.418,1.025,steel,cube,.104);
      bar(upper.s,r,upper.y+.969,foot.s,r,foot.y+.969,.085,black);
    }
    for(let i=1;i<esc.length;i++)for(let j=0;j<62;j++){
      const run=(foot.s-upper.s)/62,s=upper.s+(j+.5)*run,r=(esc[i]+esc[i-1])/2;
      block(s,r,escalatorY(s)-.101,run+.004,esc[i]-esc[i-1]-.08,.20,grey);
      block(s+run*.41,r,escalatorY(s)+.002,.021,esc[i]-esc[i-1]-.10,.007,0xe5bd54);
    }
    // Keep a continuous soffit at both changes of gradient.
    const lower=6.4+(3.73-B1-H)/.373;
    for(const [a,b] of [[0,6.4],[6.4,lower],[lower,foot.s]]){
      const verts=[[a,left],[a,right],[b,right],[b,left]];
      quad(slopeCeiling,verts.map(([s,r])=>{const [x,z,h]=p(s,r,roofY(s));return [x,h,z];}),
        [[0,a/2.1],[1,a/2.1],[1,b/2.1],[0,b/2.1]]);
    }
    for(let s=1;s<foot.s;s+=2.1){
      for(const r of [-2.84,-.56,1.43,2.84]){
        post(...p(s,r,roofY(s)-.025),.182,.062,grey);
        post(...p(s,r,roofY(s)-.067),.149,.039,light,true);
      }
    }
    // The lower handrail curves back above the escalator apron.
    for(const r of esc){
      block(foot.s+.58,r,foot.y+.43,1.19,.115,.85,hand);
      bar(foot.s,r,foot.y+.969,foot.s+.79,r,foot.y+.969,.085,black);
      let prev=[foot.s+.79,r,foot.y+.969];
      for(let i=1;i<=12;i++){
        const t=PI*i/12,next=[foot.s+.79+Math.sin(t)*.415,r,foot.y+.554+.415*Math.cos(t)];
        bar(...prev,...next,.085,black);prev=next;
      }
    }
    const heading=n===3?PI/2:-PI/2;
    letter(...p(21.2,.2,roofY(21.2)-.53),heading,3.77,.45,'↑ '+n+' 出口  '+(n===3?'時代大道':'前鎮之星'));
  }

  // The B2 flights were previously hidden behind a full-height box.
  // Recess their balustrades below B1 to restore the cross-hall view.
  function paidStairs(f){
    const sign=f.b.id==='Ntop'?1:-1,start=sign===1?79:137,end=start+15*sign;
    const pair=[-11,-9.59,-6.41,-5];
    for(const r of pair){
      const top=start+sign*1.13,foot=end-sign*1.13,inset=1.13*7/15;
      beam([top,r,.84-inset],[foot,r,-6.16+inset],.083,black);
      beam([top,r,.387-inset],[foot,r,-6.613+inset],.821,steel,cube,.132);
      if(r===-11||r===-5){
        const z=r===-11?-11.04:-4.96;
        box((start+end)/2-sign*1.10,z,-3.554,12.8,.079,7.1,white);
        box(end-sign*1.10,z,-1.58,2.2,.079,3.16,white);
      }
    }
    for(let j=0;j<44;j++){
      const x=start+(j+.5)*15*sign/44,H=-7*(j+.5)/44;
      for(let i=1;i<=3;i++)box(x,(pair[i]+pair[i-1])/2,H-.112,.347,pair[i]-pair[i-1]-.04,.221,i===2?0xb8b5b5:grey);
      box(x+sign*.143,-8,H,.037,5.97,.007,0xd4ad4b);
    }
    return true;
  }
  passage();concourse();vestibule();access();
  for(const exit of [1,3])stairs(exit);
  bake();
  function hall(f){
    // Exit 2 retains both of its independent flights and middle level.
    if(f.a.y>B1+.05||f.e.kind==='landing'&&f.b.id==='base2')return false;
    const local=(x,y,z,w,h,d,c,lit=false,shape=cube)=>solid(f.at(x,z,y),w,h,d,c,f.angle,lit,shape);
    if(f.e.kind==='gate')gates(f,local,H);
    if(f.b.type==='locker')service(f,local);
    return true;
  }
  // Near a street entrance the controller draws the city, clears depth
  // and draws the station over it. Retain the city's colour everywhere
  // except the two real stair openings. This keeps the B1 walls, platform
  // and lift doors underground when a visitor turns towards the street.
  const surface=new THREE.Group();
  surface.name='R6 街面遮蔽';surface.visible=false;surface.renderOrder=-2000;
  group.add(surface);
  const ground=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:true});
  const plane=new THREE.PlaneGeometry(1,1);
  materials.add(ground);geometries.add(plane);
  function mask(s,t,r,z){
    const cover=new THREE.Mesh(plane,ground);
    cover.rotation.x=-PI/2;
    cover.position.set((s+t)/2,.169-B1,(r+z)/2);
    cover.scale.set(t-s,z-r,1);cover.renderOrder=-2000;
    surface.add(cover);
  }
  const lip1=exitOneLocal.s+9.6;
  // The first steps rise above the pavement before the descent.
  const left3=-9.7+kaixuanFlights[3][2].s,right1=lip1-kaixuanFlights[1][2].s;
  mask(-180,left3,-140,140);
  mask(left3,16.55,-140,-3.74);mask(left3,16.55,3.74,140);
  mask(16.55,167.38,-140,140);
  mask(167.38,right1,-140,exitOneLocal.r-3.74);
  mask(167.38,right1,exitOneLocal.r+3.74,140);
  mask(right1,330,-140,140);
  return {
    hall,
    stairs:f=>f.e.exit?f.e.exit!==2:paidStairs(f),
    setStreet:visible=>{surface.visible=visible;}
  };
}
