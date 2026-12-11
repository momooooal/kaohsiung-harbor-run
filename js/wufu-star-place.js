// OSM way 90993715, the concave front of TALEES A faces Wufu roundabout.
// June 2026 road views uh-w75n30OMrlYUsL2dqFQ to dHGqeUUZ41wbgzSjeWjPig
// show the recessed glazed skirt and light fins across its dark glass. The
// operator identifies ten storeys. The fin pattern is a visual approximation.
export const isStarPlace=ring=>ring[0][0]===823.8&&ring[0][1]===-1316.5;

export function starPlaceExterior(source){
  const ring=source.slice(0,-1),positions=[],colors=[],color=new THREE.Color();
  const up=50,base=5.1;
  function quad(a,b,c,d,paint){
    positions.push(...a,...b,...c,...a,...c,...d);
    color.setHex(paint).convertSRGBToLinear();
    for(let v=0;v<6;v++)colors.push(color.r,color.g,color.b);
  }
  const centre=ring.reduce(([x,z],p)=>[x+p[0]/ring.length,z+p[1]/ring.length],[0,0]);
  const cumulative=[0];
  for(let i=1;i<7;i++)cumulative.push(cumulative.at(-1)+Math.hypot(ring[i][0]-ring[i-1][0],ring[i][1]-ring[i-1][1]));
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const sign=Math.sign(dz*(a[0]-centre[0])-dx*(a[1]-centre[1]))||1;
    const at=(t,y,out=0)=>[a[0]+dx*t+out*sign*dz/length,y,a[1]+dz*t-out*sign*dx/length];
    if(i>=6){
      quad(at(0,.07),at(1,.07),at(1,up),at(0,up),0x969a98);
      continue;
    }
    quad(at(0,.07,-.55),at(1,.07,-.55),at(1,base,-.55),at(0,base,-.55),0x52666a);
    quad(at(0,base,-.55),at(1,base,-.55),at(1,base),at(0,base),0x929c9b);
    quad(at(0,base),at(1,base),at(1,up),at(0,up),0x52636f);
    const columns=Math.ceil(length/1.7);
    for(let c=0;c<columns;c++){
      const s=c/columns,mid=(c+.5)/columns,t=(c+1)/columns;
      if(c%2===0)quad(at(s,.16,-.53),at(s+.09/length,.16,-.53),at(s+.09/length,base,-.53),at(s,base,-.53),0xb4b4a9);
      for(let row=0;row<35;row++){
        const y=base+row*(up-base)/35,high=y+(up-base)/35;
        const along=(cumulative[i]+mid*length)/cumulative.at(-1);
        // Tilt and depth vary across both axes. The moving bands remain
        // attached to the facade when the viewer turns around the roundabout.
        const phase=along*10.8+2.3*Math.sin(2.7*along+(y-base)/15.2);
        const bend=Math.sin(phase+.8*Math.sin((y-base)/9-along*4));
        const reach=.28+.69*(.5+.5*bend);
        const side=(.5+.5*Math.cos(phase))*1.05;
        const paint=bend>.12?0xb7c8c7:bend>-.56?0x859b9e:0x667b84;
        quad(at(s,y+.02,.03),at(t,y+.02,.03),at(t,y+.12,reach),at(s,y+.12,reach),0xb2b9b5);
        quad(at(mid,y+.13,.03),at(mid+side/length,y+.20,reach),at(mid+side/length,high,reach),at(mid,high,.03),paint);
      }
    }
    quad(at(0,up-.22,.13),at(1,up-.22,.13),at(1,up+.07,.13),at(0,up+.07,.13),0xb6bdb7);
  }
  for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[])){
    positions.push(...[a,b,c].flatMap(k=>[ring[k][0],up,ring[k][1]]));
    color.setHex(0x919a96).convertSRGBToLinear();
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();return geo;
}
