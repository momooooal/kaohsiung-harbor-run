import {stationModel} from './r9-model.js?v=metro27b';
import {align} from './r7-entrance.js?v=shih28k';
import {floor} from '../data/r7-concourse.js';
import {exit3,parkEdge,riseAt} from '../data/r7-access.js';

const steel=0x989fa2,cream=0xeeeae1,stone=0xafa69a,metal='metal',dark=0x485057;
const {x,s,h}=exit3;
export function parkEntrance(scene){
  const solids=[],m=stationModel(scene,true,solids);align(m);
  const {box,beam}=m;
  // The first and last corners have different drops. The hydrant and
  // bollards stand south of the turn into the park walk.
  const edge=[[-44,45.1],...parkEdge.slice(1)];
  for(let i=1;i<edge.length;i++){
    const [a,u]=edge[i-1],[b,v]=edge[i],theta=-Math.atan2(v-u,b-a);
    const run=Math.hypot(b-a,v-u),width=a>=27&&a<88?7.2:5.1;
    const part=(off,y,w,t,color)=>m.instance(null,(u+v)/2+off*Math.cos(theta),y,-(a+b)/2-off*Math.sin(theta),w,t,run+.016,theta,color);
    part(0,.07,width,.096,0xb6a18b);part(-width/2,.068,.22,.104,0xbbbbbb);
    part(-.65,.12,.2,.009,0xd8c6ab);
    if(a>=27&&a<88)part(12,.061,16.85,.094,0xb39d87);
    for(let j=0;j<run-.15;j+=.63){
      m.instance(null,u+(v-u)*j/run,.119,-a-(b-a)*j/run,width,.005,.018,theta,0x84796d);
    }
  }
  // South bound on return: view across the central island to the school.
  for(let i=0;i<27;i++){
    const cx=-3.05+i*1.82;
    box(cx,-39.63-(cx+3)*.033,.079,.83,3.58,.01,0xece9d9);
  }
  for(const bx of [47.9,49.44,50.96]){
    beam([bx,-43.5,.11],[bx,-43.5,.72],.16,0x5c5c59);
    beam([bx,-43.5,.55],[bx,-43.5,.63],.17,0xe0b95a);
  }
  beam([45.35,-37,.1],[45.35,-37,1.05],.115,0xbd3021);
  beam([45.1,-37,.79],[45.6,-37,.79],.087,0xbc3928);
  // Waiting shelter outside R7-2. Keep the clear strip behind it.
  for(const t of [7,10.82]){
    box(48.3,t,1.32,.13,.13,2.5,steel,metal,true);
    box(48.3,t,2.58,1.85,.09,.1,dark);
  }
  box(48.3,8.91,2.66,2.05,4.4,.14,dark);
  box(47.29,8.91,2.65,.05,4.4,.17,0x983a39);
  box(48.34,8.35,.55,.53,2.45,.145,steel,metal,true);
  box(48.5,10.5,1.42,1.02,.12,1.91,0x56636a,metal,true);
  for(const [t,u] of [[-29,44.8],[-16,45.5],[-6,46.4],[18,48.3],[26,49.2],[34,50.1],[67,51.9],[82,53.4],[98,55],[112,55.5],[126,56]]){
    box(u,t,.414,1.51,1.77,.62,0x597342,'stone',true);
    if(t===34||t===67||t===82)continue;
    beam([u,t,.09],[u,t,4.5],.126,0x59483c);
    for(const [j,k,y,r] of [[0,0,5.4,2.38],[1,1,5,1.73],[-1,-1,4.71,1.62]]){
      const crown=new THREE.IcosahedronGeometry(r,1);
      const tree=m.mesh(crown,new THREE.MeshLambertMaterial({color:j===0?0x60853a:0x587734}));
      tree.position.set(u+j,y,-t+k);tree.scale.y=.76;
    }
  }
  for(const t of [-22,24,77,104,124]){
    const u=47+.085*t;
    beam([u,t,.01],[u,t,4.32],.047,steel);
    beam([u,t,4.32],[u,t,4.54],.228,cream);
  }
  for(const [u,t] of [[62,43],[66,108],[56.5,114]]){
    for(let i=0;i<8;i++){
      const a=t+i*1.04;
      beam([u,a,.1],[u+.16,a,.86],.071,cream);
      box(u+.11,a,.81,.24,.19,.14,0xe4aa44);
    }
  }
  // Roadside ramp rises towards the stairs then turns back to the tower.
  const base=riseAt(113),tilt=Math.atan2(h-base,12);
  box(59,119,(base+h)/2-.085,2.08,12/Math.cos(tilt),.17,0xbfae97,'stone',false,tilt);
  box(60.72,126.42,h-.38,5.5,2.84,.76,0xc0b39d);
  box(61.71,(125+s+1.4)*.5,h-.38,3.49,125-s-1.4,.76,0xc6baa6);
  for(const u of [58,60]){
    box(u,119,(base+h)/2+.094,.13,12/Math.cos(tilt),.22,stone,'stone',true,tilt);
    for(const y of [.69,.9])beam([u,113,base+y],[u,125,h+y],.035,steel);
    for(let i=0;i<=6;i++)beam([u,113+i*2,riseAt(113+i*2)],[u,113+i*2,riseAt(113+i*2)+.9],.027,steel);
  }
  for(const u of [58,63.43])box(u,126.55,h+.33,.13,2.73,.74,stone,'stone',true);
  box(60.75,127.84,h+.33,5.61,.14,.74,stone,'stone',true);
  box(59.96,116.4,.57,.22,6.91,.98,stone,'stone',true);
  box(59.95,116.1,1.21,.94,6.4,.53,0x6e8342);
  // Keep the park and the ramp in place when an operable tower is
  // attached. The original visit still collides with the same panels.
  const shaft=stationModel(m.group,true,solids);
  shaft.group.userData.metroPlaceholder='R7';
  {
    const {box,sign}=shaft;
    // Ground doors face the landing; the concourse opens to the south.
    box(x,s-1.5,2.71,3.01,.22,5.27,cream,'stone',true);
    for(const u of [x-1.39,x+1.39]){
      box(u,s,2.74,.21,3,5.29,cream,'stone',true);
      for(let i=1;i<5;i++)box(u,s,i*1.06,.225,3.04,.025,steel);
      box(u,s+1.51,h+1.2,.81,.22,2.4,steel,metal,true);
    }
    box(x,s+1.44,4.22,3.05,.27,2.31,cream);
    box(x,s,5.46,3.79,4,.2,cream);
    box(x,s+1.5,h+2.26,2.11,.24,.16,dark);
    sign(x,s+1.6,h+2.68,2.21,.55,'電梯　3','Lift  ·  B1',Math.PI,'#154979','#ffffff');
    box(x-1.55,s-2.74,1.63,.49,2.55,3.17,cream);
    box(x-1.65,s-2.7,1.21,.32,1.17,2.13,0x616264);
    sign(x-1.825,s-.57,2.04,.62,.68,'♿','',-Math.PI/2,'#275c8c','#fff');
  }
  shaft.finish();
  const dispose=m.dispose;
  m.dispose=()=>{shaft.dispose();dispose();};
  m.finish();m.group.traverse(o=>o.layers.set(0));
  return m;
}

// Cabin, thresholds and chair share one continuous elevation. No teleport
// between floor plans. Both openings are interlocked during travel.
export function liftCabin(scene){
  const m=stationModel(scene,true);align(m);
  const {box,beam,sign}=m;
  box(x,s,-.049,2.55,2.81,.098,0x88817a);
  box(x,s,2.33,2.62,2.84,.1,0xd1d5ce);
  for(const j of [-1,1]){
    const u=x+j*1.24;
    box(u,s,1.15,.07,2.82,2.3,0xb2bcc0,metal,true);
    box(u,s,2.265,.19,2.4,.065,0xfffbea,'glow');
    beam([u-j*.084,s-1.27,.85],[u-j*.084,s+1.27,.85],.042,steel);
    box(u-j*.04,s,1.26,.05,.5,.34,dark);
    for(const k of [-1,1])box(u-j*.07,s+k*.1,1.28,.034,.11,.11,cream);
    for(const z of [s-1.38,s+1.38])box(x+j*1.05,z,1.14,.45,.1,2.28,steel,metal,true);
  }
  sign(x,s-1.42,2.04,1.45,.29,'3 出口　電梯','',Math.PI);
  m.finish();
  const doors=[];
  for(const j of [-1,1])for(const k of [-1,1]){
    const panel=m.mesh(new THREE.BoxGeometry(.867,2.22,.06),new THREE.MeshPhongMaterial({color:0x969fa4}));
    panel.layers.set(1);doors.push({j,k,panel});
  }
  m.set=(y,openness)=>{
    m.group.position.y=y;
    for(const {j,k,panel} of doors){
      const active=j===1?y===h:y===floor;
      panel.position.set(x+k*(.435+(active?openness*.84:0)),1.12,-s-j*1.335);
    }
  };
  m.set(h,1);
  return m;
}
