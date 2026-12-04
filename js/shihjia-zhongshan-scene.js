import {zhongshanPoint as point} from '../data/shihjia-zhongshan-walk.js';

// R7 to Shidai, SW side. The Nov 2025 pedestrian sequence at the park
// (0Zj2kG51g2WL0yY6FUnnCA, GiI0knLykq776opt24bSIQ) shows both monuments
// and the open forecourt. The Google June 2026 view 9DyeRgixjD-d5Azg8N3cQg
// shows the brown pavers and unrailed lawn south of Guanghua, not a cycle lane.
export function lawnPaverMaterial(material){
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 local=vec2(dot(vUv,vec2(.586,.810)),dot(vUv,vec2(-.810,.586)));
      vec2 tiles=local*vec2(14.,15.5);
      vec2 edge=abs(fract(tiles)-.5);
      float lod=1.-smoothstep(.14,.55,max(fwidth(tiles.x),fwidth(tiles.y)));
      float variation=.95+.05*sin(dot(floor(tiles),vec2(3.7,8.3)));
      float grain=dot(diffuseColor.rgb,vec3(.26,.55,.19));
      diffuseColor.rgb=vec3(.236,.207,.157)*(.68+.70*grain)*mix(1.,variation,lod);
      diffuseColor.rgb*=1.-.28*lod*smoothstep(.44,.49,max(edge.x,edge.y));`);
  };
}

// White bars stop at the two dropped corners; do not draw bars along the
// curved footway behind them. Addresses denote the mapped crossing, not all
// other crossings in a junction that share that corner.
const crossingPaint=new Map([
  ['1993.6,666.8/1976.9,643.6',[[172.5,3.10],[192.4,3.12]]],
  ['2148.8,875.7/2139.5,863.2',[[437.8,-1.05],[454.6,-1.18]]],
  ['2194.9,943.6/2210,961.3',[[537.9,1.08],[556.1,1.05]]]
]);
export function shihjiaCrosswalk(line){
  const replacement=crossingPaint.get(line[0].join()+'/'+line.at(-1).join());
  return replacement?replacement.map(p=>point(...p)):line;
}

// Narrow planted islands between the slow lane and the main carriageway.
// Clear gaps are turning pockets. The southern tip becomes a paved island.
const medianRuns=[[201,288],[302,325],[331,451],[582,849],[849,938]];
const medianSide=s=>-11.04-.0081*(s-210);

export function shihjiaStreetGround(quad,strip){
  const band=(a,b,lo,hi,h,material)=>quad(point(a,lo),point(a,hi),point(b,lo),point(b,hi),h,material);
  const ribbon=(samples,width,material,h)=>strip(samples.map(p=>point(...p)),width,material,h);
  // Short grass on the park parcels. Leave the minor access road and the
  // existing internal park paths open. These edges follow the PHOTO2 verge.
  // The open parcel extends back to the diagonal park walk. End the meadow
  // against the oblique side street, keeping the surviving gallery separate.
  const meadow=[[297,2.7],[435,2.7],[405,112],[295,84],[280,78],[284,39]];
  const centre=point(350,47);
  for(let i=0;i<meadow.length;i++){
    const a=point(...meadow[i]),b=point(...meadow[(i+1)%meadow.length]);
    quad(centre,centre,a,b,.052,'grass');
  }
  ribbon([[280,82],[310,91],[345,101],[381,110],[400,116]],2.05,'path',.064);
  band(462,475,2,16,.044,'grass');
  const lawn=[[566,-1.10,45],[582,-1.05,45],[609,-.94,44],[655,-.59,47],
    [704,-.26,46],[707,-.3,46],[721,-1.39,43],[724,-1.31,42],
    [799,-1.92,44],[870,-2.53,45],[907,-2.87,42]];
  for(let i=1;i<lawn.length;i++){
    const [a,lo,hi]=lawn[i-1],[b,l,r]=lawn[i];
    quad(point(a,lo),point(a,hi),point(b,l),point(b,r),.044,'grass');
  }
  // A cross path into the lawn and the curving park approach at Guanghua
  // are visible on the orthophoto. Their surface is light and unpainted.
  ribbon([[565,.8],[570,6.6],[579,14],[590,20],[608,26],[633,31]],2.05,'path',.056);
  ribbon([[707,-.30],[708,6],[707.8,14],[707.3,19.4]],2.25,'path',.056);
  for(const [a,b] of medianRuns){
    const width=s=>s>=849?1.38:2.23;
    const contour=[[a,.24],[a+.9,width(a)],[b-.9,width(b-1)],[b,.24]];
    for(let i=1;i<contour.length;i++){
      const [s,w]=contour[i-1],[t,v]=contour[i];
      quad(point(s,medianSide(s)-w),point(s,medianSide(s)+w),
        point(t,medianSide(t)-v),point(t,medianSide(t)+v),.090,a>=849?'slabs':'grass');
    }
    for(const side of [-1,1])
      ribbon(contour.map(([s,w])=>[s,medianSide(s)+w*side]),.18,'slabs',.099);
    for(let s=a+3;s+4<b;s+=9.8){
      ribbon([[s,medianSide(s)+5.75],[s+3.25,medianSide(s+3.25)+5.75]],.13,'line',.077);
    }
  }
  // The actual museum entrance is wider than the public-sidewalk polygon.
  // The outer wings are paved; the gate opens between two planted beds.
  band(198,235,3.2,7.1,.068,'slabs');
  band(224.5,235,6.9,23.5,.066,'slabs');
  band(235,263,3.2,7.0,.065,'grass');
  // Pale pavers follow the stair face, then turn along the lawn-side wall.
  // The street trees have their own beds outside that hardstand.
  ribbon([[265.6,4.1],[270,4.4],[275.8,6.2],[282.1,8.1],[278.7,19.8],[275.3,31.4]],1.75,'slabs',.092);
  // Light border alongside the dark wearing course, clear of both junctions.
  ribbon([[568,-1.08],[704,-.27],[707,-.31],[721.6,-1.3],[872,-2.55],[908,-2.86]],.14,'slabs',.077);
  ribbon([[568,-4.64],[704,-3.67],[722,-3.73],[872,-5.04],[908,-5.35]],.14,'slabs',.077);
  const redKerbs=[
    [[149.7,-1.3],[166.6,-1.42]],[[197,-1.91],[234,-2.12]],
    [[252,-2.27],[257.7,-2.31]],[[268.2,-2.39],[313.1,-2.82]],
    [[332.6,-3.02],[375.2,-3.3]],[[419.5,-3.47],[432,-4.18]],
    [[460.6,-4.56],[480,-4.65]],[[483,-4.06],[523.8,-4.61]]
  ];
  for(const kerb of redKerbs)ribbon(kerb,.115,'parkCurbRed',.079);
}

// Crown positions measured on the NLSC orthophoto. Heights distinguish the
// young plantings on the former works parcels from the established gate trees.
const trees=[
  [211,-1.8,1.04],[211.7,12.4,.92],[208,19.8,.94],[207.5,28.3,.96],
  [223.8,15.3,1.02],[225.1,23,.90],[242.4,9.3,.98],[249,9,.97],
  [256.3,11,.95],[265.6,10.7,.77],[272.4,3.3,.72],[285.6,7.1,.72],
  [305,1,.86],[315.9,8.5,.47],[323.2,7.8,.45],[337.4,8.1,.53],
  [343.5,7.7,.48],[351.1,8.5,.53],[359,8.6,.48],[366.9,8.4,.48],
  [373.2,8.5,.51],[379.5,8.2,.49],[386.1,8.2,.46],[396.7,7.7,.55],[407.1,8.1,.50],
  [334.4,16.1,.52],[341.6,16.1,.50],[348.9,16.0,.55],[361.8,15.6,.47],[369.4,16.0,.54],[376.2,16.0,.46],
  [469,11.6,.68],[486,12.4,.79],[490.3,25,.71],[498,12.4,.88],[505,13,.74],[515.4,12.5,.76],
  [583.4,11.9,.64],[590.1,11.7,.68],[598.4,12,.59],[609.5,11.4,.63],[618.9,12.2,.62],
  [631.4,12.6,.65],[641,12.5,.64],[649.2,12.3,.61],[659.5,12.8,.65],[669.0,12.6,.64],
  [677.3,12.1,.72],[688.3,12.3,.64],[698.7,12.8,.67],[718.4,11.8,.60],
  [729.1,12.2,.61],[740.3,12.6,.62],[751.3,12.6,.61],[760.1,11.8,.65],[769.2,11.3,.67],
  [780.2,11.8,.67],[790.7,11.8,.65],[800.4,11.6,.69],[810,11.4,.68],
  [820.4,12.4,.66],[830.1,11.8,.69],[840.5,11.1,.61],[849.9,10.7,.64],
  [859.7,10.7,.62],[870.8,10.5,.65],[880.2,10.4,.65],[889.5,11,.68],[904.5,15.2,.84]
];

const medianTrees=[211,224,238,249,268,276,305,316,334,346,359,371,387,400,
  413,427,442,585,602,624,641,663,675,695,708,729,749,767,783,803,815,837,849];

export function shihjiaStreetDetails({nearby,key,group,panel,tree}){
  for(const [s,r,scale] of trees)tree(...point(s,r),scale,.93);
  for(const s of medianTrees)tree(...point(s,medianSide(s)),.76+.14*Math.abs(Math.sin(s)),1.05);
  // July 2026: RruwE64Dkb9PoJnAWH4iig, 1Q1cZ0XFFYrTKc5qZufD0g.
  // Two clipped rows on the scooter-lane separator, with short access slots
  // and low, rounded noses. The roadway and public sidewalk stay clear.
  const hedgeRuns=[[202.7,221.9],[222.5,247.5],[248.3,287.1],
    [303.2,312.4],[313.3,323.8],[332.2,355.9],[356.8,382.1],
    [383,406.6],[407.4,430.7],[431.5,449.3]];
  for(const [start,end] of hedgeRuns){
    const mid=(start+end)/2;
    if(!nearby.has(key(...point(mid,medianSide(mid)))))continue;
    for(const row of [-1,1]){
      const p=(s,shift=0)=>point(s,medianSide(s)+row*1.16+shift);
      for(let s=start;s<end;s+=3.6){
        const t=Math.min(s+3.59,end),isTip=s===start||end-t<.04;
        const h=(row===1?.52:.63)+.035*Math.sin(s);
        panel(p(s),p(t),.10+h/2,h,isTip?.85:1.13,row===1?0x566437:0x687634);
        panel(p(s+.03),p(t-.03),.085+h,.13,isTip?.69:.96,row===1?0x788343:0x8a9543);
      }
    }
  }
  // June 2026, 9DyeRgixjD-d5Azg8N3cQg, looking SW from the slow lane.
  // One iron cover near the curb of the lawn-side paved walk.
  if(nearby.has(key(...point(647.5,-3.6)))){
    panel(point(647.05,-3.54),point(647.91,-3.54),.089,.020,.60,0x706e65);
    panel(point(647.08,-3.54),point(647.88,-3.54),.101,.008,.51,0x46464a);
    for(let i=0;i<11;i++){
      const s=647.11+i*.073;
      panel(point(s,-3.75),point(s,-3.33),.109,.009,.026,0x646260);
    }
  }
  if(!nearby.has(key(...point(230,5))))return;
  function monument(text,a,b,front){
    const A=point(...a),B=point(...b),dx=B[0]-A[0],dz=B[1]-A[1],length=Math.hypot(dx,dz);
    const mid=[(A[0]+B[0])/2,(A[1]+B[1])/2],eye=point(...front);
    const cross=((eye[0]-mid[0])*dz-(eye[1]-mid[1])*dx)>=0?1:-1;
    const nx=dz/length*cross,nz=-dx/length*cross;
    panel(A,B,1.03,1.92,.36,0x444145);
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 156px "Microsoft JhengHei",sans-serif';
    [...text].forEach((letter,i)=>{
      const cx=128+256*i;ctx.fillStyle='#26272b';ctx.fillRect(i*256,0,255,256);
      ctx.fillStyle='#d4d7d2';ctx.beginPath();ctx.arc(cx,129,103,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#303136';ctx.fillText(letter,cx,136);
    });
    const texture=new THREE.CanvasTexture(canvas);texture.encoding=THREE.sRGBEncoding;
    const material=new THREE.MeshLambertMaterial({map:texture});
    material.addEventListener('dispose',()=>texture.dispose());
    const face=new THREE.Mesh(new THREE.PlaneGeometry(length-.16,1.74),material);
    face.position.set(mid[0]+nx*.191,1.05,mid[1]+nz*.191);
    face.lookAt(mid[0]+nx,1.05,mid[1]+nz);
    group(...mid).add(face);
  }
  // The southern stone is end-on to the roadway; its round characters face
  // the park entrance. The northern stone faces the roadway, next to the hall.
  monument('南亞',[222.9,6.9],[226.3,6.9],[224.6,0]);
  monument('台塑',[235.0,4.1],[235.0,7.5],[224,5.8]);
}
