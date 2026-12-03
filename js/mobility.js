import {accessNotes,chenggongReview} from '../data/access-followup.js';
import {bridgeTrafficReview} from '../data/kaohsiung-bridge-review.js';
import {c6Access} from '../data/chenggong-c6-access.js';
import {chenggong} from '../data/harbor-course.js';
import {previewCourse} from './preview-course.js';
import {bindVisionAccess,visionLegs} from './vision-course.js';
import {centralGroundLegs,bindCentralGround} from '../data/ground-passages.js';

const ids = ['harbor-108', 'central-52', 'heart-5'];
let pending;
export async function loadAudit(id) {
  if (!ids.includes(id)) return null;
  pending ??= fetch(new URL('../data/mobility-findings.json', import.meta.url)).then(r => {
    if (!r.ok) throw Error('audit unavailable');
    return r.json();
  }).catch(error => { pending = null; throw error; });
  const report = await pending;
  const route = report.routes.find(r => r.routeId === id);
  const edges = new Map();
  for (const segment of route.segments) {
    const leg = route.geometry.find(g => g.segmentId === segment.geometryId);
    for (let i = segment.from; i < segment.to; i++) {
      const a=leg.coordinates[i],b=leg.coordinates[i+1];
      edges.set(edgeKey(a,b,leg.segmentId),bridgeTrafficReview(segment,a,b));
    }
  }
  if(id==='heart-5')bindVisionAccess(edges,route.geometry,edgeKey);
  if(id==='central-52')bindCentralGround(edges,report.routes.find(r=>r.routeId==='harbor-108'),edgeKey);
  if(id==='harbor-108'){
    const leg=route.geometry[0].segmentId;
    for(let i=1;i<chenggong.length;i++){
      const key=edgeKey(chenggong[i-1],chenggong[i],leg);
      edges.set(key,c6Access(chenggong[i-1],chenggong[i],edges.get(key)||chenggongReview));
    }
  }
  return {edges, route, modes:report.modeNames};
}
export const edgeKey = (a,b,legId) => JSON.stringify([legId,a,b]);
export const labels = {conditional:'有條件通行', dismount:'下車牽行', blocked:'需改道或確認通路', unverified:'尚未確認', supported:'有證據支持可通行'};
export function advice(segment, mode) {
  if (!segment) return '此段走法尚未確認，請依現場指示。';
  const m = segment.modes[mode];
  const notes=accessNotes.filter(item=>item.segments.includes(segment.id))
    .map(item=>[item.text,item.byMode?.[mode]].filter(Boolean).join(''));
  return [segment.name+' · '+labels[m.status]+'。'+m.reason,m.action.replace(/^建議處理（未套用網站）：/, ''),...notes].join(' ');
}
export function mainLegs(route) {
  if (route.variantId === 'central-52') return centralGroundLegs(route.geometry);
  if (route.variantId === 'heart-5') return visionLegs(route.geometry);
  if (route.variantId !== 'harbor-108') return route.geometry;
  const p = previewCourse(route);
  return [{segmentId:route.geometry[0].segmentId,direction:'out',coordinates:[...p.coordinates.slice(p.start,p.fork+1),...p.coordinates.slice(p.join+1)]}];
}
export function transitLinks(audit) {
  const container=document.createElement('span');
  for (const stop of audit?.route.accessibleTransit || []) {
    if (!Array.isArray(stop.coordinates)) continue;
    const link=document.createElement('a');
    link.href='https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',destination:stop.coordinates.join(','),travelmode:'walking'});
    link.target='_blank';link.rel='noopener';link.className='btn outline';
    link.textContent=stop.station+' '+stop.exit+' 號出口電梯';
    container.append(link);
  }
  if(container.childElementCount)container.append(' 一般步行導航；電梯到路線的銜接仍待確認。');
  return container;
}
