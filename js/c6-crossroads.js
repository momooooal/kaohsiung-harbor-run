// 17–18, Chenggong bridge crossing to C6. Additions to the surveyed
// shells and greenway only. The three decks keep their existing profiles.
import {frame,bank,far,second,canal,north,bridgeLevel} from './chenggong-path.js';

const steel=0x899996,shade=0x495454, ivory=0xd9dbce,amber=0xe2b350;
const post=(kit,p,lo,hi,r,c)=>kit.beam(kit.P(p,lo),kit.P(p,hi),r,c);

// A separate strip of low-contrast reflections INSIDE the two edges of
// the city water polygon. Keep the existing water and all embankments.
// Coarse shading under the three bridges, broken reflections at the
// north bank and small highlights attenuated at low grazing angles.
function crossingLight({group}){
  if(!group)return;
  const banks=[frame([950,1393],[1723,1108]),frame([941,1320],[1696,1052])];
  const coords=[],uv=[];
  const corner=(s,i)=>{
    const q=banks[i],n=q.along(...canal(40,s));
    const [x,z]=q(n,(i?1:-1)*.2);
    coords.push(x,s<0?.073:.037,z);uv.push(s,i);
  };
  for(const [a,b] of [[-177,-1],[-1,0],[0,114]])
    for(const [s,i] of [[a,0],[a,1],[b,0],[b,0],[a,1],[b,1]])corner(s,i);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false});
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 canalUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncanalUV=uv;');
    shader.fragmentShader='varying vec2 canalUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      float x=canalUV.x,y=canalUV.y*68.;
      float mask=smoothstep(-177.,-90.,x)*(1.-smoothstep(54.,114.,x));
      float skew=sin(y*1.1-x*.83)+sin(y*.82+x*1.3)+sin(y*2.17+x*.17);
      float wave=sin(x*7.92+y*.8+skew+sin(y*1.7-x*.57));
      float flash=pow(.5+.5*wave,6.)*(.33+.56*sin(x*.73+y*3.43+skew));
      flash+=.10*sin(13.1*x+y*3.41+sin(x*.67+y*1.22));
      float shadow=1.-smoothstep(.6,2.7,abs(x));
      shadow+=1.-smoothstep(2.4,5.1,abs(x-8.));
      shadow+=1.-smoothstep(10.8,12.3,abs(x-24.));
      float bank=1.-smoothstep(.1,5.+1.3*sin(x*.7),min(y,68.-y)+wave*.32);
      float shine=flash*(1.-smoothstep(12.,41.,abs(x)));
      vec3 water=mix(vec3(.055,.17,.185),vec3(.16,.29,.32),smoothstep(4.,65.,abs(x)));
      water+=vec3(.074,.09,.11)*shine;
      diffuseColor=vec4(water*(1.-.54*max(shadow,bank)),.89*mask);`);
  };
  const mesh=new THREE.Mesh(g,m);mesh.name='成功橋・橋蔭及岸線倒影';
  group(...canal(46)).add(mesh);
}

function bridge(kit){
  const {panel,beam,P,tree}=kit;
  // The brackets on the reverse of the lower road signs are seen from
  // above the turn (July 2026, OhEyTVkwxvY3FBILYN23Kg, UmQ6hBh88MsV0LBh3punOQ).
  for(const [s,r] of [[-22,-2.38],[-10,-3.41],[-6,-9.3]]){
    panel(canal(s-.43,r+.052),canal(s+.43,r+.052),2.23,1.04,.026,0x939994);
    for(const y of [1.96,2.52])
      panel(canal(s-.32,r+.087),canal(s+.32,r+.087),y,.047,.052,0x707d7b);
    post(kit,canal(s,r+.102),1.63,2.63,.039,steel);
  }
  const south=(s,r)=>second(second.lengthM+s,r);
  // Flush access covers on the lower quay asphalt. The painted shapes
  // suggest the colourful concrete wall without reproducing its artwork.
  for(const [d,r] of [[-16.9,-12.6],[-13.3,-22.2],[-14,-49.7]]){
    const p=south(d,r);
    post(kit,p,.047,.073,.37,shade);
    post(kit,p,.067,.081,.308,0x7a7a72);
    for(const s of [-.12,0,.12])panel(south(d+s,r-.16),south(d+s,r+.16),.083,.009,.023,shade);
  }
  for(const [j,c] of [0x428998,0x4f6896,0xc76151,0xe8ae51,0x699b78,0x446a95].entries()){
    const d=-15+j*1.12;
    const h=[.26,.61+.18*Math.sin(j),.37,.75-.13*Math.sin(2*j)];
    for(let k=0;k<3;k++)
      beam(P(south(d+k*.28,-1.452),h[k]),P(south(d+(k+1)*.28,-1.452),h[k+1]),.055,c);
  }
  // Existing mesh fence ends over the south coping. Continue the lower
  // revetment to the water's edge. Recessed joints follow the two mapped
  // shore angles independently rather than extending the bridge rail.
  for(const [a,b,dir] of [[[950,1393],[1723,1108],1],[[941,1320],[1696,1052],-1]]){
    const wall=frame(a,b),p=(d,r=0)=>wall(wall.along(...canal(40,d)),dir*r);
    for(const [lo,hi] of [[-166,-6],[38,122]]){
      panel(p(lo),p(hi),.23,.43,.38,0x77786e);
      panel(p(lo),p(hi),.46,.094,.48,0xb3ada0);
      panel(p(lo,-.194),p(hi,-.194),.097,.16,.036,0x4f6159);
      for(let i=lo+.64;i<hi;i+=6.8){
        panel(p(i-.074,-.17),p(i+.074,-.17),.28,.4,.13,0x676c66);
        if(i<-12&&dir===-1)tree(...p(i+1.4,1.43),.23+.048*Math.sin(i),1.7,.41,.5,true);
      }
    }
  }
  const length=canal.lengthM;
  // Short of the two approach walls: a continuous fascia and bearings
  // sit below the pedestrian deck. Keep clear of the separate rail span.
  for(const r of [-1.38,1.38]){
    panel(canal(.5,r),canal(length-.5,r),.71,.38,.19,0x6b7979);
    panel(canal(.5,r),canal(length-.5,r),.53,.064,.24,shade);
  }
  for(const d of [1.2,length*.5,length-1.2]){
    panel(canal(d,-1.48),canal(d,1.48),.48,.29,1.17,0x7f8480);
    for(const r of [-.87,.87])post(kit,canal(d,r),.008,.45,.46,0x656f69);
  }
  // Keep the white tubular handrail visible. Dark shoes and transverse
  // collars sit on its existing 2.25 m post grid, outside the clear tread.
  const bays=Math.ceil(length/2.25);
  for(let i=0;i<=bays;i+=3)for(const r of [-1.31,1.31]){
    const s=i*length/bays;
    for(const h of [.085,1.065])
      beam(P(canal(s-.054,r),h+bridgeLevel),P(canal(s+.054,r),h+bridgeLevel),.049,steel);
    post(kit,canal(s,r),bridgeLevel+.09,bridgeLevel+.19,.052,0x768888);
  }
  crossingLight(kit);
}

// _B9b9x3HQIwM-EcyCsJOYw, June 2026. Details on the track-facing wall
// and the existing service gallery are estimates, not new footprints.
function works(kit){
  const {tree,beam,panel,P}=kit;
  const wall=frame([1316.6,1100.4],[1322.2,1115.8]);
  for(const y of [.28,2.93])panel(wall(0,-.067),wall(wall.lengthM,-.067),y,.18,.16,0x455049);
  for(let i=0;i<=6;i++){
    const s=i*wall.lengthM/6;
    panel(wall(s-.064,-.07),wall(s+.064,-.07),1.56,2.98,.15,0x829285);
    if(i===6)continue;
    for(let j=1;j<8;j++){
      const k=s+j*.34;
      panel(wall(k-.02,-.032),wall(k+.02,-.032),1.58,2.48,.05,0x57665b);
    }
    if(i===2||i===4){
      panel(wall(s+.4,-.084),wall(s+2.36,-.084),2.24,.9,.08,shade);
      for(let l=0;l<6;l++)
        panel(wall(s+.4,-.15),wall(s+2.36,-.15),1.84+l*.15,.049,.088,steel);
    }
  }
  for(const s of [21,28,35,42,49,56]){
    for(const r of [-35.6,-29.2]){
      beam(P(north(s,r),2.6),P(north(s+2.2,r),5.09),.091,shade);
      beam(P(north(s+7,r),2.6),P(north(s+4.8,r),5.09),.091,shade);
    }
    panel(north(s,-36.1),north(s,-28.7),4.91,.23,.29,steel);
  }
  for(const r of [-34.94,-33.94,-32.54,-31.63,-30.4]){
    beam(P(north(21,r),5.98),P(north(63,r),5.98),.33,r===-31.63?0x9d8058:0xb5b7aa);
    for(const s of [21.3,34.2,45,56])beam(P(north(s,r),5.98),P(north(s+.22,r),5.98),.377,0x757f78);
  }
  // Dense, uneven shrub crowns between fence and greenway. Maintain
  // the break at the paved crossing and a clear view to both platforms.
  for(const [a,b] of [[5,68],[82,111]]){
    for(let s=a;s<b;s+=1.71+.35*Math.sin(s)){
      const h=.17+.058*Math.cos(2.39*s);
      tree(...north(s,-3.61+.2*Math.cos(s)),h,1.52,.48+.12*Math.sin(s),.5,true);
    }
  }
  // River-side and rail-side treelines belong to different corners.
  for(const s of [6,16,27,45,52,60,76,87,99]){
    const p=north(s,37.88+.43*Math.sin(s));
    tree(...p,1.09+.11*Math.sin(s),1.36);
    post(kit,p,.045,2.71,.154,0x766451);
  }
}

// C6 location and side platforms: krtc.com.tw/KLRT/station_map,
// 1f0a536e2c22481d8084c20cbe8391c3. Keep the turn east at the southern
// crossing and the return south along the curb free of street furniture.
function station(kit){
  const {panel,P,group}=kit;
  // Inset rubber flangeways on both tracks, respecting the actual track
  // tangents in chenggong-c6. Existing rail heads sit at .126.
  for(const [a,b] of [[[1306.6,1036.1],[1334.7,1114.4]],[[1311.1,1034.7],[1301,1007.1]]]){
    const rail=frame(a,b);
    for(const r of [-.7175,.7175]){
      panel(rail(-2.1,r),rail(2.1,r),.082,.013,.19,0x424a49);
      for(const side of [-1,1])
        panel(rail(-2.1,r+side*.143),rail(2.1,r+side*.143),.081,.012,.068,0xa8a8a0);
    }
  }
  // South corner, Sv3zxmVKNmz1r-YJSlzvhg (June 2026). Clip the
  // painted curb and close the missing ends of the yellow rope runs.
  for(const [a,b] of [[62,68],[81,111]]){
    post(kit,north(b,2.34),.08,.79,.033,steel);
    for(let d=a;d<=b;d+=3)post(kit,north(d,2.34),.15,.78,.038,amber);
  }
  for(const [a,b] of [[83.2,113.3],[119.3,130.5]]){
    panel(north(a,15.95),north(b,15.95),.1,.084,.13,0xbb5143);
    panel(north(a,15.82),north(b,15.82),.096,.091,.14,0xbfbeb1);
  }
  // Facing ends of the two landings: warning pavements and dark seams
  // at the limits of the crossing. Do not extend over the track slots.
  for(const r of [3.82,11.98]){
    panel(north(130.44,r),north(133.77,r),.089,.016,.46,0xc5a963);
    for(let s=130.5;s<133.79;s+=.28)
      panel(north(s,r-.23),north(s,r+.23),.098,.008,.016,0x826f4c);
  }
  for(const s of [130.17,134.02]){
    for(const [a,b] of [[3.28,4.88],[6.66,9.54],[11.3,11.79]]){
      panel(north(s,a),north(s,b),.089,.014,.10,ivory);
    }
  }
  let signMaterial;
  for(const r of [3.68,13.72]){
    // Small service cabinets beside the landing, and a reader on the
    // platform above the handrail. Maintain a clear 1.58 m ramp.
    const d=r<7?-1:1;
    panel(north(136.84,r+1.49*d),north(137.67,r+1.49*d),.73,1.28,.58,0x9faaa4);
    for(const y of [.14,1.37])
      panel(north(136.79,r+1.49*d),north(137.72,r+1.49*d),y,.09,.66,shade);
    const q=north(147.9,r+.71*d);
    post(kit,q,.32,1.29,.093,steel);
    panel(north(147.8,r+.71*d),north(148,r+.71*d),1.25,.46,.245,0x454c4d);
    panel(north(147.773,r+.64*d),north(147.773,r+.78*d),1.29,.11,.04,0x7bac97);
    for(let i=0;i<5;i++)
      panel(north(136.95+i*.114,r+1.19*d),north(137.02+i*.114,r+1.19*d),1.13,.17,.027,0x697472);
    // Station identifier, sized for the approach rather than an overlay.
    const a=r+1.05*d;
    post(kit,north(142,a),.08,3.28,.074,shade);
    panel(north(141.99,a-.35),north(141.99,a+.35),2.63,1.41,.114,0x155043);
    if(group&&typeof document!=='undefined'){
      if(!signMaterial){
        const c=document.createElement('canvas');c.width=192;c.height=384;
        const ctx=c.getContext('2d');
        ctx.fillStyle='#146450';ctx.fillRect(0,0,192,384);
        ctx.fillStyle='#e6f0e9';ctx.beginPath();ctx.arc(96,76,54,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#184d48';ctx.textAlign='center';ctx.font='bold 56px sans-serif';ctx.fillText('C6',96,94);
        ctx.fillStyle='white';ctx.font='bold 48px sans-serif';
        [...'經貿園區'].forEach((ch,j)=>ctx.fillText(ch,96,190+54*j));
        const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;
        signMaterial=new THREE.MeshBasicMaterial({map:tex});
        signMaterial.addEventListener('dispose',()=>tex.dispose());
      }
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(.67,1.37),signMaterial);
      sign.position.copy(P(north(141.92,a),2.63));
      sign.rotation.y=Math.atan2(far[0]-north(north.lengthM)[0],far[1]-north(north.lengthM)[1]);
      sign.name='經貿園區站・南側站牌';
      group(...q).add(sign);
    }
  }
}

export function c6Crossroads(kit){
  const {nearby,key}=kit;
  if(!nearby.has(key(...bank))&&!nearby.has(key(...far)))return;
  bridge(kit);
  works(kit);
  station(kit);
}
