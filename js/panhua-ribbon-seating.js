// The park authority's north-up middle zone plan places 03 west of the
// path past the central stage, with the swings immediately west of the
// ribbon. The Tower of Light, stage and riverbank anchor the zone. This
// is an approximate placement within the gravel playground, not a POI
// coordinate or a claim that its surface is suitable for every mode.
const centre=[545,-4578];
const p=(x,z)=>[centre[0]+x,centre[1]+z];
export function panhuaRibbonSeating({key,nearby,group,P,beam,panel,tree}){
  if(!nearby.has(key(...centre)))return;
  const g=group(...centre);

  // An irregular gravel patch inside the landscaped play area. Procedural
  // grit replaces photographic textures; no part covers either park path.
  const perimeter=[[-12.4,-2.8],[-10.8,-5.4],[-5.5,-6.1],[1.9,-5.4],[6.4,-4.1],[8.1,-.9],[7.7,3.7],[4.7,5.8],[-1.6,6.2],[-9.2,5.1],[-12.8,2.1]];
  const ground=[],uv=[];
  for(let i=0;i<perimeter.length;i++)for(const q of [[0,0],perimeter[i],perimeter[(i+1)%perimeter.length]]){
    const [x,z]=p(...q);ground.push(x,.074,z);uv.push(...q);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(ground,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const gravel=new THREE.MeshLambertMaterial({color:new THREE.Color(0xaea79b).convertSRGBToLinear(),side:THREE.DoubleSide});
  gravel.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 grainUv;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ngrainUv=uv;');
    s.fragmentShader='varying vec2 grainUv;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float viewWidth=max(fwidth(grainUv.x),fwidth(grainUv.y));
      float grit=fract(sin(dot(floor(grainUv*52.),vec2(75.83,28.19)))*13867.2)-.5;
      float clump=fract(sin(dot(floor(grainUv*7.),vec2(17.13,61.29)))*2835.)-.5;
      diffuseColor.rgb*=1.+grit*.55*(1.-smoothstep(.009,.046,viewWidth))+clump*.17*(1.-smoothstep(.08,.25,viewWidth));`);
  };
  const yard=new THREE.Mesh(geo,gravel);yard.name='盤花公園親子遊戲礫石區';g.add(yard);

  // Open-ended petal ribbon and separate red stools, from the local
  // reporter's park photo in the April 2026 city magazine. Photo capture
  // date was not supplied. All contours and proportions are modelled.
  const outline=[[4.3,2.9],[5.0,1.7],[4.7,.6],[4.6,-1.3],[3,-2.45],
    [1.2,-2.55],[-.7,-3.05],[-2.4,-2.5],[-4.2,-2.1],[-4.7,-1.0],
    [-4.34,.36],[-4.82,1.57],[-3.1,2.52],[-1.4,2.32],[.53,2.56],
    [1.84,1.53],[1.47,.26],[2.0,-.75],[.98,-1.37],[-.22,-.79],[-1.24,-1.07],[-2.23,-.42]];
  const curve=new THREE.CatmullRomCurve3(outline.map(([x,z])=>new THREE.Vector3(x,0,z)));
  const length=curve.getLength(),count=Math.ceil(length/.13),top=[],side=[];
  function vertex(t,across,y){
    const v=curve.getPointAt(t),d=curve.getTangentAt(t),pos=p(v.x-d.z*across,v.z+d.x*across);
    return [pos[0],y,pos[1]];
  }
  const level=t=>.13+.42*Math.min(1,Math.min(t,1-t)*length/1.8);
  const face=(buf,a,b,c,d)=>buf.push(...a,...b,...c,...a,...c,...d);
  for(let i=1;i<=count;i++){
    const a=(i-1)/count,b=i/count,ha=level(a),hb=level(b),w=.32;
    face(top,vertex(a,-w,ha),vertex(a,w,ha),vertex(b,w,hb),vertex(b,-w,hb));
    for(const edge of [-w,w])face(side,vertex(a,edge,ha),vertex(b,edge,hb),vertex(b,edge,hb-.046),vertex(a,edge,ha-.046));
  }
  for(const [buffer,ink] of [[top,0xf0a5b6],[side,0xcf627c]]){
    const shape=new THREE.BufferGeometry();shape.setAttribute('position',new THREE.Float32BufferAttribute(buffer,3));shape.computeVertexNormals();
    const m=new THREE.Mesh(shape,new THREE.MeshLambertMaterial({color:new THREE.Color(ink).convertSRGBToLinear(),side:THREE.DoubleSide}));g.add(m);
  }
  for(let m=.60;m<length-.26;m+=1.17){
    const t=m/length,[x,h,z]=vertex(t,0,level(t));beam(P([x,z],.074),P([x,z],h-.035),.069,0xc45b74);
  }
  for(const [x,z] of [[-.6,3.58],[5.72,.68],[.0,-1.83],[-3.7,.18]]){
    const pos=p(x,z);beam(P(pos,.07),P(pos,.42),.079,0xaf394e);
    beam(P(pos,.42),P(pos,.47),.262,0xe73a48);
  }

  // Green steel swings to the west of the ribbon, seen both in the zone
  // plan and the photo. The area is displayed from the actual running lane.
  const green=0x456b53;
  for(const x of [-10.9,-8.55,-6.2])for(const z of [-1.85,.53]){
    beam(P(p(x,z),.09),P(p(x,-.67),2.54),.062,green);
  }
  beam(P(p(-10.99,-.67),2.56),P(p(-6.11,-.67),2.56),.072,green);
  for(const x of [-9.73,-7.38]){
    for(const dx of [-.26,.26])beam(P(p(x+dx,-.67),2.55),P(p(x+dx,-.63),.60),.016,0x525b53);
    panel(p(x-.30,-.63),p(x+.30,-.63),.58,.085,.31,0x42574b);
  }
  tree(...p(-2.5,-4.6),1.16,1.3);tree(...p(7.5,-3.2),.97,1.1);
}
