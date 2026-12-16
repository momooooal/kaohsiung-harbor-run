import assert from 'node:assert/strict';
import '../assets/three.min.js';
import {corridorCollisions} from '../js/route-collision.js';
import blocks from '../data/walking-blocks.js';
import precincts from '../data/station-surroundings.js';
import {stationExits,stationFootprints,exitPoint} from '../data/station-exits.js';
import {stationApproach} from '../js/station-entrance.js';
import {deckWays} from '../data/route-decks.js';
import {bindRouteDecks,deckHeight} from '../js/route-decks.js';
import {footprintIndex} from '../js/footprint-index.js';
import streets from '../data/route-streets.js';
import {terraceEdge,terraceHeight} from '../js/west-lake-terrace.js';
import {lookoutHeight} from '../js/heart-bridge.js';
import {visionLandingStrips,bindVisionLandings} from '../js/vision-landing-surface.js';
import {kaixuanStationPoint,stationStreetFurniture} from '../js/kaixuan-road-fork.js';
import {walkways,world,local,stairs,footing,lower,comb,top as r7Top,floor,lockerS,liftY} from '../data/r7-concourse.js';

import {accessPaths,exit3,zebraStart,outdoorLevel} from '../data/r7-access.js';

// R7-3 joins the same unpaid corridor without traversing the R7-1 stairs.
{
  const {hall}=walkways(world(-4.02,-9.2));
  const {road,lobby,toilets}=accessPaths(zebraStart,hall);
  const close=(p,q)=>assert.ok(Math.hypot(p.x-q.x,p.s-q.s)<1e-6);
  const end=path=>path.at(path.length);
  close(end(road),exit3);
  close(lobby.at(0),exit3);
  close(end(lobby),toilets.at(0));
  assert.equal(toilets.at(0).s,lockerS);
  close(end(toilets),end(hall));
  let y=.096;
  for(let d=0;d<road.length;d+=.05){
    const p=road.at(d),h=outdoorLevel(p,.096,d);
    assert.ok(Math.abs(h-y)<.01,'R7-3 curb and ramp continuity');
    if(p.x>2&&p.x<44)assert.ok(p.s< -39&&p.s> -42,'Keep to north zebra');
    y=h;
  }
  assert.equal(y,exit3.h);
  for(let d=0;d<lobby.length;d+=.05){
    const p=lobby.at(d,-2);
    if(Math.abs(p.x-24)<1.25)assert.ok(p.s>105.8,'Pass behind the ATM');
  }
}

// Both sides of R7-1 share a sidewalk join and an unpaid B1 landing.
{
  const {fixed,ramp,hall}=walkways(world(-4.02,-9.2));
  const xy=p=>[p.x,p.s];
  for(const path of [fixed,ramp]){
    assert.deepEqual(xy(path.at(0)),xy(fixed.at(0)));
    assert.deepEqual(xy(path.at(path.length)),xy(hall.at(0)));
  }
  assert.ok(ramp.at(15).x<0&&fixed.at(15).x>0);
  assert.ok(hall.points.findIndex(p=>p.s===lockerS)>0);
  for(let d=0;d<=hall.length;d+=.1){
    const {x,s}=hall.at(d);
    assert.ok(x<20.3,'Stay outside the ticket gates');
    if(s>109.2)assert.ok(x>6.46&&x<9.55);
    const [u,v]=local(world(x,s));
    assert.ok(Math.hypot(x-u,s-v)<1e-8);
  }
  for(const step of stairs){
    assert.ok(Math.abs(footing(step.s,.096).h-step.y)<1e-8);
  }
  assert.equal(liftY(comb),r7Top);
  assert.equal(liftY(lower),floor);
  for(let s=lower;s>comb;s-=.02)assert.ok(liftY(s-.02)>=liftY(s));
}

// The old reference-camera row put lamp shafts in the R6 slow lanes.
const r6Posts=[],r6Planting=[];
stationStreetFurniture((x,y,z,w,h)=>{if(h>6)r6Posts.push([x,z]);},r6Planting);
const r6Origin=kaixuanStationPoint(0,0),r6Across=kaixuanStationPoint(0,1);
const transverse=([x,z])=>(x-r6Origin[0])*(r6Across[0]-r6Origin[0])+(z-r6Origin[1])*(r6Across[1]-r6Origin[1]);
assert(r6Posts.some(p=>transverse(p)<1.4)&&r6Posts.some(p=>transverse(p)>11));
assert(r6Posts.every(p=>transverse(p)>.7&&(transverse(p)<1.4||transverse(p)>11)));
assert(r6Planting.length>0&&r6Planting.every(([x,,z])=>transverse([x,z])>11));

// The same Penglai warehouse is rounded differently in the two extracts.
const oldWarehouse=blocks.buildings.find(([,ring])=>ring[0].join()==='-1148,-1202')[1];
const warehouse=streets.buildings.find(([,ring])=>ring[0].join()==='-1147.5,-1202')[1];
const buildings=footprintIndex([oldWarehouse]);
assert.equal(buildings.add(warehouse),false);
assert.equal(buildings.add([...warehouse].reverse()),false);
const corner=warehouse[0];
assert.equal(buildings.add([corner,[corner[0]+10,corner[1]],[corner[0],corner[1]+10]]),true);

// A crossing or nearby lower walk must never borrow the upper deck's height.
const toPoint=([x,z])=>({x,z});
const bind=line=>{const indices=line.map((_,i)=>i);return bindRouteDecks(line,toPoint,indices,indices);};
const lake=deckWays[71001367],outward=bind(lake),back=bind([...lake].reverse());
const foot=[1317,-4737.2],top=[1332.4,-4730.7],fork=[1342,-4721.3];
const stair=terraceEdge(foot,top);
assert.equal(stair.height(...foot),0);
assert.ok(Math.abs(terraceEdge(top,foot).height(...top)-terraceHeight)<1e-8);
assert.equal(terraceEdge(top,fork).height(...top),terraceHeight);
assert.equal(deckHeight(outward[0],...lake[0]),terraceHeight);
assert.equal(terraceEdge(foot,[1317.1,-4729.8]),null);
assert.ok(Math.abs(lookoutHeight(1344.2,-4727.6)-terraceHeight)<.05);
// Both directions on all three bridgehead panels, including the second north
// bank panel, must land on the visible triangles. Each edge has two lane spans.
for(const {from,to,corners:[a,b,c,d]} of visionLandingStrips){
  for(const line of [[from,to],[to,from]]){
    const profiles=bindVisionLandings(line,[0,1],[0,2]);
    for(const profile of profiles){
      for(const face of [[a,b,c],[a,c,d]]){
        const mean=i=>face.reduce((sum,v)=>sum+v[i],0)/3;
        const sample=profile({x:mean(0),z:mean(2)});
        assert.equal(sample.weight,1);
        assert.ok(Math.abs(.14+sample.offset-mean(1))<1e-8);
      }
    }
    assert.equal(profiles.length,2);
  }
}
assert.equal(bindVisionLandings([[22.6506,120.2881],[22.6504,120.2881]],[0,1],[0,1]).length,0);
for(let i=0;i<outward.length;i++){
  const p=outward[i].point(.5);
  assert.equal(deckHeight(outward[i],...p),deckHeight(back[back.length-1-i],...p));
}
const start=deckWays[1019915767][0],trunk=deckWays[1019915763];
const ramp=bind(deckWays[1019915767])[0],junction=trunk.findIndex(p=>p[0]===start[0]&&p[1]===start[1]);
assert(junction>0);
assert.equal(deckHeight(ramp,...start),deckHeight(bind(trunk)[junction],...start));
assert.equal(bind([[start[0]+2,start[1]],start]).filter(Boolean).length,0);

const underground=new Set(['-1713,-1360','2624,1558','1789,372']);
const walls=blocks.buildings.map(record=>record[1]).filter(p=>!stationFootprints.has(p[0].join())&&!underground.has(p[0].join()));
function inside([x,z],ring){
  let result=false;
  ring.forEach(([a,b],i)=>{
    const [c,d]=ring[(i+1)%ring.length];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)result=!result;
  });
  return result;
}
assert.deepEqual(stationExits.map(e=>e.id),['O1-1','O1-2','R6-1','R6-2','R6-3','R7-1','R7-2','R7-3','R7-4']);
for(const exit of stationExits){
  const {start,end,length,heading}=stationApproach(exit);
  assert(length>10&&length<38);
  const door=exitPoint(exit,0,exit.length/2-.4);
  assert(Math.abs(Math.atan2(door[0]-start[0],door[1]-start[1])-heading)<.001);
  assert(new URL(exit.streetView).searchParams.has('heading'));
  for(let f=0;f<=1;f+=.05){
    const p=start.map((x,i)=>x+f*(end[i]-x));
    assert(!walls.some(ring=>inside(p,ring)),exit.id+' 的接近動線碰到建物外框');
  }
}
for(const code of ['C3','C7','C8','C10','C11','C12','C13','C14']){
  assert.equal(precincts.platforms[code].length,2);
  assert(precincts.platforms[code].every(p=>p.length>=4));
}
console.log('九個出口接近動線及八個輕軌站月台資料通過');

// Regression: slow lateral movement used to skip a bollard less than
// 8 mm from the player. Test the same spatial index as the live scene.
{
  const point=(x,z)=>new THREE.Vector3(x,.5,z);
  const collisions=corridorCollisions([point(-2,0),point(5,0)]);
  const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
  const post=new THREE.InstancedMesh(new THREE.BoxGeometry(),material,1);
  post.setMatrixAt(0,new THREE.Matrix4().makeScale(.1,1,.5).setPosition(0,.5,0));
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(2,1),material);
  wall.position.set(3,.5,.25);group.add(post,wall);collisions.add(group);
  const walk=(a,b)=>collisions.distance(a,b,0,true);
  assert(Number.isFinite(walk(point(.053,0),point(.02,0))),'3 mm approach must stop');
  assert.equal(walk(point(.0498,0),point(.07,0)),Infinity,'retreat from shallow contact');
  assert(Number.isFinite(walk(point(.0498,0),point(.02,0))),'cannot move deeper');
  // Use the transformed mesh boundary, including its Float32 instance scale.
  const edge=post.instanceMatrix.array[0]/2;
  assert.equal(walk(point(edge,-.4),point(edge,.4)),Infinity,'graze along a face');
  assert(Number.isFinite(walk(point(edge,0),point(0,0))),'do not enter from contact');
  for(const sign of [-1,1]){
    assert.equal(walk(point(0,0),point(sign*.08,0)),Infinity,'recover from an equidistant centre');
    assert(Number.isFinite(walk(point(3,.25+sign*.003),point(3,.25-sign*.03))),'both faces of a thin wall');
    assert.equal(walk(point(3,.25),point(3,.25+sign*.03)),Infinity,'leave a zero-thickness face');
  }
  assert.equal(collisions.distance(point(.053,0),point(.02,0)),Infinity,'preserve camera self-hit margin');
  assert(Number.isFinite(collisions.distance(point(.12,0),point(.02,0))),'camera detects the post');
}
