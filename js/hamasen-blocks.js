// From Xinbin's moorings to the railway park. Local axes follow the
// mapped kerbs and shells in fishing-port, ferry-street and linhai-street.
// Secondary elevations and occupancy are visual estimates. None of this
// scenery participates in snapping, routing, or the walking surface.
import {linhaiPoint as lh} from './linhai-street.js?v=pier';
import {parkedVehicles,wayfinding} from './harbor-south-details.js?v=bay26';
import {streetPalms} from './street-palms.js';

const pale=0xebe9dc,trim=0xb9b9aa,steel=0x8d9392,dark=0x384343,glass=0x486166,
  iron=0x515759,brick=0xa45941,ochre=0xcf9e50,blue=0x286497;
const pier=(s,n)=>[-1964-.99451*s+.10468*n,-1081+.10468*s+.99451*n];
const parking=(x,z)=>[x+.046*(z+990),z];
const arm=(x,z,dx,dz)=>{
  const d=Math.hypot(dx,dz),u=dx/d,v=dz/d;
  return (s,r)=>[x+u*s-v*r,z+v*s+u*r];
};
const lot=arm(-2078,-1521.6,-30,-11.9);
const arms=[
  [-2040,-1137,-1984,-1232,6.4],[-2047,-1283,-1987.8,-1377.1,6.7],
  [-2046,-1272.7,-1983.6,-1231.7,6.2],[-2053,-1414.8,-2021.3,-1397.8,6.1],
  [-2054,-1427,-1997,-1514,6.4]
];

export function hamasenGround({quad,strip}){
  const line=(a,b,w=.105,t='line',y=.095)=>strip([a,b],w,t,y);
  // Green links round the ochre corner, between the painted crossings.
  // The two short tapers land under the stripes already on the street.
  const bend=[pier(68.08,-10.21),pier(68.74,-11.18),pier(69.29,-12.11),
    pier(70.07,-13.27),pier(70.75,-14.26),[-2036.19,-1088.11]];
  strip(bend,1.28,'binhaiPaint',.091);
  strip(bend.map(([x,z])=>[x+.62,z-.14]),.084,'line',.094);
  strip([pier(63,-5.09),pier(65.35,-5.09),pier(66.6,-5.94),pier(67.28,-7.27)],1.19,'binhaiPaint',.088);
  // Perimeter of the existing amber hatch at the Linhai turnaround.
  for(const r of [-10.07,8.24])line(lh(-13.95,r),lh(-.91,r),.127,'yellow',.083);
  for(const m of [-13.95,-.91])line(lh(m,-10.07),lh(m,8.24),.127,'yellow',.083);
  for(const [x,z,u,v,w] of arms){
    const at=arm(x,z,u-x,v-z),end=Math.hypot(u-x,v-z)-4;
    line(at(2,0),at(end,0),w,'road',.057);
    for(const r of [-1,1]){
      line(at(5,r*w*.46),at(end,r*w*.46),.113,'parkCurbRed',.072);
      line(at(7,r*.10),at(end-3,r*.10),.089,'yellow',.071);
    }
    // Gubo already has the green crossing across this approach.
    if(z!==-1137)for(let r=-2.35;r<2.6;r+=.94)line(at(3,r),at(5.5,r),.43);
    line(at(6,-w*.46),at(6,0),.28);
  }
  // Bicycle pocket and triangular parking area behind Gubo's fork.
  quad([-2035.1,-1155],[-2034,-1155],[-2036,-1181],[-2020,-1181],.063,'road');
  for(let j=0;j<=7;j++)line([-2035,-1161-j*2.72],[-2030.2,-1161-j*2.72],.084);
  for(let j=0;j<=12;j++)line(lot(1+j*2.51,4),lot(1+j*2.51,8.9),.092);
  for(const [s,a,b,w] of [[68,-74,-9,5],[228.65,-72,-11,9],[228,5,77,7],
    [311,-61,-9,4.14],[313,5,59,5],[393,-76,-10,9],[393,5,78,9],
    [481,-78,-9,10],[481,7,68,10],[538,-73,-11,7],[539,9,68,6]]){
    const d=a>0?1:-1,r=d>0?a:b,t=d>0?b:a;
    line(lh(s,a),lh(s,b),w,'road',.055);
    line(lh(s-w*.47,r+d*4),lh(s+w*.47,r+d*4),.32);
    if(d>0||s>230)for(let i=.57-w/2;i<w/2;i+=.98)line(lh(s+i,r+d*.3),lh(s+i,r+d*3),.48);
    for(const k of [-1,1]){
      line(lh(s+k*w*.48,r+4*d),lh(s+k*w*.48,t),.12,'parkCurbRed',.068);
      if(w>6)line(lh(s+k*.12,r+d*5.5),lh(s+k*.12,t),.093,'yellow',.068);
    }
  }
  // Minor drives use the measured tapered offsets. Stop the red edges
  // before they can paint across the north sidewalk.
  for(const [a,b,c] of [[22,-56,21],[66,74,64],[106,61,106],[148,75,146],
    [193,57,191],[268,-56,266],[268,62,269],[351,-76,353],[351,82,353],
    [432,-69,435],[566,74,565]]){
    const d=Math.sign(b),start=d<0?-13:9;
    line(lh(a,start),lh(c,b),4.06,'road',.053);
    for(const k of [-1.88,1.88])line(lh(a+k,start),lh(c+k,b),.113,'parkCurbRed',.076);
    line(lh(a-1.84,start+d*1.1),lh(a+1.84,start+d*1.1),.21);
  }
  strip([lh(590.4,-18),lh(589,-69),lh(587.4,-95)],8.7,'road',.058);
  for(const d of [-.14,.14])line(lh(590+d,-23),lh(587.6+d,-91),.10,'yellow',.088);
  strip([lh(610,-56),lh(620,-56),lh(625,-52),lh(651,-53)],3.1,'slabs',.085);
}

export function hamasenBlocks(kit){
  const {panel,beam,P,tree,nearby,key}=kit;
  const visible=p=>nearby.has(key(...p));
  const {car,scooter}=parkedVehicles(kit);
  const rod=(p,q,a,b,r=.05,c=steel)=>beam(P(p,a),P(q,b),r,c);
  const post=(p,y,h,r=.052,c=steel)=>rod(p,p,y,h,r,c);
  const wall=at=>(s,t,r,y,h,w,c)=>panel(at(s,r),at(t,r),y,h,w,c);
  function ring(at,s,n,h,r,w,c,count=12){
    const p=i=>P(at(s+r*Math.cos(i*2*Math.PI/count),n),h+r*Math.sin(i*2*Math.PI/count));
    for(let i=0;i<count;i++)beam(p(i),p(i+1),w,c);
  }
  // Secondary street elevations on existing buildings. The glazing, grilles
  // and eaves face the alley, so they also read when looking back.
  function windows(at,a,b,r,y,count,dir=1,h=1.53){
    const face=wall(at),pitch=(b-a)/count;
    for(let i=0;i<count;i++){
      const m=a+pitch*(i+.5),w=Math.min(1.38,pitch*.36);
      face(m-w,m+w,r,y,h,.092,(i+count)%3?glass:dark);
      face(m-w-.1,m+w+.1,r+.08*dir,y-h/2,.125,.31,trim);
      face(m-w,m+w,r+.06*dir,y+h*.22,.054,.07,trim);
      face(m-.035,m+.035,r+.065*dir,y,h,.061,trim);
    }
  }
  function tank(at,s,r,y){
    const p=at(s,r);
    post(p,y,y+1.88,.72,0xa8a9a3);
    for(const d of [.10,.48,.91,1.34,1.78])post(p,y+d,y+d+.055,.75,0xd0d0c4);
    post(p,y+1.87,y+2,.31,steel);
    rod(at(s+.78,r),at(s+.78,r),y-.24,y+1.56,.053,iron);
    rod(at(s+.78,r),p,y+1.56,y+1.56,.053,iron);
  }
  function bench(at,s,n){
    const f=wall(at);
    for(const t of [-.79,.79])panel(at(s+t,n-.29),at(s+t,n+.29),.286,.40,.13,iron);
    for(let i=-1;i<=1;i++)f(s-1,s+1,n+i*.175,.52,.074,.157,0x98694d);
  }
  function plaque(p,toward,y,w,h,words,background,ink){
    if(typeof document==='undefined'||!visible(p))return;
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=160;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.fillStyle=background;ctx.fillRect(0,0,960,160);
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 119px serif';
    [...words].forEach((c,i)=>ctx.fillText(c,41+878*(i+.5)/words.length,81));
    const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
    const mat=new THREE.MeshBasicMaterial({map,toneMapped:false});
    mat.addEventListener('dispose',()=>map.dispose());
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
    mesh.position.copy(P(p,y));mesh.lookAt(P(toward,y));kit.group(...p).add(mesh);
  }
  function street(at,s,n,text,d=1){
    const p=at(s,n);
    if(!visible(p))return;
    post(p,.1,3.69,.049);
    wall(at)(s-.9,s+.9,n,3.39,.52,.105,iron);
    for(const dir of [-d,d])wayfinding(kit,at(s,n+dir*.06),at(s,n+dir),3.39,1.78,.50,text);
  }

  if(visible([-1943,-1000])||visible([-1822,-1009])){
    // Mooring fenders hang over the quay lip, below the working surface.
    const at=(s,n)=>[-1634-s,-1018.78+.108*(s-90)+n],f=wall(at);
    for(let i=0;i<20;i++){
      const s=137.6+i*11.4;
      for(const d of [-.33,.33])rod(at(s+d,4.83),at(s+d*.81,5.3),.18,-.17,.036,iron);
      ring(at,s,5.32,-.29,.43,.127,0x303533,10);
    }
    let s=239;
    [6,9,7.5,6.5,6,7,9,8,9,8,6,8,9,8,7,6,7].forEach((w,i)=>{
      const h=[8.6,11.15,7.8,10.3,8.9][i%5];
      f(s+.06,s+w-.07,-1.28,h-.24,.18,.76,i%2?trim:0x927f70);
      post(at(s+.32,-1.35),i===0?3.45:.22,h-.28,.071,i%2?steel:0xcfc8b3);
      for(let y=i===0?3.7:1;y<h-.3;y+=2.7)f(s+.23,s+.41,-1.34,y,.07,.23,iron);
      if([1,4,6,9,12,16].includes(i))tank(at,s+w*.68,-4.3,h);
      if(i%3!==1)for(const t of [s+.58,s+w-.58])
        rod(at(t,-1.05),at(t,-.57),h-1.03,h-.28,.038,iron);
      s+=w;
    });
    const far=arm(-1935,-923,45,-10);
    windows(far,1,44,0,3.21,10,-1,1.73);
    wall(far)(0,45,-.34,4.45,.19,1.23,0x879392);
  }

  if(visible([-2020,-990])){
    for(const [a,ids,rev] of [[-1021,[2,6],[4,7]],[-986,[2],[4]]]){
      for(const i of ids)car((x,z)=>parking(-2017.32+x,a+1.39+i*2.78+z),i,.09);
      for(const i of rev)car((x,z)=>parking(-2011.65-x,a+1.39+i*2.78-z),10+i,.09);
    }
    const bay=(s,n)=>[-2027.1-.045*s+n,-942.1-s],east=wall(bay);
    const end=(n,s)=>bay(s,n);
    windows(end,-19.7,1.3,-.14,3.76,7,-1,1.33);
    for(const y of [.45,4.7,5.28])wall(end)(-20,1.69,-.23,y,.17,.25,steel);
    for(let i=0;i<22;i++){
      const s=i*4.49;
      east(s+.16,s+4.31,1.91,4.84,.13,.31,iron);
      east(s+1.54,s+2.98,2.01,4.745,.066,.14,0xfff7d9);
      if(i%4===1)post(bay(s+.3,1.98),.25,5.33,.071,steel);
      if(i%3===1)for(let k=0;k<6;k++)east(s+.44,s+1.68,1.87,3.8+.118*k,.073,.14,steel);
    }
    // The lettering faces north from the planted apron beyond the bend.
    const p=arm(-2019.42,-943.04,1,-.09);
    wall(p)(0,4.36,0,.77,1.36,.31,0xad4834);
    plaque(p(2.18,-.17),p(2.18,-1),.84,4.17,.79,'新濱町海洋廚房','#ad4834','#ffefd6');
    for(const [u,v,w] of [[-.44,.08,.47],[1,-.67,.42],[3.25,-.94,.71],
      [4.95,-.88,.83],[6.09,-1.34,.53],[8.34,.36,.64],[10.2,1.44,.75]]){
      const o=p(u,v);
      post(o,.095,.13+w*.17,w*.69,0xb3997c);
      for(let j=0;j<9;j++){
        const a=j*2.4,d=(.27+j*.064)*w;
        rod(o,p(u+d*Math.cos(a),v+d*Math.sin(a)),.15,.2+1.13*w-d*.66,.055*w,j%2?0x74864b:0x4e7155);
      }
    }
    // Reveal the depth of the brick lintel above the lit arcade.
    for(const y of [4.25,8.28,9.12])wall(pier)(58.88,69.32,24.27,y,.14,.29,0xc3845f);
    for(let i=0;i<7;i++)wall(pier)(59.03+i*1.65,59.16+i*1.65,24.27,6.3,4,.19,brick);
  }
  if(visible([-2044,-1090])){
    // The north and south shop rows stop at different depths. Continue
    // upper-floor plumbing and window shades around the yellow corner.
    for(const [s,d,y] of [[-1,-1,9.03],[6,1,8.99],[15,1,11.91],[24,-1,9.01],
      [34,1,9.01],[43,-1,9.01],[50,1,9.01],[58.5,-1,9.01]]){
      if(s>=5&&s<17&&d===1)tank(pier,s+1.5,d*12,y);
      wall(pier)(s-2.25,s+2.25,d*8.27,y-.19,.16,.8,trim);
      post(pier(s-2.1,d*7.94),3.15,y-.2,.059,iron);
      for(const t of [-1.98,1.98])rod(pier(s+t,d*8.25),pier(s+t,d*7.92),y-.77,y-.21,.03,steel);
    }
    windows((n,s)=>pier(s,n),-14.23,-7,64.34,6.48,2);
    // Curved fascia connecting the two perpendicular lottery signs.
    const round=i=>pier(63.13+1.75*Math.sin(i*Math.PI/24),-6.87+1.75*Math.cos(i*Math.PI/24));
    for(let i=0;i<12;i++){
      const a=round(i),b=round(i+1);
      panel(a,b,3.87,1.13,.14,0xecad26);
      for(const y of [3.31,4.46])panel(a,b,y,.093,.19,0xe7be4f);
      panel(a,b,3.51,.118,.163,0x24538b);
      panel(a,b,3.21,.14,.29,trim);
      if(i%3===0)post(a,3.32,4.46,.042,0xdf9425);
    }
    const rib=(s,r)=>pier(s,r);
    for(const h of [4.69,5.52,7.8,8.25]){
      for(let i=0;i<8;i++){
        const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
        panel(rib(62.6+1.82*Math.sin(a),-8.03+1.82*Math.cos(a)),
          rib(62.6+1.82*Math.sin(b),-8.03+1.82*Math.cos(b)),h,.114,.21,0xe8d3a6);
      }
    }
    for(let i=0;i<=8;i++){
      const a=i*Math.PI/16;
      post(rib(62.6+1.82*Math.sin(a),-8.03+1.82*Math.cos(a)),4.45,8.34,.047,trim);
    }
    const queue=arm(-2048.4,-1090,-1.19,-36);
    for(let j=0;j<6;j++){
      const s=j*5.4;
      for(const d of [-1.24,1.24]){
        for(const u of [.3,4.8])post(queue(s+u,d),.09,1,.042);
        for(const y of [.53,.95])rod(queue(s+.3,d),queue(s+4.8,d),y,y,.037,pale);
      }
      wall(queue)(s+1.7,s+3.7,0,2.69,.074,.23,0xfffadb);
    }
    for(const [x,z,len] of [[-2033.87,1099,7.25],[-2034.32,1106.35,7.41],[-2034.72,1113.84,7.11]]){
      const at=arm(x,-z,-.05,-1);
      post(at(len-.11,-.29),.22,7.16,.071,trim);
      wall(at)(.56,1.62,-.38,4.62,.59,.61,0xb5b4a9);
      for(let k=0;k<5;k++)wall(at)(.68,1.48,-.704,4.45+k*.086,.033,.032,iron);
    }
    street(arm(-2034.3,-1134.6,1,.61),0,0,'鼓波街');
  }

  if(visible([-2052,-1148])){
    // No.1 ship canal. The mapped crossing meets the upper landing of
    // binhai-shore. Lift the span over the water; the centre is open below.
    const cross=arm(-2057,-1139,-76,1),end=76;
    const deck=s=>4.23+1.36*Math.sin(Math.PI*s/end);
    const crown=s=>deck(s)+.41+3.39*Math.sin(Math.PI*s/end);
    // Batch the folded deck, canopy, boat stems and shed roofs.
    const xyz=[],colors=[],rgb=new THREE.Color();
    function facet(color,a,b,c,d){
      rgb.setHex(color).convertSRGBToLinear();
      for(const p of d?[a,b,c,a,c,d]:[a,b,c]){
        xyz.push(p.x,p.y,p.z);colors.push(rgb.r,rgb.g,rgb.b);
      }
    }
    const section=(at,a,b,l,r,y,h,c)=>{
      facet(c,P(at(a,l),y),P(at(a,r),y),P(at(b,r),h),P(at(b,l),h));
    };
    for(let i=0;i<20;i++){
      const a=i*3.8,b=a+3.8;
      section(cross,a,b,-1.83,1.83,deck(a),deck(b),0xa68878);
      section(cross,a,b,-1.77,1.77,deck(a)-.32,deck(b)-.32,0x888d89);
      for(const r of [-1.78,1.78]){
        const p=cross(a,r),q=cross(b,r);
        rod(p,q,deck(a)-.17,deck(b)-.17,.26,0xc7ccc5);
        rod(p,q,crown(a),crown(b),.232,pale);
        for(const h of [.36,.69,1.06])rod(p,q,deck(a)+h,deck(b)+h,.046,pale);
        for(let j=0;j<4;j++){
          const s=a+j*.95;
          post(cross(s,r),deck(s),deck(s)+1.06,.036,trim);
        }
        if(i>0&&i<20)rod(cross(a,r),cross(a+(10-i)*.15,r),deck(a),crown(a+(10-i)*.15),.092,pale);
      }
      if(i>=6&&i<=14){
        const p=cross(a,-1.78),q=cross(a,1.78);
        rod(p,q,crown(a)-.06,crown(a)-.06,.123,pale);
        if(i<14)section(cross,a,b,-1.46,1.46,crown(a)-.13,crown(b)-.13,0xd2c7ae);
      }
    }
    for(const [at,len,h] of [[arm(-2057,-1139,1,-11.7),11.7,4.23],
      [arm(-2133,-1138,3,59),59,.14]]){
      section(at,0,len,-1.67,1.67,4.23,h,0xb9b5a8);
      for(const r of [-1.57,1.57]){
        for(const y of [-.17,.46,1.04])rod(at(0,r),at(len,r),4.23+y,h+y,y<0?.245:.045,pale);
        for(let j=0;j<len;j+=2){
          const y=4.23+(h-4.23)*j/len;
          post(at(j,r),y,y+1.04,.045,pale);
        }
      }
      for(let s=.4;s<len;s+=12){
        const y=4.23+(h-4.23)*s/len;
        panel(at(s,-1.27),at(s,1.27),y/2-.22,y+.12,.57,0xb9b6a7);
      }
    }
    // Small craft lie parallel to the western pontoons; keep the channel
    // below the viewing bridge and the ferry turning basin open.
    const dock=arm(-2126,-1160,.045,-1),f=wall(dock);
    for(const start of [1,33,72,114]){
      f(start,start+26,5,-.31,.54,1.54,blue);
      f(start,start+26,5,-.008,.092,1.62,0xd6b668);
      for(const s of [start,start+13,start+26])post(dock(s,4.41),-.6,.72,.105,iron);
      for(const s of [start+5.8,start+18]){
        const bow=P(dock(s+5.25,8.32),.43),keel=P(dock(s+4.73,8.32),-.61);
        facet(0xc6bfae,P(dock(s+3.76,6.76),.27),P(dock(s+3.76,9.88),.27),bow);
        for(const r of [6.76,9.88]){
          facet(pale,P(dock(s+3.76,r),.27),P(dock(s+3.76,r),-.68),keel,bow);
          rod(dock(s+3.75,r),dock(s+5.22,8.32),.56,.74,.038,trim);
        }
        f(s-4.28,s+3.76,8.32,-.21,.96,3.12,pale);
        f(s-4.32,s+3.81,8.32,.149,.13,3.21,s%2<1?blue:brick);
        f(s-2.16,s+1.82,8.32,.66,.85,2.33,pale);
        f(s-2.19,s+1.85,8.32,1.31,.57,2.34,glass);
        f(s-2.64,s+2.22,8.32,1.68,.16,2.7,pale);
        for(const r of [6.81,9.83]){
          rod(dock(s-4.2,r),dock(s+3.72,r),.56,.56,.038,trim);
          for(const a of [-4,0,3.45])post(dock(s+a,r),.21,.62,.044,trim);
          rod(dock(s+3.73,r),dock(s+5.22,8.32),.2,.4,.068,pale);
          for(const d of [-2.12,-.2,1.81])post(dock(s+d,8.32+(r<8?-1.16:1.16)),1,1.64,.048,pale);
        }
        post(dock(s-.8,8.32),1.69,3.64,.041,pale);
      }
    }
    const palms=streetPalms(kit,'一號船渠西岸椰樹');
    for(const s of [3,23,52,74,96,123,149,177,209,224])palms.add(dock(s,-2.4),6.1+(s%5)*.54);
    palms.finish();
    for(const s of [41,79,149]){
      f(s,s+21,-.4,2.61,.24,5,0x984e40);
      for(const t of [s,s+5,s+10,s+15,s+20]){
        for(const d of [-2.38,2.38]){
          post(dock(t,d-.4),.02,2.63,.095,pale);
          rod(dock(t,d-.4),dock(t,-.4),2.63,3.56,.11,brick);
        }
      }
      for(const d of [-2.41,2.41])section((r,t)=>dock(t,r-.4),0,d,s,s+21,3.56,2.68,0xb05d48);
    }
    const shape=new THREE.BufferGeometry();
    shape.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    shape.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));shape.computeVertexNormals();
    const mesh=new THREE.Mesh(shape,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
    mesh.name='一號船渠觀景橋與西岸船棚';
    kit.group(...cross(38,0)).add(mesh);
  }

  if(visible([-2052,-1260])){
    for(const i of [1,3,4,6])car((x,z)=>[-2032.57+x,-1162.36-i*2.72+z],i,.071);
    const gubo=arm(-2023,-1162,10,-13);
    windows((r,s)=>gubo(s,r),.3,10.1,.03,5.04,3,-1);
    windows(arm(-2027,-1154,17,11),0,19,0,5.02,5);
    for(const i of [0,1,3,6,7])scooter((x,z)=>gubo(1+i*1.3+z,x-1.49),.08,i);
    // Drain risers, compressor cages and side returns where the oblique
    // streets meet the coast. No wall spans either branch of the Y.
    for(const [x,z,w,h] of [[-2037.74,1193.4,9.8,7],[-2039.32,1213.6,8.55,7],
      [-2040.82,1234.56,14.17,7],[-2041.65,1249,14.34,7],[-2044.24,1284.82,10.38,7],
      [-2045.15,1306.85,12,3.5],[-2047.43,1329,14.84,7],[-2048.32,1344.4,10.26,3.5],
      [-2050.82,1373.35,5.25,3.5],[-2051.04,1396.41,6.83,7]]){
      const a=arm(x,-z,-.05,-1),f=wall(a);
      post(a(.29,-.28),.18,h,.069,steel);
      if(h>4){
        f(1.06,2.31,-.39,4.63,.57,.61,trim);
        for(let j=0;j<6;j++)f(1.22,2.11,-.722,4.44+j*.082,.041,.046,iron);
      }
      for(let k=.47;k<w-.24;k+=1.46)rod(a(k,-.14),a(k,-.96),2.59,3.05,.033,steel);
    }
    const canopy=arm(-2067.45,-1327.30,-.058,-.998);
    const roof=e=>3.12+1.02*Math.sqrt(Math.max(0,1-(2*e/4.95-1)**2));
    for(let s=.5;s<=18.6;s+=3){
      for(let j=0;j<12;j++){
        const e=4.95*j/12,t=e+4.95/12;
        rod(canopy(s,e),canopy(s,t),roof(e)-.095,roof(t)-.095,.045,pale);
      }
      if(s<18)wall(canopy)(s+.89,s+2.11,2.47,3.92,.09,.26,pale);
    }
    for(const s of [2.13,8.12,14.14])bench(canopy,s,.88);
  }

  if(visible([-2071,-1496])){
    // Parked bicycles occupy only a subset of the actual lock positions.
    // The front wheels engage the rack; the rear wheels point to the road.
    for(const i of [0,1,3,7,11,12,17,18,21,24,27]){
      const n=1481.7+i*1.12;
      const x=n<1493?-2066.7-(n-1474)*1.3/19:n<1502.7?-2068:-2068.05+(n-1502.7)*1.85/16.4;
      const bike=arm(x-4.94,-n,1,.05),f=wall(bike);
      for(const s of [.37,1.49]){
        ring(bike,s,0,.414,.308,.039,dark);
        for(const angle of [.01,1.05,2.1]){
          const d=Math.cos(angle)*.31,h=.31*Math.sin(angle);
          rod(bike(s-d,0),bike(s+d,0),.414-h,.414+h,.012,steel);
        }
      }
      const tube=(s,y,t,h,c=ochre,w=.035)=>rod(bike(s,0),bike(t,0),y,h,w,c);
      tube(.37,.41,.57,1.13,pale);
      tube(.53,.88,1.03,.39);
      tube(1.03,.39,1.49,.41);
      tube(1.03,.39,1.17,.96);
      tube(1.17,.87,1.49,.41);
      f(1,1.32,0,.994,.07,.19,dark);
      f(.04,.39,0,.94,.26,.34,0x9da59e);
      f(.01,.4,0,1.073,.032,.37,dark);
      rod(bike(.56,-.3),bike(.56,.3),1.14,1.14,.037,dark);
    }
    const stop=arm(-2070.5,-1533.15,.106,-.9944),board=wall(stop);
    for(const m of [-.98,.04,1.06]){
      board(m-.39,m+.39,-.61,1.51,1.31,.044,pale);
      board(m-.39,m+.39,-.64,2.06,.18,.035,m<0?0x883f42:blue);
      for(let k=0;k<8;k++){
        const y=.98+k*.117;
        board(m-.3,m+.28-(k%3)*.057,-.642,y,.025,.028,steel);
        board(m-.34,m-.29,-.645,y,.055,.029,k%2?brick:blue);
      }
    }
    for(const i of [0,2,3,5,9,10,11])car((a,b)=>lot(2.25+i*2.51-b,6.43+a),i,.08);
  }

  // Eastern tunnel mouth. The plaque and masonry sit above the original
  // tunnel vault. The gold inscription reads from right to left.
  if(visible([-2116,-1599])){
    const at=arm(-2134,-1604,22,8),f=wall(at),across=wall((r,s)=>at(s,r));
    plaque(at(.744,0),at(2,0),6.41,4.56,.745,'道隧灣子西','#353839','#d3ad74');
    for(const d of [-1,1]){
      across(-2.44,2.44,.78,6.41+d*.431,.095,.21,trim);
      post(at(.78,2.39*d),5.97,6.84,.058,trim);
      for(let j=0;j<6;j++)across(3.12*d,3.85*d,.632,.34+j*.42,.034,.081,iron);
      // Four-storey elevations framing the pedestrian forecourt, kept
      // behind both the raised beds and the tunnel mouth stonework.
      const r=d*7.8;
      f(7,27,r,6.56,13.05,.64,d>0?0xcba99a:0xdfd4bf);
      for(const y of [1.84,5.02,8.2,11.38]){
        windows(at,7.4,26.7,r-.38*d,y,5,-d,1.97);
        f(6.94,27.06,r-.63*d,y+1.28,.22,1.29,trim);
      }
      for(let s=7;s<28;s+=4)f(s-.1,s+.1,r-.45*d,6.51,12.98,.54,pale);
      panel(at(7,r),at(7,r+6*d),6.54,13.03,.22,0xb9a793);
      f(7,27,r+3*d,13.11,.24,6.36,trim);
      for(let t=9.1;t<26;t+=4){
        for(let j=0;j<6;j++)post(at(t+j*.4,6.97*d),7.24,9.29,.031,iron);
        f(t-.13,t+2.16,6.97*d,7.27,.097,.38,iron);
      }
    }
    // Look west from Linhai 2nd Rd. Retain the two side walls and
    // close their street ends with the distinct shop fronts.
    // r grows towards the lane by the barber, away from Dengshan St.
    const jamb=(r,t,h,col)=>{
      const a=Math.min(r,t),b=Math.max(r,t),w=b-a;
      across(a,b,26.72,(h+3)/2,h-3,.6,col);
      f(12,26.96,t,h/2,h,.28,col);
      f(12,26.96,(a+b)/2,h-.07,.15,w,col);
      across(a+.045,b-.045,26.01,1.51,2.96,.14,0x30414a);
      for(const v of [a+.18,(a+b)/2,b-.18])across(v-.114,v+.114,27.28,1.52,3.04,.41,col);
      across(a,b,27.03,2.99,.22,1.47,trim);
      for(let i=0;i<Math.floor((h-3)/3.04);i++){
        const y=4.92+i*3.04;
        for(const [l,u] of w>6?[[a+.41,a+w*.46],[a+w*.54,b-.41]]:[[a+.42,b-.43]]){
          across(l,u,27.065,y,1.69,.12,r<0?0x57727b:0x50728b);
          for(let j=1;j<4;j++){
            const x=l+(u-l)*j/4;
            across(x-.028,x+.028,27.15,y,1.68,.072,trim);
          }
          across(l-.1,u+.1,27.12,y-1,.12,.4,trim);
          if(r===4.1||r===-8.98){
            across(l,u,27.44,y-.46,.083,.08,pale);
            for(let n=l;n<u;n+=.29)rod(at(27.44,n),at(27.44,n),y-.9,y-.45,.024,pale);
          }
        }
      }
    };
    jamb(4.1,8.91,13.1,0xc1c2c5);
    jamb(8.91,17.82,13.1,0xbc9682);
    jamb(-4.21,-8.98,12.93,0x484952);
    jamb(-8.98,-16.85,10.06,0xc9a591);
    jamb(-16.85,-23.1,12.74,0xb4a999);
    for(const r of [4.1,-4.21,8.91,-8.98])f(14,26.91,r,6.51,12.96,.17,r>0?0xbabdc0:0x68645f);
    for(const v of [9.31,13.18,17.4])across(v-.26,v+.26,27.33,1.6,3.19,.85,0x49403c);
    for(let i=0;i<7;i++)across(8.93,17.8,27.055,3.98+1.47*i,.19,.08,0xac7460);
    across(8.91,17.82,27.66,3.16,.92,.29,0xc64c39);
    across(8.91,17.82,27.85,3.62,.11,.09,0xa3be57);
    plaque(at(27.829,13.36),at(29,13.36),3.16,4.13,.83,'捷特快剪','#bf4a38','#fffbdd');
    // North shop and the vertical university sign beside the sails.
    across(-8.94,-4.4,27.81,3.02,.24,1.06,0x23558a);
    for(const v of [-8.44,-6.51])across(v-.12,v+.12,27.4,7.48,6.75,.69,pale);
    across(-8.57,-6.4,27.43,4.14,.18,.71,pale);
    across(-6.34,-4.55,27.48,8.4,2.82,.31,0x922e29);
    across(-5.05,-4.08,27.92,8.31,5.08,.55,pale);
    [...'國立中山大學'].forEach((c,i)=>
      plaque(at(28.214,-4.56),at(29,-4.56),10.21-i*.755,.82,.795,c,'#e6e3d8','#1f262e'));
    // Retracted arcade in the alley and the metal awning on its far side.
    for(let i=0;i<17;i++){
      const r=-22.88+i*.334;
      across(r,r+.331,27.94,3.24,.17,1.48,i%2?iron:trim);
      across(r,r+.331,28.63,3.07,.32,.13,i%2?iron:trim);
    }
    // Keep the two side streets open. Do not extend the façades across
    // the actual gaps north or south of this row.
    for(const r of [-3.76,4.18]){
      post(at(28.9,r),.08,5.42,.089,steel);
      for(const y of [.18,.65,1.12])post(at(28.9,r),y,y+.21,.104,ochre);
      const k=Math.sign(r);
      across(k*.7,r,28.9,5.28,.134,.13,steel);
      across(k*.41,k*1.52,28.9,5.03,.41,.34,dark);
      for(const j of [.61,.97,1.33])rod(at(29.05,k*j),at(29.28,k*j),5.03,5.03,.137,0x273638);
    }
    // Utility cabinets beyond the last clipped crown, short of the
    // Dengshan intersection and wholly behind the painted walk.
    for(const [m,c] of [[-58.05,0x5d826e],[-59.27,steel],[-60.38,steel],[-61.49,steel]]){
      wall(lh)(m-.52,m+.52,-14.85,.91,1.59,.68,c);
      wall(lh)(m-.54,m+.54,-14.85,1.75,.11,.73,trim);
    }
    for(let i=0;i<20;i++){
      const a=i*Math.PI/20,b=(i+1)*Math.PI/20;
      rod(at(.67,3.64*Math.cos(a)),at(.67,3.64*Math.cos(b)),2.48+2.96*Math.sin(a),2.48+2.96*Math.sin(b),.10,0xc9b999);
    }
    for(const i of [0,1,5,7,8])car((x,z)=>lh(-49.6+i*2.8-z,7.75+x),i,.09);
  }

  const along=wall(lh),side=wall((r,s)=>lh(s,r));
  function returns(s,r0,r1,dir,levels=2){
    const a=Math.min(r0,r1),b=Math.max(r0,r1);
    for(let j=0;j<levels;j++){
      const y=2+j*3.32;
      windows((r,s)=>lh(s,r),a,b,s+.13*dir,y,Math.max(2,Math.floor((b-a)/3.6)),dir);
      side(a,b,s+.16*dir,y+1.35,.19,.48,trim);
    }
  }
  if(visible(lh(123,0))){
    // Continue the school's arched openings around the courtyard wings.
    for(const [s,r,dir,count] of [[86.92,-37.4,-1,6],[178.56,-44.5,1,4],[114.12,-37.5,1,3]]){
      const end=r-3.61*count;
      returns(s,r,end,dir,3);
      for(let j=0;j<count;j++){
        const m=r-1.805-j*3.61;
        for(const y of [2.16,5.48,8.8]){
          const point=a=>P(lh(s+.37*dir,m+1.29*Math.cos(a)),y+.99*Math.sin(a));
          for(let k=0;k<6;k++)beam(point(k*Math.PI/6),point((k+1)*Math.PI/6),.082,pale);
        }
      }
    }
    for(const s of [74.27,206.88]){
      side(-56,-16,s,.37,.62,.41,0xb7a99c);
      for(const y of [.84,1.71])side(-56,-16,s,y,.071,.081,iron);
      for(let r=-16;r>=-56;r-=2)post(lh(s,r),.61,1.78,.054,steel);
      for(let r=-24;r>=-52;r-=7)tree(...lh(s+(s>100?-1.6:1.6),r),.87,.92);
    }
    for(const m of [79.77,85.32,96.42,159.77,170.87,183.77,189.32])
      car((x,z)=>lh(m+x,-7.86+z),Math.floor(m),.071);
    street((s,r)=>lh(219.55+r,-13.63+s),0,0,'鼓波街');
    for(const m of [90.2,91.3,94.1,95.2,99.3,101.1,152.5,155.6,169.1,203.1])
      scooter((x,z)=>lh(m-z,5.62+x),.08,Math.floor(m));
  }
  // Deep reveals behind the existing awnings. Appliances and braces
  // remain above head height, even at the bottleneck past the church.
  for(const [a,b,r] of [[14,20,12.15],[43.2,52,10.91],[52.15,59.55,10.91],
    [68.8,76.8,5.02],[149.7,157.3,6.5],[164,173,7.21],[174.2,181,7.37],[199,206,7.7],
    [232.9,248.5,7.44],[252.4,263,8.48],[273,286.96,6.1],[288.55,303.5,6.24],
    [240,247,-12.6],[248,257,-12.9],[257,263,-12.9],[263,268,-12.8],[287,294,-12.1],
    [294.5,301,-12.3],[353,359.3,-12.41],[365.4,372.8,-11.43],[373.1,381.44,-11.51],
    [401.7,410,-13.1],[410,415,-13.1],[416.2,422,-12.94],[422,431,-12.9],
    [456.95,465.7,-10.51],[490,503.94,-11.14],[516.5,529.2,-10.24]]){
    if(!visible(lh(a,r)))continue;
    const d=-Math.sign(r),mid=(a+b)/2;
    along(a+.04,b-.04,r-d*.17,5.33,3.48,.29,a%2>1?0xc6ad8f:0xbab3a7);
    windows(lh,a+.13,b-.15,r+.072*d,5.49,b-a>9?3:2,d,1.79);
    along(a,b,r+d*.24,7.03,.21,.77,trim);
    for(const m of [a+.22,b-.22])post(lh(m,r+.29*d),3.36,7,.048,steel);
    if(Math.floor(a)%3){
      along(mid-.48,mid+.48,r+.39*d,4.87,.67,.74,0xb5b8b1);
      const p=lh(mid,r+.8*d);
      rod(lh(mid,r+.74*d),p,4.86,4.86,.232,iron);
      for(let k=-2;k<=2;k++)along(mid-.22,mid+.22,r+.82*d,4.86+k*.081,.024,.026,trim);
    }
    if(r>6||r< -11.5){
      along(a+.36,b-.34,r-d*.29,1.53,2.94,.11,glass);
      for(let m=a+.39;m<b-.4;m+=1.24)post(lh(m,r-.2*d),.1,3,.041,steel);
      along(a+.23,b-.26,r-.19*d,2.37,.08,.11,pale);
    }
  }

  if(visible(lh(361,0))){
    for(const m of [273.4,277.3,281.3]){
      for(const h of [8.9,12.1,14.85]){
        along(m-.9,m+.9,-9.59,h-.78,.15,.37,0xd6b399);
        post(lh(m,-9.59),h-.72,h+.72,.036,trim);
      }
    }
    for(const m of [270,284.8])returns(m,-42.6,-16,m===270?-1:1,3);
    for(let j=0;j<3;j++)along(273.84,280.96,-13.15-j*.51,.16+j*.087,.14,.51,0xb8ae9e);
    for(const s of [275.82,278.46])post(lh(s,-14.71),1.03,1.67,.031,ochre);
    for(const m of [355.77,366.87,372.42])car((x,z)=>lh(m+x,-7.66+z),Math.floor(m),.07);
    returns(434.5,-31.56,-22.8,-1);
    returns(450.4,-31.56,-22.8,1);
    windows(lh,434.85,450,-32.12,5.41,5,-1,1.88);
    for(const m of [438.1,443.9,447.2]){
      along(m-.99,m+.99,-21.9,2.71,.62,.097,glass);
      for(const t of [-.94,0,.94])post(lh(m+t,-21.85),.25,3.2,.044,trim);
    }
    for(const m of [446.15,464.55])returns(m,10.7,20.5,m<450?-1:1,3);
    for(const m of [449.7,453.8,457.85,461.45]){
      along(m-1.72,m+1.72,10.15,1.69,3.1,.14,glass);
      along(m-1.7,m+1.7,10.04,2.64,.071,.09,trim);
      post(lh(m,10.03),.15,3.21,.055,pale);
    }
    plaque(lh(455.6,9.12),lh(455.6,7),3.60,3.4,.49,'中華郵政','#356348','#e4ecda');
    street((s,r)=>lh(466.65+r,-14.1+s),0,0,'臨海一路');
  }

  if(visible(lh(594,-41))){
    for(const r of [-17.48,-25.37,-33.33,-40.83]){
      const m=r< -37?554.32:558.46;
      for(const d of [-1,1]){
        const x=m+d*2.38;
        along(x-.68,x+.68,r,5.18,.08,.43,pale);
        rod(lh(m+d*.46,r+.99),lh(m+d*1.21,r+1.44),1.92,.76,.04,dark);
        post(lh(m+d*1.21,r+1.44),.76,1.96,.039,dark);
        post(lh(m+d*1.21,r+1.44),1.91,2.25,.071,d>0?0x3e8363:brick);
      }
    }
    for(let m=547.2;m<567;m+=1.8)post(lh(m,-47),1,3.91,.058,trim);
    for(const s of [607.1,610.4,613.7,617,620.3]){
      along(s-.74,s+.74,-24.37,1.02,.28,.24,0xb9aa86);
      for(let i=0;i<4;i++)post(lh(s-.62+i*.4,-24.31),.38,1.12,.037,steel);
    }
    // Walk toward the rail platforms and the rear of the former depot.
    const depot=arm(...lh(613.7,-56.8),.8525,.5228);
    windows(depot,.12,8.86,.08,2.39,3,1,2.16);
    for(const m of [627,638,646,655]){
      tree(...lh(m,-48.35),.94,1.07);
      bench(lh,m,-50.25);
    }
    for(const m of [625,633,641,649]){
      along(m,m+7.96,-55.13,.35,.14,.19,iron);
      along(m,m+7.96,-55.13,.99,.092,.137,iron);
      for(let k=0;k<4;k++)post(lh(m+k*2,-55.13),.07,1.08,.055,steel);
    }
  }
}
