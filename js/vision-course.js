import {visionEastDeck, visionSouthApproach, visionNorthLanding} from '../data/vision-bridge.js';
import {stayOnLongxinBank} from '../data/ground-passages.js';
import {outsidePanhua} from '../data/panhua-approach.js';

// Keep the card's turning station, shifting it laterally from the traffic lanes.
const turningLatitude = 22.650341;
const northIndex = visionEastDeck.findIndex(p => p[0] > turningLatitude);
const south = visionEastDeck[northIndex - 1], north = visionEastDeck[northIndex];
const fraction = (turningLatitude - south[0]) / (north[0] - south[0]);
export const visionTurn = [turningLatitude, +(south[1] + fraction * (north[1] - south[1])).toFixed(8)];

const commonJunction = [22.649307,120.292192];
const shoreCorner = [22.649992,120.288201];
const same = (a,b) => a[0] === b[0] && a[1] === b[1];
function station(line, point) {
  const index = line.findIndex(p => same(p, point));
  if (index < 0) throw Error('願景橋銜接點已變動，請重新核對河岸走法。');
  return index;
}

// The adopted bank path already exists on the return leg. Travel in either
// direction on the connected river side of Tongmeng, staying on the south bank.
export function visionLegs(geometry) {
  const [out, back] = geometry.map(stayOnLongxinBank)
    .map(leg=>({...leg,coordinates:leg.coordinates.map(outsidePanhua)}));
  const corner = station(back.coordinates, shoreCorner);
  const junction = station(back.coordinates, commonJunction);
  const bank = back.coordinates.slice(corner + 1, junction + 1).reverse();
  const toTurn = [...visionSouthApproach, ...visionEastDeck.slice(1,northIndex), visionTurn];
  return [
    {...out, coordinates:[...out.coordinates.slice(0,station(out.coordinates,commonJunction)), ...bank, ...toTurn]},
    {...back, coordinates:[...toTurn.slice().reverse(), ...back.coordinates.slice(corner + 1)]}
  ];
}

export const visionExtension = [...visionEastDeck.slice(northIndex), ...visionNorthLanding.slice(1)];

export function visionCourse(geometry) {
  const [out,back] = visionLegs(geometry);
  const beyond = [...visionExtension, ...visionExtension.slice(0,-1).reverse(), visionTurn];
  return {
    coordinates:[...out.coordinates,...beyond,...back.coordinates],
    legIds:[...out.coordinates.map(()=>out.segmentId),...beyond.map(()=>'vision-north-extension'),...back.coordinates.map(()=>back.segmentId)],
    start:0, fork:out.coordinates.length-1, north:out.coordinates.length+visionExtension.length-1,
    join:out.coordinates.length+beyond.length-1
  };
}

function mobility(name,bridge) {
  const approach = '進出橋頭時請減速，留意轉角和短柱。';
  return {id:bridge?'vision-east-span':'vision-east-corner',name,suggestedHoldModes:[],
    modes:{
      walk:{status:'supported',reason:'沿東側鋪面接到岸上步道。',action:approach},
      run:{status:'conditional',reason:'與行人及自行車共用。',action:approach},
      bike:{status:'conditional',reason:'橋側供行人與自行車共用。',action:'請禮讓行人，依橋頭標誌騎乘或牽行。'},
      wheelchair:{status:'unverified',reason:'兩端的緣石高差、通道淨寬與坡度尚未量測。',action:'請先確認進出橋頭的空間。'},
      cane:{status:'conditional',reason:'橋頭轉角有鋪面接縫。',action:'放慢腳步，確認落腳處及短柱位置。'}
    }};
}
const crossing = mobility('願景橋東側人行及自行車通道',true);
const landing = mobility('願景橋東側橋頭銜接',false);
// OSM 753276559: the Tongmeng south-bank path crosses the Zhiping bridgehead.
// Street View: p_KbxSEFi00fAweIRV5EEg (2026-01), HZ4MKayFYbiyvdfCBUAVsw (2026-06).
const zhipingCrossing={
  id:'heart-zhiping-crossing',name:'治平橋南端行人穿越道',suggestedHoldModes:[],
  modes:{
    walk:{status:'conditional',reason:'沿岸步道在橋頭需過街。',action:'依行人號誌通過，留意轉向車。'},
    run:{status:'conditional',reason:'橋頭路口有車流。',action:'過街時請改用步行。'},
    bike:{status:'dismount',reason:'路線經行人穿越道。',action:'請牽行至對側再銜接河岸步道。'},
    wheelchair:{status:'unverified',reason:'橋頭兩端緣石坡道的高差和中央等候空間未量測。',action:'請先確認兩端均可進出。'},
    cane:{status:'conditional',reason:'過街需經過路緣與分隔島。',action:'請留意號誌時間與腳下高差。'}
  }
};

export function bindVisionAccess(edges, geometry, key) {
  const [out,back] = visionLegs(geometry);
  for(const leg of geometry){
    for(let i=1;i<leg.coordinates.length;i++){
      const a=leg.coordinates[i-1],b=leg.coordinates[i],from=outsidePanhua(a),to=outsidePanhua(b);
      if(a===from && b===to)continue;
      const segment=edges.get(key(a,b,leg.segmentId));
      if(segment)edges.set(key(from,to,leg.segmentId),segment);
    }
  }
  // Preserve the existing bank-specific crossing and mobility advice in reverse.
  const corner = station(geometry[1].coordinates,shoreCorner);
  const junction = station(geometry[1].coordinates,commonJunction);
  for (let i=corner;i<junction;i++) {
    const a=geometry[1].coordinates[i], b=geometry[1].coordinates[i+1];
    const segment=edges.get(key(a,b,back.segmentId));
    const atCorner=i===corner?visionSouthApproach[0]:a;
    if (segment) {
      edges.set(key(b,atCorner,out.segmentId),segment);
      edges.set(key(atCorner,b,back.segmentId),segment);
    }
  }
  const mark=(a,b,access)=>{
    for(const id of [out.segmentId,back.segmentId,'vision-north-extension']){
      edges.set(key(a,b,id),access);edges.set(key(b,a,id),access);
    }
  };
  for(const line of [visionSouthApproach,visionNorthLanding]){
    for(let i=1;i<line.length;i++)mark(line[i-1],line[i],landing);
  }
  const deck=[...visionEastDeck.slice(0,northIndex),visionTurn,...visionEastDeck.slice(northIndex)];
  for(let i=1;i<deck.length;i++)mark(deck[i-1],deck[i],crossing);
  const bank=back.coordinates;
  const west=station(bank,[22.649338,120.291681]),east=station(bank,[22.649337,120.2922]);
  for(let i=west;i<east;i++)mark(bank[i],bank[i+1],zhipingCrossing);
}
