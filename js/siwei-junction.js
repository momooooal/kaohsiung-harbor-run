// East/south metres. The three existing OSM outlines are retained. At the
// fourth corner the rounded street edge is approximated from the PHOTO2 roof
// and the April 2024 and June 2026 street-level views. See DATA-SOURCES.
import {midblockProfile,midblockFace,midblockPlanting} from './zhongshan-midblock.js';
export const siweiNortheast=[[1377.1,-836.9],[1405.3,-846.7],[1416.3,-818.2],[1394.8,-810.6],[1389.3,-811.1],[1386.5,-812.2],[1384.3,-815.5],[1383.2,-819.3]];
const profiles=new Map([
  ['1410,-732',{name:'中山金融大廈轉角騎樓',style:'tan',height:37,levels:10,front:[2,3,4,5,6,7,8,9],body:0xb5a282,glass:0x676258,fascia:0x2389ad,pier:0xc2b79d}],
  ['1304,-774',{name:'四維四路銀行騎樓',style:'brick',height:35,levels:10,front:[3,4,5,6],body:0x95746d,glass:0x67777a,fascia:0xdfb240,pier:0x946f67}],
  ['1301,-729',{name:'中山二路西南角白色長立面',style:'hall',height:10.6,levels:2,front:[4,5,6],body:0xe1ddd1,glass:0x5a7472,fascia:0xe3ded0,pier:0x79594c}],
  ['1377,-837',{name:'四維三路白色弧角綠窗街屋',style:'green',height:15.7,levels:3,front:[2,3,4,5,6,7],body:0xd7d6cc,glass:0x43746f,fascia:0xbac6b8,pier:0xc7c5b8}]
]);
export function siweiProfile(ring){return profiles.get(ring[0].map(Math.round).join());}

// The separate Zhongshan/Lingya junction. June 2026 views of both public
// sides: qgZk6vJxDW7G_UGHeJRRUg and vWT854sHnGmrsXqW4SD16w.
// The mapped plan has a chamfered corner. The former default 9.45 m
// extrusion stopped several rows below the visible upper windows.
const lingya={name:'中山二路與苓雅二路轉角騎樓',style:'ribbon',height:39,levels:11,
  front:[0,1,2],body:0xbaaea2,glass:0x627170,fascia:0xe2ded2,pier:0xbaab9f};
export function commercialCornerProfile(ring){
  if(ring[0][0]===1267.2&&ring[0][1]===-909.7)return lingya;
  return siweiProfile(ring)??midblockProfile(ring);
}

export function siweiCorner(ring,profile){
  // OSM closes polygon ways by repeating their first node. The mesh builder
  // closes the loop itself; retaining that node gives a zero-length face.
  if(ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1])ring=ring.slice(0,-1);
  const positions=[],colors=[],tint=new THREE.Color(),{style,height,levels,body,glass,fascia,pier}=profile;
  const canopy=style==='hall'?3.55:4.2,center=ring.reduce((p,v)=>[p[0]+v[0]/ring.length,p[1]+v[1]/ring.length],[0,0]);
  const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const xyz=(p,y)=>[p[0],y,p[1]];
  function triangle(a,b,c,color){
    positions.push(...a,...b,...c);tint.setHex(color).convertSRGBToLinear();
    for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b);
  }
  function quad(a,b,c,d,color){triangle(a,b,c,color);triangle(a,c,d,color);}
  function wall(a,b,base,top,color){quad(xyz(a,base),xyz(b,base),xyz(b,top),xyz(a,top),color);}
  // Recess shop glazing beneath street-facing floors only. The column line
  // continues around the curve and the apron remains open between piers.
  const front=new Set(profile.front),back=ring.map((p,i)=>{
    if(!front.has(i)&&!front.has((i+ring.length-1)%ring.length))return p;
    const radius=Math.hypot(p[0]-center[0],p[1]-center[1]);
    return mix(p,center,Math.min(.33,3.6/radius));
  });
  for(let i=0;i<ring.length;i++){
    const n=(i+1)%ring.length,a=ring[i],b=ring[n],innerA=back[i],innerB=back[n],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(length<.001)continue;
    const street=front.has(i),bayCount=Math.max(1,Math.round(length/4.4)),floor=(height-canopy)/levels;
    wall(innerA,innerB,.08,canopy,street?0x63716d:body);
    quad(xyz(a,canopy),xyz(b,canopy),xyz(innerB,canopy),xyz(innerA,canopy),0xa59e8d);
    wall(a,b,canopy,height,body);
    const nx=(b[1]-a[1])/length,nz=(a[0]-b[0])/length;
    const sign=Math.sign(nx*(a[0]-center[0])+nz*(a[1]-center[1]))||1;
    const project=(f,out=.055)=>{const p=mix(a,b,f);return [p[0]+out*sign*nx,p[1]+out*sign*nz];};
    if(street){
      wall(project(0),project(1),canopy,canopy+(style==='brick'?1.05:.78),fascia);
      wall(project(0,.07),project(1,.07),canopy-.12,canopy+.03,style==='tan'?0x9ba194:0xb1ada0);
      if(length>=4){
        for(let j=0;j<bayCount;j++){
          const u=j/bayCount,v=(j+1)/bayCount;
          const shop=t=>mix(mix(innerA,innerB,t),mix(a,b,t),.025);
          wall(shop(u+.08/bayCount),shop(v-.08/bayCount),.38,3.12,style==='hall'?0x736a60:0x445958);
          wall(shop(u+.48/bayCount),shop(u+.51/bayCount),.38,3.16,0x9c9c90);
          if(style==='hall'){
            // Round piers with a light plinth. The entry recedes behind
            // the northern bays. Keep the rear door within the footprint.
            const base=project(u+.1/bayCount,-.39);
            const rim=(k,r)=>[base[0]+r*Math.cos(k*Math.PI/6),base[1]+r*Math.sin(k*Math.PI/6)];
            for(let k=0;k<12;k++){
              for(const [lo,hi,r,col] of [[.08,.73,.43,0xd6d1bf],[.73,3.18,.373,0x805d53],[3.18,canopy,.4,0xc3a365]])
                wall(rim(k,r),rim(k+1,r),lo,hi,col);
            }
          }else if(style==='tan'){
            const base=project(u+.12/bayCount,-.54),rad=.43;
            const rim=k=>[base[0]+rad*Math.cos(k*Math.PI/5),base[1]+rad*Math.sin(k*Math.PI/5)];
            for(let k=0;k<10;k++)wall(rim(k),rim(k+1),.08,canopy,pier);
          }else{
            const left=project(u+.04/bayCount,-.16),right=project(u+.18/bayCount,-.16);
            const inward=p=>mix(p,center,.045);
            wall(left,right,.08,canopy,pier);wall(right,inward(right),.08,canopy,pier);wall(inward(left),left,.08,canopy,pier);
          }
        }
      }
    }
    if(style==='bank'||style==='noodle'){
      if(street)midblockFace(profile,length,project,wall);
      continue;
    }
    if(style==='ribbon'){
      if(!street)continue;
      // Cream projecting corner fascia meets a lower blue awning on the
      // Zhongshan face. Its projection stops before the next storefront.
      const cornerFace=i===1,start=i===0?.68:0,finish=i===2?.38:1;
      wall(project(start,.13),project(finish,.13),canopy-.22,canopy+.55,0xe4e0d2);
      if(cornerFace||i===2){
        wall(project(start+.02,.15),project(finish-.02,.15),canopy+.06,canopy+.32,0x629379);
      }
      if(i===2){
        const u=.44,v=.70;
        quad(xyz(project(u,0),canopy-.08),xyz(project(v,0),canopy-.08),
          xyz(project(v,.83),canopy-.43),xyz(project(u,.83),canopy-.43),0x679bb5);
      }
      for(let level=0;level<levels;level++){
        const base=canopy+floor*level,low=base+.76,top=base+floor-.30;
        wall(project(0,.07),project(1,.07),low,top,level%4===1?0x77877b:glass);
        wall(project(0,.13),project(1,.13),top-.05,top+.10,0x76756e);
        wall(project(0,.11),project(1,.11),low-.18,low,0xdbd0be);
        for(let j=1;j<bayCount*2;j++){
          const u=j/(bayCount*2),half=.043/length;
          wall(project(u-half,.12),project(u+half,.12),low,top,0xc4bdb2);
        }
      }
      for(let j=0;j<bayCount;j++){
        const u=(j+.12)/bayCount,half=.11/length;
        wall(project(u-half,.17),project(u+half,.17),canopy+.63,height,0x968f84);
      }
      continue;
    }
    if(style==='hall'){
      if(i===4||i===5){
        // White tile grid and the stepped glazing above the recessed door.
        // Face 4 goes from the lot back north to the Siwei chamfer.
        const band=(u,v,h,H,d,c)=>wall(project(u,d),project(v,d),h,h+H,c);
        for(let y=4.59;y<10.59;y+=.95)band(0,1,y,.022,.041,0xb9bcb9);
        for(let x=1.8;x<length;x+=2.32)band((x-.025)/length,x/length,4.39,6.16,.043,0xb5b9b4);
        band(0,1,6.19,.12,.083,0x989990);
        band(0,1,7.59,.19,.068,0x48825e);
        band(0,1,8.38,.122,.068,0xc6b465);
        if(i===4){
          for(const u of [.17,.28,.48])band(u,u+.064,6.91,.16,.068,0x506d9a);
          for(let j=0;j<3;j++){
            const lo=.724+j*.092,hi=lo+.092,top=6.94+j*.87;
            band(lo,hi,6.28,top-6.28,.09,0x504f4c);
            for(let k=0;k<5;k++)band(lo+k*.0184,lo+k*.0184+.0012,6.28,top-6.28,.106,0xb7bab2);
            band(lo,hi,top,.06,.106,0x8d804f);
          }
          band(.718,1,5.92,.28,.14,0x907758);
        }
      }
    }else{
      for(let level=0;level<levels;level++){
        const y=canopy+floor*level,low=y+floor*(level===0?.4:.2),high=y+floor*.83;
        wall(project(0,.025),project(1,.025),low,high,glass);
        if(style==='green')wall(project(0,.065),project(1,.065),high-.10,high+.12,0x74948a);
        for(let j=0;j<bayCount;j++){
          const u=(j+.48)/bayCount,w=Math.min(.12,(style==='tan'?.11:.26)/length);
          wall(project(Math.max(0,u-w),.09),project(Math.min(1,u+w),.09),low,high,style==='brick'?0xb39a8a:body);
        }
      }
    }
  }
  for(const ids of THREE.ShapeUtils.triangulateShape(ring.map(([x,z])=>new THREE.Vector2(x,z)),[])){
    const [a,b,c]=ids.map(i=>xyz(ring[i],height));triangle(a,b,c,0xb0aea2);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();return geo;
}

export function siweiIslands({nearby,key,panel,tree,beam,P}){
  midblockPlanting({nearby,key,panel,tree});
  if(!nearby.has(key(1375,-770)))return;
  // Low planted medians separate outer service lanes from through traffic.
  // Stop before the existing zebra crossings. These are not crossing refuges.
  for(const [a,b,w] of [[[1394,-794],[1426,-805.6],5.8],[[1404,-774],[1442,-788],2.3]]){
    panel(a,b,.18,.23,w,0xb0aa95);panel(a,b,.32,.20,w-.34,0x6b7e48);
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/len,nz=(a[0]-b[0])/len;
    for(const edge of [-1,1]){
      const hedge=t=>{const p=mixEnd(a,b,t);return [p[0]+nx*edge*(w*.5-.59),p[1]+nz*edge*(w*.5-.59)];};
      panel(hedge(.045),hedge(.96),.54,.43,.74,0x648040);
    }
  }
  panel([1317,-758],[1344,-767.6],.19,.25,4.2,0xa19885);
  panel([1317,-758],[1344,-767.6],.325,.07,3.88,0x947e61);
  for(const [x,z,r] of [[1320,-759.2,.97],[1331,-763,1.08],[1340,-766.2,.95]])tree(x,z,r,1.05);
  // Visible grey posts follow the apron edges to either side of the formal
  // crossings. No clearance or step height is inferred from the photograph.
  for(const p of [[1400.0,-740.4],[1399.4,-745.8],[1406.4,-753.5],[1343.6,-789.8],[1343.0,-785.0]]){
    beam(P(p,.12),P(p,.86),.23,0xb2aca0);beam(P(p,.78),P(p,.84),.24,0x908d82);
  }
}
function mixEnd(a,b,t){return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];}

const cornerWalks=new Map([
 ['1299.9,-728.7',[1357.5,-744.1]],['1334.8,-929.5',[1382.5,-804.7]],
 ['1288.2,-761.2',[1343.3,-781.4]],['1446.2,-620.4',[1402.8,-749.6]],['1402.8,-749.6',[1402.8,-749.6]]
]);
export function cornerWidth(p,corner,width){
  const distance=Math.hypot(p[0]-corner[0],p[1]-corner[1]);
  return width+(5.4-width)*Math.max(0,Math.min(1,(39-distance)/15));
}
export function siweiSidewalk(line,width,surface,strip){
  const corner=cornerWalks.get(line[0].join());if(!corner)return false;
  const pts=[],widths=[],materials=[];
  const extent=p=>Math.hypot(p[0]-corner[0],p[1]-corner[1]);
  // Widen the existing surveyed sidewalks only inside the observed corner
  // frontage and interpolate back to the upstream width at each end.
  for(let i=0;i<line.length-1;i++){
    const a=line[i],b=line[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5));
    for(let k=0;k<n;k++){
      const p=mixEnd(a,b,k/n);
      pts.push(p);widths.push(cornerWidth(p,corner,width));
      materials.push(extent(mixEnd(a,b,(k+.5)/n))<37?'zhongshanPavers':surface);
    }
  }
  const end=line.at(-1);pts.push(end);widths.push(cornerWidth(end,corner,width));
  strip(pts,widths,i=>materials[i],.069);return true;
}

// The four mapped zebra crossings bound an open asphalt junction. Separate
// carriageway strips otherwise leave wedges of bare ground in its centre.
// Keep their existing faces, paint and UVs and fill only the uncovered area.
export function siweiJunctionAsphalt(boundary=[[1344.6,-797.5],[1377.2,-807.7],[1401.5,-751.2],[1361.2,-737.2]]){
  let gaps=[boundary];
  const x=boundary.map(p=>p[0]),z=boundary.map(p=>p[1]);
  const west=Math.min(...x),east=Math.max(...x),north=Math.min(...z),south=Math.max(...z);
  const area=ring=>ring.reduce((a,p,i)=>{const q=ring[(i+1)%ring.length];return a+p[0]*q[1]-q[0]*p[1];},0)*.5;
  function halfPlane(poly,a,b,sign){
    const side=p=>sign*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));
    const result=[];
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length],s=side(p),t=side(q);
      if(s>=0)result.push(p);
      if(s*t<0)result.push(mixEnd(p,q,s/(s-t)));
    }
    return result.length>=3&&Math.abs(area(result))>.0001?result:[];
  }
  return {
    covered(a,b,c,d){
      if(!gaps.length)return;
      const pavement=[a,b,d,c];
      if(pavement.every(p=>p[0]<west)||pavement.every(p=>p[0]>east)||
         pavement.every(p=>p[1]<north)||pavement.every(p=>p[1]>south))return;
      const sign=Math.sign(area(pavement));if(!sign)return;
      const remains=[];
      for(let poly of gaps){
        for(let i=0;i<4&&poly.length;i++){
          const from=pavement[i],to=pavement[(i+1)%4];
          if(Math.hypot(to[0]-from[0],to[1]-from[1])<.00001)continue;
          const outside=halfPlane(poly,from,to,-sign);
          if(outside.length)remains.push(outside);
          poly=halfPlane(poly,from,to,sign);
        }
      }
      gaps=remains;
    },
    finish(quad){
      const remaining=gaps;gaps=[];
      for(const poly of remaining)for(let i=1;i+1<poly.length;i++)quad(poly[0],poly[i],poly[0],poly[i+1],.050,'road');
    }
  };
}
