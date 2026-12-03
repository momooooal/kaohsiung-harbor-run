import {stationWalkingPoint} from './shihjia-alignment.js';
import {stationsAlong} from './preview-course.js';

// Distances in this module are horizontal scene metres. The start extension and
// optional gym detour are kept available without including them in the formal run.
export function assemblePreviewLane(course, routeId, project, clearance) {
  const centerline = [], rawIndices = [], laneIndices = [], full = [];
  for (const [index,pair] of course.coordinates.entries()) {
    // Only the optional approach still uses the older station centreline.
    // The official walking coordinates already follow the school-side pavement.
    const projected=project(pair);
    const point = index<course.start ? stationWalkingPoint(routeId,projected) : projected;
    // At the park turnaround the mapped footway ends on the museum wall
    // (OSM node 5834591591). Leave room for the avatar and front wheel on
    // the same approach, on both visits to this shared out-and-back point.
    if (routeId === 'central-52' && pair[0] === 22.625463 && pair[1] === 120.298061) {
      const approach = project([22.625430,120.298074]).sub(point).normalize();
      point.addScaledVector(approach,1.15);
    }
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
  const hasSpur = course.fork !== undefined;
  const forkIndex = hasSpur ? at('fork') : undefined, joinIndex = hasSpur ? at('join') : undefined;
  const main = hasSpur ? [...full.slice(0,forkIndex+1), ...full.slice(joinIndex+1)] : full;
  const mainLengths = hasSpur ? stationsAlong(main) : fullLengths;
  const origin = hasSpur ? fullLengths[at('start')] : 0;
  return {full, fullLengths, main, mainLengths, origin, rawIndices, laneIndices, forkIndex, joinIndex};
}
