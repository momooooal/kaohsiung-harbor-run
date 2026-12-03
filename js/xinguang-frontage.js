import {xinguangReturn} from '../data/xinguang-junction.js';

// November 2025 walking sequence, steady-S46. The origin is the actual
// pedestrian panorama, westbound. Positive side is toward the shopfronts.
const origin=[1528.4399,-195.4405],end=[1456.1368,-172.8807];
const length=Math.hypot(end[0]-origin[0],end[1]-origin[1]);
const dx=(end[0]-origin[0])/length,dz=(end[1]-origin[1])/length;
const chain=p=>(p[0]-origin[0])*dx+(p[1]-origin[1])*dz;
const at=(d,s)=>[origin[0]+dx*d+dz*s,origin[1]+dz*d-dx*s];
// North-facing footprints of the two adjoining buildings. Keep their break.
const frontage=d=>d<=23.3?6.44+.052*d:4.30+.045*(d-24.7);
const westVerge=d=>-2.8+.011*(Math.min(d,145)-89)+Math.max(0,d-145)*.071;
const treeRows=[['westKerb',1351.3,-137.2],['eastKerb',1455.9,-176.2],['median',1348.8,-142.6],['median',1453.8,-179.8]];
export const xinguangTreeRow=p=>treeRows.find(([,x,z])=>Math.abs(p[0]-x)<.55&&Math.abs(p[1]-z)<.55)?.[0];
export function xinguangTreePosition(row,p){
  const d=chain(p);
  if(row==='westKerb')return at(d,westVerge(d));
  if(row==='eastKerb'&&d>=0&&d<76)return at(d,-3.13);
  return p;
}

export function xinguangPavers(material,forecourt=false){
  const gridSize=forecourt?'vec2(.78,.37)':'vec2(.62)';
  const inlays=forecourt?'step(7.5,mod(floor(grid.x),10.))':'(1.-step(.5,mod(floor(grid.x),4.)))*(1.-step(.5,mod(floor(grid.y),4.)))';
  const stone=forecourt?'vec3(.52,.53,.52)':'vec3(.60,.57,.53)';
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 p=vUv*5.-vec2(1528.4399,-195.4405);
      vec2 axes=vec2(dot(p,vec2(-.9546,.2978)),dot(p,vec2(.2978,.9546)));
      vec2 grid=axes/${gridSize},edge=abs(fract(grid)-.5);
      float nearTile=1.-smoothstep(.15,.6,max(fwidth(grid.x),fwidth(grid.y)));
      float inset=${inlays};
      diffuseColor.rgb=mix(diffuseColor.rgb,${stone},.74)
                        *mix(vec3(.98,.96,.93),vec3(.33,.36,.38),inset*nearTile);
      diffuseColor.rgb*=1.-.16*nearTile*smoothstep(.43,.49,max(edge.x,edge.y));`);
  };
  material.customProgramCacheKey=()=>forecourt?'xinguang-forecourt':'xinguang-shops';
}

export function xinguangSidewalk(line,width,strip,quad){
  if(line[0][0]===1337.4&&line[0][1]===-119.3){
    const a=line[0],b=line[1],c=line[2];
    strip([a,b],width,'path',.069);
    // The newer tower is set back from this through sidewalk. Its driveway
    // lies on the building side; the granite footway stays at street level.
    const cut=176,turn=chain(b),start=chain(c);
    for(const [from,to] of [[start,117],[117,cut],[cut,turn]]){
      const curb=d=>westVerge(d)+.34;
      quad(at(from,curb(from)),at(from,8.4),at(to,curb(to)),at(to,8.4),.069,'xinguangGranite');
    }
    return true;
  }
  if(line[0][0]!==1453.9||line[0][1]!==-168.9)return false;
  // Match the existing sidewalk at both ends. The shop wall and planted
  // verge independently bound the wider tiled surface visible from the camera.
  const a=line[0],b=line[1],da=chain(a),db=chain(b);
  const edge=d=>[a[0]+(d-da)/(db-da)*(b[0]-a[0]),a[1]+(d-da)/(db-da)*(b[1]-a[1])];
  strip([a,edge(76.2)],width,'path',.069);
  strip([edge(0),...line.slice(1)],width,'path',.069);
  for(const [from,to] of [[0,23.3],[23.3,24.7],[24.7,65],[65,76.2]]){
    quad(at(from,-3.0),at(from,frontage(from)),at(to,-3.0),at(to,frontage(to)),.069,'xinguangPavers');
  }
  // The tactile strip turns toward the pedestrian crossing at the western
  // shop corner, before the side street. It is a surface marking only.
  quad(at(72.2,-2.20),at(72.2,2.92),at(72.72,-2.20),at(72.72,2.92),.073,'tactileSand');
  return true;
}

// Paint the zebra only between the two kerbs. The mapped cycling crossing
// also includes its approach and the median and cannot supply this centreline.
const metre=([lat,lon])=>[(lon-120.29)*102820,(22.61-lat)*110750];
const armEnds=new Map([['1520.1,-269.9',4],['1537.4,-220.2',8]]);
// These are directional control nodes on two vehicle lanes, not two poles
// standing in the pedestrian crossing. The actual mast is on the south apron.
export const xinguangSignalControl=p=>(p[0]===1536.5 && p[1]===-211.8)||(p[0]===1537.8 && p[1]===-207.3);
const southCorner=metre(xinguangReturn[9]),median=metre(xinguangReturn[8]);
const reach=Math.hypot(southCorner[0]-median[0],southCorner[1]-median[1]);
const southX=(southCorner[0]-median[0])/reach,southZ=(southCorner[1]-median[1])/reach;
const cornerAt=(d,west)=>[southCorner[0]+southX*d-southZ*west,southCorner[1]+southZ*d+southX*west];
export function xinguangZebra(line,quad){
  const i=armEnds.get(line[0].join());
  if(i===undefined)return false;
  const a=metre(xinguangReturn[i]),b=metre(xinguangReturn[i+1]);
  const span=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/span,uz=(b[1]-a[1])/span;
  const p=(d,s)=>[a[0]+ux*d-uz*s,a[1]+uz*d+ux*s];
  const count=Math.floor((span-.65)/1.02),step=(span-.65)/count;
  for(let j=0;j<count;j++){
    const d=.35+j*step;
    quad(p(d,-1.60),p(d,1.60),p(d+.47,-1.60),p(d+.47,1.60),.084,'line');
  }
  return true;
}

export function xinguangStreetShops({nearby,key,panel,beam,P}){
  if(!nearby.has(key(...origin)))return;
  // Street-level south landing, looking north (November 2025). The central
  // tactile approach is open between the granite posts. The solar mast and
  // pedestrian head stand on the building side of the red kerb.
  const signal=cornerAt(2.25,-3.35);
  beam(P(signal,.08),P(signal,4.15),.094,0xa6ada9);
  panel(cornerAt(2.25,-3.58),cornerAt(2.25,-3.11),2.72,.64,.24,0x38433f);
  panel(cornerAt(1.93,-3.35),cornerAt(2.69,-3.35),4.15,.10,.54,0xc1c9be);
  for(const s of [-6.25,-4.7,-2.55,-1.43,2.55,4.2]){
    const p=cornerAt(2.0,s);
    beam(P(p,.08),P(p,.74),.139,0x95958a);
    beam(P(p,.57),P(p,.70),.145,0xb49655);
  }
  panel(cornerAt(5.4,.47),cornerAt(1.10,.47),.082,.012,.43,0xc6ab70);
  panel(cornerAt(1.10,.47),cornerAt(1.10,-.98),.082,.012,.43,0xc6ab70);
  function wall(a,b,out,y,h,depth,ink){panel(at(a,frontage(a)-out),at(b,frontage(b)-out),y,h,depth,ink);}
  // The opening sides return to the set-back glazing on the mapped wall.
  // Keep the public sidewalk separate from the private entrance behind it.
  function shop(a,b,style,ink){
    const mid=(a+b)/2,width=b-a;
    const face=style==='recess'?0x363c39:style==='shutter'?0x929b93:0x607c82;
    wall(a,b,.16,1.77,3.31,.19,face);
    if(style==='shutter'){
      for(let y=.4;y<3.28;y+=.17)wall(a+.16,b-.16,.28,y,.045,.065,0x6b756e);
    }else{
      for(const d of [a+.18,mid,b-.18])wall(d-.038,d+.038,.31,1.7,2.94,.08,0xadaaa0);
      wall(a+.12,b-.12,.29,2.77,.093,.074,0x82928f);
      wall(a+.35,b-.29,.27,3.04,.32,.085,style==='recess'?0x514e41:0x8ca6a7);
      wall(mid-.12,mid-.075,.34,1.12,.44,.09,0xd0c7b8);
      wall(a+.28,b-.28,.30,.27,.14,.12,0x77766c);
    }
    const lip=style==='recess'?1.08:.53;
    for(const d of [a+.11,b-.11]){
      panel(at(d,frontage(d)-.19),at(d,frontage(d)-lip),1.79,3.44,.22,ink);
    }
    wall(a,b,lip*.54,3.55,.21,lip,ink);
    if(style==='corner'){
      for(const [y,c] of [[3.32,0xf0ecd9],[3.48,0x398b70],[3.6,0x4b99a5]])wall(a,b,.61,y,.13,.11,c);
    }
    if(style==='recess')wall(mid-width*.32,mid+width*.32,.50,.19,.15,.52,0xb3a695);
  }
  shop(.3,5.7,'recess',0x856b5d);shop(5.9,13.9,'shutter',0xd0cdc3);
  shop(14.2,23.1,'glass',0xa58b75);
  shop(25,32,'recess',0x967b68);shop(32.2,38.3,'glass',0xa9b5b1);
  shop(38.5,45.8,'shutter',0xd5d2c8);shop(46,51.2,'glass',0xb17c60);
  shop(51.5,57,'shutter',0x987b66);shop(57.2,63.4,'glass',0xa79176);
  shop(63.6,77,'corner',0x9b806f);
  // The western shop wraps the corner. Follow the actual side of the second
  // footprint; turn its low fascia around the slightly rounded leading edge.
  const cornerS=frontage(77);
  const sideWall=(s,out)=>at(77.2-.0305*(s-cornerS)+out,s);
  panel(sideWall(cornerS+.3,.22),sideWall(17.6,.22),1.79,3.31,.18,0x667b7a);
  for(const s of [cornerS+.4,9.6,12.5,15.4,17.5]){
    panel(sideWall(s-.065,.36),sideWall(s+.065,.36),1.88,3.50,.14,0x9a8370);
  }
  for(const [y,c] of [[3.32,0xf0ecd9],[3.48,0x398b70],[3.60,0x4b99a5]]){
    const arc=[at(77,cornerS-.61),at(77.31,cornerS-.52),at(77.56,cornerS-.27),sideWall(cornerS+.30,.45),sideWall(17.6,.45)];
    for(let j=1;j<arc.length;j++)panel(arc[j-1],arc[j],y,.13,.105,c);
  }
  for(const [a,b] of [[12,21],[35,45],[62,71]]){
    panel(at(a,-3.13),at(b,-3.13),.18,.23,1.21,0x9a9587);
    panel(at(a+.11,-3.13),at(b-.11,-3.13),.51,.53,1.02,0x687f44);
  }
  // The paved pockets between the trees hold scooters. Only fixed bay lines
  // are modeled; parked vehicles in a given panorama are not permanent.
  for(const [a,b] of [[.5,10],[23,34],[47.5,60.5]]){
    panel(at(a,-4.27),at(b,-4.27),.067,.012,.11,0xe5e2cb);
    for(let d=a;d<b;d+=1.05)panel(at(d,-4.25),at(d,-3.30),.067,.012,.071,0xe5e2cb);
  }
  // Two short markers guard the corner but leave the pedestrian crossing free.
  for(const s of [-2.36,2.3]){const p=at(75.5,s);beam(P(p,.14),P(p,.72),.085,0xada696);}
  // West of the crossing, a set-back tower replaces the row of small shops.
  // Keep openings in its low granite planters at the driveway and doors.
  for(const [a,b,s] of [[91,107,6.6],[109,117,7.5],[124,131,9.4],[155,167,8.7],[172,183,8.2]]){
    panel(at(a,s),at(b,s),.56,.87,1.04,0x767a72);
    panel(at(a+.15,s),at(b-.15,s),1.08,.36,.89,0x6b8144);
  }
  for(const [a,b] of [[91,101],[106,117],[126,132],[155,172]]){
    panel(at(a,westVerge(a)),at(b,westVerge(b)),.21,.25,.54,0xaaa69b);
    panel(at(a+.12,westVerge(a)),at(b-.12,westVerge(b)),.54,.47,.49,0x71884a);
  }
  const towerSide=d=>14.1+.004*(d-121);
  const base=(a,b,offset,y,h,width,ink)=>panel(at(a,towerSide(a)-offset),at(b,towerSide(b)-offset),y,h,width,ink);
  base(121,193,.16,1.85,3.5,.16,0x4e5755);
  for(const [a,b] of [[121.4,130.8],[142,155],[169.5,184.5]]){
    base(a,b,.80,4.26,.24,1.55,0x756b55);
    for(let d=a+.18;d<b;d+=1.23)base(d,d+.12,.43,6.15,3.6,.62,0xb1a286);
    for(const d of [a+.20,b-.20])base(d-.11,d+.11,1.30,2.03,3.89,.25,0x666760);
  }
}
