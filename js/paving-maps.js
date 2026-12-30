import {surfaceTexture} from './daylight.js';

// One owner per mounted route. Different tints, UVs and shader programs
// can sample the same texture; the rotated quay planks need their own map.
export function pavingMaps(){
  const maps=new Map();
  return {
    get(file,rotation=0){
      const key=file+':'+rotation;
      if(!maps.has(key)){
        const map=surfaceTexture(file);
        map.wrapS=map.wrapT=THREE.RepeatWrapping;
        map.anisotropy=4;
        map.rotation=rotation;
        maps.set(key,map);
      }
      return maps.get(key);
    },
    dispose(){for(const map of maps.values())map.dispose();maps.clear();}
  };
}
