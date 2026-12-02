import {apronNorth,apronSouth,grove,marinaFingers,moorings,northLawn,parkLawn,parkPaths,playMat,shorePlatform} from '../data/expo-west-marina.js';
import {marinaBerths} from './marina-berths.js';
import {surfaceTexture} from './daylight.js';

const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
const circle=(p,r,angle)=>[p[0]+r*Math.cos(angle),p[1]+r*Math.sin(angle)];
const turn=2*Math.PI;
function ring(p,r,count=48){return Array.from({length:count+1},(_,i)=>circle(p,r,turn*i/count));}

export function expoWestMarina({nearby,key,group,P,panel,beam,tree,slab}){
  if(!nearby.has(key(718,395)))return;
  const grass=surfaceTexture('aerial_grass_rock.jpg');
  grass.wrapS=grass.wrapT=THREE.RepeatWrapping;grass.repeat.set(.14,.14);
  const polygon=(p,h,c)=>slab([...p,p[0]],h,c);
  const obj=(geo,ink,at)=>{
    const mat=new THREE.MeshLambertMaterial({color:new THREE.Color(ink).convertSRGBToLinear(),side:THREE.DoubleSide});
    const m=new THREE.Mesh(geo,mat);m.position.set(...at);group(at[0],at[2]).add(m);return m;
  };
  // Yard / grass boundaries follow the orthophoto. The marina surface lies
  // outside the running course and above its own wet edge.
  for(const lawn of [northLawn,parkLawn]){
    const geo=new THREE.ShapeGeometry(new THREE.Shape(lawn.map(([x,z])=>new THREE.Vector2(x,-z))));
    geo.rotateX(-Math.PI/2);
    const at=lawn[0],mat=new THREE.MeshLambertMaterial({map:grass,side:THREE.DoubleSide,color:new THREE.Color(0xd6d1ae).convertSRGBToLinear()});
    if(lawn===northLawn)mat.addEventListener('dispose',()=>grass.dispose());
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec2 site;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsite=position.xz;');
      s.fragmentShader='varying vec2 site;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float dry=.5+.21*sin(site.x*.103+site.y*.081)+.16*cos(site.x*.069-site.y*.111);
        float blades=fract(sin(dot(floor(site*22.),vec2(13.739,41.17)))*43758.545);
        float detail=1.-smoothstep(.015,.09,max(fwidth(site.x),fwidth(site.y)));
        float soil=dot(diffuseColor.rgb,vec3(.26,.60,.14));
        diffuseColor.rgb=mix(vec3(.145,.195,.084),vec3(.27,.285,.16),dry)
          *(.76+1.45*min(soil,.48))*(.97+.06*detail*blades);`);
    };
    const turf=new THREE.Mesh(geo,mat);turf.position.y=.039;group(...at).add(turf);
  }
  // The broad strip between the marina apron and the actual grass edge runs
  // into the sea-side entrance of the exhibition hall. Leave the north lawn
  // open and follow the bends instead of extending the paving through it.
  polygon([[700.9,290.3],[757.1,274],[758.3,281.7],[704.5,296.2],[712.2,349.7],
    [716.3,371.1],[723.2,397.7],[718.6,427.8],[717.2,445.1],[722.1,454.4],
    [729.3,460.2],[793,460.2],[793.2,469.5],[716,472.3],[709,456.8],[708.4,444.5],
    [704.6,383.4],[705.8,381.5],[702.9,323.7]],.05,0xbab9ab);
  // Public park paths visible on the ground in July 2022. The narrow paths
  // are scenery; their entrances are not added to the navigable geometry.
  for(const path of parkPaths){
    for(let i=1;i<path.length;i++){
      panel(path[i-1],path[i],.048,.012,2.05,0xc9c7b7);
      if(i<path.length-1)polygon(ring(path[i],1.025,12).slice(0,-1),.055,0xc9c7b7);
    }
  }
  for(const [x,z] of grove){
    const size=.78+((Math.round(x)+Math.round(z))%4)*.085;
    tree(x,z,size,1.04);beam(P([x,z],.045),P([x,z],2.2*size),.13*size,0x776957);
  }
  polygon(playMat,.082,0x343840);
  polygon([[720.5,378.2],[735.9,373.3],[738.7,382.9],[727.9,388.9],[721.9,388.3]],.062,0x41474b);
  // Three connected play towers and their slides appear in the November
  // 2025 pedestrian panorama. Support beams and slide height are approximate.
  const towers=[[747,427.6],[753.3,428.4],[759.4,431.1]];
  function tube(line,r,color){
    const curve=new THREE.CatmullRomCurve3(line.map(([x,y,z])=>new THREE.Vector3(x,y,z)));
    const geometry=new THREE.TubeGeometry(curve,20,r,10,false);
    const start=line[0],mat=new THREE.MeshLambertMaterial({color:new THREE.Color(color).convertSRGBToLinear(),side:THREE.DoubleSide});
    group(start[0],start[2]).add(new THREE.Mesh(geometry,mat));
    for(const t of [.27,.59,.84]){
      const at=curve.getPointAt(t),normal=curve.getTangentAt(t);
      beam(at.clone().addScaledVector(normal,-.06),at.clone().addScaledVector(normal,.06),r+.025,0xe3cc9d);
    }
  }
  const colors=[0xd83f38,0xedb126,0xcf3c38],slides=[
    [[746.6,2.8,428.3],[745.5,2.55,428.9],[744.4,1.72,430.1],[744.6,.72,431.2],[743.4,.42,432.2]],
    [[753.2,3.0,429.2],[753.1,2.7,430.5],[754.1,1.85,431.6],[753.8,.78,432.8],[753.1,.4,434]],
    [[760.2,2.45,431.2],[761.5,2.22,431.5],[762.6,1.35,431.1],[763.4,.73,432.3],[763.1,.38,433.5]]
  ];
  towers.forEach((p,i)=>{
    const y=[2.85,3.16,2.55][i],r=[1.17,1.49,1.07][i],metal=0xc8ced0;
    for(let k=0;k<4;k++){const foot=circle(p,r*.7,k*turn/4);beam(P(foot,.09),P(foot,y),.087,0x254e99);}
    const bowl=obj(new THREE.SphereGeometry(r,18,7,0,turn,Math.PI/2,Math.PI/2),0x285da1,[p[0],y,p[1]]);bowl.scale.y=.59;
    const cap=obj(new THREE.SphereGeometry(r,18,7,0,turn,0,Math.PI*.25),0x9c9b89,[p[0],y+.5,p[1]]);cap.scale.y=.83;
    for(let loop=0;loop<3;loop++){
      const alpha=loop*.265,rr=r*Math.cos(alpha),h=y+.10+r*Math.sin(alpha);
      const loopPts=ring(p,rr,24);for(let k=1;k<loopPts.length;k++)beam(P(loopPts[k-1],h),P(loopPts[k],h),.026,metal);
    }
    for(let k=0;k<14;k++){
      const a=k*turn/14,lower=circle(p,r,a),mid=circle(p,r*.92,a),top=circle(p,r*.69,a);
      beam(P(lower,y),P(mid,y+.4*r),.028,metal);beam(P(mid,y+.4*r),P(top,y+.9*r),.028,metal);
    }
    tube(slides[i],.36,colors[i]);
    if(i){const a=towers[i-1];tube([[a[0]+.9,2.7,a[1]],[.5*(a[0]+p[0]),2.62,.5*(a[1]+p[1])],[p[0]-.85,2.67,p[1]]],.49,i===1?0xd6ac56:0x8295a1);}
  });
  // The checker paving and white water-side rail are visible from Pier 22
  // in October 2020. Build only the apron, not a walking route to the berths.
  polygon(apronNorth,.078,0x887d79);
  const geo=new THREE.ShapeGeometry(new THREE.Shape(apronSouth.map(([x,z])=>new THREE.Vector2(x,-z))));
  geo.rotateX(-Math.PI/2);
  const tile=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  tile.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 quay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nquay=position.xz;');
    s.fragmentShader='varying vec2 quay;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uv=vec2(quay.x*.998-quay.y*.059,quay.x*.059+quay.y*.998)/.44;
      float detail=1.-smoothstep(.2,.72,max(fwidth(uv.x),fwidth(uv.y)));
      float band=mod(floor(uv.x)+2.*floor(uv.y),5.);
      vec3 ink=band<2.?vec3(.42,.285,.22):band<3.?vec3(.44,.44,.40):vec3(.55,.51,.40);
      float joint=smoothstep(.415,.50,max(abs(fract(uv.x)-.5),abs(fract(uv.y)-.5)));
      diffuseColor.rgb=mix(vec3(.47,.41,.34),ink*(1.-.28*joint),detail);`);
  };
  const tiles=new THREE.Mesh(geo,tile);tiles.position.y=.079;group(...apronSouth[0]).add(tiles);
  for(const p of marinaFingers)polygon(p,p===shorePlatform?.064:.25,0x99968a);
  marinaBerths({nearby,key,group,panel,beam,P},moorings,false);
  function rails(a,b,ground,top,paint,step=2.15){
    for(const f of [.32,.63,1])beam(P(a,ground+f*top),P(b,ground+f*top),.033,paint);
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/step);
    for(let i=0;i<=n;i++){const pos=mix(a,b,i/n);beam(P(pos,ground),P(pos,ground+top),.043,paint);}
  }
  rails([671.6,385.1],[674.1,434.3],.083,.99,0xe5e3d6);
  const center=[693.2,404.5],radius=15.15,y=3.45,perimeter=ring(center,radius,60);
  slab(perimeter,y,0xc6c1ae);
  for(let i=1;i<perimeter.length;i++){
    const a=perimeter[i-1],b=perimeter[i];
    panel(a,b,y-.19,.40,.23,0xb3b2a3);
    beam(P(a,y+1.02),P(b,y+1.02),.041,0x4d5151);
    beam(P(a,y+.16),P(b,y+.16),.026,0x606360);
    for(let j=0;j<4;j++){const upright=mix(a,b,j/4);beam(P(upright,y+.14),P(upright,y+1.01),j?.012:.029,0x555d5e);}
    if((i-1)%3===0){
      const inner=circle(center,3.95,turn*(i-1)/60);
      panel(a,inner,y-.35,.26,.18,0xb3ac96);
    }
    if((i-1)%6===0){
      const foot=circle(center,radius-1.9,turn*(i-1)/60);
      beam(P(foot,.083),P(foot,y-.20),.32,0xdad4bd);
    }
  }
  const inner=ring(center,4.1,36);
  for(let i=1;i<inner.length;i++)panel(inner[i-1],inner[i],1.63,3.08,.14,i%4?0x819b99:0xb5b5a0);
  const skylight=obj(new THREE.SphereGeometry(2.45,24,12,0,turn,0,Math.PI/2),0xccd0bf,[center[0],y+.08,center[1]]);
  skylight.scale.y=.76;
}
