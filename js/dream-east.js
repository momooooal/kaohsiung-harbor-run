// East side of Chenggong 2nd Rd. Relative dimensions in scene metres.
// Keep the existing mall, shelters, street trees, Taisugar halls and gates.
// July '26 Shidai crossing and June '26 yard references in chenggong-south;
// plaza context: taiwanquest.com/ghost-month-in-taiwan/ (older, fixtures only).
// Entrance / west elevation: taisugar.com.tw/chinese/CP2.aspx?n=10007,
// taisugar.com.tw/upload/RelPic/CP2/19/637908133877024524.jpg
import {first,second,frame} from './chenggong-path.js';
import {mallStreetCorner} from './dream-mall-west.js';
import {logisticsFootprint as ring} from '../data/chenggong-south.js';

const east=(s,r)=>s<first.lengthM?first(s,r):second(s-first.lengthM,r);
const silver=0xb5bdba, shade=0x303e43, ivory=0xe1e3d8, glass=0x253e4b;
const vertex=([x,z],y)=>[x,y,z];

// Batch thin sheets into one coloured mesh per location.
function shell(group,origin){
  const coords=[],colors=[],c=new THREE.Color();
  function face(a,b,d,e,color){
    c.setHex(color).convertSRGBToLinear();
    for(const v of [a,b,d,a,d,e]){
      coords.push(...v);colors.push(c.r,c.g,c.b);
    }
  }
  function finish(){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    group(...origin).add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  }
  return {face,finish};
}

function nameplate({group,P},axis,s,r,y,w,h,zh,en=''){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=Math.round(768*h/w);
  const c=canvas.getContext('2d'),H=canvas.height;
  c.fillStyle='#bfc3bf';c.fillRect(0,0,768,H);
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#223a52';
  c.font='bold '+Math.round(H*(en ? .53 : .72))+'px "Noto Sans TC",sans-serif';
  c.fillText(zh,384,H*(en ? .40 : .53),739);
  if(en){c.font='bold '+Math.round(H*.18)+'px sans-serif';c.fillText(en,384,H*.81,726);}
  const map=new THREE.CanvasTexture(canvas);
  map.encoding=THREE.sRGBEncoding;
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));
  plaque.position.copy(P(axis(s,r),y));
  plaque.lookAt(P(axis(s,r+Math.sign(r)),y));
  group(...axis(s,r)).add(plaque);
}

function storefront(kit){
  const {panel,beam,P,group}=kit;
  const {south,north}=mallStreetCorner;
  const west=frame(south,north),front=frame(north,[1651,1658.1]);
  const {face,finish}=shell(group,north);
  // Recessed entries, paired handrails following each existing stair flight.
  for(const [l,r] of [[.05,.103],[.37,.416],[.691,.736],[.91,.955]]){
    const a=l*west.lengthM,b=r*west.lengthM;
    for(const x of [a+.15,b-.15]){
      for(const [d,h] of [[-9.65,.29],[-8.19,.76],[-6.63,1.39],[-3.64,1.39]]){
        beam(P(west(x,d),h),P(west(x,d),h+.94),.039,silver);
      }
      for(const h of [.52,.94]){
        beam(P(west(x,-9.65),.29+h),P(west(x,-6.63),1.39+h),.046,silver);
        beam(P(west(x,-6.63),1.39+h),P(west(x,-3.64),1.39+h),.046,silver);
      }
    }
    panel(west(a-.71,-2.53),west(b+.71,-2.53),5.5,.16,4.94,silver);
    for(const x of [a,b]){
      beam(P(west(x,-.4),7.31),P(west(x,-4.86),5.52),.064,shade);
    }
  }
  // Hanging campaign panels on the northern return. Abstract colour fields
  // stand in for changing commercial artwork without reproducing an ad.
  const ink=[0x4f7895,0xc7894e,0x396568,0xbd6752];
  for(let i=0;i<4;i++){
    const a=3.9+5.56*i,b=a+5.05;
    const v=(x,h)=>vertex(front(a+x*5.05,-.89-.1*Math.sin(x*Math.PI)),h);
    for(const y of [14.9,32.7])beam(P(front(a-.25,-.89),y),P(front(b+.25,-.89),y),.085,shade);
    for(let k=0;k<8;k++){
      const l=k/8,r=l+.125;
      const band=x=>24.6-3.3*Math.sin((i+x)*1.66);
      const h=band(l),g=band(r);
      face(v(l,14.9),v(r,14.9),v(r,g),v(l,h),ink[i]);
      face(v(l,h),v(r,g),v(r,g+.76),v(l,h+.76),0xf8e5c1);
      face(v(l,h+.76),v(r,g+.76),v(r,32.7),v(l,32.7),ink[(i+1)%4]);
    }
  }
  for(const [a,b] of [[1,20],[23,39],[51,58]]){
    panel(front(a,-2.1),front(b,-2.1),5.4,.18,4.1,0x81989a);
    panel(front(a,-4.14),front(b,-4.14),5.41,.36,.16,ivory);
    for(let x=a+.5;x<b;x+=3.5){
      beam(P(front(x,-.36),7.49),P(front(x,-4.05),5.49),.047,silver);
      panel(front(x,-.39),front(x+.108,-.39),3.44,4.06,.16,shade);
    }
  }
  // Sloping white blades and point lights on the forecourt lamp poles.
  for(const [x,z] of [east(-44,43),east(-78,40.2),east(-112,39.2)]){
    beam(P([x,z],.08),P([x,z],7.46),.085,0x919b9b);
    const ray=(i,r,h)=>[x+r*Math.cos(i),h,z+r*Math.sin(i)];
    for(let k=0;k<4;k++){
      const a=Math.PI*k*.5+.23;
      const p=ray(a,1.96,5.92),q=ray(a+.56,1.76,5.24);
      face(ray(a,.12,6.36),p,q,ray(a+.56,.16,5.72),k%2?0xeee6cd:0xeca955);
      beam(P([x,z],7.42),new THREE.Vector3(...p),.024,shade);
      beam(new THREE.Vector3(...p),new THREE.Vector3(p[0],5.71,p[2]),.118,ivory);
    }
  }
  finish();
  const bus=frame([1558.45,1635.80],[1564.05,1651.30]);
  for(const [x,b,d] of [[4.5,8.62,-.72],[10.62,12.47,-.71]]){
    panel(bus(x,d+.17),bus(b,d+.17),1.35,1.76,.06,ivory);
    panel(bus(x,d+.21),bus(b,d+.21),2.11,.24,.04,0x305576);
    for(let i=0;i<4;i++)panel(bus(x+.12,d+.21),bus(b-.18,d+.21),.89+i*.24,.059,.04,i%2?0x988774:0x438477);
  }
}

// Wide hanging arcs of the date palm, around the existing trunk.
function palmCrown({face},[x,z],y){
  const colors=[0x41552e,0x516c37,0x394f32,0x6c8041,0x48613a];
  for(let i=0;i<33;i++){
    const a=i*2.39996,r=3.03+.55*Math.sin(i*4.32),lift=(i%5)*.74;
    const leaf=(t,k)=>{
      const w=k*.46*(Math.sin(Math.PI*t)**.69);
      return [x+r*t*Math.cos(a)+w*Math.sin(a),
        y+(2.95+lift)*t-4.66*t*t-Math.abs(w)*.72,
        z+r*t*Math.sin(a)-w*Math.cos(a)];
    };
    for(let j=0;j<6;j++)for(const k of [-1,1]){
      const t=j/6,u=(j+1)/6;
      face(leaf(t,0),leaf(u,0),leaf(t+(u-t)*.93,k),leaf(t,k),colors[(i+k+5)%5]);
    }
  }
}

function pavilion({group,beam,P,panel}){
  const mesh=shell(group,east(32,43));
  palmCrown(mesh,east(48,42),5.93);
  // Three adjoining peaked awnings. Follow existing eaves and leave
  // the forecourt outside the tent accessible to the retractable gate.
  for(const [a,b] of [[16,27],[27,38],[38,48]]){
    panel(east(a,43.05),east(b,43.05),3.45,.13,.19,0xccc9be);
    for(let i=0;i<12;i++){
      const l=a+(b-a)*i/12,r=a+(b-a)*(i+1)/12,m=(l+r)/2;
      const p=(s,h)=>vertex(east(s,43),h);
      for(const x of [l,r])mesh.face(p(x,3.48),p(m,3.48),p(m,3.10),p(x,3.23),0xece9e1);
    }
    for(let i=0;i<4;i++){
      const l=a+(b-a)*i/4,r=a+(b-a)*(i+1)/4;
      panel(east(l+.06,43.48),east(r-.06,43.48),1.57,2.83,.08,i===2?0x292727:0x573635);
      panel(east(l,43.31),east(r,43.31),3.02,.26,.24,0x36252a);
      beam(P(east(l,43.23),.11),P(east(l,43.23),3.46),.059,0x75736e);
    }
    for(const k of [-1,1])beam(P(east((a+b)/2,48),5.187),P(east(k===-1?a:b,43),3.49),.042,ivory);
    if(a===16||b===48){
      const s=a===16?a:b;
      panel(east(s,43.3),east(s,52.94),1.64,3.14,.12,0x48312f);
      for(const d of [43.28,45.64,48,50.36,52.72])beam(P(east(s,d),.1),P(east(s,d),3.44),.052,silver);
    }
  }
  mesh.finish();
  for(const x of [27.41,34.13]){
    panel(east(x,39.72),east(x,40.28),.82,1.4,.26,0xd8aa47);
    panel(east(x,39.68),east(x,40.32),1.57,.1,.31,shade);
  }
  for(const [a,b] of [[17,23.6],[35.4,42],[48.8,58],[70,74],[81,87]]){
    panel(east(a,39.55),east(b,39.55),.31,.47,1.21,0xb3aca1);
    panel(east(a+.12,39.55),east(b-.12,39.55),.6,.22,1.05,0x405b30);
  }
  const r=36.89;
  panel(east(49,r),east(50.48,r),1.04,1.86,.82,0x6d897d);
  panel(east(48.93,r),east(50.55,r),2.01,.1,.96,0x425d54);
  for(let i=0;i<5;i++)panel(east(49.17,r-.43),east(50.33,r-.43),.53+i*.106,.055,.058,0x384946);
}

function roadside(kit){
  const {panel,P,beam}=kit;
  // Return edges and sheltered pump islands. The long painted fascia
  // and its supports are provided by the greenway module.
  for(const x of [116,155]){
    panel(east(x,42.7),east(x,63.35),5.51,.81,.3,ivory);
    for(const h of [5.23,5.72])panel(east(x,42.7),east(x,63.35),h,.204,.35,0x2a6db1);
  }
  for(const s of [120,134,150]){
    panel(east(s,42.74),east(s,63.1),4.93,.42,.41,silver);
    for(const k of [-1,1]){
      const x=s+k*.71;
      panel(east(x-.28,47.5),east(x+.28,47.5),1.57,.26,.08,glass);
      const anchor=east(s+k*1.28,48);
      const hose=[[1.19,1.6],[1.44,1.43],[1.52,.68],[1.4,.48],[1.29,.56],[1.2,1.18]];
      for(let i=1;i<hose.length;i++){
        const tube=([dx,h])=>P(east(s+k*dx,47.9),h);
        beam(tube(hose[i-1]),tube(hose[i]),.038,0x1d272d);
      }
      beam(P(anchor,1.04),P(east(s+k*1.32,47.71),1.32),.055,k>0?0x469362:0xc85246);
      beam(P(east(s+k*1.61,47.34),.19),P(east(s+k*1.61,47.34),.92),.084,0xe2ad3c);
    }
  }
  for(let i=0;i<9;i++){
    const x=89+4.6*i;
    panel(east(x+1.74,61.86),east(x+1.86,61.86),2.1,3.16,.11,silver);
  }
  // Low masonry under the swath of established trees at the next block.
  for(const [a,b] of [[161,174],[184,193],[205,214],[303,312],[327,347],[365,386]]){
    panel(east(a,39.55),east(b,39.55),.28,.47,1.42,0x908e7d);
    panel(east(a+.12,39.55),east(b-.12,39.55),.69,.37,1.19,0x486134);
  }
}

function warehouse({panel,beam,P}){
  const flank=frame(ring[9],ring[10]);
  // Long, chalky south elevation: recessed vent slots, expansion joints,
  // a ribbed stair core and flashing above the industrial cladding.
  for(const i of [1,2,4,5,7,8,9]){
    const s=4.9*i;
    panel(flank(s,.45),flank(s+.46,.45),10.37,20.63,.61,0xc4c8c1);
  }
  for(const h of [1.13,11.83,16.38,20.63]){
    panel(flank(7.25,.31),flank(49,.31),h,h===20.63?.61:.15,.21,h===20.63?0xb5c1be:0x89918c);
  }
  for(const x of [14.9,29.5,42.9]){
    panel(flank(x,.34),flank(x+1.1,.34),11.21,17.42,.08,shade);
    for(const y of [4.1,7.43,10.76,14.09,17.42]){
      panel(flank(x-.08,.43),flank(x+1.18,.43),y,.46,.31,0xb3bab8);
    }
  }
  for(const y of [5.45,8.78,12.11,15.44]){
    panel(flank(1.18,3.38),flank(5.92,3.38),y,1.19,.09,0x4c595a);
    for(let i=0;i<4;i++)panel(flank(1.17,3.48),flank(5.95,3.48),y-.44+.25*i,.086,.16,silver);
  }
  // Highlight shifts across the curved glazing; retain the existing
  // projecting slab lines, grille at level two and external frame.
  const arc=j=>[1520.7+12.728*Math.cos(j*Math.PI/20),1338.9+12.728*Math.sin(j*Math.PI/20)];
  const palette=[0x264a4e,0x32585c,0x346464,0x38716f,0x457970,0x4e8885,0x649b93];
  for(let i=10;i<27;i++){
    const a=arc(i),b=arc(i+1);
    const tone=Math.max(0,Math.round(5-1.08*Math.abs(i-18)));
    for(const [u,v] of [[9.86,13.05],[13.76,17.14],[17.86,21.34],[22.06,30.33]]){
      panel(a,b,(u+v)/2,v-u,.017,palette[tone+(u>16?1:0)]);
      panel(a,b,u+.14,.24,.022,0x2b5254);
    }
  }
  // Delivery vehicles in the loading recesses, entirely inside the yard.
  for(const [s,offset] of [[222.4,0],[237,1.4],[295.3,-.42]]){
    const at=(x,r)=>east(s+x,r+offset);
    panel(at(0,93),at(0,99.22),2.23,2.54,2.53,0xd6d7cf);
    panel(at(0,91),at(0,93),1.35,1.78,2.35,ivory);
    panel(at(0,91.19),at(0,92.8),2.42,.47,2.3,silver);
    panel(at(-1.06,90.97),at(1.06,90.97),1.96,.75,.09,glass);
    panel(at(-1.08,90.92),at(1.08,90.92),.7,.41,.17,shade);
    for(const k of [-1,1]){
      panel(at(.83*k,90.89),at(.51*k,90.89),1,.19,.12,0xdac18a);
      for(const r of [92.13,97.62])beam(P(at(k,r),.57),P(at(k*1.24,r),.57),.472,0x30312f);
    }
  }
}

function gatehouse(kit){
  const {beam,panel,P,tree}=kit;
  const plinth=frame([1442.6,1304],[1494.5,1442.8]);
  for(const s of [14,93]){
    nameplate(kit,plinth,s+7.11,.82,1.97,7.78,1.31,'高雄成功物流園區','Kaohsiung Chenggong Logistics Park');
    for(const d of [-3.7,15.1])tree(...plinth(s+d,-1.55),.45,1.14);
  }
  const gate=frame([1474.2,1344.7],[1470.6,1334.7]);
  gateGlazing(kit,gate);
  nameplate(kit,gate,0,-5.948,5.16,11.82,.87,'台糖公司高雄分公司');
  for(const k of [-1,1]){
    panel(gate(7.93*k,-3.77),gate(7.93*k,3.64),.45,.76,.49,shade);
    for(let i=0;i<7;i++){
      const r=-3.71+i*1.03;
      beam(P(gate(8.2*k,r),.16),P(gate(8.2*k,r+.43),.76),.115,0xe6ae3d);
    }
    for(let i=0;i<3;i++){
      const x=8.04*k,r=5.87+i*3.14;
      beam(P(gate(x,r),.12),P(gate(x,r),.74),.54,0x9d7561);
      tree(...gate(x,r),.36,.84,.71);
    }
  }
}


// A bus within the painted stop pocket. Generic livery, no invented
// service number, timetable or claim that a vehicle will be present.
function waitingBus({beam,panel,P}){
  const curb=frame([1551.87,1623.26],[1568.46,1669.57]);
  const bay=(s,r=0)=>curb(19+s,1.46+r);
  const sea=0x12768a,navy=0x19425c,tyre=0x1f2428;
  for(const [y,h,d,c] of [[.47,.34,2.32,navy],[.97,.68,2.38,sea],[1.44,.26,2.38,ivory],[2.12,1.23,2.32,glass],[2.83,.27,2.34,ivory]]){
    panel(bay(0),bay(11.47),y,h,d,c);
  }
  panel(bay(3.86),bay(8.32),3.09,.29,1.76,silver);
  panel(bay(-.075,-1.02),bay(-.075,1.02),2.48,.39,.05,tyre);
  panel(bay(-.11,-.61),bay(-.11,.61),2.48,.05,.03,0xb88e43);
  panel(bay(-.06,-1.09),bay(-.06,1.09),1.82,.99,.07,glass);
  panel(bay(5.52,1.21),bay(9.56,1.21),.82,.15,.042,0x88bdb7);
  for(const k of [-1,1]){
    for(const s of [.015,1.61,3.18,4.67,6.32,7.89,9.51,11.45]){
      panel(bay(s-.042,k*1.163),bay(s+.042,k*1.163),2.14,1.22,.058,shade);
    }
    for(const s of [2.42,8.83]){
      beam(P(bay(s,k*1.08),.515),P(bay(s,k*1.254),.515),.47,tyre);
      beam(P(bay(s,k*1.241),.515),P(bay(s,k*1.281),.515),.249,0x969997);
    }
    panel(bay(-.036,k*.55),bay(-.036,k*1.01),.71,.183,.09,0xe1e3da);
    beam(P(bay(.05,k*1.07),2.74),P(bay(-.29,k*1.41),2.47),.039,shade);
    panel(bay(-.33,k*1.4),bay(-.21,k*1.4),2.32,.34,.14,shade);
  }
}

// June 2026 panorama Aek_MVslaDcbBISsr3HIJQ and Taisugar's entrance
// photograph show five front panes, faceted corners, and a pale overhang.
function gateGlazing(kit,gate){
  const {group,beam,P,panel}=kit;
  const {face,finish}=shell(group,gate(0,0));
  const heights=[.34,1.01,1.66,2.41,3.18,3.91,4.54];
  function xy(i,y){
    const t=(y-.34)/4.2;
    const half=5.04+.77*t;
    if(i===-1||i===6)return gate((i<0?-1:1)*(6.52+1.08*t),-4.93);
    return gate((i-2.5)*half/2.5,-5.65-.31*t);
  }
  const colors=[0x999d99,0x517c75,0x44675f,0x3c5556,0x4e605d,0x364846];
  const v=(i,h)=>vertex(xy(i,h),h);
  for(let i=-1;i<6;i++){
    for(let k=0;k<heights.length-1;k++){
      const h=heights[k],b=heights[k+1];
      face(v(i,h),v(i+1,h),v(i+1,b),v(i,b),colors[k]);
      if(k)beam(P(xy(i,h),h),P(xy(i+1,h),h),.046,silver);
      if(k===1){
        const left=xy(i,b),right=xy(i+1,b);
        const bottom=xy(i,h),end=xy(i+1,h);
        const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
        beam(P(middle(left,right),b),P(middle(bottom,end),h),.031,silver);
      }
    }
    beam(P(xy(i,.34),.34),P(xy(i,4.54),4.54),i===0||i===5 ? .13 : .069,i===0||i===5?ivory:silver);
  }
  beam(P(xy(6,.34),.34),P(xy(6,4.54),4.54),.069,silver);
  panel(gate(-3.48,-5.97),gate(3.48,-5.97),4.19,.58,.09,0x342f2c);
  for(const k of [-1,1]){
    const side=(s,y)=>vertex(gate((6.52+(y-.34)*1.08/4.2)*k,s),y);
    for(let i=0;i<5;i++){
      const l=-4.93+i*1.96,r=l+1.96;
      for(let j=0;j<heights.length-1;j++){
        const h=heights[j],t=heights[j+1];
        face(side(l,h),side(r,h),side(r,t),side(l,t),colors[j]);
        if(j)beam(new THREE.Vector3(...side(l,h)),new THREE.Vector3(...side(r,h)),.038,silver);
      }
      beam(new THREE.Vector3(...side(r,.34)),new THREE.Vector3(...side(r,4.54)),.061,silver);
    }
    panel(gate(k*7.32,-5.1),gate(k*7.32,5.16),5.11,.98,1.03,0xbcbdb7);
    panel(gate(k*7.36,-5.1),gate(k*7.36,5.16),4.61,.118,1.11,0xe5c460);
    // Control kiosks and striped islands on either side of the lanes.
    const island=gate(13.67*k,-1.41);
    beam(P(island,.07),P(island,1.14),.117,shade);
    panel(gate(13.67*k,-1.71),gate(13.67*k,-1.11),1.29,.75,.51,0xe0c58b);
    panel(gate(13.48*k,-1.74),gate(13.83*k,-1.74),1.38,.24,.09,glass);
    panel(gate(12.82*k,-3.01),gate(14.26*k,-3.01),.36,.58,.55,shade);
    for(let j=0;j<4;j++){
      const s=k*(12.89+.36*j);
      beam(P(gate(s,-3.3),.12),P(gate(s+.17,-3.3),.63),.074,0xebc260);
    }
  }
  finish();
}

function lobby({panel,P,beam}){
  // Projecting lobby's portal behind the raised circular frontage.
  const edge=(x,r)=>east(264+x,93.47+r);
  panel(edge(-4.3,-.12),edge(4.3,-.12),2.2,4.22,.18,glass);
  for(let i=-4;i<=4;i++)beam(P(edge(i,-.23),.14),P(edge(i,-.23),4.26),.058,silver);
  for(const h of [2.93,4.31])panel(edge(-4.3,-.32),edge(4.3,-.32),h,.147,.17,silver);
  panel(edge(-3.45,-1.56),edge(3.45,-1.56),3.48,.17,2.92,ivory);
  for(const x of [-3.16,3.16])beam(P(edge(x,-2.87),.28),P(edge(x,-2.87),3.42),.11,silver);
  for(let i=0;i<4;i++)panel(edge(-5,-3+i*.49),edge(5,-3+i*.49),.143+.083*i,.159,.51,0x989487);
  // A set-back services block peeks above the flat factory roof.
  panel(east(261,115),east(274.6,115),24.54,8.18,12.46,0xadaead);
  panel(east(261,115),east(274.6,115),28.67,.3,12.77,0xc3c5c2);
  for(let i=0;i<5;i++)panel(east(263,108.67),east(273,108.67),22.24+i*1.22,.74,.24,0x82938f);
}

export function dreamEast(kit){
  const visible=(x,z)=>kit.nearby.has(kit.key(x,z));
  if(visible(...mallStreetCorner.north)){storefront(kit);waitingBus(kit);}
  if(visible(...east(32,43)))pavilion(kit);
  if(visible(...east(126,51)))roadside(kit);
  if(visible(...ring[6])){warehouse(kit);lobby(kit);}
  if(visible(1474,1345))gatehouse(kit);
}
