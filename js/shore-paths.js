import {quayEdge,coralBank} from '../data/exhibition-quay.js';
// Positive offsets follow the alignment's east/south normal. These three
// short sections use different surfaces and shore treatments.
export function shorePath(kind,{length,at,band,panel,beam,P,planting,bench,cumulative}){
  if(kind==='terminalSide'){
    band('grass',1.3,3.7,.079,2.6,2.6);
    band('stone',-1.3,1.3,.094,1.42,2.3);
    band('brick',2.4,3.2,.092,1.8,1.8);
    for(let d=8;d<length-6;d+=8.4){
      for(const side of [-2.3,2.0]){
        const p=at(d,side);
        // Ground panorama looking NW at the terminal. On the track side the
        // tree pits interrupt a brick strip; they do not interrupt the walk.
        if(side>0&&d>275&&d<335){
          panel(at(d-4.12,2),at(d+4.12,2),.101,.014,1.45,0x958c80);
          panel(at(d-.74,2),at(d+.74,2),.112,.015,1.17,0x595640);
        }
        const trunk=P(p,2.35);
        beam(P(p,.15),trunk,.078,0x796d53);
        for(const off of [-.6,.6])beam(P(at(d+off,side+.15),.14),trunk,.043,0x675f4f);
        planting(d,side,.93,.82);
      }
    }
    return;
  }
  if(kind==='wharfTurn'){
    // The landward approach bends onto the quay at the second mapped vertex.
    band('stone',-1.85,1.85,.108,1.65,1.9);
    band('asphalt',-1.52,1.52,.123,2,2);
    const corner=cumulative[1];
    for(let d=10;d<corner-6;d+=15){
      planting(d,4.7,.96,1.22);
      bench(d+3,3.15);
      const p=at(d,-2.1);
      beam(P(p,.1),P(p,3.7),.066,0xe1e1d8);
      for(const side of [-.29,.29]){
        const rim=at(d+side,-2.1);
        beam(P(p,3.48),P(rim,4.06),.038,0xe1e1d8);
      }
      panel(at(d-.31,-2.1),at(d+.31,-2.1),4.06,.08,.36,0xe0e2d6);
    }
    // Trees and benches stay inland after the turn; leave the water side open.
    for(let d=corner+12;d<length-6;d+=22){
      planting(d,5.8,.96,1.12);
      bench(d+2,3.45);
    }
    return;
  }
  if(kind==='riverLawn'){
    band('grass',-6,-1.35,.056,2.6,2.6);
    band('stone',-1.35,1.35,.083,2.6,3.2);
    // Concrete edging against a dark narrow asphalt path.
    band('asphalt',-1.03,1.05,.097,2,2);
    for(let d=4;d<length-2;d+=9){
      const p=at(d,-1.67);beam(P(p,.1),P(p,.68),.082,0xd8d7c7);
      if(d%18<5)planting(d,-4.7,1,1.0);
    }
    return;
  }
  const apron=kind==='coralApron';
  // Intersect each walking cross-section with the surveyed harbour edge.
  // Its offset changes along the path, particularly north of Whale Hall 02.
  function edge(d){
    if(apron)return -4.25;
    const [x,z]=at(d,0),side=at(d,1),nx=side[0]-x,nz=side[1]-z;
    let best=Infinity,offset=0;
    for(let i=1;i<quayEdge.length;i++){
      const a=quayEdge[i-1],b=quayEdge[i],dx=b[0]-a[0],dz=b[1]-a[1],cross=nx*dz-nz*dx;
      if(Math.abs(cross)<.001)continue;
      const t=Math.max(0,Math.min(1,((a[0]-x)*nz-(a[1]-z)*nx)/cross));
      const vx=a[0]+t*dx-x,vz=a[1]+t*dz-z,error=Math.abs(nx*vz-nz*vx);
      if(error<best){best=error;offset=(vx*nx+vz*nz)/(nx*nx+nz*nz);}
    }
    return offset;
  }
  band(apron?'hex':'quayPaving',edge,apron?6.4:9,.113,1.46,.78);
  if(apron){
    // The walking line cuts across the open forecourt. Put the rail on the
    // quay, including its landward bend, leaving the crossing free.
    for(let i=1;i<coralBank.length;i++){
      const a=coralBank[i-1],b=coralBank[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.ceil(len/2.4);
      for(let j=0;j<n;j++){
        const p=[a[0]+dx*j/n,a[1]+dz*j/n],q=[a[0]+dx*(j+1)/n,a[1]+dz*(j+1)/n];
        beam(P(p,.12),P(p,1.04),.041,0xa8b4b3);
        for(const y of [.40,.72,1.04])beam(P(p,y),P(q,y),y===1.04?.052:.027,0xbac5c3);
      }
    }
    return;
  }
  const step=3.65;
  for(let d=2;d+step<length;d+=step){
    // Painted gooseneck bollards, a low curb pipe and a hanging light chain.
    const side=edge(d)+.29,p=at(d,side);
    beam(P(p,.09),P(p,.7),.095,0xe4e5dc);
    let prev=P(p,.7);
    for(let k=1;k<=5;k++){
      const a=k*Math.PI/10;
      const tip=P(at(d-.23*(1-Math.cos(a)),side),.7+.23*Math.sin(a));
      beam(prev,tip,.087,0xe6e7df);prev=tip;
    }
    beam(P(at(d,side+.27),.16),P(at(d+step,side+.27),.16),.065,0xe5e5dc);
    for(let k=0;k<6;k++){
      const link=t=>P(at(d+step*t,side),.69-.27*4*t*(1-t));
      beam(link(k/6),link((k+1)/6),.018,0xc4c7be);
    }
  }
  for(let d=10;d<length-7;d+=21){
    // The through lane is clear. Trees sit inland in individual square grates.
    planting(d,7.6,.64,.87);
    panel(at(d-.65,7.6),at(d+.65,7.6),.123,.022,1.34,0x747b66);
  }
}
