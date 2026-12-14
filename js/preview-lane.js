import {stationWalkingPoint} from './shihjia-alignment.js';
import {stationsAlong} from './preview-course.js';
import {shidaiPedestrianLane} from './shidai-crossings.js';
import {exhibitionPedestrianLane,exhibitionStopIndex} from './exhibition-pedestrian-lane.js';
import {centralReturnLane} from './central-return-lane.js?v=park-3';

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
    for (const vertex of lane) {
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
