import {stationWalkingPoint} from './shihjia-alignment.js';
import {stationsAlong} from './preview-course.js';
import {shidaiPedestrianLane} from './shidai-crossings.js';
import {exhibitionPedestrianLane,exhibitionStopIndex} from './exhibition-pedestrian-lane.js';
import {centralReturnLane} from './central-return-lane.js?v=park-3';

// On the R13 approach both journeys pass the same beds in station-precincts.
// At Longde keep to the paved shop side of that module's planting strip.
// Start with the existing clearance vertices (including the crossing turns),
// never modifying the route, its service turnoffs or the clearance cache.
function boaiFootway(p) {
  const {x,z}=p;
  if(z < -5135 && z > -5212) {
    const east=.985*(x-1360)-.172*(z+5213);
    if(east > -1.6 && east < 1.5) return p.clone().setX(x+(1.5-east)/.985);
  }
  // Aim between the two staggered corner posts on entry and return.
  if(z > -4909 && z < -4907 && x > 1374 && x < 1376) return p.clone().setX(1375.44);
  if(z >= -4907 && z < -4863 && x > 1374 && x < 1384) {
    // The line of tree centres is f(d,-2.05) in the precinct. Follow the
    // inside edge, then ease out onto the apron of the glass showroom.
    const trees=1377.28-2.05+.144*(z+4920.33-.144*2.05);
    const inside=Math.min(trees-1.88,1377.55+.065*(z+4900));
    if(x>inside) return p.clone().setX(inside);
  }
  return p;
}

// Distances in this module are horizontal scene metres. The start extension and
// optional gym detour are kept available without including them in the formal run.
export function assemblePreviewLane(course, routeId, project, clearance) {
  const centerline = [], rawIndices = [], laneIndices = [], full = [];
  const crossingLanes=new Map();
  const exhibition=routeId==='harbor-108'?exhibitionStopIndex(course.coordinates):-1;
  const parkWalk=routeId==='central-52'?centralReturnLane(course,project):new Map();
  const walkingVertices=new Map();
  for (const [index,pair] of course.coordinates.entries()) {
    // Only the optional approach still uses the older station centreline.
    // The official walking coordinates already follow the school-side pavement.
    const projected=project(pair);
    const point = index<course.start ? stationWalkingPoint(routeId,projected) : projected;
    if (!centerline.length || point.distanceTo(centerline.at(-1)) > .05) centerline.push(point);
    rawIndices.push(centerline.length - 1);
    if(parkWalk.has(index)){
      // The itinerary repeats the C9 stop coordinate at its leg boundary.
      // Preserve intermediate sidewalk/crossing vertices up to that stop.
      const key=centerline.length-1;
      walkingVertices.set(key,[...(walkingVertices.get(key)||[]),...parkWalk.get(index)]);
    }
    if(routeId==='harbor-108'){
      const crossing=shidaiPedestrianLane(pair)??(exhibition<0?null:exhibitionPedestrianLane(pair,index<exhibition));
      if(crossing)crossingLanes.set(centerline.length-1,crossing);
    }
  }
  for (const [i, point] of centerline.entries()) {
    const lane = walkingVertices.get(i) ?? (crossingLanes.get(i)??clearance?.[i])?.map(([x,z]) => point.clone().set(x,0,z)) ?? [point];
    for (const v of lane) {
      const vertex=routeId==='heart-5'?boaiFootway(v):v;
      if (!full.length || vertex.distanceTo(full.at(-1)) >= .006) full.push(vertex);
    }
    laneIndices.push(full.length - 1);
  }
  const fullLengths = stationsAlong(full);
  const at = tag => laneIndices[rawIndices[course[tag]]];
  const hasSpur = course.fork !== undefined;
  const forkIndex = hasSpur ? at('fork') : undefined, joinIndex = hasSpur ? at('join') : undefined;
  const main = hasSpur ? [...full.slice(0,forkIndex+1), ...full.slice(joinIndex+1)] : full;
  const mainLengths = hasSpur ? stationsAlong(main) : fullLengths;
  const origin = hasSpur ? fullLengths[at('start')] : 0;
  return {full, fullLengths, main, mainLengths, origin, rawIndices, laneIndices, forkIndex, joinIndex};
}
