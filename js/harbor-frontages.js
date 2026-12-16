// Outlines are surveyed map features. Near-ground elevations and materials
// interpret dated public views listed in DATA-SOURCES.md.
export function coralFrontage(line,{panel,beam,slab,P,mix}){
  const roof=8.25;
  // The crown of this building follows the hexagons in the mapped outline.
  // An inset glass wall leaves the visible Y-shaped supports in the shade.
  function inside(p){
    let yes=false;
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j];
      if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;
    }
    return yes;
  }
  const edge=line.slice(0,-1);
  const corners=edge.map((p,i)=>{
    const prev=edge[(i+edge.length-1)%edge.length],next=edge[(i+1)%edge.length];
    const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);return [dz/len,-dx/len];};
    const left=normal(prev,p),right=normal(p,next),den=Math.max(.45,1+left[0]*right[0]+left[1]*right[1]);
    return [p[0]+1.8*(left[0]+right[0])/den,p[1]+1.8*(left[1]+right[1])/den];
  });
  // The OSM outer ring follows the eaves, not a continuous ground-floor
  // curtain wall. January 2026 ground panoramas show an open tiled hall,
  // with glazed and white cores on opposite sides. Model dimensions only.
  const hex=(x,z,r)=>Array.from({length:6},(_,i)=>[x+r*Math.cos(i*Math.PI/3),z+r*Math.sin(i*Math.PI/3)]);
  const lights=[[175,-959],[191,-969],[204,-988]].map(([x,z])=>hex(x,z,2.95));
  slab([...corners,corners[0]],roof-.52,0xe5e4d8,undefined,lights);
  for(const ring of lights)for(let i=0;i<6;i++){
    const a=ring[i],b=ring[(i+1)%6];
    panel(a,b,7.82,.57,.19,0xecece4);
    beam(P(a,7.46),P(b,7.46),.037,0xbabcb3);
    // The roof flares around a high hexagonal reveal. Leave the sky open.
    const out=p=>[p[0]+(p[0]-(ring[0][0]-2.95))*.39,p[1]+(p[1]-ring[0][1])*.39];
    for(let k=0;k<3;k++){
      const c=mix(a,b,k/3);
      beam(P(c,7.49),P(out(c),7.27),.029,0x9da4a3);
    }
    beam(P(out(a),7.27),P(out(b),7.27),.032,0xb4b3b0);
  }
  const glazed=[[161,-946],[175,-950],[189,-956],[208,-945],[215,-959],[220,-970]];
  const gallery=[[173,-978],[184,-985],[190,-998],[188,-1007],[196,-1010]];
  for(const face of [glazed,gallery]){
    const glass=face===glazed;
    for(let j=1;j<face.length;j++){
      const a=face[j-1],b=face[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.7);
      panel(a,b,3.89,7.56,.18,glass?0x29404a:0xd8d8d3);
      for(let k=0;k<n;k++){
        const p=mix(a,b,k/n);
        beam(P(p,.14),P(p,7.66),.05,glass?0x152b34:0xbabebd);
      }
      for(const y of [.26,3.6,5.73])panel(a,b,y,.094,.22,glass?0x192d34:0xa9aeaa);
      if(glass){
        for(let k=0;k<n;k++){
          const p=mix(a,b,(k+.055)/n),q=mix(a,b,(k+.945)/n);
          panel(p,q,2.03,2.71,.207,[0x3e555a,0x456064,0x304649][k%3]);
          panel(p,q,4.65,1.91,.207,k%2?0x51666d:0x384d58);
          panel(p,q,6.67,1.66,.207,k%2?0x3d515c:0x30424c);
        }
        // Door pair and recessed black frame, facing the passage beside
        // the light well. No new connection into the shop.
        if(j===2){
          for(const t of [.67,.76,.85])panel(mix(a,b,t-.004),mix(a,b,t+.004),1.69,3.1,.29,0x15242d);
          panel(mix(a,b,.67),mix(a,b,.85),3.22,.12,.37,0x24343a);
          for(const t of [.745,.775])panel(mix(a,b,t-.001),mix(a,b,t+.001),1.43,.85,.4,0xb4b7b1);
        }
      }else if(j===1){
        const p=mix(a,b,.44),q=mix(a,b,.60);
        panel(p,q,1.62,3.03,.26,0x5f6263);
        panel(p,q,1.56,2.86,.27,0xa4a5a2);
      }
    }
  }
  for(const foot of [[169,-962.8],[184,-959.2],[189,-979.7],[208,-981.8],[200,-997],[216,-993]]){
    beam(P(foot,.12),P(foot,4.08),.195,0xecece6);
    beam(P(foot,.12),P(foot,.39),.4,0xacaeab);
    for(let i=0;i<3;i++){
      const end=[foot[0]+Math.cos(i*2*Math.PI/3)*3.8,foot[1]+Math.sin(i*2*Math.PI/3)*3.8];
      beam(P(foot,3.84),P(end,7.56),.144,0xe2e3dd);
    }
  }
  // Continuous floor with six-sided inlays, batched with the facade trim.
  // Underfoot hex tiles continue into the outer court (whaleCourtGround).
  for(let i=0;i<9;i++)for(let j=0;j<6;j++){
    const x=163+i*5.025,z=-950-j*5.802-(i%2)*2.901-(i>5?18:0);
    if(x+z< -807||x+z> -769||!inside([x,z]))continue;
    const ring=hex(x,z,3.35);
    for(let k=0;k<3;k++)panel(ring[k],ring[k+1],.12,.009,.23,0x777774);
  }
  for(let i=0;i<edge.length;i++){
    const j=(i+1)%edge.length,a=edge[i],b=edge[j],c=corners[i],d=corners[j];
    if((i>=16&&i<=19)||(i>=69&&i<=74)){
      panel(a,b,roof,.55,.52,0xedece4);
      panel(c,d,7.36,.67,.22,0xdfe0d9);
      continue;
    }
    panel(c,d,3.76,7.22,.15,0x35464c);
    panel(c,d,3.95,.30,.30,0x293c43);
    if(i>=20&&i<=40){
      // Deep dark panes, a dark skirt and panel joints below the canopy.
      for(let k=0;k<3;k++){
        const u=mix(c,d,(k+.03)/3),v=mix(c,d,(k+.97)/3);
        panel(u,v,2.2,3.13,.172,k===1?0x344854:0x25343e);
        panel(u,v,5.76,3.17,.175,k===1?0x485d69:0x344752);
      }
      panel(c,d,.31,.36,.23,0x232f33);
    }
    panel(a,b,roof,.55,.52,0xedece4);
    for(const t of [.06,.35,.68]){
      const p=mix(c,d,t);beam(P(p,.15),P(p,roof-.45),.047,0x6c797b);
    }
    // A fork rises from the recessed wall out to two outer canopy nodes.
    if(i%2===0&&Math.hypot(b[0]-a[0],b[1]-a[1])>4){
      const p=mix(c,d,.50);beam(P(p,.15),P(p,5.25),.16,0xc2c9c7);
      beam(P(p,5.2),P(a,roof-.23),.12,0xdbe0dc);beam(P(p,5.2),P(b,roof-.23),.12,0xdbe0dc);
    }
  }
  // A regular module follows the first surveyed hexagon edge. Avoid caps
  // that cross the deeply indented perimeter.
  const center=[(line[0][0]+line[1][0])/2,(line[0][1]+line[1][1])/2];
  const angle=Math.atan2(line[1][1]-line[0][1],line[1][0]-line[0][0]),radius=7.12;
  const xy=(x,z)=>[center[0]+x*Math.cos(angle)-z*Math.sin(angle),center[1]+x*Math.sin(angle)+z*Math.cos(angle)];
  for(let row=-15;row<=15;row++)for(let col=-15;col<=15;col++){
    const x=radius*1.5*col,z=Math.sqrt(3)*radius*(row+(Math.abs(col)%2)*.5);
    const ring=Array.from({length:6},(_,i)=>xy(x+radius*.98*Math.cos(i*Math.PI/3),z+radius*.98*Math.sin(i*Math.PI/3)));
    if(!ring.every(inside))continue;
    for(let i=0;i<6;i++)panel(ring[i],ring[(i+1)%6],roof-.24,.23,.31,0xf2f1e8);
  }
}

export function terminalEnvelope(line,{panel,beam,slab,P,mix},roads,route){
  // The raised office end is southeast, looking SW from Haibian Road
  // (JpCgys74XqijY1D__USnYw, 2026-06). The shell descends towards C9.
  // Keep the lower structure, taxi deck, portico and doors in place.
  const min=Math.min(...line.map(p=>p[0])),max=Math.max(...line.map(p=>p[0]));
  const height=p=>{const t=(p[0]-min)/(max-min);return 10.7+24*Math.pow(t,2.8)+3.1*Math.sin(t*Math.PI*2);};
  const base=5.15;
  slab(line,0,0xa5aeb0,height);slab(line,base,0x444b4c);
  // The March 2024 view from the service road shows heavy round columns
  // set back under the dark soffit. Keep the mapped drive and walk lanes open.
  const south=Math.max(...line.map(p=>p[1])),north=Math.min(...line.map(p=>p[1]));
  const lanes=[];
  function includeLane(path,radius){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      if(Math.max(a[0],b[0])+radius<min||Math.min(a[0],b[0])-radius>max||
         Math.max(a[1],b[1])+radius<north||Math.min(a[1],b[1])-radius>south)continue;
      lanes.push({a,b,radius});
    }
  }
  for(const [,width,,,path] of roads)includeLane(path,width/2+1.2);
  includeLane(route.map(p=>[p.x,p.z]),3.6);
  function inLane(p){
    return lanes.some(({a,b,radius})=>{
      const dx=b[0]-a[0],dz=b[1]-a[1];
      const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));
      return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)<radius;
    });
  }
  // The mapped ring runs clockwise. Lay out bays inward from long edges,
  // skipping the short recesses at the vehicle entrance.
  for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len<18)continue;
    const bays=Math.ceil(len/12);
    for(let i=0;i<bays;i++){
      const p=mix(a,b,(i+.5)/bays);
      p[0]+=2.7*dz/len;p[1]-=2.7*dx/len;
      if(inLane(p))continue;
      beam(P(p,.03),P(p,base+.04),.58,0x475052);
      beam(P(p,base-.42),P(p,base-.04),.72,0x424b4d);
      beam(P(p,.03),P(p,.18),.67,0x69716f);
    }
  }
  for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/2.6);
    for(let i=0;i<n;i++){
      const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n),h=height(mix(p,q,.5));
      panel(p,q,(base+h)/2,h-base,.24,0x46575e);
      panel(p,q,base+.11,.22,.45,0x8f9b9e);
      if(h>15){
        for(const t of [.06,.54]){
          const foot=mix(p,q,t),tip=mix(p,q,t+.29);
          beam(P(foot,base+.2),P(tip,height(tip)-.22),.115,0x9aa6a9,.22);
        }
        for(let y=8.7;y<h-1.1;y+=3.45)panel(p,q,y,.22,.26,0x22343e);
      }else{
        for(let y=base+.4;y<h-.3;y+=.46)panel(p,q,y,.075,.34,0x728087);
      }
      panel(p,q,h,.22,.37,0xbac2c2);
    }
  }
}
