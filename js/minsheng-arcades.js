// April 2024 eastbound road panoramas steady-S37, with separate June 2026
// junction cameras. Positive side is the south (shop) side of the side road.
const x=574.373,z=-1677.353,dx=.9436,dz=-.3310;
const at=(m,s)=>[x+dx*m-dz*s,z+dz*m+dx*s];

export function minshengArcades({nearby,key,panel,beam,tree,P}){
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
}

export function minshengSidewalk(quad,strip){
  // Clip the paved strip at the two junctions, leaving the parallel service
  // carriageway and the separate planted island as independent surfaces.
  quad(at(0,5.8),at(0,13.4),at(84.5,5.8),at(84.5,13.4),.067,'slabs');
  strip([at(.4,.85),at(83.3,.85)],.12,'line',.081);
  // The east crosswalk ends on the island; the south arcade sidewalk does
  // not become a certified accessible route simply because it is visible.
  strip([at(84.6,6.2),at(90.0,6.2)],.1,'line',.080);
}
