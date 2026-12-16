// Index only opaque, horizontal street paving. The caller keeps bridges,
// raised decks and service visits on their own floor profiles.
export function harborStartSurface(scene, points, lengths, start, end) {
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return null;
  const size=12, margin=7, columns=new Map(),region=new THREE.Box3();
  const cell=n=>Math.floor(n/size);
  for(let n=1;n<points.length;n++){
    if(lengths[n-1]>end)break;
    if(lengths[n]<start)continue;
    const a=points[n-1],b=points[n],edge=new THREE.Line3(a,b),samples=Math.max(1,Math.ceil(edge.distance()/6));
    region.expandByPoint(a);region.expandByPoint(b);
    for(let s=0;s<=samples;s++){
      const x=cell(a.x+(b.x-a.x)*s/samples),z=cell(a.z+(b.z-a.z)*s/samples);
      for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
        if(!columns.has(i))columns.set(i,new Map());
        const column=columns.get(i),bucket=column.get(j);
        if(!bucket)column.set(j,{edges:[edge],faces:[]});
        else if(bucket.edges.at(-1)!==edge)bucket.edges.push(edge);
      }
    }
  }
  region.expandByScalar(margin);
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),box=new THREE.Box3();
  scene.updateMatrixWorld(true);
  scene.traverse(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.geometry.type!=='BufferGeometry'||mesh.material?.transparent||mesh.material?.isShaderMaterial)return;
    const geometry=mesh.geometry,vertices=geometry.getAttribute('position');if(!vertices)return;
    if(!geometry.boundingBox)geometry.computeBoundingBox();
    box.copy(geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
    // Station and shop paving are separate from the municipal street batches.
    // Exclude roofs, solid landmarks, shadow sprites and subsurface terrain.
    // A city tile packs street triangles and tall buildings into a single
    // buffer. Test the individual pavement faces instead of discarding the
    // whole tile because it also contains roofs. Ignore water at .01.
    const streetTile=geometry.hasAttribute('facadeStyle');
    if(!region.intersectsBox(box)||(!streetTile&&(box.min.y<.008||box.max.y>.14)))return;
    const index=geometry.index;
    const vertex=(target,i)=>target.fromBufferAttribute(vertices,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
    for(let n=0;n<(index?.count??vertices.count);n+=3){
      vertex(a,n);vertex(b,n+1);vertex(c,n+2);
      if(streetTile&&(a.y<.025||a.y>.14))continue;
      if(Math.abs(a.y-b.y)>.001||Math.abs(a.y-c.y)>.001)continue;
      const area=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
      if(Math.abs(area)<.00001)continue;
      const face=[a.x,a.z,b.x,b.z,c.x,c.z,a.y];
      const x0=cell(Math.max(region.min.x,Math.min(a.x,b.x,c.x))),x1=cell(Math.min(region.max.x,Math.max(a.x,b.x,c.x)));
      const z0=cell(Math.max(region.min.z,Math.min(a.z,b.z,c.z))),z1=cell(Math.min(region.max.z,Math.max(a.z,b.z,c.z)));
      for(let i=x0;i<=x1;i++){
        const column=columns.get(i);if(!column)continue;
        if(z1-z0>column.size){
          for(const [j,bucket] of column)if(j>=z0&&j<=z1)bucket.faces.push(face);
        }else for(let j=z0;j<=z1;j++)column.get(j)?.faces.push(face);
      }
    }
  });
  const near=new THREE.Vector3();
  function surfaceAt(x,z){
    const bucket=columns.get(cell(x))?.get(cell(z));
    let top=-Infinity;
    if(bucket)for(const [ax,az,bx,bz,cx,cz,y] of bucket.faces){
      if(y<=top)continue;
      const ab=(bx-ax)*(z-az)-(bz-az)*(x-ax),bc=(cx-bx)*(z-bz)-(cz-bz)*(x-bx),ca=(ax-cx)*(z-cz)-(az-cz)*(x-cx);
      if(Math.min(ab,bc,ca)>=-.00001||Math.max(ab,bc,ca)<=.00001)top=y;
    }
    return top;
  }
  return (p,tangent)=>{
    const bucket=columns.get(cell(p.x))?.get(cell(p.z));if(!bucket)return null;
    let gap=Infinity;
    for(const edge of bucket.edges){
      edge.closestPointToPoint(p,true,near);
      gap=Math.min(gap,Math.hypot(near.x-p.x,near.z-p.z));
    }
    if(gap>=margin)return null;
    const center=surfaceAt(p.x,p.z);if(!Number.isFinite(center))return null;
    let low=center,high=center;
    // Paint is offset for rendering. Support the span of a stride or a
    // wheelbase instead of lifting the whole actor on each individual stripe.
    for(const s of [-.64,-.32,.32,.64]){
      const y=surfaceAt(p.x+s*tangent.x,p.z+s*tangent.z);
      if(Number.isFinite(y)){low=Math.min(low,y);high=Math.max(high,y);}
    }
    const top=high-low<.045?(low+high)/2:center;
    // Blend back to the existing street model at the edge of this corridor.
    return {level:top,weight:Math.min(1,(margin-gap)/3)};
  };
}
