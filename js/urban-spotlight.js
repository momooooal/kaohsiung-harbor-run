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

export function urbanSpotlight({nearby,key,group,panel,beam,P}){
  if(!nearby.has(key(...platformWest)))return;
  const rail=(a,b,side,y,h,w,color)=>panel(at(a,side),at(b,side),y,h,w,color);
  const ink=0x474d4b,top=0x656c65,metal=0xa9aaa3,fascia=0x696c58;
  // Dimensions are visual estimates. The shelters face the road. Their
  // advertising designs change; the four frames use neutral colour fields.
  const colors=[0xc4c0b1,0x9bb2a2,0xcfb981,0xaaa093];
  for(const [index,start] of [0.5,span/2+1.6].entries()){
    const end=start+9.3;
    rail(start,end,2.10,2.73,.12,2.65,top);
    for(const side of [.83,3.38])rail(start,end,side,2.66,.20,.10,fascia);
    for(const n of [start+.10,(start+end)/2,end-.10]){
      rail(n-.10,n+.10,1.0,1.42,2.60,.21,ink);
      rail(n-.20,n+.20,1.0,.13,.11,.35,metal);
    }
    for(let bay=0;bay<2;bay++){
      const x=start+bay*4.65,ground=.39;
      rail(x+.15,x+4.50,1.0,1.49,2.08,.17,ink);
      rail(x+.29,x+4.36,1.103,1.48,1.77,.036,colors[index*2+bay]);
      rail(x+.29,x+4.36,.90,1.48,1.77,.035,0xafa99c);
      rail(x+.22,x+4.43,3.04,ground+.13,.11,.42,metal);
      for(const p of [x+.68,x+3.97])
        beam(P(at(p,3.04),.1),P(at(p,3.04),ground+.09),.082,ink);
    }
  }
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
