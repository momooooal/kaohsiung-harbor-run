// Music Center, looking inland from Dayi. Only the maximum overall height
// is documented (68.5 m). Module spans and recesses are visual estimates.
// The long concert hall has its own low, folded envelope. Its inland end
// should not be raised to make a second copy of the towers.
export function hallHeight([x,z]){
  const d=(x+149)*.623-(z+799.6)*.782;
  return 14+Math.max(0,Math.min(10,(d-43)*.145));
}

export function waveTowers(line,{group,beam}){
  const [origin,end]=line.slice(36,38),dx=end[0]-origin[0],dz=end[1]-origin[1];
  const length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length;
  const project=(u,v,h)=>new THREE.Vector3(origin[0]+ux*u-uz*v,h,origin[1]+uz*u+ux*v);
  const radius=7.84,half=radius*Math.sqrt(.75),peak=68.5;
  const pos=[],colors=[],color=new THREE.Color(),ivory=0xf2f2ec;
  function triangle(a,b,c,tone){
    color.setHex(tone).convertSRGBToLinear();
    for(const pt of [a,b,c]){
      pos.push(pt.x,pt.y,pt.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  const quad=(a,b,c,d,tone)=>{triangle(a,b,c,tone);triangle(a,c,d,tone);};
  // Flat-topped hexagons interlock on a triangular grid. The armature is
  // visible from both promenades, including the soffits and the back.
  const depth=[35,38,32,52,55],offsets=[-2,2,-3,1,-1],columns=[3,2,3,4,3];
  for(let i=0;i<columns.length;i++)for(let j=0;j<columns[i];j++){
    const u=length/2+(i-2)*1.5*radius;
    const h=peak-(8-(i%2)-2*j)*half;
    const front=offsets[i]-(j%2)*1.4;
    const back=depth[i]+(j%2)*1.4;
    const point=(k,v,r=1)=>project(u+Math.cos(k*Math.PI/3)*radius*r,v,h+Math.sin(k*Math.PI/3)*radius*r);
    for(let k=0;k<6;k++){
      const at=(v,r=1)=>point(k,v,r),next=(v,r=1)=>point(k+1,v,r);
      const up=k===1,outer=k===0||k===2;
      // Only the exposed portions of common edges need end caps. Share
      // the wall where adjacent cells have the same run.
      const col=i+[1,0,-1,-1,0,1][k];
      const row=j+[1,2,1,-1,-2,-1][k]/2+((i%2)-(col&1))/2;
      const adjacent=col>=0&&col<columns.length&&row>=0&&row<columns[col];
      const skin=(a,b)=>{
        if(b-a<.001)return;
        quad(at(a),next(a),next(b),at(b),up?0xd7d9d9:outer?0x697780:0x3c454c);
        if(!up&&k!==4){
          const rails=16;
          for(let r=1;r<rails;r++){
            const p=v=>at(v).lerp(next(v),r/rails);
            beam(p(a),p(b),.095,0xbcc5c5);
          }
        }
      };
      if(adjacent){
        skin(front,offsets[col]-(row%2)*1.4);
        skin(depth[col]+(row%2)*1.4,back);
      }else skin(front,back);
      for(const [v,sign] of [[front,1],[back,-1]]){
        const inset=v+sign*1.12,inner=i===0&&j===2?.53:.91;
        const center=project(u,inset,h);
        triangle(center,at(inset,inner),next(inset,inner),[0x394751,0x4c5c67,0x303d44][(i+j+k)%3]);
        quad(at(v),next(v),next(v,inner),at(v,inner),ivory);
        quad(at(v,inner),next(v,inner),next(inset,inner),at(inset,inner),0x939fa7);
        // Smaller triangles within each framed bay, recessed behind its rim.
        const edge=v+sign*.25;
        beam(project(u,edge,h),at(edge,inner),.217,ivory);
        if(inner>.8){
          const mid=at(edge,inner).lerp(next(edge,inner),.5);
          beam(at(edge,inner*.5),mid,.146,ivory);
          beam(mid,next(edge,inner*.5),.146,ivory);
          beam(at(edge,inner*.5),next(edge,inner*.5),.146,ivory);
        }
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  group(...origin).add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
}

// The low screened structure beside the west stair is mapped in both
// the walking and road extracts. Keep its perimeter instead of generating
// an upper-storey shopfront over the planted embankment.
export const serviceWallKey='-251,-814';
export function quayWall(ring,{beam,panel,P,slab,mix}){
  const stone=0x696660,h=4.65;
  slab(ring,h,0x949389);
  for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i];
    panel(a,b,h*.5,h,.2,stone);
    panel(a,b,h-.06,.12,.31,0xa39d92);
    panel(a,b,.32,.58,.24,0x595958);
    if(i===6||i===7||i===9){
      for(let j=0;j<5;j++)panel(mix(a,b,.25),mix(a,b,.74),2.32+j*.105,.065,.26,0x2f3335);
      if(i===7)panel(mix(a,b,.79),mix(a,b,.97),1.32,2.6,.27,0x272b28);
    }
  }
  // The short flight is beside the wall. It does not replace the run.
  const [x,z]=ring[4],pt=(d,s)=>[x+.905*d-.425*s,z-.425*d-.905*s];
  for(let i=0;i<16;i++){
    const y=.08+.174*(i+1);
    panel(pt(.18,.3*i),pt(2.19,.3*i),y/2,y,.30,0x9d988e);
  }
  // Retaining edge and tapered turf beside the short flight.
  const low=pt(2.2,-.5),toe=pt(22,-.5),crest=pt(22,4.65),head=pt(2.2,4.65);
  slab([low,toe,crest,head,low],.57,0x9a964d,p=>p===crest||p===head?2.29:0);
  panel(low,toe,.31,.54,.24,0x8b8171);
  const rear=pt(.1,10.2),end=pt(22,10.2);
  slab([pt(.1,4.65),crest,end,rear,pt(.1,4.65)],2.86,0xbab1a4);
  panel(rear,end,1.43,2.86,.23,stone);
  for(let i=0;i<16;i++)for(const d of [2.2,22]){
    const h=.57+2.29*(i+1)/16;
    panel(pt(d,-.5+i*5.15/16),pt(d,-.5+(i+1)*5.15/16),h/2,h,.18,0x918467);
  }
  for(const d of [.1,22])panel(pt(d,4.65),pt(d,10.2),1.43,2.86,.21,stone);
  for(const d of [.3,2.1]){
    beam(P(pt(d,0),1.05),P(pt(d,4.5),3.66),.043,0xc4c6c1);
    for(const s of [0,2.1,4.5])beam(P(pt(d,s),.22+s*.58),P(pt(d,s),1.05+s*.58),.033,0x888c87);
  }
}
