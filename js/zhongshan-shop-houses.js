// Zhongshan Rd, immediately south of no. 320. The corner chamfer and roof
// joins follow PHOTO2. June 2026 street views gf9rYRfCjDmV0nP9w8eX9Q and
// i7f5ln3imzeYOhJds2NCcw show the two lower shops and their entrance depths.
export function zhongshanShopHouses({nearby,key,group}){
  const origin=[1446.2,-645.8];
  if(!nearby.has(key(...origin)))return;
  const length=Math.hypot(3.7,10.1),south=3.7/length,east=10.1/length;
  const coords=[],colors=[],color=new THREE.Color();
  // u increases south along the face of no. 320. v increases into the block.
  function vertex([u,v,y]){
    coords.push(origin[0]+south*u+east*v,y,origin[1]+east*u-south*v);
    colors.push(color.r,color.g,color.b);
  }
  function face(a,b,c,d,ink){
    color.setHex(ink).convertSRGBToLinear();
    for(const point of [a,b,c,a,c,d])vertex(point);
  }
  function triangle(a,b,c,ink){
    color.setHex(ink).convertSRGBToLinear();vertex(a);vertex(b);vertex(c);
  }
  function wall(a,b,low,high,ink){
    face([...a,low],[...b,low],[...b,high],[...a,high],ink);
  }
  const front=(a,b,depth,low,high,ink)=>wall([a,depth],[b,depth],low,high,ink);
  const end=(u,a,b,low,high,ink)=>wall([u,a],[u,b],low,high,ink);
  const cover=(a,b,c,d,y,ink)=>face([...a,y],[...b,y],[...c,y],[...d,y],ink);
  const rect=(a,b,l,r,y,ink)=>cover([a,l],[b,l],[b,r],[a,r],y,ink);
  // The motorcycle shop has a deep open frontage below a recessed balcony.
  // The neighbouring corner has large display windows and a dark tiled cap.
  const split=9.95,outer=19.40,corner=24.35,cut=4.3,back=17.2;
  front(.05,split,2.75,.09,3.65,0x55574f);
  front(.26,4.81,2.71,.35,3.10,0x48544d);
  front(5.14,9.63,2.71,.32,3.18,0x666964);
  for(const u of [.08,4.97,9.57]){
    front(u,u+.30,.18,.09,10.34,0xc8c6b4);
    end(u+.30,.18,.86,.09,10.34,0x999a8e);
  }
  rect(.06,split,.16,back,3.64,0xaca99a);
  end(split,.16,back,3.64,10.44,0xb1ae9f);
  front(.35,9.64,.25,3.65,4.54,0xb9b6ad);
  front(.36,4.82,.22,3.76,4.40,0xe1d9cf);
  for(let i=0;i<16;i++){
    const u=.35+i*.282;
    face([u,.20,3.73],[u+.282,.20,3.73],[u+.282,-.84,3.25],[u,-.84,3.25],
      i%2?0xc6b5b2:0xa87571);
  }
  front(.43,9.56,1.07,4.55,7.04,0x62716b);
  front(4.98,9.62,.20,4.55,5.20,0x726b57);
  rect(.35,9.66,.19,1.09,7.03,0xb1aea0);
  front(.35,9.66,.19,7.03,7.29,0xc1bda9);
  front(.39,9.64,1.52,7.29,10.33,0x76695c);
  for(const u of [.68,2.76,5.39,7.32])front(u,u+1.40,1.48,7.65,9.72,0x504e46);
  front(.36,9.66,.19,7.31,7.72,0x71776a);
  front(.35,9.66,.19,10.08,10.42,0xb27864);
  rect(.05,split,.16,back,10.44,0xb7b4a8);

  const outline=[[split,0],[outer,0],[corner,cut],[corner,back],[split,back]];
  function cornerBand(low,high,ink){
    for(let i=0;i<outline.length;i++)wall(outline[i],outline[(i+1)%outline.length],low,high,ink);
  }
  cornerBand(3.42,7.17,0xd1a273);
  front(split,outer,2.12,.10,3.40,0x495c59);
  wall([outer,2.12],[corner-1.65,cut+.66],.10,3.40,0x53605a);
  end(corner-1.65,cut+.66,back,.10,3.40,0x514b45);
  for(const u of [split+.05,14.68,outer-.18]){
    front(u,u+.26,0,.1,3.43,0xc8b59e);
    end(u+.26,0,1.05,.1,3.43,0xb3a38e);
  }
  cornerBand(3.30,4.23,0xb15e40);
  front(split+.44,outer-.25,-.032,4.54,6.56,0x9a9990);
  for(const u of [split+.52,14.43,17.14])front(u,u+.085,-.061,4.50,6.60,0x735e49);
  wall([outer+.02,-.033],[corner+.04,cut-.005],4.62,6.66,0xbdb4a6);
  cornerBand(6.74,7.47,0x55595b);
  for(let u=split+.17;u<outer;u+=.31)front(u,u+.035,-.039,6.76,7.44,0x757675);
  cover(outline[0],outline[1],outline[2],[split,cut],7.47,0xaea89c);
  rect(split,corner,cut,back,7.47,0xaea89c);
  // The higher gable faces diagonally across the intersection.
  const left=[outer,-.025],right=[corner+.025,cut],mid=[(outer+corner)/2,cut/2];
  wall(left,right,7.47,8.84,0xc99571);
  triangle([...left,8.84],[...right,8.84],[...mid,9.38],0xc99571);
  face([...left,8.76],[...mid,9.31],[...mid,9.49],[...left,8.95],0x54565a);
  face([...mid,9.31],[...right,8.76],[...right,8.95],[...mid,9.49],0x54565a);

  // Lane 261 behind the covered frontage north of no. 320 reveals only the
  // recessed rear wall and two pale tiled spandrels. Leave the street-face
  // finish unresolved; work sheeting and construction gates are temporary.
  const rearLeft=-20.3,rearRight=-10.8,rearFace=25.0;
  front(rearLeft,rearRight,rearFace-2.35,.12,7.94,0xa7a5a0);
  front(rearLeft+1.75,rearLeft+3.21,rearFace-2.31,.14,2.63,0x5f635f);
  front(rearLeft+.38,rearRight-.38,rearFace-2.31,5.0,6.28,0x686e6d);
  for(const u of [rearLeft,rearRight-.31]){
    front(u,u+.31,rearFace,.13,8.04,0xbebdb6);
    end(u,rearFace-2.35,rearFace,.13,8.04,0xb6b5b0);
  }
  for(const y of [3.72,7.48]){
    rect(rearLeft,rearRight,rearFace-2.36,rearFace,y,0xaaa9a4);
    front(rearLeft,rearRight,rearFace,y,y+.76,0xc4c1bc);
  }
  // The formal walk is on the OPPOSITE pavement. Both faces of the corner
  // arcade are visible from Zhongshan Road and Xingzhong 2nd Road Lane 7
  // (5-eV4RIrxQGF53hZ1TG_fQ, June 2026). PHOTO2 supplies the roof ends.
  const north=-15.3,southernCorner=24.15,publicFace=-49.85,rear=-80.0;
  const ivory=0xd3c9af,limestone=0xb6ab90,recess=0xa29984;
  rect(north,southernCorner,rear,publicFace,.079,0xaa9d8f);
  rect(north,southernCorner,rear,publicFace,3.72,0xb6ab97);
  front(north,southernCorner,publicFace-3.4,.08,3.71,0x685f50);
  end(southernCorner-3.3,rear,publicFace-3.4,.08,3.71,0x766b57);
  end(north,rear,publicFace,.08,12.57,0xc7bfa9);
  front(north,southernCorner,rear,.08,12.57,0xc0b8a3);
  rect(north,southernCorner,rear,publicFace,12.58,0xbdb8a9);
  function arcade(a,b,normal,count,balustrade){
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]),spacing=length/count;
    function at(s,d){
      return [a[0]+(b[0]-a[0])*s/length+normal[0]*d,a[1]+(b[1]-a[1])*s/length+normal[1]*d];
    }
    function strip(s,t,d,lo,hi,ink){wall(at(s,d),at(t,d),lo,hi,ink);}
    strip(0,length,0,3.69,12.56,ivory);
    const columns=Math.round(length/4.1);
    for(let i=0;i<=columns;i++){
      const s=Math.min(length-.33,Math.max(.33,i*length/columns));
      const pillar=(j,y,r)=>[...at(s+r*Math.cos(j*Math.PI/6),-.49+r*Math.sin(j*Math.PI/6)),y];
      for(let j=0;j<12;j++)
        face(pillar(j,.10,.34),pillar(j+1,.10,.34),pillar(j+1,3.70,.40),pillar(j,3.70,.40),limestone);
    }
    for(const [lo,hi,projection] of [[3.7,3.94,.22],[7.75,8.02,.18],[12.03,12.21,.20],[12.44,12.57,.27]])
      strip(0,length,projection,lo,hi,limestone);
    for(let i=0;i<count;i++){
      const u=(i+.5)*spacing,half=.31*spacing;
      for(const base of [4.32,8.32]){
        strip(u-half,u+half,.048,base,base+2.52,recess);
        strip(u-half+.13,u+half-.13,.068,base+.11,base+2.36,0xc4bda7);
        for(const jamb of [u-half,u+half])
          strip(jamb-.085,jamb+.085,.15,base,base+2.55,0xe0d4b8);
        if(i>1&&i<count-2){
          // Pointed reveals and low balusters form the continuous central bays.
          for(const direction of [-1,1]){
            const spring=at(u+direction*half,.17),crown=at(u,.17);
            face([...spring,base+2.38],[...crown,base+2.88],[...crown,base+3.00],[...spring,base+2.51],limestone);
          }
          strip(u-half-.16,u+half+.16,.32,base+.22,base+.32,limestone);
          strip(u-half-.16,u+half+.16,.32,base+.84,base+.96,limestone);
          for(let n=0;n<6;n++){
            const x=u-half+n*2*half/5;
            strip(x-.048,x+.048,.31,base+.32,base+.84,0xd3c7a9);
          }
        }else{
          triangle([...at(u-half-.12,.16),base+2.49],[...at(u,.16),base+2.85],
            [...at(u+half+.12,.16),base+2.49],limestone);
        }
      }
    }
    if(balustrade){
      strip(0,length,.02,13.01,13.15,limestone);
      for(let s=.22;s<length;s+=.61)strip(s,s+.12,.02,12.57,13.01,ivory);
    }
  }
  arcade([north,publicFace],[southernCorner,publicFace],[0,1],13,true);
  arcade([southernCorner,publicFace],[southernCorner,rear],[1,0],9,false);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}));
  mesh.name='中山二路與興中路・兩側街屋及轉角騎樓';mesh.receiveShadow=true;
  group(...origin).add(mesh);
}
