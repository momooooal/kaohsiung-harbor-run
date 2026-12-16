import {harborMapGymBranch as gymSpur,equalPoint} from '../data/harbor-map-gym-link.js';
import {approach} from '../data/harbor-course.js';
import {visionCourse} from './vision-course.js';
import {centralGroundLegs} from '../data/ground-passages.js';

// Indices here refer to the assembled geographic path, before clearance offsets.
export function previewCourse(route) {
  if (route.variantId === 'heart-5') return visionCourse(route.geometry);
  if (route.variantId === 'central-52') {
    const legs=centralGroundLegs(route.geometry);
    return {coordinates:legs.flatMap(g=>g.coordinates),version:legs[0]?.courseVersion,legIds:legs.flatMap(g=>g.coordinates.map(()=>g.segmentId)),clearanceGeometry:legs.map(g=>g.coordinates)};
  }
  const original = route.geometry.flatMap(leg => leg.coordinates);
  if (route.variantId !== 'harbor-108') return {coordinates: original};
  const junction = original.findIndex(([lat,lon]) => lat===gymSpur[0][0] && lon===gymSpur[0][1]);
  if (junction<0) throw Error('正式路徑缺少展覽館支線接點');
  const fork=approach.length+junction;
  const gym=fork+gymSpur.length-1, join=gym+gymSpur.length-1;
  const coordinates=[...approach,...original];
  if(!equalPoint(coordinates[gym],gymSpur.at(-1))||!equalPoint(coordinates[join],gymSpur[0]))throw Error('泓荒往返資料不同步');
  return {coordinates,start:approach.length,fork,gym,join};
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

