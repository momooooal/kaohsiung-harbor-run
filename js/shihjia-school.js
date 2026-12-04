import streets from '../data/route-streets.js';
import {shihjiaPoint} from './shihjia-alignment.js';

// Road views of 43 Zhongshan 3rd Rd, June 2026. Retain the survey footprints
// for all five masses, including the two adjoining blocks with a common vertex.
export const shihjiaSchoolFootprints=new Set(['1883,527','1801,585','1776,554','1828,626']);
const footprintKey=ring=>ring[0].map(Math.round).join();
const buildings=streets.buildings.filter(([,ring])=>shihjiaSchoolFootprints.has(footprintKey(ring)));

function faceFrame(a,b){
  const width=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/width,dz=(b[1]-a[1])/width;
  // Positive depth faces the road; the teaching block edges are oriented south.
  return {width,at:(distance,depth)=>[a[0]+dx*distance+dz*depth,a[1]+dz*distance-dx*depth]};
}

function entryPlaque({group,panel}){
  const at=shihjiaPoint,along=25.9,stone=0xb4afa0;
  panel(at(along-.55,9.72),at(along+.56,9.72),2.10,4.1,.72,stone);
  panel(at(along+.55,10.0),at(along+.55,11.0),2.0,3.85,.21,0xdbd6c0);
  for(let y=.24;y<3.78;y+=.14)
    panel(at(along+.55,9.78),at(along+.55,10.92),y,.07,.24,0x8b897d);
  panel(at(along-.71,9.62),at(along+.70,9.62),4.10,.18,1.14,0xc7c1b0);
  const name='高雄市立獅甲國民中學',c=document.createElement('canvas');
  c.width=128;c.height=768;
  const ctx=c.getContext('2d');ctx.fillStyle='#494944';ctx.fillRect(0,0,c.width,c.height);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d5c6a0';
  ctx.font='56px "Microsoft JhengHei", sans-serif';
  [...name].forEach((letter,i)=>ctx.fillText(letter,64,48+(c.height-96)*i/(name.length-1)));
  const texture=new THREE.CanvasTexture(c);texture.encoding=THREE.sRGBEncoding;
  const material=new THREE.MeshLambertMaterial({map:texture});
  material.addEventListener('dispose',()=>texture.dispose());
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(.78,2.95),material),p=at(along,9.35),toward=at(along,8);
  sign.position.set(p[0],2.25,p[1]);sign.lookAt(toward[0],2.25,toward[1]);group(...p).add(sign);
}

function gatehouse(ring,tools){
  const {panel,group}=tools,frame=faceFrame(ring[0],ring[1]),{at,width}=frame;
  const concrete=0xb9b7a7,brick=0x9c604b,metal=0xe0dfd4;
  for(let i=1;i<ring.length;i++){
    panel(ring[i-1],ring[i],1.26,2.48,.18,concrete);
    panel(ring[i-1],ring[i],.38,.69,.22,brick);
  }
  const strip=(a,b,depth,y,h,t,col)=>panel(at(a,depth),at(b,depth),y,h,t,col);
  strip(width-2.95,width-.38,.14,1.53,1.23,.12,0x647876);
  for(const u of [width-2.95,width-2.35,width-1.73,width-.38])
    strip(u-.032,u+.032,.222,1.54,1.22,.04,metal);
  for(const level of [.92,2.13])strip(width-3,width-.33,.23,level,.075,.08,metal);
  strip(width-2.92,width-1.72,.228,1.59,.047,.04,metal);
  strip(width-3.06,width-.28,.24,.87,.16,.46,0xc5c3b7);
  // The canopy rises from the north end and crowns the public-facing window.
  // Use contiguous quads across the actual depth so it reads in both directions.
  const eaves=[[-.48,2.56],[.55,2.92],[1.72,3.27],[2.92,3.55],[4.05,3.74],[5.12,3.83],[6.10,3.79],[width+.48,3.66]];
  const edge=1.00,back=-7.38,positions=[],indices=[];
  function quad(a,b,c,d){
    const n=positions.length/3;
    for(const [u,r,y] of [a,b,c,d]){
      const [x,z]=at(u,r);
      positions.push(x,y,z);
    }
    indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  for(let i=1;i<eaves.length;i++){
    const [a,ya]=eaves[i-1],[b,yb]=eaves[i];
    quad([a,edge,ya],[b,edge,yb],[b,back,yb],[a,back,ya]);
    quad([a,back,ya-.14],[b,back,yb-.14],[b,edge,yb-.14],[a,edge,ya-.14]);
    quad([a,edge,ya-.14],[b,edge,yb-.14],[b,edge,yb],[a,edge,ya]);
    quad([a,back,ya],[b,back,yb],[b,back,yb-.14],[a,back,ya-.14]);
    const left=Math.max(0,a),right=Math.min(width,b);
    if(left<right){
      const roofAt=u=>ya+(yb-ya)*(u-a)/(b-a)-.14;
      quad([left,.04,2.48],[right,.04,2.48],[right,.04,roofAt(right)],[left,.04,roofAt(left)]);
    }
  }
  for(const [u,y] of [eaves[0],eaves.at(-1)])quad([u,back,y],[u,edge,y],[u,edge,y-.14],[u,back,y-.14]);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const canopy=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:new THREE.Color(0xd8dbd3).convertSRGBToLinear(),side:THREE.DoubleSide}));
  group(...ring[0]).add(canopy);
  strip(width-2.95,width-.43,.15,3.20,.74,.10,0x414644);
  strip(width-2.70,width-.68,.217,3.19,.52,.024,0x694e48);
  entryPlaque(tools);
}

function teachingBlock(ring,height,tools){
  const {panel,slab,beam,P}=tools,brick=0xc0937b,cast=0xd9b99d,shade=0x665e52,glass=0x596a68;
  const center=height>16,front=footprintKey(ring)==='1776,554'?[ring[4],ring[6]]:
      center?[ring[1],ring[0]]:[ring[0],ring[1]];
  const {at,width}=faceFrame(...front);
  for(let i=1;i<ring.length;i++)panel(ring[i-1],ring[i],height/2,height,.29,brick);
  slab(ring,height,0xa78d7e);
  const strip=(a,b,depth,y,h,t,col)=>panel(at(a,depth),at(b,depth),y,h,t,col);
  const bays=Math.max(1,Math.round(width/5.6)),bay=width/bays;
  const levels=center?5:4;
  for(let level=0;level<levels;level++){
    const base=level*height/levels,band=base+height/levels;
    for(let i=0;i<bays;i++){
      const a=bay*i+.30,b=bay*(i+1)-.30;
      strip(a,b,.22,base+1.96,level===0?2.77:1.62,.15,level===0?shade:glass);
      for(let j=1;j<4;j++){
        const mid=a+(b-a)*j/4;
        strip(mid-.045,mid+.045,.33,base+2.02,level===0?2.5:1.64,.095,cast);
      }
      if(center&&level===0){
        // Round-topped arcade openings in the centre block.
        const mid=(a+b)/2,r=(b-a)/2;
        for(let j=0;j<8;j++){
          const head=k=>P(at(mid+r*Math.cos(k*Math.PI/8),.50),1.64+1.62*Math.sin(k*Math.PI/8));
          beam(head(j),head(j+1),.16,cast);
        }
      }
    }
    strip(0,width,.35,band-.32,.34,.58,cast);
    strip(0,width,.36,band-.56,.10,.60,0x9c6758);
  }
  for(let i=0;i<=bays;i++)strip(i*bay-.18,i*bay+.18,.36,height/2,height,.55,cast);
  strip(-.36,width+.36,.45,height+.06,.27,.93,center?cast:0xa16c58);
  if(!center)strip(-.48,width+.48,.50,height+.25,.17,1.14,0xad7761);
}

function assemblyHall(ring,height,{panel,slab,beam,P}){
  const cream=0xe2c591,recess=0x675e53,glass=0x64938d,trim=0xc9b18e;
  const {at,width}=faceFrame(ring[1],ring[2]),strip=(a,b,r,y,h,t,c)=>panel(at(a,r),at(b,r),y,h,t,c);
  for(let i=1;i<ring.length;i++)if(i!==2)panel(ring[i-1],ring[i],height*.5,height,.25,cream);
  slab(ring,height,0xbcb9aa);
  const l=width*.31,r=width*.69,h=height*.32;
  strip(0,l,0,height/2,height,.31,cream);strip(r,width,0,height/2,height,.31,cream);
  strip(l,r,0,(height+h)/2,height-h,.32,cream);
  strip(l,r,-2.8,h/2,h,.30,recess);
  for(const u of [l+.50,r-.50])beam(P(at(u,-.40),.08),P(at(u,-.40),h),.29,cream);
  for(const u of [width*.105,width*.895])for(let j=0;j<4;j++)strip(u-.60,u+.60,.21,1.18+j*2.0,1.50,.10,glass);
  for(const u of [width*.38,width*.62])strip(u-1.1,u+1.1,.21,5.95,2.30,.11,glass);
  strip(width*.445,width*.555,.24,6.12,2.48,.15,0x908c7a);
  strip(l-.20,r+.20,.24,h+.1,.20,.52,trim);
  strip(.15,width-.15,0,height+.23,.45,.50,trim);
  // The two long dark roof fields follow the hall footprint on the orthoimage.
  const length=Math.hypot(ring[0][0]-ring[1][0],ring[0][1]-ring[1][1]);
  for(const u of [width*.07,width*.53]){
    const a=at(u,-2.2),b=at(u+width*.40,-2.2),c=at(u+width*.40,-length+2.2),d=at(u,-length+2.2);
    slab([a,b,c,d,a],height+.20,0x53636b);
  }
}

export function shihjiaSchool(tools){
  if(!tools.nearby.has(tools.key(...shihjiaPoint(23,8))))return;
  for(const [height,ring] of buildings){
    const k=footprintKey(ring);
    if(k==='1883,527')gatehouse(ring,tools);
    else if(k==='1828,626')assemblyHall(ring,height,tools);
    else teachingBlock(ring,height,tools);
  }
}
