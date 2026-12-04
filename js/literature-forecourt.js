// Minsheng 2nd Road 39, on the street side of the museum. June 2026 road
// panoramas 6YdMxIp3kvMw1HqiP1MlWQ, JvLkDgEQeZg_NXgy4DpMjA and
// 79SHBgGRlMJEOt2jUXVQlg show the three risers, lawn and banyan. The 2015-11
// pedestrian views gOPf19v4Tf0WGn8zSxBkyw / HtbhjzPWL7pZ3YPX8AmXpA
// locate the transverse paving bands behind the steps. Levels are approximate.
import streets from '../data/route-streets.js';
import {surfaceTexture} from './daylight.js';

export const museumCourtLevel=.51;
export const isLiteratureMuseum=ring=>Math.round(ring[0][0])===809&&Math.round(ring[0][1])===-1714;

export function literatureForecourt({nearby,key,group}){
  const [,outline]=streets.buildings.find(([,ring])=>isLiteratureMuseum(ring));
  const west=outline[3],east=outline[4],x=(west[0]+east[0])/2,z=(west[1]+east[1])/2;
  if(!nearby.has(key(x,z)))return;
  const length=Math.hypot(east[0]-west[0],east[1]-west[1]);
  const dx=(east[0]-west[0])/length,dz=(east[1]-west[1])/length;
  // u increases along the facade toward no. 37; v increases into the park.
  const at=(u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx];
  const vertices=[],colors=[],tint=new THREE.Color();
  function tri(a,b,c,ink){
    tint.setHex(ink).convertSRGBToLinear();
    for(const [u,v,h] of [a,b,c]){
      const [px,pz]=at(u,v);
      vertices.push(px,h,pz);colors.push(tint.r,tint.g,tint.b);
    }
  }
  const rect=(a,b,c,d,t)=>{tri(a,b,c,t);tri(a,c,d,t);};
  const paving=(a,b,l,r,y,c)=>rect([a,l,y],[b,l,y],[b,r,y],[a,r,y],c);
  const step=(a,b,l,r,lo,hi)=>{
    rect([a,l,lo],[b,l,lo],[b,l,hi],[a,l,hi],0x797875);
    paving(a,b,l,r,hi,0xa49e93);
    rect([a,l,hi],[a,r,hi],[a,r,lo],[a,l,lo],0x85837c);
    rect([b,l,lo],[b,r,lo],[b,r,hi],[b,l,hi],0x85837c);
  };
  // The adopted street walk stays on the lower Minsheng pavement. Leave the
  // west/east ends of this partial survey open for separate entrance checks.
  const low=.104,top=museumCourtLevel;
  paving(-14.5,19,-19.25,-13.70,low,0xa7a49a);
  const xmin=-3.35,xmax=10.5,front=-13.70,run=.44,rise=(top-low)/3;
  for(let i=0;i<3;i++)step(xmin,xmax,front+i*run,front+(i+1)*run,low+i*rise,low+(i+1)*rise);
  paving(xmin,xmax,front+3*run,-10.48,top,0x99938c);
  paving(-14.5,19,-10.48,-2.30,top,0x99938c);
  // Pale transverse and longitudinal strips on the upper terrace.
  paving(-14.5,19,-7.7,-7.39,top+.007,0xc3beb2);
  paving(-14.5,19,-5.25,-4.96,top+.007,0xc3beb2);
  for(let u=-14;u<19;u+=2.95)paving(u,u+.27,-7.4,-5.25,top+.007,0xc3beb2);
  // The side grass beds have rounded retaining edges; the steps occupy the
  // gap between them. Keep their stone faces visible from the lower walk.
  function bed(line){
    const rear=-10.48;
    for(let i=1;i<line.length;i++){
      const [a,v]=line[i-1],[b,w]=line[i];
      rect([a,v,low],[b,w,low],[b,w,top],[a,v,top],0x88877b);
      rect([a,v,top],[b,w,top],[b,w+.22,top],[a,v+.22,top],0xb9b8aa);
      rect([a,v+.22,top],[b,w+.22,top],[b,rear,top],[a,rear,top],0x81965a);
    }
  }
  bed([[-14.5,front],[-5.1,front],[-4.23,-13.55],[-3.62,-13.08],[xmin,front+3*run]]);
  bed([[xmax,front+3*run],[10.86,-13.06],[11.47,-13.54],[12.37,front],[19,front]]);
  const treeU=5.65,treeV=-16.04;
  for(let i=0;i<16;i++){
    const rootEdge=j=>[treeU+1.14*Math.cos(j*Math.PI/8),treeV+.80*Math.sin(j*Math.PI/8),low+.009];
    tri([treeU,treeV,low+.009],rootEdge(i),rootEdge(i+1),0x82735f);
  }
  const meshGeometry=new THREE.BufferGeometry();
  meshGeometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  meshGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));meshGeometry.computeVertexNormals();
  const court=new THREE.Mesh(meshGeometry,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}));
  court.name='文學館北側階梯與前庭';court.receiveShadow=true;group(x,z).add(court);
  // This banyan lines up in all three contemporary road panoramas.
  // The running lane remains on the street side of the trunk.
  const base=at(treeU,treeV);
  const leaves=surfaceTexture('tree.png');
  const crownMaterial=new THREE.MeshLambertMaterial({map:leaves,side:THREE.DoubleSide,alphaTest:.23});
  crownMaterial.addEventListener('dispose',()=>leaves.dispose());
  const crownShape=new THREE.BufferGeometry(),positions=[],uv=[];
  for(const angle of [.1,Math.PI/2+.1]){
    for(const [side,h,s,t] of [[-1,low,0,0],[1,low,1,0],[1,10.5,1,1],[-1,low,0,0],[1,10.5,1,1],[-1,10.5,0,1]]){
      positions.push(base[0]+side*4.8*Math.cos(angle),h,base[1]+side*4.8*Math.sin(angle));uv.push(s,t);
    }
  }
  crownShape.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  crownShape.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));crownShape.computeVertexNormals();
  const banyan=new THREE.Mesh(crownShape,crownMaterial);
  banyan.userData.treeTrunks=[[base[0],base[1],10.5]];group(...base).add(banyan);
}
