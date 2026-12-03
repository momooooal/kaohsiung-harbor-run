// July 2026 Chenggong 2nd Rd: f2iSDvS_3JrNQdh6UycUdw, SDQ9fqmEJrYZR0Iwb-AYoQ,
// WMwPXzDPQq_9lPTUkJGYIg and APPFJsdUIM-GGPRJbzC41g. Intersecting views
// place the two ground corners behind the roof outline seen on the orthophoto.
// Local east/south metres; elevations and cladding module sizes are approximate.
export const mallStreetCorner={north:[1595.3,1687.2],south:[1620,1750.5]};
export const mallPlanterRing=[[1576.3,1654.0],[1581.2,1655.1],[1595.5,1660.6],[1601.6,1663.0],
  [1600.5,1671.6],[1597.9,1676.4],[1593,1679.9],[1589.7,1680.5],[1584.3,1678.8],
  [1580.5,1675.2],[1576.1,1666.6],[1573.6,1659.9]];

export function mallStreetGarden({plainWalls,triangle,rod}){
  // PHOTO2 resolves individual planted blocks along the plaza's north edge.
  // July street views from the western corner show their low grey surrounds.
  const hedgeAxis=[.941,-.339],hedgeNormal=[.339,.941];
  for(const [x,z,length] of [[1574.2,1622.4,7.1],[1582.8,1619.5,6.0],[1589.8,1617.8,6.0],
    [1597.7,1614.8,6.7],[1605.4,1612.4,5.9],[1613.6,1609,7.5],[1622,1606.2,6.5]]){
    const ring=(half,width)=>[[-half,-width],[half,-width],[half,width],[-half,width]].map(([a,b])=>
      [x+a*hedgeAxis[0]+b*hedgeNormal[0],z+a*hedgeAxis[1]+b*hedgeNormal[1]]);
    plainWalls(ring(length/2,1.7),.066,.36,0x908d82,0xb6b1a4);
    plainWalls(ring(length/2-.2,1.48),.36,.80,0x66744a,0x76804f);
  }
  // The raised planted wedge behind the stop, bounded by the plaza and the
  // sidewalk. PHOTO2 resolves its curved east end separately from the facade.
  plainWalls(mallPlanterRing,.04,2.25,0x817d6e,0x71825a);
  for(const [x,z,top] of [[1579.7,1660.8,18],[1584.7,1663.4,16.1],[1589.5,1665.8,19.7],
    [1594.2,1667.9,17.8],[1592.4,1673.2,15.4]]){
    const crown=[x+.28,top,z-.18];rod([x,2.23,z],[x+.20,top-1.7,z-.1],.20,0x8a8980,7);
    rod([x+.20,top-1.7,z-.1],crown,.25,0x738451,7);
    for(let i=0;i<11;i++){
      const angle=i*2*Math.PI/11+top,c=Math.cos(angle),s=Math.sin(angle),reach=2.25+.33*Math.sin(i*1.7);
      const pt=(t,w)=>[crown[0]+t*reach*c-w*s,top+3.2*t*(1-t)-1.05*t*t,crown[2]+t*reach*s+w*c];
      for(let j=2;j<=9;j++){
        const t=j/10,wide=.27*Math.sin(t*Math.PI);
        triangle(pt(t-.13,0),pt(t+.08,wide),pt(t+.03,0),0x5b764a);
        triangle(pt(t-.13,0),pt(t+.03,0),pt(t+.08,-wide),0x687f4f);
      }
    }
  }
}

// The raised department-store name is legible on the north plaza wall in
// f2iSDvS_3JrNQdh6UycUdw. Draw the lettering locally at its observed position.
export function mallNorthName(neighbour){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;
  const pen=canvas.getContext('2d');pen.font='bold 106px "Microsoft JhengHei", sans-serif';
  pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle='#443f3b';
  pen.fillText('統一時代百貨',384,66,748);
  const map=new THREE.CanvasTexture(canvas);
  if(THREE.sRGBEncoding!==undefined)map.encoding=THREE.sRGBEncoding;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(21.6,3.6),
    new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.16,depthWrite:false}));
  const a=mallStreetCorner.north,dx=neighbour[0]-a[0],dz=neighbour[1]-a[1],len=Math.hypot(dx,dz);
  const nx=dz/len,nz=-dx/len;
  sign.name='北側廣場牆面百貨名稱';
  sign.position.set(a[0]+dx*.33+nx*.32,41.0,a[1]+dz*.33+nz*.32);
  sign.lookAt(sign.position.x+nx,sign.position.y,sign.position.z+nz);
  return sign;
}

export function mallStreetFacade(a,b,kind,quad){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const p=(u,y,r=0)=>[a[0]+dx*u+dz*r/length,y,a[1]+dz*u-dx*r/length];
  const face=(u,v,lo,hi,r,col)=>quad(p(u,lo,r),p(u,hi,r),p(v,hi,r),p(v,lo,r),col);
  const sill=(u,v,y,depth,colour)=>{
    face(u,v,y,y+.16,depth,colour);
    quad(p(u,y+.16),p(u,y+.16,depth),p(v,y+.16,depth),p(v,y+.16),0xbcae92);
  };
  function glass(u,v,lo,hi,depth,cols,rows){
    face(u,v,lo,hi,depth,0x435968);
    const colours=[0x7897a8,0x7493a2,0x829da9,0x7794a1];
    for(let row=0;row<rows;row++)for(let c=0;c<cols;c++){
      const rowLow=lo+(hi-lo)*row/rows,cell=u+(v-u)*c/cols;
      const darkBand=row===1&&rows>=5;
      face(cell+.05/length,cell+(v-u)/cols-.05/length,rowLow+.055,rowLow+(hi-lo)/rows-.055,depth+.018,
        darkBand?0x506c82:colours[(c+row*3)%4]);
    }
  }
  // Rectangular stone panels run in courses between narrow projecting bands.
  const heights=[0,7.6,12.7,17.6,22.6,27.6,32.6,37.4,42.3,47.16];
  for(let floor=0;floor<heights.length-1;floor++){
    const lo=heights[floor],hi=heights[floor+1],tiles=Math.ceil(length/2.25);
    face(0,1,lo,hi,0,0x957e62);
    const courses=Math.max(2,Math.round((hi-lo)/1.22));
    for(let row=0;row<courses;row++)for(let c=0;c<tiles;c++){
      const k=(c+row*2+floor*3)%5;
      face((c+.013)/tiles,(c+.987)/tiles,lo+(row+.016)*(hi-lo)/courses,lo+(row+.982)*(hi-lo)/courses,.028,
        [0xbba889,0xb9a58a,0xb9a688,0xb9a589,0xbda98c][k]);
    }
    if(floor>0)sill(0,1,lo,.24,0x9b8b75);
  }
  if(kind==='north'){
    glass(0,.95,1.35,7.45,.14,24,3);
    glass(0,.63,33.7,36.8,.17,16,1);
    // Narrow glazed fin on the plaza facade, with its upper edge cut on a slope.
    const glassLow=8,left=.64,right=.78,rows=11,cols=3;
    const top=u=>18+19*(u-left)/(right-left);
    for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
      const u=left+(right-left)*(k+.025)/cols,v=left+(right-left)*(k+.975)/cols;
      const y=(f,r)=>glassLow+(top(f)-glassLow)*r/rows;
      const depth=f=>.45+1.7*(right-f)/(right-left);
      quad(p(u,y(u,j+.035),depth(u)),p(u,y(u,j+.965),depth(u)),p(v,y(v,j+.965),depth(v)),p(v,y(v,j+.035),depth(v)),
        j%4===0?0x4f6474:0x607e91);
    }
    return;
  }
  // This face runs from south to north. Its blue bay spans several levels;
  // the stack further south is on its own bank of projecting sign carriers.
  glass(.44,1,1.4,7.45,.14,17,3);
  for(const [u,v] of [[.08,.24],[.29,.44]])glass(u,v,1.45,6.5,.1,6,2);
  glass(.49,1,33.7,36.8,.17,12,1);
  glass(.30,.50,10.5,38.4,1.05,6,10);
  for(const u of [.30,.50])quad(p(u,10.5),p(u,38.4),p(u,38.4,1.05),p(u,10.5,1.05),0x536b79);
  sill(.295,.505,10.05,1.15,0x8a8075);
  const boards=[0x955c7c,0x8c4340,0x3d4e69,0x995855,0xabaca7,0x9e5a57];
  for(let i=0;i<boards.length;i++){
    const lo=16.4+i*3.05;sill(.018,.165,lo-.2,.76,0xa9967b);
    face(.026,.158,lo+.20,lo+2.15,.57,boards[i]);
  }
  // Set-back glazing above the planted bank. Steps are exterior features,
  // independent of the running route or any claim about an available entry.
  const flights=[[.05,.103],[.37,.416],[.691,.736],[.91,.955]];
  let previous=0;
  for(const [u,v] of [...flights,[1,1]]){
    if(u>previous){
      quad(p(previous,1.4,2.1),p(u,1.4,2.1),p(u,.34,9.8),p(previous,.34,9.8),0x809465);
      face(previous,u,.06,.34,9.8,0x877f6c);
    }
    if(v>u){
      const count=8;
      for(let j=0;j<count;j++){
        const r=9.8-j*.42,next=r-.42,y=.12+(j+1)*.16;
        face(u,v,y-.16,y,r,0x8e897a);
        quad(p(u,y,r),p(u,y,next),p(v,y,next),p(v,y,r),0xc3b9a2);
      }
      quad(p(u,1.4,6.44),p(u,1.4,2.1),p(v,1.4,2.1),p(v,1.4,6.44),0xc3b9a2);
    }
    previous=v;
  }
  quad(p(0,1.4,0),p(1,1.4,0),p(1,1.4,2.1),p(0,1.4,2.1),0xc3b9a2);
}
