import {drawGroves} from './heart-park-canopy.js?v=central27b';
import {parkedVehicles,wayfinding} from './harbor-south-details.js?v=bay26';
// Central 52, east / south metres. Scenery only, separate from route positions.
// The four rings and glass drum follow the two Hedong road views (June 2026
// looking west, April 2024 looking NW) and Kaohsiung Travel photo 20661.
// https://khh.travel/en/attractions/detail/499
// https://takao.kcg.gov.tw/article/26
// Sculpture silhouette, heights and street furniture positions are estimates.
function frame([x,z],[u,v]){
  const n=Math.hypot(u-x,v-z),dx=(u-x)/n,dz=(v-z)/n;
  const at=(d,s=0)=>[x+d*dx-s*dz,z+d*dz+s*dx];
  at.span=n;
  return at;
}

function aoTower({P,panel,beam,group}){
  const center=[30.85,-1504];
  const angle=Math.PI*2,at=frame(center,[31.85,-1505]);
  const polar=(r,t)=>at(r*Math.cos(t),r*Math.sin(t));
  const pos=[],rgb=[],ink=new THREE.Color();
  // One mesh for the circular curtain walls, layered cornices, fin and neck
  // profiles. Positive u looks northeast up the axis of Minsheng Rd.
  const p=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z];};
  function quad(a,b,c,d,tint){
    ink.setHex(tint).convertSRGBToLinear();
    for(const q of [a,b,d,b,c,d]){pos.push(...q);rgb.push(ink.r,ink.g,ink.b);}
  }
  const profile=(levels,n,tints)=>{
    const ring=([h,u,v,w,d],i)=>p(u+w*Math.cos(i*angle/n),v+d*Math.sin(i*angle/n),h);
    for(let j=1;j<levels.length;j++){
      const a=levels[j-1],b=levels[j];
      for(let i=0;i<n;i++)quad(ring(a,i),ring(b,i),ring(b,i+1),ring(a,i+1),tints[(j+i*7)%tints.length]);
    }
  };
  const drum=(lo,hi,r,q,color)=>profile([[lo,0,0,r,r],[hi,0,0,q,q]],48,[color]);
  drum(.03,5.3,3.77,3.77,0x236d68);
  drum(.05,.34,3.86,3.86,0x435c54);
  drum(5.13,5.42,3.83,3.83,0x233939);
  drum(5.42,5.88,4.40,4.40,0xe3ded0);
  drum(5.42,5.39,4.40,3.70,0x877d73);
  drum(5.88,9.65,4.08,4.08,0x8dafb6);
  drum(9.44,9.70,4.28,4.28,0xebe7da);
  for(let j=0;j<4;j++){
    const r=4.42+j*.41,y=9.70+j*.54;
    drum(y-.08,y+.12,r-.28,r+.11,0x777b78);
    drum(y+.12,y+.46,r+.11,r+.28,0xe2dfd4);
  }
  drum(11.85,12.25,6,6,0xf8f6e8);
  drum(12.25,12.26,6,.01,0xceccbe);
  for(let j=0;j<24;j++){
    const a=angle*j/24,b=angle*(j+1)/24;
    const rib=(r,y,h,w,col)=>beam(P(polar(r,a),y),P(polar(r,a),h),w,col);
    rib(4.11,5.89,9.53,j%4?.038:.125,0xd7dbd6);
    rib(5.86,12.26,13.28,.075,0xeae6db);
    for(const h of [12.55,12.88,13.24])panel(polar(5.86,a),polar(5.86,b),h,.065,.065,0xcecfc7);
    if(j===2||j===3)continue;
    rib(3.78,.26,5.14,.042,0x243f3f);
    for(let k=0;k<2;k++){
      const y=.34+2.41*k;
      const l=polar(3.825,a),r=polar(3.825,b);
      beam(P(l,y),P(r,y+2.41),.038,0x7ba59f);
      beam(P(r,y),P(l,y+2.41),.038,0x536f66);
    }
  }
  for(const h of [3.45,4.14]){
    panel([34.68,-1505.42],[34.68,-1502.58],h,.18,.68,0x252827);
  }
  panel([34.79,-1505.25],[34.79,-1502.75],1.85,3.18,.17,0x273d3a);
  panel([34.89,-1505.41],[34.89,-1502.59],3.82,.62,.18,0x363c39);
  // The dragon head looks back over the curved fish body, with a separate
  // upturned tail, paired spread fins and dark silver facets in daylight.
  const metal=[0x766f65,0x81796e,0x605f5e,0x948d80,0x747575];
  const light=[0x89877f,0xada696,0x81827b];
  profile([[12.23,0,0,4.05,3.58],[13.42,.1,0,3.78,3.22],[14.14,.05,0,2.85,2.73],
    [15.09,.48,0,2.62,2.3],[16.8,.78,0,2.0,1.91],[18.26,.23,0,1.84,1.60],
    [19.72,-.45,0,1.53,1.46],[21.06,-.56,0,1.26,1.28],[22.46,-.28,0,1.28,1.01],
    [23.24,.17,0,1.27,.99],[23.92,.68,0,.72,.49],[24.04,.7,0,.04,.03]],19,metal);
  profile([[22.2,.42,0,.65,.65],[23.32,1.15,0,.96,.82],[24.47,2.06,0,.80,.66],
    [24.97,2.42,0,.46,.4],[25.12,2.46,0,.09,.09]],12,metal);
  profile([[21.74,.56,0,.52,.56],[22.37,1.24,0,.63,.53],[23.29,2.19,0,.53,.46],
    [23.51,2.36,0,.02,.02]],10,light);
  profile([[13.26,-1.45,0,1.62,1.38],[15.34,-2.13,0,1.01,1.23],[16.14,-2.59,0,1.02,1.45],
    [17.21,-3.68,0,.68,1.28],[18.08,-4.26,0,.02,.04]],13,metal);
  const whisker=(chain,r,color)=>{
    for(let i=1;i<chain.length;i++){
      const q=([u,v,h])=>P(at(u,v),h);
      beam(q(chain[i-1]),q(chain[i]),r*(1.2-i/chain.length),color);
    }
  };
  for(const s of [-1,1]){
    profile([[16.8,-.32,1.47*s,.8,.42],[18.16,-1.54,1.97*s,1.38,.56],
      [19.32,-2.55,2.45*s,.88,.37],[20.18,-3.62,2.66*s,.03,.04]],10,metal);
    whisker([[.32,s,23.22],[-.87,1.42*s,23.79],[-1.66,1.66*s,24.71],[-2.56,1.93*s,24.98]],.27,0xb4a48d);
    whisker([[2.22,.57*s,24.14],[1.08,1.48*s,23.41],[-1.28,1.85*s,22.8],[-2.62,1.70*s,22.94]],.11,0xc3b59d);
    for(let j=0;j<4;j++)whisker([[-.33,s,22.72-j*.48],[-1.68,1.58*s,22-j*.47],[-3.08-j*.11,1.08*s,21.72-j*.48]],.24,0x817d71);
    beam(P(at(.78,.84*s),23.35),P(at(.78,1.02*s),23.35),.17,0x302d2c);
    whisker([[1.14,.87*s,23.75],[.5,1.04*s,23.66],[.11,1.13*s,23.49]],.18,0xb29f86);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  const sculpture=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  sculpture.name='河東路・鰲躍龍翔';
  group(...center).add(sculpture);
}

// White catamaran, dark photovoltaic roof and open seating. A vessel on
// the water, not a boarding point. https://kcs.kcg.gov.tw/Content_List.aspx?n=FDB1179F6FCF9038
// https://www.kaohsiungsightseeing.com.tw/images/route/large/4.jpg
function loveBoat({P,panel,beam}){
  const at=frame([17,-1289],[30,-1200]),white=0xf4f1e5;
  const deck=(a,b,s,h,t,w,color)=>panel(at(a,s),at(b,s),h,t,w,color);
  const link=(a,b,r,c)=>beam(P(at(a[0],a[1]),a[2]),P(at(b[0],b[1]),b[2]),r,c);
  deck(-6.38,6.04,0,.52,.24,3.78,white);
  deck(-6.4,6.06,0,.41,.11,3.81,0x344145);
  deck(-5.5,5.43,0,.65,.018,3.5,0xb1a185);
  deck(-5.98,5.99,0,3.01,.14,3.79,white);
  for(let i=0;i<10;i++)for(let k=0;k<3;k++){
    const d=i*1.16-5.74;
    deck(d,d+1.08,(k-1)*1.2,3.10,.04,1.14,0x33445b);
  }
  for(const side of [-1,1]){
    const s=1.44*side;
    deck(-6.20,5.63,s,.18,.38,.71,0xc75e3f);
    link([5.55,s,.21],[6.1,s,.44],.29,white);
    for(const d of [-5.38,5.38]){
      const dir=Math.sign(d);
      link([d,s,.63],[d-dir*.92,s,2.52],.14,white);
      link([d-dir*.92,s,2.52],[d-dir*1.56,s,2.99],.14,white);
    }
    for(const d of [-3.75,-1.7,1.48,3.27])link([d,s,.62],[d,s,2.95],.039,0x465a61);
    for(let i=0;i<7;i++){
      const d=i*.94-3.2,c=i===0||i===6?0xd57e47:0x297c9b;
      deck(d,d+.55,s*.68,1.03,.13,1.11,c);
      deck(d,d+.13,s*.68,1.27,.60,1.11,c);
      deck(d+.16,d+.28,s*.68,.84,.41,.84,0x9dacad);
    }
    for(const d of [-6,-4.5,-2,.5,3,5.7])link([d,1.75*side,.57],[d,1.75*side,1.24],.031,0xd8d6c8);
    link([-6,1.75*side,1.23],[5.7,1.75*side,1.23],.033,0xe9e7e0);
    for(let j=0;j<12;j++){
      const ring=t=>[4.5+.35*Math.cos(t*Math.PI/6),1.79*side,1.27+.35*Math.sin(t*Math.PI/6)];
      link(ring(j),ring(j+1),.079,j%3?0xea6b2f:white);
    }
  }
  deck(3.55,4.08,0,1.19,1.15,1.26,white);
  deck(3.55,3.86,0,1.8,.085,1.15,0x213642);
}

// Capped stone posts and dark hanging chains on the older reaches only.
// The timber promenade with stainless barriers starts separately at z=-1398.
// See the two-bank views in https://khh.travel/zh-tw/attractions/detail/232/
// and https://ceciliafang1103.pixnet.net/blog/posts/8231129919 .
function promenade({P,panel,beam,tree},crowns){
  const west=[[-42,-1203],[-49,-1266],[-62,-1349],[-67,-1385],[-77,-1435],[-84,-1470],[-95,-1507],[-109,-1550]];
  for(let i=1;i<west.length;i++){
    const at=frame(west[i-1],west[i]),len=at.span,n=Math.round(len/4.4);
    const wall=(r,h,t,w,c)=>panel(at(-.09,-r),at(len+.09,-r),h,t,w,c);
    wall(0,.07,.24,.48,0x978f80);
    wall(.64,.09,.08,.91,0x80915a);
    wall(2.74,.061,.018,3.31,0xb5ac99);
    for(let j=0;j<n;j++){
      const x=j*len/n,post=at(x,-1.01);
      beam(P(post,.06),P(post,.89),.152,0x8d8e85);
      beam(P(post,.8),P(post,.94),.212,0xc5c3b6);
      const mid=at(x+.5*len/n,-1.01),end=at(x+len/n,-1.01);
      beam(P(post,.72),P(mid,.37),.022,0x353c3e);
      beam(P(mid,.37),P(end,.72),.022,0x353c3e);
    }
    for(let d=4;d<len-4;d+=12.3)tree(...at(d,-7.35),1.14+.24*Math.sin(d),1.3);
  }
  // The east walkway already has a textured stone strip, chained bollards,
  // white lamp posts, tree pits and utilities in port-east-walk. Keep the
  // cross paths at z=-1323 and -1336 open. Add stone border bands, kerbs
  // and seats facing the river in the gaps between the mature trees.
  const walk=[[85,-1198.8],[76.7,-1288.9],[66.4,-1336.5],[54.9,-1389.8]];
  for(let i=1;i<walk.length;i++){
    const at=frame(walk[i-1],walk[i]);
    for(const side of [-1,1])panel(at(0,side*1.36),at(at.span,side*1.36),.072,.014,.19,0xb2a084);
    for(let d=1.35;d<at.span-.5;d+=3.62)
      panel(at(d,-1.25),at(d,1.25),.076,.008,.057,0x82796d);
    for(let d=7;d<at.span-6;d+=i===1?12.4:14.7){
      if(i===2&&d>28)continue;
      crowns.push([...at(d,4.78),5.9+.72*Math.sin(d)]);
      for(const r of [3.65,5.91])panel(at(d-1.53,r),at(d+1.53,r),.203,.135,.122,0xaca08e);
      panel(at(d-1.43,4.77),at(d+1.43,4.77),.22,.16,1.99,0x718545);
      for(const s of [-1,1])beam(P(at(d+s*.99,4.78),.27),P(at(d,4.78),2.27),.051,0x756146);
    }
    if(i===1){
      for(const d of [12.1,36.9,61.7]){
        const s=4.21;
        for(let j=0;j<4;j++)panel(at(d,s+j*.125),at(d+1.82,s+j*.125),.54,.09,.1,0x8e6442);
        for(const u of [d+.26,d+1.56])panel(at(u,s-.05),at(u,s+.43),.29,.42,.22,0x909488);
      }
    }
  }
}

// Outward views of the road from the bridge, across to Hexi Rd, and up two
// cross streets. Distinct projecting sills and the dark upper window bands
// on the shop corner are visible above/behind the existing traffic lights.
function approaches({P,panel,beam,tree}){
  const west=frame([-124,-1215],[-102,-1204]);
  const skyline=(a,b,s,y,h,w,c)=>panel(west(a,s),west(b,s),y,h,w,c);
  skyline(-2,21,-9.52,16.06,32,15.84,0xc9cec6);
  for(let j=0;j<9;j++){
    const y=4.77+3.20*j;
    skyline(-2.12,21.12,-1.56,y,1.92,.24,0x538580);
    skyline(-2.24,21.24,-1.4,y-.95,.34,.57,0xdaddcf);
    for(const d of [1,7.4,14,19.2])skyline(d,d+.33,-1.42,y,.1+1.92,.34,0xe9e5d9);
  }
  const front=frame([104,-1204],[137,-1205]);
  const wall=(d,l,s,y,h,w,c)=>panel(front(d,s),front(l,s),y,h,w,c);
  wall(0,33,-8.2,7.03,14.01,14.9,0xb1aa94);
  wall(0,33,-.77,2.05,3.82,.16,0x465856);
  wall(0,33,.64,4.09,.31,3.31,0xe3d4b9);
  for(let i=0;i<7;i++){
    const d=i*4.7;
    wall(d,d+.49,1.93,2,3.95,.47,0xb9aa99);
    wall(d+.55,d+4.51,-.62,1.58,2.64,.10,0x4d5956);
    wall(d+.58,d+4.47,-.51,2.56,.081,.13,0xbfb8a8);
    wall(d+2.38,d+2.45,-.48,1.56,2.72,.14,0xc2bfb1);
    wall(d+.08,d+4.57,1.97,4.57,.93,.28,[0x534a43,0x9f573b,0x596d65][i%3]);
    for(const y of [6.49,9.78,12.83]){
      wall(d+.28,d+4.55,-.59,y,1.84,.28,0x343f42);
      wall(d+2.25,d+2.38,-.42,y,1.98,.14,0xdcceac);
      wall(d+.21,d+4.61,-.50,y-.96,.21,.57,y===6.49?0xe4ba47:0xcac3a7);
    }
  }
  for(const [a,b] of [[[92.5,-1256],[209.4,-1299.9]],[[85.5,-1332],[253.8,-1393.9]],[[72.1,-1415.3],[227.7,-1471]]]){
    const f=frame(a,b);
    for(const r of [-1,1]){
      panel(f(8,r*2.88),f(69,r*2.88),.06,.014,.109,0xe6dcc2);
      for(const d of [12,30,48,58]){
        const p=f(d,4.4*r);
        if(d===12||d===48)tree(...p,.93,1.17);
        else{
          beam(P(p,.055),P(p,5.76),.081,0x888f89);
          beam(P(p,5.61),P(f(d,2.90*r),6.08),.052,0x939c98);
          panel(f(d,2.42*r),f(d,3.04*r),6.08,.15,.31,0xc7ccc4);
        }
      }
    }
  }
}

// South arcade, June 2026 at No. 227. Reuse the four measured faces of
// hedong-shophouses. Doors, ceiling strips and fascia project from the glass
// or hang above the covered walk, leaving its actual position intact.
function coveredFront({P,panel,beam,tree}){
  const line=[[93.1,-1496.2],[113.7,-1503.6],[130.2,-1509.6],[154.8,-1518.4],[175.3,-1525.8]];
  for(let j=0;j<4;j++){
    const at=frame(line[j],line[j+1]);
    const wall=(a,b,r,y,h,t,c)=>panel(at(a,r),at(b,r),y,h,t,c);
    const n=j===1?3:4,span=at.span/n;
    for(let k=0;k<n;k++){
      const a=k*span,b=a+span,m=(a+b)/2;
      wall(m-.92,m+.92,1.71,3.44,.075,.24,0x726d62);
      wall(m-.84,m+.84,1.71,3.39,.04,.155,0xfffae2);
      wall(a+.39,b-.33,3.61,2.34,.073,.12,0xc2b99c);
      wall(a+.38,b-.32,3.56,1.26,.06,.054,0x8d9083);
      wall(a+.37,b-.32,3.59,.28,.19,.14,0x787567);
      wall(m+.17,m+.21,3.54,1.16,.34,.08,0xe7d5ac);
      if((j+k)%4===0){
        wall(a+.41,b-.35,3.32,1.62,2.86,.16,0x8a9491);
        for(let h=.28;h<2.88;h+=.19)wall(a+.41,b-.35,3.21,h,.036,.072,0x737975);
      }
      if(j<2){
        for(const h of [.64,1.18,1.72,2.26,2.8])wall(a+.095,a+.53,-.098,h,.045,.043,0x885746);
        wall(a+.34,a+.44,-.84,4.62,1.76,1.28,0xad6049);
      }
      wall(a+.34,b-.22,-.24,5.49,.065,.32,0xcfc5b0);
      if(k%2===0){
        wall(a+.6,a+1.67,-.28,7.16,.63,.56,0xd9d5c4);
        for(let i=0;i<5;i++)wall(a+.72,a+1.52,-.58,6.97+i*.09,.037,.05,0x797a72);
      }
    }
  }
  const front=frame(line[0],line[4]);
  for(const [i,h] of [[0,1.14],[22.5,1.04],[46,1.23],[65.8,.93],[86,1.11]]){
    tree(...front(i,-2.31),h,1.15);
    for(const s of [-1,1]){
      beam(P(front(i+.82*s,-2.31),.08),P(front(i,-2.31),2.05),.049,0x867456);
      beam(P(front(i+.12*s,-2.31),1.78),P(front(i+.12*s,-2.31),1.96),.067,0x413d39);
    }
  }
}

// The north and south carriageways and the parallel access street follow
// separate axes. Interrupt their verges on both sides of every cross street.
function boulevard({panel,tree,P,beam}){
  for(const [a,b] of [
    [[80,-1511.8],[178.9,-1547.2]],[[220.6,-1562.15],[349,-1608.0]],
    [[391,-1623.4],[532,-1674.5]],[[573,-1689.6],[648,-1717.45]],
    [[678,-1728.6],[714,-1742.5]]
  ]){
    const at=frame(a,b),len=at.span;
    const strip=(r,d0,d1,y,h,w,c)=>panel(at(d0,r),at(d1,r),y,h,w,c);
    // Median under the existing tree line. Far-side verge, access road,
    // staggered lamp arms and the north line of tall canopies.
    strip(-6.02,0,len,.075,.071,4.6,0x78894e);
    for(const r of [-3.75,-8.25])strip(r,0,len,.135,.15,.17,0xaaa499);
    strip(-19.66,0,len,.055,.017,5.5,0x71716a);
    strip(-16.01,0,len,.13,.15,.25,0xaea79b);
    strip(-22.25,0,len,.073,.018,.105,0xb55141);
    for(let d=3;d<len-1;d+=9.1){
      strip(-19.66,d,Math.min(len,d+3.28),.072,.014,.109,0xe7dfd2);
      if(Math.round((d-3)/9.1)%3!==1)tree(...at(d,-15.82),1.21+.13*Math.cos(d),1.39);
      if(d+8<len)strip(-15.71,d+.85,d+7.84,.41,.62,.97,0x566c3a);
    }
    for(let d=8;d<len-4;d+=30){
      const v=(r,h)=>P(at(d,r),h);
      beam(v(-4.02,.11),v(-4.02,7.46),.09,0x858e89);
      for(const s of [-1,1]){
        beam(v(-4.02,6.76),v(-4.02+s,7.51),.065,0x88958e);
        beam(v(-4.02+s,7.51),v(-4.02+2.6*s,7.70),.049,0x909b95);
        beam(v(-4.02+2.56*s,7.70),v(-4.02+3.3*s,7.69),.139,0xbcc3bc);
      }
    }
  }
  const west=frame([218.31,-1539.75],[365,-1591.68]);
  const east=frame([397,-1602.78],[545.93,-1657.73]);
  for(const at of [west,east]){
    const len=at.span;
    for(const [a,b] of (at===west?[[1,14],[30,len-6]]:[[1,len-7]])){
      panel(at(a,-7),at(b,-7),.052,.017,5.71,0x74736e);
      panel(at(a,-4.36),at(b,-4.36),.067,.011,.132,0xab4835);
      panel(at(a,-13.21),at(b,-13.21),.092,.09,5.42,0x809451);
      for(const r of [-10.36,-16])panel(at(a,r),at(b,r),.17,.22,.19,0xbabab0);
      for(let d=a+4;d<b;d+=13.62){
        tree(...at(d,-12.72+Math.cos(d)),1.16+.12*Math.sin(d),1.55);
        if(d+5.6<b){
          panel(at(d+.85,-10.96),at(d+5.6,-10.96),.4,.57,.83,0x657d3e);
          panel(at(d+.89,-10.96),at(d+5.56,-10.96),.727,.108,.76,0x77944e);
        }
      }
    }
    for(const side of [-1,1])panel(at(.24,1.53*side),at(len-.64,1.53*side),.068,.012,.53,0xc4b9a2);
    for(let d=3;d<len-1;d+=3.8)panel(at(d,-1.74),at(d,1.78),.081,.008,.053,0x9d9484);
    for(let d=at===west?55:6;d<len-4;d+=13.25){
      panel(at(d-1,-3.14),at(d+1,-3.14),.13,.135,1.37,0x8e8b75);
      tree(...at(d,-3.14),1+.18*Math.sin(d),1.22);
    }
  }
}

// Local frontages either side of Ziqiang 2nd Rd. Stand back from the
// parking entrance. Lower shutters and metal canopy at the western end,
// pale concrete, blue-grey glazing and red tile trim on the eastern side.
function shopRow({panel}){
  const at=frame([500,-1637.2],[545.6,-1652.6]);
  const wall=(a,b,r,y,h,w,c)=>panel(at(a,r),at(b,r),y,h,w,c);
  for(let i=0;i<8;i++){
    const a=.18+i*5.91,b=a+5.87;
    const c=[0xa2a898,0xb9b4a4,0x869c9c,0xb5a692][i%4];
    wall(a,b,-.69,3.26,.2,1.61,c);
    wall(a,b,-1.46,3.41,.39,.21,c);
    if([0,1,4,7].includes(i)){
      wall(a+.1,b-.1,-.17,1.61,2.99,.18,0x87908e);
      for(let h=.25;h<3;h+=.193)wall(a+.15,b-.15,-.3,h,.036,.046,0x636962);
    }else{
      wall(a+.23,b-.19,-.21,1.66,2.93,.2,0x46595c);
      for(let k=0;k<4;k++)wall(a+.4+1.69*k,a+.5+1.69*k,-.36,1.68,2.9,.1,0xbab19e);
    }
    for(let j=0;j<8;j++)wall(a+.05+j*.73,a+.11+j*.73,-.68,3.39,.06,1.42,0x817d74);
  }
  const far=frame([574.373,-1677.353],[649,-1703.54]);
  for(const [a,b,s] of [[25,39,10.16],[40,68,10.44],[70,84,10.78]]){
    for(let i=a+.67;i<b-1.66;i+=4.65){
      panel(far(i,s),far(i+1.85,s),2.94,.091,.23,0xd2bfa3);
      panel(far(i,s+2.32),far(i+1.9,s+2.32),1.54,1.89,.14,0x394e5f);
      panel(far(i,s+2.20),far(i+1.9,s+2.20),1.03,.086,.12,0xb8b3a8);
    }
  }
}

// Vehicles are representative only. Small groups beside the arcade and inside
// the two parking outlines keep the side-road openings and through walk clear.
function parking({P,beam,panel}){
  const dark=0x272e32,glass=0x394a50,steel=0x9cacae;
  const wheel=(at,d,r,y,radius,w)=>{
    const axle=(r0,c)=>beam(P(at(d,r-r0),y),P(at(d,r+r0),y),c[0],c[1]);
    axle(w,[radius,dark]);
    axle(w+.011,[radius*.53,steel]);
  };
  const front=frame([93.1,-1496.2],[175.3,-1525.8]);
  for(const [m,c] of [[5,0xa35142],[6.1,0x4f6a77],[8.6,0x414240],[33.2,0xd4d9ce],[34.4,0x544753],
    [58.9,0x536c73],[60,0xd2cdbc]]){
    const at=frame(front(m,-2.58),front(m+.32,-3.56));
    for(const d of [-.59,.59])wheel(at,d,0,.29,.219,.075);
    panel(at(-.67),at(.37),.38,.12,.35,dark);
    panel(at(-.79),at(.08),.59,.32,.46,c);
    panel(at(-.82),at(.01),.78,.12,.49,dark);
    panel(at(-.84),at(-.79),.65,.14,.26,0xc04425);
    beam(P(at(.58),.34),P(at(.34),.96),.117,c);
    beam(P(at(.34,-.34),1.02),P(at(.34,.34),1.02),.046,dark);
    beam(P(at(.32),1.03),P(at(.52),1.03),.11,0xece9d0);
    for(const side of [-1,1]){
      beam(P(at(.34,side*.21),1.04),P(at(.35,side*.29),1.27),.013,dark);
      beam(P(at(.35,side*.29),1.27),P(at(.38,side*.29),1.27),.056,dark);
    }
  }
  for(const [a,b,cars] of [
    [[288.3,-1562.8],[312.2,-1571.3],[[2,0xd2d4ce],[4.73,0x384c5c],[17.6,0xc7b7ac],[20.33,0x486374]]],
    [[416.3,-1608.2],[443.2,-1617.6],[[3,0x565b60],[8.3,0xebe9db],[19,0x973e39]]]
  ]){
    const lot=frame(a,b);
    for(const [m,c] of cars){
      const at=frame(lot(m,3.23),lot(m,2.23));
      for(const r of [-.79,.79])for(const d of [-1.32,1.29])wheel(at,d,r,.37,.318,.133);
      panel(at(-2.17),at(2.08),.65,.65,1.79,c);
      panel(at(-1.69),at(1.22),1.145,.57,1.65,glass);
      panel(at(-1.53),at(.92),1.47,.127,1.60,c);
      panel(at(-.36),at(-.26),1.17,.58,1.67,dark);
      panel(at(-2.19),at(2.12),.41,.11,1.79,0x41494d);
      for(const r of [-.65,.65]){
        panel(at(2.06,r),at(2.125,r),.74,.14,.39,0xe1e1cd);
        panel(at(-2.21,r),at(-2.17,r),.75,.16,.42,0xb83e2d);
        beam(P(at(1.17,r),.93),P(at(.85,r),1.47),.06,c);
      }
    }
  }
}

export function centralRiverDetail(kit){
  const present=(x,z)=>kit.nearby.has(kit.key(x,z));
  if(present(31,-1504))aoTower(kit);
  if(present(17,-1289))loveBoat(kit);
  // Only add crowns to the existing mapped trunks; no new trunks on the
  // bridge landing or timber deck. Collect while drawing the two banks.
  const crowns=[];
  const planted={...kit,tree(x,z,k,w){
    kit.tree(x,z,k,w);crowns.push([x,z,3.95*k]);
  }};
  if(present(52,-1328))promenade(planted,crowns);
  if(present(85,-1205))approaches(kit);
  if(present(134,-1511))coveredFront(kit);
  if(present(374,-1617)){boulevard(planted);parking(kit);accessStreets(kit);}
  if(crowns.length)drawGroves(kit,crowns,[],{name:'愛河與民生二路',shadowLevel:.086});
  if(present(500,-1637))shopRow(kit);
}

// Return views from the smaller parallel lanes. Keep both ends and each
// mouth of a lane clear; these are stationary details, not moving traffic.
function accessStreets(kit){
  const {panel,P,beam}=kit;
  const {car,scooter}=parkedVehicles(kit);
  for(const [start,end,stalls] of [
    [[218.31,-1539.75],[365,-1591.68],[39,47,82,111,137]],
    [[397,-1602.78],[545.93,-1657.73],[15,47,54,81,105,129]]
  ]){
    const at=frame(start,end);
    for(const d of stalls){
      car((u,v)=>at(d+u,-5.82+v),d);
      for(const x of [d-2.78,d+2.78])panel(at(x,-6.97),at(x,-4.64),.074,.014,.093,0xe6e0ce);
      panel(at(d-2.8,-7.01),at(d+2.8,-7.01),.074,.014,.093,0xe6e0ce);
    }
    for(const d of [64,93,118]){
      for(const j of [0,1,3])scooter((u,v)=>at(d+j*1.03-v,-5.82+u),.061,d+j);
    }
    for(let s=10;s<at.span-6;s+=19){
      panel(at(s,-4.26),at(s+.87,-4.26),.077,.012,.34,0x454e50);
      for(let i=0;i<7;i++)panel(at(s+i*.13,-4.43),at(s+i*.13,-4.1),.086,.013,.036,0x9d9991);
    }
  }
  // The green street blade faces traffic coming in from the east. Back
  // panel and mounting brackets are visible from the river path.
  const post=frame([80,-1511.8],[178.9,-1547.2]);
  const p=post(8,-4.02),tip=post(8,.17);
  beam(P(p,6.19),P(tip,6.19),.081,0x838e8b);
  beam(P(p,7.16),P(tip,6.19),.037,0x838e8b);
  panel(post(8,-2.86),post(8,.02),5.62,.91,.078,0x85938e);
  for(const r of [-2.46,-.39])beam(P(post(8,r),6.19),P(post(8,r),6),.058,0x737e7d);
  wayfinding(kit,post(8.06,-1.42),post(12,-1.42),5.62,2.87,.91,'河東路');
}
