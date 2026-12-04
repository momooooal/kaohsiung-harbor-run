import {kaixuanStationPoint as point} from './kaixuan-road-fork.js';

// West face of the Zhongshan flyover, seen across the slow lane from the
// return pavement. July 2026: uRPtqcessZBUp8ZAT48bMA (concrete approach),
// oMv4xbtN7K2WbIhx2gmopA and p25hADUUKYIKyfsMMcQuRA (enclosed bays).
export function flyoverStreetFace(panel,deckLevel){
  // Local stationing starts at Shidai. The bridge has a separate origin
  // and a slightly different bearing. Keep the wall below its actual deck.
  const edge=s=>29.55-.00352*(s-132.47);
  const top=s=>deckLevel(s-132.47)-1.1;
  function wall(a,b,r,y,h,depth,color){
    panel(point(a,edge(a)+r),point(b,edge(b)+r),y,h,depth,color);
  }
  for(let s=174;s<278;s+=2){
    const end=Math.min(278,s+2),height=Math.max(.12,top((s+end)/2));
    wall(s,end,-.43,height/2,height,.78,0x96968c);
  }
  // No shop or public throughway under the deck. Concrete changes to
  // white tile and service shutters towards the higher end of the ramp.
  const shutters=[[228.4,230.5],[242.1,246.2],[260.8,264.9]];
  const serviceDoors=[[251.1,252.1],[274.5,276.7]];
  const doors=[...shutters,...serviceDoors].sort((a,b)=>a[0]-b[0]);
  for(let s=211;s<277;s+=1){
    const height=Math.min(2.9,top(s)-.19);
    wall(s,s+.995,.025,height/2+.06,height,.08,0xc7c8c2);
  }
  let from=211;
  for(const [a,b] of [...doors,[277,277]]){
    if(a-from>.4){
      wall(from,a-.12,.44,.28,.45,.67,0x9d614b);
      wall(from+.08,a-.20,.44,.62,.29,.62,0x647b40);
    }
    from=b+.12;
  }
  for(const [a,b] of shutters){
    const height=Math.min(2.35,top(a)-.26);
    wall(a,b,.13,height/2+.07,height,.15,0x42648a);
    wall(a-.09,b+.09,.18,height+.17,.19,.28,0x496388);
    for(let y=.32;y<height;y+=.35)wall(a+.06,b-.06,.215,y,.023,.025,0x587da1);
  }
  for(const [a,b] of serviceDoors)wall(a,b,.12,1.15,2.16,.12,0x959a92);
  for(const [s,h] of [[218,1.53],[227.6,1.64],[237.7,1.74],[253.6,1.78],[262.1,1.75],[274.9,1.44]]){
    wall(s-.54,s+.54,.116,h,.36,.09,0x696f6a);
    wall(s-.14,s-.08,.169,h,.35,.03,0xa2a39a);
  }
  for(const [a,b] of [[174,188],[191,207]]){
    wall(a,b,.52,.24,.36,.68,0x965e4b);
    wall(a+.14,b-.14,.50,.70,.64,.74,0x6e844e);
    wall(a+.12,b-.12,.14,1.13,.08,.10,0x646c60);
  }
}
