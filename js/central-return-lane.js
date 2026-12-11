import {centralReturnSections} from '../data/central-return-walk.js';
import {centralRiverSections} from '../data/central-river-walk.js';
import {centralTerminalSections} from '../data/central-terminal-walk.js';
import {nearestDistance,stationsAlong} from './preview-course.js';

// Keep original leg/stop indices while retaining every mapped sidewalk bend
// between them. A road vertex at a roundabout must not cut across its chord.
export function centralReturnLane(course,project) {
  const mapped = new Map();
  if (course.version!=='central-google-walk-20261209') return mapped;
  const indexOf = (target,from) => course.coordinates.findIndex((p,i)=>
    i>=from && p[0]===target[0] && p[1]===target[1]);
  for (const {from,to,walk,after} of [...centralTerminalSections,...centralRiverSections,...centralReturnSections]) {
    const first=indexOf(from,after?indexOf(after,0)+1:0),last=indexOf(to,first+1);
    if(first<0 || last<0) continue;
    const line=walk.map(project),lengths=stationsAlong(line);
    if(!mapped.has(first)) mapped.set(first,[line[0]]);
    let edge=1,distance=0;
    for(let i=first+1;i<=last;i++){
      const next=i===last?lengths.at(-1):Math.max(distance,nearestDistance(line,lengths,project(course.coordinates[i])));
      const vertices=[];
      while(edge<line.length && lengths[edge]<=next){vertices.push(line[edge]);edge++;}
      if(edge<line.length){
        const t=(next-lengths[edge-1])/(lengths[edge]-lengths[edge-1]);
        vertices.push(line[edge-1].clone().lerp(line[edge],t));
      }
      if(!vertices.length)vertices.push(line.at(-1));
      mapped.set(i,vertices);
      distance=next;
    }
  }
  return mapped;
}
