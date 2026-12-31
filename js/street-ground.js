import {dolphinPlazaY} from './dolphin-landing.js';
import {ferryFinishGround} from './harbor-ferry-finish.js?v=east29';
import {quayLinkGround} from './harbor-quay-link.js?v=h39d';
import {starEdgeGround} from './harbor-star-edge.js?v=h39c';
import {bayStreetsGround} from './harbor-bay-streets.js?v=h39b';
import {startStreetsGround} from './harbor-start-streets.js?v=h39b';
import {hamasenGround} from './hamasen-blocks.js?v=east29';
import {pierGround} from './pier-blocks.js?v=quays27';
import {musicGround} from './music-blocks.js?v=quays27';
import {terminalGround} from './terminal-blocks.js?v=quays27';
import {asiaGround} from './asia-blocks.js?v=asia27';
import {southGround} from './harbor-south-details.js?v=south26';
import {shidaiBlockPaving} from './shidai-blocks.js?v=c5west27';
import {c5WestGround} from './c5-west.js?v=c5west27';
import {shidaiGround} from './chenggong-junction.js?v=west31b';
import {c24Pavement} from './c24-platforms.js?v=transfer21';
import {recordedPaving,parkSideWalk,boaiLanes} from './heart-run-surfaces.js?v=xinde21';
import {boaiPavement} from './boai-walk.js?v=xinde21';
import {centralFootways} from './central-street-edges.js?v=minsheng21';
import {boulevardGround} from './zhongshan-boulevard.js?v=lingya16';
import {portWalkGround,portStreetWidths} from './port-east-walk.js?v=haibian16';
import streets from '../data/route-streets.js';
import {stationExits} from '../data/station-exits.js';
import {clipHarborStationTerrain} from './station-entrance.js?v=r7-1';
import {paintedCrossing,parkCrossing,curbInset,edgeLine} from './r9-park-features.js?v=r9-8';
import {pavingMaps} from './paving-maps.js';
import {whaleCourtGround} from './whale-aprons.js';
import {terminalPavingBend} from './terminal-bend.js?v=h39c';
import {trackside,isWhaleWalk} from './whale-trackside.js';
import {whaleReserveGround,whaleWalkVerge} from './whale-light-rail.js';
import {whaleParkingGround} from './whale-parking-landing.js';
import {musicApron,dayiApron} from './music-quay.js?v=quay21';
import {fishGround} from './fishing-port.js?v=east29';
import {starGround,starRoad} from './star-promenade.js?v=quays27';
import {libraryTurnGround} from './library-turn.js';
import {northPaving} from './xinguang-north.js';
import {portGround} from './kw2.js?v=quays27';
import {promenadeGround} from './dayong-walk.js';
import {warehouseWalk} from './pier-two.js';
import {dayiParkSurface} from './love-pier-viaduct.js?v=quay21';
import dividedStreets from '../data/divided-streets.js';
import {shizhongWidths,shizhongPaint} from './shizhong-junction.js';
import {siweiSidewalk,siweiJunctionAsphalt,cornerWidth} from './siwei-junction.js?v=west-5';
import {westBlockGround,xingzhongRoad,xingzhongPaint} from './zhongshan-west-block.js?v=west-5';
import {minshengSidewalk,minshengCrosswalkPaint} from './minsheng-arcades.js';
import {xintianCornerPaving} from './xintian-corner.js';
import {binhaiBrickApron} from './binhai-harbor-stop.js';
import {exhibitionGround} from './exhibition-edge.js?v=curb25';
import {westTramGround} from './west-tram.js?v=curb25';
import {greenwayGround,greenwayWalk} from './chenggong-greenway.js?v=west31b';
import {hamasenWalk} from './hamasen-apron.js?v=east29';
import {shorePaving} from './binhai-shore.js?v=h39e';
import {binhaiEastGround} from './binhai-east-frontage.js';
import {groundRoads} from './road-ownership.js';
import {bridgeCrossingType,drawBridgeCycleStrip,bridgeLandingPaving} from './kaohsiung-bridge-crossings.js';
import {linhaiRoad} from './linhai-street.js?v=pier';
import {libraryCarriageway,isLibrarySidewalk,librarySidewalk,libraryCrossing,trimLibraryApproach,libraryGardenWalk} from './library-boulevard.js?v=port-1';
import {parkEdgePaving} from './changsheng-park-edge.js?v=corner-1';
import {southwestGround} from './park-corner.js?v=corner-1';
import {wufuShelterPaving} from './urban-spotlight.js';
import {gymApproachGround} from './gym-approach-ground.js';
import {exhibitionForecourt} from './exhibition-pedestrian-lane.js';
import {xinguangPavers,xinguangSidewalk,xinguangZebra} from './xinguang-frontage.js';
import {xinguangLandings} from '../data/xinguang-junction.js';
import {penglaiSurface,penglaiCarriageway} from './penglai-walk.js?v=c13';
import {ferryMarketPaving,ferryMarketKerbs} from '../data/ferry-market-paving.js';
import pedestrianAreas from '../data/pedestrian-areas.js';
import {minshengSouthAprons} from '../data/minsheng-south-aprons.js';
import {terminalPaving} from '../data/central-terminal-paving.js';
import {hedongFrontApron} from '../data/hedong-bank.js';
import {raisedTerraceWay,westLakeFanFinish,westLakePlaza} from './west-lake-terrace.js?v=lakewalls21';
import {westShoreSurface} from './west-lake-shore.js';
import {cutBankMaterial,southBankWalk} from './panhua-south-bank.js?v=shennong21';
import {showcasePaving} from './panhua-showcase.js';
import {chenggongSouthGround,dreamMallBoulevard} from './chenggong-south.js?v=west31b';
import {restroomSpurPaving} from './panhua-restroom.js?v=lakewalls21';
import {c6Ground} from './chenggong-c6.js?v=street27';
import {forecourtGround,retailPaving,retailPath} from './decathlon-forecourt.js';
import {kaixuanPaving,kaixuanLinkGround,timesMappedApron,timesSideRoad} from './kaixuan-link-scene.js';
import {shidaiPavementFinish} from './shidai-east-frontage.js';
import {shidaiCrossingPaint,shidaiSidewalkEnd} from './shidai-crossings.js';
import {shidaiWestPavement} from './shidai-west-frontage.js';
import {dreamAvenuePaving,dreamBusWalk,mallForecourtPaving} from '../data/dream-times-walk.js';
import {dreamTimesGround,dreamTimesFootway,dreamMallFootway,dreamCrossing,dreamChenggongRoad,dreamPavementMaterial} from './dream-times-walk.js';
import {shihjiaPaving} from '../data/shihjia-zhongshan-aprons.js';
import {lawnPaverMaterial,shihjiaStreetGround,shihjiaCrosswalk} from './shihjia-zhongshan-scene.js?v=h39b';
import {zhengqinParkingGround} from './zhengqin-school-corner.js';
import {campusTrackGround,campusTrackMaterial} from './shihjia-school-track.js';
import {oppositeGround} from './shihjia-opposite-frontage.js';
export {uncoveredRoadRuns} from './road-ownership.js';

// Road edges meet at their bisectors. Vertices carry world-metre UVs so pavement
// does not stretch at long segments. Existing detailed street surfaces sit above.
import {heartDoorGround} from './heart-doorways.js?v=court9a';
import {parkDoorGround} from './wang-park-doors.js?v=jamb9b';
import {trimGroundOverlaps} from './ground-overlaps.js';

// Fill the short breaks between the existing station landings, mapped
// footways and crossing paint. These are fitted surfaces in the same
// east/south metre frame as the canopies, not additional walk links.
function stationPaving(strip,near,key){
  function slope(a,b,width,low,high){
    const dx=b[0]-a[0],dz=b[1]-a[1],scale=(high-low)/(dx*dx+dz*dz);
    strip([a,b],width,'slabs',([x,z])=>low+((x-a[0])*dx+(z-a[1])*dz)*scale);
  }
  if(near.has(key(1926,481))){
    // R7: join the side of the pool steps to the park walk. The latter
    // turns just short of the Minquan zebra's landing by the bollards.
    slope([1922.17,485.87],[1927.93,479.49],3.18,.102,.184);
    strip([[1940.69,511.34],[1940.57,509.7],[1939.15,507.44],[1934.9,502.8]],2.6,'slabs',.109);
    strip([[1837.5,372.97],[1844.38,367.11]],2.3,'path',.063);
  }
  if(near.has(key(2610,1546))){
    // R6: the west plaza stops about a metre before the first risers
    // at either end. Overlap below the stone step, clear of the descent.
    slope([2608.62,1545.13],[2607.53,1543.62],7.46,.072,.199);
    slope([2498.3,1369.78],[2499.42,1371.31],7.46,.072,.199);
    // East kerb beyond C476 and the turn onto the exit 2 apron.
    strip([[2677.57,1515.8],[2680.65,1513.59]],2.45,'path',.064);
    strip([[2697.09,1499],[2696.9,1496.9],[2692.9,1492.05]],2.56,'slabs',.114);
  }
  if(near.has(key(1505,-400))){
    // R8: keep the low step at 2 and the shop frontage by 3 visible.
    strip([[1500.5,-343.24],[1504.55,-344.13]],2.52,'path',.063);
    strip([[1527.95,-381.35],[1524.1,-376.4],[1523.55,-374.94]],2.34,'path',.063);
    strip([[1531.63,-353.62],[1533.77,-354.31]],2.36,'path',.063);
    // The #4 stairs and lift meet at a T off the east footway.
    strip([[1541.35,-425.3],[1556.7,-425.6],[1557.4,-428.95],[1557.39,-434.87]],2.68,'slabs',.117);
    strip([[1554.6,-428.84],[1557.4,-428.95]],2.58,'slabs',.104);
    slope([1506,-454.3],[1508.18,-467.75],2.56,.062,.182);
    slope([1469.9,-542.08],[1475.52,-543.4],2.6,.063,.182);
  }
  if(near.has(key(1176,-1768))){
    // R9: around the outside of the long enclosure at the north end.
    strip([[1175.11,-1741.28],[1175.2,-1742],[1179.1,-1747],
      [1181.7,-1768.5],[1176.87,-1769.48]],2.6,'path',.105);
  }
  // The outer shoulder at the bend onto the R13 park footway.
  if(near.has(key(1287,-5370)))
    strip([[1286.62,-5370],[1291.78,-5370]],2.28,'path',.063);
  // Preserve all stripes. The regular asphalt strips stop short of
  // several marked crossings at Sanduo and Wufu. Bed the existing
  // bars on asphalt *below* those strips and all corner finishes.
  for(const i of [233,235,237,355,391,392]){
    const crossing=streets.crossings[i];
    if(near.has(key(...crossing[0])))strip(crossing,3.46,'road',.046);
  }
  // O1: the last metre across Linhai and the level turn by the museum.
  if(near.has(key(-1711,-1343))){
    strip([[-1709.72,-1344.45],[-1711.09,-1342.22]],3.42,'road',.046);
    strip([[-1487.68,-1280.47],[-1486.8,-1279.93],[-1486.19,-1278.79]],2.12,'path',.067);
  }
}

export function streetGround(parent,points,harbor=false,central=false,shared){
  const batches=new Map(),textures=shared??pavingMaps(),materials=new Map(),near=new Set();
  const key=(x,z)=>Math.floor(x/125)+','+Math.floor(z/125);
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[i+1]||a,n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/80));
    for(let k=0;k<n;k++)for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)near.add(key(a.x+(b.x-a.x)*k/n+125*dx,a.z+(b.z-a.z)*k/n+125*dz));
  }
  function finish(name,file,color){
    // Paving finishes differ by tint and use identical wrapping and UVs.
    // Keep a single GPU texture per source within this scene.
    const map=file?textures.get(file):null;
    materials.set(name,new THREE.MeshLambertMaterial({map,color:new THREE.Color(color).convertSRGBToLinear(),side:THREE.DoubleSide}));
  }
  finish('road','asphalt_02.jpg',0xc2c4bf);finish('path','concrete_pavement_02.jpg',0xd3c8b8);
  finish('paintedWalk','asphalt_02.jpg',0x94cdb7);
  finish('brick','herringbone_pavement.jpg',0xd5b39c);finish('line',null,0xe7e1cb);
  finish('yellow',null,0xd7a64b);
  finish('parkCurbRed',null,0xa44442);
  finish('scooterBay',null,0x76967a);
  finish('cornerTactile',null,0xd3a35e);
  finish('binhaiPaint','concrete_pavement_02.jpg',0x8ec2a0);
  // The mint marking is paint over the road. Retain some substrate grain
  // without letting the black asphalt texture set the colour of the paint.
  for(const name of ['paintedWalk','binhaiPaint'])materials.get(name).onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float grain=dot(diffuseColor.rgb,vec3(.21,.72,.07));
      diffuseColor.rgb=vec3(.39,.67,.54)*(.84+.16*clamp(grain*2.,0.,1.));`);
  };
  finish('wood','wood_planks_grey.jpg',0xb4aaa0);
  finish('grass','aerial_grass_rock.jpg',0xbdc99d);
  if(harbor){
    finish('c9Rose','concrete_pavement_02.jpg',0xc29487);
    finish('c9Grey','concrete_pavement_02.jpg',0xcacac3);
    finish('verge39','aerial_grass_rock.jpg',0xadd598);
    materials.get('verge39').onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        float blades=dot(diffuseColor.rgb,vec3(.25,.68,.07));
        float patches=sin(vUv.x*2.3+sin(vUv.y*5.1))*cos(vUv.y*1.75);
        diffuseColor.rgb=vec3(.105,.163,.041)*(.53+blades*2.3+patches*.14);`);
    };
  }
  if(near.has(key(-129,-777)))musicApron(quad);
  if(near.has(key(-420,-830)))dayiApron(quad);
  if(near.has(key(-700,-990)))warehouseWalk(quad,finish);
  if(near.has(key(-960,-1120)))promenadeGround(quad,finish);
  if(near.has(key(-1256,-946)))portGround(quad,finish,strip);
  if(near.has(key(-1855,-1004)))fishGround(quad,finish,harbor);
  if(near.has(key(704,-166))||near.has(key(332,-212))){
    finish('haibianBrick','concrete_pavement_02.jpg',0xf0d2bd);
    materials.get('haibianBrick').onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec2 brick=vUv.x<107.2?mat2(.896,-.445,.445,.896)*vUv:mat2(.943,.333,-.333,.943)*vUv;
        brick*=16.;
        vec2 derivative=max(fwidth(brick),vec2(.001));
        vec2 joint=1.-smoothstep(vec2(.008),vec2(.025)+derivative,abs(fract(brick+.5)-.5));
        float strength=1.-smoothstep(.16,.49,max(derivative.x,derivative.y));
        float tint=fract(dot(floor(brick),vec2(.715,.345)));
        diffuseColor.rgb*=vec3(1.23,.99,.99)*(1.0+(.14*(tint-.5)-.24*max(joint.x,joint.y))*strength);`);
    };
  }
  if(near.has(key(704,-166))||near.has(key(224,-532))||near.has(key(1514,1620))||near.has(key(1299,1008))||near.has(key(1174,683))||near.has(key(1117,523))){
    for(const [name,color] of [['quayTurf',0x758a4c],['quayTurfRail',0x7a8b54],['chenggongTurf',0x859659],['tramLawn',0x77914b]]){
      const turf=materials.get('grass').clone();
      turf.color.setHex(color).convertSRGBToLinear();
      turf.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
          float lawnGrain=dot(diffuseColor.rgb/max(diffuse,vec3(.001)),vec3(.24,.66,.10));
          diffuseColor.rgb=diffuse*(.74+.70*clamp(lawnGrain,0.,1.));`);
      };
      materials.set(name,turf);
    }
  }
  if(near.has(key(1881,507))){
    // The Zhongshan asphalt strip extends beneath the right edge of the
    // entrance. Use exactly the same opening as the sidewalk and terrain.
    clipHarborStationTerrain(materials.get('road'),stationExits.filter(exit=>exit.id==='R7-1'));
    finish('campusAthletics','aerial_grass_rock.jpg',0xffffff);
    campusTrackMaterial(materials.get('campusAthletics'));
  }
  if(near.has(key(798,-4640))){
    cutBankMaterial(materials.get('grass'));
    materials.get('grass').userData.bendFinish=true;
  }
  // Across the water the Jan 2026 view shows the light hard surface. Its
  // joints are indistinct, so retain only a subdued, unpatterned grain.
  finish('panhuaStone','concrete_pavement_02.jpg',0xe3ded3);
  materials.get('panhuaStone').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float grain=dot(diffuseColor.rgb,vec3(.23,.65,.12));
      diffuseColor.rgb=vec3(.36,.35,.32)*(.67+.64*grain);`);
  };
  if(near.has(key(84,-4366))||near.has(key(1167.7,-4677.9))){
    // Grey running strip, reddish square-paved margins. Texture origin
    // stays in world space across tile boundaries and on the return.
    finish('bankAsphalt','asphalt_02.jpg',0xffffff);
    materials.get('bankAsphalt').userData.bendFinish=true;
    materials.get('bankAsphalt').onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        diffuseColor.rgb=vec3(.164,.169,.164)+.38*diffuseColor.rgb;`);
    };
    finish('bankSquares','concrete_pavement_02.jpg',0xffffff);
    materials.get('bankSquares').onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec2 cell=vUv*12.5;
        if(vUv.x<17.)cell=mat2(.96,-.28,.28,.96)*cell;
        vec2 j=abs(fract(cell)-.5);
        float fade=1.-smoothstep(.24,.66,max(fwidth(cell.x),fwidth(cell.y)));
        float joint=fade*smoothstep(.432,.498,max(j.x,j.y));
        diffuseColor.rgb=vec3(.39,.245,.194)*(.57+diffuseColor.g-.24*joint);`);
    };
  }
  finish('islandSoil','aerial_grass_rock.jpg',0xc2a998);
  materials.get('islandSoil').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float earth=dot(diffuseColor.rgb,vec3(.26,.54,.20));
      diffuseColor.rgb=vec3(1.16,.89,.70)*(.035+earth*.84);`);
  };
  finish('gravel','aerial_grass_rock.jpg',0xaca99d);
  finish('slabs','concrete_pavement_02.jpg',0xc3c0b9);
  if(near.has(key(1110,-127))){
    finish('northSlate','concrete_pavement_02.jpg',0xc6cbc9);
    materials.get('northSlate').onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec2 p=mat2(.941,.339,-.339,.941)*vUv*5./vec2(.57,.31);
        float fade=1.-smoothstep(.18,.55,max(fwidth(p.x),fwidth(p.y)));
        p.x+=mod(floor(p.y),2.)*.5;
        vec2 joint=abs(fract(p)-.5);
        float grain=dot(diffuseColor.rgb,vec3(.21,.72,.07));
        float shade=sin(dot(floor(p),vec2(3.52,5.19)));
        diffuseColor.rgb=vec3(.407,.425,.436)*(.78+.71*grain);
        diffuseColor.rgb*=1.+fade*(.053*shade-.29*smoothstep(.452,.493,max(joint.x,joint.y)));`);
    };
    northPaving(quad);
  }
  finish('restroomConcrete',null,0xcfcbc0);
  finish('showcasePavers','concrete_pavement_02.jpg',0xbcbdbc);
  materials.get('showcasePavers').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 grid=vec2(dot(vUv,vec2(.773,-.634)),dot(vUv,vec2(.634,.773)))*vec2(19.,34.);
      grid.x+=.5*mod(floor(grid.y),2.);
      vec2 edge=.5-abs(fract(grid)-.5),pixel=max(fwidth(grid),vec2(.001));
      vec2 joint=(1.-smoothstep(vec2(.008),vec2(.008)+pixel,edge))*(1.-smoothstep(vec2(.16),vec2(.5),pixel));
      float grain=dot(diffuseColor.rgb,vec3(.25,.62,.13));
      diffuseColor.rgb=vec3(.32,.335,.34)*(.68+.56*grain)*(1.-.24*max(joint.x,joint.y));`);
  };
  finish('retailConcrete','concrete_pavement_02.jpg',0xe2e2de);
  finish('retailSidewalk','concrete_pavement_02.jpg',0xbcbebc);
  materials.get('retailSidewalk').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float aggregate=dot(diffuseColor.rgb,vec3(.21,.72,.07));
      vec2 blocks=vec2(dot(vUv,vec2(.9418,-.3364)),dot(vUv,vec2(.3364,.9418)))*vec2(10.4,8.0);
      blocks.x+=.5*mod(floor(blocks.y),2.);
      vec2 edge=.5-abs(fract(blocks)-.5),pixel=max(fwidth(blocks),vec2(.002));
      vec2 joint=(1.-smoothstep(vec2(.009),vec2(.009)+pixel,edge))*(1.-smoothstep(vec2(.12),vec2(.45),pixel));
      diffuseColor.rgb=vec3(.272,.281,.279)*(.72+.49*aggregate)*(1.-.20*max(joint.x,joint.y));`);
  };
  finish('dreamAvenue','concrete_pavement_02.jpg',0xe5cfaa);
  dreamPavementMaterial(materials.get('dreamAvenue'));
  finish('mallPlaza','concrete_pavement_02.jpg',0xd4c5b1);
  dreamPavementMaterial(materials.get('mallPlaza'),true);
  materials.get('retailConcrete').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float grain=dot(diffuseColor.rgb,vec3(.21,.72,.07));
      vec2 pavement=vec2(dot(vUv,vec2(.9418,-.3364)),dot(vUv,vec2(.3364,.9418)))*vec2(5.6,11.2);
      pavement.x+=.5*mod(floor(pavement.y),2.);
      vec2 edge=.5-abs(fract(pavement)-.5);
      vec2 pixel=max(fwidth(pavement),vec2(.002));
      vec2 joint=(1.-smoothstep(vec2(.006),vec2(.006)+pixel,edge))*(1.-smoothstep(vec2(.12),vec2(.45),pixel));
      diffuseColor.rgb=vec3(.40,.405,.40)*(.78+.38*clamp(grain,0.,1.))*(1.-.16*max(joint.x,joint.y));`);
  };
  finish('westShoreTiles','concrete_pavement_02.jpg',0xbebfbb);
  materials.get('westShoreTiles').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 grid=vUv*10.;
      vec2 edge=abs(fract(grid)-.5);
      float nearTile=1.-smoothstep(.18,.48,max(fwidth(grid.x),fwidth(grid.y)));
      diffuseColor.rgb*=1.-.23*nearTile*smoothstep(.44,.49,max(edge.x,edge.y));`);
  };
  // The quay and Hamasen share a paving finish. Keep the station cut on
  // the western batches without adding its shader to the first quay draw.
  if(harbor){
    const shore=materials.get('westShoreTiles'),quay=shore.clone();
    quay.onBeforeCompile=shore.onBeforeCompile;
    quay.userData.awayFromStation=true;
    materials.set('bayShoreTiles',quay);
  }
  finish('xinguangPavers','concrete_pavement_02.jpg',0xd4c5b8);
  xinguangPavers(materials.get('xinguangPavers'));
  finish('xinguangGranite','concrete_pavement_02.jpg',0xd0cfca);
  finish('binhaiBrick','concrete_pavement_02.jpg',0xd4b2a2);
  materials.get('binhaiBrick').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 blocks=vUv*vec2(20.,37.);
      vec2 footprint=fwidth(blocks);
      float detail=1.-smoothstep(.17,.55,max(footprint.x,footprint.y));
      blocks.x+=.5*mod(floor(blocks.y),2.);
      float joint=max(abs(fract(blocks.x)-.5),abs(fract(blocks.y)-.5));
      float variation=.95+.05*detail*sin(floor(blocks.x)*11.7+floor(blocks.y)*4.2);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.49,.235,.173)*variation,.74);
      diffuseColor.rgb*=1.-.18*smoothstep(.42,.49,joint)*detail;`);
  };
  xinguangPavers(materials.get('xinguangGranite'),true);
  // These forecourt slabs share a finish but none cover an entrance.
  // Keep the street shader when passing a station on the harbor run.
  if(harbor)materials.get('xinguangGranite').userData.awayFromStation=true;
  finish('tactileSand',null,0xbda06d);
  finish('quayApron','asphalt_02.jpg',0xcdc9ba);
  finish('dayiOchre','asphalt_02.jpg',0xc09b73);
  materials.get('dayiOchre').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float grain=dot(diffuseColor.rgb,vec3(.21,.72,.07));
      diffuseColor.rgb=vec3(.313,.208,.128)*(.82+.65*grain);`);
  };
  finish('dayiPavers','concrete_pavement_02.jpg',0xb8b3a6);
  materials.get('dayiPavers').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      // One metre grid for all mesh batches. The coloured bricks are short
      // returns and local courses, not an identical strip every forty metres.
      vec2 q=vUv*5.+vec2(143.9,686.7);
      vec2 metres=vec2(dot(q,vec2(-.888,-.46)),dot(q,vec2(.46,-.888)))/1.000144;
      vec2 tile=metres/.252,px=fwidth(tile);
      float detail=1.-smoothstep(.15,.59,max(px.x,px.y));
      // Wave-edged rectangular blocks laid in alternating pairs. Distort the
      // shared grid before choosing the orientation to keep seams coincident.
      vec2 grid=tile+.032*(1.-4.*abs(fract(tile.yx*3.+.25)-.5))*detail;
      vec2 pair=floor(grid),cell=fract(grid);
      if(mod(pair.x+pair.y,2.)>0.)cell=cell.yx;
      float halfBlock=floor(cell.x*2.);
      cell.x=fract(cell.x*2.);
      vec2 edge=(.5-abs(cell-.5))*vec2(.5,1.);
      float joint=1.-smoothstep(.007,.026+.42*max(px.x,px.y),min(edge.x,edge.y));
      float w=(pair.x+.5)*.252,n=(pair.y+.5)*.252;
      vec3 stone=vec3(.244,.247,.237),brick=vec3(.326,.152,.128),gold=vec3(.454,.316,.138),moss=vec3(.131,.234,.172);
      if(w>133.&&w<149.&&n>10.1&&n<11.65)stone=n<10.89?gold:brick;
      if(w>180.5&&w<182.3&&n>4.6&&n<14.8)stone=w<181.3?brick:gold;
      if((w>205.&&w<227.&&n>9.6&&n<10.4)||(w>226.&&w<227.&&n>6.5&&n<10.))stone=brick;
      if(w>225.&&w<226.&&n>6.5&&n<9.6)stone=gold;
      if(w>209.&&w<223.&&n>11.2&&n<11.72)stone=moss;
      if(w>234.&&w<248.&&n>10.6&&n<11.35)stone=brick;
      if(w>245.&&w<248.&&n>9.8&&n<10.6)stone=moss;
      if(w>277.&&w<279.1&&n>2.&&n<12.6)stone=w<278.?gold:brick;
      if(w>337.&&w<344.&&n>4.&&n<4.8)stone=brick;
      if((w>379.&&w<406.&&n>4.8&&n<5.6)||(w>405.&&w<406.&&n>5.6&&n<12.1))stone=brick;
      if(w>406.&&w<407.&&n>5.2&&n<12.1)stone=gold;
      float grain=dot(diffuseColor.rgb,vec3(.21,.72,.07));
      float variation=fract(dot(pair,vec2(.619,.353))+halfBlock*.53)-.5;
      diffuseColor.rgb=stone*(.73+.7*grain)*(1.+detail*(.125*variation-.45*joint));`);
  };
  finish('quayHex','concrete_pavement_02.jpg',0xc1bca8);
  materials.get('quayHex').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 p=vUv*16.,tile=vec2(1.,1.73205);
      vec2 a=mod(p,tile)-.5*tile,b=mod(p-.5*tile,tile)-.5*tile;
      vec2 cell=abs(dot(a,a)<dot(b,b)?a:b);
      float edge=max(cell.x,dot(cell,vec2(.5,.866025)));
      float grain=dot(diffuseColor.rgb,vec3(.21,.72,.07));
      diffuseColor.rgb=vec3(.42,.43,.42)*(.76+.65*grain);
      float closeup=1.-smoothstep(.14,.5,max(fwidth(p.x),fwidth(p.y)));
      vec2 centre=floor((p-(dot(a,a)<dot(b,b)?a:b))*4.+.5);
      float tileTone=fract(sin(dot(centre,vec2(23.43,12.77)))*831.7);
      diffuseColor.rgb*=1.+closeup*((tileTone-.5)*.16-.38*smoothstep(.425,.49,edge));`);
  };
  if(near.has(key(-71,-978))){
    // Walk off the end onto the continuous hexagonal plaza.
    quad([-96,-990],[-96,-964],[-56,-990],[-56,-964],dolphinPlazaY,'quayHex');
    quad([-91,-964],[-79,-938],[-31,-964],[-30,-938],dolphinPlazaY,'quayHex');
    quad([-79,-938],[-60,-899],[-30,-938],[-31,-899],dolphinPlazaY,'quayHex');
  }
  finish('zhongshanPavers','concrete_pavement_02.jpg',0xc8c6be);
  finish('shihjiaLawnPavers','concrete_pavement_02.jpg',0xc9bfa5);
  lawnPaverMaterial(materials.get('shihjiaLawnPavers'));
  materials.get('zhongshanPavers').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 grid=vUv*vec2(12.,20.),footprint=fwidth(grid);
      grid.x+=.5*mod(floor(grid.y),2.);
      float joint=max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5));
      diffuseColor.rgb*=1.-.17*smoothstep(.43,.49,joint)*(1.-smoothstep(.16,.50,max(footprint.x,footprint.y)));`);
  };
  // Red and grey square pavers at the western bridge landing, November 2025.
  finish('westLanding','concrete_pavement_02.jpg',0xc9c2b5);
  finish('bridgeLanding','concrete_pavement_02.jpg',0xb7babb);
  // The park loop sees these same pavers again on the way back to Xinguang.
  // Neither the bridge nor the exhibition district intersects R8/R9.
  if(central)materials.get('bridgeLanding').userData.awayFromStation=true;
  materials.get('bridgeLanding').onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 tile=vUv*vec2(14.,17.);
      vec2 cell=floor(tile);
      float close=1.-smoothstep(.15,.55,max(fwidth(tile.x),fwidth(tile.y)));
      float inset=step(6.5,mod(3.*cell.x+cell.y,8.));
      float grey=dot(diffuseColor.rgb,vec3(.21,.72,.07));
      diffuseColor.rgb=vec3(.36,.37,.38)*(.77+.50*clamp(grey,0.,1.));
      diffuseColor.rgb*=1.-close*.29*inset;
      vec2 joint=abs(fract(tile)-.5);
      diffuseColor.rgb*=1.-.19*close*smoothstep(.43,.49,max(joint.x,joint.y));`);
  };
  finish('shidaiPavers','concrete_pavement_02.jpg',0xd3c9b8);
  materials.get('shidaiPavers').onBeforeCompile=shidaiPavementFinish;
  finish('shidaiWestPavers','concrete_pavement_02.jpg',0xd3c9b8);
  materials.get('shidaiWestPavers').onBeforeCompile=shidaiWestPavement;
  finish('westLakeFan','concrete_pavement_02.jpg',0xdbd6ca);
  materials.get('westLakeFan').onBeforeCompile=westLakeFanFinish;
  materials.get('westLanding').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 grid=vUv*15.;
      vec2 joint=abs(fract(grid)-.5);
      float grey=step(2.5,mod(floor(grid.x)+2.*floor(grid.y),4.));
      float nearTile=1.-smoothstep(.18,.55,max(fwidth(grid.x),fwidth(grid.y)));
      diffuseColor.rgb*=mix(vec3(.73,.49,.43),vec3(.88,.85,.81),mix(.25,grey,nearTile));
      diffuseColor.rgb*=1.-.14*nearTile*smoothstep(.43,.49,max(joint.x,joint.y));`);
  };
  finish('grassBlock','concrete_pavement_02.jpg',0xa9aba1);
  materials.get('grassBlock').userData.bendFinish=true;
  materials.get('grassBlock').onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 grid=vUv*18.;
      vec2 cell=abs(fract(grid)-.5);
      float hole=1.-smoothstep(.20,.33,max(cell.x,cell.y));
      float visibility=1.-smoothstep(.18,.52,max(fwidth(grid.x),fwidth(grid.y)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.14,.075),mix(.26,hole,visibility)*.8);`);
  };
  const surfaceType={asphalt:'road',wood:'wood',grass:'grass',grass_paver:'grassBlock',fine_gravel:'gravel',paving_stones:'brick','concrete:plates':'slabs',concrete:'slabs',stepping_stones:'slabs'};
  const siwei=near.has(key(1372,-770))?siweiJunctionAsphalt():null;
  const xingzhong=near.has(key(1411,-602))?xingzhongRoad.map(bounds=>siweiJunctionAsphalt(bounds)):[];
  function quad(a,b,c,d,h,type){
    if(Math.hypot(c[0]-a[0],c[1]-a[1])>90){
      const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],left=mid(a,c),right=mid(b,d);
      quad(a,b,left,right,h,type);quad(left,right,c,d,h,type);return;
    }
    const x=(a[0]+d[0])/2,z=(a[1]+d[1])/2,cell=key(x,z);if(!near.has(cell))return;
    if(type==='road'&&h===.050){
      siwei?.covered(a,b,c,d);
      for(const box of xingzhong)box.covered(a,b,c,d);
    }
    const id=cell+type;if(!batches.has(id))batches.set(id,{type,pos:[]});
    const batch=batches.get(id);
    for(const p of [a,c,b,b,c,d])batch.pos.push(p[0],typeof h==='function'?h(p):h,p[1]);
  }
  function normal(a,b){const dx=b[0]-a[0],dz=b[1]-a[1],k=1/(Math.hypot(dx,dz)||1);return [-dz*k,dx*k];}
  function strip(line,width,type,h,lanes=0){
    let prev=null,traveled=0;
    for(let i=0;i<line.length;i++){
      const p=line[i],a=normal(line[Math.max(0,i-1)],line[i||1]),b=normal(line[i===line.length-1?i-1:i],line[Math.min(line.length-1,i+1)]);
      const widthHere=Array.isArray(width)?width[i]:width;
      const nx=a[0]+b[0],nz=a[1]+b[1],k=widthHere*.5/Math.max(.75,nx*b[0]+nz*b[1]);
      const sides=[[p[0]-nx*k,p[1]-nz*k],[p[0]+nx*k,p[1]+nz*k]];
      if(prev){quad(...prev,...sides,h,typeof type==='function'?type(i-1):type);
        const start=line[i-1],dx=p[0]-start[0],dz=p[1]-start[1],len=Math.hypot(dx,dz);
        if(lanes>=2&&len>.1){
          const point=(d,s)=>[start[0]+dx*d/len+a[0]*s,start[1]+dz*d/len+a[1]*s];
          for(let lane=1;lane<lanes;lane++){
            const startWidth=Array.isArray(width)?width[i-1]:widthHere;
            const offset=t=>(startWidth+(widthHere-startWidth)*t/len)*(lane/lanes-.5);
            for(let t=-(traveled%9);t<len;t+=9){const from=Math.max(0,t),to=Math.min(len,t+3);if(to>from)quad(point(from,offset(from)-.06),point(from,offset(from)+.06),point(to,offset(to)-.06),point(to,offset(to)+.06),.061,'line');}
          }
        }
        traveled+=len;
      }
      prev=sides;
    }
    return prev;
  }
  stationPaving(strip,near,key);
  portWalkGround({strip,quad,near,key});
  centralFootways({strip,quad,near,key,finish});
  if(near.has(key(1235,-1100)))boulevardGround({strip,quad,finish});
  if(near.has(key(875,-1436)))southwestGround({strip,quad});
  if(near.has(key(1488,1551)))chenggongSouthGround(strip,quad);
  if(near.has(key(1514,1620))||near.has(key(1346,1162))){
    greenwayGround(quad,strip,finish,materials);
    shidaiGround(quad,strip,finish,materials);
    if(harbor)c5WestGround({quad,strip});
  }
  if(near.has(key(1055.4,-1444.1))){
    finish('wufuApron','concrete_pavement_02.jpg',0xb39693);
    wufuShelterPaving(quad);
  }
  if(near.has(key(988,232)))exhibitionForecourt(quad);
  if(near.has(key(1881,507)))campusTrackGround(quad);
  if(near.has(key(2115,755)))oppositeGround(quad,strip);
  if(near.has(key(1299,1008)))c6Ground(strip,quad);
  if(near.has(key(1174,683))||near.has(key(1117,523)))westTramGround(quad);
  if(near.has(key(1294,-278)))libraryTurnGround(quad);
  if(near.has(key(1360,-5100))){
    boaiPavement(quad,finish);
    recordedPaving(quad,strip,finish,materials);
    heartDoorGround(quad,strip,finish);
    c24Pavement(quad,finish);
  }
  if(near.has(key(985,126))||near.has(key(1112,-54)))exhibitionGround(quad,finish,materials);
  if(near.has(key(812,-21))||near.has(key(526,-86)))starGround(quad,strip);
  if(near.has(key(696,-22))){
    strip([[687.8,-25.2],[691,-23.7],[695.3,-21.7],[749.5,3.5],[766.5,2.9],[792,-9.6]],2.62,'slabs',.097);
  }

  if(near.has(key(312,-192)))terminalPavingBend(quad,strip,harbor);
  if(near.has(key(198,-624)))whaleCourtGround(quad);
  if(near.has(key(224,-532)))whaleReserveGround(quad);
  if(near.has(key(2445,1300))||near.has(key(1936,1481)))kaixuanLinkGround(quad,strip);
  if(near.has(key(1710,1534)))dreamTimesGround(quad,strip);
  if(near.has(key(2010,696))||near.has(key(2372,1190)))shihjiaStreetGround(quad,strip);
  if(near.has(key(2010,696)))parkDoorGround(strip);
  if(near.has(key(1976,644)))zhengqinParkingGround(quad,strip);
  for(const [kind,w,n,s,p] of groundRoads){
    if(kind==='road'&&boaiLanes(p,strip))continue;
    if(kind==='road'&&starRoad(p,strip))continue;
    if(kind==='path'){
      if(p[0][0]===521.3&&p[0][1]===-4544&&p.at(-1)[0]===562.8)continue;
      if(greenwayWalk(p,w,quad,strip))continue;
      if(p[0][0]===315.5&&p[0][1]===-198.9){
        strip(p,w,i=>i===p.length-2?'haibianBrick':'road',.0685);continue;
      }
      if((p[0][0]===859&&p[0][1]===-223)||(p[0][0]===684&&p[0][1]===-159.2)){
        strip(p,w,i=>i<(p[0][0]===859?1:5)?'haibianBrick':'path',.069);continue;
      }
      if(bridgeLandingPaving(p,w,strip,quad))continue;
      const approach=shidaiSidewalkEnd(p);
      if(approach){strip(approach,w,surfaceType[s]||'path',.069);continue;}
      if(showcasePaving(p,w,quad))continue;
      if(restroomSpurPaving(p,w,quad))continue;
      // End the toilet approach at the inland edge of the paved towpath.
      // The raw ways meet at their centres, so simply drawing both there
      // produces two coplanar surfaces on the turn.
      if(p[0].join()==='651.4,-4633.3'&&p.at(-1).join()==='637.3,-4664.2'){
        // Intersections of this 2.6 m strip with the two inland edges
        // [658.4,-4667.5] → [637.3,-4664.2] → [594.1,-4649.7].
        // Match their mitre instead of a square cut across the grass.
        const [l,r]=strip(p.slice(0,-2),w,'path',.069);
        const mid=[(l[0]+r[0])/2,(l[1]+r[1])/2],corner=[637.60947,-4662.93260];
        quad(l,mid,[636.76309,-4662.64851],corner,.069,'path');
        quad(mid,r,corner,[639.42416,-4663.21641],.069,'path');
        continue;
      }
      if(retailPath(p,w,strip))continue;
    }
    if(kind==='path'&&(timesMappedApron(p)||dreamTimesFootway(p)))continue; // covered by municipal pavement polygons below
    if(kind==='path'&&dreamMallFootway(p,w,strip))continue;
    if(kind==='road'&&timesSideRoad(p,strip))continue;
    if(kind==='road'&&dreamMallBoulevard(p,strip))continue;
    if(dayiParkSurface(p,w,surfaceType[s]||'path',strip,quad))continue;
    // Pier 22's public promenade and the strip into the exhibition hall.
    // Aerial and side views show neutral pavers. Retain the separate
    // grass-block connector through the play park in its original state.
    if(kind==='path'&&((p[0][0]===718.2&&p[0][1]===472)||(p[0][0]===694.8&&p[0][1]===296.8))){
      strip(p,w,'westShoreTiles',.069);continue;
    }
    if(kind==='road'&&linhaiRoad(p,strip))continue;
    if(kind==='road'){
      if(materials.has('bankSquares')){
        // The hard kerb band sits below the tile edge and parking paint.
        if(p[0].join()==='202.7,-4345')strip(p.slice(3,16),8.18,'road',.045);
        if(p[0].join()==='-184.9,-4527.8')strip(p,8.18,'road',.045);
      }
      if(gymApproachGround(p,w,strip,quad))continue;
      const street=libraryCarriageway(p);
      if(street){strip(street.alignment,street.widths,'road',.050,n);continue;}
    }
    if(kind==='path'&&isLibrarySidewalk(p)){librarySidewalk(p,w,quad);continue;}
    if(kind==='path'&&libraryGardenWalk(p,w,strip))continue;
    // The adjacent mapped turf line shares part of the upper paving.
    // It belongs on the park terrain, not coplanar with the 69 mm slabs.
    if(kind==='path'&&s==='grass'&&p[0].join()==='230.3,-4357.6'&&p.at(-1).join()==='1161.8,-4678.3'){
      strip(p,w,'grass',.024);continue;
    }
    if(kind==='path'&&materials.has('bankSquares')){
      // Zhiping's western corner to Vision Bridge. Let the shore turn
      // with the mapped bends. Leave the zebra and the sloped deck free.
      if(p[0].join()==='172.2,-4355.1'&&p.at(-1).join()==='-185,-4429.1'){
        // Vision Bridge, south end. The six-metre street axes leave grass
        // between the turning lanes and under both mapped crosswalks.
        // Tie the edges to the deck and stop below the landing triangles.
        quad([-225.5,-4436],[-192.4,-4437.8],[-225,-4403],[-189.8,-4403],.046,'road');
        quad([-193,-4434.7],[-179,-4426.7],[-193,-4403],[-179,-4403],.046,'road');
        quad([-235,-4427],[-225.5,-4428.9],[-235,-4404],[-225,-4403],.046,'road');
        quad([-225,-4437.51],[-190,-4438],[-225,-4434.65],[-190,-4434.65],.058,'road');
        quad([-192.4,-4437.8],[-183.6,-4437.8],[-192.4,-4434.74],[-183.6,-4426.81],.056,'bankSquares');
        quad([-183.6,-4435.2],[-174.3,-4433.7],[-183.6,-4426.71],[-174.3,-4426.18],.056,'bankSquares');
        strip(p,[6.2,6.4,6,6.5,6.2,5.1,5.3,5.5,5.7,6.2],'bankSquares',.059);
        strip(p,w,i=>i===0?'panhuaStone':'bankAsphalt',.069);continue;
      }
      if(p[0].join()==='-193.6,-4517.7'&&p[2]?.join()==='-178.7,-4518.7'){
        // Hexi junction. Connected asphalt to the curbs, including the
        // full width of the bridge and the two separate east crossings.
        // drawVisionBridge owns the north turn and its paved margins.
        quad([-225.8,-4539],[-196.12,-4539],[-225.8,-4516.5],[-196.12,-4516.9],.046,'road');
        quad([-196.12,-4538.4],[-191.8,-4535],[-196.12,-4516.9],[-191.8,-4517.85],.046,'road');
        quad([-191.8,-4535],[-187.91,-4533],[-191.8,-4522],[-187.91,-4522],.046,'road');
        quad([-187.91,-4533],[-151,-4531.82],[-187.91,-4522],[-151,-4513.8],.046,'road');
        quad([-151,-4531.82],[-117,-4530],[-151,-4513.8],[-117,-4509.8],.046,'road');
        strip([[-151,-4511.36],...p.slice(3)],w,'panhuaStone',.069);
        continue;
      }
      if(p[0].join()==='1384.3,-4663.3'){
        const i=p.findIndex(([x])=>x===356.5);
        if(i>=0){
          strip(p.slice(i,i+3),[2.6,6.1,6.5],'bankSquares',.059);
          quad([225,-4360],[234,-4360],[225,-4351],[234,-4353],.06,'bankSquares');
          quad([166,-4359],[174,-4359],[166,-4352],[174,-4352],.06,'bankSquares');
        }
      }
    }
    if(kind==='path'&&southBankWalk(p,w,'panhuaStone',strip,quad))continue;
    if(kind==='path'&&siweiSidewalk(p,w,surfaceType[s]||'path',strip))continue;
    if(kind==='path'&&xinguangSidewalk(p,w,strip,quad))continue;
    if(kind==='path'&&parkSideWalk(p,w,strip))continue;
    if(kind==='path'&&westShoreSurface(p,w,surfaceType[s]||'path',strip,quad))continue;
    if(kind==='path'&&raisedTerraceWay(p))continue; // The full upper plaza owns the paving.
    if(kind==='path'&&penglaiSurface(p,strip))continue;
    if(kind==='road'&&penglaiCarriageway(p,strip,w,n))continue;
    if(isWhaleWalk(p)){
      whaleParkingGround(trackside.at,quad);
      const widths=trackside.apronWidth.map(extra=>w+extra);
      strip(trackside.approach,widths,trackside.approachSurface,.069);
      whaleWalkVerge(trackside.approach,widths,quad);
      whaleWalkVerge(trackside.middle,w,quad);
      strip(trackside.middle,w,'quayHex',.069);strip(trackside.after,w,'path',.069);continue;
    }
    // The simplified basemap uses its six-metre tertiary-road default here.
    // Carry the cross-section of OSM bridge area 432381353 along its mapped
    // approaches. Only paint the stretches visible in the June 2026 sequence.
    const south=p[0][0]===1602&&p[0][1]===1798.9&&p.at(-1)[0]===1399.5;
    const north=p[0][0]===1371.7&&p[0][1]===1158.1&&p.at(-1)[0]===1284.6;
    if(kind==='road'&&(south||north)){
      const axis=p.map((center,i)=>{
        const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],n=normal(a,b);
        return [center[0]+n[0],center[1]+n[1]];
      });
      if(south)dreamChenggongRoad(axis,quad);
      else strip(axis,19.1,'road',.050);
      const observed=south?axis.slice(-3):axis.slice(2,5);
      for(const offset of [-4.8,4.8,-.15,.15]){
        const paint=observed.map((center,i)=>{
          const n=normal(observed[Math.max(0,i-1)],observed[Math.min(observed.length-1,i+1)]);
          return [center[0]+n[0]*offset,center[1]+n[1]*offset];
        });
        if(Math.abs(offset)<1)strip(paint,.11,'yellow',.066);
        else{
          let chain=0;
          for(let k=1;k<paint.length;k++){
            const a=paint[k-1],b=paint[k],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
            for(let d=-(chain%8.5);d<len;d+=8.5){
              const start=Math.max(0,d),end=Math.min(len,d+3.25);
              const at=m=>[a[0]+(b[0]-a[0])*m/len,a[1]+(b[1]-a[1])*m/len];
              if(end>start)strip([at(start),at(end)],.12,'line',.067);
            }
            chain+=len;
          }
        }
      }
      continue;
    }
    // The November 2025 walking panorama follows the west sidewalk.
    // Split this mapped edge at
    // the limits of the observed paving; keep the driveway crossing clear.
    if(kind==='path'&&p[0][0]===-124.2&&p[0][1]===-1853.6){
      strip(p,w,i=>p[i+1][1]>=-1390?'slabs':surfaceType[s]||'path',.069);
      continue;
    }
    if(kind==='path'&&parkEdgePaving(p,w,strip))continue;
    if(kind==='path'&&xintianCornerPaving(p,quad,strip,w))continue;
    const sidewalk=p.findIndex((v,i)=>v[0]===1169.5&&v[1]===-1286.7&&p[i+1]?.[0]===1118.8);
    if(kind==='path'&&sidewalk>=0){
      const a=p[sidewalk],b=p[sidewalk+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      const along=(d,west=0)=>[a[0]+dx*d/len+dz*west/len,a[1]+dz*d/len-dx*west/len];
      const start=97,end=123;
      strip([...p.slice(0,sidewalk+1),along(start)],w,surfaceType[s]||'path',.069);
      strip([along(start),along(end)],3.1,'zhongshanPavers',.069);
      strip([along(end),...p.slice(sidewalk+1)],w,surfaceType[s]||'path',.069);
      // Grass between the pavement and traffic is interrupted at the driveway.
      for(const [from,to] of [[start,99],[105,end]])
        quad(along(from,-2.8),along(from,-1.55),along(to,-2.8),along(to,-1.55),.068,'grass');
      const from=99,to=105,left=-5.2,right=-3.1;
      for(const side of [left,right])strip([along(from,side),along(to,side)],.09,'yellow',.082);
      for(const d of [from,to])strip([along(d,left),along(d,right)],.09,'yellow',.082);
      for(const sign of [-1,1])for(let d=from-2.1;d<to;d+=1.5){
        const lo=Math.max(d,from),hi=Math.min(d+2.1,to);
        if(hi>lo)strip([along(lo,sign>0?left+lo-d:right-lo+d),along(hi,sign>0?left+hi-d:right-hi+d)],.075,'yellow',.082);
      }
      continue;
    }
    const start=p[0],westLanding=kind==='path'&&((start[0]===1342&&start[1]===-4721.3)||(start[0]===1344.2&&start[1]===-4727.6));
    const paired=kind==='road'&&dividedStreets[p[0].join()+':'+p.at(-1).join()+':'+p.length];
    const widths=paired?paired.widths.map(width=>width??w):(kind==='road'&&(portStreetWidths(p)||shizhongWidths(p,w)))||w;
    // The municipal polygon stops just short of the mapped corner walkway.
    // The June 2026 east view shows one continuous corner apron here.
    const eastCorner=kind==='path'&&p[0][0]===729.3&&p[0][1]===-1724.2;
    const surfaceLine=eastCorner?[[726.29,-1723.12],...p]:kind==='path'?trimLibraryApproach(p):p;
    strip(surfaceLine,widths,westLanding?'westLanding':surfaceType[s]||(kind==='road'?'road':'path'),kind==='road'?.050:.069,n);
    if(paired?.id==='296976208'){
      // Only the photographed Zhongshan block has counted lane separators.
      const i=p.findIndex(v=>v[0]===1128.5&&v[1]===-1426.7);
      if(i>=0&&p[i+1]){
        const a=p[i],b=p[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        const at=(d,offset)=>[a[0]+((b[0]-a[0])*d-(b[1]-a[1])*offset)/len,a[1]+((b[1]-a[1])*d+(b[0]-a[0])*offset)/len];
        for(let d=14;d<66;d+=9)for(const offset of [-2.1,2.1])strip([at(d,offset),at(d+3,offset)],.12,'line',.063);
      }
    }
  }
  siwei?.finish(quad);
  if(harbor){
    southGround({strip});
    ferryFinishGround({quad,strip});
    quayLinkGround({quad,strip});
    starEdgeGround({quad,strip});
    bayStreetsGround({quad,strip});
    startStreetsGround({quad,strip});
    shidaiBlockPaving({quad,strip});
    hamasenGround({quad,strip});
    pierGround({quad,strip});
  }
  if(harbor||central){
    musicGround({quad,strip});
    terminalGround({quad,strip});
    asiaGround({quad,strip});
  }
  for(const box of xingzhong)box.finish(quad);
  if(near.has(key(1385,-667)))westBlockGround({strip,quad},cornerWidth);
  forecourtGround(strip);
  shizhongPaint(strip);
  minshengSidewalk(quad,strip);
  binhaiBrickApron(quad,strip);
  for(const kerb of ferryMarketKerbs)strip(kerb,.11,'parkCurbRed',.075);
  binhaiEastGround(quad,strip);
  if(near.has(key(-2049,-1315)))shorePaving(quad,strip);
  if(near.has(key(-1821,-1423)))hamasenWalk(quad,strip);
  for(const source of streets.crossings){
    if((source[0][0]===565.8&&source[0][1]===-4519.4)||(source[0][0]===585.9&&source[0][1]===-4526.5))continue;
    // The west arm has its own curb-to-curb
    // length and stripes in hamasenWalk. Keep the other arms.
    if(source[0][0]===-2068.7&&source[0][1]===-1553.8&&source[1][0]===-2061.4)continue;
    const crossing=xingzhongPaint(source);
    if(shidaiCrossingPaint(crossing,quad,strip))continue;
    // The parallel mapped crossings south of Zhiping are a pedestrian
    // zebra and a marked cycle passage, not two rows of pedestrian bars.
    if(crossing[0].join()==='225.4,-4353.2'&&crossing[1]?.[0]===216.2){
      for(const z of [-4354.55,-4351.65])strip([[224,z],[175,z]],.13,'line',.084);
      continue;
    }
    // OSM 1289248491 runs lengthwise inside the R6 west plaza. July views
    // show plain paving throughout; its cycleway=crossing tag is not paint.
    if(crossing[0][0]===2501.4&&crossing[0][1]===1363.3&&crossing.at(-1)[0]===2585.1)continue;
    // Jan 2026 looking south and June 2026 looking east: the bars
    // stop at the corner. A parallel cycle strip is on the bridge side.
    if(crossing[0].join()==='-191.6,-4520.8'&&crossing[1]?.[1]===-4528.2){
      for(const x of [-194.94,-193.02])strip([[x,-4523.54],[x,-4537.28]],.124,'line',.084);
      for(let j=0;j<10;j++){
        const z=-4524.15-j*1.09;
        quad([-192.71,z],[-189.52,z],[-192.71,z-.46],[-189.52,z-.46],.084,'line');
      }
      continue;
    }
    if(crossing[0].join()==='-223.1,-4516.6'&&crossing[1]?.[1]===-4516.9){
      // Keep the northern zebra clear of the deck joint.
      const z=x=>-4519.02-(x+223.1)*.039;
      for(let x=-222.7;x< -196.6;x+=1.07)
        quad([x,z(x)],[x,z(x)-3.1],[x+.48,z(x+.48)],[x+.48,z(x+.48)-3.1],.084,'line');
      for(const i of [3.32,5.11])strip([[-223,-4519.02-i],[-196.35,-4520.07-i]],.116,'line',.084);
      continue;
    }
    if(crossing===parkCrossing){
      // Park-side carriageway to the curb. The generic road strip only
      // covers the centre of this lane and stops short of the red line.
      strip(edgeLine(curbInset+5.44),10.88,'road',.0625);
    }
    const dream=dreamCrossing(crossing);
    const line=dream?.line||shihjiaCrosswalk(minshengCrosswalkPaint(paintedCrossing(crossing)));
    if(xinguangZebra(line,quad))continue;
    if(libraryCrossing(line,strip,quad))continue;
    const kind=bridgeCrossingType(line);
    // Crossing permission in OSM is not evidence of full-width zebra bars.
    if(kind==='diagonal')continue;
    if(kind==='cycle'){drawBridgeCycleStrip(line,strip);continue;}
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=normal(a,b);
      const p=(t,s)=>[a[0]+(b[0]-a[0])*t/len+n[0]*s,a[1]+(b[1]-a[1])*t/len+n[1]*s];
      const halfWidth=(dream?.width||3)/2;
      // The first Dashun survey vertex lies on the waiting apron.
      // Start the paint at the street edge without moving the walk.
      const visionApron=a[0]===-185&&a[1]===-4429.1;
      const inset=visionApron?(b[0]===-193.4?6.55:3.08):
        a[0]===1376.3&&a[1]===-5133.1?2.35:.25;
      for(let j=inset;j+.47<len;j+=1.05)quad(p(j,-halfWidth),p(j,halfWidth),p(j+.47,-halfWidth),p(j+.47,halfWidth),.084,'line');
    }
  }
  const objects=[],surfaces=Array.from(batches.values());
  const areaFinishes={junctionPavers:'xinguangPavers',timesPavers:'westLanding',westLakeFan:'westLakeFan',stationPavers:'zhongshanPavers',shihjiaLawnPavers:'shihjiaLawnPavers',
    retailSidewalk:'retailSidewalk',shidaiPavers:'shidaiPavers',shidaiWestPavers:'shidaiWestPavers',retailConcrete:'retailConcrete',dreamAvenue:'dreamAvenue',mallPlaza:'mallPlaza',painted_walk:'paintedWalk',grass:'grass',paving_stones:'slabs'};
  // Independently surveyed ground polygons. Street strips, paint and the
  // fine promenade surface keep their own shapes above the plaza background.
  for(const {id,ring,use,surface,grade} of [...pedestrianAreas,...minshengSouthAprons,...terminalPaving,hedongFrontApron,westLakePlaza,...ferryMarketPaving,...kaixuanPaving,...retailPaving,...dreamAvenuePaving,dreamBusWalk,...mallForecourtPaving,...shihjiaPaving,...xinguangLandings]){
    if(!ring.some(([x,z])=>near.has(key(x,z))))continue;
    const island=use==='traffic_island',h=grade??(island?.062:id.startsWith('shihjia-')?.074:use==='sidewalk'?.067:.045);
    const contour=ring.map(([x,z])=>new THREE.Vector2(x,z));
    const triangles=THREE.ShapeUtils.triangulateShape(contour,[]);
    const type=id==='haibian-8361'&&materials.has('haibianBrick')?'haibianBrick':id==='909621616'?'islandSoil':areaFinishes[surface]||'path';
    const pos=[];
    for(const [a,b,c] of triangles)for(const i of [c,b,a])pos.push(ring[i][0],h,ring[i][1]);
    surfaces.push({type,pos});
  }
  trimGroundOverlaps(surfaces);
  for(const batch of surfaces){
    if(!batch.pos.length)continue;
    const uv=new Float32Array(batch.pos.length/3*2);
    for(let i=0,j=0;i<batch.pos.length;i+=3){
      uv[j++]=batch.pos[i]*.2;
      uv[j++]=batch.pos[i+2]*.2;
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(batch.pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.computeVertexNormals();
    geo.computeBoundingBox();
    const bay=harbor&&batch.type==='westShoreTiles'&&geo.boundingBox.min.x>0&&geo.boundingBox.max.x<1400;
    const mesh=new THREE.Mesh(geo,materials.get(bay?'bayShoreTiles':batch.type));mesh.receiveShadow=true;parent.add(mesh);objects.push([mesh,geo.boundingBox]);
  }
  batches.clear();near.clear();surfaces.length=0;
  let initialized=false;
  return {update(p,warm){
    for(const [m,b] of objects){
      const d=b.distanceToPoint(p);
      // Each ground batch owns its geometry. Release only its GPU buffers
      // on leaving the visible band. Three re-uploads the intact CPU mesh
      // on a return visit. Materials, textures and visibility are unchanged.
      if((harbor||central)&&initialized&&m.visible&&d>=405)m.geometry.dispose();
      m.visible=d<(m.visible?405:375);
      if(!m.visible&&d<440)warm?.queue(m);
    }
    initialized=true;
  },dispose(){for(const [m] of objects)m.geometry.dispose();for(const m of materials.values())m.dispose();if(!shared)textures.dispose();}};
}
