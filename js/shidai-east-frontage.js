// Shidai Ave, Zhongshan to Shidai South 1st St. July 2026: hdI9dc8rf1JB24v8sj2Fiw
// and tTXAIuD8zpSevX06jS_q5w look south from the road; ZodHMdRSYIrj_Ov3DmqoUA
// and gnIvDHYXviTBWfVW5juJ1w show the separate car park access and street corner.
// Setbacks and bay rows follow NLSC PHOTO2. All dimensions are scene estimates.
const plantingBeds=[[3,14.5],[23.5,46],[54.5,80],[90.5,121],[130,151.2]];

export function shidaiPavementFinish(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 delta=vUv*5.-vec2(2445.35,1300.42);
    vec2 local=vec2(dot(delta,vec2(-.9422,.3350)),dot(delta,vec2(-.3350,-.9422)));
    vec2 tiles=local/.45, index=floor(tiles), joint=abs(fract(tiles)-.5);
    float close=1.-smoothstep(.17,.5,max(fwidth(tiles.x),fwidth(tiles.y)));
    float detail=dot(diffuseColor.rgb,vec3(.22,.71,.07));
    vec3 mortar=vec3(.33,.31,.27);
    vec3 paving=vec3(.47,.435,.37);
    // Small rose / pale inserts lie on the kerbside strip, not over the
    // whole width of the walk. Retain a plain band around the tree pits.
    if(local.y>.25 && local.y<4.9){
      float accent=step(3.,mod(index.x,6.))*step(2.,mod(index.y,5.));
      vec3 inset=mix(vec3(.70,.63,.52),vec3(.60,.38,.35),mod(index.x+index.y,2.));
      paving=mix(paving,inset,accent*close);
    }
    diffuseColor.rgb=mix(paving,mortar,smoothstep(.45,.49,max(joint.x,joint.y))*close)*(.64+.74*detail);`);
}

export function shidaiEastGround(at,quad,strip){
  const band=(start,end,near,far,height,finish)=>
    quad(at(start,near),at(start,far),at(end,near),at(end,far),height,finish);
  const paint=(s1,r1,s2,r2,wide,finish='line')=>
    strip([at(s1,r1),at(s2,r2)],wide,finish,.059);

  // Different surfaces meet behind the municipal sidewalk. The gaps between
  // the planted islands are paved all the way to the parking forecourt.
  // Apron 7373 ends near r=-4.9. Carry the lower forecourt slabs under
  // that edge so the world grass does not show between the two paving runs.
  band(1,156.2,-4.65,-15.1,.044,'slabs');
  for(const [a,b] of plantingBeds)band(a,b,-8.7,-14.7,.052,'grass');
  band(4,151,-3.55,-3.84,.081,'tactileSand');
  band(3.7,150,-15,-32,.049,'road');
  quad(at(150,-15),at(150,-32),at(158.5,-15),at(152,-32),.049,'road');
  band(148.1,165.5,-20.3,-26.3,.051,'road');
  band(74,143,-34.5,-67,.04,'grass');
  // The public park sits on the other side of the traffic lanes. PHOTO2
  // shows two separate paths with a grass interval, also visible from the road.
  quad(at(.3,38.4),at(10.8,65.9),at(179,38.4),at(179,65.9),.039,'grass');
  strip([at(.4,37.9),at(14,38.2),at(179,38.2)],1.8,'path',.053);
  strip([at(11,64.8),at(97,64.8),at(178.8,64.6)],1.35,'path',.053);

  function bays(a,b,back,aisle){
    paint(a,aisle,b,aisle,.085);
    for(let s=a;s<=b+.01;s+=2.5)paint(s,back,s,aisle,.08);
  }
  bays(5,147.5,-15.25,-20.2);
  for(const [a,b] of [[21,46],[80,100],[105,120]])bays(a,b,-31.3,-26.6);
  // The hatched box sits inside the driveway off the side street. No road
  // crossing or parking entrance is added across the runner's pavement.
  for(const [a,b,c,d] of [
    [149,-20.5,155,-20.5],[155,-20.5,155,-26.1],[155,-26.1,149,-26.1],
    [149,-26.1,149,-20.5],[149,-20.5,155,-26.1],[149,-26.1,155,-20.5],
    [157,-20.5,163,-20.5],[163,-20.5,163,-26.1],[163,-26.1,157,-26.1],
    [157,-26.1,157,-20.5],[157,-20.5,163,-26.1],[157,-26.1,163,-20.5]
  ])paint(a,b,c,d,.12,'yellow');
}

export function shidaiEastFrontage(at,{nearby,key,panel,beam,P,tree,group}){
  if(![20,90,158].some(s=>nearby.has(key(...at(s,-12)))))return;
  // Low clipped hedges border each bed on the sidewalk side. The canopy
  // row behind the walk and the existing kerb tree row are independent.
  for(const [a,b] of plantingBeds){
    panel(at(a,-9.45),at(b,-9.45),.28,.47,1.22,0x587331);
    panel(at(a+.15,-9.45),at(b-.15,-9.45),.55,.14,1.08,0x769947);
    for(const s of [a+.55,b-.55]){
      panel(at(s,-9.95),at(s,-13.8),.29,.45,1.06,0x648738);
    }
    for(let s=a+4.6;s<b-2;s+=10.15)tree(...at(s,-12.8),.77,.83);
  }
  // North kerb row is already mapped. These are the low interrupted beds
  // behind it and the independent canopy centres further into the park.
  for(const [a,b] of [[7.5,35.6],[40.2,57.4],[66.8,95.2],[101.7,128.3],[136.5,155],[160.5,177.4]]){
    panel(at(a,36.15),at(b,36.15),.25,.43,1.12,0x627831);
    panel(at(a+.17,36.15),at(b-.17,36.15),.49,.12,.95,0x819746);
  }
  for(const [s,r,scale] of [[16,43,.76],[37.4,44,.81],[46,45.5,.81],[68.4,43.5,.92],
    [82,46,.77],[97.5,43,.84],[111,45.4,.80],[120,46.6,.84],[125.7,42.5,.76],
    [138.6,44.8,.85],[174.6,44.5,.86],[22.4,66.3,.88],[75,63.6,.98],[104,64,.83],[162,64.5,.94]]){
    tree(...at(s,r),scale,1.08);
  }
  // The single metal arm extends into the carriageway from each kerb.
  // Stop short of the existing north-side street fixtures near South 1st.
  for(const [r,stations,side] of [[4.7,[8.3,48.5,88.6,128.7],1],[26.4,[12.8,52.5,92.5,132.4],-1]]){
    for(const s of stations){
      const p=at(s,r),tip=at(s,r+side*2.15);
      beam(P(p,.07),P(p,8.4),.09,0xa9b0ad);
      beam(P(p,7.3),P(tip,8.55),.062,0xb4bbb7);
      panel(at(s,r+side*1.84),at(s,r+side*2.6),8.52,.12,.27,0xc0c5bb);
    }
  }
  // Short stone posts follow the rounded corner. Leave the break at the
  // zebra landing; the traffic pole stands separately to its south.
  for(const [s,r] of [[156.8,4.5],[158.5,4.0],[160.3,3.35],[163.8,-.45],[164.55,-3.25]]){
    const p=at(s,r);
    beam(P(p,.075),P(p,.62),.14,0xb6b3a5);
    beam(P(p,.50),P(p,.555),.143,0x9c998b);
  }
  const base=at(164.15,-5.65);
  beam(P(base,.06),P(base,6.3),.115,0x9da6a6);
  for(const h of [.78,1.18,1.58]){
    beam(P(base,h),P(base,h+.18),.12,0xd3a440);
  }
  beam(P(base,6.08),P(at(170,-5.65),6.02),.076,0xa6b0b0);
  panel(at(169.4,-5.65),at(170.4,-5.65),5.81,.32,.23,0x42423b);
  panel(at(164.02,-5.46),at(164.28,-5.46),2.49,.57,.15,0x383c36);
  const label=document.createElement('canvas');label.width=256;label.height=64;
  const ctx=label.getContext('2d');ctx.fillStyle='#327960';ctx.fillRect(0,0,256,64);
  ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.font='bold 44px sans-serif';ctx.fillText('時代大道',128,34,244);
  const texture=new THREE.CanvasTexture(label);texture.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshLambertMaterial({map:texture});
  material.addEventListener('dispose',()=>texture.dispose());
  const signPoint=at(165.4,-5.83),front=at(165.4,-6.83);
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.46),material);
  plate.position.set(signPoint[0],5.75,signPoint[1]);plate.lookAt(front[0],5.75,front[1]);
  group(...signPoint).add(plate);
  // Vehicles enter via the side street; only this part of the private
  // driveway has the dark delineators seen from the July side view.
  for(let s=121;s<151;s+=3){
    const p=at(s,-26.05);
    beam(P(p,.07),P(p,.76),.072,0x393f40);
    beam(P(p,.63),P(p,.69),.076,0xc7c9c4);
  }
  // Four-sided white parking pylon with the red P header at the driveway.
  panel(at(152.86,-18.35),at(153.74,-18.35),1.67,3.23,.83,0xdddeda);
  panel(at(152.84,-18.35),at(153.76,-18.35),3.04,.87,.87,0xb83938);
  function letter(face){
    const mark=(a,h,b,k)=>beam(P(face(a),h),P(face(b),k),.039,0xf8f5e9);
    mark(-.13,2.77,-.13,3.31);mark(-.12,3.31,.1,3.31);
    mark(.1,3.31,.16,3.23);mark(.16,3.23,.16,3.12);
    mark(.16,3.12,.09,3.04);mark(.09,3.04,-.13,3.04);
  }
  // Positive avenue stationing points west. Draw the glyph upright on
  // the face seen from the avenue and on the side facing the access road.
  letter(u=>at(153.3+u,-17.90));
  letter(u=>at(153.78,-18.35-u));
}
