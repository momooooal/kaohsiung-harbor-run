import {zhongshanPoint as point} from '../data/shihjia-zhongshan-walk.js';

// Shihjia Junior High. The PHOTO2 footprint gives the oval and long outside
// straight. June 2026 Zhongshan Road views 9_zzP3RZYNTlhIwXUARYpA and
// kjJE1vAIzl2hdaxu8IWjXQ distinguish the ground, hedge and fence returns.
// These coordinates are offsets along and inland from Zhongshan Road.
export function campusTrackGround(quad){
  const rows=[[23,25,61],[32,14,69],[58,13.8,74],[95,13.3,72],
    [117,12.9,63],[128,12.8,44],[138,15,28]];
  for(let i=1;i<rows.length;i++){
    const [s,a,b]=rows[i-1],[t,c,d]=rows[i];
    quad(point(s,a),point(s,b),point(t,c),point(t,d),.104,'campusAthletics');
  }
  // Pale internal apron immediately outside the sprint track.
  quad(point(33,16.0),point(33,19.8),point(136,15.25),point(136,19.02),.112,'slabs');
}

export function campusTrackMaterial(material){
  const o=point(0,0),e=point(1,0);
  const axis=new THREE.Vector2(e[0]-o[0],e[1]-o[1]);
  material.onBeforeCompile=shader=>{
    shader.uniforms.trackOrigin={value:new THREE.Vector2(...o)};
    shader.uniforms.trackAxis={value:axis};
    shader.vertexShader='uniform vec2 trackOrigin, trackAxis; varying vec2 trackLocal;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec2 d=position.xz-trackOrigin;
        trackLocal=vec2(dot(d,trackAxis),dot(d,vec2(-trackAxis.y,trackAxis.x)));`);
    shader.fragmentShader='varying vec2 trackLocal;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        float s=trackLocal.x, r=trackLocal.y-(44.9-.008*(s-33.0));
        float radius=length(vec2(s-clamp(s,54.35,89.25),r));
        float lane=1.10, inner=17.35, outer=inner+6.0*lane;
        bool oval=radius>=inner && radius<=outer;
        bool straight=s>=32.8 && s<=136.4 && r<=-inner && r>=-outer;
        float grain=dot(diffuseColor.rgb,vec3(.21,.72,.07));
        diffuseColor.rgb=vec3(.069,.155,.042)*(.64+.74*grain);
        if(oval || straight){
          float ink=lane;
          if(oval)ink=min(ink,abs(fract((radius-inner)/lane+.5)-.5)*lane);
          if(straight)ink=min(ink,abs(fract((r+outer)/lane+.5)-.5)*lane);
          // A white transverse line at each end of the outside sprint strip.
          if(straight)ink=min(ink,min(abs(s-34.0),abs(s-135.0)));
          float px=max(.008,min(.7,max(fwidth(r),fwidth(s)*.4)));
          float line=(1.-smoothstep(.018,.026+px,ink))*(1.-smoothstep(.18,.7,px));
          diffuseColor.rgb=mix(vec3(.256,.053,.041)*(.80+.28*grain),vec3(.84,.81,.70),line);
        }`);
  };
}

// Rounded clipped hedge beside the footway. A sparse tree billboard used
// at bush height otherwise leaves conspicuous gaps at a runner's eye level.
function trackHedge(group){
  const vertices=[],indices=[];
  for(const [a,b] of [[49,60],[60.5,97],[98,125],[126,134]]){
    const n=Math.ceil((b-a)/.6);
    for(let i=0;i<=n;i++){
      const s=a+(b-a)*i/n,edge=10.8+.13*Math.sin(s*.48),height=.61+.048*Math.sin(s*1.63);
      for(const [r,y] of [[-.48,.16],[-.53,height-.17],[-.38,height],[.30,height+.008],[.51,height-.13],[.45,.16]]){
        const [x,z]=point(s,edge+r);
        vertices.push(x,y,z);
      }
      if(i===0)continue;
      const j=vertices.length/3-12;
      for(let k=0;k<5;k++)indices.push(j+k,j+k+1,j+k+6,j+k+6,j+k+1,j+k+7);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 hedgePosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhedgePosition=position;');
    shader.fragmentShader='varying vec3 hedgePosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 pos=hedgePosition*47.;
      float fleck=.50+.25*sin(pos.x+pos.z*1.55+1.1*sin(pos.y*1.7))+
        .25*sin(pos.z*1.3-pos.y*1.86+1.2*sin(pos.x*.78));
      float soft=.5+.5*sin(hedgePosition.x*1.21+hedgePosition.z*1.84);
      float fine=1.-smoothstep(.012,.07,length(fwidth(hedgePosition)));
      float leaf=mix(.47,fleck,fine);
      diffuseColor.rgb=mix(vec3(.031,.061,.013),vec3(.079,.125,.025),leaf)*(.83+.14*soft+.20*hedgePosition.y);`);
  };
  const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;group(...point(92,10.8)).add(mesh);
}

export function campusTrackBoundary({panel,beam,P,group}){
  const edge=(s,r,t,q,y,h,w,c)=>panel(point(s,r),point(t,q),y,h,w,c);
  const steel=0x71766c;
  function fence(s,r,t,q){
    const length=Math.hypot(t-s,q-r);
    edge(s,r,t,q,.21,.20,.19,0xb2ada3);
    edge(s,r,t,q,1.14,.06,.065,steel);
    edge(s,r,t,q,.45,.045,.045,steel);
    const n=Math.ceil(length/.18);
    for(let i=0;i<=n;i++){
      const p=point(s+(t-s)*i/n,r+(q-r)*i/n);
      beam(P(p,.29),P(p,1.14),i%13===0?.031:.013,steel);
    }
  }
  // Open hedge and grass beside the track; masonry is limited to the gate
  // relief and a short screen with notice panels. The south fence turns
  // inland around the field before the parking apron.
  trackHedge(group);
  // Low brick relief by the school gate: the upper edge descends to the
  // driveway. The visible relief is modelled as masonry, with no guessed text.
  const profile=[[36.4,.77],[37.5,.91],[40.7,1.12],[43.3,1.39],[45.4,1.52],[46.8,1.46]];
  for(let i=1;i<profile.length;i++){
    const [a,ha]=profile[i-1],[b,hb]=profile[i],n=Math.ceil((b-a)/.24);
    for(let j=0;j<n;j++){
      const s=a+(b-a)*j/n,t=a+(b-a)*(j+1)/n,h=ha+(hb-ha)*(j+.5)/n;
      edge(s,9.37,t,9.37,(h+.12)/2,h-.12,.34,0xa6684d);
    }
  }
  for(const y of [.41,.53])edge(36.9,9.14,41.6,9.14,y,.068,.15,0xb47a57);
  for(const s of [43.7,44.12,45.4])edge(s-.04,9.14,s+.04,9.14,.61,.68,.16,0xb07755);
  fence(50.7,13.9,68,13.45);
  fence(74.6,13.35,85.5,13.1);
  fence(133,12.7,137.7,16.6);
  fence(137.7,16.6,140.6,25.4);
  fence(140.6,25.4,137.1,32.4);
  const sign=point(95.0,14.4);
  beam(P(sign,.12),P(sign,.87),.033,steel);
  edge(94.63,14.4,95.37,14.4,.88,.37,.045,0xd5d5be);
  edge(65.0,13.6,73.4,13.4,1.17,2.08,.32,0x737469);
  edge(73.4,13.4,74.7,13.38,.62,1.02,.30,0x737469);
  for(const s of [64.3,66.1,68.9,70.7,129.5,131.3]){
    const r=s<80?13.0:12.7;
    edge(s,r,s+1.55,r,.64,1.08,.13,steel);
    edge(s+.12,r-.08,s+1.42,r-.08,.67,.76,.025,0xc36d48);
    edge(s+.70,r-.10,s+1.23,r-.10,.77,.28,.03,0x82a997);
  }
}
