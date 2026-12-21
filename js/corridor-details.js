import features from '../data/corridor-details.js';
import {dayiPontoon} from './dayi-pontoons.js';
import {penglaiGrassTrack} from './penglai-walk.js';
import {libraryBoulevard} from './library-boulevard.js';
import {xinguangStreetShops} from './xinguang-frontage.js';
import {binhaiHarborStop} from './binhai-harbor-stop.js';
import {binhaiQuayPavilion} from './binhai-east-frontage.js';
import {urbanSpotlight} from './urban-spotlight.js';
import {minshengArchedFrontage} from './minsheng-arched-frontage.js';
import {sanduoWaitingArea} from './sanduo-bus-stop.js';
import {decathlonFence} from './decathlon-forecourt.js';
import {whaleGrassReserve,whaleRailJoin} from './whale-light-rail.js';

// Source geometry stays in the same east/south metre grid as the route.
// Physical fixtures retain their mapped position when a guide overlaps them.
export function corridorDetails({nearby,key,group,points,beam,panel,slab,P,tree}){
  libraryBoulevard({nearby,key,beam,panel,P});
  xinguangStreetShops({nearby,key,beam,panel,P});
  binhaiHarborStop({nearby,key,beam,panel,slab,P});
  binhaiQuayPavilion({nearby,key,beam,panel,slab,P});
  urbanSpotlight({nearby,key,group,panel,beam,P});
  minshengArchedFrontage({nearby,key,panel,beam,P,slab});
  if(nearby.has(key(224,-532)))whaleGrassReserve({panel,beam,P,tree,group});
  // Chenggong Bridge (OSM area 432381353). The pair of light-rail tracks
  // crosses a separate deck to its west. The photographed pavement and
  // railing follow the traffic bridge, including the eastern running line.
  const southWest=[1389.5,1239.9],northWest=[1361.4,1161.8];
  const southEast=[1412.1,1231.8],northEast=[1384,1153.7];
  if(nearby.has(key(...southEast))||nearby.has(key(...northEast))){
    const at=(d,f)=>{
      const t=d/83.0;
      return [0,1].map(i=>(southWest[i]+(northWest[i]-southWest[i])*t)*(1-f)+(southEast[i]+(northEast[i]-southEast[i])*t)*f);
    };
    function band(left,right,y,color){slab([at(0,left),at(83,left),at(83,right),at(0,right),at(0,left)],y,color);}
    band(0,1,.089,0x7d7c78);
    for(const side of [0,1]){
      const inner=side===0?.091:.887;
      band(Math.min(side,inner),Math.max(side,inner),.128,0xbcb3a2);
      panel(at(0,inner),at(83,inner),.13,.061,.15,0xbeb9ad);
      for(let d=0;d<83;d+=3.45){
        const end=Math.min(d+3.45,83),a=at(d,side),b=at(end,side);
        panel(a,b,.351,.47,.34,0xa4a49c);
        for(const h of [.60,1.16])beam(P(a,h),P(b,h),h>1?.055:.039,0xc6cac1);
        beam(P(a,.56),P(a,1.16),.057,0xb2b9b5);
        for(let s=d+.34;s<end-.15;s+=.34){const p=at(s,side);beam(P(p,.59),P(p,1.14),.026,0xb9c4c1);}
      }
    }
    for(const center of [.474,.49])panel(at(0,center),at(83,center),.105,.012,.105,0xcbb067);
    for(const center of [.28,.68])for(let d=2;d<82;d+=8.5)panel(at(d,center),at(Math.min(d+3.25,83),center),.106,.012,.12,0xe4e1d6);
  }
  const lanes=new Map();
  const cell=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],steps=Math.max(1,Math.ceil(a.distanceTo(b)/2));
    for(let j=0;j<=steps;j++){
      const t=j/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
      const id=cell(x,z);if(!lanes.has(id))lanes.set(id,[]);lanes.get(id).push([x,z]);
    }
  }
  function inWalk([x,z]){
    for(const dx of [-8,0,8])for(const dz of [-8,0,8]){
      if(lanes.get(cell(x+dx,z+dz))?.some(p=>Math.hypot(x-p[0],z-p[1])<2.2))return true;
    }
    return false;
  }
  for(const [kind,id,line] of features){
    // The tunnel-mouth stop and its shelter are built as one dated fixture.
    if(id==='w1388687894'||id==='n2835097769')continue;
    // Both western approach tracks descend on an embankment at C11.
    // Their rails and surface are already built by lovePierViaduct.
    if(kind==='track'&&(id==='w509451210'||id==='w509451211'))continue;
    if(!line.some(p=>nearby.has(key(...p))))continue;
    if(kind==='pier'&&dayiPontoon(id,line,{P,panel,beam}))continue;
    if(id==='w1019682091'){
      decathlonFence({beam,panel,P});
      continue;
    }
    const [x,z]=line[0];
    if(kind==='bus'||kind==='bollard'){
      const bus=kind==='bus';
      if(bus&&id==='n2478951421'){sanduoWaitingArea({panel});continue;}
      if(bus&&id==='n1305101272')continue; // Same stop with shelter, poles and island in park-corner.
      if(bus&&id==='n1305101359')continue; // The park-side platform is built by urbanSpotlight.
      if(bus&&id==='n3470829696')continue; // The blue shelter is on the curbside waiting island.
      if(bus&&id==='n2727042284')continue; // The northeast Zhongshan stop has a shelter at the curb.
      beam(P(line[0],.08),P(line[0],bus?2.65:.78),bus?.05:.095,0x818888);
      if(bus){
        panel([x-.23,z],[x+.23,z],2.32,.66,.09,0x376267);
        panel([x-.18,z+.06],[x+.18,z+.06],2.31,.42,.025,0xe1e3d9);
      }
      continue;
    }
    const closed=line[0][0]===line.at(-1)[0]&&line[0][1]===line.at(-1)[1];
    if(closed&&['pier','court','shelter'].includes(kind)){
      const roof=kind==='shelter';
      slab(line,roof?2.84:kind==='court'?.073:.084,roof?0x98a3a4:kind==='court'?0x859183:0xb5aaa0);
      if(roof)for(const p of line.slice(1))beam(P(p,.10),P(p,2.82),.065,0x798380);
      continue;
    }
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      if(len<.05)continue;
      // The generalized polygon closes the entrance to the industrial
      // park. Keep the southern boundary to the first fence return.
      // The rest is rendered by westTramObjects with the paired gate piers.
      if(id==='w427358174'&&i>1)continue;
      const at=(d,offset=0)=>[a[0]+(dx*d-dz*offset)/len,a[1]+(dz*d+dx*offset)/len];
      if(kind==='track'){
        const outside=(id==='w224342035'||id==='w435657359')&&whaleRailJoin(a,b);
        if(outside){
          for(const [left,right] of outside){
            panel(left,right,.077,.014,2.45,0x91a16b);
            const len=Math.hypot(right[0]-left[0],right[1]-left[1]);
            const normal=[(left[1]-right[1])/len,(right[0]-left[0])/len];
            for(const rail of [-.7175,.7175]){
              const edge=p=>[p[0]+rail*normal[0],p[1]+rail*normal[1]];
              panel(edge(left),edge(right),.115,.034,.066,0x757876);
            }
          }
          continue;
        }
        penglaiGrassTrack(id,a,b,panel);
        // Grass track is visible beside the Linhai waterfront in the Nov 2025
        // tram-side panoramas. Keep road crossings and unobserved track bare.
        const mid=at(len/2),north=(22.61-22.61696)*110750,south=(22.61-22.61279)*110750;
        if(mid[1]>north&&mid[1]<south&&mid[0]>135&&mid[0]<355&&!inWalk(mid)){
          panel(a,b,.077,.014,2.45,0x91a16b);
        }
        for(const r of [-.72,.72])panel(at(0,r),at(len,r),.112,.028,.074,0x889091);
      }else if(kind==='pier'){
        panel(a,b,.085,.075,1.8,0xa9a299);
      }else if(kind==='wall'||kind==='hedge'){
        // The boundary from the canal to C6 is open mesh, not a second
        // solid wall in front of the mature trees. Keep the same endpoints.
        if(id==='w427358174'){
          const end=len-57;
          for(let d=0;d<end;d+=3.5){
            const u=Math.min(end,d+3.5);
            panel(at(d),at(u),.16,.17,.22,0x85867c);
            for(const h of [.26,.78,1.34,1.89,2.29])panel(at(d),at(u),h,.023,.036,0x425351);
            for(let k=0;k<15;k++){
              const q=at(d+(u-d)*k/15);
              beam(P(q,.22),P(q,k?2.29:2.37),k?.011:.044,0x36494a);
            }
            if(d>6){
              panel(at(d,-.55),at(u,-.55),.48,.76,.84,0x516644);
              panel(at(d,-.55),at(u,-.55),.91,.15+.06*Math.sin(d),.85,0x627c4c);
            }
          }
          beam(P(at(end),.08),P(at(end),2.37),.044,0x36494a);
          continue;
        }
        const hedge=kind==='hedge',reach=len,n=Math.ceil(reach/3);
        for(let j=0;j<n;j++){
          const start=at(reach*j/n),end=at(reach*(j+1)/n);
          panel(start,end,hedge?.56:.86,hedge?.98:1.58,hedge?.82:.22,hedge?0x71805a:0xb7b4ab);
          if(!hedge)panel(start,end,1.67,.08,.27,0xa29f96);
        }
      }
    }
  }
}

