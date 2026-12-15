// P3456–3540. Westbound between the Dayong apron and the back of C13.
// P3460–3516 are on the two-way promenade, not the car park entry lane.
// At C13 use the outside of the surveyed platform/shelter (the raw fixes
// overlap the glazing) and the mapped opening between the west railings.
export const promenade=[
  [807.2,1.56],[811,2.8],[817.5,5],[823,6],[843,6.5],[872,5.9],
  [903,4.5],[937,3.87],[962,2.65],[972,1.68],[979.5,.7],
  [985,.06],[994,-.66],[1009,-2.23],[1021,-3.98],[1032,-4.47],[1034.44,-4.51]
];
export function walkEdge(w){
  const i=promenade.findIndex(([end])=>end>=w);
  if(i<0)return promenade.at(-1)[1];
  if(i===0)return promenade[0][1];
  const [a,y]=promenade[i-1],[b,z]=promenade[i];
  return y+(z-y)*(w-a)/(b-a);
}
