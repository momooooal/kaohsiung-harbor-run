import {liftTower as tower} from '../data/r9-concourse.js?v=r9-7';
import {liftRise,ramp,slopeHeight,apron} from '../data/r9-access.js?v=r9-7';

const steel=0xbac6cb,slate=0x626970,glass=0x78bcbf;
const {x,s,door}=tower;
const front=s-door;

// The street and station share one shaft. Only the front has door openings.
// The original glass box was solid even when the rider was in front of it.
export function passengerLift(m){
  const {beam,box,sign}=m;
  const H=liftRise+3.46;
  for(const side of [-1,1]){
    box(x+side*1.65,s,H/2,.045,3.44,H,glass,'glass',true);
    for(const end of [-1,1])
      box(x+side*1.65,s+end*door,H/2,.134,.14,H,steel,'metal',true);
    for(const k of [1.25,1.38])beam([x+side*k,s+.33,0],[x+side*k,s+.33,H],.031,0x364856);
    box(x+side*1.24,front,H/2,.81,.06,H,glass,'glass',true);
  }
  box(x,s+door,H/2,3.3,.06,H,glass,'glass',true);
  box(x,s,H+.045,3.47,3.64,.12,0x889ba0,'metal',true);
  box(x,front,(2.45+liftRise)*.5,1.68,.045,liftRise-2.45,glass,'glass',true);
  for(let i=0;i<=6;i++){
    const y=H*i/6;
    for(const d of [-1,1]){
      if(d>0||i>1&&y<liftRise)box(x,s+d*door,y,3.41,.11,.088,0x728494,'metal');
      box(x+d*1.65,s,y,.11,3.57,.087,0x6f8190,'metal');
    }
  }
  const panels=[];
  for(const h of [0,liftRise]){
    for(const side of [-1,1]){
      box(x+side*.93,front,h+1.18,.19,.21,2.36,steel,'metal',true);
      const panel=new THREE.Group();
      m.group.add(panel);panels.push({panel,h,side});
      const part=(y,d,w,t,ink)=>{
        const sheet=m.mesh(new THREE.BoxGeometry(w,t,.036),new THREE.MeshPhongMaterial({color:ink}));
        sheet.position.set(0,y,d);panel.add(sheet);return sheet;
      };
      part(1.16,0,.834,2.32,0x99a7ad);part(1.43,.025,.49,1.24,0x405761);
      part(.31,.025,.834,.065,0x73878b);
      for(const a of [-.23,.23])part(1.43,.046,.017,1.24,0xb5bfc0).position.x=a;
    }
    box(x,front,h+2.4,2.05,.28,.24,steel,'metal',true);
    box(x,front-.09,h+.003,1.72,.21,.012,0x84949a,'metal');
    box(x-1.19,front-.12,h+.99,.26,.1,.59,slate,'metal');
    box(x-1.19,front-.175,h+1.08,.104,.02,.104,0xfce39a,'glow');
    sign(x,front-.16,h+2.89,3.19,.67,'電梯   ↑ ↓    ♿',h?'Elevator     B1':'Elevator     1F',0,'#21578d','#ffffff');
    sign(x+1.23,front-.1,h+1.5,.61,.61,h?'1F':'B1','',0,'#21578d','#ffffff');
  }

  const car=new THREE.Group(),leaves=[];m.group.add(car);
  const fit=(dx,ds,dy,w,d,h,ink,kind='metal')=>{
    const mat=kind==='light'?new THREE.MeshBasicMaterial({color:ink}):
      new THREE.MeshPhongMaterial({color:ink,transparent:kind==='glass',opacity:kind==='glass' ? .38 : 1,depthWrite:kind!=='glass'});
    const object=m.mesh(new THREE.BoxGeometry(w,h,d),mat);
    object.position.set(dx,dy,-ds);car.add(object);return object;
  };
  fit(0,-.08,-.072,2.37,3.24,.144,0x676d75);
  fit(0,.03,2.47,2.38,3.08,.125,0xcdd3d3);
  fit(0,.05,2.399,1.89,1.4,.03,0xfffbe6,'light');
  fit(0,1.35,1.17,2.3,.065,2.4,glass,'glass');
  fit(0,1.25,.88,2.05,.056,.06,steel);
  for(const side of [-1,1]){
    // Cabin leaves stay with the rider between floors. The landing
    // panels never move away from the floor where they are installed.
    const leaf=new THREE.Group();
    car.add(leaf);leaves.push({leaf,side});
    leaf.add(fit(0,-1.555,1.17,.829,.035,2.29,glass,'glass'));
    for(const j of [-1,1])leaf.add(fit(.398*j,-1.54,1.17,.036,.055,2.31,steel));
    for(const y of [.23,2.17])leaf.add(fit(0,-1.54,y,.835,.06,.39,steel));
    leaf.add(fit(0,-1.535,1.026,.834,.045,.048,0x497295));
    fit(1.164*side,.03,1.18,.04,2.75,2.4,glass,'glass');
    fit(1.03*side,.04,.88,.065,2.52,.06,steel);
    for(const end of [-1,1])fit(1.13*side,1.35*end,1.18,.087,.086,2.4,steel);
    fit(1.14*side,0,.16,.05,2.7,.28,0x687684);
    fit(side,-1.45,1.2,.31,.08,2.4,steel);
  }
  fit(.975,-1.393,1.3,.22,.06,.76,slate);
  for(const a of [1.26,1.43])fit(.975,-1.347,a,.092,.042,.092,0xf2de9a,'light');
  function set({h=0,lowerDoor=0,upperDoor=0}={}){
    car.position.set(x,h,-s);
    for(const {leaf,side} of leaves)leaf.position.x=side*(.418+.842*(lowerDoor+upperDoor));
    for(const item of panels){
      const open=item.h?upperDoor:lowerDoor;
      item.panel.position.set(x+item.side*(.42+open*.85),item.h,-front+.02);
    }
  }
  set();
  return set;
}

// A raised walkway runs along the east rim above the concourse. The
// north half slopes down; the short flight at the south is NOT a ramp.
export function liftApron(m){
  const {s:axis,top,foot,halfWidth:r}=ramp;
  const {beam,box}=m,low=-10.7;
  const flatStart=low+2.16;
  const slab=(a,b,mid,width,y0,y1,t,ink)=>{
    const d=Math.hypot(b-a,y1-y0);
    m.instance(null,(a+b)/2,(y0+y1-t)/2,-mid,width,t,d,Math.PI/2,ink,-Math.atan2(y1-y0,b-a));
  };
  slab(flatStart,top,axis,2*r,liftRise,liftRise,.29,0x959598);
  slab(top,foot,axis,2*r,liftRise,apron,.24,0x949193);
  const inner=axis+r;
  box(x,(inner+front)/2,liftRise-.145,3.49,front-inner,.29,0x979596);
  for(const dx of [-1.69,1.69]){
    const edge=x+dx;
    box(edge,(inner+front)/2,liftRise+.53,.048,front-inner,1.07,glass,'glass',true);
    beam([edge,inner,liftRise+1.1],[edge,front,liftRise+1.1],.045,steel);
  }
  // Directional tiles at the change of level. The ribs are not obstacles.
  for(let i=0;i<6;i++){
    const a=low+i*.36,h=apron+(liftRise-apron)*(i+1)/6;
    box(a+.18,axis,(h+apron)/2,.36,2*r,h-apron,0x939092,'stone',true);
    box(a+.04,axis,h,.042,2*r,.012,0x474a4b);
  }
  for(let a=flatStart+.45;a<foot;a+=.75){
    const h=slopeHeight(a);
    box(a,axis,h+.002,.019,2*r,.006,0x646469);
  }
  for(const a of [low-.24,flatStart+.29,x,top-.34,foot+.31]){
    const y=slopeHeight(a)+(a<low?apron-liftRise:0);
    box(a,axis,y+.006,.49,2*r-.12,.012,0x716e65);
    for(let i=0;i<6;i++)for(let j=-13;j<=13;j++)
      box(a-.2+.08*i,axis+j*.082,y+.016,.044,.045,.012,0xb3a797);
  }
  for(let i=0;i<4;i++)box(x-.18+.12*i,(front+axis)/2,liftRise+.012,.045,front-axis,.019,0x696862);
  for(const side of [-1,1]){
    const edge=axis+side*r;
    const rails=(a,b,n,h1,h2,hand)=>{
      for(let i=0;i<n;i++){
        const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n;
        const y=h1+(h2-h1)*i/n,z=h1+(h2-h1)*(i+1)/n;
        slab(p,q,edge,.085,y+.087,z+.087,.16,slate);
        box((p+q)/2,edge,(y+z)/2+.56,q-p-.04,.07,1.07,glass,'glass',true);
        beam([p,edge,y-.08],[p,edge,y+1.09],.038,slate);
        beam([p,edge,y+1.1],[q,edge,z+1.1],.043,steel);
        if(i===n-1)beam([q,edge,z],[q,edge,z+1.1],.038,slate);
        if(hand)for(const dh of [.63,.85]){
          const inset=edge-.12*side;
          beam([p,inset,y+dh],[q,inset,z+dh],.031,steel);
          beam([p,edge,y+dh-.075],[p,inset,y+dh],.023,steel);
        }
      }
    };
    rails(low,flatStart,3,apron,liftRise,true);
    rails(flatStart,side===1?x-1.69:top,16,liftRise,liftRise,false);
    if(side===1)rails(x+1.69,top,1,liftRise,liftRise,false);
    rails(top,foot,15,liftRise,apron,true);
  }
  const pole=axis-1.48;
  beam([foot-.3,pole,apron],[foot-.3,pole,apron+1.2],.047,steel);
  m.sign(foot-.3,pole,apron+1.39,.42,.42,'♿','',Math.PI/2,'#205491','#ffffff');
}
