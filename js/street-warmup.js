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
  return {queue,step(){jobs.shift()?.();}};
}
