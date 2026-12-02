// First building south of R13 east entrance. Its west edge faces the station
// forecourt. The recessed shopfront and arcade piers were seen looking east
// from Bo'ai 2nd Road in January 2026. Dimensions below are approximate.
export function isAozihdiArcade(ring){
  return Math.abs(ring[0][0]-1395.8)<.15 && Math.abs(ring[0][1]+5203.8)<.15;
}

export function aozihdiArcade(ring,height){
  const [eastNorth,eastSouth,westSouth,westNorth]=ring;
  const positions=[],colors=[],ink=new THREE.Color();
  const length=Math.hypot(westSouth[0]-westNorth[0],westSouth[1]-westNorth[1]);
  const dx=(westSouth[0]-westNorth[0])/length,dz=(westSouth[1]-westNorth[1])/length;
  const xyz=(p,y)=>[p[0],y,p[1]];
  const point=(along,inset,y)=>[westNorth[0]+dx*along+dz*inset,y,westNorth[1]+dz*along-dx*inset];
  function quad(a,b,c,d,color){
    positions.push(...a,...b,...c,...a,...c,...d);ink.setHex(color).convertSRGBToLinear();
    for(let i=0;i<6;i++)colors.push(ink.r,ink.g,ink.b);
  }
  function panel(a,b,inset,base,top,color){
    quad(point(a,inset,base),point(b,inset,base),point(b,inset,top),point(a,inset,top),color);
  }
  const soffit=4.1,inset=2.8;
  for(const [a,b] of [[westNorth,eastNorth],[eastNorth,eastSouth],[eastSouth,westSouth]]){
    quad(xyz(a,soffit),xyz(b,soffit),xyz(b,height),xyz(a,height),0xaca998);
  }
  for(const [s,end] of [[0,eastNorth],[length,eastSouth]]){
    quad(point(s,inset,.08),xyz(end,.08),xyz(end,soffit),point(s,inset,soffit),0xa19b88);
  }
  quad(xyz(eastNorth,0),xyz(eastSouth,0),xyz(eastSouth,soffit),xyz(eastNorth,soffit),0xb6ac9c);
  quad(xyz(westNorth,height),xyz(eastNorth,height),xyz(eastSouth,height),xyz(westSouth,height),0xb6b1a4);
  quad(point(0,0,soffit),point(length,0,soffit),point(length,inset,soffit),point(0,inset,soffit),0x88847a);
  panel(0,length,0,soffit,height,0xc5bdac);
  const bays=4,bay=length/bays;
  for(let i=0;i<bays;i++){
    const a=bay*i,b=a+bay;
    panel(a,b,inset,.09,soffit,0x505357);
    panel(a+.16,b-.16,inset-.025,.4,2.55,0x536167);
    for(const t of [.09,.5,.91])panel(a+t*bay-.045,a+t*bay+.045,inset-.07,.38,2.56,0x939a96);
    panel(a+.08,b-.08,inset-.08,2.75,3.49,0x755f57);
    // A pair of tapered arcade openings, then the straight awning bays.
    const arch=i<2;
    const clearance=t=>arch?2.45+1.3*Math.sin(Math.PI*t):3.7;
    const samples=arch?12:1;
    for(let j=0;j<samples;j++){
      const t=j/samples,u=(j+1)/samples,s=a+.32+(bay-.64)*t,v=a+.32+(bay-.64)*u;
      quad(point(s,0,clearance(t)),point(v,0,clearance(u)),point(v,0,soffit),point(s,0,soffit),0xb9b19f);
      quad(point(s,0,clearance(t)),point(v,0,clearance(u)),point(v,.48,clearance(u)),point(s,.48,clearance(t)),0x928c81);
    }
    for(const s of i===bays-1?[a,b-.32]:[a]){
      panel(s,s+.32,0,.09,soffit,0xb8af9c);
      for(const k of [s,s+.32])quad(point(k,0,.09),point(k,.5,.09),point(k,.5,soffit),point(k,0,soffit),0x9d9889);
    }
    for(let y=soffit+.55;y+2<height;y+=3.35){
      panel(a+.7,b-.7,-.025,y,y+1.95,0x607074);
      panel(a+bay*.5-.06,a+bay*.5+.06,-.06,y,y+1.95,0xb2aea3);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  return geometry;
}
