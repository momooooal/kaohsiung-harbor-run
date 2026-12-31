import {wellDepth} from './metro-flight.js?v=ride29k';
import {world,lip} from '../data/r7-concourse.js';
import {stationWorld,exitOneLocal} from '../data/r6-public-walk.js';
import {kaixuanFlights} from './r6-treads.js';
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
  if(plan.openings)return plan.openings;
  const cuts=[];
  for(const e of plan.edges){
    if(!e.exit||e.garden||e.kind!=='stair'||e.b.type!=='exit')continue;
    if(e.shihjia){
      const p=world(0,lip),q=world(0,lip+1);
      cuts.push({...p,u:q.x-p.x,v:q.z-p.z,r:1.62,depth:10.6});
      continue;
    }
    if(e.stairHeight){
      const reverse=e.exit===1,inc=reverse?-1:1;
      const axis=s=>stationWorld((reverse?exitOneLocal.s+9.6:-9.7)+s*inc,reverse?exitOneLocal.r:0);
      const lip=kaixuanFlights[e.exit][2].s,p=axis(lip),q=axis(lip+1);
      cuts.push({...p,u:q.x-p.x,v:q.z-p.z,r:3.71,depth:16.8-lip});
      continue;
    }
    const dx=e.a.x-e.b.x,dz=e.a.z-e.b.z,d=Math.hypot(dx,dz);
    cuts.push({x:e.b.x,z:e.b.z,u:dx/d,v:dz/d,r:e.width/2-.055,head:Math.max(.32,e.b.y+.025),
      depth:wellDepth(e)});
  }
  // The underside of the 80 cm ground box intersects the lower
  // ceiling above R6's intermediate corridor. Trim just that underside:
  // keep the street, the station ceiling and both side walls opaque.
  if(plan.code==='R6'){
    const {landA:a,landB:b}=plan.nodes;
    const d=Math.hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/d,v=(b.z-a.z)/d;
    cuts.push({x:a.x-6*u,z:a.z-6*v,u,v,r:2.62,depth:d+8,head:-.8});
  }
  for(const l of Object.values(plan.lifts)){
    if(l.key==='P'||l.parkTower)continue;
    cuts.push({x:l.x+1.33*l.dx,z:l.z+1.33*l.dz,u:-l.dx,v:-l.dz,r:1.45,depth:2.7});
  }
  return cuts;
}

function well(plan){
  const num=n=>n.toFixed(6);
  return garden(plan)+mouths(plan).map(({x,z,u,v,r,depth,head=.32})=>`{
    vec2 axis=vec2(${num(u)},${num(v)});
    vec2 offsetXZ=site.xz-vec2(${num(x)},${num(z)});
    float runIn=dot(offsetXZ,axis);
    if(site.y<${num(head)} && runIn>0. && runIn<${num(depth)}+(site.y < -.80 ? 2.75 : 0.) && abs(dot(offsetXZ,vec2(axis.y,-axis.x)))<${num(r)})discard;
  }`).join('\n');
}

export function streetOpening(plans){
  const enabled={value:0},seen=new WeakSet();
  const cut=plans.map(({code},i)=>`if(openStation==${i+1}.0){${well(plans[i])}}`).join('\n');
  const key=plans.map(p=>p.code).join('-');
  // Independent visitors can share the same pavement material. Avoid
  // duplicate varyings and uniforms when both shaders are installed.
  const tag=plans.length===1&&plans[0].openings?plans[0].code:'';
  const uniform='openStation'+tag;
  // O1 is encountered after the other stations. Only add its second
  // shader hook to batches that can reach one of the three street wells.
  // Bound the same run-in, lateral width and underside extension as well().
  // R13 is already active at the start of the bridge run. Its stair and
  // lift cuts are exactly the mouths below (no R9 garden). Avoid compiling
  // those discard tests on the distant shore, towers and park as well.
  const limited=tag==='O1'||plans.length===1&&plans[0].code==='R13';
  const bounds=limited&&mouths(plans[0]).map(({x,z,u,v,r,depth})=>{
    const endX=x+u*(depth+2.75),endZ=z+v*(depth+2.75);
    return new THREE.Box3(new THREE.Vector3(Math.min(x,endX)-r,-1.41,Math.min(z,endZ)-r),
      new THREE.Vector3(Math.max(x,endX)+r,.97,Math.max(z,endZ)+r));
  });
  const box=bounds&&new THREE.Box3(),pending=new Set();
  function intersects(o){
    if(!bounds||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry?.attributes?.position)return true;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    if(!o.geometry.boundingBox)return true;
    o.updateWorldMatrix(true,false);
    box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    return bounds.some(b=>b.intersectsBox(box));
  }
  let last,checkedAt=-Infinity;
  // Some paving tiles are streamed in after the camera has stopped. A
  // position-only invalidation used to leave their slabs across the opening.
  function prepare(material){
    if(!material||seen.has(material))return;
    seen.add(material);
    if(material.userData?.facadeOnly||material.userData?.awayFromStation||material.isShaderMaterial||material.isSpriteMaterial)return;
    const compile=material.onBeforeCompile.bind(material),cache=material.customProgramCacheKey();
    material.onBeforeCompile=(shader,renderer)=>{
      compile(shader,renderer);
      if(!shader.vertexShader.includes('#include <project_vertex>')||
         !shader.fragmentShader.includes('#include <clipping_planes_fragment>'))return;
      shader.uniforms[uniform]=enabled;
      const scope=s=>s.replaceAll('openStation',uniform).replaceAll('mouthSite','mouthSite'+tag).replaceAll('mouthLocal','mouthLocal'+tag);
      shader.vertexShader=scope('varying vec3 mouthSite;\n')+shader.vertexShader.replace('#include <project_vertex>',scope(`
        vec4 mouthLocal=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          mouthLocal=instanceMatrix*mouthLocal;
        #endif
        mouthSite=(modelMatrix*mouthLocal).xyz;
        #include <project_vertex>`));
      shader.fragmentShader=scope('uniform float openStation; varying vec3 mouthSite;\n')+shader.fragmentShader.replace('#include <clipping_planes_fragment>',scope(`
        #include <clipping_planes_fragment>
        if(openStation>.5 && mouthSite.y < .96 && mouthSite.y > -1.4){
          vec3 site=mouthSite;
          ${cut}
        }`));
    };
    material.customProgramCacheKey=()=>cache+'/well/'+key;
    material.needsUpdate=true;
  }
  function collect(scene,p,force){
      const now=performance.now();
      if(!force&&last&&Math.hypot(last.x-p.x,last.z-p.z)<6&&now-checkedAt<350)return;
      checkedAt=now;
      last={x:p.x,z:p.z};
      const scan=o=>{
        if(o.userData.metroShell||o.userData.metroActor)return;
        // Static landmark bounds include every instance in world space.
        // A non-intersecting block needs no extra O1 program variants.
        const extent=o.userData.bounds;
        if(bounds&&extent?.isBox3&&!bounds.some(b=>b.intersectsBox(extent)))return;
        // walking-city is a nested scene with its own pavement below
        // the mapped streets. Keep its facades and station assets intact.
        if(o.isScene&&o!==scene){
          for(const floor of o.children){
            if(floor.isMesh&&floor.geometry.type==='PlaneGeometry'&&floor.position.y<=0&&
              !seen.has(floor.material)&&intersects(floor))pending.add(floor.material);
          }
          return;
        }
        if(o.isMesh){
          const materials=o.material;
          if(Array.isArray(materials)){
            if(materials.some(m=>!seen.has(m)&&!pending.has(m))&&intersects(o))
              for(const m of materials)if(!seen.has(m))pending.add(m);
          }else if(!seen.has(materials)&&!pending.has(materials)&&intersects(o))pending.add(materials);
        }
        o.children.forEach(scan);
      };
      scan(scene);
  }
  return {
    // R13 starts inside the approach radius. Use the same disabled
    // ground program from the first frame and when the wells open.
    prepare,
    // Compile with the cut disabled before opening the station. A single
    // shared material can supply many street tiles, including later arrivals.
    prime(scene,p){
      collect(scene,p,false);
      const next=pending.values().next();
      if(!next.done){pending.delete(next.value);prepare(next.value);}
    },
    open(scene,p,code,force=false){
      collect(scene,p,force||!enabled.value);
      enabled.value=1+plans.findIndex(base=>base.code===code);
      pending.forEach(prepare);
      pending.clear();
    },
    close(){enabled.value=0;last=null;pending.clear();}
  };
}
