// Rendering datum of the hex paving in this scene, not a field reading.
export const dolphinPlazaY=.082;

// One thin mesh on the lower half of each guard. Keep the upper cables
// open, including at the level turn after the two end posts.
export function westRampGrilles(group){
  const pos=[],uv=[];
  function span(at,side,a,b,metres){
    for(const k of [0,1,2,2,1,3]){
      pos.push(...at(k%2?b:a,side,k<2?.115:.685).toArray());
      uv.push(k%2?metres:0,k<2?0:.57);
    }
  }
  function finish(origin){
    if(!pos.length)return;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const mat=new THREE.MeshBasicMaterial({color:0x626a6e,transparent:true,opacity:.83,depthWrite:false,side:THREE.DoubleSide});
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec2 grille;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\ngrille=vec2(uv.x+uv.y,uv.x-uv.y)*18.;');
      s.fragmentShader='varying vec2 grille;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 a=abs(fract(grille+.5)-.5), fw=fwidth(grille);
        vec2 wire=1.-smoothstep(vec2(.028),vec2(.055)+fw*.43,a);
        float fade=smoothstep(.12,.8,max(fw.x,fw.y));
        diffuseColor.a*=mix(max(wire.x,wire.y),.22,fade);`);
    };
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name='海豚步道西坡・金屬護網';group(...origin).add(mesh);
  }
  return {span,finish};
}
