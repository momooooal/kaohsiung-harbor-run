// West side of Zhongshan 2nd Road, outside the department store. Two road
// panoramas, June 2026 (6Ky5Df-D61vQhxAeaBznYg and T2VjiVx9bbGznoS2oQo4PA),
// show two open waiting places with street-facing benches, display backs,
// short caps and timetable plates. Keep the route on their building side.
// The kerb line follows the street edge of municipal sidewalk polygon 8513.
const curb=[1518.92,-322];
const south=[.337,.942],inland=[-.942,.337];
const at=(along,setback)=>[curb[0]+south[0]*along+inland[0]*setback,curb[1]+south[1]*along+inland[1]*setback];

export function sanduoWaitingArea({panel}){
  function lengthwise(a,b,s,y,h,thickness,color){panel(at(a,s),at(b,s),y,h,thickness,color);}
  // Advertising artwork and changing timetables are left off the frames.
  for(const center of [-3.4,3.5]){
    const a=center-1.65,b=center+1.65;
    lengthwise(a,b,1.29,1.32,1.11,.14,0x424640);
    lengthwise(a+.12,b-.13,1.21,1.32,.88,.035,0x67726e);
    lengthwise(a+.12,b-.13,1.38,1.32,.88,.035,0x777e73);
    lengthwise(a-.12,a+.12,1.29,1.24,2.34,.36,0xdaddd2);
    lengthwise(b-.085,b+.085,1.29,1.17,2.18,.17,0x383e3d);
    lengthwise(a-.13,b+.16,1.28,2.32,.13,.31,0x59635d);
    lengthwise(b-.23,b-.045,1.18,1.60,.48,.03,0xdee1d6);
    lengthwise(center-.97,center+.97,.88,.56,.15,.40,0xe2e1d8);
    for(const d of [center-.80,center+.80])lengthwise(d-.10,d+.10,.88,.28,.40,.39,0xcdcec6);
  }
}
