import {corridorDetails} from './corridor-details.js';
import {cityStreetDetails} from './city-street-details.js';
import {isShizhongJunctionSignal} from './shizhong-junction.js';
import {bridgeSignalApproach,drawBridgeSignalCorners} from './kaohsiung-bridge-crossings.js';
import {drawKaohsiungTrafficDeck} from './kaohsiung-bridge-deck.js';
import {isLibraryFrontageRow,libraryTreePosition} from './library-boulevard.js';
import {xinguangTreeRow,xinguangTreePosition} from './xinguang-frontage.js';
import {waterfrontBuildings} from './exhibition-quay-buildings.js';
import {expoWestMarina} from './expo-west-marina.js';
import {guoyanTowers,whaleHalls} from '../data/exhibition-quay.js';
import {coralFrontage,terminalEnvelope} from './harbor-frontages.js';
import {waterfrontWalks} from './waterfront-walks.js';
import {libraryPlaza} from './library-plaza.js';
import {surfaceTexture} from './daylight.js';
import streets from '../data/route-streets.js';
import survey from '../data/preview-landmarks.js';
import {heartBridgeLevel} from './heart-bridge.js';
import {terraceHeight,westLakeTerrace} from './west-lake-terrace.js';
import {buildRouteDecks} from './route-decks.js';
import {whaleWalkEdge} from './whale-trackside.js';
import {penglaiMargins,penglaiShelters} from './penglai-walk.js';
import {dayiParkTrees,lovePierViaduct,lovePierPlatforms} from './love-pier-viaduct.js';
import {heartRiverStreet,heartPalmRow,parkShowcase} from './heart-river-street.js';
import {westLakeShore} from './west-lake-shore.js';
import {panhuaBridges} from './panhua-bridges.js';
import {chenggongFrontage,steelTowerKey} from './chenggong-frontage.js';
import {c6RoofKeys} from './chenggong-c6.js';
import {chenggongSouth,chenggongSouthFootprints} from './chenggong-south.js';
import {linhaiFootprints,linhaiStreet} from './linhai-street.js';
import {binhaiStopFootprint} from './binhai-harbor-stop.js';

// Plans and alignments come from the named OSM ways. Elevations, finishes,
// pier spacing and architectural profiles are visual interpretations in metres.
export const restoredFootprints=new Set(Object.values(survey.features).map(({line})=>line[0].map(Math.round).join()));
// First vertex used by the legacy rounded ring assembled for the ten-stop walk.
restoredFootprints.add("758,263");
restoredFootprints.add(steelTowerKey);
for(const key of c6RoofKeys)restoredFootprints.add(key);
for(const id of chenggongSouthFootprints)restoredFootprints.add(id);
restoredFootprints.add(binhaiStopFootprint);
for(const id of guoyanTowers)restoredFootprints.add(id);
for(const ring of whaleHalls)restoredFootprints.add(ring[0].map(Math.round).join());
// The rounded walking-blocks extract rounds Whale Hall 02's 188.50 m
// corner down. Its full nine-corner footprint matches the native wedge.
restoredFootprints.add('188,-593');
for(const ring of lovePierPlatforms)restoredFootprints.add(ring[0].map(Math.round).join());
for(const ring of penglaiShelters)restoredFootprints.add(ring[0].map(Math.round).join());
restoredFootprints.add(parkShowcase[0].map(Math.round).join());
for(const id of linhaiFootprints)restoredFootprints.add(id);
export function routeLandmarks(parent,points,precinctOnly=false) {
  const box=new THREE.BoxGeometry(),round=new THREE.CylinderGeometry(1,1,1,10);
  const material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  const batches=new Map(),groups=new Map(),dummy=new THREE.Object3D(),axis=new THREE.Vector3(0,1,0);
  const nearby=new Set();
  const key=(x,z)=>Math.floor(x/100)+','+Math.floor(z/100);
  for(const p of points){for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)nearby.add(key(p.x+100*dx,p.z+100*dz));}
  function group(x,z){const id=key(x,z);if(!groups.has(id)){
    const g=new THREE.Group();const [a,b]=id.split(',').map(Number);g.userData.center=[100*a+50,100*b+50];parent.add(g);groups.set(id,g);
  }return groups.get(id);}
  function put(shape,x,y,z,w,h,d,color,q){
    if(!nearby.has(key(x,z)))return;
    const g=group(x,z),id=g.id+'-'+shape.id;
    if(!batches.has(id))batches.set(id,{g,shape,rows:[]});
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
  function slab(line,y,ink,profile=()=>0){
    if(!line.some(p=>nearby.has(key(...p))))return;
    const points=line.slice(0,-1),tri=THREE.ShapeUtils.triangulateShape(points.map(p=>new THREE.Vector2(...p)),[]);
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(p=>[p[0],y+profile(p),p[1]]),3));
    geometry.setIndex(tri.flat());geometry.computeVertexNormals();
    const roof=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:new THREE.Color(ink).convertSRGBToLinear(),side:THREE.DoubleSide}));group(...points[0]).add(roof);
  }
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const foliage=surfaceTexture('tree.png');
  const leaves=new THREE.SpriteMaterial({map:foliage,transparent:true,alphaTest:.18,depthWrite:false});
  function tree(x,z,scale=1,width=1,ground=0){
    if(!nearby.has(key(x,z)))return;
    const height=(6.6+Math.abs(Math.round(x+z))%3)*scale;
    const tree=new THREE.Sprite(leaves);tree.position.set(x,ground+height/2,z);tree.scale.set(height*.87*width,height,1);group(x,z).add(tree);
  }
  if(!precinctOnly){
    populateRoute();
    drawKaohsiungTrafficDeck({nearby,key,group,beam,panel,P});
    westLakeTerrace({key,nearby,panel,slab,group});
    chenggongFrontage({key,nearby,group,slab,panel,beam,P,tree});
    chenggongSouth({key,nearby,group,slab,panel,beam,P,tree});
    expoWestMarina({key,nearby,group,slab,panel,beam,P,tree});
    buildRouteDecks({nearby,key,group,beam,panel,P});
    whaleWalkEdge({key,nearby,beam,panel,P,tree});
    penglaiMargins({key,nearby,panel,tree,group,beam,P,slab});
    lovePierViaduct({nearby,key,group,beam,panel,P,slab});
    dayiParkTrees({nearby,key,tree,beam,P});
    heartRiverStreet({nearby,key,group,panel,beam,P,slab,tree});
    westLakeShore({nearby,key,group,panel,beam,P,tree});
    panhuaBridges({nearby,key,beam,panel,P,slab,tree,points});
    linhaiStreet({nearby,key,group,panel,beam,P,slab,tree});
  }
  function populateRoute(){
    const f=Object.fromEntries(Object.entries(survey.features).map(([k,v])=>[k,v.line]));
    function rail(a,b,h=1.06,base=.12){
      for(const y of [base+h,base+h*.52])beam(P(a,y),P(b,y),.044,0x758584);
      const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/3.8));
      for(let i=0;i<n;i++){const p=mix(a,b,i/n);beam(P(p,base),P(p,base+h),.053,0x727f7f);}
    }
    for(const k of ['visionDeck','swingDeck'])slab(f[k],.13,k==='swingDeck'?0xaeaaa0:0x727778);
    // The June 2026 view along the road shows two carriageways between
    // the arched pedestrian decks, a yellow divider and white crash rails.
    const bridgeAxis=[mix(f.visionWest[0],f.visionEast[1],.5),mix(f.visionWest[1],f.visionEast[0],.5)];
    const roadLength=Math.hypot(bridgeAxis[1][0]-bridgeAxis[0][0],bridgeAxis[1][1]-bridgeAxis[0][1]);
    function carriagewayPoint(m,side){
      const p=mix(...bridgeAxis,m/roadLength);
      return [p[0]+side*(bridgeAxis[1][1]-bridgeAxis[0][1])/roadLength,p[1]-side*(bridgeAxis[1][0]-bridgeAxis[0][0])/roadLength];
    }
    panel(carriagewayPoint(3,0),carriagewayPoint(roadLength-3,0),.148,.018,26,0x62625f);
    for(let m=4;m<roadLength-5;m+=2.2){
      panel(carriagewayPoint(m,0),carriagewayPoint(m+2.18,0),.20,.09,.45,0xdbac45);
      panel(carriagewayPoint(m+.26,0),carriagewayPoint(m+1.25,0),.251,.013,.35,0x5c5750);
    }
    for(const side of [-8,-4,4,8])for(let m=4;m<roadLength-6;m+=8.6){
      panel(carriagewayPoint(m,side),carriagewayPoint(m+3,side),.166,.008,.13,0xe3dfce);
    }
    // Southern approach, viewed north in June 2026. Arrows stay on the roadway.
    for(const side of [-10,-6,6,10]){
      const southbound=side<0?1:-1,tip=roadLength-15;
      const head=carriagewayPoint(tip,side),base=tip-2*southbound;
      panel(carriagewayPoint(tip-4.6*southbound,side),head,.173,.01,.25,0xf1eee3);
      for(const wing of [-.64,.64])panel(carriagewayPoint(base,side+wing),head,.173,.01,.25,0xf1eee3);
    }
    // The June 2026 southwest street view shows short banded bollards at the
    // curb of the paved landing. Keep the mapped path to the arch clear.
    const corner=[-225.3,-4428.8],sidewalk=[-266.4,-4421.4];
    const curbLength=Math.hypot(sidewalk[0]-corner[0],sidewalk[1]-corner[1]);
    const ux=(sidewalk[0]-corner[0])/curbLength,uz=(sidewalk[1]-corner[1])/curbLength;
    for(const d of [1.4,3.6,5.8,8,10.2]){
      const p=[corner[0]+d*ux+uz*1.25,corner[1]+d*uz-ux*1.25];
      beam(P(p,.13),P(p,.67),.155,0x99938a);
      beam(P(p,.47),P(p,.56),.158,0xefc651);
      beam(P(p,.509),P(p,.536),.16,0x453f38);
    }
    for(const [line,interior] of [[f.visionEast,-1],[f.visionWest,1]]){
      const [a,b]=line;
      function lane(t,side){const p=mix(a,b,t);return [p[0]+side*interior,p[1]];}
      panel(lane(.025,0),lane(.975,0),.151,.036,3.6,0xc8bfaf);
      panel(lane(.025,.98),lane(.975,.98),.177,.018,1.23,0xad7168);
      panel(lane(.038,2.55),lane(.960,2.55),.169,.016,.13,0x995653);
      for(const y of [.46,.64,.81])panel(lane(.038,2.27),lane(.960,2.27),y,.15,.16,0xedece5);
      for(let bay=1;bay<20;bay++){
        const p=lane(.01+bay*.049,2.22);
        beam(P(p,.17),P(p,.85),.074,0xd5d8d3);
      }
      for(const side of [-1.98,1.98]){
        let last=P(lane(.025,side),.23);
        for(let i=1;i<=30;i++){
          const t=i/30,y=.23+13.9*Math.sin(t*Math.PI),p=lane(.025+.95*t,side);
          // Broad white steel ribs taper toward the crown above each side deck.
          const top=P(p,y),direction=top.clone().sub(last),mid=last.clone().lerp(top,.5);
          const depth=1.04+.50*Math.abs(2*t-1);
          const q=new THREE.Quaternion().setFromUnitVectors(axis,direction.clone().normalize());
          put(box,mid.x,mid.y,mid.z,.55,direction.length()+.05,depth,0xe4e2da,q);
          if(i%3===0&&i<30)beam(P(p,.27),P(p,y),.054,0xa1afad);
          if(i%4===0&&i>=4&&i<=24)beam(P(lane(t+.091,side),1.23),P(p,y-.24),.047,0xb0b8b6);
          if(side>0&&i%5===0&&i<30)beam(P(p,y-.33),P(lane(.025+.95*t,-side),y-.33),.17,0xd9dfd8);
          last=P(p,y);
        }
        for(let i=1;i<25;i++){
          const t=.025+i*.038,p=lane(t,side);
          beam(P(p,.24),P(p,1.29),.067,0xe6e4db);
          if(i>1)for(const h of [.44,.72,1.25])beam(P(lane(t-.038,side),h),P(p,h),h>1?.065:.036,0xe0e3dc);
        }
      }
    }
    for(const line of [f.visionDeck]){
      for(let j=1;j<line.length;j++){
        const a=line[j-1],b=line[j];if(Math.hypot(a[0]-b[0],a[1]-b[1])>Math.min(45,Math.max(...line.map((v,i)=>Math.hypot(v[0]-line[(i+1)%line.length][0],v[1]-line[(i+1)%line.length][1])))*.85))rail(a,b);
      }
    }
    // Trees flanking the paved landing are off the surveyed walking lines.
    for(const [x,z,scale,h] of [[1336,-4718,.95,terraceHeight],[1349,-4722,.88,0],[1332,-4723,.98,0]])tree(x,z,scale,1.12,h);
    for(let i=1;i<f.heartWalk.length;i++){
      const a=f.heartWalk[i-1],b=f.heartWalk[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
      // Only the western approach has a recent close-up of its wearing surface.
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
      slab(ring,.132,westApproach?0x555755:0x927b68,p=>(p===left||p===right)?level(0):level(1));
      const deckPoint=(t,s,h)=>P(lateral(mix(a,b,t),s),h+level(t));
      if(westApproach){
        for(const sign of [-1,1])for(let j=0;j<6;j++){
          const stripe=t=>lateral(mix(a,b,t),sign*.51*Math.sin((i+t)*1.6));
          const t=j/6,u=(j+1)/6;
          beam(P(stripe(t),level(t)+.143),P(stripe(u),level(u)+.143),.046,0xd5d1c8);
        }
      }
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
        beam(P([pivot[0]+across[0]*3.8,pivot[1]+across[1]*3.8],.13),head,.34,0xe5e8df);
        for(const end of [tip,tail])for(let i=1;i<=7;i++){
          const p=mix(pivot,end,i/7);p[0]+=across[0]*2.3;p[1]+=across[1]*2.3;
          beam(head,P(p,1.0),.044,0xbdc9ca);
        }
      }
      // The 80 m canopy rises over the central outlook and contracts into
      // two slender edge ribbons toward the approaches.
      const canopyPositions=[],indices=[],alongM=(t,side)=>[pivot[0]+along.x*t+along.z*side,pivot[1]+along.z*t-along.x*side];
      for(let i=0;i<=40;i++){
        const t=-40+2*i,crest=Math.pow(Math.cos(t*Math.PI/80),2);
        for(let j=0;j<5;j++){
          const u=j*.25,offset=(2*u-1)*(.23+4.55*crest)+3.4*Math.sin(t*Math.PI/80);
          const p=alongM(t,offset),h=1.58+4.8*crest+1.3*crest*Math.sin(Math.PI*u);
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
        rail(a,b,1.02);panel(a,b,-.14,.50,.28,0xdde2dd);
      }
    }
    if(f.library.some(p=>nearby.has(key(...p))))libraryPlaza(f.library,{panel,beam,slab,P,mix,group,tree});
    const facade={panel,beam,slab,P,mix};
    waterfrontBuildings({...facade,nearby,key,group,tree});
    if(f.coral.some(p=>nearby.has(key(...p))))coralFrontage(f.coral,facade);
    if(f.terminal.some(p=>nearby.has(key(...p))))terminalEnvelope(f.terminal,facade,streets.roads,points);
    for(const id of ['music','centralMrt','r13East','r13West']){
      const line=f[id];if(!line.some(p=>nearby.has(key(...p))))continue;
      const xs=line.map(p=>p[0]),min=Math.min(...xs),span=Math.max(1,Math.max(...xs)-min);
      const height=p=>{
        const t=(p[0]-min)/span;
        if(id==='music')return 9+29*Math.exp(-Math.pow((t-.18)/.16,2))+18*Math.exp(-Math.pow((t-.75)/.16,2));
        return id==='centralMrt'?5.6+4.2*Math.sin(t*Math.PI):3.6;
      };
      slab(line,0,0xedede6,height);
      for(let j=1;j<line.length;j++){
        const a=line[j-1],b=line[j],len=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.ceil(len/3.4));
        for(let i=0;i<n;i++){const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n),h=height(mix(p,q,.5));
          if(['centralMrt','r13East','r13West'].includes(id)){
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
    slab(f.fountain,.10,0x638e90);
    for(const [kind,line] of survey.edges)if(kind==='railing')for(let i=1;i<line.length;i++)if(nearby.has(key(...line[i])))rail(line[i-1],line[i]);
    for(const [kind,p] of streets.fixtures){
      const [x,z]=p;if(!nearby.has(key(x,z)))continue;
      if(kind==='signal'&&(isShizhongJunctionSignal(p)||bridgeSignalApproach(p)))continue; // Curbside mast assemblies.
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
      if(heartPalmRow(line))continue;
      const libraryRow=isLibraryFrontageRow(line[0]),xinguangRow=xinguangTreeRow(line[0]);
      let next=0;
      for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
        while(next<len){
          let p=mix(a,b,next/len);
          if(libraryRow)p=libraryTreePosition(line[0],p);
          if(xinguangRow)p=xinguangTreePosition(xinguangRow,p);
          tree(...p);next+=8.5;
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
  if(!precinctOnly)corridorDetails({nearby,key,group,points,beam,panel,slab,P});
  cityStreetDetails({nearby,key,panel,beam,tree,P});
  drawBridgeSignalCorners({nearby,key,panel,beam,P});
  const releaseWalks=waterfrontWalks({nearby,key,group,panel,beam,P,tree});
  const color=new THREE.Color();
  for(const {g,shape,rows} of batches.values()){
    const mesh=new THREE.InstancedMesh(shape,material,rows.length);
    rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c).convertSRGBToLinear());});mesh.frustumCulled=false;g.add(mesh);
  }
  // Roofs, piers and railings can extend well beyond their batching cell.
  // Measure each instance once; this version of Three uses shared bounds for
  // the underlying box/cylinder geometry, not all its placed instances.
  const placement=new THREE.Matrix4(),world=new THREE.Matrix4(),extent=new THREE.Box3();
  parent.updateMatrixWorld(true);
  for(const g of groups.values()){
    const bounds=new THREE.Box3();
    g.traverse(o=>{
      if(o.isSprite){
        const center=o.getWorldPosition(new THREE.Vector3()),radius=Math.max(o.scale.x,o.scale.y);
        bounds.union(extent.set(center.clone().addScalar(-radius),center.clone().addScalar(radius)));return;
      }
      if(!o.geometry)return;
      const geometry=o.geometry;if(!geometry.boundingBox)geometry.computeBoundingBox();
      if(o.isInstancedMesh){
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,placement);world.multiplyMatrices(o.matrixWorld,placement);
          bounds.union(extent.copy(geometry.boundingBox).applyMatrix4(world));
        }
      }else bounds.union(extent.copy(geometry.boundingBox).applyMatrix4(o.matrixWorld));
    });
    g.userData.bounds=bounds;
  }
  return {update(p){for(const g of groups.values())g.visible=g.userData.bounds.distanceToPoint(p)<(g.visible?385:350);},dispose(){
    releaseWalks();
    for(const g of groups.values()){
      parent.remove(g);g.traverse(o=>{if(o.isInstancedMesh)o.dispose?.();else if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
    }
    foliage.dispose();leaves.dispose();box.dispose();round.dispose();material.dispose();
  }};
}
