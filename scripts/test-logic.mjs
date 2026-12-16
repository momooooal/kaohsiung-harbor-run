import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { publicItems } from '../js/data.js';
import { corridorCollisions } from '../js/route-collision.js';
import { nearbyWalks, serviceEntryLink } from '../js/nearby-walks.js';
import {stairPose} from '../js/r9-stair-pose.js';
import {r9World,r9Local,gateS,gateX,hallPath,walkToLift,walkToRide,downPath,
  walkLine,treadY,stairY,rightUp,landing,inclineLength,rise} from '../data/r9-concourse.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const exports = {};
const context = { module: { exports }, exports };
vm.runInNewContext(readFileSync(join(root,'assets/three.min.js'),'utf8'), context);
globalThis.THREE = exports;
const { MODES, makeActor, makeWorld, stepMovement } = await import('../js/explore.js');

assert.equal(exports.REVISION, '128');
const project=([lat,lon])=>new THREE.Vector3((lon-120.29)*102820,0,(22.61-lat)*110750);
const terminal=route=>nearbyWalks(route,project).find(w=>w.id==='terminal');
const harborEntry=terminal('harbor-108'),centralEntry=terminal('central-52');
assert.ok(harborEntry.join.distanceTo(centralEntry.join)>15);
assert.ok(harborEntry.points.at(-1).equals(centralEntry.points.at(-1)));
assert.deepEqual(serviceEntryLink('central-52','central-lrt-c9'),serviceEntryLink('central-52','terminal'));
// A post beside the service destination must collide even when the running
// route itself never enters that part of the scene.
const v=(x,z)=>new THREE.Vector3(x,.6,z);
const accessCollision=corridorCollisions([v(0,0),v(5,0)],[[v(100,0),v(110,0)]]);
const post=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial());
post.position.copy(v(105,0));accessCollision.add(post);
assert.ok(Number.isFinite(accessCollision.distance(v(103,0),v(107,0),0,true)));
assert.equal(accessCollision.distance(v(103,1),v(107,1),0,true),Infinity);
const scene = new THREE.Scene();
// Both approaches must pass the open lane and remain separate at Exit 1.
const courtWalk=walkLine([...hallPath,...walkToRide]);
const liftWalk=walkLine([...hallPath,...walkToLift]);
for(const path of [courtWalk,liftWalk]){
  const gate=path.at(gateS-hallPath[0][1],1);
  assert.equal(gate.x,gateX);
  assert.equal(gate.width,0);
  for(let d=0;d<path.length;d+=.15){
    const {x,s}=path.at(d);
    const p=r9World(x,s);
    const [across,along]=r9Local([p.x,p.z]);
    assert.ok(Math.hypot(x-across,s-along)<1e-6);
    if(path===liftWalk)assert.ok(s<=-12,'輪椅不得進入電扶梯或樓梯');
  }
}
assert.equal(courtWalk.at(courtWalk.length).x,rightUp);
assert.deepEqual(downPath[0],[rightUp,landing,0]);
assert.equal(treadY(landing),stairY(landing));
assert.equal(stairY(downPath.at(-1)[1]),0);
assert.equal(treadY(inclineLength),rise);
for(let s=-.5;s<landing;s+=.02){
  assert.ok(treadY(s+.02)>=treadY(s)&&treadY(s+.02)-treadY(s)<.02);
  assert.ok(stairY(s+.02)>=stairY(s)&&stairY(s+.02)-stairY(s)<.18);
  const step=stairPose(s);
  assert.ok(Math.abs(stairPose(s+.02).h-step.h)<.02);
  if(step.foot){
    const feet=[step.foot(-1,true),step.foot(1,true)];
    assert.ok(feet.some(f=>f.h===stairY(f.s)),'站內樓梯至少一腳落在實際踏面');
    assert.ok(feet.every(f=>f.h>=stairY(f.s)),'移動時鞋底不可陷入台階');
  }
}
makeWorld(scene);
assert.ok(scene.children.length > 50, '3D 場景應包含地面、港灣、街景與任務節點');

const modes = ['run','walk','bike','wheelchair','cane'];
const actors = modes.map(makeActor);
actors.forEach((actor,i) => assert.ok(actor.children.length > 0, `${modes[i]} 模型不可為空`));
assert.equal(actors[2].userData.wheels.length, 2, '腳踏車需有雙輪');
assert.equal(actors[3].userData.wheels.length, 2, '輪椅需有大輪');
assert.ok(actors[4].userData.cane, '輔具模式需有拐杖');
assert.ok(MODES.run.speed > MODES.walk.speed);
assert.ok(MODES.bike.turn < MODES.walk.turn);
assert.ok(MODES.wheelchair.eye < MODES.run.eye);

// The first two harbor legs use the top of their drawn paving. A painted
// marking should not lift a character by its entire rendering offset.
const {harborStartSurface}=await import('../js/harbor-start-surface.js');
const startStreet=new THREE.Scene(), pavement=new THREE.MeshLambertMaterial();
function floorPatch(x0,x1,y){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([x0,y,-2,x1,y,-2,x1,y,2,x0,y,-2,x1,y,2,x0,y,2],3));
  startStreet.add(new THREE.Mesh(geo,pavement));
}
floorPatch(0,50,.05);floorPatch(8,9,.084);floorPatch(32,35,.096);floorPatch(32,35,5);
const east=new THREE.Vector3(1,0,0), origin=new THREE.Vector3(), end=new THREE.Vector3(50,0,0);
const surface=harborStartSurface(startStreet,[origin,end],[0,50],0,50);
const at=x=>surface(new THREE.Vector3(x,0,0),east);
assert(Math.abs(at(20).level-.05)<.0001&&at(20).weight===1);
assert(Math.abs(at(8.25).level-.067)<.0001);
assert(Math.abs(at(33.5).level-.096)<.0001);
assert.equal(at(70),null);

const runner = { position: {x:0,z:14}, rotation: {y:0} };
const walker = { position: {x:0,z:14}, rotation: {y:0} };
stepMovement(runner,'run',{left:false,right:false,forward:true,back:false},1);
stepMovement(walker,'walk',{left:false,right:false,forward:true,back:false},1);
assert.ok(runner.position.z < walker.position.z, '跑步應快於健走');
stepMovement(runner,'run',{left:true,right:false,forward:true,back:false},1);
assert.ok(runner.rotation.y > 0 && runner.position.x > 0, '轉向應改變移動方向');
for(let i=0;i<100;i++)stepMovement(runner,'run',{left:false,right:false,forward:true,back:false},1);
assert.ok(runner.position.x <= 7.5 && runner.position.z >= -59, '角色不可離開示範步道邊界');
const nearBench={position:{x:5,z:-13},rotation:{y:0}};
stepMovement(nearBench,'walk',{left:false,right:false,forward:true,back:false},.5);
assert.ok(nearBench.position.z >= -13.8, '角色不可穿過休息座位');

const records = [
  { status:'verified', published:true, verifiedAt:'2026-11-04', cooperationConfirmed:true },
  { status:'pending', published:true, verifiedAt:null, cooperationConfirmed:false },
  { status:'demo', published:true, verifiedAt:null, cooperationConfirmed:false }
];
assert.equal(publicItems(records,'stores').length, 1, '只公開已確認合作店家');
assert.equal(publicItems(records,'facilities').length, 1, '未查核設施不可公開');
console.log('3D 場景、五種模型、移動邊界與資料公開條件測試通過');
