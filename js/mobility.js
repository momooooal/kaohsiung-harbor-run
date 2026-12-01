import {accessNotes} from '../data/access-followup.js';
import {previewCourse} from './preview-course.js';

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
      edges.set(edgeKey(leg.coordinates[i], leg.coordinates[i+1]), segment);
    }
  }
  return {edges, route, modes:report.modeNames};
}
export const edgeKey = (a,b) => JSON.stringify([a,b]);
export const labels = {conditional:'有條件通行', dismount:'下車牽行', blocked:'需改道或確認通路', unverified:'尚未確認', supported:'有證據支持可通行'};
export function advice(segment, mode) {
  if (!segment) return '此段走法尚未確認，請依現場指示。';
  const m = segment.modes[mode];
  const note = accessNotes.find(item => item.segments.includes(segment.id));
  return segment.name+' · '+labels[m.status]+'。'+m.reason+' '+m.action.replace(/^建議處理（未套用網站）：/, '')+(note?' '+note.text:'');
}
export function mainLegs(route) {
  if (route.variantId !== 'harbor-108') return route.geometry;
  const p = previewCourse(route);
  return [{direction:'out',coordinates:[...p.coordinates.slice(p.start,p.fork+1),...p.coordinates.slice(p.join+1)]}];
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
