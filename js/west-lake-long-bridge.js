// OSM 914568046 is the shorter, southern branch alongside the main
// wooden deck (71001367). The southern perimeter below comes from the
// bridge outline 1093723499. They meet twice on the SAME long bridge.
// This is scenery only; no extra route or accessible entrance is implied.
const lower=[[1281.3,-4691.5],[1295.9,-4688.3],[1305.7,-4687.7],[1313.1,-4689.5],[1318.2,-4692.4]];
const outside=[[1278.3,-4687.7],[1284,-4688.1],[1288.4,-4687.2],[1297.4,-4685.6],[1305.4,-4685.8],[1313.4,-4687],[1320,-4690]];
const interpolate=(a,b,t)=>a+(b-a)*t;
function zAt(line,x){
  const i=line.findIndex((p,j)=>j>0&&p[0]>=x),a=line[i-1],b=line[i];
  return interpolate(a[1],b[1],(x-a[0])/(b[0]-a[0]));
}
const east=1318.2,west=1281.3;
// End line of bridge-area way 1093723499. The centreline continues a
// further two metres onto the landing, then the adopted walk turns across
// it. Extending both rails to that centreline end blocks the return trip.
export function woodRailEnd(edge,side,lo,hi){
  if(edge.i<13)return hi;
  const westEdge=p=>p[1]-(-4660.1+(p[0]-1242.2)*2/5.1);
  const a=westEdge(edge.point(lo,side)),b=westEdge(edge.point(hi,side));
  if(a>=0)return lo;
  return b<=0?hi:interpolate(lo,hi,-a/(b-a));
}
export function hasLowerGallery(edge,x){
  return edge.span.id==='71001367'&&x>west&&x<east;
}
export function westLakeGallery({edges,group,P,beam,panel}){
  // Only the central interconnecting bay has the secondary walkway.
  const upper=edges.filter(e=>e.span.id==='71001367'&&e.i>=3&&e.i<8);
  function profile(x){
    const e=upper.find(v=>x>=v.b[0]-.001&&x<=v.a[0]+.001);
    const t=(x-e.a[0])/(e.b[0]-e.a[0]),p=e.point(t,-e.span.width/2);
    const out=zAt(outside,x)-.13;
    const inside=p[1],top=e.height(t)+.14;
    return {x,inside,out,top,width:Math.max(.16,out-inside)};
  }
  const oneTread=.51,steps=9,drop=1.47,w0=west+1.1,e0=east-1.1;
  const changes=[w0,e0,...upper.map(e=>e.a[0]),...outside.map(p=>p[0]),...lower.map(p=>p[0])];
  for(let j=0;j<=steps;j++)changes.push(w0+j*oneTread,e0-j*oneTread);
  const xs=[...new Set(changes.filter(x=>x>=w0&&x<=e0).map(x=>+x.toFixed(3)))].sort((a,b)=>a-b);
  const depression=x=>Math.min(steps,Math.floor((Math.min(x-w0,e0-x)+.001)/oneTread))*drop/steps;
  const verts=[],colors=[],tint=new THREE.Color();
  function quad(a,b,c,d,color){
    tint.setHex(color).convertSRGBToLinear();
    for(const v of [a,b,c,a,c,d]){verts.push(...v);colors.push(tint.r,tint.g,tint.b);}
  }
  const at=(p,f,y)=>[p.x,y,interpolate(p.inside,p.out,f)];
  // Both mouths appear as stair openings in the dated panoramas. Width
  // follows the bridge outline. Riser count/height are representative.
  let previousAmount=0;
  for(let i=1;i<xs.length;i++){
    const a=profile(xs[i-1]),b=profile(xs[i]),amount=depression((a.x+b.x)/2);
    const ha=a.top-amount,hb=b.top-amount;
    quad(at(a,0,ha),at(b,0,hb),at(b,1,hb),at(a,1,ha),0xa57460);
    quad(at(a,0,ha),at(b,0,hb),at(b,0,b.top),at(a,0,a.top),0x9b7562);
    quad(at(a,1,ha-.19),at(b,1,hb-.19),at(b,1,hb),at(a,1,ha),0x746154);
    if(Math.abs(previousAmount-amount)>.01)quad(at(a,0,ha),at(a,1,ha),at(a,1,a.top-previousAmount),at(a,0,a.top-previousAmount),0x825e50);
    previousAmount=amount;
    for(const h of [.36,.55,.72,.88,1.06]){
      beam(P([a.x,a.out],ha+h),P([b.x,b.out],hb+h),h===1.06?.045:.021,0xd6d9d2);
    }
  }
  for(let x=w0+.12;x<e0;x+=1.96){
    const p=profile(x),base=p.top-depression(x);
    beam(P([x,p.out],base+.03),P([x,p.out],base+1.06),.045,0xebebe1);
  }
  for(const [end,start] of [[west,w0],[east,e0]]){
    const a=profile(end),b=profile(start);
    const apex=at(a,0,a.top),outer=at(b,1,b.top),inner=at(b,0,b.top);
    quad(apex,outer,inner,apex,0xa57460);
    for(const h of [.36,.55,.72,.88,1.06]){
      beam(P([a.x,a.inside],a.top+h),P([b.x,b.out],b.top+h),h===1.06?.045:.021,0xd6d9d2);
    }
  }
  // The 2011 image shows an open slatted canopy. The January 2018
  // and October 2020 views show reddish panels on the same supports.
  // Use the later appearance; retain the open lower waterside railing.
  const roofStart=w0+5.9,roofEnd=e0-6.4;
  const roofXs=[roofStart,...xs.filter(x=>x>roofStart&&x<roofEnd),roofEnd];
  for(let i=1;i<roofXs.length;i++){
    const a=profile(roofXs[i-1]),b=profile(roofXs[i]);
    const vertex=(p,s,h)=>[p.x,p.top+h,p.inside+s];
    quad(vertex(a,0,.60),vertex(b,0,.60),vertex(b,2.05,.52),vertex(a,2.05,.52),0xa77263);
    quad(vertex(a,0,.04),vertex(b,0,.04),vertex(b,0,.60),vertex(a,0,.60),0x81574a);
    quad(vertex(a,2.05,.43),vertex(b,2.05,.43),vertex(b,2.05,.52),vertex(a,2.05,.52),0xc4b7a2);
  }
  for(let x=roofStart+.6;x<roofEnd;x+=3.75){
    const p=profile(x),foot=p.top-drop,z=p.inside+1.94;
    panel([x-.035,z],[x+.035,z],(p.top+.45+foot)/2,drop+.45,.10,0xdcded4);
    const q=profile(x+.78);
    panel([x,p.inside+.52],[q.x,q.inside+.52],foot+.43,.12,.43,0x9f7662);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  mesh.name='西湖跨湖長橋下層觀景區';group(1300,-4689).add(mesh);
}
