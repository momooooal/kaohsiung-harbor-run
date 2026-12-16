// OSM way 215797527. The spur terminates on the west wall; keep a standing
// space on that same footway. The surveyed toilet location is a separate POI.
export const panhuaWall = [22.65206,120.296293];
export const panhuaApproach = [22.6520633,120.296277];
export function outsidePanhua(point) {
  return point[0] === panhuaWall[0] && point[1] === panhuaWall[1] ? panhuaApproach : point;
}
