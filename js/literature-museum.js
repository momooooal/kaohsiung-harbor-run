// OSM 323772775, 高雄文學館, 民生二路39號. The two-storey plan and
// staircase towers are on the library's own floor plans (KSML 83/1395).
// North of the building gOPf19v4Tf0WGn8zSxBkyw (2015-11, SW) shows the
// two round bays and intervening facade facing Minsheng Rd. The 2026-06
// view JvLkDgEQeZg_NXgy4DpMjA from Minsheng Rd confirms the grey base,
// entrance apron and pale pilasters. Trees obscure parts of the elevation.
// Heights are illustrative. The south footway is not a verified entrance.
import {museumCourtLevel} from './literature-forecourt.js';
export {isLiteratureMuseum} from './literature-forecourt.js';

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
  for(const [a,b,n] of [[0,1,3],[1,2,2],[5,6,2],[6,7,3],[7,8,2],[8,9,1],[11,12,1],[12,0,2]])elevation(plan[a],plan[b],n);
  // Park side, 2015-11 jyZNNdm3BU4tZbgjYlNn9A: a shuttered loading
  // opening below the three upper bays. The venue identifies this as its
  // rear load-in. Its public access and threshold are not established.
  const rear=(plan[9][1]+plan[11][1])/2;
  const rearCentre=(plan[9][0]+plan[11][0])/2;
  const back=(a,b,lo,hi,out,color)=>wall([rearCentre+a,rear+out],[rearCentre+b,rear+out],lo,hi,color);
  for(const s of [-4.5,0,4.5]){
    back(s-1.25,s+1.25,5.12,7.58,.115,seam);
    back(s-1.12,s+1.12,5.24,7.48,.14,glass);
    back(s-.036,s+.036,5.24,7.48,.16,mullion);
    if(s!==0){
      back(s-.95,s+.95,1.18,3.18,.14,glass);
      for(const y of [1.52,2.12,2.73])back(s-.95,s+.95,y,y+.05,.16,mullion);
    }
  }
  back(-2.16,2.16,.16,3.66,.19,seam);
  back(-1.88,1.88,.36,3.29,.21,0x747974);
  for(let y=.38;y<3.28;y+=.19)back(-1.88,1.88,y,y+.026,.23,0x606665);
  // A paved approach with pale longitudinal bands is visible in the park
  // panorama. Retain the closed wall and leave it out of all walking paths.
  for(const [left,right,color] of [[-2.2,-1.92,0xc4c0b4],[-1.92,1.92,0xaba599],[1.92,2.2,0xc4c0b4]]){
    quad(world([rearCentre+left,rear+.22],.36),world([rearCentre+right,rear+.22],.36),
      world([rearCentre+right,rear+10.5],.13),world([rearCentre+left,rear+10.5],.13),color);
  }
  // Model the threshold as a closed visual surface; neither collision nor
  // the geographic route gains an entrance through the building.
  const portal=(s,t,y,h,d,tone)=>wall([s,d],[t,d],y,h,tone);
  portal(-1.45,1.45,.18,3.55,portalDepth-.035,0x4e5656);
  portal(-1.36,1.36,.26,3.36,portalDepth-.055,glass);
  portal(-.045,.045,.26,3.35,portalDepth-.072,mullion);
  portal(-1.36,1.36,2.73,2.82,portalDepth-.072,mullion);
  // The reopened exterior photographed for taiwan.chtsai.org (2025-10-29)
  // resolves the door that foliage partly screens from Minsheng in June 2026.
  // Three nested stone returns lead to the glass. No interior is exposed.
  const threshold=museumCourtLevel+.09;
  for(const [outside,inside,top,depth] of [[2.03,1.81,3.95,1.95],
    [1.81,1.59,3.73,2.21],[1.59,1.40,3.52,2.47]]){
    for(const direction of [-1,1]){
      portal(direction*outside,direction*inside,threshold,top,depth,trim);
      wall([direction*inside,depth],[direction*inside,depth+.27],threshold,top-.18,seam);
    }
    portal(-inside,inside,top-.19,top,depth,trim);
    const soffit=[[-inside,depth],[inside,depth],[inside,depth+.27],[-inside,depth+.27]];
    cap(soffit,top-.19,seam);
  }
  // Narrow projecting glass hood with four inclined hangers over the frame.
  const hoodHalf=2.17,hoodFront=1.12,hoodBack=portalDepth-.19;
  cap([[-hoodHalf,hoodFront],[hoodHalf,hoodFront],[hoodHalf,hoodBack],[-hoodHalf,hoodBack]],4.03,0xaebfb6);
  portal(-hoodHalf,hoodHalf,3.99,4.05,hoodFront,0xa0a8a2);
  for(const u of [-1.93,-.64,.64,1.93]){
    quad(world([u-.023,hoodFront+.03],4.05),world([u+.023,hoodFront+.03],4.05),
      world([u+.023,hoodBack],4.60),world([u-.023,hoodBack],4.60),0x818a84);
  }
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
  for(const [centres,low,high] of [[[-2.83,2.83],.94,3.31],[[-1.52,1.52],5.26,7.55]]){
    for(const s of centres){
      portal(s-.77,s+.77,low,high,portalDepth-.04,0xab9875);
      portal(s-.68,s+.68,low+.08,high-.08,portalDepth-.058,glass);
      portal(s-.030,s+.030,low+.08,high-.08,portalDepth-.078,0xa39779);
      for(const f of [.31,.68])portal(s-.69,s+.69,low+(high-low)*f,low+(high-low)*f+.043,portalDepth-.078,0xa39779);
    }
  }
  // Model only the short paved apron at the front door that the north
  // panorama resolves. No connection to the park-side turnaround is implied.
  const lip=-2.3;
  for(let row=0;row<4;row++){
    const front=lip+(portalDepth-lip)*row/4,back=lip+(portalDepth-lip)*(row+1)/4;
    for(let col=0;col<6;col++){
      const left=innerLeft+(innerRight-innerLeft)*col/6,right=innerLeft+(innerRight-innerLeft)*(col+1)/6;
      cap([[left,front],[right,front],[right,back],[left,back]],museumCourtLevel,(row+col)%2?0xa4a098:0xaaa69e);
    }
  }
  // The short stone panel edged in ochre is visible immediately outside the
  // door. Model its slight rise only here, not as an accessible path across
  // the separate stepped forecourt. Levels are a visual approximation.
  const thresholdFront=-.18,thresholdBack=portalDepth-.08;
  function sill(a,b,tone){
    quad(world([a,thresholdFront],museumCourtLevel+.008),world([b,thresholdFront],museumCourtLevel+.008),
      world([b,thresholdBack],threshold),world([a,thresholdBack],threshold),tone);
  }
  sill(-1.35,-1.27,0xbba56a);sill(-1.27,1.27,0x878b83);sill(1.27,1.35,0xbba56a);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();geometry.computeBoundingBox();
  return geometry;
}
