import {toExitOne,toTransferCrossing} from '../data/kaixuan-station-walk.js';
import {world as shihjia} from '../data/r7-concourse.js';

// Surface branches only. Coordinates follow the local OSM extract in
// data/route-streets.js (© OpenStreetMap contributors, ODbL). P and C below
// are indices in roads and crossings. The short turns around entrance
// canopies, railings and lift shafts are fitted to the existing 3D shells.
// None of these edges contribute to the mileage of a run.
const xy=([lat,lng])=>[(lng-120.29)*102820,(22.61-lat)*110750];
const west=(r,s)=>{const {x,z}=shihjia(r,s);return [x,z];};
export function addSidewalks(plan){
  const {nodes,edges,code}=plan;
  let index=0;
  function path(...items){
    let a;
    for(const item of items){
      let b;
      if(typeof item==='string')b=nodes[item];
      else{
        const [x,z,id='curb'+index++,y=.14]=item;
        b=nodes[id]={id,x,y,z,name:'站外步道',type:'street'};
      }
      if(a){
        const length=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
        edges.push({a,b,width:2.2,kind:'street',length,branch:true});
      }
      a=b;
    }
  }
  if(code==='R6'){
    // Reuse the authored west-side transfer walk to the bend at C3.
    // P1665 and C476 go to the other side of Zhongshan north of the tracks.
    path('street3',...toExitOne.slice(1,-2).map(xy),'fore1');
    path('street1',...toTransferCrossing.slice(1,6).map(xy),[2636.5,1557.7],
      [2639.8,1554.1],[2639.4,1550.8],[2639.3,1549.7],[2642.4,1547],
      [2648.9,1541.2],[2675.7,1517.5],[2677.7,1515.7],[2686.1,1509.7],
      [2697.1,1499.2],[2696.9,1496.9],'street2');
  }
  if(code==='R7'){
    // The existing accessible park walk already connects exits 1 and 3
    // across C464. Turn off the same walk for exit 2. Stay on the school
    // side between 1 and 4, clear of both rectangular station envelopes.
    path('zebra11',[1922.7,485.3],'street2');
    path('sidewalk',west(-3.72,7),west(-1.7,27),west(6.8,108),
      west(7.7,127),west(7.7,143),'street4');
    edges.find(e=>e.a.id==='sidewalk'&&e.b.id==='corner').branch=true;
  }
  if(code==='R8'){
    // P909 leads from the rear of exit 2 to the two west kerbs. C234
    // and C235 are separate crossings with a pavement between them.
    path('side2',[1487.4,-393,'southWest'],[1480.8,-396.6],[1474,-410.4,'westKerb'],
      [1459,-407.2],[1457.7,-397.4],'street1');
    path('southWest',[1490.6,-394.4],[1512.2,-401.2],[1518.5,-403.3,'southEast'],
      [1528.3,-381.8],[1524.1,-376.4],[1522.6,-372.4],[1530,-353.1],'street3');
    path('southEast',[1530.7,-407.1],[1536,-415.8],[1539.9,-423.7],
      [1541.5,-425.3],[1556.7,-425.6],'fore4');
    // P917 / C392 / P912 / C233 on the west. C237 connects P1283,
    // C391 and P1278 on the east without cutting across the roundabout.
    path('street7',[1444.2,-524.2],[1449.3,-509.8],[1448.9,-494.2],
      [1452.7,-483.5],[1454.6,-478.4],[1469.8,-442.5,'northWest'],
      [1466.2,-436.6],[1469.8,-425.7],[1473.2,-414.5],'westKerb');
    path('northWest',[1473.4,-443.7],[1495.3,-451],[1500,-452.3,'northEast'],
      [1506,-454.3],'street5');
    path('northEast',[1484.9,-494.9],[1482.8,-502.5],[1481.5,-506.8],
      [1470,-542.1],'street6');
  }
  if(code==='R9'){
    // Wufu north crossing C355, then P1259 and P1260 on the east.
    // Turn around the eastern face of the long exit 3 stair enclosure.
    path('ramp28',[1116.8,-1468.5],[1123.4,-1471.3],[1136.1,-1476.9],
      [1149,-1482],[1147.8,-1492.4],[1148.6,-1506.9,'eastKerb'],'street2');
    path('eastKerb',[1152.8,-1510.3],[1155.7,-1536.3],[1151.7,-1542.4],
      [1156,-1580.4],[1170.2,-1700.8],[1170.3,-1701.6],[1175.2,-1742],
      [1179.1,-1747],[1181.7,-1768.5],'street3');
  }
  if(code==='R13'){
    // P1919 and P1887 meet at the park's east edge. Cross Bo'ai via
    // C537 to the east pavement P1899. Pass on the outside of exit 3.
    path('fore4',[1324.3,-5370],[1324.2,-5363.9],[1323.9,-5333.2,'westKerb'],
      [1332.7,-5332.9],[1346.5,-5332.3],[1354.7,-5332.2],[1354.8,-5319.7,'eastKerb'],'street3');
    path('eastKerb',[1354.4,-5295.2],[1355.2,-5269.1],[1357.2,-5226.3],
      [1360.6,-5207.1],'street2');
    // P1887, P1901, C538 and P1900 continue on the park side.
    path('westKerb',[1323.9,-5329.1],[1317.3,-5320.4],[1319.4,-5316.6],
      [1319.1,-5311],[1318.7,-5300],[1323.3,-5294.7],[1326.8,-5251.6],
      [1329.8,-5225.2],[1331.3,-5207.3],[1327.8,-5204.1],'street1');
  }
  return plan;
}
