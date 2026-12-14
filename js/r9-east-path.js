import {eastSide,streetY} from '../data/r9-access.js?v=r9-7';
import {r9World,plazaY} from '../data/r9-concourse.js?v=r9-7';

// Park side of Zhongshan 1st Road. The path through the bus waiting
// area bends inland of the two shelter roofs. No crossing is added.
export function eastPromenade({m,strip,patch,granite,buff,grained,point,angle,part,beam,bar,solid,tree,shrub,shade,oval}){
  const y=plazaY,grey=0x636662,steel=0xb6bec3;
  const tiles=grained('Zhongshan promenade','#90867b',c=>{
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      c.fillStyle=(i+j)%2?'#bfada0':'#c9c2b1';
      c.fillRect(i*512/6+1,j*512/6+1,83,83);
    }
  });
  const world=(x,s)=>{const p=r9World(x,s);return [p.x,p.z];};
  // Broad, level north pavement. Leave the grass and the sunken garden
  // behind the glass. The uncovered southern stair lands on its own apron.
  const pad=(p,h,stone)=>{
    const tri=THREE.ShapeUtils.triangulateShape(p.map(q=>new THREE.Vector2(...q)),[]).flat();
    patch(p.flatMap(([x,z])=>[x,h,z]),p.flatMap(([x,z])=>[x/3.4,z/3.4]),tri,stone);
  };
  pad([[1110,-1682],[1134,-1688],[1132.4,-1677.9],[1118,-1677],[1110,-1675.2]],y,granite);
  strip([[1052.8,-1661.2],[1088,-1672.2],[1112,-1679.6]],4.8,granite,3.32,y-.006);
  strip([[1052.4,-1647.3],[1096.4,-1621.3],[1123.8,-1604.3]],4.6,buff,3.1,y-.006);
  pad([world(-10.7,-24.64),world(-10.7,-27.8),[1123.8,-1632.1],[1126,-1611],[1123.7,-1601],[1106,-1617]],y-.003,granite);
  const metres=eastSide.slice(1).reduce((d,b,i)=>d+Math.hypot(b[0]-eastSide[i][0],b[1]-eastSide[i][1]),0);
  // Single surface, with the finish changing across the actual slab joints.
  const bands=[[0,7,granite],[7,10,buff],[10,eastSide.length-1,tiles]];
  let start=0;
  for(const [i,j,mat] of bands){
    const line=eastSide.slice(i,j+1);
    strip(line,7.36,mat,3.42,d=>streetY(metres-start-d),0);
    for(const k of [-1,1])strip(line,.119,null,1,d=>streetY(metres-start-d)+.005,k*2.32,0x94877d);
    for(let n=i;n<j;n++)start+=Math.hypot(eastSide[n][0]-eastSide[n+1][0],eastSide[n][1]-eastSide[n+1][1]);
  }
  const paved=[[1131.9,-1684.6],[1123.8,-1604.3],[1121.2,-1579.2],[1115.2,-1498.1],[1113.8,-1478.8]];
  strip(paved,4.05,granite,3.1,y-.011,2);
  strip(paved,.23,null,1,y+.001,3.95,0x918782);
  // The grassy bank north of the ramp is a landmark in the reverse view.
  // Leave the paved strip between its toe and the ramp clear.
  oval([1090,-1702],-.79,60,11.9,35,0x869448,-.24);
  oval([1109,-1700],-.84,35,8.8,27,0x788848);
  for(const [x,z,h] of [[1108,-1725,9],[1127,-1729,11],[1096,-1723,8.2],
    [1125,-1702,6],[1091,-1719,7],[1112,-1720,7.4],[1076,-1731,10.2],
    [1065,-1713,8.3],[1134,-1710,6.3],[1133,-1696,5.6],[1138,-1718,7.8],
    [1101,-1509,8.3],[1099,-1481,9.7],[1092,-1492,6.8],[1081,-1522,9.4],
    [1081,-1487,8.6],[1097,-1547,7.8],[1086,-1517,9]])tree([x,z],h);
  for(const [x,z] of [[1099,-1680],[1103,-1681.4],[1107,-1682.4],[1111,-1683.6],
    [1115,-1684.7],[1119,-1686],[1123,-1687.32],[1125,-1688.1]])shrub([x,z],1.16,.83,true);
  // MRT marker on the lawn beside (not on) the north path.
  const [u,v]=world(30.35,-24.07);
  part([u,v],1.91,.52,3.79,.53,0xebebdf,.13);
  part([u,v],3.94,.78,.56,.74,0x216191,.13);
  for(const yaw of [.13,Math.PI+.13]){
    const label=(d,h,w,t,top,background,ink)=>
      m.sign(u+Math.sin(yaw)*d,-v-Math.cos(yaw)*d,h,w,t,top,'',yaw,background,ink);
    label(.39,3.95,.61,.32,'R9','#21578d','#fff');
    for(const [i,char] of [...'中央公園站'].entries())
      label(.279,3.04-i*.344,.305,.33,char,'#ebebdf','#17252b');
  }
  solid([u,v],.36);
  // Lawn behind the upper bridge, with the glass and forked canopy
  // supports already supplied by the station model.
  for(const [a,b] of [[world(31.6,-23.6),world(14.45,-23.6)],[world(10.8,-23.6),world(-10.7,-23.6)]]){
    bar(a,b,.16,.18,1.72,0x77824c);
    for(let j=0;j<12;j++)shrub(point(a,b,(j+.6)*1.32),.6,.59);
  }
  // Narrow planting strip separates the ramp from the rear of the
  // boarding area. It ends short of the turn at the bottom of the ramp.
  const bedA=[1123.3,-1676.8],bedB=[1119.2,-1631.3];
  bar(bedA,bedB,.219,.31,3.94,0xb7897b);
  bar(bedA,bedB,.38,.071,3.6,0x66633c);
  for(let n=0;n<34;n++){
    const d=1.03+n*1.31;
    for(const side of [-1,1])oval(point(bedA,bedB,d,1.32*side),.54,1.15,.66,1.87,0x617531);
    solid(point(bedA,bedB,d),1.96);
  }
  for(const a of [[1130.1,-1669.5],[1127.3,-1644.8]]){
    const b=[a[0]-.79,a[1]+7.51],t=angle(a,b);
    bar(a,b,2.97,.155,2.27,0x6d7676);
    bar(a,b,2.845,.1,2.12,0xddded8);
    for(const d of [.6,3.75,6.9]){
      const p=point(a,b,d,-.14);
      part(p,1.53,.18,2.94,.39,grey,t);solid(p,.26);
      beam(p,2.35,point(a,b,d,.82),2.88,.06,steel);
    }
    for(const d of [1.51,2.69,3.89,5.09]){
      const p=point(a,b,d,.35);
      part(p,.53,.52,.12,1.14,steel,t);
      part(point(a,b,d,.16),.31,.18,.47,.26,grey,t);solid(p,.61);
    }
    const board=point(a,b,6.23,-.12);
    part(board,1.52,.14,2.38,1.26,grey,t);
    part(point(a,b,6.23,-.206),1.57,.04,1.97,1.14,0xe3e6dc,t);
    for(const side of [-1,1]){
      const [u,v]=point(a,b,3.72,1.15*side);
      m.sign(u,-v,2.887,5.71,.53,'捷運中央公園站','MRT Central Park Station',t+side*Math.PI/2);
    }
    shade(point(a,b,3.6),5,.39);
  }
  // Clipped trees, an embankment and a recessed ventilation grille give
  // the southbound stretch its landmarks before the rental-bike stands.
  oval([1096.9,-1582],-.66,42,8.56,49,0x929356);
  part([1112.48,-1582.1],1.344,4.67,2.86,17.2,0x9c927e,-.087);
  for(let j=0;j<4;j++){
    const a=[1116.3-.29*j,-1591.5+3.29*j];
    part(a,.97,.12,1.74,3.27,0x715b46,-.086);
    for(let k=0;k<9;k++)part([a[0]+.06,a[1]],.37+k*.169,.063,.082,3.16,0x403e34,-.086);
    solid(a,1.58);
  }
  for(let i=0;i<9;i++)shrub([1117.51-i*.336,-1610.35+i*2.76],1.33+(i%3)*.15,1.03,true);
  for(const [x,z,h] of [
    [1131.87,-1680,7],[1127.2,-1628,6.4],[1126.7,-1606,6.7],[1124.42,-1584,6],
    [1123.56,-1570,7],[1122,-1551,7.2],[1121.3,-1534,8],[1119.88,-1519,6.2],
    [1119.2,-1505,6.4],[1117.6,-1484,7.8],[1107.01,-1473,9.4],[1108.4,-1495,8.9],
    [1103.4,-1526,7.7],[1108,-1556,7],[1097,-1539,6.4],[1089,-1560,8]
  ])tree([x,z],h);
  for(const [x,z] of [[1133,-1675.6],[1126.3,-1597],[1123.2,-1558],[1118.63,-1500]]){
    const a=[x,z];beam(a,.02,a,6.15,.107,steel);
    beam(a,6.13,[x+1.36,z],6.61,.067,steel);
    part([x+1.45,z],6.65,.69,.14,.33,grey);
    solid(a,.16);
  }
  for(let i=0;i<16;i++){
    const a=[1119.16-i*.075,-1517+i*.97];
    bar(a,[a[0]-.21,a[1]],.11,.07,.45,grey);
    beam(a,.11,[a[0]-.14,a[1]],.78,.065,steel);
    part([a[0]-.14,a[1]],.8,.145,.1,.136,0x6a878a);solid(a,.18);
  }
  for(const p of [[1111.65,-1476],[1112,-1481]]){
    part(p,.57,.9,1.11,1.88,0x73917c,-.1);solid(p,.91);
    part(p,1.14,1.03,.08,1.95,0x46665c,-.1);
    for(const k of [-1,1]){
      const a=[p[0]+.05*k+.462,p[1]+.45*k];
      for(let i=0;i<6;i++)part(a,.27+.065*i,.03,.026,.72,grey,-.1);
    }
  }
}
