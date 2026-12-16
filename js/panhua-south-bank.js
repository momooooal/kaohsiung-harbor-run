// S57 and S73 share this upper path. The lower quay, seen looking south
// from Lane 433 in January 2026, is separate from the running surface.
const west=762,east=835;
const upperAxis=[[745,-4659.6],[796.6,-4642.9],[863.1,-4599.2]];
const sideSteps=[[766.0,768.6],[812.2,815.3]];
function pathZ(x){
  const i=x<upperAxis[1][0]?0:1,[a,b]=upperAxis.slice(i,i+2);
  return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
}
const upperZ=x=>pathZ(x)-1.32;
export const bankBreaks=[west,west+3,787,796.6,823,east-4,east,...sideSteps.flat()];
export function benchLevel(x){
  const strength=Math.max(0,Math.min(1,(x-west)/3,(east-x)/4));
  return .024-strength*.86;
}
export function offUpperWalk(x,z){
  return x>west&&x<east&&z> -4672&&z<upperZ(x)-.035;
}
// Keep the park ground and the mapped grass edge out of the stepped bank.
// These use world coordinates even on the terrain that follows the viewer.
export function cutBankMaterial(material){
  const previous=material.onBeforeCompile,cache=material.customProgramCacheKey();
  const segment=(a,b)=>a[1].toFixed(4)+'+((p.x-'+a[0].toFixed(4)+')*'+((b[1]-a[1])/(b[0]-a[0])).toFixed(7)+')';
  const crest='((p.x<796.6?'+segment(upperAxis[0],upperAxis[1])+':'+segment(upperAxis[1],upperAxis[2])+')-1.32)';
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    shader.vertexShader='varying vec2 parkBankXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nparkBankXZ=(modelMatrix*vec4(transformed,1.)).xz;');
    shader.fragmentShader='varying vec2 parkBankXZ;\nbool belowParkWalk(vec2 p){return p.x>'+west+'.&&p.x<'+east+'.&&p.y> -4672.&&p.y<'+crest+';}\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(belowParkWalk(parkBankXZ))discard;');
  };
  material.customProgramCacheKey=()=>cache+'/panhua-quay';
}

// Substitute the finish on the mapped strip itself. The green strip beside
// it remains a different surface. Width and the adopted course are unchanged.
export function southBankWalk(line,width,base,strip){
  if(line[0][0]!==1384.3||line[0][1]!==-4663.3)return false;
  const a=line.findIndex(p=>p[0]===863.1&&p[1]===-4599.2);
  if(a<0||line[a+1]?.[0]!==796.6||line[a+2]?.[0]!==745)return false;
  const junction=line.findIndex(p=>p[0]===1167.7&&p[1]===-4677.9);
  if(junction<0)return false;
  const start=line[junction],next=line[junction+1];
  const edge=start.map((v,i)=>v+(next[i]-v)*(23.4/Math.hypot(next[0]-start[0],next[1]-start[1])));
  const split=[...line.slice(0,junction+1),edge,...line.slice(junction+1,a+1),[835,pathZ(835)],line[a+1],[768,pathZ(768)],...line.slice(a+2)];
  strip(split,width,i=>{
    if(i===junction)return 'road';
    if(i===junction+1||i===junction+2)return 'panhuaStone';
    return i===a+2||i===a+3?'panhuaStone':base;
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
  if(a[0]<west||b[0]>east)return;
  const q=(list,aa,bb,cc,dd)=>list.push(...aa,...bb,...cc,...aa,...cc,...dd);
  const at=(s,t,y)=>{
    const toe=s[2]+1.24;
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
