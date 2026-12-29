import blocks from '../data/walking-blocks.js';
import {wells,merge,mergeStart,mergeEnd} from './chenggong-lanes.js';
import {south,gate,bank,far,frame,first,second,canal,north,levelAt,breaks,bridgeLevel} from './chenggong-path.js';
const at=(s,r=0)=>s<first.lengthM?first(s,r):second(s-first.lengthM,r);
// The generic street layer has a round 'building' here. Its bounds
// (and the orthophoto) place the tank 39 m beyond the old estimate.
export const quayTankKey='1242,1091';
const silver=0xb3c1c2,iron=0x536362,slate=0x394643;

export function greenwayWalk(p,w,quad,strip){
  // Substitute just the two long path features. Leave every approach,
  // crossing, and local road outside these limits in the original batch.
  const start=p.at(-1)[0]===1376.6&&p.at(-3)[0]===1513.9;
  if(!start&&!(p[0][0]===1346.2&&p[1][0]===1304.1))return false;
  function section(line,a,b,finish){
    const y=([x,z])=>levelAt(line,line.along(x,z));
    const cuts=breaks(line,a,b);
    const courses=finish==='cycleCrossing'?[[-1.54,1.53,finish]]:
      [[-1.30,-1.13,'slabs'],[-1.13,1.13,finish],[1.13,1.30,'slabs']];
    for(const [l,r,material] of courses){
      for(let i=1;i<cuts.length;i++)
        quad(line(cuts[i-1],l),line(cuts[i-1],r),line(cuts[i],l),line(cuts[i],r),y,material);
    }
  }
  if(start){
    strip(p.slice(0,-2),w,'path',.069);
    // Through asphalt and a separate grey walking strip. The white paint
    // breaks at the service driveway. Never carry it over the water.
    const g=first.lengthM;
    const height=line=>([x,z])=>levelAt(line,line.along(x,z));
    const band=(line,a,b,l,r,mat,dy=0)=>quad(line(a,l),line(a,r),line(b,l),line(b,r),p=>height(line)(p)+dy,mat);
    section(first,0,g-4.3,'cycleCrossing');
    for(const [a,b] of [[0,3],[3,189.8]]){
      for(const r of [-1.40,1.32])band(first,a,b,r,r+.095,'line',.009);
    }
    band(first,g-4.3,g,-1.54,1.53,'quayApron');
    band(second,0,4.6,-1.54,1.53,'quayApron');
    // Narrow beyond the driveway and blend out before the bridge cheeks.
    const profile=s=>{
      const taper=Math.min(1,Math.max(0,(s-199)/11)),u=merge(s);
      return [-5.03+2.81*taper+.92*u,-1.54+.92*taper+1.92*u,1.53-.23*taper];
    };
    const edge=(s,r)=>at(s,profile(s)[r]);
    const cuts=[192.9,g-4.3,g,199,g+4.6,210,mergeStart,300,306,312,318,mergeEnd];
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i],drive=a<g+4.6;
      const line=a<g?first:second;
      const h=height(line);
      quad(edge(a,0),edge(a,1),edge(b,0),edge(b,1),h,drive?'quayApron':'greenway');
      if(!drive)quad(edge(a,1),edge(a,2),edge(b,1),edge(b,2),h,'cycleCrossing');
    }
    section(second,mergeEnd-g,second.lengthM-1.65,'greenway');
    section(second,second.lengthM-1.65,second.lengthM,'slabs');
  }else{
    section(north,0,10,'slabs');
    section(north,10,72,'greenway');
    section(north,72,79,'slabs');
    section(north,79,north.lengthM,'greenway');
    strip(p.slice(1),w,'path',.069);
  }
  return true;
}

export function greenwayGround(quad,strip,finish,materials){
  finish('greenway','concrete_pavement_02.jpg',0xfff6e3);
  // World metre UVs. Rotate the masonry courses with the greenway.
  const mat=materials.get('greenway');
  mat.customProgramCacheKey=()=>'chenggong-pavers';
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 paving=mat2(.94,-.341,-.341,-.94)*vUv*5./vec2(.365,.365);
      vec2 aa=fwidth(paving);
      // Square-set pavers with slightly darker transverse bands.
      float band=1.-step(.5,mod(floor(paving.y),8.));
      vec2 sep=abs(fract(paving)-.5);
      vec2 line=smoothstep(.47-aa*.48,.495+aa*.48,sep);
      float variation=fract(sin(dot(mod(floor(paving),53.),vec2(45.56,72.89)))*113.7);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.38,.36),.65);
      diffuseColor.rgb*=1.+(.094*(variation-.5)-.07*band-.37*max(line.x,line.y))*(1.-smoothstep(.25,.85,max(aa.x,aa.y)));
    `);
  };
  const band=(line,a,b,r,t,h,type)=>quad(line(a,r),line(a,t),line(b,r),line(b,t),h,type);
  // June road photographs show the block pavement reaching almost to the
  // lawn. Match the same course grid across both shoulders of the path.
  // C5 west landing. Independently digitised walk ends stop just shy
  // of the track panels. Close the two seams *under* the existing zebra,
  // keeping the rails, stripes and waiting pavement separate.
  band(first,-15.46,-11.65,.98,2.31,.067,'slabs');
  band(first,-15.68,-11.68,8.21,14.9,.066,'slabs');
  // Parallel coloured crossing beside the zebra, short of the rails.
  band(first,-18,-16.2,13.6,34,.077,'paintedWalk');
  for(const r of [34.82,35.23])band(first,-11.4,19,r,r+.12,.072,'line');
  // Soft verge beyond the walk, drive and river access stay open.
  for(const [a,b] of [[0,192.9],[207,326]]){
    // The wide, hard strip west of the rails reaches the grass edge.
    // Beyond the junction a separate service road takes its place.
    if(a<190)band(at,28,b,-11.6,-9.66,.067,'chenggongTurf');
    // Both sets of pavers drain toward the rail edge. The strip between
    // the tracks and the footway is grass, not another sidewalk.
    band(at,Math.max(a,19),b,1.30,1.65,.088,'path');
    band(at,Math.max(a,17),b,1.65,2.01,.083,'tramLawn');
  }
  for(const [a,b] of [[1,64],[79,112]]){
    band(north,a,b,11.34,13.93,.09,'brick');
    band(north,a,b,13.93,14.18,.091,'slabs');
  }
  // Keep an open grassy port parcel. The pale cross-drive ends at
  // the grass, rather than extending the asphalt under the whole verge.
  for(const [a,b,r] of [[3,97,-106],[97,193,-131],[205,256,-113],[256,361,-94]]){
    band(at,a,b,r,a<194?-11.6:-9.2,.045,'chenggongTurf');
    for(let k=0;k<3;k++){
      const l=a+(b-a)*(.13+k*.27);
      quad(at(l,-17),at(l-3,-34),at(l+8,-26),at(l+9,-52),.051,'tramLawn');
    }
  }
  band(at,203,320,-2.46,-2.08,.087,'slabs');
  band(at,194,201.4,-3.2,2.2,.082,'road');
  for(const d of [193.5,202])band(at,d,d+.30,-2.54,1.74,.103,'slabs');
  for(const d of [29,68,111,157,184,225,280,308]){
    band(at,d,d+.69,1.31,1.59,.096,'road');
    for(let k=0;k<7;k++)band(at,d+.031+k*.094,d+.057+k*.094,1.32,1.58,.101,'slabs');
  }
  // The crossing at the fuel station ends on the road side of the hedge.
  // Neither that marking nor the depot driveways are route connections.
  for(let r=14.7;r<23.3;r+=1.06)band(at,160.2,164.4,r,r+.47,.074,'line');
  for(const [a,b] of [[34,75],[108,151],[211,232],[251,268],[288,312]]){
    band(at,a,b,35.35,39.8,.085,'slabs');
    band(at,a,b,35.16,35.35,.09,'path');
  }
  for(const s of [241,283]){
    band(at,s-8,s+8,35.35,49.5,.069,'road');
    for(let j=-7;j<=7;j++)band(at,s+j-.21,s+j+.21,36.1,39.8,.081,'line');
  }
  // Landward apron in front of the recessed arcade. Stop at the side
  // lane instead of continuing the tiled pavement into the junction.
  band(north,83,122,39.4,46.9,.078,'greenway');
  band(north,83,121,39.12,39.39,.082,'slabs');
  for(let u=85;u<121;u+=4.4)band(north,u,u+.11,39.38,46.4,.082,'slabs');
  // Western grass edge, dropped for the maintenance junction.
  for(const [a,b] of [[29,90],[93,129],[135,146],[152,164],[168,179]])
    band(at,a,b,-9.75,-9.55,.108,'slabs');
  // Keep the raised shoulders and the run on one surface. The maintenance
  // drive and the ballast stay lower, even where their outlines overlap.
  for(const [line,a,b] of [[second,second.lengthM-74,second.lengthM],[north,0,51]]){
    const cut=breaks(line,a,b);
    for(let i=1;i<cut.length;i++){
      const h=([x,z])=>levelAt(line,line.along(x,z));
      for(const side of [-1,1]){
        band(line,cut[i-1],cut[i],side*1.30,side*1.52,h,'slabs');
      }
    }
  }
  // Yellow hatched nose between the two legs of the riverside
  // turnaround. The red curb belongs to the road, below the railing.
  const loop=(s,r)=>second(second.lengthM+s,r);
  const nose=(d,r)=>loop(-19-d,-15-d*.075+r);
  finish('quayCurb',null,0xb45042);
  // The stripe ends are clipped to the rounded tip and the back of
  // the apron. They do not run across the neighbouring access street.
  const round=d=>d<5?Math.sqrt(Math.max(0,25-(5-d)**2)):5;
  const radial=i=>loop(-22+9.1*Math.cos(i*Math.PI/24),-14.55+9.1*Math.sin(i*Math.PI/24));
  for(let k=-12;k<12;k++)quad(radial(k),loop(-22,-14.55),radial(k+1),loop(-22,-14.55),.052,'road');
  band(nose,2,60,-6.7,6.7,.053,'road');
  for(let s=0;s<59;s+=.5){
    for(const sign of [-1,1])strip([nose(s,sign*round(s)),nose(s+.5,sign*round(s+.5))],.12,'yellow',.069);
  }
  for(let d=1;d<55;d+=1.05){
    let a=-5,b=5;
    while(a<b&&-a>round(d+a*.73))a+=.10;
    while(b>a&&b>round(d+b*.73))b-=.10;
    if(b>a)strip([nose(d+.73*a,a),nose(d+.73*b,b)],.24,'yellow',.067);
  }
  strip([loop(-64,-6.4),loop(-34,-1.96),loop(-20,-1.96),loop(-14,-4.6),loop(-10,-10),loop(-10,-20),loop(-10,-88)],.16,'quayCurb',.075);
  band(loop,-9.8,-2.3,-88,-5.5,.072,'slabs');
  for(let t=-14;t>-81;t-=10.6){
    band(loop,-9.66,-9.21,t,t+.83,.079,'road');
    for(let j=0;j<8;j++)band(loop,-9.66,-9.21,t+j*.104,t+j*.104+.032,.082,'slabs');
  }
  for(const [a,b] of [[11,71],[80,114]]){
    band(north,a,b,-6.1,-1.36,.078,'chenggongTurf');
    band(north,a,b,1.42,3.9,.078,'tramLawn');
  }
  for(const [a,b] of [[24,162],[205,370]]){
    band(at,a,b,12.46,14.36,.078,'brick');
    band(at,a,b,14.36,14.57,.082,'slabs');
    for(let s=a+4;s<b-1;s+=18){
      band(at,s,s+.69,14.58,14.99,.071,'road');
      for(let j=0;j<6;j++)band(at,s+.045+j*.11,s+.08+j*.11,14.6,14.98,.077,'slabs');
    }
  }
  for(const [a,b] of [[.3,13],[17,39],[44,66],[71,84]]){
    band(canal,a,b,12.6,14.2,.096,'brick');
    band(canal,a,b,14.2,14.38,.105,'slabs');
  }
}

// Traffic signals from centreline nodes belong on the verges. Their
// matching arms are built at the four junctions below.
const masts=new Set(['1542.5,1628.6','1527,1585.1','1480.8,1456.8','1438,1339.5','1369.4,1151.6','1326,1030.1']);
export const westSignal=p=>masts.has(p.join());
export function greenwayObjects({nearby,key,tree,beam,panel,P,slab}){
  const post=(p,y,h,r=.045,c=silver)=>beam(P(p,y),P(p,h),r,c);
  function lamp(line,s,r,h,reach){
    const foot=line(s,r);
    post(foot,.072,h,.069,iron);
    post(foot,.08,.47,.123,slate);
    const tip=line(s,r+reach);
    beam(P(foot,h-.27),P(tip,h+.05),.04,iron);
    panel(line(s,r+reach*.78),line(s,r+reach*1.15),h+.027,.098,.27,iron);
    panel(line(s,r+reach*.82),line(s,r+reach*1.12),h-.031,.03,.23,0xf4f1cc);
  }
  function railing(line,a,b,r,h,step,base=.115){
    const n=Math.ceil((b-a)/step);
    for(const y of [base+.14,base+h])panel(line(a,r),line(b,r),y,.055,.068,silver);
    for(let k=0;k<=n;k++)post(line(a+(b-a)*k/n,r),base,base+h,k%6?.018:.038,silver);
  }
  function pole(line,s,r,arm){
    const base=line(s,r),end=line(s,r+arm);
    post(base,.08,6.4,.102,iron);
    for(let j=0;j<6;j++)post(base,.18+j*.196,.37+j*.196,.116,j%2?0x2b3436:0xd1aa47);
    beam(P(base,6.2),P(end,6.2),.073,iron);
    beam(P(base,5.58),P(line(s,r+arm*.52),6.2),.044,iron);
    panel(line(s,r+arm-.54),line(s,r+arm+.54),5.91,.46,.25,0x293735);
    for(const d of [-.34,0,.34])panel(line(s-.16,r+arm+d-.11),line(s-.16,r+arm+d+.11),5.91,.235,.136,0x152322);
  }
  // July 2026 fNyODb8Pk_QGLMbsorPzvQ, June 2026 J2rvPLK7vW4qtAtn_Eu-lA.
  // Equipment islands flank the painted approach, never on the through path.
  if(nearby.has(key(...south))||nearby.has(key(...gate))){
    for(const [s,r] of [[-9.25,11.67],[-8.1,11.68],[192.5,11.7],[283,11.84]]){
      panel(at(s-.45,r),at(s+.45,r),.69,1.24,.59,0x35655a);
      panel(at(s-.49,r),at(s+.49,r),1.335,.063,.64,0x799184);
      panel(at(s-.48,r),at(s+.48,r),.158,.18,.62,0x7f8480);
      for(const y of [.4,.47,.54])panel(at(s-.27,r-.3),at(s+.27,r-.3),y,.035,.025,0x183d35);
    }
    pole(at,-8,13.45,5);pole(at,28,34.85,-6.4);
    pole(at,165,34.85,-5.6);pole(at,189,13,5.8);pole(at,283.5,13.1,4.5);
    for(const s of [34,72,111,150,218,249,317,351])lamp(at,s,13.48,8.16,1.67);
    // An open grassy site west of the track. Small staked trees sit back
    // from the running strip; the maintenance junction interrupts the row.
    for(const [s,edge,h] of [...wells,[227,-14,.49],[269,-13,.58],[306,-14.1,.57],[350,-14.3,.52]]){
      const p=at(s,edge);
      const young=s<190;
      const fork=young?2.32+.37*Math.cos(s):1.46;
      post(p,.04,fork+1.1,.069,0x77614b);
      tree(...p,h*(young?1.27:1),young ? .56 : .89,fork,.50,true);
      for(const d of [-1,1]){
        beam(P(at(s+.52*d,edge+.28),.075),P(p,1.62),.041,0x94714d);
        beam(P(p,fork),P(at(s+d*.4,edge+d*.25),fork+.77),.034,0x70543d);
      }
      beam(P(at(s,edge-.52),.075),P(p,1.62),.041,0x94714d);
      post(p,1.55,1.72,.09,0x465440);
    }
    // West parcel seen behind the low railing. Cross braces and
    // straw bindings sit in the wells, not over the runner's shoulder.
    for(const [s,r] of wells){
      for(const d of [-1,1]){
        beam(P(at(s-.43,r+.24*d),.37),P(at(s+.43,r+.24*d),.37),.029,0x95795a);
        beam(P(at(s+.43*d,r+.27),.37),P(at(s+.43*d,r-.27),.37),.032,0x755d43);
      }
      for(const y of [.64,.88,1.14])post(at(s,r),y,y+.093,.078,0xa59265);
    }
    // Open edge of the transit reserve beside the lower turnaround.
    // No fence over the cross-drive or either branch of the turning head.
    for(const [a,b] of [[211,248],[253,316]]){
      for(let s=a;s+3.5<=b;s+=3.5){
        post(at(s,-11.45),.03,.62,.042,0x747c6c);
        beam(P(at(s,-11.45),.54),P(at(s+3.5,-11.45),.54),.027,0x7b8674);
      }
      post(at(a+Math.floor((b-a)/3.5)*3.5,-11.45),.03,.62,.042,0x747c6c);
    }
    // Dual arms on the frontage, separate short standards on the
    // maintenance drive. Red and white edge posts stop before the turn.
    for(const s of [217,257,296,336])lamp(at,s,-9.8,6.7,1.51);
    const hydrant=at(297,1.57);
    post(hydrant,.093,1.06,.099,0xb73a30);
    post(hydrant,.93,1.01,.128,0xc54532);
    beam(P(at(296.79,1.57),.67),P(at(297.21,1.57),.67),.066,0x943837);
    // The east side opens into a parking lot before the forecourt.
    // Separate the low planting and piers from the sliding mesh gate.
    const run=(s,t,r,y,h,d,c)=>panel(at(s,r),at(t,r),y,h,d,c);
    for(const [a,b] of [[33,59],[68,89]]){
      run(a,b,40.4,.19,.19,1.36,0x948f81);
      for(let s=a;s<b-1;s+=2.2)run(s,Math.min(b,s+2.16),40.4,.56+.045*Math.sin(s),.66,1.21,s%3>1?0x647549:0x566943);
      for(const s of [a,b])run(s-.24,s+.24,40.44,1.02,1.89,.49,0xddd6bb);
    }
    for(const s of [60,64,68,91,95,99]){
      post(at(s,40.45),.08,1.82,.045,iron);
      for(const dy of [0,1])beam(P(at(s-3.9,40.45),.18+dy*1.52),P(at(s,40.45),1.7-dy*1.52),.023,silver);
    }
    for(const s of [29,38,46,53,60,68,78,89,101,110,119,128,144,159,168,178]){
      const x=-19.4+Math.sin(s)*.9;
      tree(...at(s,x),.34+.06*Math.sin(s*2),.54);
      post(at(s,x),.04,1.6,.049,0x76624d);
    }
    // Slim hut next to the lot and the staggered utility boxes past the pumps.
    run(97,100,43.2,1.49,2.84,2.42,0x80adc5);
    run(96.85,100.15,43.2,2.98,.19,2.75,0x5f98b6);
    for(const s of [97.64,98.55,99.47])run(s-.33,s+.33,41.97,1.88,.98,.08,0x374f5b);
    for(const s of [177,178.3,179.6]){
      run(s-.60,s+.6,36.8,.69,1.17,.78,0xbfc4bd);
      run(s-.65,s+.65,36.8,1.31,.08,.90,0x8e948c);
      run(s-.64,s+.64,36.8,.19,.25,.91,0x454642);
      for(const d of [-.28,.28]){
        run(s+d-.24,s+d+.24,36.39,.78,.86,.044,0xadb3ad);
        for(const h of [.55,.62,.69])run(s+d-.15,s+d+.15,36.36,h,.025,.027,0x616b67);
      }
      for(let j=0;j<4;j++){
        const u=s-.58+.32*j;
        beam(P(at(u,36.33),.103),P(at(u+.16,36.33),.304),.048,0xe1ba46);
      }
    }
    // Two-sided arched standards on the open side of the track.
    // The hydrant is alongside the paving, not a barrier in the lane.
    for(const s of [36,112,180]){
      const r=-3.55;
      post(at(s,r),.05,7.92,.075,0x929f96);
      for(const side of [-1,1]){
        const h=side<0?7.9:5.45,arm=side<0?1.72:1.11;
        const tip=at(s,r+arm*side),knee=at(s,r+.34*arm*side);
        beam(P(at(s,r),h-.68),P(knee,h-.12),.047,silver);
        beam(P(knee,h-.12),P(tip,h),.043,silver);
        panel(at(s,r+arm*side*.86),at(s,r+arm*side*1.19),h,.105,.22,iron);
      }
      for(let j=0;j<6;j++)post(at(s,r),.17+j*.18,.35+j*.18,.087,j%2?slate:0xd5b141);
    }
    const tap=at(101,1.42);
    post(tap,.08,1.02,.108,0xae342b);
    post(tap,.94,1.02,.13,0xcb4b38);
    beam(P(at(100.78,1.42),.69),P(at(101.22,1.42),.69),.068,0x9c3433);
    // The small striped forecourt faces west, before the glazed logistics
    // rotunda. Keep the open space between pump islands and road.
    for(const [a,b,y,h,c] of [[116,155,5.51,.81,0xe3e2d8],[116,155,5.72,.23,0x2362a2],[116,155,5.23,.18,0x2a6db1]]){
      panel(at(a,42.6),at(b,42.6),y,h,.3,c);
    }
    panel(at(116,53),at(155,53),5.4,.55,20.6,0xd6d7cd);
    for(const s of [120,134,150]){
      post(at(s,49),.05,5.43,.29,0x919690);
      panel(at(s-1.8,48),at(s+1.8,48),.19,.27,2.5,0x949589);
      panel(at(s-1.23,48),at(s+1.23,48),1.11,1.62,.85,0xb1c2be);
      panel(at(s-1.18,47.55),at(s+1.18,47.55),1.57,.47,.04,0x305170);
    }
    panel(at(87,67),at(131,67),3.8,7.46,10,0xb0bab6);
    // Parking-lot edges and the tall, flat blue-white forecourt marker.
    for(const s of [32,63,92,106])lamp(at,s,35.7,7.81,-1.55);
    post(at(137,37.8),.09,7.2,.24,silver);
    for(const [y,h,c] of [[4,3.6,0x215eb1],[7.2,2.8,0xede8d7],[6.6,.65,0xbd543c]])
      panel(at(136.5,37.3),at(137.5,38.3),y,h,.78,c);
    for(const s of [115,126,143,154])tree(...at(s,36.7),.78,1.13);
    for(let i=0;i<9;i++)panel(at(89+4.6*i,61.94),at(92.6+4.6*i,61.94),2.13,3.21,.09,0x708792);
    for(const y of [4.3,7.6])panel(at(87,61.9),at(131,61.9),y,.34,.43,0xd4d8d4);
    for(const s of [303,314,331,345,359,372]){
      tree(...at(s,37.3),.94+(s%3)*.073,1.19);
      post(at(s,37.3),.07,2.8,.15,0x766750);
    }
  }
  if(!nearby.has(key(...far))&&!nearby.has(key(...bank)))return;
  // June 2026 a2ynfie-g1CAEvzUuoZohA, CwBSuPw_RcptTH1es0f0ZQ and
  // July OhEyTVkwxvY3FBILYN23Kg. Keep the canal open *below* the decks.
  const len=canal.lengthM;
  // One set of uprights with a continuous top, including the sloped
  // retaining cheeks. No second level railing below the running surface.
  for(const [line,a,b] of [[second,second.lengthM-72,second.lengthM],[canal,0,len],[north,0,51]]){
    const cuts=breaks(line,a,b);
    for(const r of [-1.31,1.31]){
      for(let j=1;j<cuts.length;j++){
        const l=cuts[j-1],u=cuts[j],h=s=>levelAt(line,s);
        const n=Math.ceil((u-l)/2.25);
        for(const y of [.13,.49,.81,1.064]){
          beam(P(line(l,r),h(l)+y),P(line(u,r),h(u)+y),y>1?.039:.023,0xd8dbd6);
        }
        for(let k=0;k<n;k++){
          const s=l+(u-l)*k/n;
          post(line(s,r),h(s),h(s)+1.08,.038,silver);
          if(line===canal){
            for(let t=1;t<7;t++)post(line(s+(u-l)*t/n/7,r),h(s)+.14,h(s)+1.04,.014,0xa6b3b4);
          }else{
            const e=l+(u-l)*(k+1)/n;
            const cap=(h(s)+h(e))/2;
            panel(line(s,r),line(e,r),cap/2,cap,.26,0x928f85);
            beam(P(line(s,r),h(s)+.017),P(line(e,r),h(e)+.017),.067,0xb7b5a8,.151);
          }
        }
      }
      post(line(b,r),levelAt(line,b),levelAt(line,b)+1.08,.038,silver);
    }
  }
  for(const s of [1.2,len*.5,len-1.2]){
    panel(canal(s,-1.23),canal(s,1.23),bridgeLevel+.002,.008,.087,0x6f7471);
  }
  northBankHomes(slab,panel);
  // The far verge has a low white rail in front of the depot yard,
  // interrupted at the bus shelter. A second, darker line is the bridge pipe.
  for(const [a,b] of [[291,316],[330,384]]){
    for(const h of [.27,.51,.92,1.05])panel(at(a,39.4),at(b,39.4),h,.043,.047,0xe1e3db);
    for(let i=a;i<=b;i+=2.2)post(at(i,39.4),.08,1.07,.044,0xdce2df);
  }
  for(const s of [293,305,314,332,349,364,378]){
    tree(...at(s,46.2),.86+Math.sin(s)*.11,1.24);
  }
  beam(P(canal(-1,35.5),1.38),P(canal(len+1,35.5),1.38),.15,0x333d3b);
  for(let d=1;d<len;d+=7.1)post(canal(d,35.5),.2,1.38,.072,iron);
  for(const s of [14,48,82])lamp(canal,s,34.5,8.73,-2.47);
  // Vehicle parapets beyond the tracks, including their light standards.
  for(const r of [12.4,34.9]){
    panel(canal(.06,r),canal(len-.07,r),.26,.35,.34,0x959992);
    railing(canal,.22,len-.28,r,.88,.26,.41);
  }
  for(const s of [14,49,80])lamp(canal,s,13.05,8.9,2.1);
  // Return of the southern quay, with a low wall and inset guardrail.
  const bend=frame([1373.7,1246.6],[1342,1258.2]);
  railing(bend,0,bend.lengthM,0,1.14,.29);
  panel(bend(0),bend(bend.lengthM),.34,.5,.18,0x9a9789);
  for(const s of [5,13,22])lamp(bend,s,-2.9,5.8,-1);
  // Wire screen on the quay, turning signs on the service drive side
  // of the raised path. Only the west face has black direction markings.
  for(const h of [.27,1.82])panel(canal(-1.5,-4),canal(-1.5,-94),h,.064,.059,silver);
  for(let r=-4;r>=-94;r-=3){
    post(canal(-1.5,r),.05,1.83,.043,silver);
    for(const sign of [-1,1])for(let j=0;j<4;j++){
      const off=r-.75*j;
      beam(P(canal(-1.5,off),sign===1?.28:1.78),P(canal(-1.5,off-.75),sign===1?1.78:.28),.011,0x949e9c);
    }
  }
  for(const [s,r] of [[-22,-2.38],[-10,-3.41],[-6,-9.3]]){
    post(canal(s,r),.07,2.72,.039,iron);
    panel(canal(s-.43,r),canal(s+.43,r),2.23,1.04,.08,0xe8b331);
    for(const sign of [-1,1])beam(P(canal(s-.22,r-.06),2.23),P(canal(s+.18,r-.06),2.23+sign*.47),.084,0x242b2a);
  }
  // North bank, industrial edge behind the public path. The road view
  // _B9b9x3HQIwM-EcyCsJOYw shows the circular pale tank behind the trees.
  const tank=[1249.35,1114.9],radius=24.75;
  const rim=(j,r=radius)=>[tank[0]+r*Math.cos(j*Math.PI/18),tank[1]+r*Math.sin(j*Math.PI/18)];
  slab(Array.from({length:37},(_,i)=>rim(i)),15.22,0x93998a);
  for(let j=0;j<36;j++){
    panel(rim(j),rim(j+1),7.6,15.2,.36,0xafb8a2);
    for(const h of [1.3,10.9,14.8])panel(rim(j),rim(j+1),h,.13,.51,0x758576);
    if(j%3===0)post(rim(j),.04,15.8,.25,0x997141);
  }
  // Segment panels below the tank rim, warm metal bands and pale service
  // ladder are visible above the fence. Keep the existing tree screen.
  for(let j=0;j<36;j++){
    const edge=k=>rim(k,radius+.2);
    for(const [h,w,c] of [[6,3.48,0x9ba990],[9.58,3.61,0xb3bda7],[14.57,.36,0xa28b57]])
      panel(edge(j),edge(j+1),h,w,.09,c);
  }
  for(const x of [-.4,.4])post([tank[0]+radius+.54,tank[1]+x],.18,16.1,.046,0x936c44);
  for(let y=1;y<16;y+=.47)panel([tank[0]+radius+.54,tank[1]-.41],[tank[0]+radius+.54,tank[1]+.41],y,.04,.08,0xa78758);
  // Across the canal the tank rises behind tree crowns and a horizontal
  // service gallery. The sloping bank follows the north abutment.
  const row=frame(north(1,-7.5),north(1,-123));
  panel(row(0),row(row.lengthM),.44,.77,1.1,0x96968b);
  for(const [s,r,h,w] of [[4,4,.73,1.04],[10,4,1.08,1.31],[17,8,1.12,1.1],
    [24,6,.91,1.42],[29,5,.68,1.18],[37,6,.81,1.17],[46,7,.79,1.21],[54,5,.82,1.24],
    [61,8,.88,1.16],[68,6,.78,1.23],[75,3,.83,1.26],[84,5,1.33,1.13],
    [88,9,1.14,1.36],[99,4,1.2,1.4],[110,7,1.1,1.28]]){
    tree(...row(s,r),h,w);
  }
  for(const s of [11,19,28,36,45,56,69,84,95,108])tree(...north(s,-12.6-2*Math.sin(s)),1.14+.13*Math.sin(.3*s),1.42);
  for(const r of [-35.6,-29.2]){
    panel(north(21,r),north(63,r),5.19,.33,.47,0x879b8a);
    for(let s=21;s<=63;s+=7)post(north(s,r),.08,5.2,.098,0x7b8580);
  }
  panel(north(21,-32.4),north(63,-32.4),5.48,.27,7.4,0x9fae99);
  for(const [a,b] of [[5,69],[81,117]]){
    // The planted margin and mesh are located together on w427358174.
    for(let s=a+2;s<b;s+=11.7){
      const p=north(s,-5.28);tree(...p,.86+.21*Math.sin(s),1.25);
      post(p,.064,2.8,.14,0x70634e);
    }
  }
  // Short rope and rail are separate lines in front of the green
  // boundary. The C6 approach opening is beyond the last pair of posts.
  for(const [a,b] of [[3,70],[81,113]]){
    if(a===3)railing(north,a,62,3.14,1.03,1.98);
    for(let s=Math.max(a,62);s+3<b;s+=3){
      post(north(s,2.34),.08,.79,.033,0x898778);
      for(const t of [s,s+3])beam(P(north(t,2.34),.71),P(north(s+1.5,2.34),.53),.015,0xcbb35f);
    }
    for(let s=a;s<b-2;s+=2.7){
      const h=.66+.12*Math.sin(s);
      panel(north(s,-3.59),north(s+2.65,-3.59),h*.5+.08,h,.95,s%4<2?0x476540:0x526e45);
    }
  }
  // Low roof in front of the tank, at the mapped rectangular footprint.
  // Keep the transformer housing behind the green screen.
  const shed=frame([1316.6,1100.4],[1322.2,1115.8]);
  const w=shed.lengthM;
  panel(shed(0,4.87),shed(w,4.87),1.55,3.08,9.74,0x656f5b);
  for(const [a,b,c] of [[0,7.8,0x9dae94],[7.8,w,0x344549]]){
    panel(shed(a,4.86),shed(b,4.86),3.2,.21,10.19,c);
    for(let s=a;s<b;s+=.74)panel(shed(s,-.25),shed(s,10),3.33,.034,.063,0x6b817c);
  }
  // The concrete plant bays are recessed behind foliage, with darker
  // ventilation grilles facing the railway. Retain the mapped footprints.
  {
    const wall=frame([1298.5,1060.8],[1309.7,1091.6]),w=wall.lengthM;
    for(const y of [1.16,5.33,9.15])panel(wall(0,-.31),wall(w,-.31),y,.39,.62,0xb1b0a0);
    const n=Math.round(w/5.4);
    for(let i=0;i<n;i++){
      const l=i*w/n,u=(i+1)*w/n;
      panel(wall(l,-.26),wall(u,-.26),4.69,9.3,.41,0x999b8b);
      for(const y of [3.36,7.15]){
        panel(wall(l+.24,-.49),wall(u-.24,-.49),y,2.31,.116,0x465553);
        for(let k=-1;k<=1;k++)panel(wall(l+.24,-.56),wall(u-.24,-.56),y+k*.31,.06,.10,0x919483);
      }
    }
  }
  for(const s of [5.4,37,67.8,104])lamp(north,s,12,7.8,1.7);
  pole(north,3,12.51,5.8);pole(north,70.5,12.6,5.6);pole(north,130.8,12.3,5.9);
  // Narrow brick pavement beside the road, distinct from the cycle path.
  for(const [a,b] of [[2,63],[81,111]]){
    panel(north(a,11.23),north(b,11.23),.29,.46,.24,0x62534b);
    panel(north(a,11.23),north(b,11.23),.53,.07,.31,0x8b7965);
  }
  // Handrail return and slope on the landward side of the crossing.
  for(const [a,b] of [[51,66],[82,113]]){
    for(const h of [.52,1.04])panel(north(a,-2.27),north(b,-2.27),h,.045,.056,silver);
    for(let d=a;d<=b;d+=2)post(north(d,-2.27),.07,1.05,.035);
  }
  // River-front crowns, in front of the stepped residential blocks.
  for(const [s,r] of [[2,59],[4,76],[5,82],[5,101],[3,124],[5,129],[6,147],[5,159],[6,178],[5,189]]){
    tree(...north(s,r),1.19+.09*Math.sin(r),1.42);
    post(north(s,r),.07,3.55,.162,0x655f4b);
  }
  for(const s of [26,38,47,57,68])tree(...north(s,39),1.02,1.13);
}

// North bank east of Chenggong Bridge. PHOTO2 and the road views show
// multi-wing apartment blocks here, not an 8 m embankment. Keep the
// existing lower storeys, extend the same footprints, including recesses.
const riverHomes=new Set(['1434,1080','1414,1026','1484,1020','1508,1073','1549,1058','1527,1007']);
function northBankHomes(slab,panel){
  for(const [base,ring] of blocks.buildings){
    if(!riverHomes.has(ring[0].join()))continue;
    const roof=ring.length>20?40.4:37.4;
    slab([...ring,ring[0]],roof,0x8c9a9e);
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length],face=frame(a,b),width=face.lengthM;
      if(width<.1)continue;
      const broad=width>=14;
      panel(a,b,(base+roof)*.5,roof-base,.28,broad?0x8c928f:0xc2bbaa);
      panel(a,b,roof-.53,1.15,.59,0x697d85);
      if(width<7)continue;
      // Emphasise the horizontal open galleries and their concrete ends
      // on the water side. Short return walls are predominantly solid.
      const inset=broad?1.14:width*.34;
      for(let y=base+1.45;y<roof-1;y+=3.04){
        panel(face(inset),face(width-inset),y,1.65,.38,0x4e5b61);
        panel(face(inset-.25),face(width-inset+.25),y-.77,.37,.7,0xb0a99b);
      }
      if(broad)for(let t=1.5;t<width;t+=4.58){
        panel(face(t-.25),face(t+.25),(base+roof)*.5,roof-base,.72,0xbdb9a9);
      }
    }
  }
}
