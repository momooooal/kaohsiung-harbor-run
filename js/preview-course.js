import {approach, chenggong, gymSpur} from '../data/harbor-course.js';
import {visionCourse} from './vision-course.js';
import {centralGroundLegs} from '../data/ground-passages.js';
import {ferryWalk} from '../data/binhai-ferry-walk.js';
import {kaixuanToMall} from './kaixuan-link-course.js';

// Indices here refer to the assembled geographic path, before clearance offsets.
export function previewCourse(route) {
  if (route.variantId === 'heart-5') return visionCourse(route.geometry);
  if (route.variantId === 'central-52') {
    const legs=centralGroundLegs(route.geometry);
    return {coordinates:legs.flatMap(g=>g.coordinates),legIds:legs.flatMap(g=>g.coordinates.map(()=>g.segmentId)),clearanceGeometry:legs.map(g=>g.coordinates)};
  }
  const original = route.geometry.flatMap(leg => leg.coordinates);
  if (route.variantId !== 'harbor-108') return {coordinates: original};
  const omission = route.mapOmissions?.find(part => part.segmentId === 'harbor-108-out');
  if (!omission) throw Error('The revised harbor segment must be reconciled with the new map.');
  const junction = chenggong.findIndex(p => p[0] === gymSpur[0][0] && p[1] === gymSpur[0][1]);
  const before = [...approach, ...kaixuanToMall(original.slice(0, omission.from)), ...chenggong.slice(0, junction + 1)];
  const there = gymSpur.slice(1);
  const back = gymSpur.slice(0, -1).reverse();
  const after = [...chenggong.slice(junction + 1), ...ferryWalk(original.slice(omission.to + 1))];
  return {
    coordinates: [...before, ...there, ...back, ...after],
    start: approach.length,
    fork: before.length - 1,
    gym: before.length + there.length - 1,
    join: before.length + there.length + back.length - 1
  };
}

export function clearanceGeometry(route,course) {
  return course.clearanceGeometry ?? (course.fork===undefined?route.geometry.map(g=>g.coordinates):[course.coordinates]);
}

export function stationsAlong(points) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + points[i].distanceTo(points[i - 1]));
  return lengths;
}

// Project on a path edge. Long street blocks often have no vertex at the door.
export function nearestDistance(points, lengths, target) {
  const line = new THREE.Line3(), foot = new THREE.Vector3();
  let best = Infinity, distance = 0;
  for (let i = 1; i < points.length; i++) {
    line.set(points[i - 1], points[i]).closestPointToPoint(target, true, foot);
    const gap = foot.distanceToSquared(target);
    if (gap < best) {
      best = gap;
      distance = lengths[i - 1] + foot.distanceTo(points[i - 1]);
    }
  }
  return distance;
}

