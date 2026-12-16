// Zhonghua 3rd Rd, east service lane. June 2026 road panoramas
// 0_POoT3O9Igm3U86uXucJQ → wVPIdeo1GtACUUKE2c2ddQ → XOjEV87c7ZXnVeg9EkTWBw.
// Grey stone on the park side; two short, planted median islands leave the
// signal crossing opposite Changsheng open. Widths and canopy sizes are visual.
import {curbPlantEnd} from './park-corner.js?v=corner-1';
const medians=[
  [[783.1,-1660.5],[829.7,-1533.4]],
  [[839.4,-1505.5],[861.4,-1445.2]]
];
const shade=[
  [812.6,-1637.1,1.16],[819.8,-1620.8,1.23],[821.3,-1608.7,.98],
  [831.3,-1587.4,1.17],[838.8,-1567.3,1.14],[845.7,-1549.0,1.12],
  [857.4,-1521.5,1.18],[864.7,-1504.1,1.11]
];

export function parkEdgePaving(line,width,strip){
  // OSM 914410182; do not recolour the rest of Central Park's path network.
  if(line[0][0]!==771.4 || line[0][1]!==-1731.8 || line.at(-1)[0]!==940.2)return false;
  strip(line,width,'slabs',.069);
  return true;
}

export function changshengParkEdge({nearby,key,panel,tree}){
  if(!nearby.has(key(825,-1570)))return;
  // Three grey cabinets at the kerb, north of the Changsheng crossing.
  // June 2026, gVoW0tHSHQO0kLy4gT5KlA (ahead) and eaFCKDF4vMbRELyD-Rzicg
  // (looking back towards the park). The pedestrian apron runs behind them.
  const cabinetAt=(d,inset)=>[833.30+.344*d+.939*inset,-1564.61+.939*d-.344*inset];
  const part=(a,b,inset,y,h,depth,color)=>panel(cabinetAt(a,inset),cabinetAt(b,inset),y,h,depth,color);
  part(-1.92,1.87,0,.23,.34,.93,0x99894f);
  for(let d=-1.84;d<1.8;d+=.54)part(d,d+.24,-.454,.23,.31,.04,0x494943);
  for(const [a,b,top] of [[-1.78,-.40,1.98],[-.32,.74,1.25],[.80,1.70,1.25]]){
    part(a,b,0,(.38+top)/2,top-.38,.70,0x9ca6a4);
    part(a-.036,b+.036,0,top+.02,.074,.79,0x828d8d);
    part(a+.037,b-.035,-.354,(.48+top-.09)/2,top-.57,.014,0x939f9f);
  }
  for(const [a,b] of medians){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const at=(t,side)=>[a[0]+t*dx/len-side*dz/len,a[1]+t*dz/len+side*dx/len];
    for(const side of [-1.15,1.15])panel(at(0,side),at(len,side),.13,.20,.15,0xb7b4a7);
    panel(at(0,-1.15),at(0,1.15),.13,.20,.15,0xb7b4a7);
    panel(at(len,-1.15),at(len,1.15),.13,.20,.15,0xb7b4a7);
    // Existing mapped trees occupy the centres of the islands. Low shrubs
    // are clipped in sections; preserve the actual gap and kerbs at each end.
    const last=a===medians[1][0]?curbPlantEnd:len-1;
    for(let d=1;d<last;d+=4){
      const end=Math.min(d+4,last),variation=Math.sin(d*.45);
      panel(at(d,.02),at(end,.02),.38+.023*variation,.61+.044*variation,
        1.95+.1*variation,variation>0?0x6b8446:0x72894c);
    }
  }
  // The park trees stand behind the walking surface. Keep its clear centre
  // and the paved pedestrian entrance opposite the signal outside their beds.
  for(const [x,z,size] of shade) tree(x,z,size,1.05);
}
