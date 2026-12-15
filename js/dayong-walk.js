// November 2025 footpath views, February 2026 parking entrance.
// Across-track façades sit on the mapped envelope. Paving widths, finishes
// and planting intervals are visual estimates, not accessibility measurements.
import {quay as q} from './music-quay.js?v=p2';
import {promenade,walkEdge as edge} from './dayong-passage.js';

export function promenadeGround(quad,finish){
  finish('c13Walk','asphalt_02.jpg',0xe1e2e0);
  finish('c13Slot',null,0x505657);
  finish('c13Drain',null,0x868e8c);
  const span=(a,b,l,r,type,y=.083)=>quad(q(a,l),q(a,r),q(b,l),q(b,r),y,type);
  const ribbon=(a,b,l,r,type,y=.083)=>quad(q(a,edge(a)+l),q(a,edge(a)+r),q(b,edge(b)+l),q(b,edge(b)+r),y,type);
  span(809,825.6,-15,-.45,'road',.074);
  span(825.6,895.2,-13,1,'road',.074);
  span(895.2,977,-10,1.5,'quayApron',.072);
  for(let w=836;w<891;w+=2.6)span(w,w+.105,-8.3,-3.18,'line',.079);
  span(836,891,-3.25,-3.14,'line',.079);
  for(let i=4;i<promenade.length;i++){
    const a=promenade[i-1][0],b=promenade[i][0];
    ribbon(a,b,-1.96,1.96,'c13Walk');
    ribbon(a,b,-2.22,-1.96,'slabs');
    ribbon(a,b,1.96,2.54,'c13Drain');
    if(a<979)quad(q(a,edge(a)+2.54),q(a,18),q(b,edge(b)+2.54),q(b,18),.073,'grass');
    if(a>=979&&b<1033)quad(q(a,edge(a)+2.54),q(a,3.4),q(b,edge(b)+2.54),q(b,3.4),.076,'slabs');
    if(b<1033)ribbon(a,b,-4.21,-2.22,'grass',.08);
  }
  for(let w=825;w<1031;w+=4.85){
    ribbon(w,w+1.84,-.045,.045,'yellow',.087);
    ribbon(w,w+.62,1.99,2.51,'c13Slot',.087);
    for(let j=0;j<7;j++)ribbon(w+.02+j*.085,w+.064+j*.085,2.02,2.48,'c13Drain',.089);
  }
  // Short connectors to the two separate crossings. Neither terminates
  // in the grass median or requires changing platforms.
  span(978,981,1.99,6,'slabs',.088);
  span(1032,1036.6,-6.18,2.22,'slabs',.089);
  span(1033,1036.5,-1,-.51,'cornerTactile',.094);
  for(let w=985;w<1028;w+=2.61)span(w,w+.09,23.55,28.93,'line',.067);
}

export function promenadeFront({panel,tree,beam,P}){
  const metal=0x697372,ivory=0xdddcd3,coal=0x343e3e;
  const box=(a,b,n,y,h,d,c)=>panel(q(a,n),q(b,n),y,h,d,c);
  const bar=(w,n,bot,end,r,c)=>beam(P(q(w,n),bot),P(q(w,n),end),r,c);
  const tube=(a,b,r,c)=>beam(P(q(...a),a[2]),P(q(...b),b[2]),r,c);
  // Parking lanes run across the apron, not along the route.
  for(const n of [-10.8,-5.5]){
    box(826,828.5,n,1.31,2.48,1.36,0xb7bcb9);
    box(825.97,828.56,n,.4,.64,1.41,coal);
    box(825.94,828.61,n,1.75,1.08,1.39,0x425b63);
    box(825.75,828.8,n,2.59,.17,1.84,ivory);
    bar(825,n+.8,.05,1.21,.19,0xde9440);
    for(let i=0;i<8;i++)panel(q(825,n+.8+i*.47),q(825,n+1.27+i*.47),1.1,.114,.08,i%2?ivory:0xb34332);
  }
  for(const [x,y,t] of [[811,2.8,.52],[813,6.64,-.39]]){
    const corner=i=>[x+3*Math.cos(t+i*Math.PI/2),-5,y+3*Math.sin(t+i*Math.PI/2)];
    for(let i=0;i<4;i++){
      const points=[corner(i),corner(i+1)].map(([w,n,h])=>P(q(w,n),h));
      beam(...points,.48,0xb9462c,1.5);
    }
  }
  // Keep the paired vegetated rail bed and low hedge clear of the
  // two ends of the station. A tree belt screens only the parking side.
  for(let w=825;w<973;w+=4){
    const a=edge(w)+3.82,b=edge(w+4)+3.82;
    panel(q(w,a),q(w+4,b),.41,.65,1.04,0x617a35);
    panel(q(w,a),q(w+4,b),.76,.13,1.06,(w%3)?0x7d9243:0x88994b);
    if(w%3===0)box(w+1,w+1.54,a-.47,.77,.12,.18,0xae5846);
  }
  for(let w=834;w<973;w+=8.15){
    const n=edge(w)+2.94;
    bar(w,n,.07,1.13,.095,coal);
    for(const s of [-1,1]){
      tube([w,n,1.05],[w+s*.19,n,1.4],.06,coal);
      box(w+s*.17-.069,w+s*.17+.069,n,1.38,.052,.12,0xffe6ac);
    }
  }
  for(const w of [831,837,843,849,856,865,871,878,885,893,907,919,925,940,952,959,966,974,987,996,1004,1015,1024]){
    const n=edge(w)-3.36;
    tree(...q(w,n),.68+(w%6)*.052,.91);
    if(w>=900)continue;
    for(const s of [-1,1])tube([w+.64*s,n+.41,.09],[w,n,1.89],.045,0x78664d);
    tube([w,n-.78,.09],[w,n,1.89],.043,0x78664d);
  }
  for(const w of [877,880]){
    box(w-.26,w+.26,-2.65,1.14,2.1,.49,ivory);
    box(w-.3,w+.3,-2.65,2.12,.25,.58,0xeec34d);
    box(w-.15,w+.15,-2.38,1.61,.24,.051,coal);
  }
  // Quay classroom. The lower gallery is recessed behind freestanding
  // columns, with an open railing and a rounded green fascia above.
  box(895.8,913,-14,4.26,8.36,14,0xaaa9a0);
  for(const y of [1.69,5.72]){
    box(896,912.8,-6.96,y,2.67,.12,0x354d51);
    box(895.72,913.08,-5.96,y+1.91,.42,3.42,0xb7bab0);
    for(let w=896;w<=912;w+=4){
      box(w-.15,w+.15,-4.56,y+.13,3.85,.41,0xc3c1b7);
      box(w-.04,w+.04,-6.68,y,2.75,.14,0xaea99c);
    }
  }
  for(let w=896;w<913;w+=.72)bar(w,-4.34,3.76,4.91,.028,metal);
  for(const h of [4.12,4.56,4.91])box(896,913,-4.34,h,.06,.06,ivory);
  for(let i=0;i<8;i++){
    const t=i*Math.PI/16;
    box(896,913,-4.28+1.2*Math.sin(t),3.35+1.21*Math.cos(t),.26,.33,0x386856);
  }
  // Brick warehouse shutters across the tracks. Adjacent parking building
  // follows the notched front in the source footprint.
  for(const [lo,hi,n] of [[820.5,854.2,30.2],[856,892.6,29.22]]){
    box(lo,hi,n,4.84,9.46,1.04,0x9c674a);
    box(lo,hi,n-.61,8.9,.54,.82,ivory);
    for(let w=lo+2;w<hi-4;w+=8.6){
      box(w,w+4.42,n-.59,2.88,5.5,.24,0x636865);
      box(w-.3,w+4.74,n-.82,5.74,.3,1.14,0xddd6c5);
      for(let j=0;j<7;j++)box(w,w+4.42,n-.74,1+j*.64,.075,.1,0x949692);
    }
  }
  for(const [a,b,n] of [[902.3,909.2,26],[909.4,939,43.4],[939,946,39.4],[946.3,957.2,34.7],[957.1,972.2,25.6],[972.4,982.2,24.1]]){
    box(a,b,n,6.5,12.86,.94,0x759eb3);
    for(const h of [3.6,7.26,11,13])box(a,b,n-.56,h,.42,1.18,0xd1dad7);
    for(let w=a;w<b;w+=5.27)box(w,w+.48,n-.56,6.42,12.78,.89,ivory);
  }
  box(935,941,40,7.72,15.3,5.9,0x498995);
  for(let h=1.8;h<16;h+=1.8)box(935,941,36.98,h,.11,.22,ivory);
  for(const w of [935,938,941])bar(w,36.95,.1,15.39,.09,ivory);
  // Louvered C13 service cabinets outside the sheltered part.
  for(const w of [989,990.6,992.2,994.5,996.1]){
    const n=edge(w)+3.56;
    box(w,w+1.54,n,.25,.34,1.51,0xaaa8a0);
    box(w+.1,w+1.44,n,1.28,1.72,1.29,0xd8d9cf);
    box(w+.02,w+1.5,n,2.19,.13,1.48,0xb4bab1);
    for(let j=0;j<7;j++)box(w+.23,w+1.31,n-.66,.73+j*.098,.057,.053,0x898f8a);
  }
  for(const n of [-6,-4.2,-2.45]){
    bar(1040,n,.07,.95,.083,0xe3ac47);
    bar(1040,n,.61,.73,.086,ivory);
  }
}
