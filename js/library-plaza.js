// The garden coordinates are in the building's axes. NLSC ortho shows the
// straight walks separating the plantings. The November 2025 walking views
// w8W6k8go-35VcK-NESDfrA and its two neighbours locate the west stone seat.
function entranceGardens(side,{panel,beam,P,tree,slab}){
  function disk(u,v,radius,height,color){
    const ring=[];
    for(let i=0;i<=16;i++){
      const angle=2*Math.PI*i/16;
      ring.push(side(u+radius*Math.cos(angle),v+radius*Math.sin(angle)));
    }
    slab(ring,height,color);
  }
  function curve(u,v,radius,start,end,height,depth,thickness,color){
    let prev;
    for(let i=0;i<=10;i++){
      const a=start+(end-start)*i/10;
      const next=side(u+radius*Math.cos(a),v+radius*Math.sin(a));
      if(prev)panel(prev,next,height,thickness,depth,color);
      prev=next;
    }
  }
  // West to east. The broad stone court between u=20 and u=51 is open.
  const gardens=[
    [-17.6,-10.7,3,31,[[-14,8,1],[-14,25,1.08]]],
    [-7.1,.6,3.2,31,[[-3.3,9,.90],[-4.1,24,1.06]]],
    [8.0,19.3,11.0,30.6,[[12.1,14.8,.98],[16.0,23.6,1.16],[11.8,28.7,.75]]],
    [51.0,61.3,5.1,31.4,[[54.5,9.1,.95],[57.6,20.3,1.08],[55.1,28.2,.88]]],
    [75.3,87.2,6.2,31.4,[[79.1,12.3,1.08],[83.3,25.1,1.07]]]
  ];
  for(const [left,right,back,front,planting] of gardens){
    const mid=(left+right)/2;
    panel(side(mid,back),side(mid,front),.115,.036,right-left,0x859059);
    // Clipped hedges edge these beds. The lawn and tree pits inside sit lower.
    panel(side(left+.38,back+.4),side(left+.38,front-.4),.25,.30,.70,0x68813f);
    panel(side(right-.38,back+.4),side(right-.38,front-.4),.25,.30,.70,0x748c43);
    panel(side(left,back+.35),side(right,back+.35),.25,.30,.65,0x6b8440);
    // A low stone return and contrasting foliage at the street-facing
    // ends. Each stays within the surveyed bed; the aisles stay flush.
    for(const u of [left+.12,right-.12])
      panel(side(u,back+.24),side(u,front),.167,.084,.18,0x716d64);
    for(let u=left+.34;u<right-.31;u+=.76){
      const top=Math.min(right-.22,u+.745);
      panel(side(u,front-.84),side(top,front-.84),.216,.15,1.44,
        u<left+1.58||u>right-1.87?0x8d474a:0x839638);
      tree(...side((u+top)*.5,front-.86),.063,1.68,.16);
    }
    panel(side(left,front-.13),side(right,front-.13),.179,.134,.27,0x79766f);
    for(const [u,v,scale] of planting){
      disk(u,v,.95,.143,0x716752);
      tree(...side(u,v),scale,1.12,.13);
    }
  }
  // The curved dark seat is inside the street end of the west garden,
  // facing the crosswalk across the forecourt, with planting behind it.
  curve(14.9,27.3,3.16,.12*Math.PI,.91*Math.PI,.285,.67,.32,0x666865);
  curve(14.9,27.3,3.16,.12*Math.PI,.91*Math.PI,.475,.82,.08,0x94948b);
  curve(14.9,27.3,2.15,.13*Math.PI,.91*Math.PI,.26,.75,.27,0x748944);
  curve(11.6,17.7,2.48,-.48*Math.PI,.44*Math.PI,.26,.67,.29,0x789348);
  for(const [u,v,radius,tone] of [
    [-4.0,12.3,2.2,0x688141],[-3.2,26.0,1.7,0x748747],
    [12.8,15.8,2.2,0x697d40],[17.1,19.8,1.5,0x61763c],
    [11.0,23.4,1.5,0x778b49],[14.0,25.4,1.1,0x667e43],
    [54.3,12.3,1.8,0x708745],[57.5,23.7,2.1,0x69783d]
  ]){
    const p=side(u,v);beam(P(p,.12),P(p,.49),radius,tone,radius*.88);
  }
  // Three timber supports on the young foreground tree are visible from
  // both adjoining paved aisles. Leave the public path clear.
  for(const a of [0,2.09,4.19]){
    const foot=side(11.8+1.08*Math.cos(a),28.7+1.08*Math.sin(a));
    const tie=side(11.8+.15*Math.cos(a),28.7+.15*Math.sin(a));
    beam(P(foot,.14),P(tie,2.45),.04,0x9d8868);
  }
}

// Suspended reading rooms over the 7.5 m clear entrance plaza. See KSML's
// building guide in DATA-SOURCES.md. All coordinates follow the map footprint.
export function libraryPlaza(line,{panel,beam,slab,P,mix,group,tree}){
  const bottom=7.5,roof=33,levels=7;
  slab(line,bottom,0xc2bfad);
  slab(line,roof,0x9da991);
  // The north forecourt opens toward the tree-lined street. Embed the tile
  // grid and circular inlays in one surface so they stay flat and continuous.
  const origin=line[0],end=line[3],dx=end[0]-origin[0],dz=end[1]-origin[1],len=Math.hypot(dx,dz);
  const side=(u,v)=>[origin[0]+(dx*u+dz*v)/len,origin[1]+(dz*u-dx*v)/len];
  const west=-20,east=89,depthToStreet=38;
  const court=new THREE.PlaneGeometry(east-west,depthToStreet);
  court.rotateX(-Math.PI/2);
  const paving=new THREE.MeshLambertMaterial({color:new THREE.Color(0xaaa79f).convertSRGBToLinear()});
  paving.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 plazaUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplazaUV=uv;');
    s.fragmentShader='varying vec2 plazaUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 site=plazaUV*vec2(${(east-west).toFixed(1)},${depthToStreet.toFixed(1)});
      vec2 grid=site/vec2(.72,.53),seam=abs(fract(grid)-.5);
      float nearTile=1.-smoothstep(.17,.68,max(fwidth(grid.x),fwidth(grid.y)));
      float line=nearTile*smoothstep(.44,.5,max(seam.x,seam.y));
      float fleck=fract(sin(dot(floor(grid),vec2(12.98,78.23)))*43758.5);
      vec2 inset=abs(vec2(mod(site.x-3.,4.3)-2.15,site.y-34.5));
      float square=1.-smoothstep(.09,.14,max(inset.x,inset.y));
      float radius=length(vec2(mod(site.x,24.)-12.,site.y-11.));
      float ring=1.-smoothstep(.0,.10,abs(radius-4.5));
      diffuseColor.rgb*=.88+.14*fleck*nearTile-.29*line-.14*ring-.08*step(radius,3.2)-.44*square;`);
  };
  const tile=new THREE.Mesh(court,paving),mid=side((west+east)/2,depthToStreet/2);
  tile.rotation.y=-Math.atan2(dz,dx);tile.position.set(mid[0],.094,mid[1]);group(...mid).add(tile);
  // The entrance stair is recessed under the north face. The November 2025
  // forecourt views show the same stair behind the planting from both ends of
  // the street. Its proportions are visual approximations in building axes.
  const stairAxis=15.8,halfStair=6.1,front=-.8,run=.39,rise=.158;
  let depth=front,level=.10;
  for(const count of [12,14]){
    for(let step=0;step<count;step++){
      level+=rise;
      panel(side(stairAxis-halfStair,depth-run/2),side(stairAxis+halfStair,depth-run/2),level/2,level,run,0xb6b0a5);
      depth-=run;
    }
    const landing=1.65;
    panel(side(stairAxis-halfStair,depth-landing/2),side(stairAxis+halfStair,depth-landing/2),level/2,level,landing,0xbcb7ac);
    depth-=landing;
  }
  for(const u of [stairAxis-halfStair,stairAxis+halfStair]){
    let d=front,y=.10;
    for(const count of [12,14]){
      const end=d-run*count,top=y+rise*count;
      for(let i=0;i<count;i++){
        const h=y+(i+1)*rise+.44;
        const c=d-(i+.5)*run;
        panel(side(u-.14,c),side(u+.14,c),h/2,h,run+.012,0xe6e4d9);
      }
      beam(P(side(u,d),y+.86),P(side(u,end),top+.86),.034,0xa6ada7);
      panel(side(u-.14,end-.825),side(u+.14,end-.825),(top+.44)/2,top+.44,1.65,0xe6e4d9);
      beam(P(side(u,end),top+.86),P(side(u,end-1.65),top+.86),.034,0xa6ada7);
      for(const t of [0,.5,1]){
        const p=side(u,d+(end-d)*t),base=y+(top-y)*t;
        beam(P(p,base+.42),P(p,base+.85),.025,0xa6ada7);
      }
      d=end-1.65;y=top;
    }
  }
  // Glazing at the recessed landing, not across the open street-level plaza.
  panel(side(stairAxis-halfStair,depth),side(stairAxis+halfStair,depth),level+1.38,2.7,.10,0x55716f);
  for(let u=stairAxis-halfStair;u<stairAxis+halfStair+.01;u+=halfStair/3){
    const p=side(u,depth+.08);
    beam(P(p,level),P(p,level+2.72),.041,0xb7bdb4);
  }
  entranceGardens(side,{panel,beam,P,tree,slab});
  for(const [u,v] of [[4.9,15.4],[21.2,27.2],[64.3,16.1]]){
    const lamp=side(u,v);beam(P(lamp,.10),P(lamp,4.2),.073,0x909a97);
    beam(P(lamp,4.2),P(side(u+.9,v),4.23),.076,0xbac0b8);
  }
  // Street view from Xinguang: the suspended volume overhangs the
  // recessed, cross-braced corners. Leave the middle open to the stair.
  for(const start of [-.35,len-9.55]){
    panel(side(start,-6.34),side(start+9.8,-6.34),3.76,7.4,.32,0x465658);
    for(let i=0;i<4;i++)for(const sign of [-1,1]){
      const u=start+1.225+i*2.45;
      beam(P(side(u-1.69*sign,-5.89),.15),P(side(u+1.69*sign,-5.89),bottom),.16,0xd3d3c9);
    }
  }
  panel(side(0,0),side(len,0),bottom-.32,.58,.88,0xa8ab9e);
  for(let u=0;u<len;u+=3.32)
    panel(side(u,-.1),side(u,-6.2),bottom-.18,.28,.16,0x777e7a);
  const corners=[];
  for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(!len)continue;
    const inward=[-dz/len,dx/len],sunny=inward[0]>.7||inward[1]<-.7;
    const point=(t,depth)=>[a[0]+dx*t+inward[0]*depth,a[1]+dz*t+inward[1]*depth];
    const bays=Math.max(1,Math.round(len/3.4));
    for(let floor=0;floor<levels;floor++){
      const y=bottom+(roof-bottom)*floor/levels,h=(roof-bottom)/levels;
      const depth=sunny&&floor>=1?5:.33;
      panel(point(0,depth),point(1,depth),y+h/2,h-.10,.14,0x50696c);
      panel(point(0,depth/2),point(1,depth/2),y,.34,depth+.66,0xcac9b8);
      for(let k=0;k<bays;k++){
        const p=point((k+.09)/bays,depth-.10);
        beam(P(p,y+.1),P(p,y+h-.09),.05,0x929e9b);
        panel(point(k/bays,depth-.13),point((k+1)/bays,depth-.13),y+h*.70,.07,.075,0xb7bfba);
      }
      if(depth>1){
        panel(point(0,.35),point(1,.35),y+.32,.52,.64,0x9fa18d);
        beam(P(point(0,.2),y+1),P(point(1,.2),y+1),.04,0x99a59c);
        for(let k=0;k<bays;k++){
          const t=(k+.55)/bays;
          panel(point((k+.1)/bays,.72),point((k+.85)/bays,.72),y+.63,.35+.2*Math.sin(k+floor),.67,0x74905e);
          if((k+floor)%3===0)beam(P(point(t,.85),y+.45),P(point(t,.94),y+1.15),.27,0x617c54,.45);
        }
      }
    }
    // Suspend the library above the plaza. The four corner cores carry
    // the load, leaving the approaches between them open.
    const prev=line[(j-2+line.length-1)%(line.length-1)];
    const ux=a[0]-prev[0],uz=a[1]-prev[1],turn=Math.abs(ux*dz-uz*dx)/(Math.hypot(ux,uz)*len||1);
    if(turn>.7)corners.push(a);
  }
  const center=corners.reduce((c,p)=>[c[0]+p[0]/corners.length,c[1]+p[1]/corners.length],[0,0]);
  for(const p of corners){
    const base=mix(p,center,.15);
    for(const dx of [-.7,.7])beam(P([base[0]+dx,base[1]],.1),P([base[0]+dx,base[1]],bottom),.33,0x979e99);
    beam(P([base[0]-.7,base[1]],.5),P([base[0]+.7,base[1]],bottom-.3),.14,0x959c96);
  }
}
