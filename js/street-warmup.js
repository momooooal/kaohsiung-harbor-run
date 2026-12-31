// Prepare individual street finishes before their normal visibility boundary.
// Three r128 compile() walks invisible children too, so never pass the city
// or a station group. Borrow just the lights, fog and one original mesh.
export function streetWarmup(renderer,scene,camera){
  const scope=new THREE.Scene(),seen=new WeakSet(),textures=new WeakSet(),jobs=[];
  // A shared finish on a regular stair and on an instanced railing needs
  // different programs. Only the texture upload is common to both.
  const variants=new WeakMap();
  const lights=scene.children.filter(o=>o.isLight);
  scope.fog=scene.fog;
  function queue(object){
    if(seen.has(object))return;
    seen.add(object);
    object.traverse(o=>{
      if(!o.isMesh||!o.material||Array.isArray(o.material))return;
      const m=o.material;
      const variant=!o.isInstancedMesh?1:o.instanceColor?4:2;
      const used=variants.get(m)||0;
      if(used&variant)return;
      variants.set(m,used|variant);
      if(m.map&&!textures.has(m.map)){
        const map=m.map;
        textures.add(map);
        jobs.push(()=>{
          if(map.image?.width&&map.image?.height&&map.image.complete!==false)renderer.initTexture(map);
        });
      }
      jobs.push(()=>{
        scope.children.push(...lights,o);
        try{renderer.compile(scope,camera);}
        finally{scope.children.length=0;}
      });
    });
  }
  // The turn on the west side of Bo'ai Bridge exposes the opposite bank,
  // canopy and both faces of its sign together. Some WebGL drivers defer
  // creation of a draw pipeline past compile(). Submit these few material
  // variants at startup, before the first visible frame, on the actual
  // sRGB canvas. A linear offscreen target would compile different shaders.
  function primeRiverBend(fixed){
    const samples=new Map();
    scene.traverse(o=>{
      if(o.isMesh&&o.material?.userData?.bendFinish&&!samples.has(o.material))
        samples.set(o.material,o);
    });
    const bend=fixed.children.find(o=>{
      const center=o.userData.center;
      return center?.[0]===1150&&center[1]===-4650;
    });
    bend?.traverse(o=>{
      const m=o.material;
      if(o.isMesh&&(m.alphaTest>0||m.transparent&&m.vertexColors))samples.set(m,o);
    });
    if(!samples.size)return;
    const viewport=renderer.getViewport(new THREE.Vector4()),rect=renderer.getScissor(new THREE.Vector4());
    const test=renderer.getScissorTest(),shadows=renderer.shadowMap;
    const {autoUpdate,needsUpdate}=shadows,flags=[];
    const probe=camera.clone();
    probe.position.set(1375,2,-4935);
    probe.lookAt(1150,0,-4650);
    try{
      // Reuse the real light set but do not overwrite the road shadow map.
      shadows.autoUpdate=shadows.needsUpdate=false;
      renderer.setScissor(0,0,2,2);
      renderer.setScissorTest(true);
      renderer.setViewport(0,0,2,2);
      scope.children.push(...lights);
      for(const mesh of samples.values()){
        flags.push([mesh,mesh.frustumCulled,mesh.visible]);
        mesh.frustumCulled=false;
        mesh.visible=true;
        scope.children.push(mesh);
      }
      renderer.render(scope,probe);
    }finally{
      scope.children.length=0;
      for(const [mesh,culled,visible] of flags){
        mesh.frustumCulled=culled;
        mesh.visible=visible;
      }
      renderer.setViewport(viewport);
      renderer.setScissor(rect);
      renderer.setScissorTest(test);
      shadows.autoUpdate=autoUpdate;
      shadows.needsUpdate=needsUpdate;
    }
  }
  return {queue,primeRiverBend,step(){jobs.shift()?.();}};
}
