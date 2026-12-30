// While the camera is under the solid B1 roof the rest of the street
// stays on layer 0. Submit a few of the upcoming draws behind that roof
// with the original camera. compile() alone cannot upload their geometry.
export function hallView(layer){
  const indoor=1<<layer,queue=[],last=new THREE.Vector3();
  const frustum=new THREE.Frustum(),matrix=new THREE.Matrix4();
  let pending=new WeakMap(),active=false;
  function clear(renderer){
    if(!active)return;
    active=false;
    queue.length=0;
    pending=new WeakMap();
    if(renderer?.shadowMap?.enabled)renderer.shadowMap.needsUpdate=true;
  }
  function draw(scene,camera,renderer){
    if(!active||last.distanceToSquared(camera.position)>36){
      active=true;
      last.copy(camera.position);
      camera.updateMatrixWorld();
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(matrix);
      scene.traverseVisible(o=>{
        if(!o.isMesh||!(o.layers.mask&1)||(o.layers.mask&indoor))return;
        if(o.frustumCulled&&!frustum.intersectsObject(o))return;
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
      for(let budget=6;budget>0&&queue.length;){
        const mesh=queue.pop();
        if(!mesh.visible||!mesh.parent)continue;
        borrowed.push([mesh,mesh.layers.mask,mesh.castShadow]);
        mesh.layers.enable(layer);
        mesh.castShadow=false;
        budget-=mesh.isInstancedMesh?6:1;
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
