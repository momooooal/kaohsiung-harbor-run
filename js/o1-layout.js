import {o1Portals,o1WestLift} from './o1-outside.js?v=o1belt1';

// The two street openings are perpendicular. Use their actual axes, with
// the origin fixed by the foot of the eastern flight. The station drawing
// is schematic: extend the B1 passage to fit the western opening, never
// stretch the stair pitch, cabinets, doors or platform to fit the drawing.
const [one,two]=o1Portals;
export const o1Yaw=Math.PI-one.exit.front*Math.PI/180-Math.PI/2;
const c=Math.cos(o1Yaw),s=Math.sin(o1Yaw);
// Keep the building origin fixed when the east flight changes side.
const [x2,base,z2]=two.foot(-1.75,14,-5.36);
export const o1World=([x,y,z])=>[x2+(x+51)*c+(z-9)*s,base+y,z2-(x+51)*s+(z-9)*c];
export const o1Local=([x,y,z])=>[-51+(x-x2)*c-(z-z2)*s,y-base,9+(x-x2)*s+(z-z2)*c];
const [west,,south]=o1Local(one.base);
const [lx,ly,lz]=o1Local(o1WestLift);
export const o1TreadCount=36;
// B2 = -6, B1 = 0, entrance landings = 6 in local metres.
export const o1Nodes = {
  platform:[-4,-6,0], platform2:[-9,-6,0], platform1:[-4,-6,2.45],
  bypass:[5,-6,2.45], lower1:[9,-6,0],
  escalator2:[-11,-6,0], top2:[-23,0,0], landing2:[-25,0,0],
  escalator1:[11,-6,0], top1:[23,0,0], landing1:[25,0,0],
  paid:[0,0,2.55], paidWest:[25,0,2.55], paidEast:[-25,0,2.55],
  paid2:[-35,0,2.55], approach2:[-37,0,-.15], gate2:[-39,0,-.15],
  hall2:[-43,0,-.15], locker2:[-44.9,0,-3.03], turn2:[-43,0,5.85],
  counter2:[-41.6,0,-3.83], ticket2:[-46.45,0,-1.1],
  foyer2:[-47.5,0,5.85], stairs2:[-47.5,0,9], street2:[-47.5,6,21], exit2:[-47.5,6,22],
  lockerTurn:[-54.02,0,5.85], arcade2:[-57.05,0,5.85], access2:[-57.05,0,11.8],
  locker3:[-54.02,0,4.26],
  passage2:[-57.05,0,23], wc:[-50,0,23],
  paid1:[51,0,2.55], approach1:[53,0,-1.75], gate1:[55,0,-1.75],
  hallTurn:[58.95,0,5.85], hall1:[58.95,0,-1.75], corner1:[62,0,-1.75], locker1:[60.39,0,-3.54],
  counter1:[57.6,0,1.97], ticket1:[60.85,0,1.02],
  side1:[62,0,-8], westHall:[62,0,-14], westTurn:[west-2.6,0,-14],
  liftTurn:[west-2.6,0,lz], foyer1:[west-2.6,0,south], stairs1:[west,0,south],
  street1:[west+12,6,south], exit1:[west+13,6,south],
  liftLobby:[lx-2.6,0,lz], liftBase:[lx,0,lz], liftStreet:[lx,ly,lz],
  liftPaid:[0,0,0], liftPlatform:[0,-6,0], liftLower:[0,-6,2.45],
  stairTop2:[-26,0,0], stairBottom2:[-35,-6,0], stairClear2:[-37,-6,0], stairBypass2:[-37,-6,2.45],
  stairTop1:[36,0,0], stairUpper1:[35,0,0], stairApproach1:[35,0,2.55],
  stairBottom1:[47,-6,0], stairClear1:[49,-6,0], stairBypass1:[49,-6,2.45]
};

// In station-local coordinates, measured from +Z towards +X. Service
// stops are on the customer side of the counter, off the through route.
const H=Math.PI/2;
export const o1Faces={
  locker1:-H,locker2:Math.PI,locker3:Math.PI,wc:0,counter1:-H,counter2:H,
  ticket1:H/2,ticket2:-H,liftLobby:H,liftApron:-H,paid:Math.PI,liftLower:Math.PI
};

// Street-facing banks are opposite handed. Looking up from B1 the
// right-hand machine runs up. Keep these offsets shared with the mesh.
export const o1Belts=[1,2].flatMap(id=>['up','down'].map((side,i)=>{
  const offset=id===1?[2.4,3.91][i]:[-3.91,-2.4][i];
  const name=side+id,[x,,z]=o1Nodes['stairs'+id];
  const at=(run,y)=>id===1?[x+run,y,z-offset]:[x+offset,y,z+run];
  o1Nodes[name+'Lobby']=at(id===1?-2.6:-3.15,0);
  o1Nodes[name+'Foot']=at(0,0);
  o1Nodes[name+'Head']=at(12,6);
  o1Nodes[name+'Apron']=at(13.4,6);
  return {id,side,offset,name};
}));

const chain=(...names)=>names.slice(1).map((n,i)=>[names[i],n]);
export const o1Edges = [
  ...chain('platform','platform2','escalator2','top2','landing2','paidEast'),
  ...chain('platform','platform1','liftLower','bypass','lower1','escalator1','top1','landing1','paidWest'),
  ...chain('liftLower','liftPlatform','liftPaid','paid'),
  ...chain('landing2','stairTop2','stairBottom2','stairClear2','stairBypass2','platform1'),
  ...chain('paidWest','stairApproach1','stairUpper1','stairTop1','stairBottom1','stairClear1','stairBypass1','bypass'),
  ...chain('paidEast','paid','paidWest'),
  ...chain('paidEast','paid2','approach2','gate2','hall2','locker2'),
  ['hall1','counter1'],['corner1','ticket1'],['hall2','counter2'],['hall2','ticket2'],
  ...chain('hall1','hallTurn','turn2'),
  ...chain('hall2','turn2','foyer2','stairs2','street2','exit2'),
  ...chain('foyer2','lockerTurn','arcade2','access2'),['lockerTurn','locker3'],
  ...chain('access2','passage2','wc'),
  ...chain('paidWest','paid1','approach1','gate1','hall1','corner1','locker1'),
  ...chain('corner1','side1','westHall','westTurn','liftTurn','foyer1','stairs1','street1','exit1'),
  ...chain('liftTurn','liftLobby','liftBase','liftStreet')
];
