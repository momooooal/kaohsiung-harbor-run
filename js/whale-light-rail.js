// Four-way junction at Siwei 4th and Haibian. Street View 2026-06 shows two
// separate timber crossings. The grass reserve and their ends are visible in
// NLSC PHOTO2; the OSM crossing ways continue from the east edge to the road.
const south=[213.63,-509.21],north=[226.14,-536.14];
const length=Math.hypot(north[0]-south[0],north[1]-south[1]);
const dx=(north[0]-south[0])/length,dz=(north[1]-south[1])/length;
const halfWidth=3.74,centres=[-1.81,1.81];
const start=-29,end=length+48;
const along=(a,p)=>(p[0]-a[0])*dx+(p[1]-a[1])*dz;
const at=(d,lateral)=>[south[0]+dx*d-dz*lateral,south[1]+dz*d+dx*lateral];

export function whaleReserveGround(quad){
  const edges=[-halfWidth,...centres.flatMap(c=>[c-.62,c+.62]),halfWidth];
  for(const [lo,hi] of [[start,-2.02],[2.02,length-2.02],[length+2.02,end]]){
    for(let i=1;i<edges.length;i++){
      quad(at(lo,edges[i-1]),at(lo,edges[i]),at(hi,edges[i-1]),at(hi,edges[i]),.083,i%2?'quayTurf':'quayTurfRail');
    }
  }
  // Paved road-side landing between the track and the parallel sidewalk.
  quad(at(start,halfWidth),at(start,5.7),at(end,halfWidth),at(end,5.7),.069,'quayHex');
}

// Fill only the missing paving between the existing promenade's east edge
// and the rail reserve. The measured vertices also preserve its west apron.
export function whaleWalkVerge(line,widths,quad){
  const edge=line.map((p,i)=>{
    const offset=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return [-z/l,x/l];};
    const a=offset(line[Math.max(0,i-1)],line[i||1]),b=offset(line[Math.min(i,line.length-2)],line[Math.min(i+1,line.length-1)]);
    const x=a[0]+b[0],z=a[1]+b[1],scale=(Array.isArray(widths)?widths[i]:widths)*.5/Math.max(.75,x*b[0]+z*b[1]);
    return [p[0]+x*scale,p[1]+z*scale];
  });
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i],da=along(south,a),db=along(south,b);
    const lo=Math.max(start,da),hi=Math.min(end,db);
    if(hi<=lo)continue;
    const side=d=>{const t=(d-da)/(db-da),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;return Math.min(-halfWidth,-(x-south[0])*dz+(z-south[1])*dx);};
    quad(at(lo,side(lo)),at(lo,-halfWidth),at(hi,side(hi)),at(hi,-halfWidth),.069,'quayHex');
  }
}

// Join back to the existing rails at both ends. The context-only walking
// layer has a rounded copy of the same two ways; it yields the same span.
export function whaleRailJoin(a,b){
  const da=along(south,a),db=along(south,b);
  if(Math.min(da,db)>start||Math.max(da,db)<end)return null;
  const t=-da/(db-da),x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]);
  const offset=-(x-south[0])*dz+(z-south[1])*dx;
  if(Math.abs(offset)>8)return null;
  const centre=offset< -2.3?centres[0]:centres[1];
  const ordered=da<db?[a,b]:[b,a];
  return [[ordered[0],at(start,centre)],[at(end,centre),ordered[1]]];
}

function crossingNotice(group,beam,P,panel){
  // Looking east from walking panorama 14wUvKZo9hDponyBMoUrhg,
  // November 2025: a two-column yellow notice faces the promenade.
  const d=length-2.42,s=-halfWidth-.22,p=at(d,s);
  beam(P(p,.07),P(p,2.32),.045,0x97a09a);
  beam(P(p,.08),P(p,.49),.047,0x464944);
  panel(at(d-.225,s),at(d+.225,s),1.69,.76,.048,0x514d41);
  const canvas=document.createElement('canvas');canvas.width=160;canvas.height=256;
  const ctx=canvas.getContext('2d');
  if(ctx){
    ctx.fillStyle='#e5aa38';ctx.fillRect(0,0,160,256);
    ctx.fillStyle='#252826';ctx.font='bold 41px "Microsoft JhengHei", sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    for(const [column,x] of [['請勿停留於',115],['輕軌軌道區',45]]){
      Array.from(column).forEach((c,i)=>ctx.fillText(c,x,30+48*i));
    }
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const surface=new THREE.MeshLambertMaterial({map});
    surface.addEventListener('dispose',()=>map.dispose());
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(.423,.733),surface);
    const face=at(d,s-.026),out=at(d,s-1);
    sign.position.set(face[0],1.69,face[1]);sign.lookAt(out[0],1.69,out[1]);group(...p).add(sign);
  }
  // Rounded steel hoop on the city-side landing, next to the open passage.
  const a=at(length+1.10,halfWidth+.38),b=at(length+2.31,halfWidth+.38);
  beam(P(a,.09),P(a,.85),.033,0x767c75);beam(P(b,.09),P(b,.85),.033,0x767c75);
  const left=at(length+1.20,halfWidth+.38),right=at(length+2.21,halfWidth+.38);
  beam(P(a,.85),P(left,.95),.033,0x767c75);beam(P(left,.95),P(right,.95),.033,0x767c75);
  beam(P(right,.95),P(b,.85),.033,0x767c75);
}

export function whaleGrassReserve({panel,beam,P,tree,group}){
  // A single ground surface spans both tracks, with continuous steel rails
  // and a separate street-side pavement. Boards stop short of the rail slots.
  const halfCrossing=2.02;
  function surface(d1,d2,s1,s2,h,color){
    const center=(s1+s2)/2;
    panel(at(d1,center),at(d2,center),h-.005,.01,s2-s1,color);
  }
  for(const [a,b] of [[start,-halfCrossing],[halfCrossing,length-halfCrossing],[length+halfCrossing,end]]){
    panel(at(a,halfWidth),at(b,halfWidth),.107,.066,.16,0x97988a);
  }
  const rails=centres.flatMap(c=>[c-.7175,c+.7175]);
  for(const s of rails)panel(at(start,s),at(end,s),.115,.034,.066,0x757876);
  const slices=[-halfWidth,...rails.flatMap(s=>[s-.095,s+.095]),halfWidth];
  for(const crossing of [0,length]){
    for(let s=0;s<slices.length-1;s+=2){
      for(let d=crossing-halfCrossing;d<crossing+halfCrossing-.04;d+=.30){
        const even=Math.round((d-crossing+halfCrossing)/.30)%2===0;
        surface(d,Math.min(d+.26,crossing+halfCrossing),slices[s],slices[s+1],.107,even?0x997f67:0xa78e72);
      }
    }
  }
  for(const side of [-1,1]){
    for(const land of [-halfWidth-.28,halfWidth+.28]){
      for(const offset of [1.12,1.76,2.4]){
        const foot=at(length+side*offset,land);
        if(land>0&&side>0)continue; // The steel hoop occupies this side.
        if(land<0&&side<0&&offset===2.4)continue; // The notice occupies this post.
        beam(P(foot,.075),P(foot,.81),.046,0xc6a366);
        for(const h of [.43,.66])beam(P(foot,h),P(foot,h+.058),.048,0xe6e2cf);
      }
    }
  }
  crossingNotice(group,beam,P,panel);
  // Trees in the setback lawn across the promenade. Leave the transverse
  // path and both timber landings unobstructed.
  for(const [d,s,size] of [[length-11,-13.2,1.04],[length+1,-16,.91],[length+14,-14.2,1.10]]){
    tree(...at(d,s),size,1.13);
  }
}
