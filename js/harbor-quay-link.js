// 25–30. Positions remain in their parent models' survey frames. No
// snapping to the centres of the street panoramas or to the tram track.
import {quay as q} from './music-quay.js?v=p2';
const kw=(s,n)=>[-1256-.8944*s+.4472*n,-946-.4472*s-.8944*n];
const lane=(s,n)=>[-1478.5-s,-1022.4-.0623*s+n];
const fish=(s,n)=>[-1634-s,(s<46?-1032.1+.146*s:s<90?-1025.38+.15*(s-46):-1018.78+.108*(s-90))+n];
const storeRow=[[552.7,5.8],[617.7,3.7],[641.4,3.4],[649.3,1.3],[721.2,.7],[799.1,-.2],[807.2,1.6]];
const dock=(w,n)=>q(w,n-(w<=257?0:w<=314?(w-257)*1.5/57:1.5+(w-314)*.014));
const palms=[32,40,49,58,67,76,84];
const rail=(s,r)=>q(r,-s);

export function quayLinkGround({quad,strip}){
  const band=(p,a,b,r,t,y,m)=>quad(p(a,r),p(a,t),p(b,r),p(b,t),y,m);
  // Flush stone margin along the two existing pipe rows. Do not add a
  // second fence between the public walk and the steps at the bridge.
  for(const [a,b] of [[24,119],[119,185],[185,212],[212,230]]){
    band(q,1.91,2.48,a,b,.093,'quayApron');
    for(let n=a+.51;n<b;n+=1.05)band(q,1.93,2.45,n,n+.021,.096,'road');
  }
  for(const [a,b] of [[126,180],[180,245],[245,257],[257,314],[314,341],[342,452]]){
    band(dock,a,b,1.67,1.96,.088,'slabs');
    for(let s=a+1.2;s<b-1.2;s+=5.42)
      band(dock,s,s+.057,1.96,14.69,.087,'quayApron');
  }
  // The narrow red returns against the warehouse, broader concrete walk
  // and dark drainage slot follow the slight turn after the alley.
  for(let i=1;i<storeRow.length;i++){
    const [s,a]=storeRow[i-1],[t,b]=storeRow[i];
    const w=i<4?-3.8:-3;
    band(q,s,t,w,w+.67,.09,'binhaiBrick');
    for(const k of [-1,1]){
      const r=k*1.11;
      quad(q(s,a+r),q(s,a+r+.064),q(t,b+r),q(t,b+r+.064),.091,'slabs');
    }
    for(let d=s+1.9;d<t-.1;d+=3.32){
      const n=a+(b-a)*(d-s)/(t-s);
      band(q,d,d+.036,w+.7,n-1.13,.089,'quayApron');
    }
  }
  // Trackside: stop the markings at the crossing ends. Distinguish the
  // green crossing from the carriageway in front of the old warehouses.
  for(const [a,b] of [[18,61],[78,99],[105,119],[134,141]]){
    band(rail,a,b,1077.49,1077.77,.093,'slabs');
    band(rail,a,b,1077.77,1077.86,.094,'parkCurbRed');
    for(let s=a+1;s<b-.65;s+=3.58)band(rail,s,s+.039,1074.47,1077.49,.091,'quayApron');
  }
  // The side steps face the darker, lower quay, not the run direction.
  for(const [a,b] of [[2,25.9],[34.1,109.9],[119.1,143.9],[152.1,170]]){
    band(kw,a,b,-14.55,-14.31,.093,'quayApron');
    for(let s=a+.51;s<b-.2;s+=1.24)band(kw,s,s+.025,-14.31,-11.63,.094,'road');
  }
  // Two yellow boxes on the June 2026 westbound sequence on Jie Xing.
  // No new pavement across the shared street and no change of route.
  for(const [a,b] of [[3.4,12.1],[56,67.7]]){
    const frame=[[a,-4.2],[b,-4.2],[b,4.2],[a,4.2],[a,-4.2]];
    strip(frame.map(p=>lane(...p)),.12,'yellow',.099);
    for(let d=a-7;d<b;d+=2.9){
      const s=Math.max(a,d),t=Math.min(b,d+8.4);
      for(const k of [-1,1])strip([lane(s,k*(s-d-4.2)),lane(t,k*(t-d-4.2))],.102,'yellow',.1);
    }
  }
  for(const [a,b] of [[75.5,89.8],[90,111],[113,124],[130,152]]){
    band(fish,a,b,-4.34,-4.18,.093,'parkCurbRed');
    band(fish,a,b,-4.18,-3.87,.091,'quayApron');
    for(let s=a+1;s<b-1;s+=7.4)band(fish,s,s+.82,-4.16,-3.89,.094,'road');
  }
}

export function quayLinkObjects({panel,beam,P,tree}){
  const wall=(p,a,b,r,h,v,w,c)=>panel(p(a,r),p(b,r),h,v,w,c);
  const rod=(p,s,r,h,t,n,y,w,c)=>beam(P(p(s,r),h),P(p(t,n),y),w,c);
  const silver=0xb8c0bf,cream=0xe1decf,iron=0x465458;
  // Separate wall ribs and dark eaves behind the slotted service strip.
  // Leave every warehouse passage and loading door open.
  for(const [a,b,r] of [[556,614,-3.99],[620,639,-3.94],[651,717,-3.36],[727,792,-3.36]]){
    wall(q,a,b,r,4.63,.18,1.66,0x8c9696);
    wall(q,a,b,r+.83,4.54,.22,.13,0x4c5858);
    for(let u=a+.33;u<b-.45;u+=5.62){
      rod(q,u,r-.28,3.59,u,r+.69,4.55,.048,iron);
      if(u+4.91<b){
        wall(q,u+.31,u+4.91,r,5.05,.54,.23,0x44514f);
        for(let j=0;j<5;j++)wall(q,u+.31,u+4.91,r+.16,4.86+j*.09,.044,.14,0x89928d);
      }
    }
  }
  // Outward face of the steel canopy seen returning from KW2.
  for(const [a,b] of [[26,34],[110,119],[144,152]]){
    for(let t=0;t<3;t++)
      wall(kw,a,b,-13.96+.4*t,.215+.135*t,.02,.066,0xf4f3e6);
  }
  for(let j=0;j<28;j++){
    const s=.39+6.05*j;
    wall(kw,s,s+5.45,-2.81,4.35,.136,.157,iron);
    rod(kw,s,-1,4.1,s,-2.84,4.33,.049,iron);
    for(let i=0;i<3;i++)wall(kw,s+.56+i*1.75,s+1.67+i*1.75,-2.65,4.23,.044,.19,cream);
  }
  // Paired shade/low shrubs, light grey coping and the recessed coral
  // coloured facade. Locations follow the two street doors, not the GPS.
  for(const [a,b] of [[30,53],[69,87]]){
    wall(lane,a,b,-6,.31,.48,1.31,0xa8a59a);
    wall(lane,a,b,-6,.56,.09,1.46,cream);
    for(let s=a+.7;s<b-.5;s+=1.23){
      wall(lane,s-.59,s+.59,-6,.8,.49,1.17,s%3<1?0x526936:0x667c38);
    }
  }
  for(const s of palms){
    const r=-9.68,h=8.1+.78*Math.sin(s);
    rod(lane,s,r,.09,s+.24,r,h,.19,0x827566);
    for(let j=0;j<7;j++){
      const t=j*2.399+s,x=Math.cos(t),z=Math.sin(t);
      rod(lane,s+.24,r,h,s+1.7*x,r+1.7*z,h+.58,.123,0x46613a);
      rod(lane,s+1.7*x,r+1.7*z,h+.58,s+2.64*x,r+2.64*z,h-.41,.14,0x375738);
    }
    tree(...lane(s,r),.52,1.13,h-1.61,.5,true);
  }
  for(const [a,b] of [[28,53],[69,87]]){
    for(let s=a;s<b-.1;s+=3.33){
      wall(lane,s,s+.34,-16.09,6.36,12.49,.34,0xb37669);
      for(const y of [4.32,8.18,12.19])wall(lane,s,Math.min(s+3.33,b),-16.05,y,.51,.59,0xc18576);
    }
  }
  // Long dark louvres above the rosy piers visible from the fish market.
  for(const [a,b] of [[113,123],[130,153]]){
    wall(fish,a,b,-5.25,5.41,3.18,.42,0x384248);
    for(let y=4.04;y<6.91;y+=.29)wall(fish,a,b,-4.97,y,.082,.15,0x767775);
    for(let s=a+.13;s<b-.3;s+=3.69){
      wall(fish,s,s+.36,-4.85,5.5,3.84,.39,silver);
      wall(fish,s,s+.36,-4.7,1.79,3.38,.48,0xb87967);
    }
  }
}
