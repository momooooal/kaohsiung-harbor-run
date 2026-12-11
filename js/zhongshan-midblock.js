// Two existing Zhongshan 2nd Rd outlines. The June 2026 panoramas show
// the bank from both the public sidewalk and Renyi St Lane 160
// (EdHAb9i5t03zY50BIOyR8g, _hc9sGoT30Nx1J5XAoHPJA), and the narrower
// east-side shop from two positions (IUoXzvjBSzxXfvRgnhCCeg,
// HomJNgofoeGQrDxD99Udpg). Facade heights and recesses are approximate.
const frontages=new Map([
 ['1228.3,-1016.5',{name:'仁義街160巷口・華南銀行',style:'bank',height:31.8,levels:8,
   front:[2],body:0xb9b6a7,glass:0x56616a,fascia:0xc32f41,pier:0x988274}],
 ['1446.2,-645.8',{name:'中山二路320號・天廚河粉',style:'noodle',height:33.4,levels:9,
   front:[0],body:0xc8b791,glass:0x79817b,fascia:0xa22c2b,pier:0xc4b590}]
]);
export function midblockProfile(ring){return frontages.get(ring[0].join());}

export function midblockPlanting({nearby,key,panel,tree}){
 // Two discontinuous planted strips on the bank apron. The openings between
 // them remain paved. On the opposite block the shop trees have separate pits.
 for(const [x,z,scale] of [[1252.8,-1042.4,.91],[1256.7,-1025.8,1.02],[1434.2,-657.8,.76],[1438.2,-644.8,.81]]){
   if(!nearby.has(key(x,z)))continue;
   const bank=x<1300,length=bank?3.10:.76,dx=.32*length,dz=.948*length;
   panel([x-dx,z-dz],[x+dx,z+dz],.105,.055,bank?1.15:1.0,bank?0x748351:0x786a56);
   tree(x,z,scale,bank?1.0:.84);
 }
}

// Paint the two observed names using the browser's own CJK typeface. Merge
// adjacent pixels into runs in the existing vertex-colour mesh; no panorama
// pixels, external images, texture loads or extra draw calls are needed.
const lettering=new Map();
function signText(label,paint,x,y,characterSize){
 if(!lettering.has(label)){
   const canvas=document.createElement('canvas'),em=24;
   canvas.width=em*label.length;canvas.height=em;
   const ctx=canvas.getContext('2d');
   if(!ctx)return;
   ctx.font='bold 22px "Microsoft JhengHei", sans-serif';ctx.fillStyle='white';
   ctx.textBaseline='middle';ctx.fillText(label,0,em/2);
   const {data}=ctx.getImageData(0,0,canvas.width,em),runs=[];
   for(let row=0;row<em;row++){
     let start=-1;
     for(let col=0;col<=canvas.width;col++){
       const filled=col<canvas.width&&data[(row*canvas.width+col)*4+3]>100;
       if(filled&&start<0)start=col;
       if(!filled&&start>=0){runs.push([start/em,col/em,(em-row-1)/em,(em-row)/em]);start=-1;}
     }
   }
   lettering.set(label,runs);
 }
 for(const [a,b,c,d] of lettering.get(label))
   paint(x+a*characterSize,x+b*characterSize,y+c*characterSize,y+d*characterSize,0xf4e7d3,.16);
}

export function midblockFace(profile,length,project,wall){
 // Both public-facing edge indices run right-to-left when seen from the
 // street. Local s is metres increasing to the viewer's right.
 const paint=(s,t,low,high,color,offset=.08)=>
   wall(project(1-s/length,offset),project(1-t/length,offset),low,high,color);
 if(profile.style==='bank'){
   const roof=profile.height,topRow=roof-2.5;
   paint(0,length,4.17,5.63,0x94867b);
   paint(0,5.1,4.17,5.63,0xe9e6df,.10);
   paint(5.1,length*.8,4.17,5.63,0xc22c41,.10);
   signText('華南銀行',paint,5.8,4.47,.88);
   const span=(length-1.3)/6;
   for(let bay=0;bay<6;bay++){
     const left=.65+span*bay,right=left+span-.63;
     paint(left,right,5.63,topRow-.50,0x42494e);
     for(let r=0;r<profile.levels;r++){
       const low=5.69+(topRow-6.1)*r/profile.levels,high=5.69+(topRow-6.1)*(r+1)/profile.levels-.075;
       for(let k=0;k<2;k++)
         paint(left+(right-left)*k/2+.04,left+(right-left)*(k+1)/2-.04,low,high,
           (bay+r+k)%5===0?0x686b69:0x535b63,.105);
     }
     paint(left-.28,left,5.62,topRow-.25,0xd3cebd,.125);
     paint(left,right,topRow+.15,roof-.48,0x495257,.095);
   }
   paint(0,length,topRow-.32,topRow+.13,0xcac3ad,.14);
   paint(0,length,roof-.48,roof,0xc3bda9,.13);
   return;
 }
 const roof=profile.height;
 paint(0,length,3.82,4.95,0xa9292e,.12);
 signText('天廚河粉',paint,.75,3.96,.86);
 paint(.46,length-.45,5.02,6.16,0x625f51,.09);
 // Pale projecting bays and the two narrow vertical returns flank the
 // interrupted rows of apartment windows, with no stock glass tower added.
 paint(.04,.50,4.97,roof-.20,0x9a8970,.14);
 paint(length-.50,length-.04,4.97,roof-.20,0x95836a,.14);
 for(let level=0;level<profile.levels;level++){
   const base=6.45+level*2.91,low=base+.32,high=base+2.08;
   paint(.63,length-.63,base,base+2.72,level===0?0xd6cbaa:0xc4b291,.10);
   const width=(length-1.6)/7;
   for(let k=0;k<7;k++){
     const left=.80+k*width;
     paint(left,left+width-.10,low,high,(k+2*level)%4===0?0x526063:0x79827e,.13);
     paint(left,left+width-.10,low-.08,low,0xb4afa0,.15);
   }
 }
 paint(.50,length-.50,roof-.5,roof,0xae9d7f,.12);
}
