// R13 north court, Dashun, and the two DIFFERENT sides of the lake.
// Same world frame and texel scale as street-ground. Keep zebra paint
// above the roadway. None of these apron limits imply an accessible grade.
export function recordedPaving(quad,strip,finish) {
  finish('r13Granite','concrete_pavement_02.jpg',0xd5d4c9);
  finish('lakeEdge','concrete_pavement_02.jpg',0xc4bdab);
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
    [1325,1336.6,-5181],[1328.5,1339.9,-5158],[1334,1344.4,-5134],[1335,1342.4,-5126]];
  for(let i=1;i<cross.length;i++){
    const [a,b,z]=cross[i-1],[u,v,w]=cross[i];
    field([a,z],[b,z],[u,w],[v,w]);
    if(i<9){
      strip([[b-.19,z],[v-.19,w]],.34,'path',.082);
      strip([[b-1.9,z],[v-1.9,w]],.08,'slabs',.082);
    }
    for(let k=z+3;k<w;k+=3){
      const t=(k-z)/(w-z);
      strip([[a+(u-a)*t,k],[b+(v-b)*t,k]],.06,'path',.082);
    }
  }
  field([1333,-5136],[1344,-5136],[1336,-5124],[1344,-5126],.079);
  // The generic road ends short of the west rail crossing.
  field([1338,-5125],[1352,-5128],[1340.6,-5116],[1354.6,-5119],.064,'road');
  field([1342,-5109],[1357,-5112],[1345.8,-5095.8],[1360,-5099.4],.064,'road');
  field([1344,-5096],[1351,-5097.8],[1344.4,-5087.6],[1353,-5090],.08,'boaiStone');
  // East landing at Zhongyan and the block opposite the park.
  field([1353.8,-5336],[1374,-5336],[1354,-5316],[1373,-5316]);
  field([1354,-5316],[1373,-5316],[1356,-5267],[1370,-5267]);
  field([1356,-5267],[1370,-5267],[1358,-5216],[1372,-5216]);
  // East lake entrance mosaic and the path leaving the arch. The walk
  // underneath it remains at grade, not raised onto the bridge.
  field([1455.1,-4713],[1468.3,-4723.6],[1464,-4702],[1477,-4712.5],.083,'lakeEdge');
  for(let j=0;j<6;j++){
    const x=1466+j*1.35,z=-4720.1+j*1.71;
    strip([[x-8.2,z+6.35],[x-2,z+1.55],[x+4.4,z-3.4]],.46,'brick',.086);
  }
  strip([[1424.5,-4758],[1422.4,-4711.9],[1420.1,-4662.1]],4.5,'lakeEdge',.081);
  strip([[1422.4,-4711.9],[1432.1,-4718.3],[1441.5,-4720.4],[1449.8,-4718.8],[1465.3,-4706.6]],
    [5,4.3,4.3,4.3,5.1],'lakeEdge',.082);
  strip([[1423.7,-4806.8],[1426.1,-4814.2],[1425.9,-4827.4],[1422.6,-4830.1],
    [1417.9,-4883.3],[1414.7,-4905],[1414.3,-4911.2],[1414.8,-4913.3],[1416.6,-4916.5]],
    [3.4,4.7,4.7,5,5.7,5.4,4.9,4.9,4],'slabs',.081);
}

// Replace only the corresponding part of each old strip. Keep the long
// connecting ways intact and share the existing bank network.
export function parkSideWalk(p,w,strip){
  const key=p[0].join();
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
