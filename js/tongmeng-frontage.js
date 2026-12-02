// North-facing street fronts on the south side of Tongmeng 3rd Road.
// The original OSM footprints are retained. The April 2024 views are
// from the roadway. Window heights and setbacks are visual estimates.
const types=new Map([['-151,-4399','glass'],['-112,-4364','arched'],['-113,-4364','arched'],['-188,-4373','hall']]);
export const tongmengProfile=ring=>types.get(ring[0].map(Math.round).join());
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

export function tongmengBuilding(ring,type){
  const outline=ring.slice(0,-1),xyz=[],colors=[],ink=new THREE.Color();
  const center=outline.reduce((o,p)=>[o[0]+p[0]/outline.length,o[1]+p[1]/outline.length],[0,0]);
  const v=(p,h)=>[p[0],h,p[1]];
  function triangle(a,b,c,color){
    xyz.push(...a,...b,...c);ink.setHex(color).convertSRGBToLinear();
    for(let i=0;i<3;i++)colors.push(ink.r,ink.g,ink.b);
  }
  function wall(a,b,y,z,color){triangle(v(a,y),v(b,y),v(b,z),color);triangle(v(a,y),v(b,z),v(a,z),color);}
  function top(points,h,color){
    for(const face of THREE.ShapeUtils.triangulateShape(points.map(p=>new THREE.Vector2(...p)),[])){
      triangle(...face.map(i=>v(points[i],h)),color);
    }
  }
  function surface(a,b){
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
    const sign=(a[0]-center[0])*dz-(a[1]-center[1])*dx>=0?1:-1;
    return (t,offset=0)=>[a[0]+t*(b[0]-a[0])+sign*dz*offset,a[1]+t*(b[1]-a[1])-sign*dx*offset];
  }
  const cream=0xc5bdab,stone=0xb3aa98,trim=0x6b695f,glass=0x516569;
  function arch(at,middle,radius,base,spring,rise,paneColor=glass){
    const pane=(t,y)=>v(at(t,.10),y);
    wall(at(middle-radius,.10),at(middle+radius,.10),base,spring,paneColor);
    wall(at(middle-radius,.115),at(middle+radius,.115),spring-.14,spring+.08,trim);
    for(let i=0;i<14;i++){
      const a=Math.PI*i/14,b=Math.PI*(i+1)/14;
      const curve=(ang,w,h,depth)=>v(at(middle+Math.cos(ang)*w,depth),spring+h*Math.sin(ang));
      triangle(pane(middle,spring),curve(a,radius,rise,.10),curve(b,radius,rise,.10),paneColor);
      const u=curve(a,radius,rise,.14),w=curve(b,radius,rise,.14);
      const r=curve(a,radius+.014,rise+.22,.14),s=curve(b,radius+.014,rise+.22,.14);
      triangle(u,r,s,stone);triangle(u,s,w,stone);
    }
  }
  const shell=(points,low,high,color)=>{
    for(let i=0;i<points.length;i++)wall(points[i],points[(i+1)%points.length],low,high,color);
    top(points,high,color);
  };
  if(type==='glass'){
    // The low facade projects toward the bridge, with a dark upright
    // parapet behind the silver edge bands of the three glazed floors.
    const height=11.4;
    shell(outline,0,height,0x77857f);
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length],at=surface(a,b);
      if(Math.min(a[1],b[1])>-4394)continue;
      const bays=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.7));
      for(let row=0;row<3;row++){
        const y=.33+row*3.09;
        wall(at(0,.04),at(1,.04),y,y+2.83,row%2?0x648a85:0x557b76);
        wall(at(0,.09),at(1,.09),y+2.61,y+2.88,0xaab0a5);
        for(let j=0;j<bays;j++)wall(at(j/bays,.11),at((j+.048)/bays,.11),y,y+2.83,0x8c9c94);
      }
      wall(at(0,.06),at(1,.06),9.55,height,0x65716e);
      for(let j=0;j<bays*6;j++)wall(at(j/(bays*6),.08),at((j+.25)/(bays*6),.08),9.58,height-.13,0x77807d);
    }
  }else if(type==='hall'){
    // Keep the mapped sports hall. Its long eastern wall bounds the west
    // of the forecourt. The near gable is visible from the driveway.
    const a=outline[1],b=outline[2],dx=b[0]-a[0],dz=b[1]-a[1],square=dx*dx+dz*dz;
    const along=p=>((p[0]-a[0])*dx+(p[1]-a[1])*dz)/square;
    const roofAt=t=>7.1+2.75*Math.max(0,1-Math.abs(t-.16)/.16);
    function clip(points,value,sense){
      return points.flatMap((p,i)=>{
        const q=points[(i+1)%points.length],s=along(p)-value,t=along(q)-value;
        const emitted=s*sense>=0?[p]:[];
        if(s*t<0)emitted.push(mix(p,q,s/(s-t)));
        return emitted;
      });
    }
    for(const [lo,hi] of [[-2,0],[0,.16],[.16,.32],[.32,2]]){
      const part=clip(clip(outline,lo,1),hi,-1);
      if(part.length<3)continue;
      for(const tri of THREE.ShapeUtils.triangulateShape(part.map(p=>new THREE.Vector2(...p)),[])){
        triangle(...tri.map(j=>v(part[j],roofAt(along(part[j])))),0x9aada9);
      }
    }
    for(let i=0;i<outline.length;i++){
      const p=outline[i],q=outline[(i+1)%outline.length],u=along(p),w=along(q),at=surface(p,q);
      const cuts=[0,...[0,.16,.32].map(t=>(t-u)/(w-u)).filter(t=>t>0 && t<1),1].sort((a,b)=>a-b);
      for(let k=1;k<cuts.length;k++){
        const low=mix(p,q,cuts[k-1]),high=mix(p,q,cuts[k]),h1=roofAt(along(low)),h2=roofAt(along(high));
        triangle(v(low,0),v(high,0),v(high,h2),0xa1b7b0);triangle(v(low,0),v(high,h2),v(low,h1),0xa1b7b0);
        const lo=at(cuts[k-1],.055),hi=at(cuts[k],.055);
        triangle(v(lo,h1-.15),v(hi,h2-.15),v(hi,h2+.1),0x708997);
        triangle(v(lo,h1-.15),v(hi,h2+.1),v(lo,h1+.1),0x708997);
      }
    }
    const edge=surface(a,b);
    wall(edge(0,.025),edge(.40,.025),.18,2.07,0x8ba37a);
  }else{
    const base=8.1,upper=outline.map(p=>mix(p,center,.15));
    shell(outline,0,base,cream);
    const front=surface(outline[1],outline[2]),side=surface(outline[0],outline[1]);
    for(const t of [.18,.82])arch(front,t,.066,.44,4.45,1.18);
    arch(front,.5,.135,.35,4.55,1.48);
    // Separate the recessed glazed doorway from the fanlight above the
    // projecting canopy. It is a private building entrance.
    wall(front(.36,.15),front(.64,.15),3.05,4.18,stone);
    for(let i=0;i<4;i++){
      const x=.369+i*.066;
      wall(front(x,.15),front(x+.062,.15),.36,2.89,i%2?0x45575a:0x5b6b68);
      wall(front(x,.20),front(x+.006,.20),.36,3.00,0x3c4645);
    }
    wall(front(.366,.20),front(.635,.20),2.87,3.07,0x525750);
    for(const t of [.18,.82]){
      wall(front(t-.065,.15),front(t+.065,.15),3.33,3.61,0x4d5554);
      wall(front(t-.057,.15),front(t+.057,.15),.60,.81,trim);
    }
    const canopy=Array.from({length:13},(_,k)=>front(.5+.15*Math.cos(Math.PI*k/12),.18+1.04*Math.sin(Math.PI*k/12)));
    top(canopy,4.42,trim);
    for(let i=1;i<canopy.length;i++)wall(canopy[i-1],canopy[i],4.14,4.42,trim);
    for(const t of [.18,.5,.82])arch(side,t,.106,1.16,4.43,1.48,0x90978e);
    for(const at of [front,side])wall(at(0,.11),at(1,.11),base-.39,base-.20,trim);
    const floors=7,storey=3.12,roof=base+floors*storey;
    shell(upper,base,roof,cream);
    for(let i=0;i<upper.length;i++){
      const at=surface(upper[i],upper[(i+1)%upper.length]);
      for(let j=0;j<floors;j++){
        const y=base+j*storey;
        if(i===1){
          wall(at(.32,.06),at(.68,.06),y+.41,y+2.52,glass);
          wall(at(.496,.08),at(.505,.08),y+.41,y+2.52,0x424b4d);
          wall(at(.32,.10),at(.68,.10),y+.39,y+.59,trim);
          for(const middle of [.13,.87]){
            wall(at(middle-.088,.05),at(middle+.088,.05),y+.5,y+2.72,glass);
            const lip=Array.from({length:9},(_,k)=>at(middle+.11*Math.cos(Math.PI*k/8),.10+.79*Math.sin(Math.PI*k/8)));
            top(lip,y+.45,stone);
            for(let k=1;k<lip.length;k++){
              wall(lip[k-1],lip[k],y+.25,y+.45,stone);
              wall(lip[k-1],lip[k],y+.45,y+1.1,trim);
            }
          }
        }else{
          for(let k=0;k<4;k++)wall(at((k+.15)/4,.035),at((k+.81)/4,.035),y+.56,y+2.64,glass);
        }
      }
      wall(at(0,.08),at(1,.08),roof-.22,roof+.07,trim);
      for(const t of [.02,.25,.73,.96])wall(at(t),at(t+.022),roof,roof+1.45,cream);
    }
    shell(upper,roof+1.38,roof+1.63,stone);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();return geometry;
}

export function tongmengGarden({nearby,key,panel,slab,tree}){
  if(!nearby.has(key(-129,-4425)))return;
  // PHOTO2 and views #4–8 separate the private driveway west of the tower
  // from the public eastbound carriageway. It never joins the river path.
  slab([[-135.0,-4399.0],[-116.5,-4396.0],[-115.1,-4371.5],[-130.3,-4381.0],[-135.0,-4399.0]],.065,0xa59f94);
  const hedges=[[[-111.8,-4393.5],[-106.7,-4393.2]],[[-99.2,-4392.8],[-93.1,-4392.5]],
    [[-112.1,-4388.7],[-111.8,-4393.5]],[[-92.3,-4391.9],[-92.9,-4387.8]]];
  slab([[-111.8,-4393.5],[-106.7,-4393.2],[-106.9,-4387.4],[-112.0,-4387.7],[-111.8,-4393.5]],.075,0x87985e);
  slab([[-99.2,-4392.8],[-93.1,-4392.5],[-93.3,-4387],[-99.5,-4387.2],[-99.2,-4392.8]],.075,0x87985e);
  for(const [a,b] of hedges){
    panel(a,b,.18,.29,.95,0xaaa48d);
    panel(a,b,.53,.53,.90,0x79934f);
  }
  for(const [x,z,s,w] of [[-167.5,-4405.7,1.00,1.15],[-147.3,-4403.7,.97,1.1],[-112.9,-4398.2,1.1,1.22],[-94.4,-4396.5,1.02,1.05],
    [-179.1,-4439.6,.76,1.05],[-163.7,-4438.7,.84,1.04],[-145.8,-4435.7,1.24,1.41],[-121.8,-4433.4,1.17,1.26],[-91.7,-4425.3,.84,1.1]]){
    tree(x,z,s,w);
  }
}
