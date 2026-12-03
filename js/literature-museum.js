// OSM 323772775, 高雄文學館, 民生二路39號. The two-storey plan and
// staircase towers are on the library's own floor plans (KSML 83/1395).
// North of the building gOPf19v4Tf0WGn8zSxBkyw (2015-11, SW) shows the
// two round bays and intervening facade facing Minsheng Rd. The 2026-06
// view JvLkDgEQeZg_NXgy4DpMjA from Minsheng Rd confirms the grey base,
// entrance apron and pale pilasters. Trees obscure parts of the elevation.
// Heights are illustrative. The south footway is not a verified entrance.
export const isLiteratureMuseum = ring => Math.round(ring[0][0]) === 809 && Math.round(ring[0][1]) === -1714;

export function literatureMuseum(ring, height) {
  const west = ring[3], east = ring[4];
  const width = Math.hypot(east[0]-west[0],east[1]-west[1]);
  const ux = (east[0]-west[0])/width, uz = (east[1]-west[1])/width;
  const ox = (west[0]+east[0])/2, oz = (west[1]+east[1])/2;
  const plan = ring.slice(0,-1).map(([x,z])=>[(x-ox)*ux+(z-oz)*uz,-(x-ox)*uz+(z-oz)*ux]);
  const world = ([u,v],y)=>[ox+u*ux-v*uz,y,oz+u*uz+v*ux];
  const mix = (a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const positions=[], colors=[], ink = new THREE.Color();
  function triangle(a,b,c,tone) {
    positions.push(...a,...b,...c);
    ink.setHex(tone).convertSRGBToLinear();
    for(let i=0;i<3;i++)colors.push(ink.r,ink.g,ink.b);
  }
  const quad = (a,b,c,d,tone)=>{triangle(a,b,c,tone);triangle(a,c,d,tone);};
  function wall(a,b,low,high,tone) {
    quad(world(a,low),world(b,low),world(b,high),world(a,high),tone);
  }
  const cap = (polygon,y,tone)=>{
    const triangles=THREE.ShapeUtils.triangulateShape(polygon.map(p=>new THREE.Vector2(...p)),[]);
    for(const [a,b,c] of triangles)triangle(world(polygon[a],y),world(polygon[b],y),world(polygon[c],y),tone);
  };
  const plaster=0xe4e1d6, plinth=0x696e71, trim=0xf0eadb, seam=0xc1beb5;
  const glass=0x607270, mullion=0xabb2ab;
  const eaves=height-.75, centerRoof=height-.20, towerTop=height+.28;

  // Local depth increases towards the park. Refine only the flat northern
  // edge of the coarse mapped envelope. Both towers stay inside its extent.
  const half=width/2, radius=1.65, westTower=-half+radius, eastTower=half-radius;
  function arc(center){
    return Array.from({length:17},(_,i)=>{
      const a=Math.PI*i/16;
      return [center-radius*Math.cos(a),radius-radius*Math.sin(a)];
    });
  }
  const leftArc=arc(westTower),rightArc=arc(eastTower);
  const portalDepth=2.8, innerLeft=westTower+radius,innerRight=eastTower-radius;
  const front=[...leftArc,[innerLeft,portalDepth],[innerRight,portalDepth],...rightArc];
  const envelope=[...plan.slice(0,3),...front,...plan.slice(5)];
  function band(loop,low,high,tone) {
    for(let i=0;i<loop.length;i++)wall(loop[i],loop[(i+1)%loop.length],low,high,tone);
  }
  band(envelope,.06,1.1,plinth);
  band(envelope,1.1,eaves,plaster);
  band(envelope,eaves-.36,eaves-.23,seam);
  band(envelope,eaves-.23,eaves,trim);
  cap(envelope,eaves,0xbbb9ad);
  const head=[...front,[half,4.12],[-half,4.12]];
  band(head,eaves,centerRoof,plaster);cap(head,centerRoof,0xcac7bb);
  for(const arcPoints of [leftArc,rightArc]){
    const back=arcPoints[0][1]+.6;
    const footprint=[...arcPoints,[arcPoints.at(-1)[0],back],[arcPoints[0][0],back]];
    band(footprint,centerRoof,towerTop,trim);cap(footprint,towerTop,0xbbbab0);
    // A narrow opening and ashlar joints follow each curved wall.
    for(let i=0;i<arcPoints.length-1;i++){
      const a=arcPoints[i],b=arcPoints[i+1],c=(arcPoints[0][0]+arcPoints.at(-1)[0])/2;
      const lift=p=>[c+(p[0]-c)*1.01,radius+(p[1]-radius)*1.01];
      for(const y of [3.35,5.55,7.73])wall(lift(a),lift(b),y,y+.027,seam);
      if(i>=6&&i<10)wall(lift(a),lift(b),5.95,7.6,glass);
      if(i===7||i===9)wall(lift(a),lift(mix(a,b,.28)),5.95,7.6,mullion);
    }
  }

  // Window frames and fluted pilasters are modelled on the north and
  // east-side close views. The rear retains separate, simpler window bays.
  function elevation(a,b,bays){
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const outside=[(b[1]-a[1])/len,-(b[0]-a[0])/len];
    const along=(s,d)=>[a[0]+(b[0]-a[0])*s/len+d*outside[0],a[1]+(b[1]-a[1])*s/len+d*outside[1]];
    const strip=(s,t,lo,hi,depth,color)=>wall(along(s,depth),along(t,depth),lo,hi,color);
    for(let i=0;i<bays;i++){
      const u=(i+.5)*len/bays, halfWindow=Math.min(1.22,len/bays*.32);
      for(const y of [1.26,5.2]){
        strip(u-halfWindow-.07,u+halfWindow+.07,y-.06,y+2.24,.034,seam);
        strip(u-halfWindow,u+halfWindow,y,y+2.17,.055,glass);
        strip(u-.038,u+.038,y,y+2.17,.072,mullion);
        for(const h of [.7,1.49])strip(u-halfWindow,u+halfWindow,y+h,y+h+.055,.072,mullion);
      }
      if(i>0){
        const s=i*len/bays;
        strip(s-.29,s+.29,.13,eaves-.3,.09,trim);
        for(const rib of [-.16,0,.16])strip(s+rib-.022,s+rib+.022,.15,eaves-.32,.106,seam);
      }
    }
  }
  for(const [a,b,n] of [[0,1,3],[1,2,2],[5,6,2],[6,7,3],[7,8,2],[8,9,1],[9,11,3],[11,12,1],[12,0,2]])elevation(plan[a],plan[b],n);
  // Model the threshold as a closed visual surface; neither collision nor
  // the geographic route gains an entrance through the building.
  const portal=(s,t,y,h,d,tone)=>wall([s,d],[t,d],y,h,tone);
  portal(-1.45,1.45,.18,3.55,portalDepth-.035,0x4e5656);
  portal(-1.36,1.36,.26,3.36,portalDepth-.055,glass);
  portal(-.045,.045,.26,3.35,portalDepth-.072,mullion);
  portal(-1.36,1.36,2.73,2.82,portalDepth-.072,mullion);
  // The fluted jambs stand forward of the recessed door. Give their
  // sides depth so the same relief reads from either street approach.
  for(const center of [innerLeft+.32,innerRight-.32]){
    const a=center-.36,b=center+.36,frontDepth=portalDepth-.27;
    portal(a,b,.12,eaves,frontDepth,trim);
    wall([a,portalDepth],[a,frontDepth],.12,eaves,seam);
    wall([b,frontDepth],[b,portalDepth],.12,eaves,seam);
    for(const x of [-.22,-.075,.075,.22])portal(center+x-.023,center+x+.023,.20,eaves-.16,frontDepth-.012,seam);
  }
  portal(innerLeft,innerRight,3.58,3.77,portalDepth-.13,seam);
  portal(innerLeft,innerRight,3.77,3.89,portalDepth-.18,trim);
  for(const s of [-2.85,0,2.85]){
    portal(s-.7,s+.7,5.32,7.52,portalDepth-.04,glass);
    portal(s-.033,s+.033,5.32,7.52,portalDepth-.065,mullion);
    portal(s-.7,s+.7,6.49,6.55,portalDepth-.065,mullion);
  }
  // Model only the short paved apron at the front door that the north
  // panorama resolves. No connection to the park-side turnaround is implied.
  const lip=-2.3;
  for(let row=0;row<4;row++){
    const front=lip+(portalDepth-lip)*row/4,back=lip+(portalDepth-lip)*(row+1)/4;
    for(let col=0;col<6;col++){
      const left=innerLeft+(innerRight-innerLeft)*col/6,right=innerLeft+(innerRight-innerLeft)*(col+1)/6;
      cap([[left,front],[right,front],[right,back],[left,back]],.105,(row+col)%2?0xa4a098:0xaaa69e);
    }
  }
  wall([innerLeft,lip],[innerRight,lip],.055,.105,0x827f77);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();geometry.computeBoundingBox();
  return geometry;
}
