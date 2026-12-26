// Approximate local metres, aligned to the O1 station plan (Exit 2 on left).
// B2 = -6, B1 = 0, public entrance landings = 6. Each turn is an explicit
// waypoint. The public passage along the edge bypasses the paid zone.
export const o1Nodes = {
  platform:[-4,-6,0], platform2:[-9,-6,0], platform1:[-4,-6,2.45],
  bypass:[5,-6,2.45], lower1:[9,-6,0],
  escalator2:[-11,-6,0], top2:[-23,0,0], landing2:[-25,0,0],
  escalator1:[11,-6,0], top1:[23,0,0], landing1:[25,0,0],
  paid:[0,0,2.55], paidWest:[25,0,2.55], paidEast:[-25,0,2.55],
  paid2:[-35,0,2.55], approach2:[-37,0,0], gate2:[-39,0,0],
  hall2:[-43,0,0], locker2:[-43,0,-1.02], turn2:[-43,0,5.85],
  foyer2:[-48,0,5.85], stairs2:[-48,0,9], street2:[-48,6,21], exit2:[-48,6,23],
  arcade2:[-57.05,0,5.85], access2:[-57.05,0,11.8], locker3:[-56.2,0,11.8],
  passage2:[-57.05,0,23], wc:[-50,0,23],
  paid1:[51,0,2.55], approach1:[53,0,-1.75], gate1:[55,0,-1.75],
  hallTurn:[58.6,0,5.85], hall1:[58.6,0,-1.75], corner1:[62,0,-1.75], locker1:[61.6,0,-3.65],
  side1:[62,0,-8], foyer1:[62,0,-14], stairs1:[64,0,-14],
  street1:[76,6,-14], exit1:[78,6,-14]
};

const chain=(...names)=>names.slice(1).map((n,i)=>[names[i],n]);
export const o1Edges = [
  ...chain('platform','platform2','escalator2','top2','landing2','paidEast'),
  ...chain('platform','platform1','bypass','lower1','escalator1','top1','landing1','paidWest'),
  ...chain('paidEast','paid','paidWest'),
  ...chain('paidEast','paid2','approach2','gate2','hall2','locker2'),
  ...chain('hall1','hallTurn','turn2'),
  ...chain('hall2','turn2','foyer2','stairs2','street2','exit2'),
  ...chain('foyer2','arcade2','access2','locker3'),
  ...chain('access2','passage2','wc'),
  ...chain('paidWest','paid1','approach1','gate1','hall1','corner1','locker1'),
  ...chain('corner1','side1','foyer1','stairs1','street1','exit1')
];
