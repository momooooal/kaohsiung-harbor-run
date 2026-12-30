import {mappedBuilding,mappedHeight,mappedColour,undergroundBuildings} from './mapped-building.js';
import {routeLandmarks} from './route-landmarks.js?v=stream5';
import {shihjiaTowerKey} from './shihjia-alignment.js';
import {shihjiaSchoolFootprints} from './shihjia-school.js';
import {isChenggongShopFace,chenggongApartmentHeight} from './chenggong-frontage.js';
import {gymFrontEdge} from './gym-shopfront.js';
import {coffeeWindow} from './coffee-window.js';
import {ferryStreet,detailedFerryBuildings} from './ferry-street.js?v=quay15';
import {binhaiStreetShell} from './binhai-east-frontage.js';
import {formerPlantFootprints} from '../data/shihjia-zhongshan-aprons.js';
import {walkingScenery} from './walking-scenery.js?v=stream5';
import {northBase} from './xinguang-north.js';
import {addRouteArchitecture} from './route-architecture.js?v=stream5';
import {dormitory,parkDoors} from './wang-park-doors.js?v=jamb9b';
import {walkingCorridors,streetShells} from './walking-corridors.js?v=stream1';
import infill from '../data/walking-infill.js';
import environment from '../data/walking-environment.js';
import legs from '../data/walking-legs.js';
import blocks from '../data/walking-blocks.js';
import {stops} from '../data/shared-route.js';
import {stationExits,stationFootprints} from '../data/station-exits.js';
import {o1StationExits} from './o1-outside.js?v=orange31';
import precincts from '../data/station-surroundings.js';
import {stationEntrance,stationApproach,clipStationGround,stationFinishes} from './station-entrance.js?v=orange31';
import {centralCanopies} from './metro-streets.js?v=metro27c';
import {sanduoStationFootprint} from './sanduo-station-shell.js';
import {surfaceTexture} from './daylight.js';
import {fixedModelBounds} from './fixed-model-bounds.js';
import {uncoveredRoadRuns} from './street-ground.js';

// Local east/south metre coordinates, derived from OSM. Floor counts without
// recorded heights use an indicative extrusion, not a surveyed facade.
export function walkingCity(start=0, contextOnly=false, replaced=shihjiaSchoolFootprints, routePoints=null,central=false,sharedPaving){
  if(central)replaced=new Set([...replaced,...centralCanopies,sanduoStationFootprint]);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0xc6dfe3);scene.fog=new THREE.Fog(0xc6dfe3,90,430);
  if(!contextOnly)scene.add(new THREE.HemisphereLight(0xfff5e9,0x9caca2,.79));
  const sun=new THREE.DirectionalLight(0xffe6c1,.92);sun.position.set(-40,70,24);scene.add(sun,sun.target);sun.visible=!contextOnly;sun.castShadow=true;sun.shadow.mapSize.set(768,768);
  Object.assign(sun.shadow.camera,{left:-56,right:56,top:56,bottom:-56,far:210});sun.shadow.bias=-.0013;sun.shadow.normalBias=.12;
  sun.shadow.camera.updateProjectionMatrix();
  let stationLayer;
  const stationCenter=stationExits.find(exit=>exit.id==='R7-1').center;
  const positions=[],colors=[],styles=[];let style=0;
  function tri(a,b,c,color){positions.push(...a,...b,...c);styles.push(style,style,style);for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)}
  const tint=n=>new THREE.Color(n).convertSRGBToLinear();
  const vert=(p,y)=>[p[0],y,p[1]];
  function ribbon(a,b,w,y,color){
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(!l)return;
    const x=-dz/l*w/2,z=dx/l*w/2;
    const p=[a[0]+x,y,a[1]+z],q=[a[0]-x,y,a[1]-z],r=[b[0]+x,y,b[1]+z],s=[b[0]-x,y,b[1]-z];
    tri(p,r,q,color);tri(q,r,s,color);
  }
  function polygon(points,h,color){
    const vs=points.map(p=>new THREE.Vector2(...p));
    for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(vs,[]))tri(vert(points[a],h),vert(points[b],h),vert(points[c],h),color);
  }
  const roof=tint(0xc4b9ac),facades=[0xb89f83,0xb9b6ab,0xc7b49c,0xacb4ae].map(tint);
  const profiles=new Map(environment.profiles.map(([p,type])=>[p.join(),type]));
  const shelters=new Set(['-1169,-1839','-1160,-1832','-2071,-1535','-12,-1626','1535,1667','1529,1669']);
  const surfaceBuildings=blocks.buildings.filter(([,p])=>!undergroundBuildings.has(p[0].join())).map(record=>{
    const key=record[1][0].join();
    if(contextOnly&&key==='-42,-1030')return [Math.max(8,record[0]),record[1],'elevated'];
    if(contextOnly&&key==='328,-871')return [Math.max(8,record[0]),record[1],'elevated'];
    if(key==='-1482,-1318')return [3.62,record[1],'rail-museum'];
    if(shelters.has(key))return [2.7,record[1],'shelter'];
    return record;
  });
  const currentInfill=contextOnly?infill.filter(ring=>!formerPlantFootprints.has(ring[0].join())):infill;
  const buildings=surfaceBuildings.concat(environment.mappedBuildings,precincts.buildings,currentInfill.map(points=>{
    const [x,z]=points[0];
    // These footprints have no measured height. Use a stable low-rise profile.
    return [5.9+Math.abs(x*13+z*7)%4*2.85,points];
  })).filter(([,points])=>!replaced.has(points[0].join())&&points[0].map(Math.round).join()!==shihjiaTowerKey&&!stationFootprints.has(points[0].join())&&!undergroundBuildings.has(points[0].join())).map(record=>contextOnly?binhaiStreetShell(record):record);
  const detailLegs=routePoints?[{path:routePoints.map(p=>[p.x,p.z])}]:legs;
  if(contextOnly&&routePoints?.some(p=>Math.hypot(p.x-2010,p.z-696)<60))detailLegs.push({path:parkDoors[0].line.slice(5,11)});
  const centerArchitecture=addRouteArchitecture(scene,contextOnly?buildings.filter(([,ring])=>!northBase(ring)):buildings,detailLegs,profiles,contextOnly);
  let coffee=null;
  if(contextOnly){
    // C8 south-east corner, along the surveyed 19 m waterfront wall.
    coffee=new THREE.Group();coffee.position.set(-480,0,-906);coffee.rotation.y=Math.atan2(-17,-8);
    coffee.translateX(-4.05);coffee.translateZ(1.97);scene.add(coffee);
    const steel=new THREE.MeshStandardMaterial({color:0x62716c,roughness:.47});
    coffeeWindow((g,x,y,z,m=steel)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);coffee.add(o);return o;},steel);
  }
  buildings.forEach(([h,points,kind],i)=>{
    if(['hall','shelter','station-entry','rail-museum'].includes(kind)||detailedFerryBuildings.has(points[0].join()))return;
    const [x,z]=points[0],parkHouse=h===8&&(Math.hypot(x-1980,z-716)<76||dormitory(x,z));
    const arcade=contextOnly&&northBase(points);
    const record=mappedBuilding(points[0]);
    if(!kind&&!profiles.has(points[0].join()))h=mappedHeight(record,h);
    if(contextOnly)h=chenggongApartmentHeight(points[0])??h;
    if(parkHouse)h=3.45;
    const shell=streetShells.get(points[0].join());
    if(shell==='redTile')h=13.4;
    // The eastern outlines include part of the loading bays. Bring only
    // their overhanging street edge back to the photographed pier line.
    if(arcade&&arcade[2])points=points.map(([u,v])=>[u,Math.min(v,arcade[2]-.36*u)]);
    style=0;polygon(points,h,record?.['roof:colour']?tint(mappedColour(record['roof:colour'],0xc4b9ac)):roof);
    const profile=kind||profiles.get(points[0].join())||(record?.building==='warehouse'?'warehouse':'');
    style=parkHouse?7:x===2017&&z===1360?6:profile==='warehouse'?3:profile==='terminal'?5:2;
    if(parkHouse||profile==='warehouse'||record?.['roof:shape']==='gabled'){
      // Clip both faces of the pitched roof at its ridge so that irregular footprints retain their outline.
      let ax=1,az=0,longest=0;
      points.forEach((a,j)=>{const b=points[(j+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len>longest){longest=len;ax=-dz/len;az=dx/len}});
      const projection=p=>p[0]*ax+p[1]*az,ds=points.map(projection),min=Math.min(...ds),max=Math.max(...ds),mid=(min+max)/2;
      const rise=Math.min(2.4,(max-min)*.20);
      function roofVertex(p){return vert(p,h+.12+rise*(1-Math.abs(projection(p)-mid)/Math.max(.01,(max-min)/2)))}
      for(const side of [-1,1]){
        const half=[];points.forEach((a,j)=>{const b=points[(j+1)%points.length],u=side*(projection(a)-mid),v=side*(projection(b)-mid);if(u>=0)half.push(a);if(u*v<0){let t=u/(u-v);half.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}});
        const fill=tint(side<0?0x6a665c:0x817e70);for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(half.map(v=>new THREE.Vector2(...v)),[]))tri(roofVertex(half[a]),roofVertex(half[b]),roofVertex(half[c]),fill);
      }
    }
    // Xinguang north arcade: the roof footprints overhang the shop windows.
    const base=arcade?arcade[0]:kind==='elevated'?5:shell==='arcade'?3.15:0;
    if(base&&kind!=='elevated'){
      // Recess the store line inside the footprint; the tower stays above the arcade.
      const cx=points.reduce((s,p)=>s+p[0],0)/points.length,cz=points.reduce((s,p)=>s+p[1],0)/points.length;
      const inset=points.map(([x,z])=>{
        if(!arcade)return [cx+.78*(x-cx),cz+.78*(z-cz)];
        // Only recess the street-facing part of the ground floor. Keep
        // side streets and rear courts intact, including non-rectangular lots.
        const d=Math.max(0,z+.36*x-arcade[1])/(1+.36*.36);
        return [x-.36*d,z-d];
      });
      style=0;polygon(points,base,tint(0x8e8273));
      inset.forEach((a,j)=>{const b=inset[(j+1)%inset.length],c=tint(0x55615c);tri(vert(a,0),vert(b,0),vert(a,base),c);tri(vert(a,base),vert(b,0),vert(b,base),c)});
      style=2;
    }
    if(shell&&shell!=='arcade')style=0;
    const wall=shell==='redTile'?tint(0x97594e):shell==='workshop'?tint(0xb8b19b):shell==='plaster'?tint(0xb1a998):record?.['building:colour']?tint(mappedColour(record['building:colour'],0xb9b6ab)):facades[i%4];
    function face(a,b,bottom){tri(vert(a,bottom),vert(b,bottom),vert(a,h),wall);tri(vert(a,h),vert(b,bottom),vert(b,h),wall);}
    points.forEach((a,j)=>{const b=points[(j+1)%points.length];
      if(contextOnly&&gymFrontEdge(a,b)){
        // These two coarse footprint faces cut across the recessed, glazed
        // ground-floor bays of Zhonghua 4th Road. The fitted frontage owns
        // this height; retain the existing storeys, roof and rear walls.
        if(h>7.44)face(a,b,7.44);
      }else if(contextOnly&&x===-480&&z===-949&&(j===1||j===2)){
        const t=j===1?1-8.6/Math.hypot(b[0]-a[0],b[1]-a[1]):11.4/Math.hypot(b[0]-a[0],b[1]-a[1]);
        const cut=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];face(a,cut,j===2?5.07:base);face(cut,b,j===1?5.07:base);
      }else face(a,b,contextOnly&&isChenggongShopFace(a,b)?3.78:base);
    });
  });
  style=0;
  blocks.water.forEach(p=>polygon(p,.01,tint(0x78aeb0)));
  for(const [width,line,surface,lanes] of blocks.roads.concat(precincts.roads)){
    const paved=surface==='paving_stones'||surface==='concrete:plates';
    const roadColor=tint(paved?0xad9f8f:width<=2?0xb5afa0:0x686f70);
    for(const run of contextOnly?uncoveredRoadRuns(line):[line]){
    let phase=0;
    run.slice(1).forEach((b,i)=>{
      const a=run[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
      ribbon(a,b,width,paved?.044:.035,roadColor);
      if(length<.15||lanes<2||lanes>8)return;
      for(let lane=1;lane<lanes;lane++){
        const offset=width*(lane/lanes-.5),x=a[0]-dz/length*offset,z=a[1]+dx/length*offset;
        for(let t=-phase;t<length;t+=10){
          const first=Math.max(0,t),last=Math.min(length,t+3.2);if(last<=first)continue;
          ribbon([x+dx*first/length,z+dz*first/length],[x+dx*last/length,z+dz*last/length],.105,.057,tint(0xe3dfce));
        }
      }phase=(phase+length)%10;
    });
    }
  }
  const ferryGroup=new THREE.Group();scene.add(ferryGroup);
  const releaseFerry=ferryStreet(ferryGroup);
  const scenery=walkingScenery(scene,{polygon,ribbon,tint,sharedCrossings:contextOnly,sharedPaving},!contextOnly);
  const corridors=walkingCorridors(scene,scenery,contextOnly);
  const finishes=stationFinishes();
  // Match the west-facing O1 stair opening in the harbor route model only.
  const portals=contextOnly&&routePoints?.some(p=>Math.hypot(p.x+1710,p.z+1319)<90)
    ?o1StationExits:stationExits;
  const approachModels = portals.map(exit=>[stationEntrance(scene,exit,true,finishes),185]);
  approachModels.push([ferryGroup,310]);
  if(coffee)approachModels.push([coffee,170]);
  const approaches=approachModels.map(([model,range])=>({model,range,bounds:fixedModelBounds(model)}));
  const path=[],dist=[],ends=[],names=[],guide=tint(0xf7bb64);
  let total=0;
  legs.forEach(({path:line,streets})=>{
    let street='',cursor=0;
    line.forEach((p,i)=>{
      while(cursor<streets.length&&streets[cursor][0]<=i)street=streets[cursor++][1];
      const a=path.at(-1);if(a){const l=Math.hypot(a[0]-p[0],a[1]-p[1]);if(!l)return;total+=l;if(!contextOnly)ribbon(a,p,.14,.112,guide)}
      path.push(p);dist.push(total);names.push(street);
    });ends.push(total);
  });
  const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1});
  m.onBeforeCompile=shader=>{
    shader.uniforms.roadTexture={value:scenery.asphalt};
    shader.uniforms.paverTexture={value:scenery.brick};
    shader.uniforms.masonry={value:scenery.masonry};
    shader.uniforms.lawn={value:scenery.lawn};
    shader.vertexShader='attribute float facadeStyle; varying float style; varying vec3 streetPos; varying vec3 streetNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreetPos=position;streetNormal=normal;style=facadeStyle;');
    shader.fragmentShader='uniform sampler2D roadTexture,paverTexture,masonry,lawn; varying float style; varying vec3 streetPos; varying vec3 streetNormal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uv=streetPos.xz;
      if(streetPos.y<.1 && abs(streetNormal.y)>.9){
        float grain=texture2D(roadTexture,uv*.23).r;
        if(abs(streetPos.y-.012)<.0006 || abs(streetPos.y-.010)<.0006){
          float ripple=.5+.5*sin(uv.y*5.+2.4*sin(uv.x*.41)+3.8*grain);
          float farWater=1.-smoothstep(12.,150.,distance(cameraPosition,streetPos));
          float grazing=pow(1.-abs(normalize(cameraPosition-streetPos).y),4.);
          diffuseColor.rgb=mix(vec3(.048,.12,.145),vec3(.23,.31,.325),.15+.76*grazing);
          diffuseColor.rgb+=vec3(.12)*(pow(ripple,6.)-.3)*farWater;
        }else if(abs(streetPos.y-.029)<.0006 || (abs(streetPos.y-.020)<.0006 && vColor.g>vColor.r*1.2)){
          diffuseColor.rgb*=.36+1.5*texture2D(lawn,uv*.20).g;
        }else if(abs(streetPos.y-.035)<.001)diffuseColor.rgb*=.37+grain*1.12;
        else if((abs(streetPos.y-.075)<.001 || abs(streetPos.y-.044)<.001))diffuseColor.rgb*=.32+texture2D(paverTexture,uv*.19).r*1.15;
        else diffuseColor.rgb*=.74+grain*.49;
      }
      if(abs(streetNormal.y)<.2 && style>1.5){
        float along=dot(streetPos.xz,vec2(streetNormal.z,-streetNormal.x));
        float u=fract(along/3.35),v=fract(streetPos.y/3.25);
        if(style>2.5 && style<3.5){
          float bay=fract(along/7.6);
          if(streetPos.y<3.2 && bay>.20 && bay<.78)diffuseColor.rgb*=vec3(.19,.22,.21);
          else {
            vec2 wallUV=vec2(along,streetPos.y);vec3 brick=texture2D(masonry,wallUV*.38).rgb;
            float grain=texture2D(paverTexture,wallUV*.23).r;
            float patches=smoothstep(.24,.57,texture2D(roadTexture,wallUV*.043).r*.77+grain*.28);
            vec3 render=vec3(.43,.39,.32)*(.64+.72*grain);
            diffuseColor.rgb=mix(brick*vec3(.71,.53,.40),render,patches*.94);
            diffuseColor.rgb*=.69+.31*smoothstep(.02,1.45,streetPos.y);
          }
        }else if(style>6.5){
          diffuseColor.rgb=vec3(.45,.41,.34)*(.77+.23*texture2D(masonry,vec2(along,streetPos.y)*.38).r);
        }else if(style>5.5){
          if(streetPos.y>3.8)diffuseColor.rgb=vec3(.018,.095,.21);
          else diffuseColor.rgb=mix(vec3(.06,.12,.15),vec3(.31,.36,.36),step(.94,u));
        }else if(style>3.5){
          float rib=smoothstep(.06,.13,u);
          diffuseColor.rgb*=mix(vec3(.26,.37,.4),vec3(.78,.89,.90),rib)*(.8+.2*v);
        }else{
          float pane=step(.16,u)*step(u,.82)*step(.22,v)*step(v,.8);
          if(streetPos.y<2.75)pane=step(.12,u)*step(u,.90);
          float finish=.75+.25*texture2D(paverTexture,vec2(along*.35,streetPos.y*.35)).r;
          float seam=1.-.15*(1.-smoothstep(.012,.04,min(v,1.-v)));
          vec3 wall=vec3((.82+.18*v)*finish*seam);
          float reflection=clamp(.5+.23*sin(along*.17+streetPos.y*.35)+.25*v,.15,1.);
          vec3 glass=mix(vec3(.19,.25,.25),vec3(.47,.58,.56),reflection);
          float lintel=smoothstep(.0,.16,.8-v);
          glass*=.79+.21*lintel;
          if(abs(u-.49)<.014||abs(v-.62)<.011)glass=vec3(.66,.70,.68);
          diffuseColor.rgb*=mix(wall,glass,pane);
        }
      }`);
    clipStationGround(shader,portals,'streetPos.xz');
  };
  // Preserve metre-based shader coordinates while making the large street
  // shell independently cullable. Wide waterfront polygons keep their true bounds.
  const tiles=new Map(),streetTiles=[];
  if(contextOnly){
    for(let j=0;j<positions.length;j+=9){
      const key=Math.floor((positions[j]+positions[j+3]+positions[j+6])/450)+','+Math.floor((positions[j+2]+positions[j+5]+positions[j+8])/450);
      if(!tiles.has(key))tiles.set(key,{positions:[],colors:[],styles:[]});
      const tile=tiles.get(key);for(let k=0;k<9;k++){tile.positions.push(positions[j+k]);tile.colors.push(colors[j+k]);}
      tile.styles.push(styles[j/3],styles[j/3+1],styles[j/3+2]);
    }
  }else tiles.set('all',{positions,colors,styles});
  for(const tile of tiles.values()){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(tile.positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(tile.colors,3));
    geometry.setAttribute('facadeStyle',new THREE.Float32BufferAttribute(tile.styles,1));
    geometry.computeVertexNormals();geometry.computeBoundingBox();
    const mesh=new THREE.Mesh(geometry,m);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
    if(contextOnly){mesh.visible=false;streetTiles.push(mesh);}
  }
  tiles.clear();
  positions.length=colors.length=styles.length=0;
  const tileCenter=new THREE.Vector2(Infinity,Infinity),eye=new THREE.Vector3();
  // Long triangles clipped at the near plane can cover centimetre-separated
  // harbour surfaces on mobile WebGL. Subdivide the fallback ground and
  // leave the two surveyed waterfront precincts to their own ground layers.
  const subdivisions=contextOnly?80:1;
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000,subdivisions,subdivisions),new THREE.MeshLambertMaterial({color:0xb9bcaa}));
  const paving=surfaceTexture('concrete_pavement_02.jpg');paving.wrapS=paving.wrapT=THREE.RepeatWrapping;
  paving.repeat.set(2400,2400);ground.material.map=paving;if(contextOnly)ground.position.y=-.185;ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const labels=[],markers=[];
  ground.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 groundSite;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroundSite=(modelMatrix*vec4(position,1.)).xz;');
    shader.fragmentShader='varying vec2 groundSite;\n'+shader.fragmentShader;
    if(contextOnly)shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if((groundSite.x>677. && groundSite.x<1040. && groundSite.y>112. && groundSite.y<432.) ||
         (groundSite.x>45. && groundSite.x<333. && groundSite.y>-1025. && groundSite.y< -502.))discard;`);
    clipStationGround(shader,portals,'groundSite');
  };
  if(!contextOnly)stops.forEach(([name],i)=>{
    if(i===5)return; // The second coffee stop occupies the same physical site.
    const [x,z]=sample(i?ends[i-1]:0);
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#154d48';ctx.fillRect(0,0,512,96);
    ctx.fillStyle='#fff8e3';ctx.font='bold 37px sans-serif';ctx.textAlign='center';
    ctx.fillText(name,256,61,482);
    const map=new THREE.CanvasTexture(canvas);labels.push(map);
    const sign=new THREE.Sprite(new THREE.SpriteMaterial({map}));sign.position.set(x,4,z);sign.scale.set(8,1.5,1);scene.add(sign);markers.push(sign);
  });
  let at=start?ends[start-1]:0,segment=0,exit=null,approach=null,approachAt=0,sideOffset=0;
  function center(x,z,warm){
    eye.set(x,1.5,z);
    if(contextOnly&&Math.hypot(x-tileCenter.x,z-tileCenter.y)>15){
      tileCenter.set(x,z);
      for(const tile of streetTiles){
        const d=tile.geometry.boundingBox.distanceToPoint(eye);
        if(tile.visible&&d>460){tile.visible=false;tile.geometry.dispose();}
        else if(d<370)tile.visible=true;
      }
    }
    if(!contextOnly && !stationLayer && Math.hypot(x-stationCenter[0],z-stationCenter[1])<330){
      stationLayer=routeLandmarks(scene,[new THREE.Vector3(stationCenter[0],0,stationCenter[1])],true);
    }
    stationLayer?.update(eye);
    scenery.setCenter(x,z);centerArchitecture(x,z);corridors.center(x,z,warm);
    for(const {model,range,bounds} of approaches){
      const d=bounds.distanceToPoint(eye);
      model.visible=d<range+(model.visible?24:0);
      if(!model.visible&&d<range+65)warm?.queue(model);
    }
    sun.position.set(x-42,66,z+28);sun.target.position.set(x,0,z);
  }
  function sample(distance){
    let l=0,r=path.length-1;
    while(l+1<r){const mid=(l+r)>>1;if(dist[mid]<=distance)l=mid;else r=mid}
    const a=path[l],b=path[r],t=(distance-dist[l])/(dist[r]-dist[l]);
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,l];
  }
  return {scene,center,footprints:contextOnly?buildings.map(([,ring])=>ring):null,walk:true,get exit(){return exit},get approachHeading(){return approach?.heading},visitExit(site){
    exit=site;approach=stationApproach(site);approachAt=sideOffset=0;
  },startAt(index,fraction=0){
    exit=approach=null;sideOffset=0;
    const begin=index?ends[index-1]:0;at=begin+((ends[index]??begin)-begin)*fraction;
  },showPlaceHints(show){for(const m of markers)m.visible=show&&!exit},get distance(){return exit?approachAt:at},seek(distance){at=Math.max(0,Math.min(total,distance))},advance(delta,pos,freeAngle=null){
    if(exit){
      const h=approach.heading,diff=freeAngle===null?0:freeAngle-h;
      approachAt=Math.max(0,Math.min(approach.length,approachAt+delta*Math.cos(diff)));
      sideOffset=freeAngle===null?0:Math.max(-1.8,Math.min(1.8,sideOffset+delta*Math.sin(diff)));
      pos.set(approach.start[0]+Math.sin(h)*approachAt+Math.cos(h)*sideOffset,0,approach.start[1]+Math.cos(h)*approachAt-Math.sin(h)*sideOffset);
      center(pos.x,pos.z);
      return {heading:freeAngle??h,status:exit.label,hint:exit.landmark+' · '+(approachAt===approach.length?'已到入口前':'沿人行道走近入口')};
    }
    at=Math.max(0,Math.min(total,at+delta));
    const [x,z,i]=sample(at),f=sample(Math.min(total,at+3.5)),b=sample(Math.max(0,at-.5));
    pos.set(x,0,z);center(x,z);segment=ends.findIndex(end=>at<end);if(segment<0)segment=8;
    const nearest=at- (segment?ends[segment-1]:0)<ends[segment]-at?segment:segment+1;
    return {nearest,near:Math.abs(at-(nearest?ends[nearest-1]:0))<90,heading:Math.atan2(f[0]-b[0],f[1]-b[1]),status:at===total?'全程抵達':stops[segment][0]+' → '+stops[segment+1][0],hint:(names[i]||'步行路段')+' · 全程 '+Math.floor(100*at/total)+'%'};
  },dispose(){stationLayer?.dispose();releaseFerry();corridors.dispose();sun.shadow.map?.dispose();scenery.dispose();paving.dispose();labels.forEach(t=>t.dispose());scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}};
}
