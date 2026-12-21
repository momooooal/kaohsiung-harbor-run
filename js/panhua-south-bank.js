// S57 and S73 share this upper path. The lower quay, seen looking south
// from Lane 433 in January 2026, is separate from the running surface.
// Keep the two visible reaches separate. Do not dig through the bridge
// abutment or the approaches to the toilet and former ticket booth.
const reaches=[
  {west:350,east:657,axis:[[350,-4411.1],[356.5,-4415.3],[464.3,-4527.9],[494.3,-4556],
    [503.2,-4572.2],[505,-4573.3],[564.8,-4632.8],[594.1,-4651.5],[637.3,-4665.85],[657,-4669]]},
  {west:762,east:835,axis:[[745,-4660.92],[796.6,-4644.22],[863.1,-4600.52]]}
];
const sideSteps=[[450,452.6],[480,483],[486,489],[513,516],[766,768.6],[812.2,815.3]];
const reach=x=>reaches.find(r=>x>=r.west&&x<=r.east);
const upperZ=x=>{
  const axis=reach(x).axis;
  const i=Math.max(1,axis.findIndex(p=>x<=p[0])),a=axis[i-1],b=axis[i];
  return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
};
const pathZ=x=>upperZ(x)+1.32;
export const bankBreaks=[...reaches.flatMap(({west,east,axis})=>[west,west+3,...axis.map(p=>p[0]),east-4,east]),...sideSteps.flat()];
export function benchLevel(x){
  const r=reach(x);
  return r ? .024-.86*Math.min(1,(x-r.west)/3,(r.east-x)/4):.024;
}
export function offUpperWalk(x,z){
  const r=reach(x);
  return !!r&&x>r.west&&x<r.east&&z>upperZ(x)-23&&z<upperZ(x)-.035;
}
// Keep the park ground and the mapped grass edge out of the stepped bank.
// These use world coordinates even on the terrain that follows the viewer.
export function cutBankMaterial(material){
  const previous=material.onBeforeCompile,cache=material.customProgramCacheKey();
  const segment=(a,b)=>a[1].toFixed(4)+'+((p.x-'+a[0].toFixed(4)+')*'+((b[1]-a[1])/(b[0]-a[0])).toFixed(7)+')';
  const crest=reaches.map(({west,east,axis})=>{
    const edges=axis.slice(1).map((q,i)=>'if(p.x<'+q[0].toFixed(3)+'){float z='+segment(axis[i],q)+';return p.y>z-23.&&p.y<z;}');
    return 'if(p.x>'+west+'.&&p.x<'+east+'.){'+edges.join('')+'}';
  }).join('');
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    shader.vertexShader='varying vec2 parkBankXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nparkBankXZ=(modelMatrix*vec4(transformed,1.)).xz;');
    shader.fragmentShader='varying vec2 parkBankXZ;\nbool belowParkWalk(vec2 p){'+crest+'return false;}\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(belowParkWalk(parkBankXZ))discard;');
    // Keep the grain of the ground texture. Match the mown park strip
    // on the terrain and the cut-out bank, without tinting the streets.
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float bankLuma=dot(diffuseColor.rgb,vec3(.23,.65,.12));
      float bankTurf=1.-smoothstep(-4330.,-4270.,parkBankXZ.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.171,.066)*(.52+2.35*clamp(bankLuma,0.,.57)),bankTurf);`);
  };
  material.customProgramCacheKey=()=>cache+'/panhua-quay-grass';
}

// Substitute the finish on the mapped strip itself. The green strip beside
// it remains a different surface. Width and the adopted course are unchanged.
export function southBankWalk(line,width,base,strip,quad){
  // The mapped grass-paver spur joins the centreline, but its surface
  // stops at the north edge of the 2.6 m asphalt path. Intersect the
  // two side lines with the two legs of that bend to avoid coplanar paint.
  if(line.length===2&&line[0].join()==='1161.8,-4678.3'&&line[1].join()==='1167.7,-4677.9'){
    const [[x,z],[cx,cz]]=line,dx=cx-x,dz=cz-z;
    function edge(side,nx,nz){
      const d=side*width*.5/Math.hypot(dx,dz);
      const u=x+dz*d,v=z-dx*d;
      const t=((cx-u)*nx+(cz-v)*nz-1.3*Math.hypot(nx,nz))/(nx*dx+nz*dz);
      return [[u,v],[u+t*dx,v+t*dz]];
    }
    const [a,c]=edge(1,3.5,5.8),[b,d]=edge(-1,46.4,69.6);
    quad(a,b,c,d,.069,'grassBlock');
    return true;
  }
  if(line[0][0]!==1384.3||line[0][1]!==-4663.3)return false;
  const a=line.findIndex(p=>p[0]===863.1&&p[1]===-4599.2);
  if(a<0||line[a+1]?.[0]!==796.6||line[a+2]?.[0]!==745)return false;
  const junction=line.findIndex(p=>p[0]===1167.7&&p[1]===-4677.9);
  if(junction<0)return false;
  const start=line[junction],next=line[junction+1];
  const edge=start.map((v,i)=>v+(next[i]-v)*(23.4/Math.hypot(next[0]-start[0],next[1]-start[1])));
  const split=[...line.slice(0,junction+1),edge,...line.slice(junction+1,a+1),[835,pathZ(835)],line[a+1],[768,pathZ(768)],...line.slice(a+2)];
  strip(split,width,i=>{
    if(i===junction)return 'bankAsphalt';
    if(i>junction&&split[i+1][0]>=356)return 'panhuaStone';
    return base;
  },.069);
  return true;
}

// The camera on the path in 2021 and the two unobscured views across the
// water in 2026 agree on slender grey posts at its river-facing margin.
// Individual bases and real lamp height were not surveyed.
export function southBankPosts({P,beam,panel}){
  for(const x of [769.2,785.0,813.8]){
    const p=[x,upperZ(x)+.22];
    panel([p[0]-.16,p[1]],[p[0]+.16,p[1]],.125,.11,.32,0xa49f95);
    beam(P(p,.21),P(p,3.59),.118,0xa9ada8);
    beam(P(p,3.59),P(p,3.73),.14,0xe0e1d7);
  }
  // At the lower ledge in front of the eastern side stair, the January
  // views show short dark posts with slack chains. Do not repeat north-bank
  // stone pillars here or put the chain across the upper running route.
  let previous;
  for(const x of [806.7,809.8,812.9,816.0,819.1]){
    // Between the OSM shoreline vertices (787,-4651) and (823,-4632).
    const p=[x,-4651+(x-787)*19/36+.33],y=benchLevel(x);
    beam(P(p,y),P(p,y+.52),.18,0x696c68);
    beam(P(p,y+.50),P(p,y+.55),.20,0x7e8078);
    if(previous){
      const mid=[(p[0]+previous[0])*.5,(p[1]+previous[1])*.5];
      beam(P(previous,y+.39),P(mid,y+.27),.024,0x515759);
      beam(P(mid,y+.27),P(p,y+.39),.024,0x515759);
    }
    previous=p;
  }
}

// Use the existing OSM shoreline, never a second water surface. Each cross
// section joins the retaining wall below to the existing upper path above.
export function appendBankSection(a,b,faces){
  if(!reaches.some(r=>a[0]>=r.west&&b[0]<=r.east))return;
  const q=(list,aa,bb,cc,dd)=>list.push(...aa,...bb,...cc,...aa,...cc,...dd);
  const at=(s,t,y)=>{
    const toe=s[2]+(s[0]<660?1.95:1.24);
    return [s[0],y,toe+(upperZ(s[0])-toe)*t];
  };
  const lowA=benchLevel(a[0]),lowB=benchLevel(b[0]);
  q(faces.ledge,[a[0],lowA,a[2]],[b[0],lowB,b[2]],at(b,0,lowB),at(a,0,lowA));
  const steps=sideSteps.find(([lo,hi])=>a[0]>=lo&&b[0]<=hi);
  if(!steps){
    q(faces.slope,at(a,0,lowA),at(b,0,lowB),at(b,1,.024),at(a,1,.024));return;
  }
  // Only the lateral connector descends. It is outside the running path.
  for(let i=0;i<6;i++){
    const t=i/6,u=(i+1)/6,h=lowA+(.024-lowA)*t,k=lowB+(.024-lowB)*t;
    const j=lowA+(.024-lowA)*u,l=lowB+(.024-lowB)*u;
    q(faces.steps,at(a,t,h),at(b,t,k),at(b,u,k),at(a,u,h));
    q(faces.risers,at(a,u,h),at(b,u,k),at(b,u,l),at(a,u,j));
    // Close the narrow wedges where each tread meets the planted slope.
    faces.risers.push(...at(a,t,h),...at(a,u,j),...at(a,u,h),
      ...at(b,t,k),...at(b,u,k),...at(b,u,l));
  }
}
