// While the camera is under the solid B1 roof the rest of the street
// stays on layer 0. Submit a few of the upcoming draws behind that roof
// with the original camera. compile() alone cannot upload their geometry.
export function hallView(layer){
  const indoor=1<<layer,queue=[],last=new THREE.Vector3();
  const frustum=new THREE.Frustum(),matrix=new THREE.Matrix4();
  let pending=new WeakMap(),active=false,west=-Infinity,east=Infinity;
  function clear(renderer){
    if(!active)return;
    active=false;
    west=-Infinity;east=Infinity;
    queue.length=0;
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
        // In particular, the city-wide instance groups have no per-street
        // frustum bounds. Leave them to the normal outdoor renderer.
        if(o.isInstancedMesh||!o.frustumCulled||o.geometry.attributes.position?.count>20000)return;
        if(!frustum.intersectsObject(o))return;
        const version=o.material.version??0;
        if(pending.get(o)===version)return;
        pending.set(o,version);
        queue.push(o);
      });
    }
    const mask=camera.layers.mask,borrowed=[];
    try{
      camera.layers.set(layer);
      // Keep the warm-up bounded even in a dense block. Use existing
      // layers for the actor, lights, guidance and all station geometry.
      for(let budget=3;approaching&&budget>0&&queue.length;){
        const mesh=queue.pop();
        if(!mesh.visible||!mesh.parent)continue;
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
