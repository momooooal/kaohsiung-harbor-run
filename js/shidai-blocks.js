// Detail layer over the existing blue and stone wings. Surveyed walks from
// dream-times-walk.js, north wall stations from dream-mall.js. References:
// khh.travel/image/50559/1920x1080 (Zhonghua approach), Dream Mall exterior
// venue photos, uniopen.com/news/content/6a4726a8f8cb70e2fa17e482 (2026),
// Shidai reverse views MRzpEyQqRJt0SSvpcE_bkg, PttwCNmkonsbpRby-VPktg
// and ZvL-feqy-L6knmhKN3Ksog. Junction and west return: July 2026,
// nImn1VprstMT48E1ScdDlg and WdmLRzMUFY1lANRCPQzxYQ.
// Heights, finishes and vehicle occupancy are illustrative.
const at=(s,r)=>[1867.77671-.94075*s-.33911*r,1476.618675+.33911*s-.94075*r];
const silver=0x9ba8aa,gunmetal=0x3a525a;
const front=[[1651.5,1625.1],[1651.5,1601.9],[1676.7,1597.7],[1694.3,1594.7],
  [1715.7,1581.8],[1738.2,1569.2],[1761.5,1562.8],[1781,1559.3],[1793.3,1578.7]];

export function shidaiBlocks(kit){
  const {nearby,key}=kit;
  if(![6,122,242,330].some(s=>nearby.has(key(...at(s,-24)))))return;
  glassWing(kit);
  forecourts(kit);
}
function glassWing({group,panel,P}){
  for(let i=0;i<front.length-1;i++){
    const [x,z]=front[i],[xx,zz]=front[i+1],length=Math.hypot(xx-x,zz-z);
    const dx=(xx-x)/length,dz=(zz-z)/length;
    const local=(u,d)=>[x+dx*u+dz*d,z+dz*u-dx*d];
    const sill=(a,b,out,h,d,w,colour)=>panel(local(a,out),local(b,out),h,d,w,colour);
    const height=u=>34-13.2*Math.pow(Math.max(0,(1712-(x+dx*u))/60.5),1.68);
    const count=Math.round(length/2.18),step=length/count;
    // The first-floor clear glass is behind the blue veil of the upper
    // storeys. Keep Gate 1 and the framed STUDIO A vestibule fully open.
    const ranges=i===5?[[0,5.9]]:i===6?[[.3,length]]:[[0,length]];
    for(const [a,b] of ranges){
      sill(a,b,.14,.25,.37,.26,0x596467);
      sill(a,b,.14,3.71,.1,.21,gunmetal);
      sill(a,b,.14,5.86,.34,.29,gunmetal);
      const n=Math.round((b-a)/2);
      for(let k=0;k<n;k++){
        const l=a+(b-a)*k/n,r=a+(b-a)*(k+1)/n;
        const pane=[0x7daab1,0x70999f,0x80a6ac,0x87adad][(i*3+k)%4];
        const dark=i===2 || (i===1&&k>6) || (i===6&&k<4);
        sill(l,r,.061,2.05,3.24,.085,dark?0x355465:pane);
        sill(l,r,.061,4.73,1.92,.085,dark?0x496473:0x78969b);
        sill(l-.044,l+.044,.142,3.11,5.71,.168,gunmetal);
        // Fritted safety band and transom. Narrow window recesses retain
        // depth from a grazing running view instead of flat painted lines.
        sill(l+.02,r-.02,.118,1.12,.071,.015,0xc1cbc8);
        if(i===3||i===4){
          const tone=[0xa28e65,0xb8ad86,0x4b8488,0x947c59,0x78836c][(i+k)%5];
          sill(l+.09,r-.09,.117,1.88,2.79,.016,tone);
          sill(l+.13,r-.13,.14,3.23,.051,.042,0xf7e9b8);
        }
      }
    }
    sill(0,length,.194,6.075,.21,.48,0x314f60);
    const gate=i===5,arcade=gate?14.32:0;
    if(gate){
      // Graphic depth around the tall recessed foyer above its existing
      // canopy, with three visible landing edges. Nothing spans the doors.
      sill(arcade-8,arcade+8,.117,14.35,17.32,.076,0x374d58);
      for(const h of [6.5,11.9,17.3,22.7]){
        sill(arcade-8,arcade+8,.24,h,.92,.21,0x7e8983);
        sill(arcade-8,arcade+8,.36,h-.42,.095,.14,0xd7dbc6);
      }
      for(let t=-8;t<=8;t+=2)sill(arcade+t-.057,arcade+t+.057,.398,14.3,17.62,.123,silver);
      for(const side of [-1,1])sill(arcade+side*8.17-.15,arcade+side*8.17+.15,.594,14.24,17.96,1.1,gunmetal);
      sill(arcade-8.3,arcade+8.3,.57,23.31,.31,1.07,gunmetal);
    }
    // Thin projected fins and interrupted highlight courses define the
    // tapered outer glass. Keep the previously modelled directory faces.
    for(let k=0;k<count;k++){
      const s=k*step;
      if(gate&&Math.abs(s-arcade)<8.4)continue;
      const top=height(s);
      sill(s-.03,s+.03,.054,(6.1+top)/2,top-6.1,.11,0x769cab);
    }
    for(let row=0;row<6;row++){
      const y=8.82+row*4.31;
      for(const [a,b] of gate&&y<23?[[0,arcade-8.45],[arcade+8.45,length]]:[[0,length]]){
        if(Math.min(height(a),height(b))<y+.32)continue;
        sill(a,b,.08,y,.083,.132,0x93afbf);
        if((row+i)%3===1)sill(a,b,.08,y+.23,.115,.132,0x7196ab);
      }
    }
    if(i===6 && typeof document!=='undefined'){
      // Raised text in the position of the east-end mall name. No photo
      // textures or third-party ad panels are used on the building.
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=272;
      const ctx=canvas.getContext('2d');if(!ctx)continue;
      ctx.textAlign='center';ctx.font='bold 108px sans-serif';
      for(const [k,c] of [...'夢時代'].entries()){
        ctx.fillStyle=['#ffe486','#98cf58','#ed7593'][k];ctx.fillText(c,394+k*118,112);
      }
      ctx.fillStyle='#e4f0fc';ctx.font='600 129px sans-serif';ctx.fillText('DREAM MALL',384,241,742);
      const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
      const mat=new THREE.MeshBasicMaterial({map,toneMapped:false,transparent:true,alphaTest:.18,depthWrite:false});
      mat.addEventListener('dispose',()=>map.dispose());
      const name=new THREE.Mesh(new THREE.PlaneGeometry(17.6,6.25),mat);
      const point=local(9.4,.39);
      name.position.copy(P(point,24.6));name.lookAt(P(local(9.4,2),24.6));
      group(...point).add(name);
    }
  }
}
// South and north apron use the same longitudinal grid as dream-times-walk.
// Keep the path edge continuous through the recessed drop-off. A band set
// in the plaza does not imply a pedestrian crossing over the carriageway.
function forecourts({panel,beam,P,tree,group}){
  const band=(a,b,r,y,h,d,c)=>panel(at(a,r),at(b,r),y,h,d,c);
  const cross=(s,a,b,y,h,d,c)=>panel(at(s,a),at(s,b),y,h,d,c);
  const post=(s,r,y,top,w,c)=>beam(P(at(s,r),y),P(at(s,r),top),w,c);
  const edging=(line,y,h,d,c)=>{
    for(let i=1;i<line.length;i++)panel(at(...line[i-1]),at(...line[i]),y,h,d,c);
  };
  // Crossing on the east. The through road, side lane, and median noses
  // stop behind the existing zebra rather than overlapping its white bars.
  for(const [a,b] of [[-51,-33],[-27,-10]]){
    band(a,b,a<-30?-31.93:5.84,.07,.011,.39,0xe1dfcf);
    for(const r of [-9.8,-18.5,-35.3,-42.9,-52.6,-62.3]){
      for(let s=a+6;s<b-2;s+=6.7)cross(s,r,r+3.2,.07,.012,.119,0xe2ddc8);
    }
  }
  // Planted central island with a clear south waiting area and no posts
  // within the width of the crossing. Short sections of long grass break
  // up its edge without extending over the vehicular lane.
  for(const [start,end] of [[-101,-36.2],[10.4,47]]){
    cross(-29.8,start,end,.277,.376,2.79,0x6d803e);
    for(let r=start+.63;r<end-.65;r+=1.32){
      const h=.56+.18*Math.cos(r*2.081);
      post(-30.38,r,.41,h+.15,.76,0x7c8e43);
      post(-29.05,r,.38,h+.12,.68,0x8a9d52);
    }
  }
  for(const r of [-95,-86,-77,-68,-59,-50,-41])tree(...at(-29.9,r),.84,.84,.31);
  // Zhonghua: the existing street-tree rows sit BETWEEN the side and
  // through lanes. Continue their two narrow islands up to the stop bars,
  // clear of the walking line at local r = -29.2 and all crossing paint.
  for(const [s,t,a,b] of [[-40.3,-40.4,-33.25,-197.3],[-20.3,-20.5,-33.25,-197.3],
      [-41.3,-42.15,9.32,144],[-19.2,-20.47,8.7,144]]){
    const lane=(d,h,depth,w,ink)=>panel(at(s+d,a),at(t+d,b),h,depth,w,ink);
    lane(0,.135,.177,1.95,0x969888);
    lane(0,.235,.048,1.66,0x667e42);
    for(const side of [-1,1]){
      lane(side*.91,.226,.061,.138,0xc3bcaa);
      lane(side*1.24,.086,.014,.115,0xe6dfc5);
    }
    const dir=Math.sign(b-a);
    for(let i=0;i<6;i++){
      const u=s-.91+i*.305;
      band(u,u+.3,a,.154,.176,.05,i%2?0x49483d:0xf2af47);
    }
    for(let j=0;j<9;j++){
      const r=a+dir*(2.11+j*3.38),centre=s+(t-s)*(r-a)/(b-a);
      cross(centre,r,r+dir*2.15,.317,.145+.07*Math.cos(r),1.41,0x658342);
    }
  }
  // The countersunk kerbs, occasional drains and planting bars stay outside
  // the pedestrian opening. Transverse bands match the north plaza's joints.
  const border=[[7,-23],[110.9,-22.6],[129.45,-33],[132.5,-34],[135.6,-34.45],
    [187.2,-34.3],[192,-33.42],[195.2,-32.13],[212,-22.2],[240.6,-22.1],
    [257,-25],[307,-24.9],[324,-21.9],[342.7,-21.6]];
  edging(border,.096,.105,.21,0xb6b2a1);
  for(const [s,r] of [[20,-22.99],[56,-22.8],[91,-22.7],[142,-34.41],[179,-34.31],
      [231,-22.19],[263,-24.94],[301,-24.88],[332,-21.84]]){
    band(s-.39,s+.39,r+.29,.069,.02,.39,0x484c47);
    for(let i=-5;i<=5;i++)cross(s+.065*i,r+.13,r+.45,.084,.016,.027,0x86857c);
  }
  // The three forecourts have different widths. Continue the pavement
  // behind the sidewalk to meet the blue wing, leaving the gate floor,
  // existing west lawn, stair landings and main promenade untouched.
  const patches=[
    [[7,-31.9],[108,-31.9],[108,-51.2],[7,-51.2]],
    [[108,-31.96],[117.56,-35.88],[117.56,-51.2],[108,-51.2]],
    [[117.5,-43.68],[135.1,-43.63],[135.1,-48.1],[117.5,-49.8]],
    [[144,-43.46],[209.6,-43.25],[209.6,-54.4],[144,-54.4]],
    [[209.5,-35.5],[218.5,-31.46],[240.2,-31.19],[240.2,-47.45],
      [231.6,-48.9],[209.5,-53.39]]
  ];
  if(typeof THREE!=='undefined'){
    const vertices=[],uv=[];
    for(const ring of patches){
      const triangles=THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[]);
      for(const tri of triangles)for(const i of tri){
        const [s,r]=ring[i],[x,z]=at(s,r);
        vertices.push(x,.066,z);uv.push(s,r);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    const m=new THREE.MeshLambertMaterial({color:0xf3ebdb,side:THREE.DoubleSide});
    m.defines={USE_UV:''};
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 tile=vUv/vec2(.58,.57);
        vec2 seam=abs(fract(tile)-.5),aa=fwidth(tile);
        vec2 grout=smoothstep(vec2(.47)-.35*aa,vec2(.5)+aa,seam);
        float fade=1.-smoothstep(.20,.69,max(aa.x,aa.y));
        float grain=fract(sin(dot(mod(floor(tile),116.),vec2(2.163,17.8)))*5468.);
        float dark=1.-smoothstep(.82,.98,abs(mod(vUv.x+3.7,8.)-4.));
        vec3 stone=mix(vec3(.58,.48,.36),vec3(.34,.355,.34),dark);
        diffuseColor.rgb=stone*(.97+.084*grain)*(1.-.25*fade*max(grout.x,grout.y));`);
    };
    const apron=new THREE.Mesh(g,m);apron.receiveShadow=true;group(...at(117,-42)).add(apron);
  }
  // Batch the low foliage and the folded faces of the lamps per street
  // cell. Both use the existing group's view-distance and disposal rules.
  const faces=new Map();
  function patch(origin,a,b,c,d,ink){
    if(typeof THREE==='undefined')return;
    const cell=group(...origin);
    if(!faces.has(cell))faces.set(cell,{positions:[],colours:[]});
    const {positions,colours}=faces.get(cell);
    const colour=new THREE.Color(ink).convertSRGBToLinear();
    for(const v of [a,b,c,c,d,a]){
      positions.push(...v);colours.push(colour.r,colour.g,colour.b);
    }
  }
  const vertex=(s,r,y)=>{const [x,z]=at(s,r);return [x,y,z];};
  function clipped(s,r,half,w,base,rise){
    const origin=at(s,r);
    const point=(i,j)=>{
      const a=i*Math.PI/5,b=j*.495,scale=Math.cos(b)*(1+.06*Math.sin(4*a+s));
      return vertex(s+scale*half*Math.cos(a),r+scale*w*Math.sin(a),
        base+Math.sin(b)*rise+.035*Math.cos(a*3+r+s));
    };
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
      const tone=0x45602b+j*0x101305+Math.floor(4+4*Math.cos(i*7.8+j+s))*0x020201;
      patch(origin,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),tone);
    }
  }
  // Raised planting runs at the stone wing's approach and in front of
  // the west return. Horizontal caps project slightly beyond the plinths.
  function bed(a,b,r,width){
    band(a,b,r,.231,.315,width,0x8a8d83);
    band(a-.04,b+.04,r,.414,.098,width+.12,0xc2bbab);
    band(a+.19,b-.19,r,.49,.105,width-.3,0x5f6f36);
    for(let s=a+.65;s<b-.37;s+=1.18){
      const top=.68+.07*Math.cos(s*1.88),rad=Math.min((width-.37)/2,.85);
      clipped(s,r,.87,rad,.468,top-.31);
    }
  }
  for(const [a,b,r,width] of [[12,26,-34.8,2.6],[31,43,-34.8,2.6],[54,70,-34.8,2.6],
      [76,85,-34.8,2.6],[93,103,-34.8,2.6],[110,118,-38.3,2.7],
      [13,35,-49,3.9],[41,56,-49,3.9],[7,21,-54.95,3.8],
      [168,180,-40.14,2.05],[184,196,-40.13,2.05],[220,235,-36,2.8],
      [272,283,-47,2.2],[289,298,-49.7,2.1]])bed(a,b,r,width);
  for(const [s,r,scale] of [[15,-34.9,.82],[20,-34.9,.93],[36,-34.8,.84],[56,-34.8,.84],[65,-34.8,1],
      [10,-54.95,.93],[16,-54.95,.71],[19,-49,.89],[29,-49,.82],[46,-49,.9],[52,-49,.7],
      [81,-34.8,.72],[95,-34.8,.87],[101,-34.8,.75],[113,-38.2,.77],
      [224,-36,.81],[231,-36,1.04],[277,-47,.98],[294,-49.7,.77]])tree(...at(s,r),scale,.98,.43);
  // Fanned palm beds across Shidai: varying silhouettes, a short break at
  // each paved connector, and a broad unobstructed centre for the plaza.
  for(const [s,r] of [[11,4.25],[22,4.25],[34,4.25],[46,4.25],[58,4.25],[70,4.25],[82,4.25],
      [94,4.25],[110,14.7],[123,16.56],[200,18.43],[213,16.95],[226,15.11],
      [243,7.15],[256,7.15],[270,7.15],[284,7.15],[297,7.15],[310,7.15],[323,7.15]]){
    band(s-3.46,s+3.46,r,.18,.23,2.6,0xa5a698);
    band(s-3.21,s+3.21,r,.34,.13,2.23,0x7d974d);
    post(s,r,.38,.409,.68,0x76684f);
    for(const side of [-1,1]){
      clipped(s+side*2.12,r,1.09,.94,.355,.43);
    }
  }
  // Discrete white lamp heads over the drop-off and waiting curb. Extend
  // the existing Y brackets, not the street-level walking envelope.
  for(const [s,r] of [[123,-28.3],[137,-26.47],[153,-26.47],[171,-26.47],[201,-27.8],
      [224,-24.5],[249,-24.1],[279,-24.1],[304,-24.1],[324,-24.1]]){
    // White, upturned wings with a warm-coloured underside and shallow
    // centre valley. The two ribs tie into the existing lamp post.
    for(const side of [-1,1]){
      const wing=(t,v,d)=>vertex(s+1.97*side*t,r+v*(.58-.32*t),6.96+.58*t+d+.08*Math.abs(v));
      for(const dir of [-1,1]){
        patch(at(s,r),wing(0,0,0),wing(0,dir,0),wing(1,dir,0),wing(1,0,0),0xe3c579);
        patch(at(s,r),wing(0,0,.11),wing(0,dir,.11),wing(1,dir,.11),wing(1,0,.11),0xebe9dd);
        patch(at(s,r),wing(0,dir,0),wing(1,dir,0),wing(1,dir,.11),wing(0,dir,.11),0xcccfc7);
      }
      beam(P(at(s,r),6.92),P(at(s+1.95*side,r),7.51),.044,0xd8dccb);
    }
    for(const side of [-1,1]){
      const v=at(s,r+side*1.09);
      beam(P(at(s,r),6.28),P(v,6.65),.054,0x65716f);
      panel(v,at(s,r+side*1.43),6.67,.1,.27,0x515c57);
    }
  }
  for(const [cell,{positions,colours}] of faces){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
    g.computeVertexNormals();
    cell.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  }
  // Two taxis in the recessed bay, set off the walking strip. A dark
  // undertray, wheel hubs and black window pillars break up the yellow.
  for(const s of [151,159]){
    const r=-30.1,c=0xe8ac25;
    band(s-2.01,s+2.07,r,.3,.14,1.65,0x353a37);
    band(s-2.15,s+2.18,r,.626,.56,1.81,c);
    band(s-1.49,s+1.16,r,1.155,.56,1.61,0x3b5159);
    band(s-1.44,s+.87,r,1.47,.117,1.68,c);
    band(s-.22,s-.12,r,1.18,.58,1.634,0x263338);
    band(s-.08,s+.24,r,1.62,.18,.51,0xe6dbc0);
    for(const side of [-1,1]){
      for(const x of [-1.43,1.36]){
        beam(P(at(s+x,r+side*.75),.37),P(at(s+x,r+side*.94),.37),.31,0x262d2c);
        beam(P(at(s+x,r+side*.94),.37),P(at(s+x,r+side*.959),.37),.178,0xb9beb6);
      }
      cross(s+2.22,r+side*.48,r+side*.81,.715,.159,.035,0xefe3bb);
      cross(s-2.18,r+side*.48,r+side*.8,.686,.11,.056,0xa83b35);
    }
  }
}

// The two carriageways at Zhonghua are represented by four separate
// centrelines in route-streets. Fill their narrow longitudinal gaps, below
// existing zebras. The grass island starts beyond the south crossing.
export function shidaiBlockPaving({quad,strip}){
  const band=(a,b,r,t,h,m)=>quad(at(a,r),at(a,t),at(b,r),at(b,t),h,m);
  band(-52.7,-8.2,-106,7.4,.056,'road');
  band(-52.7,-8.2,7.4,49.8,.056,'road');
  for(const [a,b] of [[-105,-34.7],[7.5,49.8]]){
    band(-31.8,-27.8,a,b,.092,'grass');
    for(const s of [-31.8,-27.8])strip([at(s,a),at(s,b)],.22,'slabs',.103);
    const y=a<0?b:a;
    strip([at(-31.8,y),at(-27.8,y)],.21,'slabs',.103);
  }
}
