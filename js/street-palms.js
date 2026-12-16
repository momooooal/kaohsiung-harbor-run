// Folded fronds and trunks share each street cell for culling.
export function streetPalms({key,group,beam,P},name){
  const cells=new Map();
  function leaf(p,h,k,yaw){
    const ink=k%3===0?0x668143:k%3===1?0x567741:0x73864b;
    const angle=yaw+k*2.39996,r=2.1+(k%4)*.19;
    const at=(t,side,up=0)=>[p[0]+Math.cos(angle)*r*t-Math.sin(angle)*side,
      h+1.3*Math.sin(t*2.4)-1.64*t*t+up,p[1]+Math.sin(angle)*r*t+Math.cos(angle)*side];
    const id=key(...p),v=cells.get(id);
    for(let j=0;j<6;j++){
      const t=j/6,u=(j+1)/6;
      const width=t=>.02+.33*Math.sin(Math.PI*t);
      for(const sign of [-1,1]){
        const a=at(t,0,.055),b=at(t,sign*width(t)),c=at(u,sign*width(u)),d=at(u,0,.055);
        for(const q of [a,b,c,a,c,d]){v.pos.push(...q);v.inks.push(ink);}
      }
    }
  }
  function add(p,h){
    const id=key(...p);
    if(!cells.has(id))cells.set(id,{p,pos:[],inks:[]});

    beam(P(p,.14),P(p,h),.205,0x877765);
    for(let j=0;j<7&&.48+j*.76<h;j++)beam(P(p,.42+j*.76),P(p,.48+j*.76),.22,0x948374);
    for(let k=0;k<13;k++)leaf(p,h,k,p[1]*.011);
  }
  function finish(){
    const color=new THREE.Color();
    for(const {p,pos,inks} of cells.values()){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(inks.flatMap(k=>color.setHex(k).convertSRGBToLinear().toArray()),3));geo.computeVertexNormals();
      const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
      mesh.name=name;group(...p).add(mesh);
    }
  }
  return {add,finish};
}
