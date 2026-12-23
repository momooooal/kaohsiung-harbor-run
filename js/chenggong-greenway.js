// West of the tracks, in the same local east/south metres as route-streets.
// The tread shares its endpoints with way 472258210. The tram and roadway
// are separate decks. Chainage here is local to the *walk*, not the rails.
const south=[1513.92168,1620.4054],gate=[1446.46148,1434.4783];
const bank=[1376.646698,1244.575275],far=[1346.17085,1162.36555],c6=[1304.138034,1046.177725];
function frame(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
  const point=(s,r=0)=>[a[0]+(dx*s-dz*r)/n,a[1]+(dz*s+dx*r)/n];
  return Object.assign(point,{lengthM:n});
}
const first=frame(south,gate),second=frame(gate,bank),canal=frame(bank,far),north=frame(far,c6);
const at=(s,r=0)=>s<first.lengthM?first(s,r):second(s-first.lengthM,r);
const silver=0xb3c1c2,iron=0x536362,slate=0x394643;

export function greenwayWalk(p,w,quad,strip){
  // Substitute just the two long path features. Leave every approach,
  // crossing, and local road outside these limits in the original batch.
  const start=p.at(-1)[0]===1376.6&&p.at(-3)[0]===1513.9;
  if(!start&&!(p[0][0]===1346.2&&p[1][0]===1304.1))return false;
  function section(line,a,b,finish){
    const end=line.lengthM;
    const y=v=>.098+.042*Math.max(0,1-Math.hypot(v[0]-bank[0],v[1]-bank[1])/5,
      1-Math.hypot(v[0]-far[0],v[1]-far[1])/5);
    for(const [l,r,material] of [[-1.30,-1.13,'slabs'],[-1.13,1.13,finish],[1.13,1.30,'slabs']]){
      const cuts=[a,...[4,end-4].filter(s=>s>a&&s<b),b];
      for(let i=1;i<cuts.length;i++)
        quad(line(cuts[i-1],l),line(cuts[i-1],r),line(cuts[i],l),line(cuts[i],r),y,material);
    }
  }
  if(start){
    strip(p.slice(0,-2),w,'path',.069);
    section(first,0,first.lengthM-4.3,'greenway');
    section(first,first.lengthM-4.3,first.lengthM,'quayApron');
    section(second,0,4.6,'quayApron');
    section(second,4.6,second.lengthM,'greenway');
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
  finish('greenway','concrete_pavement_02.jpg',0xd2bda8);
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
      diffuseColor.rgb*=1.+(.126*(variation-.5)-.084*band-.265*max(line.x,line.y))*(1.-smoothstep(.25,.85,max(aa.x,aa.y)));
    `);
  };
  const band=(line,a,b,r,t,h,type)=>quad(line(a,r),line(a,t),line(b,r),line(b,t),h,type);
  // June road photographs show the block pavement reaching almost to the
  // lawn. Match the same course grid across both shoulders of the path.
  // Parallel coloured crossing beside the zebra, short of the rails.
  band(first,-18,-16.2,13.6,34,.077,'paintedWalk');
  for(const r of [34.82,35.23])band(first,-11.4,19,r,r+.12,.072,'line');
  // Soft verge beyond the walk, drive and river access stay open.
  for(const [a,b] of [[4,69],[71,145],[146,189],[207,318],[319,365]]){
    // The wide, hard strip west of the rails reaches the grass edge.
    // Beyond the junction a separate service road takes its place.
    band(at,a,b,-2.08,-1.30,.094,'greenway');
    band(at,a,b,-2.22,-2.08,.086,'path');
    if(a<190){
      band(at,a,b,-11.6,-3.08,.067,'chenggongTurf');
      band(at,a,b,-3.08,-2.22,.092,'greenway');
    }
    // Both sets of pavers drain toward the rail edge. The strip between
    // the tracks and the footway is grass, not another sidewalk.
    band(at,a,b,1.30,1.65,.088,'path');
    band(at,a,b,1.65,2.01,.083,'tramLawn');
  }
  for(const [a,b] of [[1,64],[79,112]]){
    band(north,a,b,11.34,13.93,.09,'brick');
    band(north,a,b,13.93,14.18,.091,'slabs');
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
  // Aprons on both banks and the kerb-side footway beside traffic.
  for(const [line,a,b] of [[canal,-1.65,-.09],[north,.08,1.8]]){
    band(line,a,b,-1.45,1.45,.132,'slabs');
    band(line,a,b,-1.48,-1.36,.134,'line');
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
export function greenwayObjects({nearby,key,tree,beam,panel,P}){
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
    for(const [s,r,h] of [[9,-4.8,.54],[17,-4.9,.66],[27,-5,.53],[39,-5,.56],[53,-5.4,.67],
      [67,-5.6,.49],[81,-5.8,.61],[96,-6,.56],[113,-6.1,.53],[132,-6.4,.54],[149,-6.6,.65],
      [166,-6.5,.46],[182,-6.6,.58],[227,-14,.49],[269,-13,.58],[306,-14.1,.57],[350,-14.3,.52]]){
      const p=at(s,r);tree(...p,h,.89);post(p,.04,2,.055,0x836851);
      for(const d of [-1,1])beam(P(at(s+.45*d,r+.24),.075),P(p,1.46),.029,0x968467);
    }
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
    for(const s of [8,13,22,29,38,46,53,60,68,78,89,101,110,119,128,144,159,168,178]){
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
  for(const r of [-1.29,1.29]){
    panel(canal(0,r),canal(len,r),.178,.11,.105,silver);
    for(let s=.3;s<len-.3;s+=.315)post(canal(s,r),.18,1.204,.014,0xb6c0bf);
  }
  for(const s of [1.2,len*.5,len-1.2]){
    panel(canal(s,-1.23),canal(s,1.23),.141,.012,.09,0x747e79);
    panel(canal(s-.12,2.5),canal(s+.12,9.77),.095,.027,.20,0x7a817d);
  }
  // Side rails of the separate cycle deck. Keep the full width of the tread.
  for(const r of [-1.29,1.29]){
    panel(canal(0,r),canal(len,r),1.21,.065,.086,0xb0bec1);
    for(let k=0;k<=32;k++)post(canal(len*k/32,r),.16,1.23,.035,0x8c9a9e);
  }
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
  // North bank, industrial edge behind the public path. The road view
  // _B9b9x3HQIwM-EcyCsJOYw shows the circular pale tank behind the trees.
  const tank=north(39,-70),rim=j=>[tank[0]+29*Math.cos(j*Math.PI/18),tank[1]+29*Math.sin(j*Math.PI/18)];
  for(let j=0;j<36;j++){
    panel(rim(j),rim(j+1),7.6,15.2,.36,0xafb8a2);
    for(const h of [1.3,10.9,14.8])panel(rim(j),rim(j+1),h,.13,.51,0x758576);
    if(j%3===0)post(rim(j),.04,15.8,.25,0x997141);
  }
  // Segment panels below the tank rim, warm metal bands and pale service
  // ladder are visible above the fence. Keep the existing tree screen.
  for(let j=0;j<36;j++){
    const edge=k=>[tank[0]+29.21*Math.cos(k*Math.PI/18),tank[1]+29.21*Math.sin(k*Math.PI/18)];
    for(const [h,w,c] of [[6,3.48,0x9ba990],[9.58,3.61,0xb3bda7],[14.57,.36,0xa28b57]])
      panel(edge(j),edge(j+1),h,w,.09,c);
  }
  for(const x of [-.4,.4])post([tank[0]+29.6,tank[1]+x],.18,16.1,.046,0x936c44);
  for(let y=1;y<16;y+=.47)panel([tank[0]+29.6,tank[1]-.41],[tank[0]+29.6,tank[1]+.41],y,.04,.08,0xa78758);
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
  for(const [a,b] of [[3,70],[81,113]])railing(north,a,b,3.14,1.03,1.98);
  for(const s of [5.4,37,67.8,104])lamp(north,s,12,7.8,1.7);
  pole(north,3,12.51,5.8);pole(north,70.5,12.6,5.6);pole(north,130.8,12.3,5.9);
  // Narrow brick pavement beside the road, distinct from the cycle path.
  for(const [a,b] of [[2,63],[81,111]]){
    panel(north(a,11.23),north(b,11.23),.29,.46,.24,0x62534b);
    panel(north(a,11.23),north(b,11.23),.53,.07,.31,0x8b7965);
  }
  // Handrail return and slope on the landward side of the crossing.
  for(const [a,b] of [[4,33],[38,66],[82,113]]){
    for(const h of [.52,1.04])panel(north(a,-2.27),north(b,-2.27),h,.045,.056,silver);
    for(let d=a;d<=b;d+=2)post(north(d,-2.27),.07,1.05,.035);
  }
  for(const s of [26,38,47,57,68])tree(...north(s,39),1.02,1.13);
}
