// Local axes follow the straight portion of Linhai 2nd Rd, east from the
// Sizihwan approach. Positive lateral offsets face the station (south) side.
// Frontage extents use mapped footprints and the roadside faces seen in
// steady-S24 frames 000–051. Dimensions of facades and fixtures are visual.
const start=[-2048.28,-1556.59],east=.8525,south=.5228;
export const linhaiPoint=(m,r)=>[start[0]+m*east-r*south,start[1]+m*south+r*east];
export const linhaiFootprints=['-1955,-1543','-1920,-1495','-1796,-1453','-1661,-1356','-1661,-1357','-1673,-1315'];
const roads=new Set(['-1820.3,-1416.8|-2055.6,-1561.2','-1748.8,-1372.9|-1820.3,-1416.8','-1637.6,-1305.2|-1748.8,-1372.9','-1543.8,-1247.8|-1637.6,-1305.2']);
const along=p=>(p[0]-start[0])*east+(p[1]-start[1])*south;
export function linhaiRoad(line,strip){
  if(!roads.has(line[0].join()+'|'+line.at(-1).join()))return false;
  const a=Math.min(along(line[0]),along(line.at(-1))),b=Math.max(along(line[0]),along(line.at(-1)));
  // Keep the old end ties outside the reviewed streets. The sign of the
  // camera offset changes in the Linhai 1st Rd crossing. The centre marking
  // follows that transition independently of the geographic walking course.
  const crossSection=[[a],...[0,20,222,391,464,495,537,580].filter(m=>m>a&&m<b).map(m=>[m]),[b]];
  function section(m){
    const blend=(x,y)=>Math.min(1,Math.max(0,(m-x)/(y-x)));
    const approach=blend(-9,20)*(1-blend(537,591));
    return [(-2.45+1.8*blend(455,504))*approach,6+(13.4+1.7*blend(455,504)-6)*approach];
  }
  strip(crossSection.map(([m])=>linhaiPoint(m,section(m)[0])),crossSection.map(([m])=>section(m)[1]),'road',.05);
  const strokes=(m,n,r,w,ink)=>{const lo=Math.max(m,a),hi=Math.min(n,b);if(hi>lo)strip([linhaiPoint(lo,section(lo)[0]+r),linhaiPoint(hi,section(hi)[0]+r)],w,ink,.066);};
  const paint=[[20,53],[72,125],[152,212],[241,257],[275,300],[325,380],[409,463],[497,529]];
  for(const [m,n] of paint)for(const r of [-.14,.14])strokes(m,n,r,.095,'yellow');
  // Parking bays remain on the north curb. At the school gate and the
  // junctions their painted line breaks well before the crossing.
  for(const [m,n] of [[29,49],[77,103],[157,178],[181,201],[251,264],[353,377]]){
    strokes(m,n,-4.5,.094,'line');
    for(let k=m;k<n;k+=5.55){
      if(k<a||k>b)continue;
      strip([linhaiPoint(k,section(k)[0]-4.5),linhaiPoint(k,section(k)[0]-6.4)],.092,'line',.067);
    }
  }
  for(const [m,n] of [[64,68],[131,134],[219,223],[236,239],[304,308],[383,386],[398,401],[471,475],[489,493],[532,535]]){
    const mid=(m+n)/2;if(mid<a||mid>b)continue;
    for(let r=-5.85;r<=5.90;r+=1.04){
      strip([linhaiPoint(m,section(mid)[0]+r),linhaiPoint(n,section(mid)[0]+r)],.49,'line',.084);
    }
  }
  // The recorded approach is on the north side. Use the 2026-06
  // arcade edges, leaving the side roads and garage entrances open.
  // The brick arch steps out beyond the main line of shop fronts.
  const north=[
    [20,58.6,-10.17,2.6,'slabs'],[73.1,126.8,-11.85,5.25,'slabs'],
    [126.8,153.7,-11.88,5.31,'binhaiBrick'],[153.7,216,-11.6,4.76,'slabs'],
    [240,268,-10.82,3.63,'path'],[268,286.2,-8.84,2.32,'slabs'],
    [286.2,301.5,-10.35,3.65,'slabs'],[312,348,-10.6,3.6,'path'],
    [349,382,-11.1,3.9,'slabs'],[401,432,-11.17,4.02,'path'],
    [432,465,-10.64,3.7,'slabs'],[490,505,-9.66,2.62,'slabs'],
    [505,529,-10.25,3.15,'path'],[541,571,-10.69,3.95,'slabs']
  ];
  for(const [m,n,r,w,texture] of north){
    const lo=Math.max(m,a),hi=Math.min(n,b);
    if(hi<=lo)continue;
    const course=at=>[linhaiPoint(lo,at),linhaiPoint(hi,at)];
    strip(course(r),w,texture,.091);
    strip(course(r+w/2-.09),.17,'westShoreTiles',.096);
    if(n<=216||m>=401)strip(course(r+w/2+.045),.095,'parkCurbRed',.082);
    for(let j=m+4;j<n;j+=12){
      if(j<lo||j+.66>hi)continue;
      const d=r+w/2+.23;
      strip([linhaiPoint(j,d),linhaiPoint(j+.66,d)],.31,'road',.073);
      for(let k=0;k<6;k++)strip([linhaiPoint(j+.08+.10*k,d-.14),linhaiPoint(j+.08+.10*k,d+.14)],.03,'slabs',.077);
    }
  }
  // Join the red brick arch at both tapered ends of the stone apron.
  for(const [m,r,n,s] of [[265,-10.25,270,-8.8],[285,-8.8,291,-9.75]]){
    if(m>=a&&m<b)strip([linhaiPoint(m,r),linhaiPoint(n,s)],2.27,'slabs',.093);
  }
  // North edge of the Linhai 1st Road junction, across the side road.
  for(const [m,n,r] of [[303,311,-10.6],[385,398,-10.4],[468,489,-9]]){
    for(let j=m;j<n;j+=1.17)if(j>=a&&j<b)
      strip([linhaiPoint(j,r-1.36),linhaiPoint(j,r+1.36)],.51,'line',.081);
  }
  // Station plaza and school sidewalk are independently positioned. The
  // school already has a mapped path; the gate apron below sits behind it.
  for(const [m,n,r,w] of [[395,431,8.7,6.2],[433,465,5.8,3.3],[494,532,8.3,2.85]]){
    const lo=Math.max(m,a),hi=Math.min(n,b);
    if(hi>lo)strip([linhaiPoint(lo,r),linhaiPoint(hi,r)],w,'brick',.073);
  }
  return true;
}

export function linhaiStreet({key,nearby,group,panel,beam,P,slab,tree}){
  const at=linhaiPoint,active=m=>nearby.has(key(...at(m,0)));
  const wall=(a,b,r,y,h,w,color)=>panel(at(a,r),at(b,r),y,h,w,color);
  const cross=(m,a,b,y,h,w,color)=>panel(at(m,a),at(m,b),y,h,w,color);
  const post=(m,r,a,b,w,color)=>beam(P(at(m,r),a),P(at(m,r),b),w,color);
  const roof=(a,b,left,right,lift,peak,color)=>{
    const mid=(left+right)/2,ridge=at(0,mid),nx=-south,nz=east;
    for(const [r,q] of [[left,mid],[mid,right]]){
      const ring=[at(a,r),at(b,r),at(b,q),at(a,q),at(a,r)];
      slab(ring,lift,color,p=>peak*Math.max(0,1-Math.abs((p[0]-ridge[0])*nx+(p[1]-ridge[1])*nz)/Math.abs(mid-left)));
    }
  };
  const rectangle=(a,b,r,s,y,color)=>slab([at(a,r),at(b,r),at(b,s),at(a,s),at(a,r)],y,color);
  const shell=(a,b,r,s,h,color)=>{
    wall(a,b,r,h/2,h,.18,color);wall(a,b,s,h/2,h,.18,color);
    cross(a,r,s,h/2,h,.18,color);cross(b,r,s,h/2,h,.18,color);
    rectangle(a,b,r,s,h,color);
  };
  const hedge=(a,b,r)=>{wall(a,b,r,.46,.74,.82,0x657a40);wall(a+.15,b-.15,r,.85,.26,.74,0x839451);};
  const schoolName=(m,r,y)=>{
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=80;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#d4cec0';ctx.fillRect(0,0,768,80);
    ctx.fillStyle='#605548';ctx.font='bold 44px "Microsoft JhengHei", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('高雄市鼓山區鼓山國民小學',384,40);
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const material=new THREE.MeshLambertMaterial({map}),center=at(m,r);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(7.5,.78),material);
    mesh.position.set(center[0],y,center[1]);mesh.rotation.y=-Math.atan2(south,east);
    material.addEventListener('dispose',()=>map.dispose());group(...center).add(mesh);
  };
  // Brickwork is drawn from local wall coordinates. No photographic pixels
  // or Google assets are included in the scene.
  const brickLayer=(a,b,r,h,color)=>{
    const width=b-a,material=new THREE.MeshLambertMaterial({color:new THREE.Color(color).convertSRGBToLinear(),side:THREE.DoubleSide});
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec2 brickUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbrickUv=position.xy;');
      shader.fragmentShader='varying vec2 brickUv;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 grid=brickUv*vec2(3.8,11.5);
        grid.x+=.5*mod(floor(grid.y),2.);
        vec2 joint=abs(fract(grid)-.5);
        float mortar=smoothstep(.41,.5,max(joint.x,joint.y));
        float nearBrick=1.-smoothstep(.20,.55,max(fwidth(grid.x),fwidth(grid.y)));
        diffuseColor.rgb*=1.+nearBrick*(.24*mortar+.08*sin(floor(grid.x)*9.+floor(grid.y)*2.));
      `);
    };
    const center=at((a+b)/2,r),mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,h),material);
    mesh.position.set(center[0],h/2,center[1]);mesh.rotation.y=-Math.atan2(south,east);group(...center).add(mesh);
  };
  const grove=(trees)=>{
    const geometry=new THREE.IcosahedronGeometry(1,2),material=new THREE.MeshLambertMaterial({});
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 canopyLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncanopyLocal=position;');
      shader.fragmentShader='varying vec3 canopyLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 v=canopyLocal;
        float leaf=sin(v.x*29.+cos(v.y*37.))*sin(v.y*32.-v.z*16.)+.45*sin(v.z*93.+v.y*100.);
        diffuseColor.rgb*=.74+.26*leaf+.10*sin(v.z*10.+v.x*7.);
      `);
    };
    const lobes=[];
    for(const [treeIndex,[m,r,k]] of trees.entries()){
      const foot=at(m,r);post(m,r,.08,4.7*k,.22*k,0x796f59);
      for(let j=0;j<7;j++){
        const ang=2.4*j+.19*m,rad=j===6?0:1.65*k,x=foot[0]+rad*Math.cos(ang),z=foot[1]+rad*Math.sin(ang);
        const y=(j===6?7.35:5.7+.78*Math.sin(ang))*k;
        if(j%2===0)beam(P(foot,3.0*k),P([x,z],y-.68*k),.075*k,0x756954);
        lobes.push([x,y,z,k*(2.09+.22*Math.sin(ang)),k*(1.40+.28*Math.cos(ang)),ang,[0x60804a,0x6f874e,0x708d50,0x5f7547,0x799553][(j+treeIndex)%5]]);
      }
    }
    const obj=new THREE.InstancedMesh(geometry,material,lobes.length),dummy=new THREE.Object3D(),color=new THREE.Color();
    for(let i=0;i<lobes.length;i++){const [x,y,z,w,h,rot,tint]=lobes[i];dummy.position.set(x,y,z);dummy.scale.set(w,h,w*.91);dummy.rotation.set(.15,rot,.12);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix);obj.setColorAt(i,color.setHex(tint).convertSRGBToLinear());}
    obj.addEventListener('dispose',()=>{geometry.dispose();material.dispose();});
    obj.frustumCulled=false;group(...at(trees[0][0],trees[0][1])).add(obj);
  };
  if(active(128)){
    // OSM school 66069776, gatehouse 1388408941, school block 310010753.
    // Retain its stepped footprint instead of interpolating a straight wall.
    const school=[[86.9,-37.3],[114,-37.1],[114.2,-48.5],[134.6,-48.3],[134.5,-40.4],[148.8,-40.2],[148.8,-44.6],[178.4,-44.3],[178.7,-61.7],[152.1,-61.8],[152.4,-84.2],[131.2,-84.3],[131,-70.3],[106.5,-70.5],[106.4,-62.2],[87.2,-62.3]].map(p=>at(...p));
    for(let i=0;i<school.length;i++)panel(school[i],school[(i+1)%school.length],5.1,10.2,.24,0xb66f54);
    slab([...school,school[0]],10.23,0x9b8c76);
    for(const [a,b,r] of [[87.4,113.8,-37],[134.6,148.6,-40.16],[149,178.4,-44.1]]){
      brickLayer(a,b,r+.11,10.2,0xb0765e);
      for(const y of [2,5.35,8.68]){
        wall(a,b,r+.06,y-1.42,.25,.67,0xe8d8bc);
        for(let m=a+1.9;m<b-1.1;m+=3.6){
          wall(m-1.20,m+1.20,r+.14,y,1.95,.17,0xe5dac5);
          wall(m-.98,m+.98,r+.24,y-.06,1.53,.11,0x586a65);
          post(m,r+.31,y-.85,y+.72,.043,0xd5c2ac);
        }
      }
    }
    // Raised brick centre block is visible through the opening of the gate.
    shell(135.0,148.6,-40.4,-49.5,12.6,0xb56f52);
    const ends=[-49.99,-40.0],left=134.5,right=149.1,center=(left+right)/2;
    const pitched=p=>Math.max(0,1-Math.abs(along(p)-center)/((right-left)/2))*1.75;
    for(const [a,b] of [[left,center],[center,right]])slab([at(a,ends[0]),at(b,ends[0]),at(b,ends[1]),at(a,ends[1]),at(a,ends[0])],12.62,0xb1785b,pitched);
    for(const z of ends)for(let m=left+.15;m<right;m+=.32){const h=pitched(at(m,z));if(h>.02)wall(m-.16,m+.16,z,12.60+h/2,h,.18,0xb5775c);}
    for(const m of [137.3,141.6,145.9])wall(m-.85,m+.85,-40.25,11.25,1.65,.14,0x667a75);
    rectangle(74.1,207,-36.7,-16,.043,0x788957);
    rectangle(130,153,-14.8,-36.6,.091,0xbbb09b);
    shell(146.3,152.7,-20.55,-15.2,3.18,0xb47453);
    roof(141.0,153.3,-21.25,-13.9,3.21,.49,0xb68b76);
    wall(134.2,148.0,-15.1,3.45,.85,1.12,0xd2c9b9);
    for(const m of [134.8,141.5,147.5])post(m,-15.1,.10,3.35,.21,0x9f795a);
    for(const m of [147.9,150.7])wall(m-.96,m+.96,-15.03,1.75,1.40,.12,0x617977);
    schoolName(140.8,-14.48,3.45);
    for(const [a,b,r] of [[74,128,-15.7],[154.4,207,-14.2]]){
      wall(a,b,r,.34,.63,.40,0xada99a);hedge(a+.3,b-.3,r-.65);
      for(let m=a+.2;m<b;m+=4.0){post(m,r,.58,1.22,.085,0x9b9886);if(m+3.85<b)wall(m,m+3.85,r,.94,.067,.1,0x8b8e7c);}
    }
    for(const m of [128.8,140.7]){post(m,-14.95,0,2.33,.41,0xb3a18b);post(m,-14.95,2.21,2.38,.48,0xbbac95);}
    grove([[78,-17,.93],[89,-20,1.16],[107,-18,.86],[117,-23,1.08],[123,-19,1],[158,-19,1.18],[168,-21,.98],[182,-18,1.25],[195,-16.8,1.11],[204,-17,.83]]);
  }
  if(active(228)){
    // The paifang is across the south end of Gubo Street, frames 019–021.
    // Its opening faces the running route; it does not span Linhai 2nd Rd.
    for(const m of [223.8,232.6]){
      post(m,9.65,0,.43,.38,0xc2b59f);post(m,9.65,.43,4.55,.235,0xb94930);
      post(m,9.65,4.52,4.91,.32,0xb77746);
    }
    wall(223.3,233.1,9.65,4.21,.45,.59,0x98482c);
    roof(222.4,234.0,8.78,10.52,4.85,.5,0x7c846b);
    wall(225.5,230.8,9.20,4.39,.59,.13,0x865238);
    wall(225.6,230.7,9.10,4.67,.07,.08,0xcbaa69);
    wall(224,232.3,9.28,4.34,.24,.13,0xd2ae5d);
    for(const s of [8.87,10.43]){
      let last;
      for(let i=0;i<=12;i++){
        const t=i/12,m=222.0+12.4*t,h=4.86+.72*Math.pow(Math.abs(2*t-1),3),p=P(at(m,s),h);
        if(last)beam(last,p,.11,0x70856a);last=p;
        if(i<12){const h2=4.86+.72*Math.pow(Math.abs(2*(i+1)/12-1),3);beam(p,P(at(m+1.03,9.65),h2+.43),.15,0x9aa28a);}
      }
    }
    for(const m of [222.8,224.3,230.9,232.4])wall(m-.38,m+.38,9.65,4.62,.24,1,0xac673b);
    for(const m of [223.8,232.6]){
      for(const span of [.60,.95,1.27])wall(m-span,m+span,9.65,4.06+span*.40,.16,.67,0xa56536);
      for(const sign of [-1,1])beam(P(at(m,9.65),3.81),P(at(m+1.14*sign,9.65),4.52),.105,0xb77c47);
    }
    for(let m=222.6;m<234;m+=.30){
      const endRise=.70*Math.pow(Math.abs((m-228.2)/6.2),3);
      for(const side of [-1,1])beam(P(at(m,9.65),5.30+endRise),P(at(m,9.65+side*.86),4.89+endRise),.036,0x8b977d);
    }
  }
  if(active(279)){
    // Deep open front of the brick church (OSM 310011039); the doors are
    // recessed. Side elevations and roof enclose the mapped building.
    for(const m of [270,284.8])cross(m,-43.7,-9.9,8,16,.34,0xa45b43);
    wall(270,284.8,-43.7,8,16,.33,0xa45b43);
    rectangle(270,284.8,-43.7,-9.9,16.05,0x8b776c);
    wall(270,284.8,-10,11.7,8.6,.46,0xb26d54);
    // Splayed entrance rises into a two-storey arch, visible at frame 024.
    const curve=t=>[277.4-6.2*Math.cos(t*Math.PI),3.91+2.68*Math.sin(t*Math.PI)],archVertices=[];
    for(let k=0;k<30;k++){
      const [a,y]=curve(k/30),[b,z]=curve((k+1)/30),p=at(a,-9.55),q=at(b,-9.55);
      archVertices.push(p[0],y,p[1],q[0],z,q[1],p[0],8.05,p[1],p[0],8.05,p[1],q[0],z,q[1],q[0],8.05,q[1]);
      beam(P(p,y),P(q,z),.16,0xb97653);
      beam(P(at(a,-9.37),y+.36),P(at(b,-9.37),z+.36),.065,0xc38362);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(archVertices,3));geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,color:new THREE.Color(0xa6654c).convertSRGBToLinear()}));group(...at(277.4,-9.55)).add(mesh);
    for(const m of [270.8,284])wall(m-.65,m+.65,-10,3.72,7.45,.82,0xa35138);
    wall(271.5,283.3,-15.2,3.6,7.2,.26,0xb57a60);
    rectangle(271.4,283.3,-15.2,-9.9,.095,0xc4b8a4);
    wall(274.2,280.6,-15.0,1.60,3.2,.16,0x626563);
    for(const y of [8.9,12.1,14.85])for(const m of [273.4,277.3,281.3])wall(m-.73,m+.73,-9.7,y,1.50,.10,0x617074);
  }
  // Northern arcade, 2026-06 from the road. The individual pelmets
  // reflect the recesses either side of the church and the tiled corner.
  if(active(262)||active(413)){
    for(const [m,n,r,c,awning] of [
      [240,247,-12.6,0x865e3b,0xb59b77],[248,257,-12.9,0xac392a,0xb83227],
      [257,263,-12.9,0x2d517e,0x30548a],[263,268,-12.8,0xb13229,0xb63525],
      [287,294,-12.1,0xcfc8b4,0xc9b99b],[294.5,301,-12.3,0x5f4036,0x574038],
      [401.7,410,-13.1,0xb88238,0xc27f39],[410,415,-13.1,0x335679,0x244467],
      [416.2,422,-12.94,0x674a31,0x856447],[422,431,-12.9,0x214a78,0x264e87]
    ]){
      const grey=0xa99e8e;
      rectangle(m,n,r-.4,r+2.86,3.31,awning);
      wall(m,n,r+2.83,3.16,.31,.09,awning);
      wall(m,n,r+2.15,3.84,.91,.23,c);
      for(const s of [m+.13,n-.13]){
        post(s,r+2.15,.11,3.38,.109,grey);
        beam(P(at(s,r+.1),4.45),P(at(s,r+2.8),3.39),.032,0x665f59);
      }
      for(let s=m+.58;s<n;s+=1.05)cross(s,r+.12,r+2.7,3.24,.07,.043,grey);
      wall(m+.19,n-.19,r+1.82,3.14,.056,.14,0xeae1c3);
    }
    // Stone sill behind the brick opening, off the through pavement.
    wall(271.5,283.2,-10.27,.12,.08,.54,0xbab09c);
    for(const r of [-11.2,-12.15,-13.1,-14.05])wall(271.5,283.2,r,4.4,.17,.32,0x90503c);
    for(let k=0;k<5;k++)wall(274.51+k*1.32,274.58+k*1.32,-14.88,1.73,2.95,.14,0x352e2c);
    wall(274.04,280.77,-14.86,2.91,.087,.14,0x352e2c);
  }
  if(active(413)){
    // Station entrance O1-1 already has its own building and approach in
    // station-entrance.js. Model only the plaza edge and the separate stop.
    for(const [a,b] of [[400,409],[421,430]])hedge(a,b,7.75);
    for(const m of [401.5,427])tree(...at(m,10.8),.64);
    wall(410.3,421,8.42,3.01,.14,1.45,0x7b9795);
    for(const m of [410.7,416.1,420.4]){
      post(m,8.94,.12,3,.077,0x758e8c);
      beam(P(at(m,8.94),2.6),P(at(m,7.83),3.01),.057,0x81948d);
    }
    wall(412.0,415.4,8.83,1.62,1.52,.072,0x9faaa5);
    wall(416.6,419.6,8.99,.60,.14,.58,0x8a8378);
    // Former police station / Yongguang, OSM 310227406. Tile hip roof and
    // brick pilasters are recognisable in the June 2026 opposite-side view.
    shell(434.5,450.4,-32,-22.25,7.9,0xa66554);
    brickLayer(434.52,450.41,-22.12,7.89,0xa56c58);
    const a=433.8,b=451,r=-32.65,q=-21.63,y=7.98;
    const p=[at(a,r),at(b,r),at(b,q),at(a,q)],t=[at(438.0,-27.15),at(446.9,-27.15)];
    for(const poly of [[p[0],p[1],t[1],t[0]],[p[1],p[2],t[1]],[p[2],p[3],t[0],t[1]],[p[3],p[0],t[0]]]){
      slab([...poly,poly[0]],y,0xb87c5b,v=>t.includes(v)?2.22:0);
    }
    for(const h of [3.7,7.62])wall(434.4,450.6,-22.1,h,.3,.47,0x817168);
    for(const m of [436,439,442.5,445.6,448.8]){
      wall(m-.86,m+.86,-21.98,5.63,2.0,.23,0xc1ab91);
      wall(m-.72,m+.72,-21.83,5.60,1.73,.09,0x617673);
      wall(m-.92,m+.92,-21.85,4.67,.14,.32,0xbba68e);
      wall(m-.72,m+.72,-21.76,5.53,.074,.09,0x9b9e8e);post(m,-21.75,4.78,6.47,.04,0xa3a090);
    }
    wall(435,449.6,-21.90,3.72,.34,2.83,0x947968);
    for(const m of [435.7,439.3,445.5,449.0]){
      post(m,-20.57,.1,3.60,.24,0xa96b55);post(m,-20.57,.11,.43,.32,0x9d8d7d);post(m,-20.57,3.33,3.62,.31,0xb1947b);
    }
    for(const m of [438.1,443.9,447.2])wall(m-1.05,m+1.05,-22.06,1.69,2.82,.21,0x685f55);
    // Opposite: postal building's pale piers, recessed ground floor and
    // three upper bays. The Linhai 1st Rd corner remains open.
    shell(446.15,464.55,10.3,20.9,10.95,0xd4cbb7);
    for(const h of [4.05,7.68,10.91])wall(446.1,464.55,9.45,h,.26,1.93,0xc5c2af);
    wall(446.3,464.35,9.26,3.60,.51,.22,0x5a8660);
    for(const m of [447.8,451.8,455.8,459.9,463.1]){
      for(const h of [5.68,9.19])wall(m-1.07,m+1.07,10.10,h,2.00,.20,0x758984);
      post(m,9.41,.1,3.52,.18,0xc4bdab);
    }
  }
  if(active(512)){
    // Station-side facade between the two intersections. June 2026 frame
    // 051 corroborates the long louvred elevation seen in Aug 2024 frames
    // 047–050. No entrance or function is assigned to this unlabelled face.
    const a=505,b=531.6,r=9.75;
    wall(a,b,r+.75,4.38,8.74,1.2,0xb6b3a8);
    for(const m of [a+.65,a+4.9,a+9.3,a+18.8,a+23.7,b-.65]){
      wall(m-.51,m+.51,r,1.66,3.24,.38,0x9c9c94);
    }
    for(const [u,v] of [[a+1.2,a+7.9],[a+12.4,a+24.9]]){
      wall(u,v,r+.11,1.91,1.7,.10,0x526d7c);wall(u,v,r+.02,2.35,.16,.09,0x8c9ca3);
    }
    wall(a,b,r,5.58,3.92,.35,0x625e55);
    for(let h=3.8;h<7.59;h+=.51)wall(a-.10,b+.12,r-.26,h,.16,.68,0xaa9e8b);
    for(const end of [a,b])for(let h=3.8;h<7.59;h+=.51)cross(end,r-.21,r+2.15,h,.16,.36,0xaa9e8b);
    wall(a-.25,b+.2,r-.12,3.48,.43,.83,0xb4ac9d);wall(a,b,r,7.62,.33,.63,0xb7b4a8);
  }
}
