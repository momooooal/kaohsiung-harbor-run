// Former ticket booth, OSM 1274634217. Local east/south metres.
export const parkShowcase=[[510.6,-4564.1],[513.8,-4560.2],[517.7,-4563.4],[514.5,-4567.3]];
const approach=[[505.4,-4566.2],[510.8,-4567]];
const pavingY=.069;
const clamp=t=>Math.max(0,Math.min(1,t));

export function showcasePaving(line,width,quad){
  const [start,end]=approach;
  if(line.length!==2||line[0][0]!==start[0]||line[0][1]!==start[1]||
      line[1][0]!==end[0]||line[1][1]!==end[1])return false;
  const [corner,side,,river]=parkShowcase;
  const sideLength=Math.hypot(river[0]-corner[0],river[1]-corner[1]);
  const u=[(river[0]-corner[0])/sideLength,(river[1]-corner[1])/sideLength];
  const v=[(side[0]-corner[0])/sideLength,(side[1]-corner[1])/sideLength];
  const at=(s,t)=>[corner[0]+s*u[0]+t*v[0],corner[1]+s*u[1]+t*v[1]];
  // Grey pavers and a narrow planting strip flank the booth in the city's
  // December 2025 published photo. Only draw the two sides at the approach.
  const outer=-2.5,planting=-.55,far=sideLength+1;
  quad(at(outer,outer),at(outer,planting),at(far,outer),at(far,planting),pavingY,'showcasePavers');
  quad(at(outer,planting),at(planting,planting),at(outer,far),at(planting,far),pavingY,'showcasePavers');
  // Finish both edges of the mapped spur at the angled edge of the apron.
  // The approach itself is not resolved closely enough to specify its joints.
  const dx=end[0]-start[0],dz=end[1]-start[1],len=Math.hypot(dx,dz);
  const edges=[-width/2,width/2].map(offset=>{
    const a=[start[0]-offset*dz/len,start[1]+offset*dx/len];
    const from=(a[0]-corner[0])*v[0]+(a[1]-corner[1])*v[1];
    const t=(outer-from)/(dx*v[0]+dz*v[1]);
    return [a,[a[0]+dx*t,a[1]+dz*t]];
  });
  quad(edges[0][0],edges[1][0],edges[0][1],edges[1][1],pavingY,'slabs');
  return true;
}

// Blend the existing approach height at its outer end. The formal path
// and the position of the exhibit remain independent of this contact fix.
export function showcaseContact(x,z,localBottom){
  if(x<496||x>521||z< -4579||z> -4551)return 0;
  const [a,b]=approach,dx=b[0]-a[0],dz=b[1]-a[1];
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));
  const distance=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
  const blend=clamp((7-distance)/4);
  return blend*(pavingY-.14-localBottom);
}
