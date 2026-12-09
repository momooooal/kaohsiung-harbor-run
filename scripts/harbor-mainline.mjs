import {inlandCourse} from '../data/harbor-map-gym-link.js';
import {kaixuanToMall} from '../js/kaixuan-link-course.js';
import {chenggong} from '../data/harbor-course.js';
import {ferryWalk} from '../data/binhai-ferry-walk.js';

// The survey geometry remains an immutable reference. Replace its shopping,
// waterfront and ferry sections before publishing the exterior-only mainline.
export function harborMainline(source) {
  const indexOf = point => source.findIndex(([lat,lon])=>lat===point[0] && lon===point[1]);
  const shop=indexOf(chenggong[0]), expo=indexOf(chenggong.at(-1));
  if (shop<0 || expo<=shop) throw Error('找不到夢時代與展覽館原線接點');
  return inlandCourse([...kaixuanToMall(source.slice(0,shop)), ...chenggong, ...ferryWalk(source.slice(expo+1))]);
}
