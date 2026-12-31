// The mapped bends of both reaches fall on whole X metres. Fractional
// breakpoints only subdivide the straight banks for ledges and stair treads.
// Store both banks at both ends of each interval. This replaces a long chain
// of early returns in every water/grass/terrain fragment program, including
// the ones first encountered when looking west towards Aozihdi exit 4.
export function riverBankCut(sections,name,key){
  const start=sections[0][0],end=sections.at(-1)[0],width=end-start;
  const bytes=new Uint8Array(width*4*3);
  // RGBA8 works with WebGL 1 as well as 2. Three rows hold high, middle,
  // low bytes of unsigned fixed-point Z relative to the river's north edge.
  const base=Math.floor(Math.min(...sections.map(s=>s[1])));
  const limit=Math.ceil(Math.max(...sections.map(s=>s[2])));
  let section=1;
  function banks(x){
    while(sections[section][0]<x)section++;
    const [a,n,s]=sections[section-1],[b,m,t]=sections[section],u=(x-a)/(b-a);
    return [n+(m-n)*u,s+(t-s)*u];
  }
  let prev=banks(start);
  for(let x=start;x<end;x++){
    const next=banks(x+1),z=[...prev,...next];
    for(let c=0;c<4;c++){
      const i=(x-start)*4+c,value=Math.round((z[c]-base)*32768);
      if(value<0||value>0xffffff)throw new RangeError('Bank outside channel range');
      bytes[i]=value>>>16;
      bytes[i+4*width]=value>>>8;
      bytes[i+8*width]=value;
    }
    prev=next;
  }
  const map=new THREE.DataTexture(bytes,width,3,THREE.RGBAFormat);
  map.magFilter=map.minFilter=THREE.NearestFilter;
  map.generateMipmaps=false;
  map.needsUpdate=true;
  const tex=name+'Banks',coord=name+'XZ';
  const code=`varying vec2 ${coord};
    uniform highp sampler2D ${tex};
    bool ${name}Contains(vec2 p){
      if(p.x<${start.toFixed(1)} || p.x>=${end.toFixed(1)} ||
         p.y<${base.toFixed(1)} || p.y>${limit.toFixed(1)})return false;
      float u=(floor(p.x)-(${start.toFixed(1)})+.5)/${width.toFixed(1)};
      vec4 z=texture2D(${tex},vec2(u,1./6.))*2.
            +texture2D(${tex},vec2(u,.5))/128.
            +texture2D(${tex},vec2(u,5./6.))/32768.;
      vec2 b=mix(z.xy,z.zw,fract(p.x))*255.+(${base.toFixed(1)});
      return p.y>b.x && p.y<b.y;
    }
  `;
  function cut(material){
    const before=material.onBeforeCompile.bind(material),cache=material.customProgramCacheKey();
    material.onBeforeCompile=(shader,renderer)=>{
      before(shader,renderer);
      shader.uniforms[tex]={value:map};
      shader.vertexShader='varying vec2 '+coord+';\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n'+coord+'=(modelMatrix*vec4(transformed,1.)).xz;');
      shader.fragmentShader=code+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nif('+name+'Contains('+coord+'))discard;');
    };
    material.customProgramCacheKey=()=>cache+'/'+key;
  }
  return {cut,dispose:()=>map.dispose()};
}
