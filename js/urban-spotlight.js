import {streetPalms} from './street-palms.js';

// June 2026 and April 2024 Wufu Road panoramas show two pairs of bays,
// with an open passage between them. Way 1335860851 is the whole boarding
// platform, not a single enclosed building. The adopted path skirts its back.
const platformWest=[1055.4,-1444.1],platformEast=[1077.4,-1452.3];
const span=Math.hypot(platformEast[0]-platformWest[0],platformEast[1]-platformWest[1]);
const along=[(platformEast[0]-platformWest[0])/span,(platformEast[1]-platformWest[1])/span];
function at(station,towardRoad){
  return [platformWest[0]+along[0]*station-along[1]*towardRoad,
    platformWest[1]+along[1]*station+along[0]*towardRoad];
}

export function wufuShelterPaving(quad){
  // The park apron (OSM 1571285585) ends before the boarding platform.
  // The view between both shelters (H3yOkyJE8_jucDJCr9DxgQ, 2015-11)
  // shows a paved join and a pale edge band. Stop before the planted islands.
  const west=[1054.2,-1450],east=[1076.6,-1457.6];
  quad(west,at(.45,-.62),east,at(span,-.62),.071,'wufuApron');
  quad(at(.45,-.62),at(.45,0),at(span,-.62),at(span,0),.071,'slabs');
}

export function urbanSpotlight({nearby,key,group,panel,beam,P}){
  if(!nearby.has(key(...platformWest)))return;
  const rail=(a,b,side,y,h,w,color)=>panel(at(a,side),at(b,side),y,h,w,color);
  const ink=0x474d4b,top=0x656c65,metal=0xa9aaa3,fascia=0x696c58;
  // Dimensions are visual estimates. The shelters face the road. Their
  // advertising designs change; the four frames use neutral colour fields.
  const colors=[0xc4c0b1,0x9bb2a2,0xcfb981,0xaaa093];
  for(const [index,start] of [0.5,span/2+1.6].entries()){
    const end=start+9.3,middle=(start+end)/2;
    rail(start,end,2.10,2.73,.12,2.65,top);
    for(const side of [.83,3.38])rail(start,end,side,2.66,.20,.10,fascia);
    for(const n of [start+.10,middle,end-.10]){
      rail(n-.10,n+.10,1.0,1.42,2.60,.21,ink);
      rail(n-.20,n+.20,1.0,.13,.11,.35,metal);
    }
    // June 2026, looking back from the two Wufu approaches: a dark timetable
    // case splits each shelter's two cases. The opening between the shelters
    // leads across the boarding platform to the path on the park side.
    rail(middle-.61,middle+.61,1.02,1.45,2.37,.28,ink);
    rail(middle-.43,middle+.43,1.18,1.58,1.40,.035,0xc2c2a9);
    for(const y of [1.06,1.20,1.34,1.56,1.70,1.84,2.04])
      rail(middle-.34,middle+.34,1.21,y,.024,.017,0x828775);
    for(const [bay,[a,b]] of [[start+.15,middle-.63],[middle+.63,end-.15]].entries()){
      rail(a,b,1.0,1.57,2.01,.17,ink);
      rail(a+.11,b-.11,1.103,1.58,1.70,.036,colors[index*2+bay]);
      rail(a+.11,b-.11,.90,1.58,1.70,.035,0xafa99c);
      // Park-side cases stand on short legs. These backlit frames are
      // visible from the park path (2015-11) and in profile from Wufu
      // (2026-06); their changing advertisements aren't modelled.
      rail(a,b,.87,.55,.10,.12,0x626a68);
      rail(a,b,.87,2.49,.12,.12,ink);
      for(const u of [a+.07,b-.07]){
        rail(u-.045,u+.045,.87,1.52,1.90,.10,ink);
        rail(u-.065,u+.065,.96,.32,.42,.14,metal);
      }
      rail(a,b,1.16,2.52,.16,.09,0x343b38);
      for(const p of [a+.66,b-.66])
        beam(P(at(p,2.27),.11),P(at(p,2.27),.49),.073,ink);
      rail(a+.44,b-.44,2.27,.51,.10,.44,metal);
    }
    // Road paint, outside the kerb. No markings on the running line.
    rail(start-.3,end+.35,6.15,.060,.012,.105,0xe9e5d6);
    for(const s of [start-.3,end+.35])
      panel(at(s,3.88),at(s,6.15),.060,.012,.095,0xe9e5d6);
  }
  for(const s of [10.1,span/2+1.45])
    beam(P(at(s,3.53),.115),P(at(s,3.53),.70),.055,0xcab561);
  // These separate park lights stand WEST of the shelters. Two oblique
  // June 2026 views from opposite ends show the three columns in a narrow
  // planted curb strip. Their bearings intersect here (not at the nearby
  // OSM statue node). Heights, colours and planting depth are approximations.
  const lights=[[1017.2,-1430.6],[1021.5,-1432.3],[1025.8,-1433.8]];
  const offset=(p,n,s)=>[p[0]+n*along[0]-s*along[1],p[1]+n*along[1]+s*along[0]];
  const palm=[1050.5,-1442.8]; // Bearings to the trunk from two June 2026 roadway cameras.
  const crowns=streetPalms({key,group,beam,P},'城市光廊候車區西側棕櫚');
  crowns.add(palm,8.7);crowns.finish();
  panel(offset(palm,-4.5,0),offset(palm,3.25,0),.28,.42,1.58,0x697b4e);
  for(const edge of [-.82,.82])
    panel(offset(palm,-4.6,edge),offset(palm,3.3,edge),.15,.16,.13,0xaaa99c);
  const first=lights[0],last=lights[2];
  panel(offset(first,-2.1,0),offset(last,3.2,0),.26,.38,1.52,0x6b7955);
  for(const edge of [-.80,.80])
    panel(offset(first,-2.2,edge),offset(last,3.3,edge),.16,.16,.13,0xa7a59a);
  for(const p of lights){
    const front=(n1,n2,s,y,h,w,col)=>panel(offset(p,n1,s),offset(p,n2,s),y,h,w,col);
    front(-.28,.28,0,3.10,5.75,.66,0x445c59);
    const bands=[[.65,.28,0x327263],[1.07,.56,0x447d74],[1.98,1.25,0x99ad64],
      [3.53,1.84,0xc4ab63],[4.91,.89,0xcabc7a],[5.67,.63,0x418d9c]];
    for(const [y,h,col] of bands){
      front(-.24,.24,.34,y,h,.035,col);
      front(-.24,.24,-.34,y,h,.035,col);
    }
    front(-.34,.34,0,6.02,.14,.77,0x527d86);
  }
}
