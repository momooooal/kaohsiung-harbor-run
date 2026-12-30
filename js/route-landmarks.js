import {ferryFinishObjects} from './harbor-ferry-finish.js?v=east29';
import {quayLinkObjects} from './harbor-quay-link.js?v=h39d';
import {starEdgeObjects} from './harbor-star-edge.js?v=h39c';
import {bayStreetsObjects} from './harbor-bay-streets.js?v=h39b';
import {startStreetsObjects} from './harbor-start-streets.js?v=h39b';
import {o1Outside,o1ShelterKeys} from './o1-outside.js?v=orange31';
import {hamasenBlocks} from './hamasen-blocks.js?v=east29';
import {pierBlocks} from './pier-blocks.js?v=quays27';
import {musicBlocks} from './music-blocks.js?v=quays27';
import {terminalBlocks} from './terminal-blocks.js?v=quays27';
import {asiaBlocks} from './asia-blocks.js?v=asia27';
import {bayDetails} from './harbor-bay-details.js?v=bay26';
import {westDetails} from './harbor-west-details.js?v=east29';
import {quayDetails} from './harbor-quay-details.js?v=music26';
import {southDetails} from './harbor-south-details.js?v=bay26';
import {shidaiBlocks} from './shidai-blocks.js?v=c5west27';
import {c5West} from './c5-west.js?v=c5west27';
import {dreamEast} from './dream-east.js?v=street27';
import {c6Crossroads} from './c6-crossroads.js?v=street27';
import {bankApartments} from './c6-east-bank.js';
import {bridgeDetails} from './chenggong-bridge-detail.js?v=west31b';
import {shidaiObjects} from './chenggong-junction.js?v=west31b';
import {whaleAprons} from './whale-aprons.js';
import {terminalBend} from './terminal-bend.js';
import {c8Roofs,starPromenade} from './star-promenade.js?v=quays27';
import {libraryTurn} from './library-turn.js';
import {northFrontage} from './xinguang-north.js';
import portBlocks from '../data/walking-blocks.js';
import {waveTowers,hallHeight,quayWall,serviceWallKey} from './wave-towers.js';
import {musicQuay,musicScreen,dayiQuay} from './music-quay.js?v=quay21';
import {exhibitionEdge,officeKey} from './exhibition-edge.js?v=curb25';
import {westTramObjects,c7Canopies} from './west-tram.js?v=curb25';
import {greenwayObjects,westSignal} from './chenggong-greenway.js?v=west31b';
import {hamasenFrontage,linhaiSignal} from './hamasen-apron.js?v=east29';
import {shoreFrontage} from './binhai-shore.js?v=h39e';
import {fishFront} from './fishing-port.js?v=east29';
import {portFront} from './kw2.js?v=quays27';
import {promenadeFront} from './dayong-walk.js';
import {pierWarehouses} from './pier-two.js';
import {corridorDetails} from './corridor-details.js?v=quay21';
import {fixedModelBounds} from './fixed-model-bounds.js';
import {cityStreetDetails} from './city-street-details.js?v=transfer21';
import {minshengTowerKey,minshengCornerTower} from './minsheng-park-corner.js';
import {terminalC9Frontage,haibianArcade,haibianArcadeKey} from './terminal-c9-frontage.js';
import {c9LobbyFront} from './c9-lobby-front.js';
import {isShizhongJunctionSignal} from './shizhong-junction.js';
import {bridgeSignalApproach,drawBridgeSignalCorners} from './kaohsiung-bridge-crossings.js';
import {drawKaohsiungTrafficDeck} from './kaohsiung-bridge-deck.js?v=stream2';
import {centralStreetEdges} from './central-street-edges.js?v=minsheng21';
import {boulevardObjects,zhongshanBlocks} from './zhongshan-boulevard.js?v=lingya16';
import {portStreetFurniture,yongtaiSignal} from './port-east-walk.js?v=haibian16';
import {isLibraryFrontageRow,libraryTreePosition} from './library-boulevard.js?v=port-1';
import {xinguangTreeRow,xinguangTreePosition,xinguangSignalControl} from './xinguang-frontage.js';
import {waterfrontBuildings} from './exhibition-quay-buildings.js?v=west29';
import {expoWestMarina} from './expo-west-marina.js';
import {guoyanTowers,whaleHalls} from '../data/exhibition-quay.js';
import {coralFrontage,terminalEnvelope} from './harbor-frontages.js?v=whales20';
import {waterfrontWalks} from './waterfront-walks.js?v=stream5';
import {libraryPlaza} from './library-plaza.js?v=arcades23';
import {surfaceTexture} from './daylight.js';
import streets from '../data/route-streets.js';
import survey from '../data/preview-landmarks.js';
import {archFrame} from './heart-arch-frame.js?v=xinde21';
import {heartBridgeLevel} from './heart-bridge.js?v=eastarch21';
import {terraceHeight,westLakeTerrace} from './west-lake-terrace.js?v=lakewalls21';
import {buildRouteDecks} from './route-decks.js?v=west29';
import {whaleWalkEdge} from './whale-trackside.js';
import {penglaiMargins,penglaiShelters} from './penglai-walk.js?v=c13';
import {dayiParkTrees,lovePierViaduct,lovePierPlatforms} from './love-pier-viaduct.js?v=quay21';
import {lakeBankWalk} from './lake-bank-walk.js?v=rivergrove16';
import {lakeRelief} from './lake-relief.js?v=doors6c';
import {boaiStreet,northDashunSignal} from './boai-walk.js?v=metro27';
import {stationSquare} from './aozihdi-street.js?v=rim4';
import {r13Detail} from './heart-r13-detail.js?v=rim4';
import {streetLife} from './heart-street-life.js?v=heart27b';
import {lakeFringe} from './heart-lake-fringe.js?v=heart27b';
import {parkCanopy} from './heart-park-canopy.js?v=central27b';
import {visionDetail} from './heart-vision-detail.js?v=heart27b';
import {banksDetail} from './heart-banks-detail.js?v=heart27';
import {lakesDetail} from './heart-lakes-detail.js?v=heart27';
import {heartRiverStreet,heartPalmRow,parkShowcase} from './heart-river-street.js?v=lakewalls21';
import {restroomShellKeys} from './panhua-restroom.js?v=lakewalls21';
import {westLakeShore} from './west-lake-shore.js?v=bridgeview21';
import {panhuaBridges} from './panhua-bridges.js?v=shennong21';
import {panhuaQuay} from './panhua-quay.js?v=lakewalls21';
import {chenggongFrontage,steelTowerKey} from './chenggong-frontage.js?v=west31b';
import {hedongLanding} from './hedong-landing.js';
import {c6RoofKeys} from './chenggong-c6.js?v=wharf24';
import {chenggongSouth,chenggongSouthFootprints} from './chenggong-south.js?v=west31b';
import {linhaiFootprints,linhaiStreet} from './linhai-street.js?v=pier';
import {binhaiStopFootprint} from './binhai-harbor-stop.js';
import {guyuanCorner,guyuanRearKey} from './guyuan-corner.js';
import {sanduoStationFootprint,sanduoStationShell} from './sanduo-station-shell.js';
import {gymShopfront} from './gym-shopfront.js';
import {gymMedianTree} from './gym-approach-ground.js';
import {decathlonForecourt,retailBuildingKeys,retailMedianPalm} from './decathlon-forecourt.js';
import {drawVisionBridge} from './vision-bridge.js?v=heart27b';
import {tongmengQuay,bankEnclosures} from './tongmeng-quay.js?v=hexi21';
import {xintianCornerScreen} from './xintian-corner.js';
import {kaixuanLinkStructures,kaixuanRoofKeys} from './kaixuan-link-scene.js';
import {shidaiSouthTwoControl} from './shidai-west-frontage.js';
import {dreamTimesStructures} from './dream-times-walk.js?v=run-mall';
import {shihjiaStreetDetails} from './shihjia-zhongshan-scene.js?v=h39b';
import {harborDoorModels} from './harbor-doorways.js?v=concourse27e';
import {heartDoorModels,antaiFootprint} from './heart-doorways.js?v=court9a';
import {parkDoorModels} from './wang-park-doors.js?v=jamb9b';
import {wangParkGallery,parkGalleryKey} from './wang-park-frontage.js';
import {oppositeFrontage} from './shihjia-opposite-frontage.js';
import {zhengqinParkingEdge} from './zhengqin-school-corner.js';
import {shihjiaSchool,shihjiaSchoolFootprints} from './shihjia-school.js';
import {literatureForecourt} from './literature-forecourt.js';
import {changshengParkEdge} from './changsheng-park-edge.js?v=corner-1';
import {southwestFeatures} from './park-corner.js?v=corner-1';
import {palmRows} from './r9-park-features.js';
import {westernArcades} from './zhongshan-west-block.js?v=west-5';
import {zhongshanShopHouses} from './zhongshan-shop-houses.js';

// Plans and alignments come from the named OSM ways. Elevations, finishes,
// pier spacing and architectural profiles are visual interpretations in metres.
export const restoredFootprints=new Set(Object.values(survey.features).map(({line})=>line[0].map(Math.round).join()));
// First vertex used by the legacy rounded ring assembled for the ten-stop walk.
restoredFootprints.add("758,263");
restoredFootprints.add(serviceWallKey);
restoredFootprints.add(minshengTowerKey);
restoredFootprints.add(steelTowerKey);
restoredFootprints.add(parkGalleryKey);
for(const key of retailBuildingKeys)restoredFootprints.add(key);
for(const key of shihjiaSchoolFootprints)restoredFootprints.add(key);
for(const key of [...c6RoofKeys,...c7Canopies,...c8Roofs,officeKey])restoredFootprints.add(key);
for(const key of kaixuanRoofKeys)restoredFootprints.add(key);
for(const id of chenggongSouthFootprints)restoredFootprints.add(id);
restoredFootprints.add(binhaiStopFootprint);
restoredFootprints.add(guyuanRearKey);
restoredFootprints.add(sanduoStationFootprint);
restoredFootprints.add(haibianArcadeKey);
for(const id of zhongshanBlocks)restoredFootprints.add(id);
for(const id of guoyanTowers)restoredFootprints.add(id);
for(const ring of whaleHalls)restoredFootprints.add(ring[0].map(Math.round).join());
// The rounded walking-blocks extract rounds Whale Hall 02's 188.50 m
// corner down. Its full nine-corner footprint matches the native wedge.
restoredFootprints.add('188,-593');
for(const ring of lovePierPlatforms)restoredFootprints.add(ring[0].map(Math.round).join());
// P3492–3508. The inferred walking-infill outline crossed the yellow
// divider. The 2025-11 walking sequence shows open asphalt and a hedge
// here. The port building behind it has a separate, retained footprint.
restoredFootprints.add('-951,-1109');
restoredFootprints.add('-92,-992'); // Suspended gallery above the pier, not ground-floor retail.
for(const ring of penglaiShelters)restoredFootprints.add(ring[0].map(Math.round).join());
restoredFootprints.add(antaiFootprint);
restoredFootprints.add(parkShowcase[0].map(Math.round).join());
for(const key of restroomShellKeys)restoredFootprints.add(key);
for(const key of bankEnclosures)restoredFootprints.add(key);
for(const id of o1ShelterKeys)restoredFootprints.add(id);
for(const id of linhaiFootprints)restoredFootprints.add(id);
restoredFootprints.add('-1539,-1305'); // Open fuel canopy, not a full-height infill block.
export function routeLandmarks(parent,points,precinctOnly=false,hasR9Model=false,harbor=false,centralDetails=[],sharedPaving) {
  const box=new THREE.BoxGeometry(),round=new THREE.CylinderGeometry(1,1,1,10);
  const material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  const batches=new Map(),groups=new Map(),dummy=new THREE.Object3D(),axis=new THREE.Vector3(0,1,0);
  const nearby=new Set();
  const key=(x,z)=>Math.floor(x/100)+','+Math.floor(z/100);
  for(const p of points){for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)nearby.add(key(p.x+100*dx,p.z+100*dz));}
  function group(x,z){const id=key(x,z);if(!groups.has(id)){
    const g=new THREE.Group();const [a,b]=id.split(',').map(Number);g.userData.center=[100*a+50,100*b+50];parent.add(g);groups.set(id,g);
  }return groups.get(id);}
  // Keep the exterior landmarks mounted during entry. Only batch the solid
  // stand-ins at the R13 shafts separately, so a live visit can open them.
  let placeholder;
  function stub(draw){
    placeholder='R13';
    try{draw();}finally{placeholder=null;}
  }
  function put(shape,x,y,z,w,h,d,color,q){
    if(!nearby.has(key(x,z)))return;
    const g=group(x,z),id=g.id+'-'+shape.id+(placeholder||'');
    if(!batches.has(id))batches.set(id,{g,shape,rows:[],placeholder});
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.quaternion.copy(q);dummy.updateMatrix();
    batches.get(id).rows.push([dummy.matrix.clone(),color]);
  }
  const P=(p,y=0)=>new THREE.Vector3(p[0],y,p[1]);
  function beam(a,b,r,color,width=r){
    const d=b.clone().sub(a),length=d.length();if(length<.01)return;
    const c=a.clone().lerp(b,.5),q=new THREE.Quaternion().setFromUnitVectors(axis,d.normalize());
    put(round,c.x,c.y,c.z,r,length,width,color,q);
  }
  function panel(a,b,y,height,depth,ink){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    put(box,(a[0]+b[0])/2,y,(a[1]+b[1])/2,depth,height,len+.03,ink,new THREE.Quaternion().setFromAxisAngle(axis,Math.atan2(dx,dz)));
  }
  function slab(line,y,ink,profile=()=>0,holes=[]){
    if(!line.some(p=>nearby.has(key(...p))))return;
    const points=line.slice(0,-1),ring=path=>path.map(p=>new THREE.Vector2(...p));
    const tri=THREE.ShapeUtils.triangulateShape(ring(points),holes.map(ring));
    for(const hole of holes)points.push(...hole);
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(p=>[p[0],y+profile(p),p[1]]),3));
    geometry.setIndex(tri.flat());geometry.computeVertexNormals();
    const roof=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:new THREE.Color(ink).convertSRGBToLinear(),side:THREE.DoubleSide}));group(...points[0]).add(roof);
  }
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const foliage=surfaceTexture('tree.png');
  const leaves=new THREE.SpriteMaterial({map:foliage,transparent:true,alphaTest:.18,depthWrite:false});
  let crownGeometry;
  function tree(x,z,scale=1,width=1,ground=0,trunkAnchor=.5,crown=false){
    if(!nearby.has(key(x,z)))return;
    const height=(6.6+Math.abs(Math.round(x+z))%3)*scale;
    const tree=new THREE.Sprite(leaves);
    if(crown){
      // The lower 44% contains the second, photographed trunk. Clip
      // the UVs on one shared quad, keeping all other tree sprites intact.
      if(!crownGeometry){
        crownGeometry=tree.geometry.clone();
        const uv=crownGeometry.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setY(i,.44+.56*uv.getY(i));
      }
      tree.geometry=crownGeometry;
    }
    const h=crown?height*.56:height;
    tree.center.x=trunkAnchor;tree.position.set(x,ground+h/2,z);
    tree.scale.set(height*.87*width,h,1);group(x,z).add(tree);
  }
  shihjiaSchool({nearby,key,group,panel,beam,P,slab});
  if(!precinctOnly){
    sanduoStationShell({nearby,key,panel,beam,P});
    gymShopfront({nearby,key,group,panel});
    libraryTurn({nearby,key,group,panel,beam,P,tree});
    starPromenade({harbor,nearby,key,group,panel,beam,P,tree,slab});
    if(nearby.has(key(312,-192)))terminalBend({panel,beam,P,tree});
    literatureForecourt({nearby,key,group});
    zhongshanShopHouses({nearby,key,group});
    westernArcades({nearby,key,group,panel,beam,tree,P});
    changshengParkEdge({nearby,key,panel,tree});
    southwestFeatures({nearby,key,group,tree,panel,beam,P});
    portStreetFurniture({nearby,key,panel,beam,tree,P});
    centralStreetEdges({nearby,key,panel,beam,tree,P,group});
    if(nearby.has(key(728,-1722))){
      const front=streets.buildings.find(([,r])=>r[0].map(Math.round).join()===minshengTowerKey);
      if(front)minshengCornerTower(front[1],{panel,beam,slab,P,tree,mix,group});
    }
    boulevardObjects({nearby,key,panel,beam,tree,P,group,slab});
    terminalC9Frontage({nearby,key,panel,beam,P,tree,slab});
    if(nearby.has(key(370,-163)))c9LobbyFront({panel,beam,P,slab,tree,group});
    haibianArcade({nearby,key,panel,slab});
    decathlonForecourt({nearby,key,group,panel,slab,beam,P,tree});
    kaixuanLinkStructures({nearby,key,group,panel,beam,P,tree,slab});
    dreamTimesStructures({nearby,key,group,panel,beam,P,tree});
    if(nearby.has(key(696,-22))){
      // Xinguang spur: paired low hedges, paved breaks and white pole lights.
      // Exclude the 2011 worksite and parked cars from the fixed scenery.
      for(const side of [-1,1]){
        const p=x=>[x,-21.7+.465*(x-695.3)+side*2.22];
        for(const [x,z] of [[700,715],[718,739]]){
          panel(p(x),p(z),.14,.18,.85,0x948f83);
          panel(p(x),p(z),.41,.46,.8,0x506727);
          panel(p(x),p(z),.61,.095,.84,0x788738);
        }
        if(side===-1)for(const x of [702,721,738]){
          const foot=p(x);
          beam(P(foot,.12),P(foot,3.42),.053,0xd5dbd9);
          for(const k of [-1,1])beam(P(foot,3.29),P([foot[0]+k*.32,foot[1]],3.72),.033,0xd6d9d7);
          beam(P(foot,3.7),P(foot,3.81),.34,0xf2f0da);
        }
      }
    }
    if(nearby.has(key(1110,-127)))northFrontage({group,panel,beam,P,tree});
    shihjiaStreetDetails({nearby,key,group,panel,tree});
    wangParkGallery({nearby,key,slab,panel,beam,P});
    harborDoorModels({nearby,key,panel,group,beam,P});
    parkDoorModels({nearby,key,panel,group,beam,tree,P,slab});
    oppositeFrontage({nearby,key,group,slab,panel,beam,P,tree});
    if(nearby.has(key(1976,644)))zhengqinParkingEdge({panel,beam,P});
    populateRoute();
    drawKaohsiungTrafficDeck({nearby,key,group,beam,panel,P});
    westLakeTerrace({key,nearby,panel,slab,group,beam,P});
    chenggongFrontage({key,nearby,group,slab,panel,beam,P,tree});
    hedongLanding({key,nearby,slab,panel,beam,P,tree});
    chenggongSouth({key,nearby,group,slab,panel,beam,P,tree});
    expoWestMarina({key,nearby,group,slab,panel,beam,P,tree});
    buildRouteDecks({harbor,nearby,key,group,beam,panel,P});
    whaleWalkEdge({key,nearby,beam,panel,P,tree,group});
    penglaiMargins({key,nearby,panel,tree,group,beam,P,slab});
    if(nearby.has(key(-960,-1120)))promenadeFront({panel,tree,beam,P});
    if(nearby.has(key(-1256,-946)))portFront({harbor,panel,beam,P,tree,slab});
    shoreFrontage({nearby,key,panel,beam,P,tree,slab});
    westTramObjects({nearby,key,panel,beam,P,tree,group});
    exhibitionEdge({nearby,key,panel,beam,P,tree});
    greenwayObjects({nearby,key,panel,beam,P,tree,slab});
    if(hasR9Model){
      const kit={nearby,key,group,panel,beam,P,tree,slab};
      for(const draw of centralDetails)draw(kit);
    }
    if(harbor){
      const kit={nearby,key,group,panel,beam,P,tree,slab};
      southDetails(kit);
      ferryFinishObjects(kit);
      quayLinkObjects(kit);
      starEdgeObjects(kit);
      bayStreetsObjects(kit);
      startStreetsObjects(kit);
      shidaiBlocks(kit);
      c5West(kit);
      o1Outside(kit);
      hamasenBlocks(kit);
      pierBlocks(kit);
      musicBlocks(kit);
      terminalBlocks(kit);
      asiaBlocks(kit);
      dreamEast(kit);
      c6Crossroads(kit);
      bankApartments(kit);
      bayDetails(kit);
      quayDetails(kit);
      westDetails(kit);
    }
    shidaiObjects({nearby,key,group,tree,beam,panel,P});
    bridgeDetails({nearby,key,group,tree,beam,panel,P,slab});
    hamasenFrontage({nearby,key,panel,beam,P,tree,group});
    if(nearby.has(key(-1855,-1004)))fishFront({panel,beam,P,tree,slab});
    lovePierViaduct({nearby,key,group,beam,panel,P,slab});
    dayiParkTrees({nearby,key,tree,beam,P});
    if(points.some(p=>p.z < -4800 && p.x>1300)){
      const site={panel,beam,P,tree,slab,group,stub,eastExit:survey.features.r13East.line,westExit:survey.features.r13West.line};
      boaiStreet(site);
      stationSquare(site);
      const kit={nearby,key,group,panel,beam,P,tree,slab};
      r13Detail(kit);
      lakesDetail(kit);
      banksDetail(kit);
      streetLife(kit);
      lakeFringe(kit);
      parkCanopy(kit);
      visionDetail(kit);
    }
    if(nearby.has(key(1160,-4665)))lakeBankWalk({key,group,panel,beam,P,tree,slab});
    if(nearby.has(key(660,-4660)))panhuaQuay({key,group,panel,beam,P,tree,slab});
    if(nearby.has(key(84,-4366)))tongmengQuay({key,group,panel,beam,P,tree,slab});
    heartRiverStreet({nearby,key,group,panel,beam,P,slab,tree});
    heartDoorModels({nearby,key,group,panel,beam,P,slab,tree});
    westLakeShore({nearby,key,group,panel,beam,P,tree});
    if(nearby.has(key(1317,-4737)))lakeRelief({panel,beam,P,slab,tree});
    panhuaBridges({nearby,key,group,beam,panel,P,slab,tree,points});
    linhaiStreet({nearby,key,group,panel,beam,P,slab,tree});
    guyuanCorner({nearby,key,group,panel,beam,P,slab,tree});
    xintianCornerScreen({nearby,key,panel,beam,P});
  }
  function populateRoute(){
    const f=Object.fromEntries(Object.entries(survey.features).map(([k,v])=>[k,v.line]));
    function rail(a,b,h=1.06,base=.12){
      for(const y of [base+h,base+h*.52])beam(P(a,y),P(b,y),.044,0x758584);
      const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/3.8));
      for(let i=0;i<n;i++){const p=mix(a,b,i/n);beam(P(p,base),P(p,base+h),.053,0x727f7f);}
    }
    const swingHeight=1.03; // landing at the top of the quayside stairs
    slab(f.swingDeck,swingHeight,0xaeaaa0);
    drawVisionBridge({nearby,key,group,panel,beam,P});
    // Trees flanking the paved landing are off the surveyed walking lines.
    for(const [x,z,scale,h] of [[1337.7,-4729.3,.95,terraceHeight],[1351,-4724.4,.88,0]])tree(x,z,scale,1.12,h);
    if(nearby.has(key(...f.heartWalk[5])))archFrame(f.heartWalk,{group,beam,P,panel,tree,slab});
    for(let i=1;i<f.heartWalk.length;i++){
      const a=f.heartWalk[i-1],b=f.heartWalk[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      // Retain the detailed linework on the western approach.
      const westApproach=i>=f.heartWalk.length-4;
      const lateral=(p,s)=>[p[0]+s*dz/len,p[1]-s*dx/len];
      const edge=(p,end,s)=>{
        const prev=f.heartWalk[Math.max(0,end-1)],next=f.heartWalk[Math.min(f.heartWalk.length-1,end+1)];
        const l=Math.hypot(next[0]-prev[0],next[1]-prev[1]);
        return [p[0]+s*(next[1]-prev[1])/l,p[1]-s*(next[0]-prev[0])/l];
      };
      const left=edge(a,i-1,-2.25),right=edge(a,i-1,2.25);
      const ring=[left,right,edge(b,i,2.25),edge(b,i,-2.25),left];
      const level=t=>heartBridgeLevel(i,t);
      slab(ring,.132,westApproach?0x555755:0x555655,p=>(p===left||p===right)?level(0):level(1));
      const deckPoint=(t,s,h)=>P(lateral(mix(a,b,t),s),h+level(t));
      if(westApproach){
        for(const sign of [-1,1])for(let j=0;j<6;j++){
          const stripe=t=>lateral(mix(a,b,t),sign*.51*Math.sin((i+t)*1.6));
          const t=j/6,u=(j+1)/6;
          beam(P(stripe(t),level(t)+.143),P(stripe(u),level(u)+.143),.046,0xd5d1c8);
        }
      }
      if(i===f.heartWalk.length-1)continue; // stone cheeks in archFrame
      for(const s of [-1,1]){
        for(const h of [.38,.61,.84,1.19]){
          const offset=s*(1.96+(h-.13)*.19);
          beam(deckPoint(0,offset,h),deckPoint(1,offset,h),h>1?.064:.032,0xe6e8e1);
        }
        for(let j=0;j<Math.ceil(len/2.2);j++){
          const t=j/Math.ceil(len/2.2);
          beam(deckPoint(t,s*1.96,.14),deckPoint(Math.min(1,t+.38/len),s*2.13,1.19),.079,0xdfdfda);
        }
      }
    }
    const [tip,pivot,tail]=f.swingPath;
    // The bridge pivots at its wider lookout. Both fans terminate at one
    // mast, and the guardrails follow the curved sides of the mapped deck.
    if(nearby.has(key(...pivot))){
      const head=P(pivot,22),along=P(tail).sub(P(tip)).normalize();
      for(const side of [-1,1]){
        const across=[along.z*side,-along.x*side];
        beam(P([pivot[0]+across[0]*3.8,pivot[1]+across[1]*3.8],swingHeight),head,.34,0xe5e8df);
        for(const end of [tip,tail])for(let i=1;i<=7;i++){
          const p=mix(pivot,end,i/7);p[0]+=across[0]*2.3;p[1]+=across[1]*2.3;
          beam(head,P(p,swingHeight+.87),.044,0xbdc9ca);
        }
      }
      // The 80 m canopy rises over the central outlook and contracts into
      // two slender edge ribbons toward the approaches.
      const canopyPositions=[],indices=[],alongM=(t,side)=>[pivot[0]+along.x*t+along.z*side,pivot[1]+along.z*t-along.x*side];
      for(let i=0;i<=40;i++){
        const t=-40+2*i,crest=Math.pow(Math.cos(t*Math.PI/80),2);
        for(let j=0;j<5;j++){
          const u=j*.25,offset=(2*u-1)*(.23+4.55*crest)+3.4*Math.sin(t*Math.PI/80);
          const p=alongM(t,offset),h=swingHeight+1.45+4.8*crest+1.3*crest*Math.sin(Math.PI*u);
          canopyPositions.push(p[0],h,p[1]);
          if(i&&j){const n=i*5+j;indices.push(n-6,n-5,n,n-6,n,n-1);}
        }
      }
      const shell=new THREE.BufferGeometry();shell.setAttribute('position',new THREE.Float32BufferAttribute(canopyPositions,3));
      shell.setIndex(indices);shell.computeVertexNormals();
      group(...pivot).add(new THREE.Mesh(shell,new THREE.MeshLambertMaterial({color:0xebe9e0,side:THREE.DoubleSide})));
      const deck=f.swingDeck;
      for(let j=1;j<deck.length;j++){
        const a=deck[j-1],b=deck[j],dx=b[0]-a[0],dz=b[1]-a[1];
        if(Math.abs(dx*along.x+dz*along.z)<.55*Math.hypot(dx,dz))continue;
        rail(a,b,1.02,swingHeight);panel(a,b,swingHeight-.54,1.08,.28,0xdde2dd);
      }
    }
    if(f.library.some(p=>nearby.has(key(...p))))libraryPlaza(f.library,{panel,beam,slab,P,mix,group,tree});
    const facade={panel,beam,slab,P,mix};
    waterfrontBuildings({...facade,nearby,key,group,tree});
    whaleAprons({...facade,nearby,key,group,tree});
    if(nearby.has(key(-71,-978))){
      const [,gallery]=portBlocks.buildings.find(([,r])=>r[0][0]===-92&&r[0][1]===-992);
      const rim=[...gallery,gallery[0]];
      slab(rim,4.7,0xb8c0bd);
      slab(rim,13.6,0xe6e4dd);
      for(let i=1;i<rim.length;i++){
        const a=rim[i-1],b=rim[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.22);
        panel(a,b,9.15,8.9,.17,0xd9ddd9);
        panel(a,b,8.24,1.72,.21,0x536875);
        for(let j=0;j<n;j++){
          const p=mix(a,b,j/n);
          beam(P(p,4.71),P(p,13.59),.16,0xf7f6ef);
        }
        for(const y of [4.82,7.32,9.21,13.5])panel(a,b,y,.16,.42,0xeceee9);
      }
      for(const [x,z] of [[-81,-991.9],[-69,-995],[-58,-1000],[-48,-1007],[-41,-1014]]){
        const p=[x,z];
        beam(P(p,.05),P(p,.58),.8,0x8a8c86);
        beam(P(p,.58),P(p,2),.42,0xe8e8df);
        for(const side of [-1,1])beam(P(p,1.67),P([x+side*2.32,z-side*1.38],4.8),.31,0xf8f8f0);
      }
      // Plaza outside the two rails. No temporary canopy or movable sign.
      for(const [x,z,s] of [[-80,-984,.93],[-69,-988,.84],[-60,-992,1.03],[-83,-971,.93],
        [-56,-977,.71],[-78,-954,1.12],[-55,-962,.89],[-43,-944,.94]]){
        tree(x,z,s,1.05);
        panel([x-1.23,z],[x+1.23,z],.09,.09,2.26,0x787957);
        for(const side of [-1,1])beam(P([x+side*.87,z+.36],.14),P([x,z],2.26),.037,0x967350);
      }
    }
    if(nearby.has(key(-129,-777)))musicQuay({P,panel,beam,tree});
    if(nearby.has(key(-251,-814))){
      const wall=streets.buildings.find(([,r])=>r[0].map(Math.round).join()===serviceWallKey);
      if(wall)quayWall(wall[1],facade);
    }
    if(nearby.has(key(-420,-830)))dayiQuay({P,panel,beam,tree,group});
    if(nearby.has(key(-700,-990)))pierWarehouses({P,panel,beam,slab,group,tree,swingHeight});
    if(f.coral.some(p=>nearby.has(key(...p))))coralFrontage(f.coral,facade);
    if(f.terminal.some(p=>nearby.has(key(...p))))terminalEnvelope(f.terminal,facade,streets.roads,points);
    for(const id of ['music','centralMrt']){
      if(id==='centralMrt'&&hasR9Model)continue; // Same surveyed outline, modelled by r9-exit.
      const line=f[id];if(!line.some(p=>nearby.has(key(...p))))continue;
      const xs=line.map(p=>p[0]),min=Math.min(...xs),span=Math.max(1,Math.max(...xs)-min);
      const height=p=>{
        const t=(p[0]-min)/span;
        if(id==='music')return hallHeight(p);
        return id==='centralMrt'?5.6+4.2*Math.sin(t*Math.PI):3.6;
      };
      slab(line,0,0xedede6,height);
      if(id==='music')waveTowers(line,{group,beam});
      for(let j=1;j<line.length;j++){
        const a=line[j-1],b=line[j],len=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.ceil(len/3.4));
        if(id==='music'&&j>=8&&j<=28){
          // Keep the folded footprint around the exhibition hall.
          const h=height(mix(a,b,.5));
          panel(a,b,h/2,h,.23,0x596671);
          panel(a,b,2.2,4.26,.31,0x293d46);
          for(let y=.56;y<4.2;y+=.42)panel(a,b,y,.074,.42,0x859092);
          for(let k=0;k<n;k++){
            const p=mix(a,b,k/n),q=mix(a,b,(k+1)/n);
            beam(P(p,.18),P(q,4.6),.23,0x87959c);
            beam(P(q,4.6),P(p,h),.18,0xa9b5bb);
          }
          for(let y=4.5;y<h;y+=1.16)panel(a,b,y,.12,.34,0x9ca8ab);
          continue;
        }
        if(id==='music'&&j>=29&&j<=38){
          musicScreen(a,b,height,facade,j===35);continue;
        }
        for(let i=0;i<n;i++){const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n),h=height(mix(p,q,.5));
          if(id==='centralMrt'){
            // The west-facing mouth of exit 2 has clear steps and
            // straight posts. The canopy braces stop at the side walls.
            if(i%2===0)beam(P(p),P(q,h),.105,id==='centralMrt'?0xdeac35:0x879a93);
            panel(p,q,h-.14,.28,.32,0xd4d9d2);
          }else{
            panel(p,q,h/2,h,.18,0xd8dad9);
            panel(p,q,2.25,4,.30,0x506a72);beam(P(p,.25),P(q,4.5),.095,0xc9ceca);
            panel(p,q,h-.38,.65,.54,0xecece8);
            for(let y=5;y<h-1;y+=2.65)panel(p,q,y,.21,.38,0x657b84);
          }
        }
      }
    }
    if(!hasR9Model)slab(f.fountain,.10,0x638e90); // Dry plaza in the R9 film, same perimeter.
    for(const [kind,line] of survey.edges)if(kind==='railing')for(let i=1;i<line.length;i++)if(nearby.has(key(...line[i])))rail(line[i-1],line[i]);
    for(const [kind,anchor] of streets.fixtures){
      // Traffic control node in the Longxin junction, not a pole in the zebra.
      // Keep the signal facing the approach from the west curb.
      const p=kind==='signal'&&anchor[0]===1209.6&&anchor[1]===-4600.5?[1205.2,-4601.4]:anchor;
      const [x,z]=p;if(!nearby.has(key(x,z)))continue;
      if(kind==='signal'&&(northDashunSignal(p)||yongtaiSignal(p)||westSignal(p)||linhaiSignal(p)||isShizhongJunctionSignal(p)||bridgeSignalApproach(p)||xinguangSignalControl(p)||shidaiSouthTwoControl(p)))continue; // Curbside mast assemblies.
      if(kind==='tree'){tree(x,z);continue;}
      if(kind==='lamp'||kind==='signal'){
        const top=kind==='signal'?3.8:6.3;
        beam(P(p,.12),P(p,top),.073,0x727b78);
        if(kind==='lamp')beam(P(p,top),P([x+.7,z],top+.08),.092,0xa9aaa0);
        else put(box,x,top,z,.31,.82,.22,0x38433c,new THREE.Quaternion());
      }
      // A mapped bench does not establish opening hours or access conditions.
      if(kind==='bench'){
        put(box,x,.45,z,1.5,.12,.45,0x8a7765,new THREE.Quaternion());
        for(const d of [-.52,.52])beam(P([x+d,z],.06),P([x+d,z],.43),.06,0x6f7974);
      }
    }
    for(const line of streets.rows){
      // This old median row overlaps C24's reverse platform. Its eastern
      // continuation is planted beyond the cabinets in c24-platforms.
      if(line[0][0]===1386.3&&line[0][1]===-5120)continue;
      if(heartPalmRow(line)||(hasR9Model&&palmRows.includes(line)))continue;
      const libraryRow=isLibraryFrontageRow(line[0]),xinguangRow=xinguangTreeRow(line[0]);
      let next=0;
      for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
        while(next<len){
          let p=mix(a,b,next/len);
          if(libraryRow)p=libraryTreePosition(line[0],p);
          if(xinguangRow)p=xinguangTreePosition(xinguangRow,p);
          if(!retailMedianPalm(line[0],p))tree(...gymMedianTree(line[0],p));
          next+=8.5;
        }next-=len;}
    }
    // Sampled street photographs show these short planted stretches.
    // Offsets and spacing describe the view, not individual surveyed trees.
    const plantedViews=[
      [22.5983711,120.3139651,233.8,'avenue',-8,22],
      [22.605653,120.3024683,250.8,'avenue',-10,35],
      [22.6092312,120.3025234,250.4,'avenue',8,34],
      [22.6239228,120.2918809,252.1,'avenue',6.5,27],
      [22.6238832,120.2987095,153,'garden',-5,38],
      [22.6238832,120.2987095,153,'garden',9,33]
    ];
    for(const [lat,lon,bearing,kind,right,length] of plantedViews){
      const cx=(lon-120.29)*102820,cz=(22.61-lat)*110750,a=bearing*Math.PI/180;
      if(!nearby.has(key(cx,cz)))continue;
      const site=(r,d)=>[cx+r*Math.cos(a)+d*Math.sin(a),cz+r*Math.sin(a)-d*Math.cos(a)];
      for(let d=-8;d<=length;d+=kind==='park'?6.5:9){
        const p=site(right,d);
        if(kind==='garden'){
          tree(...p,.68);tree(...site(right*1.7,d+3),1.18);tree(...site(right*2.7,d+7),1.32);
          for(let j=0;j<4;j++)tree(...site(right*.75+Math.sin(j+d),d+j*1.7),.24+.055*j);
        }else tree(...p);
        if(kind==='park')tree(...site(right+2.7,d+4));
      }
    }
  }
  if(!precinctOnly)corridorDetails({nearby,key,group,points,beam,panel,slab,P,tree});
  cityStreetDetails({nearby,key,panel,beam,tree,P});
  drawBridgeSignalCorners({nearby,key,panel,beam,P,group});
  const releaseWalks=waterfrontWalks({nearby,key,group,panel,beam,P,tree,sharedPaving});
  const color=new THREE.Color();
  for(const {g,shape,rows,placeholder} of batches.values()){
    const mesh=new THREE.InstancedMesh(shape,material,rows.length);
    if(placeholder)mesh.userData.metroPlaceholder=placeholder;
    rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c).convertSRGBToLinear());});mesh.frustumCulled=false;g.add(mesh);
  }
  batches.clear();
  // Roofs, piers and railings can extend well beyond their batching cell.
  // Measure each instance once; this version of Three uses shared bounds for
  // the underlying box/cylinder geometry, not all its placed instances.
  for(const g of groups.values()){
    g.userData.bounds=fixedModelBounds(g);
  }
  return {update(p,warm){
    for(const g of groups.values()){
      const d=g.userData.bounds.distanceToPoint(p);
      g.visible=d<(g.visible?385:350);
      if(!g.visible&&d<415)warm?.queue(g);
    }
  },dispose(){
    releaseWalks();
    for(const g of groups.values()){
      parent.remove(g);g.traverse(o=>{if(o.isInstancedMesh)o.dispose?.();else if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
    }
    crownGeometry?.dispose();foliage.dispose();leaves.dispose();box.dispose();round.dispose();material.dispose();
  }};
}
