import {stationsAlong} from './preview-course.js';
import {shihjiaPoint} from './shihjia-alignment.js';

// Read only ordered lat/lon pairs from the existing, public track. Do not
// import timestamps, elevation or device metadata into the walking surface.
export function readRun(xml){
  const track=Array.from(xml.matchAll(/<trkpt\b[^>]*lat="([^"]+)"\s+lon="([^"]+)"/g),
    m=>[Number(m[1]),Number(m[2])]);
  if(track.length!==4738||xml.split('<trkseg>').length!==2||
     track.some(([lat,lon])=>!(lat>22.59&&lat<22.63&&lon>120.26&&lon<120.32)))
    throw Error('Unexpected harbor recording');
  return track;
}

export async function recordedRun(){
  const res=await fetch(new URL('../assets/gpx/kaohsiung-harbor-run-20261212.gpx',import.meta.url));
  if(!res.ok)throw Error('Harbor GPX unavailable');
  return readRun(await res.text());
}

// P1–41: the run begins northwest of the old approach. Use the dry side
// of the exit 4 glass enclosure and blend into the existing exit 1 apron.
export function startApron(track,project){
  return [1,5,9,16,21,26,32,37,40].map(n=>{
    const p=project(track[n-1]);
    if(n===21||n===26){
      const s=(p.x-1881.2)*Math.sin(145*Math.PI/180)-(p.z-507.1)*Math.cos(145*Math.PI/180);
      const [x,z]=shihjiaPoint(s,8.9);
      p.set(x,0,z);
    }
    return p;
  });
}

export function recordedLane(lane,track,project){
  const lead=startApron(track,project);
  const full=lead.concat(lane.full),main=lead.concat(lane.main);
  return {...lane,full,main,fullLengths:stationsAlong(full),mainLengths:stationsAlong(main),
    origin:0,laneIndices:lane.laneIndices.map(i=>i+lead.length),
    forkIndex:lane.forkIndex+lead.length,joinIndex:lane.joinIndex+lead.length};
}
