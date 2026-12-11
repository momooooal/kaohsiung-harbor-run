import {bankApproach,hedongWalk,bankExit,minshengCross,minshengFront} from './hedong-bank.js';
import {centralSidewalks} from './central-sidewalks.js';

// Ground-level Love River path, OSM 597012707 approaching the bridge from the
// south. The lower riverside walkway, bridge deck and Hedong's northbound
// crossing occupy different lines. Do not project a camera in traffic here.
const quayStart=[22.6169448,120.2933876],bridgeEnd=[22.6205786,120.290756],bridgeTurn=[22.6205524,120.2899223];
const quayWalk=[quayStart,[22.6171181,120.2934429],[22.6173065,120.2934688],
  [22.6175347,120.2934803],[22.6177683,120.2934745],[22.6178771,120.293463],
  [22.6181132,120.293394],[22.618644,120.2931755],[22.6189496,120.2929304],
  [22.6190285,120.2928299],[22.6191468,120.2927053],[22.619205,120.292644],
  [22.6194325,120.2922925],[22.6198619,120.2914105],[22.6200529,120.2910253],
  [22.6201962,120.2908556],[22.6203634,120.2908125],[22.6204908,120.2908068],
  [22.6205005,120.2908069],[22.6205252,120.2907947],[22.6205795,120.2907678],bridgeEnd];
const minshengWest=[...minshengFront,[22.6239029,120.2921232],[22.6239508,120.2922808],
  [22.6239689,120.2923342],[22.6239814,120.2923713],[22.6243718,120.2935508],
  [22.6243778,120.2935694],[22.6244163,120.2936781],[22.6244446,120.2937802],
  [22.6244608,120.2938276],[22.6249682,120.2953096],[22.6249586,120.2953344],
  [22.6249982,120.2954384]];
const minshengEast=centralSidewalks.find(s=>s.id==='minsheng-south').coordinates;
export const centralRiverSections=[
  {from:quayStart,to:bridgeEnd,walk:quayWalk},
  {after:bridgeTurn,from:bridgeEnd,to:[22.6233528,120.2905408],
    walk:[bridgeEnd,...bankApproach,...hedongWalk.slice(1),...bankExit.slice(1)]},
  {from:[22.6233528,120.2905408],to:[22.6250718,120.2954182],
    walk:[...minshengCross,...minshengWest.slice(1),minshengEast[0]]},
  {from:[22.6250718,120.2954182],to:[22.6256254,120.2976234],
    walk:[...minshengEast,[22.6255115,120.2971533],[22.6255264,120.2971947],
      [22.6255541,120.2972717],[22.6255834,120.2973591],[22.6256145,120.2974395],
      [22.6256373,120.2975029],[22.6256254,120.2976234]]}
];
