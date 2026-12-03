// April 2024 eastbound road panoramas steady-S37, with separate June 2026
// junction cameras. Positive side is the south (shop) side of the side road.
const x=574.373,z=-1677.353,dx=.9436,dz=-.3310;
const at=(m,s)=>[x+dx*m-dz*s,z+dz*m+dx*s];

// Minsheng 2nd Rd / the service lane to Chenggong 1st Rd Lane 343.
// Metres along the south frontage and into the block, with the origin at
// the OSM crossing node. This is a different corner from the shops below.
const corner=(along,inland)=>[239.98+.944*along+.330*inland,-1547.07-.330*along+.944*inland];

function westCorner({panel,beam,tree,P}){
  const course=(a,b,y,h,w,color)=>panel(corner(...a),corner(...b),y,h,w,color);
  // Low masonry around the paved forecourt; the vehicle entrance on the
  // service-lane side remains open. Cap, base and joints are visible from
  // the October 2024 road cameras. The stones' dimensions are approximate.
  const stone=(a,b,top)=>{
    course(a,b,(top+.08)/2,top-.08,.42,0x726e67);course(a,b,top+.025,.05,.48,0xa8a399);
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let t=.95;t<length-.22;t+=1.12){
      const point=k=>[a[0]+(b[0]-a[0])*k/length,a[1]+(b[1]-a[1])*k/length];
      course(point(t),point(t+.022),(top+.08)/2,top-.08,.426,0x454740);
    }
  };
  stone([8.8,1.55],[26.45,1.55],.29);stone([8.8,1.55],[6.8,3.36],.29);
  stone([-3.70,4.10],[-3.70,13.9],.43);stone([-3.70,4.1],[-5.60,4.1],.43);
  // From the car cameras at S36 +46.6 and +56.6 m the short green
  // frontage sits immediately east of the paved forecourt. The shutter
  // and the pedestrian door are distinct. The roof is out of frame.
  const face=(m,n,s,y,h,w,color)=>course([m,s],[n,s],y,h,w,color);
  face(26.6,34.0,2.35,2.72,5.13,.20,0x89a49b);
  course([26.6,2.35],[26.6,4.1],2.72,5.13,.17,0x758c7f);
  face(26.83,28.12,2.20,1.21,2.2,.12,0x857c65);
  face(27.04,27.91,2.12,1.23,1.77,.08,0x6a6459);
  face(28.55,33.57,2.20,1.45,2.56,.13,0x777d75);
  for(let y=.31;y<2.68;y+=.21)face(28.62,33.50,2.11,y,.035,.04,0x5d655e);
  face(26.5,34.1,2.09,2.92,.16,.62,0x636f68);
  for(let m=26.96;m<33.98;m+=.52)face(m,m+.045,2.23,4.20,2.23,.04,0x718c80);
  face(34.0,41.1,2.37,1.06,1.81,.17,0x778f80);
  for(const m of [34.2,36.7,39.1,41.0])face(m,m+.10,2.23,1.07,1.82,.12,0x64786b);
  // October views from both directions show two grey stone bollards on
  // opposite corners. Nothing spans the traversed opening between them.
  for(const [m,s] of [[-4.10,1.5],[4.0,1.7]]){
    const p=corner(m,s);beam(P(p,.08),P(p,.78),.17,0x82837c);
    beam(P(p,.78),P(p,.87),.17,0xa6a69b);
  }
  // Street side of the walking strip: low shrubs, street tree and a red
  // hydrant are visible looking south from the camera at section +36.5 m.
  for(const [a,b,h] of [[7.2,9.5,.32],[10.1,12.9,.40],[14.5,17.0,.35],[18.7,21.0,.39],[21.7,24.1,.30]]){
    face(a,b,-4.1,.09,.12,.85,0x968e79);face(a+.08,b-.12,-4.1,.15+h*.5,h,.73,0x70824b);
  }
  const hydrant=corner(13.5,-3.87);
  beam(P(hydrant,.08),P(hydrant,.81),.105,0xb74032);beam(P(hydrant,.80),P(hydrant,.91),.085,0xa6382b);
  beam(P(corner(13.32,-3.87),.65),P(corner(13.69,-3.87),.65),.078,0xae3d2e);
  // These crowns stand in the planted strip west of the service lane.
  for(const [m,s,h] of [[-10.7,7.8,1.16],[-21.0,12.0,1.28],[-7.5,20.0,1.15],[18.1,-4.3,1.05],[37.4,-4.25,1.08]])tree(...corner(m,s),h,1.45);
}

export function minshengArcades({nearby,key,panel,beam,tree,P}){
  if(nearby.has(key(...corner(0,0))))westCorner({panel,beam,tree,P});
  if(!nearby.has(key(x,z)))return;
  const wall=(a,b,s,y,h,depth,ink)=>panel(at(a,s),at(b,s),y,h,depth,ink);
  // Lower storefronts and their shadowed recesses are visible. The two
  // unrecorded buildings are drawn only to the depth and floors in view.
  const shop=(start,end,face,post,trim,upper,openings)=>{
    const floor=3.28,south=face+2.52,n=end-start;
    wall(start,end,south,1.73,3.14,.20,0x4d5550);
    wall(start,end,face+1.33,3.35,.23,2.85,trim);
    wall(start,end,face+.07,3.55,.40,.27,trim);
    for(const fraction of openings){
      const m=start+fraction*n;
      wall(m-.23,m+.23,face+.12,1.74,3.32,.60,post);
      wall(m-.27,m+.27,face+.12,.25,.37,.68,0x807d70);
    }
    for(let m=start+.50;m<end-.5;m+=2.2){
      wall(m,m+.085,south-.13,1.8,2.75,.1,0xa49d8f);
      wall(m,Math.min(m+1.91,end-.2),south-.13,2.64,.08,.12,0x9b978d);
    }
    if(upper){
      // Use the observed upper street face only. The side walls return
      // behind the arcade; buildings farther inland have separate footprints.
      for(let level=0;level<2;level++){
        const low=floor+level*2.94;
        wall(start,end,face+.58,low+1.66,2.94,.36,upper);
        for(let m=start+.46;m<end-1.7;m+=2.92){
          const to=Math.min(m+2.32,end-.37);
          wall(m,to,face+.33,low+1.71,1.26,.14,0x59696b);
          wall(m,to,face+.26,low+1.69,.055,.14,0xb1aba0);
          wall((m+to)*.5-.035,(m+to)*.5+.035,face+.26,low+1.7,1.24,.13,0xb1afa6);
        }
      }
      for(const m of [start,end])panel(at(m,face+.59),at(m,south+.1),6.4,6.1,.19,upper);
      wall(start,end,face+1.67,9.51,.12,2.67,upper);
    }
  };
  // Front of the easternmost unit already has a mapped building shell
  // (way 380341048); add just its open ground-floor frontage.
  shop(.4,12.4,10.4,0xb49a83,0xbea99b,0xc2b2a3,[0,.56,.99]);
  wall(2.2,10.9,10.05,2.85,.12,1.24,0x9e5545);
  shop(13.0,24.4,10.6,0x9a9c90,0xb8b6a4,0xa9aaa0,[0,.49,.99]);
  shop(24.9,39.1,10.15,0x5b819c,0xb8aca0,0xbdb5a8,[0,.40,.77,.99]);
  for(const m of [25.1,30.6,36.0,38.8])wall(m-.21,m+.21,10.07,2.96,.35,.61,0xb66250);
  shop(39.6,68.7,10.44,0x917767,0xb9ac95,0xb4a68e,[0,.31,.60,.84,.99]);
  shop(69.9,84.3,10.78,0xb7aca0,0xc2b5a4,null,[0,.53,.98]);
  for(const [a,b] of [[7,13],[24.9,32],[41,53.4],[62,68],[77,81.7]]){
    wall(a,b,7.37,.17,.20,.80,0xb2a796);
    wall(a+.15,b-.15,7.37,.42,.36,.69,0x78904e);
  }
  // Fixed mature trees in the broad island separate local and through cars.
  // Their crowns are approximate, independent of the mapped row farther north.
  for(const [m,s,h] of [[5,-5.9,1.10],[16,-7.1,.98],[23.4,-4.1,1.15],[39,-7.9,1.14],[49.6,-4.8,1.21],[61.2,-7.2,1.13],[75,-4.9,1.12],[84,-6.8,.99]]){
    tree(...at(m,s),h,1.33);
  }
  for(const [m,s,h] of [[11,8.5,1.05],[37.6,8.2,.98],[65.4,8.52,1.08]])tree(...at(m,s),h,1.14);
  for(const m of [4.7,80.9]){
    const p=at(m,-3.77);beam(P(p,.18),P(p,3.72),.055,0x93948a);
  }
  // Short posts stand on the curved edge of both Wenwu corners, beside
  // the crossing. Leave the opening leading into its stripes clear.
  // Both corners are visible from the car camera on either side.
  for(const p of [[659.7,-1702.8],[662.3,-1703.15],[665.1,-1702.1],
    [677.2,-1706.8],[678.7,-1708.8],[681.0,-1710.0]]){
    beam(P(p,.08),P(p,.68),.13,0x777b78);
    beam(P(p,.68),P(p,.74),.132,0x9b9993);
  }
}

export function minshengSidewalk(quad,strip){
  // The open pale apron east of the alley and the dry planting west of
  // it have different limits. Keep the adopted crossing and drive aisle
  // clear; there is no evidence for a public route through the forecourt.
  const patch=(a,b,c,d,type)=>quad(corner(...a),corner(...b),corner(...c),corner(...d),.069,type);
  patch([3.6,8.0],[3.5,23.1],[8.8,1.8],[8.8,23.1],'slabs');
  patch([8.8,1.8],[8.8,23.1],[21.5,1.8],[21.5,23.1],'slabs');
  patch([-22.3,2.35],[-26.0,6.1],[-6.95,2.35],[-3.75,7.7],'islandSoil');
  patch([-25.8,6.1],[-25.7,20.9],[-3.75,7.7],[-3.75,20.9],'islandSoil');
  // Red curb edges visible on the two returns, interrupted across the lane.
  for(const chain of [
    [[-10.3,-1.28],[-6.8,-1.28],[-5.0,-.78],[-3.55,.36],[-3.15,2.15],[-3.15,4.0]],
    [[3.0,3.55],[3.0,1.55],[3.35,.24],[4.3,-.70],[6.1,-1.25]]
  ])strip(chain.map(p=>corner(...p)),.12,'parkCurbRed',.082);
  // Ground under the shop arcade meets the municipal sidewalk's inland
  // boundary. The public side has its own three polygons, with the two
  // open streets in between. Do not run an apron over either roadway.
  const boundary=m=>{
    const p=at(m,0),a=[572.63,-1665.92],b=[667.29,-1700.02];
    const rx=b[0]-a[0],rz=b[1]-a[1],s=((a[0]-p[0])*rz-(a[1]-p[1])*rx)/(-dz*rz-dx*rx);
    return at(m,s);
  };
  quad(boundary(-2.1),at(-2.1,13.4),boundary(84.5),at(84.5,13.4),.067,'slabs');
  // Shop-side landings of the zebra crossing (way 1386163105) slightly
  // exceed the inventoried sidewalk at both ends. Preserve the vehicle
  // surface between these little paved corners.
  quad([659.5,-1697.21],[660.1,-1695.50],[666.3,-1699.66],[666.9,-1697.95],.067,'slabs');
  quad([676.89,-1703.37],[677.4,-1701.96],[682.4,-1705.36],[682.91,-1703.95],.067,'slabs');
  // The parking court west of Lane 4 has rows flanking an open aisle.
  // Parking and the running surface retain separate boundaries.
  const bay=(back,side)=>[686.8+.369*back+.930*side,-1707.3+.930*back-.369*side];
  for(let row=2;row<=7;row++){
    const back=row*2.56;
    for(const [a,b] of [[.45,4.58],[12.25,16.48]])strip([bay(back,a),bay(back,b)],.10,'line',.058);
  }
  strip([at(.4,.85),at(83.3,.85)],.12,'line',.081);
  // The east crosswalk ends on the island; the south arcade sidewalk does
  // not become a certified accessible route simply because it is visible.
  strip([at(84.6,6.2),at(90.0,6.2)],.1,'line',.080);
}

// OSM connects sidewalks to the middle of their waiting areas; crosswalk
// paint stops at the carriageway. These three corners were compared with
// NLSC orthophotos and the June 2026 road views from both approaches.
export function minshengCrosswalkPaint(line){
  const a=line[0],b=line.at(-1);
  const toward=(p,q,metres)=>{
    const t=metres/Math.hypot(q[0]-p[0],q[1]-p[1]);
    return [p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
  };
  // Southern Wenwu stripes span the carriageway, clear of both corner aprons.
  if(a[0]===664.3&&b[0]===680)return [toward(line[1],a,4.0),toward(line[1],b,4.7)];
  if(a[0]===574.9&&b[0]===548.5)return [toward(a,line[1],7.8),...line.slice(1)];
  if(a[0]===771.4&&b[0]===735.5)return [...line.slice(0,-1),toward(b,line.at(-2),2.5)];
  if((a[0]===555.1&&b[0]===574.9)||(a[0]===646.6&&b[0]===664.3)||(a[0]===710.6&&b[0]===729.3))
    return line.slice(0,-1);
  return line;
}
