// North bank, across the road from C6. June 2026 Sv3zxmVKNmz1r-YJSlzvhg
// (west front) and _B9b9x3HQIwM-EcyCsJOYw (south returns). Keep the
// mapped outlines. Heights and bay sizes are visual approximations.
import streets from '../data/route-streets.js';
import {frame} from './chenggong-path.js';

const plans=new Map([
  ['1349,1032',{roof:34.8,street:true}],
  ['1378,1063',{roof:31.4}],
  ['1387,1036',{roof:28.2}]
]);
const shells=streets.buildings.flatMap(([,ring])=>{
  const id=ring[0].map(Math.round).join();
  return plans.has(id)?[{id,ring,...plans.get(id)}]:[];
});
export const bankKeys=shells.map(b=>b.id);
const tile=0x94867c, stone=0xb6afa3, glass=0x3e5153, light=0xd5d3c6, reveal=0x554e49;

function plaque({group,P},line,s,r,y,w,h,label,paper,ink){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=Math.round(512*h/w);
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=paper;ctx.fillRect(0,0,512,canvas.height);
  ctx.font='bold '+Math.round(canvas.height*.77)+'px sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
  ctx.fillText(label,256,canvas.height*.55,479);
  const map=new THREE.CanvasTexture(canvas);map.encoding=THREE.sRGBEncoding;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));
  mesh.position.copy(P(line(s,r),y));mesh.lookAt(P(line(s,r-1),y));
  group(...line(s,r)).add(mesh);
}

// The street arcade is open up to the recessed storefronts, not a
// ground-to-roof extrusion. Positive depth is into the building.
function arcade(kit,line){
  const {panel,beam,P}=kit;
  const wall=(a,b,r,y,h,d,c)=>panel(line(a,r),line(b,r),y,h,d,c);
  const n=line.lengthM;
  wall(0,n,3.54,2.65,5.28,.24,0x45423e);
  wall(0,n,1.7,5.24,.36,3.6,reveal);
  for(const [l,r] of [[0,5],[5,10],[10,15],[15,19.8],[19.8,24.5],[24.5,29.3],[29.3,36.7],[36.7,n]]){
    wall(l+.43,r-.43,3.36,1.65,3.12,.18,glass);
    wall(l+.43,r-.43,3.22,3.08,.28,.28,0xa7a696);
    wall(l-.02,l+.52,.28,2.62,5.15,1.06,tile);
    wall(l-.06,l+.56,.28,.47,.86,1.17,0x726860);
    wall(l,r,-.12,4.91,.81,.45,stone);
    const mid=(l+r)/2+.25,span=(r-l-.47)/2;
    // Masonry shoulders above a shallow round-headed opening.
    for(let i=0;i<14;i++){
      const a=2*i/14-1,b=a+2/14;
      const soffit=t=>3.28+1.3*Math.sqrt(Math.max(0,1-t*t));
      const y=soffit((a+b)/2);
      wall(mid+a*span,mid+b*span,.11,(y+4.84)/2,4.84-y,.68,tile);
      const edge=t=>P(line(mid+span*t,-.24),soffit(t));
      beam(edge(a),edge(b),.09,stone);
    }
  }
  wall(n-.47,n,.28,2.62,5.15,1.06,tile);
  wall(29.14,37.61,-.49,4.91,.97,.45,0x342d29);
  plaque(kit,line,33.37,-.74,4.93,7.69,.83,'成功二路8號','#362e28','#eed59c');
  wall(19.88,29.17,-.54,3.24,.15,1.42,0xcac8bd);
  wall(20.01,29.04,-1.18,3.73,.93,.23,0xedeae4);
  plaque(kit,line,26.62,-1.32,3.73,4.46,.87,'SYM','#c63534','#fff');
}

function rooms({panel},line,roof,street,front){
  const len=line.lengthM;
  const wall=(a,b,r,y,h,d,c)=>panel(line(a,r),line(b,r),y,h,d,c);
  const base=front?5.37:.06;
  wall(0,len,.11,(roof+base)/2,roof-base,.25,street?tile:stone);
  wall(0,len,-.08,roof-.83,1.47,.58,reveal);
  wall(-.12,len+.12,-.23,roof,.23,.73,light);
  const count=Math.round(len/4.34);
  const pitch=len/count;
  for(let k=0;k<count;k++){
    const l=k*pitch,r=l+pitch;
    wall(l,l+.34,-.13,(roof+base)/2,roof-base,.37,street?stone:0xada99f);
    const bowed=front&&(k===1||k===2||k===6||k===7);
    for(let j=0,y=6.86;y<roof-1.9;j++,y+=3.31){
      const shade=(k*3+j)%5;
      wall(l+.57,r-.36,-.11,y,1.89,.18,shade<2?glass:0x63716f);
      wall(l+2,l+2.13,-.23,y,1.91,.11,light);
      if(bowed){
        // Convex cream balcony bands have returns at both ends.
        const rail=t=>line(l+.2+t*(pitch-.4),-.12-1.36*Math.sin(Math.PI*t)**.55);
        wall(l+.22,r-.18,-.59,y-1.27,.15,1.29,reveal);
        for(let q=0;q<6;q++){
          const a=rail(q/6),b=rail((q+1)/6);
          panel(a,b,y-.84,.91,.16,light);
          panel(a,b,y-.32,.13,.24,stone);
        }
      }else{
        wall(l+.42,r-.19,-.27,y-.98,.18,.68,0xbab4a7);
        if(shade===1||shade===3){
          wall(l+.39,r-.19,-.39,y+1,.14,.86,shade===1?0x477f69:light);
          for(const h of [-.65,-.33,-.02])wall(l+.53,r-.28,-.49,y+h,.058,.06,0x969e97);
        }
        if(shade===0){
          wall(l+.34,l+1.22,-.52,y-.81,.57,.46,light);
          wall(l+.42,l+.96,-.77,y-.81,.41,.03,0x767e7a);
        }
      }
    }
  }
}

export function bankApartments(kit){
  const {slab,nearby,key,panel}=kit;
  for(const {ring,street,roof} of shells){
    if(!ring.some(p=>nearby.has(key(...p))))continue;
    slab(ring,roof,0xa49c90);
    for(let i=0;i<4;i++){
      // Clockwise in east / south coordinates. Face 3 looks across
      // Chenggong; the building's south return is face 2.
      const line=frame(ring[i],ring[i+1]);
      rooms(kit,line,roof,street,street&&i===3);
      if(street&&i===3)arcade(kit,line);
    }
    const end=frame(ring[0],ring[1]);
    panel(end(3.2,4.1),end(8.6,4.1),roof+1.4,2.8,4.7,stone);
  }
}
