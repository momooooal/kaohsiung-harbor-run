import {centralSidewalks} from './central-sidewalks.js';
import {xinguangReturn} from './xinguang-junction.js';

// The Google itinerary describes the streets; its vehicle-lane vertices are
// not pavement. Surveyed west-side ways continue past R8 to Xinguang.
// © OpenStreetMap contributors: ways 914410182, 914410181, 782410974,
// 1257068165/6, 900702142 and 110041387; see central-sidewalks for Zhongshan.
const parkJoin = [22.62480097,120.29784842];
export const parkWestWalk = [
  parkJoin,[22.6239123,120.2982051],[22.6239031,120.2982088],
  [22.6238507,120.2982298],[22.6237954,120.298252],[22.6230504,120.2985232],
  [22.6230071,120.298528],[22.6229639,120.2985098],[22.6229394,120.2985357],
  [22.6229505,120.2986403],[22.6229414,120.2987215],[22.6229187,120.2988145],
  [22.6228861,120.2989064],[22.6228556,120.2989684],[22.6227835,120.299055],
  [22.6227781,120.2990607],[22.6227441,120.2990967],[22.6226852,120.2991442]
];
// Around the boarding bays, way 914410181 alone follows the planted curb.
// Follow the park-facing apron (pedestrian area 1571285585). The existing
// three lights, palm, kerbs, bench and shelter stay in their observed locations.
const wufuWalk = [
  parkWestWalk.at(-1),[22.622884,120.299754],[22.622982,120.299891],
  [22.623048,120.300031],[22.623075,120.300116],[22.623084,120.3002219],
  [22.6230929,120.3002531],[22.6231608,120.3004709],
  [22.6231602,120.3005998],[22.6232,120.300729]
];
const zhongshan = centralSidewalks.find(sidewalk=>sidewalk.id==='zhongshan').coordinates.slice(0,-1);
const library = [22.61070972,120.30168834];
const museumExit = [22.624855,120.2979462];

// Each section is anchored in this one itinerary. The extra walking vertices
// describe its pavement corners, not extra stops or additional loop mileage.
export const centralReturnSections = [
  {from:museumExit,to:[22.622557,120.2991212],walk:[museumExit,...parkWestWalk]},
  {from:[22.622557,120.2991212],to:[22.6231704,120.3009587],walk:wufuWalk},
  {from:[22.6231704,120.3009587],to:[22.6124651,120.3050295],walk:zhongshan},
  {from:[22.6124651,120.3050295],to:[22.6115904,120.3040993],walk:xinguangReturn},
  {from:[22.6115904,120.3040993],to:[22.6107678,120.301667],walk:[
    xinguangReturn.at(-1),[22.6115103,120.3040978],[22.6114948,120.3040476],
    [22.6112199,120.3031267],[22.6110773,120.3030068],[22.6110647,120.3029691],
    [22.6110288,120.3028624],[22.6110173,120.3028279],[22.6110342,120.302713],
    [22.6108516,120.3021364],[22.610782,120.3019166],library
  ]},
  {from:[22.6107678,120.301667],to:[22.6100421,120.2994761],walk:[
    library,[22.6106591,120.3015285],[22.6105965,120.3013309],[22.6105182,120.3010836],
    [22.6104698,120.3009185],[22.6100773,120.2996948],[22.6100139,120.2995209],
    [22.6100421,120.2994761]
  ]}
];
