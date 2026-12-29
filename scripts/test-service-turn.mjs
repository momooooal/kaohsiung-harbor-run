import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// The fallback tours own the R7 and R9 service controls. Exercise their
// actual paths, collisions, avatars and cameras with only paint/DOM stubbed.
const scope=vm.createContext({});
vm.runInContext(fs.readFileSync('assets/three.min.js','utf8'),scope);
const T=globalThis.THREE=scope.THREE;
T.TextureLoader.prototype.load=()=>new T.Texture();
const gradient=()=>({addColorStop(){}});
const ctx=new Proxy({canvas:{setAttribute(){}},createRadialGradient:gradient,
  createLinearGradient:gradient,getImageData:()=>({data:[]}),measureText:()=>({width:10})},
  {get:(obj,key)=>obj[key]??(()=>{})});
const el=()=>({
  getContext:()=>ctx,querySelector:()=>({}),addEventListener(){},setAttribute(){},remove(){},
  firstChild:{},lastChild:{dataset:{}},lastElementChild:{dataset:{}},after(){},
  append(ui){this.ui=ui;}
});
globalThis.document={createElement:el};
const {shihjiaVisit,sidewalk,zebraStart}=await import('../js/r7-visit.js');
const {centralParkVisit}=await import('../js/r9-visit.js');

function tour(code,wheel=false){
  const stage=el(),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.12,600);
  const status={dataset:{}},data=status.dataset,avatar={root:new T.Group(),pose(){}};
  const renderer={render(){},clearDepth(){}};
  const options={stage,scene,camera,mini:ctx,sky:new T.Group(),access:{},status,
    focus(){},loadPark(){},resetLook(){},updateStreet(){},finish(){throw Error('unexpected exit');}};
  const controller=code==='R7'?shihjiaVisit(options):centralParkVisit(options);
  if(code==='R7')controller.begin(wheel?zebraStart:sidewalk,.096,wheel);
  else controller.begin(wheel,wheel);
  const button=code==='R7'?stage.ui.lastChild:stage.ui.lastElementChild;
  const at=()=>Number(data.stationDistance),yaw=()=>Number(data.stationHeading);
  function frame(input=0,third=false,dragging=false){
    controller.render({dt:.05,turn:0,pitch:0,third,dragging,input,avatar,renderer,mode:wheel?'wheelchair':'walk'});
    const dir=camera.getWorldDirection(new T.Vector3());
    assert(Number.isFinite(yaw()));
    assert(Math.cos(yaw()-avatar.root.rotation.y+Math.PI)>.9999,code+' avatar');
    assert(Math.cos(yaw()-Math.atan2(dir.x,dir.z))>.9999,code+' camera');
  }
  function until(test,input=1){
    for(let i=0;i<5500&&!test();i++)frame(input);
    assert(test(),JSON.stringify(data));
  }
  function turn(angle){
    const old=yaw();controller.turnBy(angle);
    for(let i=0;i<25;i++)frame(0,i%2===0,i<3);
    assert(Math.cos(yaw()-old-angle)>.999,code+' drag');
  }
  frame();
  return {controller,data,button,frame,until,turn,at,yaw};
}

for(const code of ['R7','R9']){
  const {controller,data,button,frame,until,turn,at,yaw}=tour(code);
  until(()=>at()>(code==='R7'?12:4));
  for(let i=0;i<20;i++)frame();
  const before=at();
  turn(-Math.PI/2);assert.equal(at(),before);
  turn(-Math.PI/2);assert.equal(at(),before);
  const behind=yaw();
  frame(1);assert(at()<before);assert(Math.cos(behind-yaw())>.98);
  turn(Math.PI);const back=at();frame(1);assert(at()>back);
  if(code==='R7'){
    until(()=>data.r7==='hall'&&at()>7);
    until(()=>data.level==='choose',-1);
    button.onclick();
    until(()=>data.r7==='ramp'&&Number(data.r7S)<11,0);
    const h=Number(data.r7Height);
    turn(Math.PI);frame(-1);
    assert(Number(data.r7Height)>h);
  }else{
    until(()=>!button.hidden);assert.match(button.textContent,/驗票/);
    const blocked=at();frame(1);assert.equal(at(),blocked);
    button.onclick();until(()=>data.r9==='board');
    button.onclick();until(()=>data.r9==='ride'&&at()>4,0);
    const h=Number(data.r9Height);
    turn(Math.PI);frame(-1);
    assert(Number(data.r9Height)>h);
  }
  controller.dispose();assert.equal(data.stationHeading,undefined);
  console.log(code,'guided turn, forward retrace, second turn, riding direction OK');
}

for(const code of ['R7','R9']){
  const {controller,data,button,frame,until,turn,at}=tour(code,true);
  const origin=at();
  until(()=>Math.abs(at()-origin)>25);
  for(let i=0;i<20;i++)frame();
  const before=at();
  turn(Math.PI);frame(1);
  assert(Math.abs(at()-origin)<Math.abs(before-origin));
  turn(-Math.PI);
  until(()=>!button.hidden&&/電梯/.test(button.textContent));
  button.onclick();
  const above=Number(data[code.toLowerCase()+'Height']);
  for(let i=0;i<80;i++)frame();
  turn(Math.PI/2);
  until(()=>data.level==='B1'&&data.r9!=='elevator',-1);
  const below=Number(data[code.toLowerCase()+'Height']);
  assert(above-below>6);controller.dispose();
  console.log(code,'wheelchair turn, lift interlock OK');
}
