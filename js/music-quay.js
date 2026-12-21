// The perpendicular axes follow the two mapped quay edges at the south
// corner, NOT the camera track. Metres inland from each waterline. February
// 2026 pedestrian views show two distinct promenades. Dimensions are visual.
import {berthHeads} from './dayi-pontoons.js';

const paverStart=126;
export function quay(w,n){
  return [-143.9-.888*w+.46*n,-686.7-.46*w-.888*n];
}

export function musicApron(quad){
  const band=(a,b,c,d,type)=>quad(quay(a,c),quay(b,c),quay(a,d),quay(b,d),.083,type);
  band(.65,2.6,25,213,'slabs');
  band(2.6,17.5,14,25,'quayHex');
  band(2.6,21,25,120,'quayHex');
  band(21,45,99,120,'quayHex');
  band(2.6,33,120,148,'quayHex');
  band(2.6,23,148,187,'quayHex');
  band(2.6,15,187,212,'quayHex');
  band(2.6,9.5,212,231,'quayHex');
  // A separate working apron runs alongside the inland dotted walkway.
  // Preserve the openings from the waterside to the inshore path.
  band(17.5,paverStart,.8,16,'quayApron');
  band(17.5,180,16,18,'path');
  band(17.5,21,18,25,'quayHex');
  band(21,180,18,27,'quayHex');
  for(let w=31;w<paverStart;w+=16)quad(quay(w,1.6),quay(w+.095,1.6),quay(w,15.9),quay(w+.095,15.9),.087,'line');
}

export function musicQuay({P,panel,beam,tree}){
  const white=0xe3e7e4,grey=0x989999;
  const tube=(a,b,r,c)=>beam(P(quay(...a),a[2]),P(quay(...b),b[2]),r,c);
  const cap=(a,b,y,h,w,c)=>panel(quay(...a),quay(...b),y,h,w,c);
  // Curved mooring-side stanchions, a low pipe and slack rope between
  // posts. The tops curve toward the water. Leave the corner unobstructed.
  for(let n=27;n<=210;n+=3){
    tube([1.05,n,.1],[1.05,n,.78],.096,white);
    tube([1.05,n,.095],[1.05,n,.19],.15,grey);
    tube([1.05,n,.74],[.95,n,.95],.097,white);
    tube([.95,n,.93],[.76,n,1.03],.093,white);
    tube([.79,n,1.03],[.72,n,1.03],.11,grey);
    if(n>27){
      tube([.75,n-3,1.03],[.75,n-1.5,.91],.019,grey);
      tube([.75,n-1.5,.91],[.75,n,1.03],.019,grey);
    }
    if(n%6===0){
      tube([2.23,n,.09],[2.23,n,.32],.051,white);
      tube([2.23,n,.3],[2.23,n-6,.3],.072,white);
    }
  }
  for(const n of [45,117,183]){
    for(let i=0;i<16;i++){
      const pt=j=>[1.23,n+.35*Math.cos(j*Math.PI/8),.59+.35*Math.sin(j*Math.PI/8)];
      tube(pt(i),pt(i+1),.051,i%4===0?white:0xcc4924);
    }
  }
  // Recessed round lights in two rows along each arm, flush with paving.
  for(let n=32;n<202;n+=2.6)for(const w of [3.4,10.8]){
    tube([w,n,.081],[w,n,.092],.136,0xf6f4e8);
  }
  for(let w=21;w<178;w+=2.6)for(const n of [19.7,24]){
    tube([w,n,.081],[w,n,.092],.136,0xf6f4e8);
  }
  // An open area opposite the main doors breaks the row of seat planters.
  for(const [w,n,length] of [[17,53,6],[18,72,7],[17,93,9],[19,113,6],[16,151,6],[15,173,8],[14,190,7]]){
    const a=[w,n-length/2],b=[w,n+length/2];
    cap(a,b,.285,.43,2.86,0xa3a096);cap(a,b,.514,.09,3.1,0xc0bdb2);
    cap(a,b,.68,.35,2.4,0x718738);
    tree(...quay(w,n),.93,.9,.5);
    for(const side of [-1,1])tube([w+side,n+.78,.6],[w,n,3.3],.029,0x84785c);
  }
  // Short brick-lined beds, with access between beds. No festival
  // equipment or temporary fencing is used as a permanent obstacle.
  for(let w=32;w<=161;w+=14){
    const a=[w,17.3],b=[w+11.6,17.3];
    cap(a,b,.285,.42,1.46,0x865e4d);cap(a,b,.49,.09,1.56,0xa47860);
    cap(a,b,.645,.3,1.29,w%4===0?0x87933a:0x745449);
    for(let j=0;j<4;j++){
      const x=w+j*3;
      tube([x,19,.08],[x,19,.43],.085,0x313336);
      tube([x,19,.32],[x,19,.356],.091,0xd7d5bf);
    }
  }
  for(let w=32;w<paverStart-3;w+=6)for(let i=0;i<8;i++){
    cap([w+i*.48,1.26],[w+(i+1)*.48,1.26],.245,.34,.41,i%2?0x272a2b:0xe3b74d);
  }
  for(const w of [40,56,88,110,134,147]){
    tube([w,28,.07],[w,28,3.46],.088,0x333638);
    tube([w,28,3.46],[w,28,4.56],.094,white);
    tree(...quay(w+3,32),.88,1.08);
  }
}

// West of the blacktop, the water's edge changes bearing twice. Distances
// inland are relative to the mapped edge, not to the runner or the camera.
// February 2026 sailing centre to Dayi. Furniture spacing is approximate.
function dock(w,d){
  const n=w<=257?0:w<=314?-(w-257)*1.5/57:-1.5-(w-314)*.014;
  return quay(w,n+d);
}

export function dayiApron(quad){
  function surface(a,b,lo,hi,material,height=.083){
    quad(dock(a,lo),dock(a,hi),dock(b,lo),dock(b,hi),height,material);
  }
  let start=paverStart;
  for(const end of [180,245,257,289,314,334,341.7,401,453.6,470,501]){
    surface(start,end,.3,16,'dayiPavers');
    if(start>=180&&start<470){
      // Meet the approach wall as the track descends to grade. Retain
      // the stepped-back flower beds and open the gaps on the same finish.
      const limit=w=>22.08-Math.max(0,Math.min(111.9,w-341.7))*.0304;
      surface(start,end,16,17.85,'dayiPavers');
      quad(dock(start,17.85),dock(start,limit(start)),dock(end,17.85),dock(end,limit(end)),.083,'dayiOchre');
      if(start>=245&&start<334){
        const outer=w=>w<289?27.8:27.8-(w-289)*.126;
        quad(dock(start,22.08),dock(start,outer(start)),dock(end,22.08),dock(end,outer(end)),.083,'brick');
      }
    }
    if(start<470)surface(start,end,1.48,1.61,'yellow',.087);
    start=end;
  }
}

// Raised concrete curbs stop at berth heads. The slanted yellow paint
// wraps over the top and down both battered faces of each block.
function quayFenders({P,beam,group}){
  const rows=new Map();
  for(let w=128;w<445;w+=5.25){
    const length=3.94;
    if(berthHeads.some(t=>w+length>t-1.5&&w<t+1.55))continue;
    const g=group(...dock(w,.78));
    if(!rows.has(g))rows.set(g,{xyz:[],rgb:[]});
    const {xyz,rgb}=rows.get(g);
    const color=new THREE.Color();
    const face=(a,b,c,d,ink)=>{
      color.setHex(ink).convertSRGBToLinear();
      for(const v of [a,b,c,c,b,d]){
        xyz.push(...v);rgb.push(color.r,color.g,color.b);
      }
    };
    const pt=(s,k,y)=>P(dock(w+s,k),y).toArray();
    const profile=(x)=>[pt(x,.49,.08),pt(x,.6,.405),pt(x,.94,.405),pt(x,1.11,.08)];
    const dark=0x323234;
    for(let i=0;i<10;i++){
      const end=(j)=>profile(j*length/10).map((v,k)=>{
        if(!j||j===10||k===0||k===3)return v;
        return pt(j*length/10+.18,k===1?.60:.94,.405);
      });
      const a=end(i),b=end(i+1);
      for(let k=0;k<3;k++)face(a[k],b[k],a[k+1],b[k+1],i%2?0xd7993e:dark);
    }
    for(const s of [0,length]){
      const [a,b,c,d]=profile(s);
      face(a,b,d,c,dark);
    }
    if((w-128)%21===0&&!berthHeads.some(t=>Math.abs(t-w-4.6)<1.9)){
      const block=y=>P(dock(w+4.6,.85),y);
      beam(block(.08),block(.38),.195,0x842b26);
      beam(block(.38),block(.52),.29,0xad362c);
      beam(block(.46),P(dock(w+4.6,.54),.4),.134,0x912821);
    }
  }
  for(const [g,{xyz,rgb}] of rows){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}));
    mesh.name='大義碼頭斜紋岸緣';
    mesh.receiveShadow=true;
    g.add(mesh);
  }
}

export function dayiQuay({P,panel,beam,tree,group}){
  const white=0xe6e8dd,iron=0x3b464b;
  const post=(w,d,y,z,r,c)=>beam(P(dock(w,d),y),P(dock(w,d),z),r,c);
  const wall=(a,b,d,y,h,width,c)=>panel(dock(a,d),dock(b,d),y,h,width,c);
  quayFenders({P,beam,group});
  // The inshore lane continues behind the beds, below the railway.
  for(let w=180.8;w<297;w+=3.3){
    if((w>224&&w<247)||(w>283&&w<286))continue;
    post(w,19.1,.075,.37,.089,0x353338);
    post(w,19.1,.37,.428,.084,0xe3dcc7);
    post(w,19.1,.427,.446,.087,0x4a4942);
  }
  for(const [w,n,s] of [[252,25.1,.76],[261,25.45,.83],[268,25,.63],[277,24.85,.81],[285,24.2,.75]]){
    const foot=dock(w,n);
    tree(...foot,s,1.21);
    for(const side of [-1,1])beam(P(dock(w+.68*side,n),.11),P(foot,1.56),.036,0x887152);
    wall(w-1.66,w+1.66,n,.195,.29,1.63,0x586b37);
  }
  for(let w=320;w<326;w+=.74){
    panel(dock(w,18.28),dock(w+1.57,21.72),.088,.008,.23,0xd7d4be);
  }
  for(let w=447;w<=507;w+=2.5){
    post(w,.75,.065,1.14,.056,white);
    if(w!==447){
      wall(w-2.5,w,.75,.22,.28,.32,white);
      wall(w-2.5,w,.75,1.12,.052,.064,white);
      for(let k=1;k<10;k++)post(w-.25*k,.75,.34,1.12,.022,white);
    }
  }
  // Inland side. Keep the full width of the access towards the tram
  // crossing and Dayi warehouses open between the last bed and the kiosk.
  for(const [a,b] of [[179,191],[195,211],[214,224],[246,262],[265,281],
    [285,297],[306,319],[333,349],[352,363],[368,383],[389,404],
    [408,419],[423,437],[442,459]]){
    const clay=0x875648,cap=0xa06354;
    wall(a,b,16.9,.28,.4,1.54,clay);
    for(const d of [16.12,17.68]){
      for(const y of [.208,.35])wall(a,b,d,y,.018,.037,0xb0917e);
      for(let w=a+.24;w<b-.12;w+=.92){
        const y=w%1>.5?.27:.424;
        wall(w,w+.05,d,y,.119,.042,0xbe9a87);
      }
    }
    wall(a-.025,b+.025,16.9,.51,.095,1.73,cap);
    wall(a+.16,b-.16,16.9,.568,.035,1.34,0x604832);
    for(let w=a+.24;w<b-.38;w+=.91){
      const h=.30+.047*Math.sin(w*2.1)+.049*Math.cos(w*.49);
      const ink=Math.cos(w*.12)>.23?0xa29f37:0x7c8b30;
      const u=Math.min(b-.15,w+.94);
      wall(w,u,16.88,.57+h*.5,h,1.21+.065*Math.sin(w),ink);
      wall(w+.04,u-.02,16.94,.56+h,.074,1.09,Math.sin(w)>.28?0xb8ae42:0x9d9e3e);
    }
  }
  for(let i=0;i<4;i++){
    const a=231+2.56*i;
    wall(a,a+2.45,16.86,.97,1.79,1.4,i%2?0x748275:0xc7c8b6);
    wall(a-.03,a+2.48,16.86,1.88,.08,1.54,white);
    for(const d of [.32,.53,1.42,1.63])wall(a+.19,a+2.2,16.14,d,.078,.06,iron);
  }
  for(const a of [330,487]){
    wall(a-1.38,a+1.38,16.55,2.77,5.4,2.68,0xd9d7ca);
    for(const y of [2.8,5.55]){
      wall(a-1.57,a+1.57,16.55,y,.21,3.09,white);
      // Architectural monochrome panels, inset on all four faces. Draw
      // only identifiable shapes. Leave the second tower's plain glazing.
      for(const sign of [-1,1])for(const side of [0,1]){
        const pt=(x,out)=>side?dock(a+sign*(1.38+out),16.55+x):dock(a+x,16.55+sign*(1.34+out));
        const band=(l,r,out,h,t,c)=>panel(pt(l,out),pt(r,out),y-1.34+h,t,.046,c);
        band(-1,1,.02,0,2.04,0x55636e);
        if(a!==330)continue;
        band(-.94,.94,.049,0,1.93,0x81909b);
        const dark=0x313c47;
        for(let i=0;i<3;i++){
          const h=.57-i*.49;
          band(-.93,-.52,.08,h,.19,dark);
          band(.04,.82,.08,h-.15,.15,dark);
          beam(P(pt(-.34,.093),y-1.34+h+.12),P(pt(.05,.093),y-1.34+h-.15),.083,dark);
        }
        for(const x of [-1.103,1.103])band(x-.11,x+.11,.1,0,2.57,white);
        for(const h of [-1.087,1.086])band(-1,1,.106,h,.215,white);
      }
    }
  }
  for(const w of [182,242,300,321,390,440,470]){
    const d=w===470?18:15.56;
    post(w,d,.08,4.24,.095,iron);
    wall(w-.11,w+1.1,d,4.19,.12,.24,iron);
    wall(w+.42,w+1.06,d,4.1,.085,.2,white);
  }
}

// Fit the folded white screen to the existing 913343429 outline. Keep
// the side returns, roof profile and glazed base as one building.
export function musicScreen(a,b,height,{panel,beam,P,mix},entrance){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),cols=Math.max(1,Math.round(len/10));
  const outward=[(b[1]-a[1])/len,(a[0]-b[0])/len];
  function point(t,s){
    const p=mix(a,b,t);
    return [p[0]+s*outward[0],p[1]+s*outward[1]];
  }
  const rib=0xebeae1;
  for(let j=0;j<cols;j++){
    const l=j/cols,r=(j+1)/cols,h=height(mix(a,b,(l+r)/2));
    const rows=Math.max(2,Math.round(h/6)),rise=h/rows;
    panel(point(l,0),point(r,0),h/2,h,.18,0x364950);
    for(let k=0;k<rows;k++){
      const y=rise*k,z=y+rise,slant=k%2===0,door=entrance&&k===0;
      const depth=t=>.34+.8*(slant?t:1-t);
      const A=P(point(l,depth(0)),y),B=P(point(r,depth(0)),y);
      const C=P(point(l,depth(1)),z),D=P(point(r,depth(1)),z);
      beam(A,C,.22,rib);beam(C,D,.13,rib);
      if(j===cols-1)beam(B,D,.22,rib);
      if(door){
        for(let n=0;n<6;n++)beam(P(point(l+(r-l)*n/6,.19),.12),P(point(l+(r-l)*n/6,.19),z),.065,0x9eb0b3);
        panel(point(l,.67),point(r,.67),4.4,.3,1.28,0x939b9b);
        continue;
      }
      const mid=(slant?C:A).clone().lerp(slant?D:B,.5);
      beam(slant?A:C,mid,.125,rib);beam(mid,slant?B:D,.125,rib);
      const count=Math.ceil(rise/.52);
      for(let k=1;k<count;k++){
        const t=k/count;
        panel(point(l,depth(t)),point(r,depth(t)),y+t*rise,.098,.14,0xd3d1c6);
      }
    }
  }
}
