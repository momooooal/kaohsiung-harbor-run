// South landing of Longgu Bridge, OSM way 215797527. The 17 January 2026
// photographs 55045669455, 55044434577 and 55045589989 show the west screen
// and the south return. Dimensions below approximate the exterior.
const sw=[645.47,-4654.01], se=[652.86,-4651.18], nw=[648.32,-4661.33];
const ex=se[0]-sw[0],ez=se[1]-sw[1],nx=nw[0]-sw[0],nz=nw[1]-sw[1];
const det=ex*nz-ez*nx;
const at=(e,n)=>[sw[0]+ex*e+nx*n,sw[1]+ez*e+nz*n];
const east=(x,z)=>((x-sw[0])*nz-(z-sw[1])*nx)/det;
const north=(x,z)=>(ex*(z-sw[1])-ez*(x-sw[0]))/det;
const apronStart=-.40,apronLevel=.069;
const spur=[[639.9,-4659.7],[647.1,-4658.1]];
// The same footprint occurs at metre and decimetre precision in two extracts.
export const restroomShellKeys=['645,-4654','646,-4654'];

export function restroomSpurPaving(line,width,quad){
  const [a,b]=spur;
  if(line.length!==2||line[0][0]!==a[0]||line[0][1]!==a[1]||line[1][0]!==b[0]||line[1][1]!==b[1])return false;
  // Cut each side of the mapped spur at the near edge of the pale concrete.
  // This is one continuous floor, at the same elevation on both sides.
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const edges=[-width/2,width/2].map(offset=>{
    const start=[a[0]-dz*offset/length,a[1]+dx*offset/length],e=east(...start);
    const t=(apronStart-e)/(east(start[0]+dx,start[1]+dz)-e);
    return [start,[start[0]+dx*t,start[1]+dz*t]];
  });
  quad(edges[0][0],edges[1][0],edges[0][1],edges[1][1],apronLevel,'path');
  quad(at(apronStart,-.12),at(.99,-.12),at(apronStart,1.025),at(.99,1.025),apronLevel,'restroomConcrete');
  return true;
}

export function restroomApproachFloor(x,z){
  if(x<635||x>662||z< -4668||z> -4644)return null;
  const [a,b]=spur,dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  const spurGap=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-1.3;
  const e=east(x,z),n=north(x,z);
  const apronGap=Math.hypot(Math.max(apronStart-e,e-.99,0)*Math.hypot(ex,ez),
    Math.max(-.12-n,n-1.025,0)*Math.hypot(nx,nz));
  const u=Math.max(0,Math.min(1,1-Math.min(apronGap,spurGap)/3));
  return u?{level:apronLevel,weight:u*u*(3-2*u)}:null;
}

export function panhuaRestroom({nearby,key,slab,panel,beam,P,tree}){
  if(!nearby.has(key(...sw)))return;
  const face=(e,n,f,m,lo,hi,width,color)=>panel(at(e,n),at(f,m),(hi+lo)/2,hi-lo,width,color);
  const corners=(a,b,c,d)=>[at(a,b),at(c,b),at(c,d),at(a,d),at(a,b)];
  const wall=0xcac7bb,trim=0xbebbb1,shade=0xada99b,brick=0xaa5239;
  // The public spur turns on the apron outside the brick lattice. The lower
  // riverside path and the underpass run independently to its north.
  const roof=corners(.005,.015,.99,.99);
  slab(roof,3.37,0xc6c4b6);slab(roof,3.12,0xb2b3a6);
  for(let i=1;i<roof.length;i++)panel(roof[i-1],roof[i],3.245,.25,.055,trim);
  for(const e of [.23,.78])for(const n of [.24,.79]){
    const q=at(e,n);beam(P(q,2.38),P(q,3.13),.085,0xaaa89b);
  }
  // Two recessed exterior bays on adjacent faces; the shaded returns keep
  // the building solid behind them without inventing an interior itinerary.
  face(.18,.10,.18,.37,.07,2.54,.17,wall);
  face(.18,.53,.18,.91,.07,2.54,.17,wall);
  face(.18,.37,.18,.53,2.14,2.54,.17,wall);
  face(.18,.37,.32,.37,.07,2.15,.11,shade);
  face(.18,.53,.32,.53,.07,2.15,.11,shade);
  face(.32,.37,.32,.53,.07,2.15,.13,shade);
  face(.18,.10,.51,.10,.07,2.54,.17,wall);
  face(.69,.10,.88,.10,.07,2.54,.17,wall);
  face(.51,.10,.69,.10,2.14,2.54,.17,wall);
  face(.51,.10,.51,.24,.07,2.16,.12,shade);
  face(.69,.10,.69,.24,.07,2.16,.12,shade);
  face(.51,.24,.69,.24,.07,2.16,.13,shade);
  face(.18,.91,.88,.91,.07,2.54,.17,wall);
  face(.88,.10,.88,.91,.07,2.54,.17,wall);
  // West approach (DSC8859/8861). A pale screen projects from the
  // river corner; it stops before the running path. The joint lines
  // and paving end outside the recessed entry, never across the sill.
  face(.20,.91,.20,1.30,.17,1.53,.082,0xacbabe);
  for(const n of [.95,1.25])face(.20,n,.20,n+.013,.061,.23,.102,trim);
  for(let k=0;k<11;k++){
    const n=.923+.034*k;
    for(const [lo,hi] of [[1.54,1.62],[1.65,1.77],[1.8,1.87]])
      face(.20,n,.20,n+.025,lo,hi,.082,0xc3ced0);
  }
  for(const h of [1.55,1.63,1.78,1.88])face(.20,.909,.20,1.3,h,h+.024,.084,0xc3ced0);
  for(const e of [-.21,.018,.306,.62])face(e,-.12,e,e<.10?1.025:.10,.069,.071,.012,0xafa99e);
  for(const n of [.06,.36,.68,.96])face(apronStart,n,.159,n,.069,.071,.014,0xaaa59d);
  face(.225,.02,.41,.02,.08,.142,.51,0xbdb6aa);
  for(const e of [.25,.36])face(e,.063,e,.097,.36,.383,.03,0x83847e);
  // Slots in the small ochre drain, inland of the through line.
  panel([630.74,-4660.16],[631.48,-4660.40],.052,.044,.45,0xa29a82);
  for(let j=0;j<3;j++)for(const q of [-.1,.1]){
    const x=630.85+.24*j,z=-4660.2-.08*j+q;
    panel([x,z],[x+.081,z-.028],.079,.009,.033,0x504c45);
  }
  for(const [x,z,lean,k] of [[629.4,-4659.05,-1.1,1.29],[632,-4656.95,.61,1.11],
    [646.9,-4649.4,-.4,1.17],[654.8,-4649.2,.55,1.43],[659.8,-4654.2,-.51,1.54]]){
    const fork=P([x+lean,z],3.6);
    beam(P([x,z],0),fork,.215,0x625445);
    for(const sign of [-1,1]){
      const top=[x+lean+sign*1.46,z+sign*.92];
      beam(fork,P(top,5.35),.13,0x645b4b);
      tree(...top,k,1.12,4.37,.5,true);
    }
  }
  // Shallow patterned ventilation panels visible on both returns.
  for(const [a,b,c,d] of [[.166,.15,.166,.31],[.23,.085,.47,.085]]){
    face(a,b,c,d,1.48,2.02,.038,0x795a49);
    for(let j=0;j<5;j++){
      const u=(j+.15)/5,v=(j+.83)/5;
      for(const y of [1.52,1.78])face(a+(c-a)*u,b+(d-b)*u,a+(c-a)*v,b+(d-b)*v,y,y+.18,.051,j===2?0xa7afa8:0xae7959);
    }
  }
  // Freestanding perforated screen, with real openings between the bricks.
  for(const n of [.27,.796])face(.045,n-.008,.045,n+.008,.07,2.57,.16,trim);
  face(.045,.27,.045,.796,2.53,2.60,.17,trim);
  face(.045,.27,.045,.796,.07,.15,.17,trim);
  for(let row=0;row<16;row++){
    for(let col=0;col<10;col++){
      const n=.28+col*.05+(row%2)*.013;
      face(.045,n,.045,n+.030,.16+row*.147,.287+row*.147,.124,
        [brick,0xad593f,0x99503c,0xa84e39][(col+row*3)%4]);
    }
  }
  // Blue accessibility pictogram on the west wall, left of the screen.
  // It identifies the facility, without making a claim about approach grade.
  const ink=0x24588a;
  const mark=(n,y,m,h)=>beam(P(at(.163,n),y),P(at(.163,m),h),.024,ink);
  for(let j=0;j<16;j++){
    const a=(100+264*j/16)*Math.PI/180,b=(100+264*(j+1)/16)*Math.PI/180;
    mark(.838+.031*Math.cos(a),.95+.25*Math.sin(a),.838+.031*Math.cos(b),.95+.25*Math.sin(b));
  }
  mark(.835,1.41,.835,1.12);mark(.835,1.12,.804,1.12);mark(.804,1.12,.787,.87);
  const head=at(.163,.834);beam(P(head,1.46),P(head,1.54),.071,ink);
}
