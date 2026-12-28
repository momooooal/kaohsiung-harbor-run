import {r9World,inclineLength} from '../data/r9-concourse.js?v=r9-7';

// Cut through terrain, paving and the underlying ground box at the same
// world position. Do not cut signs, walls or the actual station geometry.
function garden(plan){
  if(plan.code!=='R9')return '';
  const f=r9World(0,0),u=r9World(0,1);
  return `vec2 v = site.xz - vec2(${f.x},${f.z});
    vec2 a = vec2(${u.x-f.x},${u.z-f.z});
    float s=dot(v,a), x=dot(v,vec2(-a.y,a.x));
    if(s > -24.0 && s < ${inclineLength} && abs(x)<16.76 + max(-s,0.)*.44-max(s,0.)*.435)discard;`;
}
// All coordinates come from the exact upper flight (not the canopy or POI).
export function mouths(plan){
  const cuts=[];
  for(const e of plan.edges){
    if(!e.exit||e.garden||e.kind!=='stair'||e.b.type!=='exit')continue;
    const dx=e.a.x-e.b.x,dz=e.a.z-e.b.z,d=Math.hypot(dx,dz);
    cuts.push({x:e.b.x,z:e.b.z,u:dx/d,v:dz/d,r:e.width/2-.055,
      depth:Math.min(d-1,d*(e.b.y+3.51)/(e.b.y-e.a.y))});
  }
  for(const l of Object.values(plan.lifts)){
    if(l.key==='P'||l.parkTower)continue;
    cuts.push({x:l.x+1.33*l.dx,z:l.z+1.33*l.dz,u:-l.dx,v:-l.dz,r:1.45,depth:2.7});
  }
  return cuts;
}

function well(plan){
  const num=n=>n.toFixed(6);
  return garden(plan)+mouths(plan).map(({x,z,u,v,r,depth})=>`{
    vec2 axis=vec2(${num(u)},${num(v)});
    vec2 offsetXZ=site.xz-vec2(${num(x)},${num(z)});
    float runIn=dot(offsetXZ,axis);
    if(runIn>0. && runIn<${num(depth)} && abs(dot(offsetXZ,vec2(axis.y,-axis.x)))<${num(r)})discard;
  }`).join('\n');
}

export function streetOpening(plans){
  const enabled={value:0},seen=new WeakSet();
  const cut=plans.map(({code},i)=>`if(openStation==${i+1}.0){${well(plans[i])}}`).join('\n');
  const key=plans.map(p=>p.code).join('-');
  let last;
  function prepare(material){
    if(!material||seen.has(material)||material.isShaderMaterial||material.isSpriteMaterial)return;
    seen.add(material);
    const compile=material.onBeforeCompile.bind(material),cache=material.customProgramCacheKey();
    material.onBeforeCompile=(shader,renderer)=>{
      compile(shader,renderer);
      if(!shader.vertexShader.includes('#include <project_vertex>')||
         !shader.fragmentShader.includes('#include <clipping_planes_fragment>'))return;
      shader.uniforms.openStation=enabled;
      shader.vertexShader='varying vec3 mouthSite;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        vec4 mouthLocal=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          mouthLocal=instanceMatrix*mouthLocal;
        #endif
        mouthSite=(modelMatrix*mouthLocal).xyz;
        #include <project_vertex>`);
      shader.fragmentShader='uniform float openStation; varying vec3 mouthSite;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if(openStation>.5 && mouthSite.y < .32 && mouthSite.y > -1.4){
          vec3 site=mouthSite;
          ${cut}
        }`);
    };
    material.customProgramCacheKey=()=>cache+'/well/'+key;
    material.needsUpdate=true;
  }
  return {
    open(scene,p,code,force=false){
      enabled.value=1+plans.findIndex(base=>base.code===code);
      if(!force&&last&&Math.hypot(last.x-p.x,last.z-p.z)<6)return;
      last={x:p.x,z:p.z};
      const scan=o=>{
        if(o.userData.metroShell||o.userData.metroActor||o.isScene&&o!==scene)return;
        if(o.isMesh&&o.visible){
          if(Array.isArray(o.material))o.material.forEach(prepare);
          else prepare(o.material);
        }
        o.children.forEach(scan);
      };
      scan(scene);
    },
    close(){enabled.value=0;last=null;}
  };
}
