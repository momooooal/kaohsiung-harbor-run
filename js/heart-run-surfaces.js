import {westTransferPaving} from './r13-west-verge.js';
import {eastSurface,eastReturn} from './east-lake.js';

// R13 north court, Dashun, and the two DIFFERENT sides of the lake.
// Same world frame and texel scale as street-ground. Keep zebra paint
// above the roadway. None of these apron limits imply an accessible grade.
export function recordedPaving(quad,strip,finish,materials) {
  finish('r13Granite','concrete_pavement_02.jpg',0xd5dcdf);
  finish('lakeEdge','concrete_pavement_02.jpg',0xdddcd8);
  finish('lakeBand',null,0xc07966);
  materials.get('lakeEdge').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 grid=vUv*13.;
      vec2 joint=abs(fract(grid)-.5);
      float detail=1.-smoothstep(.10,.55,max(fwidth(grid.x),fwidth(grid.y)));
      float grey=dot(diffuseColor.rgb,vec3(.33,.52,.15));
      diffuseColor.rgb=vec3(.99,.98,.92)*(.124+grey*.73);
      diffuseColor.rgb*=1.-.31*detail*smoothstep(.448,.495,max(joint.x,joint.y));`);
  };
  const field=(a,b,c,d,h=.08,k='r13Granite')=>quad(a,b,c,d,h,k);
  // Tree-lined court between the park shelter and the kerb. The upper
  // east-west bars and the southern crossing are separate alignments.
  field([1308,-5416],[1326,-5416],[1308,-5371],[1325,-5371]);
  field([1276,-5405],[1308,-5405],[1276,-5371],[1308,-5371]);
  field([1312,-5371],[1325,-5371],[1311,-5330],[1324.7,-5330]);
  field([1301,-5330],[1324.7,-5330],[1301,-5316],[1322.4,-5316]);
  field([1322,-5330],[1324.7,-5330],[1321,-5316],[1325,-5316],.078);
  for(const x of [1313.35,1317.25,1322.42]){
    strip([[x,-5407],[x,-5371],[x-.36,-5330],[x-1,-5318]],.13,'path',.082);
  }
  for(let z=-5403;z<=-5323;z+=4)strip([[1312.3,z],[1324.6,z]],.055,'path',.082);
  // Side road, not a patch of lawn below the zebra.
  field([1307,-5317],[1327,-5317],[1307,-5304],[1327,-5304],.064,'road');
  field([1354,-5376],[1368,-5376],[1354,-5353],[1367,-5353]);
  field([1354,-5353],[1375,-5353],[1354,-5336],[1375,-5336],.064,'road');
  // Between Shennong and Dashun. The kerb follows the street taper,
  // while the apron opens out in front of exit 1.
  const cross=[[1314,1324,-5304],[1316,1327.1,-5297],[1320.4,1329.8,-5250],
    [1314,1330.6,-5230],[1313,1332.7,-5208],[1313,1334,-5200],
    [1325,1336.6,-5181],[1328.5,1339.9,-5158],[1334,1344.4,-5134]];
  for(let i=1;i<cross.length;i++){
    const [a,b,z]=cross[i-1],[u,v,w]=cross[i];
    field([a,z],[b,z],[u,w],[v,w]);
    if(i<=4){
      strip([[b-.19,z],[v-.19,w]],.34,'path',.082);
      strip([[b-1.9,z],[v-1.9,w]],.08,'slabs',.082);
    }
    for(let k=z+3;k<w;k+=3){
      const t=(k-z)/(w-z);
      strip([[a+(u-a)*t,k],[b+(v-b)*t,k]],.06,'path',.082);
    }
  }
  // Stage the street edge from Shennong to the bus bay. Through traffic
  // stays behind the bike stands. No barrier is drawn across either pass.
  field([1301.3,-5304],[1314,-5304],[1305.5,-5297],[1316,-5297],.08,'path');
  field([1305.5,-5297],[1316,-5297],[1308.4,-5250],[1320.4,-5250],.08,'path');
  field([1308.4,-5250],[1320.4,-5250],[1309.7,-5230],[1314,-5230],.08,'path');
  field([1309.7,-5230],[1314,-5230],[1311,-5208],[1313,-5208],.08,'path');
  strip([[1324,-5304],[1327.1,-5297],[1329.8,-5250],[1330.6,-5230]],.21,'slabs',.085);
  strip([[1324,-5304],[1327.1,-5297],[1327.25,-5294]],.09,'parkCurbRed',.087);
  for(const [x,z] of [[1323.77,-5304.32],[1328.49,-5278],[1329.78,-5254]]){
    field([x,z-.47],[x+.44,z-.51],[x+.06,z+.47],[x+.5,z+.43],.069,'road');
    for(let i=-4;i<=4;i++)strip([[x+.03,z+.096*i],[x+.42,z+.096*i-.04]],.043,'slabs',.074);
  }
  westTransferPaving(quad,strip,finish);
  // The generic road ends short of the west rail crossing.
  field([1338,-5125],[1352,-5128],[1340.6,-5116],[1354.6,-5119],.064,'road');
  field([1342,-5109],[1357,-5112],[1345.8,-5095.8],[1360,-5099.4],.064,'road');
  field([1344,-5096],[1351,-5097.8],[1344.4,-5087.6],[1353,-5090],.08,'boaiStone');
  // East landing at Zhongyan and the block opposite the park.
  field([1353.8,-5336],[1374,-5336],[1354,-5316],[1373,-5316]);
  field([1354,-5316],[1373,-5316],[1356,-5267],[1370,-5267]);
  field([1356,-5267],[1370,-5267],[1358,-5216],[1372,-5216]);
  // The side road is still asphalt where the zebra passes the dealership.
  field([1385,-4833],[1425,-4833],[1385,-4807],[1428,-4807],.062,'road');
  field([1425,-4827.5],[1439,-4827.5],[1428,-4814.2],[1439,-4814.2],.064,'road');
  field([1382,-4906],[1415,-4909],[1382,-4899],[1415,-4901],.057,'road');
  // The planted divider breaks at the two pairs of crossings.
  strip([[1402.2,-4898],[1404.5,-4835]],2.17,'path',.066);
  strip([[1406.6,-4758],[1401.3,-4667]],1.74,'path',.064);
  const curb=(a,b,r)=>[a+r,b];
  for(const [x,z,u,v,w] of [[1414.7,-4904,1422.6,-4830.1,1.9],[1424.5,-4758,1420.1,-4662.1,2.14],
    [1385.9,-4754,1382,-4666,-2.3]]){
    const dir=Math.sign(w);
    strip([curb(x,z,-w),curb(u,v,-w)],.16,'slabs',.084);
    strip([curb(x,z,-w+.66*dir),curb(u,v,-w+.66*dir)],.046,'path',.085);
    for(let j=0;j<Math.floor((v-z)/3);j++){
      const f=(j+.38)*3/(v-z),p=x+(u-x)*f,q=z+(v-z)*f;
      strip([[p-w,q],[p+w,q-.15]],.033,'path',.085);
    }
  }
  // Xinde Rd, January 2026. Complete the low wing's service court,
  // leaving the public walk and the barrier-controlled drive distinct.
  field([1424,-4831.2],[1492,-4821],[1426,-4814.8],[1492,-4806.2],.06,'road');
  field([1420.3,-4833.56],[1438,-4831.15],[1422.74,-4828.08],[1436,-4825.73],.08);
  strip([[1428.8,-4826.64],[1428.8,-4815.11]],.24,'line',.084);
  for(const gap of [-.11,.11])strip([[1429,-4820.62+gap],[1479,-4814.52+gap]],.07,'yellow',.084);
  field([1422,-4847.22],[1453,-4850.2],[1423.5,-4831.11],[1453,-4828.3],.079);
  field([1415,-4916.55],[1425.59,-4921.11],[1418,-4880.3],[1432.3,-4879.7],.079,'lakeEdge');
  field([1418,-4880.3],[1426,-4879.8],[1421,-4845],[1428,-4845],.079);
  // Open apron and tiled setback, separate from the public walk.
  for(let j=0;j<12;j++){
    const z=-4879+2.62*j,x=1417.9+(z+4883.3)*.088;
    field([x+1.42,z],[x+5.03,z-.33],[x+1.64,z+2.6],[x+5.25,z+2.27],.082,'r13Granite');
    strip([[x+1.42,z],[x+5.03,z-.33]],.059,'line',.084);
  }
  // East lake entrance mosaic and the path leaving the arch. The walk
  // underneath it remains at grade, not raised onto the bridge.
  field([1455.1,-4713],[1468.3,-4723.6],[1464,-4702],[1476,-4712.5],p=>eastSurface(p)+.001,'lakeEdge');
  strip([eastReturn[0],eastReturn[1],[1463.94,-4701.75]],5.45,'lakeEdge',eastSurface);
  strip([eastReturn[0],[1471.5,-4711.2]],4.1,'lakeEdge',eastSurface);
  // Curved red inlay around the square grey landing (seen southbound).
  for(let j=0;j<6;j++){
    const arc=Array.from({length:15},(_,i)=>{
      const theta=.13+i*.086,r=5.83+j*.47;
      return [1459.14+r*Math.cos(theta),-4715.8+r*Math.sin(theta)];
    });
    strip(arc,j%5===0?.32:.082,'lakeBand',p=>eastSurface(p)+.004);
  }
  for(let j=0;j<13;j++){
    const x=1463.1+j*.65;
    strip([[x,-4710.18],[x+4,-4713.66]],.037,'path',p=>eastSurface(p)+.003);
  }
  strip([[1424.5,-4758],[1422.4,-4711.9],[1420.1,-4662.1]],4.5,'lakeEdge',.081);
  strip(eastReturn.slice(1),[5.1,4.3,4.3,4.3,4.3,4.3,5],'lakeEdge',eastSurface);
  strip([[1423.7,-4806.8],[1426.1,-4814.2]],3.7,'slabs',.081);
  strip([[1425.9,-4827.4],[1422.6,-4830.1],
    [1417.9,-4883.3],[1414.7,-4905],[1414.3,-4911.2],[1414.8,-4913.3],[1416.6,-4916.5]],
    [4.7,5,5.7,5.4,4.9,4.9,4],'slabs',.081);
}

// Keep the existing four road centrelines. The source's nominal widths
// otherwise leave two long grass strips between the bridge and the kerbs.
export function boaiLanes(p,strip){
  const key=p[0].join();
  if(key==='1400.8,-4758.4'||key==='1406.6,-4648.6'&&p.at(-1)[1]===-4758.1){
    strip(p,11.1,'road',.05,3);
    return true;
  }
  if(key==='1410.8,-4818.6'&&p[1][1]===-4830.3||key==='1388.1,-4924.6'){
    strip(p,11.22,'road',.05,3);
    return true;
  }
  return false;
}

// Replace only the corresponding part of each old strip. Keep the long
// connecting ways intact and share the existing bank network.
export function parkSideWalk(p,w,strip){
  const key=p[0].join();
  if(key==='1471.5,-4711.2'&&p.at(-1)[0]===1465.7)return true;
  if(key==='1465.3,-4706.6'&&p[1]?.[0]===1449.8)return true;
  if(key==='1387.7,-4758.8'&&p[1]?.[1]===-4663.3){
    strip([p[0],[1385.9,-4754],[1384.2,-4725],[1383,-4691],[1381.75,-4663.3]],
      [4.3,5,5.1,5.1,5.2],'lakeEdge',.081);
    strip(p.slice(1),w,'path',.069);
    return true;
  }
  if(key==='1384.3,-4663.3'){
    strip([[1381.75,-4663.3],[1380.2,-4662.5],...p.slice(2,10)],
      [5,5,4.1,4.1,3.7,3.7,3.7,3.5,3.5,3.5],'lakeEdge',.081);
    strip(p.slice(9),w,'path',.069);
    return true;
  }
  if(key==='1339.5,-5124.7'&&p[1]?.[0]===1340.6)return true;
  return false;
}
