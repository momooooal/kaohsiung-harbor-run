import {stationWalkingPoint} from './shihjia-alignment.js';
import {stationsAlong} from './preview-course.js';

// Distances in this module are horizontal scene metres. The start extension and
// optional gym detour are kept available without including them in the formal run.
export function assemblePreviewLane(course, routeId, project, clearance) {
  const centerline = [], rawIndices = [], laneIndices = [], full = [];
  for (const pair of course.coordinates) {
    const point = stationWalkingPoint(routeId, project(pair));
    if (!centerline.length || point.distanceTo(centerline.at(-1)) > .05) centerline.push(point);
    rawIndices.push(centerline.length - 1);
  }
  for (const [i, point] of centerline.entries()) {
    const lane = clearance?.[i]?.map(([x,z]) => point.clone().set(x,0,z)) || [point];
    for (const vertex of lane) {
      if (!full.length || vertex.distanceTo(full.at(-1)) >= .006) full.push(vertex);
    }
    laneIndices.push(full.length - 1);
  }
  const fullLengths = stationsAlong(full);
  const at = tag => laneIndices[rawIndices[course[tag]]];
  const harbor = course.fork !== undefined;
  const forkIndex = harbor ? at('fork') : undefined, joinIndex = harbor ? at('join') : undefined;
  const main = harbor ? [...full.slice(0,forkIndex+1), ...full.slice(joinIndex+1)] : full;
  const mainLengths = harbor ? stationsAlong(main) : fullLengths;
  const origin = harbor ? fullLengths[at('start')] : 0;
  return {full, fullLengths, main, mainLengths, origin, rawIndices, laneIndices, forkIndex, joinIndex};
}
