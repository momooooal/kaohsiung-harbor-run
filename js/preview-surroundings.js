import {quayTankKey} from './chenggong-greenway.js?v=west31b';
import {isEastSpan} from './east-lake.js';
import {whaleHalls,marinaWater,quayEdge,guoyanTowers} from '../data/exhibition-quay.js';
import {minshengTowerKey} from './minsheng-park-corner.js';
import {serviceWallKey} from './wave-towers.js';
import {innerMarinaWater} from '../data/expo-west-marina.js';
import {stationFootprints} from '../data/station-exits.js';
import {zhongshanBlocks,zhongshanInfill} from './zhongshan-boulevard.js?v=lingya16';
import {terminalRoofKeys,haibianArcadeKey} from './terminal-c9-frontage.js';
import {centralCanopies} from './metro-streets.js?v=metro27c';
import {sanduoStationFootprint} from './sanduo-station-shell.js';
import {binhaiStopFootprint} from './binhai-harbor-stop.js';
import {binhaiStreetShell} from './binhai-east-frontage.js';
import {citySkyline} from './city-skyline.js?v=shade31';
import {retailBuildingKeys} from './decathlon-forecourt.js';
import {longxinRiverChannel} from './longxin-river-channel.js?v=stream7';
import {visionRiverChannel} from './vision-river-channel.js?v=stream7';
import {bankEnclosures} from './tongmeng-quay.js?v=hexi21';
import {shihjiaTowerKey} from './shihjia-alignment.js';
import {parkGalleryKey} from './wang-park-frontage.js';
import {shihjiaSchoolFootprints} from './shihjia-school.js';
import {kaixuanRoofKeys} from './kaixuan-link-scene.js';
import {steelTowerKey} from './chenggong-frontage.js?v=stream9';
import {officeKey} from './exhibition-edge.js?v=curb25';
import {c7Canopies} from './west-tram.js?v=curb25';
import {c6RoofKeys} from './chenggong-c6.js?v=wharf24';
import {chenggongSouthFootprints} from './chenggong-south.js?v=west31b';
import {surfaceTexture} from './daylight.js';
import {streetFrontages} from './street-frontages.js?v=stream1';
import streets from '../data/route-streets.js';
import {bankKeys} from './c6-east-bank.js';
import {antaiFootprint} from './heart-doorways.js?v=court9a';
import {streetGround,uncoveredRoadRuns} from './street-ground.js?v=stream10';
import {theatreKey} from './r9-park-features.js';
import {addRouteArchitecture} from './route-architecture.js?v=stream5';
import {courtShells} from './heart-run-court.js?v=rim4';
import {boaiShells,dashunRearWing} from './boai-walk.js?v=xinde21';
import {aozihdiArcade,isAozihdiArcade} from './aozihdi-arcade.js';
import {hedongFrontage,hedongShophouse} from './hedong-shophouses.js';
import {isMinshengCornerFront,minshengCornerFront} from './minsheng-corner-front.js';
import {isLiteratureMuseum,literatureMuseum} from './literature-museum.js';
import {commercialCornerProfile,siweiProfile,siweiCorner,siweiNortheast} from './siwei-junction.js?v=west-5';
import {c8Roofs} from './star-promenade.js?v=quays27';
import {isStarPlace,starPlaceExterior} from './wufu-star-place.js';
import {edgeShell,pavilion} from './park-corner.js?v=corner-1';
import {tongmengProfile,tongmengBuilding} from './tongmeng-frontage.js';
import {undergroundBuildings} from './mapped-building.js';
import {footprintIndex} from './footprint-index.js';
import {penglaiShelters} from './penglai-walk.js';
import {lakeShore,lakeIsland} from '../data/central-park-lake.js';
import {westLakeWaterline} from './west-lake-lower-bank.js';
import {lovePierPlatforms} from './love-pier-viaduct.js?v=quay21';
import {parkShowcase} from './heart-river-street.js';
import {restroomShellKeys} from './panhua-restroom.js?v=lakewalls21';
import {linhaiFootprints} from './linhai-street.js?v=pier';
import survey from '../data/preview-landmarks.js';
import river from '../data/preview-river.js';
import context from '../data/preview-context.js';
import blocks from '../data/walking-blocks.js';

// The walking survey stores east/south metres around this geographic origin.
export function mappedSurroundings(project,scene,points,city,hasR9Model=false,harbor=false,paving){
 const origin=project([22.61,120.29]);
 const east=project([22.61,120.29+1/102820]).x-origin.x;
 const south=project([22.61-1/110750,120.29]).z-origin.z;
 const group=new THREE.Group();scene.add(group);
 const materials=[0xa89e8b,0xc7b8a9,0xc8c5b4,0x347d82,0x787d7b,0x739558,0x878c89].map((color,i)=>{
   const Surface=i===3?THREE.MeshBasicMaterial:THREE.MeshLambertMaterial;
   return new Surface({color:new THREE.Color(color).convertSRGBToLinear(),side:THREE.DoubleSide});
 });
 const grass=surfaceTexture('aerial_grass_rock.jpg');grass.wrapS=grass.wrapT=THREE.RepeatWrapping;grass.repeat.set(.19,.19);materials[5].map=grass;materials[5].color.setHex(0xc4ccac).convertSRGBToLinear();
 // Vary the water with the viewing angle and metre-scale ripples. It is drawn
 // only inside the mapped water polygons, underneath decks and quay walls.
 const portWater=harbor||hasR9Model;
 materials[3].customProgramCacheKey=()=>hasR9Model?'central-basin':harbor?'harbor-basin':'water';
 materials[3].onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 waterSite;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwaterSite=(modelMatrix*vec4(position,1.)).xyz;');
   shader.fragmentShader='varying vec3 waterSite;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 uv=waterSite.xz;float distanceToEye=distance(waterSite,cameraPosition);
     float atten=1.-smoothstep(8.,145.,distanceToEye);
     float ripple=.5+.5*sin(uv.x*2.7+uv.y*5.4+2.4*sin(uv.x*.62-uv.y*.83)+sin(uv.y*2.1));
     float grazing=pow(1.-abs(normalize(cameraPosition-waterSite).y),4.);
     diffuseColor.rgb=mix(vec3(.027,.083,.106),vec3(.145,.245,.29),.22+.73*grazing);
     diffuseColor.rgb+=vec3(.11,.14,.15)*(pow(ripple,6.)-.20)*atten;
     ${portWater?`
     // At eye level the fine wavelets disappear quickly. Break up long
     // views across the harbour with broad, antialiased sky reflections.
     vec2 wake=uv*vec2(1.15,1.38);
     float folds=sin(wake.y*2.4+wake.x+1.36*sin(wake.x*.51-wake.y*.34));
     float secondary=sin(wake.x*1.81-wake.y*3.87+sin(wake.y+2.6*folds));
     float bands=sin(wake.x*.96-wake.y*2.1+2.91*folds+secondary);
     float soft=1.-smoothstep(.11,2.8,length(fwidth(wake)));
     vec3 blue=mix(vec3(.024,.087,.102),vec3(.166,.303,.363),grazing);
     diffuseColor.rgb=mix(diffuseColor.rgb,blue,.85);
     diffuseColor.rgb+=soft*vec3(.021,.027,.032)*(bands+.47*folds+.69*secondary);
     diffuseColor.rgb+=vec3(.21,.219,.22)*soft*atten*smoothstep(.89,.998,ripple)*smoothstep(.1,.96,folds);
     `:''}
     ${hasR9Model?`
     // In the narrower Love River reach the two tree-lined banks temper
     // the sky reflection. Use the direction to the eye for its ripples,
     // rather than making the water a flat repeating strip at shallow angles.
     float reach=smoothstep(1060.,1260.,-uv.y)*(1.-smoothstep(1670.,1800.,-uv.y));
     vec2 across=normalize(cameraPosition.xz-uv+vec2(.0001));
     float sway=bands*0.37+folds*0.57+secondary*0.17;
     float along=dot(uv,vec2(-.23,-.97))+2.7*sway;
     float reflected=.5+.5*sin(along*.31+sin(along*.78)+sway*2.25);
     float horizon=pow(grazing,7.);
     float shade=reach*horizon*(.18+.51*reflected)*(.25+.75*abs(across.x));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.042,.123,.104),shade);
     diffuseColor.rgb+=vec3(.055,.065,.061)*reach*sway*(.29+.71*soft)*grazing;
     `:''}
   `);
 };
 const parking=surfaceTexture('asphalt_02.jpg');parking.wrapS=parking.wrapT=THREE.RepeatWrapping;parking.repeat.set(.18,.18);materials[6].map=parking;
 const skyline=citySkyline(scene,points,harbor);
 const riverChannel=longxinRiverChannel(scene,points,materials[3],materials[5]);
 const visionWater=visionRiverChannel(scene,points,materials[3],materials[5],riverChannel?.surface);
 const facade=document.createElement('canvas');facade.width=128;facade.height=96;
 const ink=facade.getContext('2d');ink.fillStyle='#d9d2bf';ink.fillRect(0,0,128,96);ink.fillStyle='#a8a598';ink.fillRect(0,84,128,10);
 for(const x of [12,70]){ink.fillStyle='#736f66';ink.fillRect(x,23,40,47);ink.fillStyle='#718b92';ink.fillRect(x+3,26,34,39);ink.fillStyle='#b6c3c2';ink.fillRect(x+18,26,3,39);ink.fillRect(x-2,69,44,3);}
 const windows=new THREE.CanvasTexture(facade);windows.wrapS=windows.wrapT=THREE.RepeatWrapping;windows.repeat.set(1/7,1/3.4);windows.encoding=THREE.sRGBEncoding;
 const walls=new THREE.MeshLambertMaterial({map:windows});
 const occupied=footprintIndex(city?.footprints??[]);
 // walkingCity builds each mapped subway canopy above its own footprint.
 // The fallback shop walls otherwise seal the staircase behind the nameplate.
 const covered=new Set(city ? stationFootprints : []);
 if(harbor){covered.add(quayTankKey);covered.add('1308,1104');}
 if(harbor)for(const k of bankKeys)covered.add(k);
 covered.add(sanduoStationFootprint);
 if(hasR9Model)for(const key of centralCanopies)covered.add(key);
 if(hasR9Model&&theatreKey)covered.add(theatreKey); // tiered outdoor seating in r9-garden
 for(const key of undergroundBuildings)covered.add(key);
 covered.add(shihjiaTowerKey);
  covered.add(parkGalleryKey);
 for(const key of shihjiaSchoolFootprints)covered.add(key);
 for(const key of kaixuanRoofKeys)covered.add(key);
 for(const key of terminalRoofKeys)covered.add(key);
 covered.add(haibianArcadeKey);
 for(const id of zhongshanBlocks)covered.add(id);
 covered.add(serviceWallKey);
 covered.add(minshengTowerKey);
 covered.add('-92,-992'); // Elevated gallery, also present in preview-context.
 covered.add(steelTowerKey);
 for(const key of retailBuildingKeys)covered.add(key);
 for(const key of [...c6RoofKeys,...c7Canopies,...c8Roofs,officeKey])covered.add(key);
 for(const id of chenggongSouthFootprints)covered.add(id);
 // The same two 173 m towers occur in rounded and sub-metre street layers.
 // Keep only the skyline geometry at every viewing distance.
 for(const key of [...guoyanTowers,'349,-993'])covered.add(key);
 for(const ring of whaleHalls)covered.add(ring[0].map(Math.round).join());
 for(const ring of lovePierPlatforms)covered.add(ring[0].map(Math.round).join());
 for(const ring of penglaiShelters)covered.add(ring[0].map(Math.round).join());
 covered.add(parkShowcase[0].map(Math.round).join());
 for(const key of restroomShellKeys)covered.add(key);
 if(points.some(p=>p.z < -4300&&p.x<170))for(const k of bankEnclosures)covered.add(k);
 const northBoai=points.some(p=>p.z < -4800 && p.x>1300);
 if(northBoai)covered.add(antaiFootprint);
 if(northBoai)for(const k of [...boaiShells,...courtShells])covered.add(k);
 covered.add(binhaiStopFootprint);
 for(const id of [...linhaiFootprints,'-1715,-1334'])covered.add(id);
 for(const {line} of Object.values(survey.features))covered.add(line[0].map(Math.round).join());
 const extra=[...(city?[]:blocks.buildings),...streets.buildings,...context.buildings,...survey.buildings].map(binhaiStreetShell).map(edgeShell).map(b=>northBoai?dashunRearWing(b):b).filter(([,ring])=>{
   return !covered.has(ring[0].map(Math.round).join())&&occupied.add(ring);
 });
 const sites=extra.map(([height,ring],i)=>({height,ring,style:i%3,corner:commercialCornerProfile(ring),tongmeng:tongmengProfile(ring),hedong:hedongFrontage(ring)}));
 sites.push({height:siweiProfile(siweiNortheast).height,ring:siweiNortheast,corner:siweiProfile(siweiNortheast)});
 const architecture=new THREE.Group();scene.add(architecture);
 const updateArchitecture=addRouteArchitecture(architecture,extra.filter(([,ring])=>!pavilion(ring)&&!isAozihdiArcade(ring)&&!isMinshengCornerFront(ring)&&!isLiteratureMuseum(ring)&&!commercialCornerProfile(ring)&&!isStarPlace(ring)&&!tongmengProfile(ring)&&!hedongFrontage(ring)),[{path:points.map(p=>[p.x,p.z])}],new Map(),false,true);
 const arcadeFinish=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 for(const ring of [...(city?[]:blocks.water),...context.water,...river.outer.map(westLakeWaterline)])sites.push({height:0,ring,style:3});
 // The scenic lake is an OSM multipolygon. Its island is dry land.
 sites.push({height:0,ring:lakeShore,holes:[lakeIsland],style:3});
 // Join the more detailed quay outline to the coarser harbour polygon on its wet side.
 // Extend the harbour fill to the same edge as the chained posts south of Hall 04.
 const [join,southEdge]=quayEdge.slice(-2);
 const shore=marinaWater.flatMap(p=>p[0]===join[0]&&p[1]===join[1]?
    [p,southEdge,[76.86,-398.98],[54,-410]]:[p]);
 sites.push({height:0,style:3,ring:shore});
 sites.push({height:0,style:3,ring:innerMarinaWater});
 for(const ring of [...context.green,...survey.green])sites.push({height:0,ring,style:5});
 const roads=streetGround(scene,points,harbor,hasR9Model,paving);
 const frontages=streetFrontages(group,points,zhongshanInfill);
 for(const [kind,ring] of streets.areas)sites.push({height:0,ring,style:kind==='water'?3:kind==='green'?5:6});
 for(const [width,source] of [...(city?[]:blocks.roads),...context.roads,...survey.roads])for(const line of isEastSpan(source)?[]:uncoveredRoadRuns(source)){
  const left=[],right=[];for(let i=0;i<line.length;i++){const prev=line[Math.max(0,i-1)],next=line[Math.min(line.length-1,i+1)],dx=next[0]-prev[0],dz=next[1]-prev[1],k=width/(2*(Math.hypot(dx,dz)||1)),[x,z]=line[i];left.push([x-dz*k,z+dx*k]);right.push([x+dz*k,z-dx*k]);}
  sites.push({height:0,style:4,ring:left.concat(right.reverse())});
 }
 function mesh(site){
  if(site.height&&isStarPlace(site.ring)){
    const object=new THREE.Mesh(starPlaceExterior(site.ring),arcadeFinish);
    object.name='五福圓環・大立A館';group.add(object);return object;
  }
  if(site.height&&isLiteratureMuseum(site.ring)){
    const object=new THREE.Mesh(literatureMuseum(site.ring,site.height),arcadeFinish);
    object.name='高雄文學館・民生二路39號';group.add(object);return object;
  }
  if(site.hedong){
    const object=new THREE.Mesh(hedongShophouse(site.ring,site.height,site.hedong),arcadeFinish);
    object.name='民生二路河東段南側騎樓';group.add(object);return object;
  }
  if(site.height&&isMinshengCornerFront(site.ring)){
    const object=new THREE.Mesh(minshengCornerFront(site.ring,site.height),arcadeFinish);
    object.name='民生二路與光復三街4巷轉角';group.add(object);return object;
  }
  if(site.tongmeng){
    const object=new THREE.Mesh(tongmengBuilding(site.ring,site.tongmeng),arcadeFinish);
    const titles={arched:'同盟三路退縮塔樓與拱窗門廳',glass:'同盟三路玻璃街角',hall:'同盟三路球館與前庭'};
    object.name=titles[site.tongmeng];
    group.add(object);return object;
  }
  if(site.corner){
    const object=new THREE.Mesh(siweiCorner(site.ring,site.corner),arcadeFinish);
    object.name=site.corner.name;group.add(object);return object;
  }
  if(site.height&&isAozihdiArcade(site.ring)){
    const object=new THREE.Mesh(aozihdiArcade(site.ring,site.height),arcadeFinish);
    object.name='博愛二路東側騎樓';group.add(object);return object;
  }
  const shape=new THREE.Shape(site.ring.map(([x,z])=>new THREE.Vector2(x*east,-z*south)));
  for(const hole of site.holes||[])shape.holes.push(new THREE.Path(hole.map(([x,z])=>new THREE.Vector2(x*east,-z*south))));
  const geometry=site.height?new THREE.ExtrudeGeometry(shape,{depth:site.height,bevelEnabled:false}):new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI/2);const object=new THREE.Mesh(geometry,site.height?[materials[site.style],walls]:materials[site.style]);object.position.copy(origin);
  // Use the mapped water above the legacy harbour fill (.012), below
  // crossings, the quay deck and bridge surfaces.
  object.position.y=site.height?0:site.style===3?.024:site.style===6?.027:site.style===5?.022:-.09;
  group.add(object);return object;
 }
 for(const site of sites){site.bounds=new THREE.Box2().setFromPoints(site.ring.map(([x,z])=>new THREE.Vector2(origin.x+x*east,origin.z+z*south)));}
 const wet=sites.filter(s=>s.style===3);
 function inRing(px,pz,ring){
   let inside=false;
   for(let i=0,j=ring.length-1;i<ring.length;j=i++){
     const [x,z]=ring[i],[xx,zz]=ring[j];
     if((z>pz)!==(zz>pz)&&px<(xx-x)*(pz-z)/(zz-z)+x)inside=!inside;
   }
   return inside;
 }
 let last=new THREE.Vector2(Infinity,Infinity);
 return {
  update(position,warm){skyline.update(position);roads.update(position,warm);frontages.update(position,warm);updateArchitecture(position.x,position.z);const point=new THREE.Vector2(position.x,position.z);if(last.distanceTo(point)<18)return;last=point;
   for(const site of sites){const d=site.bounds.distanceToPoint(point),range=site.corner||site.tongmeng?1100:305;if(d<range&&!site.object)site.object=mesh(site);if(d>range+45&&site.object){group.remove(site.object);site.object.geometry.dispose();site.object=null;}} },
  leavesBank(from,to){
    if(riverChannel?.offUpperWalk(to.x,to.z)&&!riverChannel.offUpperWalk(from.x,from.z))return true;
    const p=new THREE.Vector2(to.x,to.z);
    // Deck footprints and the mapped boardwalk are traversable above water.
    if(['visionDeck','boaiDeck','cityBridge','swingDeck'].some(k=>inRing(to.x,to.z,survey.features[k].line)))return false;
    const inWater=(x,z,s)=>inRing(x,z,s.ring)&&!s.holes?.some(hole=>inRing(x,z,hole));
    return wet.some(s=>s.bounds.containsPoint(p)&&inWater(to.x,to.z,s)&&!inWater(from.x,from.z,s));
  },
  buildings:group,
  riverChannel:visionWater?{cutTerrain(material){riverChannel?.cutTerrain(material);visionWater.cutTerrain(material);}}:riverChannel,
  dispose(){visionWater?.dispose();riverChannel?.dispose();skyline.dispose();parking.dispose();grass.dispose();roads.dispose();frontages.dispose();group.children.forEach(o=>o.geometry.dispose());architecture.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});scene.remove(architecture);arcadeFinish.dispose();windows.dispose();walls.dispose();materials.forEach(m=>m.dispose());scene.remove(group);}
 };
}
