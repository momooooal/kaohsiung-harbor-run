// Plans in east/south metres. The Longxin vehicle bridge (43103883 and
// 1093723498) and the arched Longgu footbridge in Panhua Park (215797520,
// 1093723497) are separate crossings. Neither is a shortcut in the course.
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
// Upper promenade below the south end of 215797520. Photo DSC8866 shows
// flared white wings, a narrow drain on the park side and twin floodlights.
// Follow the kink of the existing towpath. No wall across the GPX.
function longguUnderpass({panel,group,slab},height){
  const at=(s,r)=>[671.3+s+.159*r,-4666.29-s*.1613+r];
  const cap=height-.26,cement=0x999487;
  for(const side of [-1,1]){
    const edge=(x,r=0)=>at(x,side*(1.68+r));
    const a=edge(-1.47),b=edge(1.47);
    panel(a,b,cap/2,cap,.18,0xe1e1d9);
    panel(a,b,.122,.108,.192,0x71736d);
    for(const dir of [-1,1]){
      const q=edge(dir*1.49);
      panel(q,edge(dir*1.49,.21),height/2,height,.21,cement);
      panel(q,edge(dir*1.49,.24),height-.26,.26,.24,0x4e544f);
      panel(edge(dir*1.64,.01),edge(dir*1.64,.22),height-.265,.15,.047,0xe1e3d5);
      // The exposed, sloped wings are visible on the west side.
      if(dir>0)continue;
      // One closed section per wing, with a continuous coping. The top
      // falls towards the park, the bottom is buried at the toe.
      const vertices=[];
      const quad=(a,b,c,d)=>vertices.push(...a,...b,...c,...a,...c,...d);
      let last;
      for(let i=0;i<=12;i++){
        const t=i/12,level=.23+1.99*(1-t)**1.33;
        const point=(offset,h)=>{
          const [x,z]=at(-1.53-5.05*t,side*(1.68+.44*t+offset));
          return [x,h,z];
        };
        const rim=[point(-.09,0),point(-.09,level),point(.09,level),point(.09,0)];
        if(last)for(let k=0;k<3;k++)quad(last[k],rim[k],rim[k+1],last[k+1]);
        if(!i||i===12)quad(...rim);
        last=rim;
      }
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      geometry.computeVertexNormals();
      group(...q).add(new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({
        color:new THREE.Color(0xe3e2d7).convertSRGBToLinear(),side:THREE.DoubleSide
      })));
    }
  }
  for(const s of [-1.4,1.4]){
    panel(at(s,-1.87),at(s,1.87),height-.19,.38,.23,cement);
  }
  for(const s of [-1.03,-.4,.36,1.06])panel(at(s,-1.64),at(s,1.64),cap-.064,.11,.14,0x6b706a);
  // Gutter outside the main strip and a rectangular grating in its bed.
  panel(at(-7.2,1.46),at(4.3,1.46),.057,.029,.31,0x9e9587);
  panel(at(-4.94,1.46),at(-4.3,1.46),.073,.014,.292,0x414342);
  for(let i=0;i<11;i++){
    const s=-4.91+i*.058;
    panel(at(s,1.32),at(s,1.6),.083,.009,.021,0x999b90);
  }
  // Paved flare up to the wing, outside the through strip.
  const fill=[at(-6.64,-1.3),at(-1.53,-1.3),at(-1.53,-1.71),at(-6.64,-2.11)];
  slab([...fill,fill[0]],.066,0xbab6ac);
}

// Draw only the symbols and text readable on this side. Keep the back plain.
function prioritySign(p,P,group){
  const c=document.createElement('canvas');
  c.width=256;c.height=368;
  const ctx=c.getContext('2d');
  const circle=(x,y,r,fill)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
    if(fill){ctx.fillStyle=fill;ctx.fill()}else ctx.stroke();
  };
  circle(128,128,126,'#1655a6');
  ctx.strokeStyle='#fff';ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(5,128);ctx.lineTo(251,128);ctx.stroke();
  circle(84,193,25);circle(173,193,25);
  ctx.beginPath();ctx.moveTo(84,193);ctx.lineTo(109,156);ctx.lineTo(157,156);ctx.lineTo(126,193);
  ctx.lineTo(84,193);ctx.moveTo(126,193);ctx.lineTo(103,148);ctx.lineTo(92,148);
  ctx.moveTo(173,193);ctx.lineTo(153,144);ctx.lineTo(166,144);ctx.stroke();
  ctx.lineCap='round';
  for(const [x,y,d] of [[111,38,1],[155,67,.61]]){
    circle(x,y,10*d,'#fff');ctx.lineWidth=8*d;
    ctx.beginPath();ctx.moveTo(x,y+16*d);ctx.lineTo(x,y+46*d);
    for(const s of [1,-1]){
      ctx.moveTo(x,y+46*d);ctx.lineTo(x+s*8*d,y+73*d);
      ctx.moveTo(x,y+16*d);ctx.lineTo(x+s*24*d,y+41*d);
    }
    ctx.stroke();
  }
  ctx.fillStyle='#f8f8f2';ctx.fillRect(17,266,222,95);
  ctx.strokeStyle='#212d40';ctx.lineWidth=4;ctx.strokeRect(23,272,210,83);
  ctx.font='bold 45px sans-serif';ctx.fillStyle='#212d40';ctx.fillText('行人優先',39,330);
  const map=new THREE.CanvasTexture(c);map.encoding=THREE.sRGBEncoding;
  const root=group(...p),shape=new THREE.PlaneGeometry(.72,1.035);
  for(const back of [false,true]){
    const mat=new THREE.MeshBasicMaterial({map,alphaTest:.55,color:back?0x000000:0xffffff});
    if(back){mat.color.setHex(0x999999);mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor.a*=texture2D(map,vUv).a;');
    }}
    const sign=new THREE.Mesh(shape,mat);
    sign.rotation.y=2.29+(back?Math.PI:0);
    sign.position.copy(P(p,2.67));
    sign.translateZ(.072);root.add(sign);
    if(!back)mat.addEventListener('dispose',()=>map.dispose());
  }
}

export function panhuaBridges({nearby,key,group,beam,panel,P,slab,tree,points}){
  const active=p=>nearby.has(key(...p));
  const longxin=[[1152.4,-4721.7],[1165,-4729.8],[1178.4,-4687.2],[1165.5,-4682.1]];
  if(active(longxin[0])){
    const [nw,ne,se,sw]=longxin,at=(t,f)=>mix(mix(sw,nw,t),mix(se,ne,t),f);
    const strip=(s,t,f,g,h,ink)=>slab([at(s,f),at(t,f),at(t,g),at(s,g),at(s,f)],h,ink);
    // Panos 168/169, July 2024. The audit still stops the original motor
    // lane spur. The sidewalks and painted crossing are visible surroundings.
    strip(0,1,0,1,.113,0x797875);
    // OSM 28213786 changes bearing immediately south of the bridge. Join
    // its paved throat to the deck before painting the south zebra, and join
    // the northern throat to Longde Lane 83 (43103884).
    const approach=(a,b,left,right)=>{
      const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      return [[b[0]+dz*left/len,b[1]-dx*left/len],[b[0]+dz*right/len,b[1]-dx*right/len]];
    };
    const southLane=approach([1173,-4683],[1188.8,-4648],3.1,-3.1);
    // Across the abutment the edge of the concrete and asphalt have depth;
    // a single floating polygon otherwise shows a grass seam from eye level.
    panel(at(0,0),at(0,1),.065,.125,.16,0x8e8b83);
    slab([at(0,0),at(0,1),southLane[0],southLane[1],at(0,0)],.064,0x797875);
    const northLane=approach([1159.7,-4723.7],[1159.4,-4734.8],-3.1,3.1);
    slab([at(1,.145),at(1,.855),northLane[0],northLane[1],at(1,.145)],.064,0x797875);
    for(const side of [0,1]){
      const kerb=side===0?.145:.855;
      strip(0,1,side,kerb,.21,0xb7afa1);
      panel(at(0,kerb),at(1,kerb),.205,.15,.17,0xc1bcb0);
      for(let i=0;i<18;i++){
        const p=at(i/18,side),q=at((i+1)/18,side);
        beam(P(p,.28),P(q,.28),.054,0xb1b6ac);
        beam(P(p,1.35),P(q,1.35),.064,0xeeeae0);
        beam(P(p,i%2?.28:1.35),P(q,i%2?1.35:.28),.069,0xe5e4dc);
        for(const h of [.58,.86])beam(P(p,h),P(q,h),.022,0x949e9b);
      }
    }
    for(const f of [.492,.507])panel(at(.035,f),at(.95,f),.119,.012,.10,0xe3ddba);
    // South crossing, transverse blue lines and separate white pedestrian
    // stripes. The original lane still runs across this mouth, not up the road.
    for(let i=0;i<8;i++)strip(-.085,-.016,.135+i*.096,.184+i*.096,.12,0xe5e1d3);
    for(const t of [-.133,-.094])strip(t,t+.005,.145,.88,.121,0x408baa);
    // July 2024, looking south from the bridge. Stone return, tree
    // collar and small paved bay behind the cycle marking on the west.
    const corner=[[1163.97,-4672.28],[1169.66,-4676.02],[1172,-4671.6],[1168.82,-4669.37],[1163.97,-4672.28]];
    slab(corner,.071,0x989890);
    // Join the apron at the kerb without extending a wall onto the path.
    const curb=[1168.4,-4676.807];
    slab([corner[0],corner[1],[1170.6,-4678.13],curb,[1163.22,-4673.35],corner[0]],.068,0x9b9b93);
    // The original full-tree billboard shifted the trunk out of this
    // collar when viewed obliquely. Keep the crown over a fixed trunk.
    const stem=[1169,-4671],fork=[1169.12,-4671.15];
    beam(P(stem,.07),P(fork,3.53),.241,0x6a5946);
    for(const side of [1,-1])
      beam(P(fork,2.61),P([1169+side*.71,-4671+side*.45],4.28),.123,0x75634f);
    tree(...stem,1.77,1.29,3.18,.5,true);
    for(const j of [0,3]){
      const a=corner[j],b=corner[j+1];
      panel(a,b,.324,.51,.33,0x918d86);
      panel(a,b,.596,.04,.38,0x797671);
    }
    const rim=j=>[1169+Math.cos(j*Math.PI/9)*.87,-4671+Math.sin(j*Math.PI/9)*.87];
    for(let j=0;j<18;j++)panel(rim(j),rim(j+1),.16,.19,.115,0x898481);
    for(const [x,z] of [[1171.29,-4673.48],[1171.01,-4673.98]])
      beam(P([x,z],.076),P([x,z],2.8),.042,0xbdb9ad);
    // The short rail follows the outside of the footway, perpendicular
    // to the bridge rail. Leave the zebra mouth clear.
    const west=[1168.02,-4680.17],finish=[1165.5,-4682.1];
    for(const h of [.29,.72,1.15])beam(P(west,h),P(finish,h),.031,0xeeeeea);
    beam(P(west,.08),P(west,3.17),.051,0xc9c6b8);
    prioritySign(west,P,group);
    const q=[1179.4,-4686.5];
    beam(P(q),P(q,2.79),.053,0xabb4ae);
    beam(P([1179.36,-4686.58],2.67),P([1179.44,-4686.42],2.67),.34,0x216296);
  }
  const south=[671.2,-4669],north=[670.4,-4707.4],southTop=[671.4,-4659.5],northTop=[670.4,-4710];
  if(active(south)){
    // North stairs from both directions, OSM 215797502 and 215797510, are
    // also visible in Jan 2026 panos 174/398. On the south the official route
    // goes transversely below the approach, not up the stair (215797511).
    const treads=(start,end,width,level)=>{
      const dx=end[0]-start[0],dz=end[1]-start[1],len=Math.hypot(dx,dz);
      const at=(f,s)=>[start[0]+dx*f+s*dz/len,start[1]+dz*f-s*dx/len];
      const n=Math.round(level/.16);
      for(let j=0;j<n;j++){
        const h=(j+1)*level/n;
        panel(at(j/n,0),at((j+1)/n,0),h-.045,.09,width,0xb8b8b2);
      }
      for(const s of [-width/2,width/2]){
        for(const h of [.56,.84,1.08])beam(P(at(0,s),h),P(at(1,s),level+h),.044,0xbabfbb);
        for(let j=0;j<=4;j++)beam(P(at(j/4,s),j*level/4),P(at(j/4,s),j*level/4+1.08),.052,0xcacbc7);
      }
    };
    const height=2.88;
    treads([657.3,-4709.7],northTop,2.0,height);treads([684.6,-4710.4],northTop,2.0,height);
    treads([670.8,-4652.4],southTop,2.65,height);
    const landing=(a,b,w)=>{
      panel(a,b,height-.14,.28,w,0xb2b4ac);
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/len,nz=(a[0]-b[0])/len;
      for(const s of [-w/2,w/2]){
        const c=[a[0]+nx*s,a[1]+nz*s],d=[b[0]+nx*s,b[1]+nz*s];
        for(const h of [.42,.72,1.06])beam(P(c,height+h),P(d,height+h),.035,0xced0c7);
        for(let j=0;j<4;j++){const q=mix(c,d,j/4);beam(P(q,height),P(q,height+1.08),.046,0xc0c4bb);}
      }
    };
    landing(southTop,south,3.66);landing(north,northTop,2.7);
    longguUnderpass({panel,group,slab},height);
    // Cast-in-place abutments stand on the banks. The south abutment is on
    // the water side of the transverse running path, leaving its passage open.
    for(const anchor of [south,north]){
      panel([anchor[0]-2.48,anchor[1]],[anchor[0]+2.48,anchor[1]],height*.47,height*.92,1.12,0x99968b);
    }
    const deck=t=>height+.88*Math.sin(Math.PI*t);
    const at=(t,s)=>[south[0]+(north[0]-south[0])*t+s,south[1]+(north[1]-south[1])*t];
    const arc=(t,side)=>{
      const wave=Math.sin(Math.PI*t);
      return P(at(t,side*(2.45-1.48*wave)),height+.22+7.1*wave);
    };
    for(let j=0;j<24;j++){
      const t=j/24,u=(j+1)/24,y=deck(t),h=deck(u);
      const a=at(t,-2),b=at(t,2),c=at(u,2),d=at(u,-2);
      slab([a,b,c,d,a],0,0xb7b0a0,point=>point===c||point===d?h:y);
      for(const side of [-1,1]){
        const p=at(t,side*2),q=at(u,side*2);
        beam(P(p,y-.34),P(q,h-.34),.24,0xd6d5c7);
        // The underside is visible from both banks through the landing.
        const chord=f=>P(at(f,side*1.53),deck(f)-.82);
        beam(chord(t),chord(u),.26,0x6e7775);
        beam(chord(j%2?u:t),P(j%2?p:q,(j%2?y:h)-.12),.125,0xe1e2d6);
        beam(arc(t,side),arc(u,side),.17,0xeee7d3);
        if(j%2===0&&j>1&&j<23)beam(arc(t,side),P(at(t+(j<12?-1:1)/12,side*2),y-.12),.028,0x78807b);
        if(j>=7&&j<17){
          const outer=at(t,side*1.92),end=at(u,side*1.92);
          const inner=at(t,side*.09),tip=at(u,side*.09);
          const top=f=>deck(f)+2.76+.55*Math.sin((f-.29)*7.55);
          slab([outer,end,tip,inner,outer],0,0xf1ebd9,v=>top(v===tip||v===end?u:t)+(v===tip||v===inner ? .55:0));
          beam(P(outer,top(t)),P(inner,top(t)+.56),.06,0xebe5d3);
          if(j%2)beam(P(outer,y),P(outer,top(t)),.081,0xe3dccd);
        }
        if(j%2===0&&j>0)beam(arc(t,side),P(p,y+.15),.033,0x868e86);
        for(const dh of [.45,.78,1.12])beam(P(p,y+dh),P(q,h+dh),dh===1.12?.051:.022,0xc4c7c0);
        if(j%2===0)beam(P(p,y),P(at(t,side*2.13),y+1.12),.054,0xe4ded0);
      }
      if(j>=7&&j<=17&&j%2)beam(arc(t,-1),arc(u,1),.073,0xe9e0c7);
    }
  }
  // Approximate canopy locations seen from Jan 2026 cameras. The northern
  // bank views look across the water; their own palm trees stay north. The
  // remaining observations look into the south-bank park from Tongmeng Rd.
  const canopyGroups=[
    {camera:[909.8,-4541.8],bearing:359,stems:[[-8,11,1.1],[2,19,.94],[13,18,1.08],[-13,33,1.29],[6,38,.87],[17,37,1.15]]}, // 392
    {camera:[543.4,-4504.9],bearing:335,stems:[[-10,10,1.28],[-8,23,1.15],[-15,39,1.21],[5,35,.66],[17,36,.9],[16,52,1.15],[-3,49,.93]]}, // 402
    {camera:[524.7,-4496.1],bearing:25,stems:[[-8,13,1.24],[6,17,1.13],[4,31,.88],[10,49,1.06],[-6,58,.8]]}, // 513
    {camera:[537.4,-4669.4],bearing:146,stems:[[-8,48,.71],[10,53,.94],[18,59,.87],[-14,65,1.02],[7,73,1.18]]}, // 399: trees beyond the water
    {camera:[629.7,-4710.9],bearing:149,stems:[[-23,63,1.05],[6,86,.86],[20,87,1.07],[16,99,1.16]]} // 173: south bank, behind main walk
  ];
  for(const site of canopyGroups){
    if(!active(site.camera))continue;
    const a=site.bearing*Math.PI/180,dx=Math.sin(a),dz=-Math.cos(a);
    for(const [right,along,size] of site.stems){
      const x=site.camera[0]+along*dx-right*dz,z=site.camera[1]+along*dz+right*dx;
      let onPath=false;
      for(let i=1;i<points.length&&!onPath;i++){
        const p=points[i-1],q=points[i],ex=q.x-p.x,ez=q.z-p.z;
        const t=Math.max(0,Math.min(1,((x-p.x)*ex+(z-p.z)*ez)/(ex*ex+ez*ez||1)));
        onPath=Math.hypot(x-p.x-t*ex,z-p.z-t*ez)<3;
      }
      if(!onPath)tree(x,z,size,1.2);
    }
  }
  // The city's April 2026 photograph shows four leaning ivory columns,
  // a broad roof and two square platforms around the original lattice.
  const tower=[649.2,-4596.4];
  if(active(tower)){
    const corner=(s,i)=>[tower[0]+s*Math.cos(.17*Math.PI+i*Math.PI/2),tower[1]+s*Math.sin(.17*Math.PI+i*Math.PI/2)];
    for(let i=0;i<4;i++){
      const pt=corner(8.45,i);
      panel([pt[0]-.4,pt[1]],[pt[0]+.4,pt[1]],.25,.48,.88,0xc1b9a9);
      beam(P(pt,.45),P(corner(4.26,i),14.0),.235,0xebe6d6);
    }
    for(const [y,s] of [[5.8,6.22],[10.7,4.98],[14.15,4.35]]){
      const ring=Array.from({length:5},(_,i)=>corner(s,i));
      slab(ring,y,0xd3d4c7);
      for(let i=0;i<4;i++){
        const a=ring[i],b=ring[i+1];
        panel(a,b,y-.21,.42,.19,0xd4d1c4);
        if(y>14)continue;
        for(let j=0;j<9;j++){const q=mix(a,b,j/9);beam(P(q,y),P(q,y+.98),.039,0xf1eee3);}
        for(const h of [.47,.96])beam(P(a,y+h),P(b,y+h),.041,0xe1e2d8);
      }
    }
    for(let i=0;i<30;i++){
      const arc=(i,r)=>[tower[0]+r*Math.cos(i*Math.PI/15),tower[1]+r*Math.sin(i*Math.PI/15)];
      const a=arc(i,9.1),b=arc(i+1,9.1),c=arc(i+1,11.4),d=arc(i,11.4);
      slab([a,b,c,d,a],.058,0xbbb4a8);
    }
  }
  // The route crosses at the south end of Zhiping Bridge; OSM 1093723496,
  // both sidewalk ways 918134013/015. StreetGround supplies the mapped
  // crossing paint. Jan/Jun 2026 cameras 182/185/201 show the park-side
  // corner; Apr 2024 camera 200 resolves the bridge rails and carriageways.
  const zhiping=[[173.4,-4409.9],[229.9,-4406],[228.6,-4359.4],[171.2,-4360.9]];
  if(active(zhiping[0])){
    const [nw,ne,se,sw]=zhiping,at=(t,f)=>mix(mix(sw,nw,t),mix(se,ne,t),f);
    const plate=(left,right,y,color)=>slab([at(0,left),at(1,left),at(1,right),at(0,right),at(0,left)],y,color);
    plate(0,1,.116,0x777574);
    // The four road centre lines alone leave grass between the crossings.
    // Use the observed paved intersection bounded by its mapped corners.
    const throat=[sw,se,[226.2,-4356.6],[224.7,-4323.3],[159.4,-4329.4],[167.1,-4356.7],sw];
    slab(throat,.057,0x777574);
    for(const side of [0,1]){
      const edge=side===0?.07:.93;
      plate(side,edge,.22,0xbfb6a8);panel(at(0,edge),at(1,edge),.17,.10,.17,0xb6afa0);
      const count=15;
      for(let j=0;j<count;j++){
        const q=at(j/count,side),r=at((j+1)/count,side);
        panel(q,r,.32,.26,.25,0xaaa89e);
        panel(q,mix(q,r,.09),.87,.89,.26,0xd0cfc4);
        for(const h of [.65,.90,1.20])beam(P(q,h),P(r,h),h===1.2?.058:.034,0xd9dbcf);
      }
    }
    for(const f of [.20,.469,.73]){
      panel(at(.02,f),at(.98,f),.26,.29,f===.469?.8:.48,0xa6a49a);
      for(const offset of [-.011,.011])panel(at(.02,f+offset),at(.98,f+offset),.125,.012,.14,0xc4ad70);
    }
    for(const f of [.12,.327,.395,.575,.645,.823])for(let j=0;j<6;j++)
      panel(at(.025+j*.159,f),at(.09+j*.159,f),.127,.011,.14,0xe2ded2);
    // The small utility enclosure stands east of the eastern crossing.
    // Curbside vehicles in those photos are not permanent scene objects.
    const curb=[[226.2,-4356.6],[229.8,-4357.5],[235.9,-4360.2],[237,-4351.6],[227.5,-4351.7]];
    slab([...curb,curb[0]],.102,0xb9b2a4);
    for(const [x,z] of [[230.5,-4354.7],[231.7,-4355.0],[232.9,-4355.3]]){
      panel([x-.43,z],[x+.43,z-.18],.52,.94,.62,0xa8b0ac);
      panel([x-.42,z+.324],[x+.43,z+.15],.46,.54,.056,0xb5bcb6);
    }
    // A full camera-facing trunk swings out over this narrow bend as
    // the walker looks back. Keep the bases in both mapped verges.
    for(const [x,z] of [[236.6,-4357],[242.8,-4360],[252,-4364],[266,-4368]]){
      const base=P([x,z],.058),fork=P([x+.09,z],2.48);
      beam(base,fork,.17,0x675a4a);
      for(const direction of [-1,1]){
        const end=P([x+.63*direction,z+.24*direction],3.85);
        beam(fork,end,.094,0x6b5c4d);
        beam(end,P([x+1.22*direction,z+.2*direction],4.4),.063,0x746555);
      }
      tree(x,z,1.24,1.17,3.45,.5,true);
    }
  }
}
