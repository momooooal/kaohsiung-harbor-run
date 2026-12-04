import {zhongshanPoint as point} from '../data/shihjia-zhongshan-walk.js';

// Model the two planted margins separately so that the gaps and island noses
// stay visible from either travel direction. The colours are original shading.
export function plantedDivider(runs,centre,offsets,{group,nearby,key}){
  for(const [a,b] of runs){
    const mid=(a+b)/2,where=point(mid,centre(mid));
    if(!nearby.has(key(...where)))continue;
    const coords=[],indices=[],count=Math.ceil((b-a)/.85);
    for(const [offset,height,width] of offsets){
      const first=coords.length/3;
      for(let n=0;n<=count;n++){
        const s=a+n/count*(b-a),tip=Math.min(1,.46+Math.min(s-a,b-s)*.6);
        const side=centre(s)+offset+.035*Math.sin(s*1.4+offset);
        const h=height*tip+.033*Math.sin(s*1.33),w=width*tip;
        const section=[[-.74*w,.106],[-w,h*.67],[-.74*w,h+.06],[.65*w,h+.065],[w,h*.70],[.78*w,.106]];
        for(const [d,y] of section){const [x,z]=point(s,side+d);coords.push(x,y,z);}
        const i=first+6*n;
        if(n===0||n===count)indices.push(i,i+2,i+1,i,i+3,i+2,i,i+4,i+3,i,i+5,i+4);
        if(n)for(let j=0;j<5;j++)indices.push(i-6+j,i+j,i+1+j,i-6+j,i+1+j,i-5+j);
      }
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
    mat.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 sprig;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsprig=position;');
      shader.fragmentShader='varying vec3 sprig;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=sprig*34.;
        float leaves=.5+.25*sin(p.x+1.26*p.z+sin(p.y*1.6))+.25*sin(p.z*1.7-p.y*1.9+.8*sin(p.x));
        float fine=1.-smoothstep(.018,.10,length(fwidth(sprig)));
        float clumps=.5+.5*sin(.68*sprig.x+.52*sprig.z+sin(sprig.z*.8));
        diffuseColor.rgb=mix(vec3(.031,.056,.013),vec3(.13,.18,.035),mix(.46,leaves,fine))*(.84+.18*clumps+.18*sprig.y);`);
    };
    const hedge=new THREE.Mesh(geo,mat);hedge.castShadow=hedge.receiveShadow=true;group(...where).add(hedge);
  }
}
