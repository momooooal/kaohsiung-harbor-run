import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {harborPrint,harborTargets,harborPrintPoi} from '../js/harbor-route-card.js';
import {mapsUrl} from '../js/recommendations.js';
import {loadAudit,edgeKey,mainLegs,advice} from '../js/mobility.js';
import {chenggong} from '../data/harbor-course.js';
import {c6BallparkCrossing,c6StationPass,c6ShopWalk,c6WestPath} from '../data/chenggong-c6-access.js';
import {visionEastDeck,visionNorthLanding} from '../data/vision-bridge.js';
import {visionTurn} from '../js/vision-course.js';
import {southBridgeEntry,southBridgeTurn,terminalGround,museumOutdoorTurn} from '../data/ground-passages.js';
import {bankApproach,bankExit,minshengFront} from '../data/hedong-bank.js';
import {previewCourse,clearanceGeometry} from '../js/preview-course.js';
import previewClearance from '../data/preview-clearance.js';
import {mallCross,firstCross,secondCross} from '../data/kaixuan-link.js';
import '../assets/three.min.js';
import streets from '../data/route-streets.js';
import {assemblePreviewLane} from '../js/preview-lane.js';
import {shidaiCrossingPaint} from '../js/shidai-crossings.js';
import {stationWestCross,toExitThree,toExitOne,kaixuanRoadCrossing,toNorthPlatform} from '../data/kaixuan-station-walk.js';
import {sampleR6Walk,r6WalkLength,r6RestroomAt} from '../data/r6-public-walk.js';
import {stationPortals} from '../js/r6-station-visit.js';
import {panhuaApproach,panhuaWall} from '../data/panhua-approach.js';
import {marathonShopFront} from '../data/marathons-world-front.js';
const scenePoint=([x,z])=>new THREE.Vector3(x,0,z);
const project=([lat,lon])=>scenePoint([(lon-120.29)*102820,(22.61-lat)*110750]);
const distanceToLine=(point,vertices)=>Math.min(...vertices.slice(1).map((end,i)=>
  new THREE.Line3(vertices[i],end).closestPointToPoint(point,true,new THREE.Vector3()).distanceTo(point)));
const d=JSON.parse(fs.readFileSync(new URL('../data/recommendations.json',import.meta.url)));
const findings=JSON.parse(fs.readFileSync(new URL('../data/mobility-findings.json',import.meta.url)));
const savedFetch=globalThis.fetch;
try{
  globalThis.fetch=async()=>({ok:true,json:async()=>findings});
  for(const r of findings.routes){
    const audit=await loadAudit(r.routeId);
    for(const segment of r.segments){
      const leg=r.geometry.find(g=>g.segmentId===segment.geometryId);
      const first=edgeKey(leg.coordinates[segment.from],leg.coordinates[segment.from+1],leg.segmentId);
      assert.equal(audit.edges.get(first)?.id,segment.id);
    }
    const recommended=d.routes.find(v=>v.variantId===r.routeId);
    assert(mainLegs(recommended).every(g=>r.geometry.some(v=>v.segmentId===g.segmentId)));
    if(r.routeId==='heart-5'){
      const [out,back]=mainLegs(recommended),course=previewCourse(recommended);
      const lane=assemblePreviewLane(course,r.routeId,project,previewClearance[r.routeId].edges);
      const entrance=project(marathonShopFront.entrance), radius=marathonShopFront.radius;
      const returnLeg=lane.full.slice(lane.joinIndex);
      assert(distanceToLine(entrance,lane.full.slice(0,lane.forkIndex+1))>radius,'博愛一路對街不能觸發店內補水');
      assert(distanceToLine(entrance,returnLeg)<radius,'回程經過門市時可以詢問補水');
      const approach=project(marathonShopFront.approach);
      assert(distanceToLine(approach,returnLeg)<2 && approach.distanceTo(entrance)>radius,'從回程店前出發需實際走近才會觸發');
      for(const leg of [out,back]){
        assert(leg.coordinates.some(p=>p===panhuaApproach));
        assert(!leg.coordinates.some(p=>p[0]===panhuaWall[0]&&p[1]===panhuaWall[1]));
      }
      assert.deepEqual(out.coordinates.at(-1),visionTurn);
      assert.deepEqual(back.coordinates[0],visionTurn);
      assert.deepEqual(d.pois.find(p=>p.poiId==='vision').coordinates,visionTurn);
      assert.deepEqual(course.coordinates[course.north],visionNorthLanding.at(-1));
      assert.deepEqual(course.coordinates[course.join],course.coordinates[course.fork]);
      assert.deepEqual([...course.coordinates.slice(0,course.fork+1),...course.coordinates.slice(course.join+1)],
        [...out.coordinates,...back.coordinates]);
      assert(!out.coordinates.some(p=>p[0]===visionEastDeck.at(-1)[0]&&p[1]===visionEastDeck.at(-1)[1]));
      for(const leg of [out,back])for(let i=1;i<leg.coordinates.length;i++){
        assert(audit.edges.has(edgeKey(leg.coordinates[i-1],leg.coordinates[i],leg.segmentId)));
      }
      const bridge=audit.edges.get(edgeKey(visionEastDeck[0],visionTurn,out.segmentId));
      assert.equal(bridge.modes.walk.status,'supported');
      assert.equal(bridge.modes.wheelchair.status,'unverified');
      assert.match(bridge.modes.cane.action,/落腳/);
      assert(!course.coordinates.some(p=>p[0]===22.652497&&p[1]===120.301332),'龍心橋車道定位支段應留在原始紀錄');
    }
    if(r.routeId==='central-52'){
      const legs=mainLegs(recommended),leg=legs[0].segmentId,c=previewCourse(recommended);
      assert.deepEqual(c.coordinates,legs.flatMap(g=>g.coordinates));
      assert(c.legIds.length===c.coordinates.length);
      assert.equal(recommended.geometrySource.distanceMetres,5960);
      assert.deepEqual(c.coordinates[0],c.coordinates.at(-1));
      assert.deepEqual(recommended.turnaroundIds,[]);
      assert.equal(createHash('sha256').update(JSON.stringify(clearanceGeometry(recommended,c))).digest('hex'),previewClearance['central-52'].geometry);
      // Preserve the archived environment and its original surface evidence.
      const legacy=previewCourse({...recommended,geometry:r.geometry});
      const museumVisits=legacy.coordinates.filter(p=>p===museumOutdoorTurn);
      assert.equal(museumVisits.length,2,'文學館靠公園一側在牆外同一點折返');
      const footway=[22.625430,120.298074],sourceWall=[22.625463,120.298061];
      for(const [a,b,sourceA,sourceB] of [[footway,museumOutdoorTurn,footway,sourceWall],[museumOutdoorTurn,footway,sourceWall,footway]]){
        assert.equal(audit.edges.get(edgeKey(a,b,leg)),audit.edges.get(edgeKey(sourceA,sourceB,leg)));
      }
      assert(!legacy.coordinates.some(p=>p[0]===sourceWall[0]&&p[1]===sourceWall[1]));
      assert(!legacy.coordinates.some(p=>p[0]===22.610346&&p[1]===120.294898),'不應走旅運中心服務車道');
      assert(!legacy.coordinates.some(p=>p[0]===22.620621&&p[1]===120.290282),'不應在高雄橋汽車道折返');
      assert.equal(audit.edges.get(edgeKey(terminalGround[0],terminalGround[1],leg)).modes.wheelchair.status,'blocked');
      for(const [a,b] of [[southBridgeEntry,southBridgeTurn],[southBridgeTurn,southBridgeEntry]]){
        assert.equal(audit.edges.get(edgeKey(a,b,leg)).modes.walk.status,'supported');
      }
      assert.equal(audit.edges.get(edgeKey(bankApproach[0],bankApproach[1],leg)).modes.bike.status,'dismount');
      assert.match(audit.edges.get(edgeKey(bankExit[0],bankExit[1],leg)).modes.wheelchair.reason,/短柱/);
      assert(legacy.coordinates.includes(minshengFront[4]));
      assert(!legacy.coordinates.some(p=>p[0]===22.621737&&p[1]===120.292036),'正式線不應再沿市中一路車道');
      for(const g of mainLegs({...recommended,geometry:r.geometry}))for(let i=1;i<g.coordinates.length;i++){
        assert(audit.edges.has(edgeKey(g.coordinates[i-1],g.coordinates[i],g.segmentId)));
      }
    }
    if(r.routeId==='harbor-108'){
      const formal=mainLegs(recommended)[0];
      const harborCourse=previewCourse(recommended);
      const activeKey=createHash('sha256').update(JSON.stringify(clearanceGeometry(recommended,harborCourse))).digest('hex');
      assert.equal(previewClearance['harbor-108'].geometry,activeKey,'新路線必須載入同版本的人物避障資料');
      const pointOf=id=>d.pois.find(p=>p.poiId===id).coordinates;
      assert.deepEqual(formal.coordinates[0],pointOf('shihjia'));
      assert.deepEqual(formal.coordinates[0],harborCourse.coordinates[harborCourse.start]);
      const match=(a,b)=>a[0]===b[0]&&a[1]===b[1];
      // Exercise the production lane and the rendered stripes. The geographic
      // card and its access records still refer to the original edge IDs.
      const lane=assemblePreviewLane(harborCourse,r.routeId,project,previewClearance[r.routeId].edges);
      // The exhibition's old source edge follows a motor lane north. Check
      // the actual avatar vertices against the independently mapped pavement
      // and north-arm crossing, including both rail interfaces.
      const expoIndex=([lat,lon],after=-1)=>harborCourse.coordinates.findIndex((p,i)=>i>after&&p[0]===lat&&p[1]===lon);
      const exhibitionStop=expoIndex([22.60762,120.2998196]);
      const expoStart=expoIndex([22.6076723,120.2999705],exhibitionStop),expoEnd=expoIndex([22.608695,120.2999974],exhibitionStop);
      assert(expoStart>=0&&expoEnd>expoStart);
      const expoWalk=lane.full.slice(lane.laneIndices[lane.rawIndices[expoStart]],lane.laneIndices[lane.rawIndices[expoEnd]]+1);
      const westFootway=streets.roads.find(([kind,,,,line])=>kind==='path'&&line[0][0]===1072.7&&line[0][1]===395.8)[4].slice(1,4);
      const northCrossing=streets.crossings.find(line=>line[0][0]===1027.9&&line[0][1]===144.5);
      const paved=[...westFootway,...northCrossing.slice(0,-1).reverse()].map(scenePoint);
      for(const vertex of paved)assert(distanceToLine(vertex,expoWalk)<.08,'展館陸側應沿西側步道走到北側行穿線');
      for(const vertex of expoWalk)assert(distanceToLine(vertex,paved)<.08,'人物不應切過成功二路車道或分隔設施');
      const southStart=expoIndex([22.6065456,120.3007839]);
      const incoming=lane.full.slice(lane.laneIndices[lane.rawIndices[southStart]],lane.laneIndices[lane.rawIndices[exhibitionStop-1]]+1);
      const southCross=streets.crossings.find(line=>line[0][0]===1108.8&&line[0][1]===382.6);
      for(const vertex of [...southCross,westFootway[0]].map(scenePoint))
        assert(distanceToLine(vertex,incoming)<.08,'抵達東門前須先從南側行穿線橫越兩側車道及軌道');
      const portals=stationPortals(harborCourse.coordinates,i=>lane.fullLengths[lane.laneIndices[lane.rawIndices[i]]]);
      assert.deepEqual([...portals].sort((a,b)=>a.at-b.at).map(p=>[p.exit,p.pass]),[[3,0],[1,0],[1,1],[3,1]]);
      for(const [at,exit] of [[0,toExitThree.at(-1)],[r6WalkLength,toExitOne.at(-1)]]){
        const p=sampleR6Walk(at),surface=project(exit);
        assert(Math.hypot(p.x-surface.x,p.z-surface.z)<.01 && p.y===0);
      }
      const restroom=sampleR6Walk(r6RestroomAt);assert(restroom.indoor&&restroom.label.includes('廁所'));
      for(let at=.125;at<r6WalkLength;at+=.125){
        const a=sampleR6Walk(at-.125),b=sampleR6Walk(at);
        assert(Math.hypot(a.x-b.x,a.z-b.z)<.126&&Math.abs(a.y-b.y)<.22,'凱旋站步行須接續前一踏面');
        const edge=sampleR6Walk(at,10);
        assert(Math.abs(Math.hypot(edge.x-b.x,edge.z-b.z)-b.halfWidth)<.001);
      }
      for(const crossing of [firstCross,secondCross]){
        const original=crossing.map(project);
        const first=harborCourse.coordinates.findIndex(p=>match(p,crossing[0]));
        assert(first>=0);
        assert.deepEqual(harborCourse.coordinates.slice(first,first+crossing.length),crossing);
        const sceneIndex=i=>lane.laneIndices[lane.rawIndices[i]];
        const walked=lane.full.slice(sceneIndex(first),sceneIndex(first+crossing.length-1)+1);
        const mapped=streets.crossings.find(line=>line.some(p=>scenePoint(p).distanceTo(original[0])<.2));
        assert(mapped);
        const stripeCentres=[];
        assert(shidaiCrossingPaint(mapped,(a,b,c,d,height,surface)=>{
          if(surface==='line')stripeCentres.push(scenePoint(a).lerp(scenePoint(d),.5));
        },()=>{}));
        assert(stripeCentres.length>=2);
        for(const centre of stripeCentres){
          assert(distanceToLine(centre,walked)<.35,'3D 動線必須沿各道行人條紋的中央通行');
          assert(distanceToLine(centre,original)>3,'原地理線仍位於相鄰的自行車穿越區');
        }
        for(let i=1;i<crossing.length;i++){
          const {modes}=audit.edges.get(edgeKey(crossing[i-1],crossing[i],formal.segmentId));
          assert.deepEqual(Object.fromEntries(Object.entries(modes).map(([id,m])=>[id,m.status])),
            {walk:'conditional',run:'conditional',bike:'dismount',wheelchair:'unverified',cane:'conditional'});
        }
      }
      assert.deepEqual(pointOf('kaixuan'),toExitOne.at(-1));
      assert.deepEqual(pointOf('c3-star'),toNorthPlatform.at(-1));
      for(const line of [formal.coordinates,harborCourse.coordinates]){
        const after=(point,previous=-1)=>line.findIndex((p,i)=>i>previous&&match(p,point));
        const entrance=after(stationWestCross.at(-1));
        const turn=after(pointOf('c3-star'),entrance);
        const returned=after(stationWestCross.at(-1),turn);
        assert(entrance>=0&&turn>entrance&&returned>turn);
        assert.deepEqual(line.slice(entrance,turn+1),line.slice(turn,returned+1).reverse(),
          '兩個方向須使用同一條車站側地面步道，並在月台入口外折返');
        assert(!line.some(p=>match(p,[22.5969111,120.3156103])),'移除對街舊折返點');
        let last=entrance;
        for(const p of [toExitThree.at(-1),pointOf('kaixuan'),kaixuanRoadCrossing.at(-1),pointOf('c3-star'),
          kaixuanRoadCrossing.at(-1),pointOf('kaixuan'),toExitThree.at(-1),stationWestCross.at(-1),
          firstCross[1],secondCross[1],mallCross.at(-1),pointOf('decathlon')]){
          const next=after(p,last);
          assert(next>last,'依序過兩個捷運出口、到輕軌安全島，折返再往商場');
          last=next;
        }
      }
      for(let i=1;i<=formal.coordinates.findIndex(p=>match(p,mallCross.at(-1)));i++){
        const edge=audit.edges.get(edgeKey(formal.coordinates[i-1],formal.coordinates[i],formal.segmentId));
        assert(edge,'獅甲至中華五路每條採用路段須對應通行資訊');
        assert.deepEqual(Object.keys(edge.modes).sort(),['bike','cane','run','walk','wheelchair']);
      }
      const ferryAreas=['market-approach','market','gate','east-front','gubo','east-walk','gunan','quay'];
      const eastZebra=[[22.5956177,120.3050297],[22.5954856,120.305085],[22.5954206,120.3051116]];
      for(const [index,corner] of eastZebra.slice(1).entries()){
        const crossing=audit.edges.get(edgeKey(eastZebra[index],corner,formal.segmentId));
        assert.equal(crossing.id,'dream-east-zebra');
        assert.equal(crossing.modes.bike.status,'dismount');
        assert.equal(crossing.modes.wheelchair.status,'unverified');
        assert.equal(crossing.modes.cane.status,'conditional');
      }
      for(const path of [formal.coordinates,harborCourse.coordinates]){
        const approach=path.findIndex(([lat,lon])=>lat===eastZebra[0][0]&&lon===eastZebra[0][1]);
        assert(approach>=0);
        assert.deepEqual(path.slice(approach,approach+eastZebra.length),eastZebra,
          '沿成功二路東側過時代大道，避免先走向西側斑馬線再折返');
      }
      const namedEdges=points=>points.slice(1).flatMap((end,i)=>{
        const segment=audit.edges.get(edgeKey(points[i],end,formal.segmentId));
        return segment?.id.startsWith('harbor-binhai-')?[[segment.id.slice('harbor-binhai-'.length),points[i],end]]:[];
      });
      const marketToQuay=namedEdges(formal.coordinates);
      assert.deepEqual([...new Set(marketToQuay.map(([id])=>id))],ferryAreas);
      assert.deepEqual(namedEdges(harborCourse.coordinates),marketToQuay);
      for(let i=1;i<marketToQuay.length;i++)assert.deepEqual(marketToQuay[i][1],marketToQuay[i-1][2]);
      const [,from,to]=marketToQuay.find(([id])=>id==='gate');
      const gate=audit.edges.get(edgeKey(from,to,formal.segmentId));
      assert.equal(gate.modes.bike.status,'dismount');
      assert.equal(gate.modes.wheelchair.status,'unverified');
      for(const section of [c6WestPath,c6StationPass,c6BallparkCrossing,c6ShopWalk]){
        assert(formal.coordinates.some(([lat,lon])=>lat===section[0][0]&&lon===section[0][1]));
        for(let i=1;i<section.length;i++){
          const active=audit.edges.get(edgeKey(section[i-1],section[i],formal.segmentId));
          assert(active && active.modes.walk.status!=='blocked');
          assert.notEqual(active.id,'harbor-chenggong-c6-carriageway');
        }
      }
      assert.equal(audit.edges.get(edgeKey(c6StationPass[1],c6StationPass[2],formal.segmentId)).modes.bike.status,'dismount');
      const link=audit.edges.get(edgeKey(chenggong[8],chenggong[9],r.geometry[0].segmentId));
      assert.equal(link.id,'adopted-link');assert.match(advice(link,'bike'),/自行車/);
      assert.match(advice(link,'wheelchair'),/未量測/);
      const expo=r.segments.find(s=>s.id==='h06');
      assert.match(advice(expo,'wheelchair'),/前輪/);assert.match(advice(expo,'cane'),/杖尖/);
    }
  }
}finally{globalThis.fetch=savedFetch;}
assert.equal(d.cards.length,5);assert.equal(d.routes.length,6);assert.equal(d.qr.length,6);
const harborRoute=d.routes.find(r=>r.variantId==='harbor-108');
const harborCard=d.cards.find(c=>c.id===harborRoute.cardId);
assert.equal(harborCard.asset,'assets/routes/harbor-12-revised.webp');
assert.equal(harborRoute.display.distance,'12 公里');
assert.equal(harborRoute.sourceDistance.source,harborCard.id);
assert.deepEqual(harborRoute.cardStopIds,harborCard.hotspots.filter(h=>/^\d+$/.test(h.label)).map(h=>h.poiId));
assert.deepEqual(harborRoute.cardPlaceGroups.kaixuan.poiIds,['kaixuan','c3-star']);
// Keep the supplied December artwork and its calibrated hitboxes together.
const sha256=value=>createHash('sha256').update(value).digest('hex');
assert.equal(sha256(fs.readFileSync(new URL('../'+harborCard.asset,import.meta.url))),'4e78354cfe0ccad2e27b08c5ed4450b3ad895fb30c3086b06c0006ae6592a54c');
assert.equal(sha256(JSON.stringify(harborCard.hotspots)),'2a14bb8e1a2d57a51e17e626d6a2a561d8d6c31a77a454e097d68c3207acab94');
const poi=new Map(d.pois.map(p=>[p.poiId,p]));
// Only the print uses the nine new stops. Leaflet still uses the original ten.
assert.equal(sha256(fs.readFileSync(new URL('../'+harborPrint.asset,import.meta.url))),'26a35e771862228b8489ecc33a96bff0f7bf0fd7aba1662eab28a392ee4f9d0c');
assert.deepEqual(harborPrint.stops.map(([id])=>id),['shihjia','kaixuan','harbor-lrt-c5','exhibition','music','greatbridge','ferry','tunnel','hamasen']);
assert.deepEqual(harborPrint.places.map(([id])=>id),['qianjin','gym','ruh5','ice','decathlon']);
const railC5=JSON.parse(fs.readFileSync(new URL('../data/harbor-map-transit.json',import.meta.url))).lightRail.find(s=>s.code==='C5');
assert.deepEqual(harborPrintPoi('harbor-lrt-c5').coordinates,railC5.coordinates);
const targets=harborTargets();
assert.equal((targets.match(/<button /g)||[]).length,37);
for(const [id,,[cx,cy],label,row] of [...harborPrint.stops,...harborPrint.places]){
  assert(harborPrintPoi(id,poi.get(id)),id);
  assert.equal(targets.split('data-poi="'+id+'"').length-1,row?3:2);
  const radius=row?29:20;
  for(const [x,y,w,h] of [[cx-radius,cy-radius,radius*2,radius*2],label,...(row?[row]:[])]){
    assert(x>=0 && y>=0 && x+w<=harborPrint.width && y+h<=harborPrint.height,id);
    assert(x>=400 || y+h<=440 || y>=640,'QR codes must remain unobstructed');
  }
}
assert.equal(new Set(d.routes.map(r=>r.variantId)).size,6);
for(const r of d.routes){assert(r.stopIds.every(id=>poi.has(id)));assert(d.cards.some(c=>c.id===r.cardId));assert(r.segmentIds.every(id=>d.segments.some(s=>s.segmentId===id)));assert(!r.gpx);if(r.type!=='單程')assert.equal(r.stopIds[0],r.stopIds.at(-1));for(const s of r.geometry||[]){assert(s.coordinates.length>10);assert(s.coordinates.every(([lat,lon])=>lat>22&&lat<23&&lon>120&&lon<121));}assert(fs.existsSync(new URL('../assets/routes/share-'+r.variantId+'.svg',import.meta.url)));}
assert(!d.routes.find(r=>r.variantId==='love-21').stopIds.includes('greatbridge'));assert(!d.routes.find(r=>r.variantId==='pier-22').stopIds.includes('hedong'));
for(const c of d.cards){assert.equal(c.publishedAt,null);for(const h of c.hotspots){assert(poi.has(h.poiId));assert(h.x>=0&&h.x<=100&&h.y>=0&&h.y<=100);}}
for(const q of d.qr){assert(q.rawUrl.startsWith('https://reurl.cc/'));assert(q.finalUrl.startsWith('https://www.google.com/maps/dir/'));assert(q.finalUrl.includes('!3e2'));}
for(const p of d.resources){assert(poi.has(p.poiId));for(const s of p.services){assert(s.evidence.length);assert(Object.hasOwn(s,'fee'));assert(Object.hasOwn(s,'hours'));assert(Object.hasOwn(s,'purchaseRequired'));assert(Object.hasOwn(s,'lastCheckedAt'));}}
assert.equal(mapsUrl({coordinates:null}),null);assert(mapsUrl(poi.get('ruh5'),true).includes('travelmode=walking'));assert(mapsUrl(poi.get('ruh5')).includes('/maps/place/'));assert.notEqual(mapsUrl(poi.get('ruh5')),mapsUrl(poi.get('ruh5'),true));
assert.equal(JSON.parse(fs.readFileSync(new URL('../data/routes.json',import.meta.url))).find(r=>r.id==='bay').activityDistanceLabel,'活動路線約 4.5 公里');
console.log('6 variants / 5 original cards / 6 source QR / services / URLs / historical separation PASS');

// Verification is scoped: official venue hours cannot certify public water access.
for(const r of d.routes){assert(r.routeAudit.outbound);assert(r.routeAudit.inbound);assert(r.routeAudit.turn);assert(r.routeAudit.checkedAt);}
for(const r of d.resources)for(const s of r.services)if(s.existenceVerified){
  const supported=s.evidence.some(e=>e.kind==='official'&&e.url||
    (s.accessPolicy==='staff-consent'&&e.kind==='project-contact'&&e.checkedAt&&e.note));
  assert(supported);assert(s.lastCheckedAt);assert.notEqual(s.status,'verified');
}
assert.equal(poi.get('park-g-toilet').coordinates[0],22.6032925);
assert.equal(poi.get('dreammall').coordinates,null);
assert.equal(d.resources.find(r=>r.poiId==='ruh5').services[0].status,'pending');
assert.equal(d.qr.find(q=>q.id==='qr-2').distanceObservation.km,3.2);
assert.equal(d.routes.find(r=>r.variantId==='love-21').sourceDistance.label,'圖卡整體 5–6 公里');

// Service access corrections must not inherit the old blanket water warning.
const {serviceNeedsInquiry,openingHours}=await import('../js/recommendations.js');
const resources=new Map(d.resources.map(r=>[r.poiId,r]));
const metro=poi.get('kaixuan'),tram=poi.get('c3-star');
assert.deepEqual(d.routes.find(r=>r.variantId==='harbor-108').stopIds.slice(0,4),['shihjia','kaixuan','c3-star','decathlon']);
assert.notEqual(mapsUrl(metro),mapsUrl(tram),'R6 and C3 must open separate station pages');
for(const stop of [metro,tram]){
 assert.equal(stop.mapPlaces.length,1);
 assert.equal(new URL(mapsUrl(stop.mapPlaces[0],true)).searchParams.get('destination'),stop.coordinates.join(','));
 assert(resources.get(stop.poiId).interactionRadius<=10,'An entrance interaction must not open from the opposite sidewalk');
}
assert.deepEqual(resources.get('c3-star').services.map(s=>s.type),['transit']);
assert.match(resources.get('kaixuan').services.find(s=>s.type==='storage').visitorAdvice,/B1.*1 號出口.*2 號出口/);
for(const id of ['shihjia','kaixuan','hamasen']){
 const r=resources.get(id);
 assert(r.serviceLinks.some(l=>l.url.includes('6351b132')));
 for(const type of ['water','storage']){
  const s=r.services.find(s=>s.type===type);
  assert.equal(serviceNeedsInquiry(s),false);
  assert.equal(s.purchaseRequired,false);
  assert(s.operator.startsWith('捷運'));
 }
 assert.equal(r.services.find(s=>s.type==='water').fee,'免費');
 assert.match(r.display.condition,/2 小時/);
}
assert.equal(serviceNeedsInquiry(resources.get('decathlon').services[0]),false);
assert.match(resources.get('decathlon').services[0].publicNote,/左手邊/);
assert.match(resources.get('decathlon').display.condition,/不用進賣場/);
assert.equal(serviceNeedsInquiry(resources.get('ruh5').services[0]),true);
assert.equal(openingHours(poi.get('exhibition'),{display:{hours:'過期時段'}}),'每日 10:00–18:00');
assert.match(poi.get('gym').googleHours.text,/週日休息/);
console.log('Service access / MRT pricing scope / Google hours precedence PASS');

const {groupResources,detailServices}=await import('../js/recommendations.js');
const {stationLockers}=await import('../data/station-lockers.js');
const visible=id=>groupResources(d,d.routes.find(r=>r.variantId===id));
const shopId='marathons-world-kaohsiung';
for(const r of d.routes){
  const all=groupResources(d,r,{includeOnRequest:true});
  if(r.resourceOrder) assert.deepEqual(all.map(x=>x.poiId),r.resourceOrder);
  const rows=all.filter(x=>x.poiId===shopId);
  assert.equal(rows.length,r.variantId==='heart-5'?1:0);
  assert(!r.stopIds.includes(shopId));
  assert(!visible(r.variantId).some(x=>x.poiId===shopId));
  if(rows.length){
    const services=detailServices(rows[0]);
    assert.deepEqual(services.map(s=>s.type),['water','changing']);
    assert(serviceNeedsInquiry(services[0]));
    assert.equal(services[0].publicLabel,'補水｜須先詢問');
    assert.match(services[0].inquiryNote,/取得同意後再取水/);
    assert.equal(services[0].fee,null);
    assert.equal(openingHours(poi.get(shopId),rows[0]),'週一至週日 13:00–22:00');
    assert.equal(new URL(mapsUrl(poi.get(shopId).mapPlaces[0],true)).searchParams.get('destination'),'22.6557793,120.3035926');
  }
}
assert(!visible('harbor-108').some(r=>r.poiId==='ruh5'));
assert(visible('central-52').find(r=>r.poiId==='gym').services.some(s=>s.type==='shower'));
assert(!visible('heart-5').some(r=>r.poiId==='gym'));
const literature=visible('central-52').find(r=>r.poiId==='literature');
assert.match(openingHours(poi.get('literature'),literature),/國定假日休館/);
assert(!literature.services.some(s=>s.type==='water'));
const literatureWater=detailServices(literature).find(s=>s.type==='water');
assert(serviceNeedsInquiry(literatureWater));
assert.match(literatureWater.inquiryNote,/資訊檢索區/);
for(const r of d.routes)for(const item of visible(r.variantId)){
  assert(item.services.every(s=>s.type==='transit'||s.runnerAccessConfirmed));
}
for(const [station,total] of Object.entries({shihjia:40,kaixuan:72,hamasen:68,r9:92,aozihdi:76})){
  assert.equal(stationLockers[station].flatMap(([,bins])=>Object.values(bins)).reduce((a,b)=>a+b,0),total);
}
assert(visible('heart-5').find(r=>r.poiId==='aozihdi').services.some(s=>s.type==='storage'));
