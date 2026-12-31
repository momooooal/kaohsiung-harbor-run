import {eastPromenade} from './r9-east-path.js?v=r9-7';
import {stationModel} from './r9-model.js?v=stream7';
import {theatre,palmRows,parkCrossing,curbInset,edgeLine} from './r9-park-features.js';
import {surfaceTexture} from './daylight.js';
import {plazaY as y,b1,r9World} from '../data/r9-concourse.js?v=r9-5';
import {slabs,slabTop,plaza,green,palms,cobbles,world,upperEdge,parkJoin} from '../data/r9-park-walk.js?v=r9-5';

const gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const angle=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
function point(a,b,d,side=0){
  const len=gap(a,b),x=(b[0]-a[0])/len,z=(b[1]-a[1])/len;
  return [a[0]+x*d+z*side,a[1]+z*d-x*side];
}
function along(line,d,side=0){
  let i=1,len=gap(line[0],line[1]);
  while(i<line.length-1&&len<d){d-=len;i++;len=gap(line[i-1],line[i]);}
  return point(line[i-1],line[i],d,side);
}

// One world-space park, also visible to runners who never open the station.
export function parkGarden(scene){
  return prepareGarden().attach(scene);
}

// Keep the unfinished garden out of both the renderer and station cutout
// traversal. Each yield preserves the original single random stream shared
// by paving, trees, shade and surface grain.
export function prepareGarden(){
  const m=stationModel(new THREE.Group(),true),extra=[];
  const stages=plant(m,extra);
  let ready,disposed=false;
  function step(){
    if(!ready&&!disposed){
      const next=stages.next();
      if(next.done)ready=next.value;
    }
    return ready&&m.group;
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    stages.return();
    m.group.parent?.remove(m.group);
    for(const item of extra)item.dispose();
    m.dispose();
  }
  return {step,dispose,attach(scene){
    if(disposed)throw new Error('Garden preparation was cancelled');
    while(!ready)step();
    scene.add(m.group);
    return {group:m.group,obstruct:ready,dispose};
  }};
}

function* plant(m,extra){
  m.group.name='中央公園 · 水舞廣場至中華三路';
  const blocks=[],shadows=[];
  let seed=909;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const sphere=new THREE.IcosahedronGeometry(.5,1),cone=new THREE.ConeGeometry(.5,1,9);
  const oval=(p,h,w,t,d,ink,turn=0,tilt=0)=>m.instance(sphere,p[0],h,p[1],w,t,d,turn,ink,tilt);
  const part=(p,h,w,t,d,ink,turn=0)=>m.instance(null,p[0],h,p[1],w,t,d,turn,ink);
  const beam=(a,h,b,k,r,c)=>m.beam([a[0],-a[1],h],[b[0],-b[1],k],r,c);
  const bar=(a,b,h,t,w,c)=>part(point(a,b,gap(a,b)/2),h,w,t,gap(a,b),c,angle(a,b));
  const solid=(p,r,h=1.4)=>blocks.push({p,r,h});
  const shade=(p,r,opacity=.33)=>shadows.push([p,r,opacity]);
  function patch(vertices,uv,triangles,paint,ink=0xffffff){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(triangles);g.computeVertexNormals();
    const surface=m.mesh(g,new THREE.MeshLambertMaterial({map:paint,color:new THREE.Color(ink).multiplyScalar(.67),side:THREE.DoubleSide}));
    surface.receiveShadow=true;
    return surface;
  }
  function strip(line,w,paint,repeat,level=y,side=0,shade=0xffffff){
    const v=[],uv=[],idx=[];let d=0;
    line.forEach((p,i)=>{
      const a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)];
      if(i)d+=gap(a,p);
      for(const sign of [-1,1]){
        const k=(side+w*.5*sign)/gap(a,b);
        v.push(p[0]+k*(b[1]-a[1]),typeof level==='function'?level(d):level,p[1]-k*(b[0]-a[0]));
        uv.push(sign*.5*w/repeat,d/repeat);
      }
      if(i){const k=2*i;idx.push(k-2,k,k+1,k-2,k+1,k-1);}
    });
    return patch(v,uv,idx,paint,shade);
  }
  function grain(c,w,h){
    const data=c.getImageData(0,0,w,h);
    for(let i=0;i<data.data.length;i+=4){
      const s=(random()-.5)*35;
      for(let j=0;j<3;j++)data.data[i+j]+=s;
    }
    c.putImageData(data,0,0);
  }
  function grained(name,fill,draw){
    return m.texture(name,512,512,(c,w,h)=>{
      c.fillStyle=fill;c.fillRect(0,0,w,h);draw(c);
      grain(c,w,h);
    });
  }
  const granite=grained('Square ashlar','#bcb6a8',c=>{
    c.strokeStyle='#8d8984';c.lineWidth=1;
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      c.fillStyle=['#bbb9b4','#c8c6be','#c8c2b7','#bdbcb8'][Math.floor(random()*4)];
      c.fillRect(i*128,j*128,128,128);c.strokeRect(i*128,j*128,128,128);
    }
  });
  yield;
  const buff=grained('Exposed aggregate','#ac9675',c=>{
    for(let i=0;i<8100;i++){c.fillStyle=i%2?'#d2b183':'#927958';c.fillRect(random()*512,random()*512,2,3);}
  });
  yield;
  const path=grained('Garden green','#91ae84',c=>{
    for(let i=0;i<1600;i++){
      c.fillStyle=i%3?'rgba(187,174,137,.14)':'rgba(99,160,129,.19)';
      c.beginPath();c.arc(random()*512,random()*512,random()*10,0,Math.PI*2);c.fill();
    }
    c.strokeStyle='#727962';c.lineWidth=1.4;c.strokeRect(0,0,512,512);
  });
  yield;
  const cobble=grained('Fan setts','#655f56',c=>{
    // Circular courses centred on alternating joints. A full tile contains
    // two staggered rows; leave real mortar gaps round the individual setts.
    // Offset each row by a half span. Fill the spandrels as well as the
    // fan centres; the pavement has no solid triangular infill.
    for(let j=0;j<=5;j++)for(let i=-1;i<=2;i++){
      const x=i*256+(j%2)*128,v=128*j;
      c.save();c.beginPath();c.rect(x-128,v-182,256,183);c.clip();
      for(let k=0;k<7;k++){
        const r=(k+.5)*26,n=3+3*k;
        for(let u=0;u<n;u++){
          c.beginPath();c.arc(x,v,r,Math.PI*(1+u/n)+.96/r,Math.PI*(1+(u+1)/n)-.96/r);
          c.strokeStyle=['#aaa799','#a2a199','#b9b5a9','#bcb5a5','#b1aba4'][Math.floor(random()*5)];
          c.lineWidth=24;c.stroke();
        }
      }
      c.restore();
    }
  });
  yield;
  // 00:12–01:04, dry fountain apron with two curved aggregate bands,
  // inset outlets, rectangular access seams and a separate landing.
  strip([world(0,upperEdge-.1),world(0,40)],19.96,granite,3.3,y);
  function ring(r1,r2,h,tex){
    const v=[],uv=[],idx=[];
    for(let i=0;i<=112;i++){
      const t=i*Math.PI/56;
      for(const r of [r1,r2]){
        const x=r*Math.sin(t),z=r*Math.cos(t);
        v.push(plaza[0]+x,h,plaza[1]+z);uv.push(x/3.8,z/3.8);
      }
      const k=i*2;if(k)idx.push(k-2,k,k+1,k-2,k+1,k-1);
    }
    patch(v,uv,idx,tex);
  }
  ring(0,15.23,y+.002,granite);
  ring(15.23,15.52,y+.002,buff);ring(15.52,17.6,y+.002,granite);
  ring(17.6,18.71,y+.002,buff);ring(18.71,20.18,y+.002,granite);
  const cap=new THREE.CylinderGeometry(.105,.105,.009,16);
  for(let i=1;i<=3;i++)for(let j=0;j<8*i;j++){
    const t=j*Math.PI/(4*i);
    m.instance(cap,plaza[0]+4.3*i*Math.sin(t),y+.008,plaza[1]+4.3*i*Math.cos(t),1,1,1,t,0x666a6a);
  }
  // The pink arches are already drawn by parkLakeside. The concrete avenue
  // reaches that deck; our visitor turns off before the bridge.
  const row=[point(palms[0],palms[1],2.92),palms[1],palms[2]];
  strip(row,4.76,buff,3.5,y);
  strip(row,2.58,granite,3.35,y+.003,.52);
  strip(row,.09,null,1,y+.004,-.91,0x817b72);
  strip(green,2.87,path,3.65,y+.009);
  for(const side of [-1,1])strip(green,.125,buff,2.2,y+.008,1.487*side,0xc4c5b9);
  strip(cobbles,4.42,cobble,2.14,d=>y-Math.max(0,d-76)*.0016);
  for(const side of [-1,1])strip(cobbles.slice(2,-11),.15,granite,2.3,y+.017,2.23*side);
  strip([[855.9,-1554.3],[854.9,-1546.2],[858,-1535.6],[867,-1517]],5.2,cobble,2.14,y-.009);
  strip([[854.9,-1546.2],[847,-1542.43],[843.6,-1540.8]],7.3,cobble,2.42,d=>y-.004-.00165*d);
  // The separation in the turf is visible geometry, not a continuous path.
  const direction=angle(slabs[0],slabs.at(-1));
  for(const [i,p] of slabs.entries()){
    const theta=direction+.055*Math.cos(i*4);
    part(p,slabTop+b1-.065,.827,.13,.431,i%3?0xb6ada2:0xc3b6b0,theta);
    if(i%3!==0)part(p,slabTop+b1+.002,.01,.005,.402,0x8e8478,theta+.015);
    shade(p,.56,.24);
  }

  // Sun and shade are baked from the positions of these groves. All trees
  // share trunk and crown geometry, but not silhouettes or planting rhythm.
  yield;
  const turf=grained('Lawn','#758849',c=>{
    for(let i=0;i<14000;i++){c.fillStyle=i%2?'#5b6e39':'#a29563';c.fillRect(random()*512,random()*512,1.5,5);}
  });
  const bank=[[822,-1624],[849,-1633],[889,-1630],[916,-1628],[930,-1652],[944,-1676],
    [1014,-1674],[1044,-1686],[1070,-1690],[1065,-1522],[885,-1513],[856,-1520]];
  const indices=THREE.ShapeUtils.triangulateShape(bank.map(p=>new THREE.Vector2(...p)),[]);
  patch(bank.flatMap(([x,z])=>[x,.028,z]),bank.flatMap(([x,z])=>[x/7,z/7]),indices.flat(),turf);
  const olive=[0x465d27,0x5f7639,0x334d32,0x426735,0x70863d,0x597335];
  const foliage=surfaceTexture('tree.png');
  const trees=new THREE.SpriteMaterial({map:foliage,alphaTest:.34,transparent:false});
  extra.push(foliage,trees);
  yield;
  function grove(x,z,h){
    const crown=new THREE.Sprite(trees);
    crown.position.set(x,h/2-.18,z);crown.scale.set(h*.95,h,1);
    m.group.add(crown);
    shade([x-h*.31,z+h*.22],h*.65,.48);
  }
  for(const [x,z] of [[1049,-1685],[1041,-1689],[1022,-1680],[1008,-1673],[1001,-1680],[973,-1674],
    [954,-1658],[952,-1649],[940,-1648],[944,-1658],[934,-1640],[934,-1631],[925,-1628],
    [928,-1619],[909,-1624],[893,-1630],[877,-1630],[860,-1629],[850,-1628],[857,-1617],
    [850,-1601],[848,-1587],[844,-1579],[849,-1567],[841,-1558],[839,-1549],[847,-1528],
    [857,-1518],[871,-1520],[875,-1540],[869,-1560],[870,-1572],[865,-1586],
    [875,-1607],[886,-1605],[898,-1598],[917,-1600],[925,-1593],[927,-1587],[941,-1601],
    [950,-1608],[960,-1615],[956,-1624],[965,-1636],[989,-1645],[998,-1634],[1021,-1630],
    // Far bank and the island, clear of the open water and bridge deck.
    [974,-1719],[988,-1718],[896,-1652],[881,-1678],[874,-1676],[858,-1675]])grove(x,z,6.6+random()*6.8);
  function tree(p,h,brace=false){
    const [x,z]=p,wood=random()<.5?0x756046:0x635645;
    const tip=[x+random()-.5,z+random()-.5];
    const r=h*.026;
    beam(p,-.24,tip,h*.64,r,wood);
    for(let j=0;j<5;j++){
      const a=j*2.513+random()*.31,w=h*(.2+random()*.125);
      const head=[tip[0]+Math.cos(a)*w*.8,tip[1]+Math.sin(a)*w*.8],top=h*(.69+random()*.3);
      beam(tip,h*.48,head,top,r*.53,wood);
      oval(head,top,w*1.69,w*.97,w*1.55,olive[(j+Math.floor(random()*5))%6],a);
      for(let k=0;k<3;k++){
        const edge=[head[0]+Math.sin(a+k*2)*w*.77,head[1]+Math.cos(a+k*2)*w*.72];
        oval(edge,top+w*(random()-.22),w,w*.86,w*1.32,olive[Math.floor(random()*6)],a);
      }
    }
    if(brace)for(let j=0;j<3;j++){
      const stake=[x+1.14*Math.sin(j*2.094),z+1.14*Math.cos(j*2.094)];
      beam(stake,-.23,point(p,tip,gap(p,tip)*.4),h*.34,.052,0x876341);
    }
    shade(p,1.25);shade([x-h*.34,z+h*.32],h*.85,.76);solid(p,r,h);
  }
  // Long arched leaves with a central vein and several leaflets.
  const frond=new THREE.BufferGeometry(),leaves=[],faces=[];
  for(let i=0;i<14;i++){
    const u=i/14,v=u+.064,w=.04+.43*Math.pow(Math.sin(u*Math.PI),.76);
    for(const side of [-1,1]){
      const j=leaves.length/3,t=u+.04;
      const h=a=>Math.sin(a*2.81)*.82-.35*a;
      leaves.push(0,h(u),u,0,h(v),v,w*side,h(t)-.26,t+.069,w*side*.86,h(v)-.19,v+.076);
      // Two-sided leaflets share one normal rather than cancelling it
      // with a second, reversed face on exactly the same vertices.
      if(side>0)faces.push(j,j+1,j+2,j+2,j+1,j+3);
      else faces.push(j+2,j+1,j,j+3,j+1,j+2);
    }
  }
  frond.setAttribute('position',new THREE.Float32BufferAttribute(leaves,3));frond.setIndex(faces);frond.computeVertexNormals();
  function palm(p,h){
    const radius=h<5?.22:.265,tip=[p[0]+.34*random(),p[1]-.18];
    beam(p,-.25,tip,h,radius,h<5?0x846d58:0x938777);
    beam(p,-.2,p,.49,radius*1.27,0x786950);
    for(let a=.51;a<h-.9;a+=.39+.05*Math.sin(a*4.6)){
      const r=point(p,tip,gap(p,tip)*(a+.25)/(h+.25));
      beam(r,a,r,a+.025,radius*1.036,0x655d53);
    }
    beam(tip,h-.88,tip,h+.11,radius*1.16,0x6d7937);
    const size=h<5?.83:1.23;
    for(let i=0;i<12;i++){
      m.instance(frond,tip[0],h+random()*.32,tip[1],size*1.27,size*(i%3===0?2.1:1.26),size*(1.8+random()*.75),
        i*2.4+random()*.29,olive[i%6],i%3===0?-.47:.1);
    }
    shade(p,.88);shade([p[0]-h*.22,p[1]+h*.34],size*4,.67);solid(p,radius,h);
  }
  function shrub(p,h,r,trim=false){
    oval(p,h*.41,r*2,h*1.04,r*2.1,0x627e38);
    m.instance(cone,p[0],h*.69,p[1],r*1.52,h*.96,r*1.63,random(),0x5b822e);
    for(let j=0;j<11;j++){
      const a=j*2.39,level=(j+.5)/12,size=r*(1-.52*level);
      oval([p[0]+Math.sin(a)*size*.66,p[1]+Math.cos(a)*size*.66],h*level+.19,size*.88,size*1.19,size*.98,olive[j%6],a);
    }
    if(trim)for(const j of [-1,0,1])
      oval([p[0]+j*.53,p[1]-.18],h*(1.25+j*.42),r*1.54,r*1.53,r*1.75,0x608332);
    shade(p,r*1.8);solid(p,.59*r,h);
  }
  for(const p of [[1058,-1666],[1053,-1671],[1050,-1675],[1040,-1679],[1028,-1677],[1057,-1647]]){
    shrub(p,1.47+random()*.55,1.17,true);
  }
  for(let j=1;j<10;j++){
    const a=j*.62;tree([plaza[0]+Math.cos(a)*28,plaza[1]+Math.sin(a)*29],6+random()*4);
  }
  for(const side of [-1,1]){
    // Use the same two mapped rows as the street renderer; along this
    // walk the film shows palms, not a second line of broad-leaved trees.
    const row=palmRows.find(([[,z]])=>side<0?z<-1660:z>-1660);
    if(row)for(let i=0;i<=9;i++)palm(point(row[0],row[1],gap(...row)*i/9),9.8+random()*2.1);
    for(let d=5;d<60;d+=1.65){
      if((d%6.8<1.46&&side===1)||Math.abs(d-44)<1.5)continue;
      shrub(along(palms,d,side*(side<0?2.92:3.9)),.85+random()*.73,.76);
    }
  }
  for(const [x,z] of [[1008,-1670],[1003,-1640],[987,-1674],[978,-1677],[969,-1657],[980,-1640],
    [993,-1632],[953,-1657],[940,-1667],[967,-1640],[955,-1651],[941,-1643],[963,-1632],
    [951,-1628],[936,-1627],[930,-1623],[921,-1615],[904,-1617],[888,-1627],[873,-1626],
    [889,-1600],[876,-1601],[869,-1613],[852,-1609],[850,-1595],[864,-1599],[851,-1581],
    [864,-1566],[866,-1552],[840,-1552],[863.6,-1532],[871,-1542],[867,-1576],[878,-1575],[893,-1586],
    [942,-1653],[954,-1642],[942,-1639],[950,-1630],[946,-1620],[937,-1623],[928,-1615],
    [928,-1606],[884,-1623],[853,-1615],[849,-1605],[851,-1576],[865,-1593]])
      tree([x,z],6.3+random()*4.3);
  for(const [x,z] of [[893,-1607],[885,-1602],[879,-1613],[876,-1608],[883,-1624],[870,-1625],[867,-1605],[865,-1617]])
    tree([x,z],4.5+random()*1.5,true);
  // 02:23–03:11 clipped flowering hedge on the left, then the short palms
  // on the right. Deliberately leave the next opening to the stones clear.
  for(let d=22;d<54;d+=1.25){
    const a=along(green,d,2.35),b=along(green,d+1.21,2.35);
    bar(a,b,.32,.89,.84,0x54723c);
    for(let j=0;j<6;j++){
      const t=point(a,b,random(),random()*.65-.32);
      oval(t,.79,.56,.37,.43,olive[j],random());
      if(j%3===0)oval(t,.974,.086,.064,.093,0xc54531);
    }
  }
  for(let i=0;i<7;i++)palm(along(green,69+i*3.6,-3.6),2.84+random()*.82);
  for(let i=0;i<9;i++)shrub([858-i*.81,-1617.7-i*.31],.62,.71);
  // Grassy mounds set back from the path. Avoid the walking surface and
  // the existing shore polygon rather than flattening the park to asphalt.
  for(const [x,z,w,d,h] of [[1062,-1676,18,19,1.87],[1037,-1684,26,11,1.82],[981,-1646,36,17,1.5],
    [954,-1582,57,34,1.14],[877,-1574,15,38,1.55],[876,-1559,27,24,1.75],[877,-1534,17,19,1.65]]){
    oval([x,z],-.36,w,h*2,d,0x859354);
  }
  // Low arc of the outdoor theatre, visible through the trees on the
  // approach to the stones. The annular footprint is mapped; risers are
  // a visual fit and do not form part of either walk.
  if(theatre){
    const inner=theatre.slice(1,12),outer=[theatre[0],...theatre.slice(13,-1).reverse()];
    const course=t=>inner.map((p,i)=>point(p,outer[i],gap(p,outer[i])*t));
    for(let i=0;i<8;i++){
      const row=course((i+.5)/8),h=.24+i*.247;
      for(let j=1;j<row.length;j++){
        const a=row[j-1],b=row[j];
        bar(a,b,h/2,h,1.12,0xada493);
        bar(a,b,h+.044,.09,1.18,0xd1c9bd);
      }
    }
  }
  yield;
  eastPromenade({m,strip,patch,granite,buff,grained,point,angle,part,beam,bar,solid,tree,shrub,shade,oval});
  yield;
  // Project soft shade on the walking surface, even with real-time shadows
  // off. Combine the blotches into a single transparent draw.
  const v=[],uv=[],ids=[],alpha=[];
  for(const [[x,z],r,o] of shadows){
    for(let n=0;n<4;n++){
      const a=x+(random()-.5)*r,b=z+(random()-.5)*r,l=r*(.6+random()*.44),k=v.length/3;
      for(const [dx,dz] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
        v.push(a+dx*l,y+.018,b+dz*l);uv.push((dx+1)/2,(dz+1)/2);alpha.push(o*.59);
      }
      ids.push(k,k+1,k+2,k,k+2,k+3);
    }
  }
  const g=new THREE.BufferGeometry();
  for(const [key,data,size] of [['position',v,3],['uv',uv,2],['light',alpha,1]])
    g.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
  g.setIndex(ids);
  const shadowMap=m.texture('dapple',128,128,c=>{
    for(let i=0;i<270;i++){
      const a=random()*Math.PI*2,r=random()*56;
      c.fillStyle='rgba(0,0,0,'+(.65*(1-r/56))+')';
      c.beginPath();c.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,random()*8,0,2*Math.PI);c.fill();
    }
  });
  const canopyShadow=new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,color:0x202127,depthWrite:false});
  canopyShadow.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float light; varying float opacityFactor;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nopacityFactor=light;');
    shader.fragmentShader='varying float opacityFactor;\n'+shader.fragmentShader
      .replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=opacityFactor;');
  };
  m.mesh(g,canopyShadow);

  // Slatted park seats facing the paved edge; the low plinth is separate
  // from the pedestrian exit. No traffic cones or temporary barricades.
  for(const [x,z] of [[940.9,-1617.4],[853.13,-1570],[852.21,-1558.62]]){
    const p=[x,z];
    for(const d of [-.69,.69]){
      for(const a of [-.22,.22])beam([x+a,z+d],-.17,[x+a,z+d],.51,.046,0xf1efe3);
      beam([x-.24,z+d],.42,[x-.34,z+d],.94,.043,0xf1efe3);
      beam([x-.23,z+d],.66,[x+.21,z+d],.66,.038,0xf1efe3);
    }
    for(let i=0;i<5;i++){
      part([x-.2+i*.098,z],.495,.088,.05,1.82,0xd8dada);
      part([x-.248-i*.021,z],.57+i*.094,.045,.082,1.82,0xe1e1d8);
    }
    solid(p,.75,.96);
  }
  for(const p of [[968,-1664],[863,-1591],[852.7,-1553.3],[848.4,-1547.3]]){
    beam(p,-.12,p,4.09,.062,0xa6a8a2);
    beam(p,.04,p,.55,.137,0xa3a198);
    part(p,4.07,.59,.095,.24,0x64695d);
    part(p,4.02,.54,.032,.2,0xf2fffe);
    solid(p,.15,4);
  }
  const start=[847,-1542.43],end=[843.6,-1540.8];
  for(const side of [-2.23,.93,2.63]){
    const a=point(start,end,.88,side-.57),b=point(start,end,.88,side+.57);
    for(const p of [a,b]){
      solid(p,.07,.89);
      beam(p,.04,p,.87,.047,0xb8bbc0);
      beam(p,.074,p,.13,.095,0x858589);
    }
    beam(a,.87,b,.87,.05,0xc5c9cf);
  }
  for(const side of [-4.05,3.97]){
    const p=point(start,end,.94,side);
    part(p,.34,.58,.61,.56,0xb1aa99,angle(start,end));
    oval(p,.637,.55,.34,.55,0xb4ae9e);solid(p,.43,.76);
    for(const t of [1,2]){
      const pos=point(start,end,.84,side+Math.sign(side)*t);
      beam(pos,-.07,pos,.42,.453,0xc8c6b3);shrub(pos,.34,.34);
    }
  }
  // Roadside view in the last pan: the two existing OSM footprints face
  // different sides of Guangfu 1st St. Add only the visible facade skins.
  function frontage(a,b,levels,blue){
    const length=gap(a,b);
    const line=(u,v,h,t,w,color,off=.24)=>bar(point(a,b,u,off),point(a,b,v,off),h,t,w,color);
    const glass=blue?0x518fb2:0x7b8284;
    line(0,length,levels*1.57,levels*3.14,.56,blue?0xc4bba6:0xb77f68,-.05);
    const n=blue?5:13,span=length/n;
    for(let i=0;i<n;i++){
      const s=i*span;
      line(s+.11,s+span-.11,1.85,3.56,.17,i%3?0x344248:0x435054);
      line(s,s+.15,2.05,4,.43,0xbfb9ac);
      line(s+.2,s+span-.1,.34,.3,.13,0x8e8982,.39);
      line(s+span*.49,s+span*.49+.066,1.74,2.8,.09,0xacb1ac,.40);
      line(s+.12,s+span-.09,2.83,.095,.094,0xc9c8b9,.4);
      if(!blue){
        line(s+.08,s+span-.09,3.28,.65,.73,[0x596c6d,0xada095,0x728a97,0x71747a][i%4],.61);
        line(s+.08,s+span-.09,2.91,.082,1.17,0x536163,.78);
      }
      if(blue){
        line(s+.17,s+span-.16,levelMid(levels),levels*3.14-5,.27,glass);
        line(s,s+.36,levelMid(levels),levels*3.14-4,.36,0xc8beaa,.371);
      }
      for(let j=1;j<levels;j++){
        const h=3.14*j+1.66;
        if(!blue){
          line(s+.42,s+span-.41,h,2.11,.19,i%3?0x969a94:0x65696b);
          line(s+.39,s+span-.37,h-1.1,.66,.425,0xc6b6a5);
          if(i%2&&j%3===0)line(s+.08,s+.8,h-.85,.6,.38,0xd1cec1,.44);
        }
        line(s+.32,s+span-.35,h+.25,.07,.07,blue?0x9fb8c6:0xd2ccc2,.42);
        line(s+span*.5,s+span*.5+.076,h,blue?3.13:2.13,.07,0xa9b1ac,.41);
      }
    }
    line(0,length,3.94,.66,.58,blue?0xb54046:0x4d5f69,.59);
    if(blue){
      line(0,length,3.37,.32,.47,0x347f75,.52);
      line(0,length,3.18,.1,.47,0x428591,.52);
    }
  }
  function levelMid(levels){return levels*1.57+2.1;}
  frontage([785.8,-1567.7],[803.7,-1517],12,false);
  frontage([810.5,-1505.2],[815.3,-1491.6],10,true);
  frontage([789.2,-1497.8],[810.5,-1505.2],10,true);
  const cross=parkCrossing.at(-2);
  // StreetGround already draws the islands and crossing (OSM 1256032355).
  // Add the filmed curb and drainage only, on the park side.
  const t=angle(parkJoin,cross);
  strip(edgeLine(curbInset),.123,null,1,.085,0,0xb53530);
  for(let i=0;i<11;i++)part(point(parkJoin,cross,1.38,3.29+i*.089),.085,.05,.012,.29,0x494944,t);
  // Filmed park edge and the little paved waiting area (no diagonal
  // shortcut from the stainless barriers to the zebra).
  strip(edgeLine(0),2*curbInset,granite,2.7,.073,0,0xb1b3b2);
  part([847,-1528],.076,.79,.008,1.25,0x584739,t+Math.PI*.5);
  yield;
  const leafPattern=m.texture('Canopy grain',512,512,c=>{
    c.fillStyle='#bec395';c.fillRect(0,0,512,512);
  });
  {
    const c=leafPattern.image.getContext('2d');
    for(let i=0;i<12500;i++){
      if(i&&i%625===0)yield;
      c.fillStyle=['#fcffde','#9cba81','#707e55','#dee0ac','#737b5c','#dde9bc'][i%6];
      c.beginPath();c.ellipse(random()*512,random()*512,random()*7+.7,2.4,random()*6,0,Math.PI*2);c.fill();
    }
    yield;
    grain(c,512,512);
    leafPattern.needsUpdate=true;
  }
  yield;
  m.finish();m.group.traverse(o=>{
    o.layers.set(0);
    if(o.geometry===frond)o.material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
    if(o.isInstancedMesh&&(o.geometry===sphere||o.geometry===cone)){
      o.material=new THREE.MeshLambertMaterial({map:leafPattern});
    }
  });
  function obstruct(p,pad){
    const a=r9World(p.x,p.s);
    return blocks.some(({p:[x,z],r})=>(a.x-x)**2+(a.z-z)**2<(r+pad)**2);
  }
  return obstruct;
}
