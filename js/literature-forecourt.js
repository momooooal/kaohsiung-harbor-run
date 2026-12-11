// Minsheng 2nd Road 39, on the street side of the museum. June 2026 road
// panoramas 6YdMxIp3kvMw1HqiP1MlWQ, JvLkDgEQeZg_NXgy4DpMjA and
// 79SHBgGRlMJEOt2jUXVQlg show the three risers, lawn and banyan. The 2015-11
// pedestrian views gOPf19v4Tf0WGn8zSxBkyw / HtbhjzPWL7pZ3YPX8AmXpA
// locate the transverse paving bands behind the steps. Levels are approximate.
import {museumPoint,museumSteps} from '../data/literature-entrance.js';
import {surfaceTexture} from './daylight.js';

export const museumCourtLevel=museumSteps.upper;
export const isLiteratureMuseum=ring=>Math.round(ring[0][0])===809&&Math.round(ring[0][1])===-1714;

export function literatureForecourt({nearby,key,group}){
  const at=museumPoint,[x,z]=at(0,0);
  if(!nearby.has(key(x,z)))return;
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
  const {lower:low,upper:top,front,tread:run,count} = museumSteps;
  paving(-14.5,19,-19.25,front,low,0xa7a49a);
  const xmin=-3.35,xmax=10.5,rise=(top-low)/count;
  for(let i=0;i<count;i++)step(xmin,xmax,front+i*run,front+(i+1)*run,low+i*rise,low+(i+1)*rise);
  paving(xmin,xmax,front+count*run,-10.48,top,0x99938c);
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
  bed([[-14.5,front],[-5.1,front],[-4.23,-13.55],[-3.62,-13.08],[xmin,front+count*run]]);
  bed([[xmax,front+count*run],[10.86,-13.06],[11.47,-13.54],[12.37,front],[19,front]]);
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
  // Two spreading banyans flank the recessed front. They can be distinguished
  // from the kerb tree from both road approaches in June 2026. The older
  // frontal view and the reopened exterior resolve the trunks near the bays.
  // Positions within the beds and canopy sizes are visual approximations.
  const leaves=surfaceTexture('tree.png');
  const crownMaterial=new THREE.MeshLambertMaterial({map:leaves,side:THREE.DoubleSide,alphaTest:.23});
  crownMaterial.addEventListener('dispose',()=>leaves.dispose());
  const crownShape=new THREE.BufferGeometry(),positions=[],uv=[];
  const trunks=[],bark=[],barkColors=[],barkTone=new THREE.Color();
  function limb(spine){
    // Taper successive rings through each bend, including the buttressed foot.
    let base;
    for(const [u,v,y,r] of spine){
      const ring=Array.from({length:8},(_,i)=>{
        const angle=i*Math.PI/4,[px,pz]=at(u+r*Math.cos(angle),v+r*.85*Math.sin(angle));
        return [px,y,pz];
      });
      if(base)for(let i=0;i<8;i++){
        const j=(i+1)%8;
        barkTone.setHex([0x625747,0x70604f,0x675b49,0x756452][i%4]).convertSRGBToLinear();
        for(const p of [base[i],ring[i],ring[j],base[i],ring[j],base[j]]){
          bark.push(...p);barkColors.push(barkTone.r,barkTone.g,barkTone.b);
        }
      }
      base=ring;
    }
  }
  function canopy(u,v,ground,height,radius,angle,cut=0){
    const base=at(u,v);trunks.push([...base,height]);
    const bottom=ground+(height-ground)*cut;
    for(const direction of [angle,angle+Math.PI/2]){
      for(const [side,h,s,t] of [[-1,bottom,0,cut],[1,bottom,1,cut],[1,height,1,1],[-1,bottom,0,cut],[1,height,1,1],[-1,height,0,1]]){
        positions.push(base[0]+side*radius*Math.cos(direction),h,base[1]+side*radius*Math.sin(direction));uv.push(s,t);
      }
    }
  }
  canopy(treeU,treeV,low,10.5,4.8,.1);
  for(const [u,v,radius] of [[11.6,-2.8,6.4],[-10.7,-2.9,6.9]]){
    canopy(u,v,top,11.4,radius,.72,.45);
    limb([[u,v,top,.67],[u-.07,v,1.11,.39],[u+.04,v+.11,2.42,.34],
      [u+.15,v+.23,3.38,.30],[u-.34,v+.26,5.05,.19],[u-.09,v+.11,7.72,.025]]);
    for(const [du,dv] of [[-1.16,.39],[.77,-.58],[.72,.81]]){
      limb([[u+du,v+dv,top,.36],[u+du*.64,v+dv*.58,.93,.24],
        [u+du*.37,v+dv*.38,1.68,.17],[u+.06,v+.11,2.68,.12]]);
    }
    for(const [du,dv] of [[-3.4,.7],[3.1,1.4],[1.5,-2.7]]){
      limb([[u+.11,v+.15,2.94,.27],[u+du*.28,v+dv*.24,4.19,.20],
        [u+du*.77,v+dv*.69,5.42,.11],[u+du,v+dv,6.83,.018]]);
    }
  }
  canopy(5.15,-1.65,top,7.0,1.90,.38);
  canopy(-4.90,-1.70,top,7.2,1.68,.67);
  crownShape.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  crownShape.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));crownShape.computeVertexNormals();
  const trees=new THREE.Mesh(crownShape,crownMaterial);
  trees.userData.treeTrunks=trunks;group(x,z).add(trees);
  const wood=new THREE.BufferGeometry();
  wood.setAttribute('position',new THREE.Float32BufferAttribute(bark,3));
  wood.setAttribute('color',new THREE.Float32BufferAttribute(barkColors,3));wood.computeVertexNormals();
  const roots=new THREE.Mesh(wood,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  roots.userData.treeTrunks=trunks.slice(1,3);group(x,z).add(roots);

  // Raised lettering on the recessed north face, above the upper windows.
  const nameplate=document.createElement('canvas');nameplate.width=720;nameplate.height=100;
  const ctx=nameplate.getContext('2d');ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.font='600 67px "Microsoft JhengHei",sans-serif';
  [...'高雄文學館'].forEach((c,i)=>{
    ctx.fillStyle='#8e938c';ctx.fillText(c,90+135*i,53);
    ctx.fillStyle='#c3c2b9';ctx.fillText(c,88+135*i,50);
  });
  const ink=new THREE.CanvasTexture(nameplate);ink.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshLambertMaterial({map:ink,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  mat.addEventListener('dispose',()=>ink.dispose());
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(5.5,.78),mat);
  const left=at(1,0),right=at(-1,0),face=at(0,2.66);
  sign.rotation.y=Math.atan2(left[1]-right[1],right[0]-left[0]);
  sign.position.set(face[0],8.12,face[1]);group(x,z).add(sign);
}
