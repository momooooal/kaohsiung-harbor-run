// While the camera is under the solid B1 roof the rest of the street
// stays on layer 0. Submit a few of the upcoming draws behind that roof
// with the original camera. compile() alone cannot upload their geometry.
export function hallView(layer){
  const indoor=1<<layer,queue=[],instances=[],last=new THREE.Vector3();
  const frustum=new THREE.Frustum(),matrix=new THREE.Matrix4();
  let pending=new WeakMap(),active=false,west=-Infinity,east=Infinity,cooldown=0;
  function clear(renderer){
    if(!active)return;
    active=false;
    west=-Infinity;east=Infinity;
    queue.length=instances.length=cooldown=0;
    pending=new WeakMap();
    if(renderer?.shadowMap?.enabled)renderer.shadowMap.needsUpdate=true;
  }
  function draw(scene,camera,renderer,x){
    if(!active)last.set(Infinity,Infinity,Infinity);
    active=true;
    west=Math.max(west,x);east=Math.min(east,x);
    // Station-local metres increase towards exit 1. Don't bring a whole
    // street back into GPU memory just after descending from that street.
    const approaching=(x<20&&west-x>12)||(x>85&&x-east>12);
    if(approaching&&last.distanceToSquared(camera.position)>36){
      last.copy(camera.position);
      camera.updateMatrixWorld();
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(matrix);
      scene.traverseVisible(o=>{
        if(!o.isMesh||!(o.layers.mask&1)||(o.layers.mask&indoor))return;
        // Three r128's shared primitive bounds do not describe all the
        // instances in a block. Use the same visibility as the street draw.
        if(o.isInstancedMesh){
          if(o.count*o.geometry.attributes.position.count>130000)return;
        }else if(!o.frustumCulled||o.geometry.attributes.position?.count>20000)return;
        if(o.frustumCulled&&!frustum.intersectsObject(o))return;
        const version=o.material.version??0;
        if(pending.get(o)===version)return;
        pending.set(o,version);
        (o.isInstancedMesh?instances:queue).push(o);
      });
    }
    const mask=camera.layers.mask,borrowed=[];
    try{
      camera.layers.set(layer);
      // Keep the warm-up bounded even in a dense block. Use existing
      // layers for the actor, lights, guidance and all station geometry.
      // At the east end ~90 batches would otherwise all be submitted
      // again on the first exterior frame. Allow one every third frame,
      // with no additional uploads on that frame.
      const batches=instances.length&&cooldown===0;
      if(cooldown>0)cooldown--;
      const jobs=batches?instances:queue;
      for(let budget=batches?1:3;approaching&&budget>0&&jobs.length;){
        const mesh=jobs.pop();
        if(!mesh.visible||!mesh.parent)continue;
        if(batches)cooldown=2;
        borrowed.push([mesh,mesh.layers.mask,mesh.castShadow]);
        mesh.layers.enable(layer);
        mesh.castShadow=false;
        budget--;
      }
      renderer.render(scene,camera);
    }finally{
      for(const [mesh,layers,shadow] of borrowed){
        mesh.layers.mask=layers;mesh.castShadow=shadow;
      }
      camera.layers.mask=mask;
    }
  }
  return {draw,clear};
}
