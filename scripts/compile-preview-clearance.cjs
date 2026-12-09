// Build short, metre-scale 3D walking offsets from the actual rendered solids.
// The geographic recommendation and its published mileage are not modified.
const {chromium}=require('playwright'),fs=require('node:fs');
const data=require('../data/recommendations.json'),base=process.env.TEST_URL||'http://localhost:8789/';
(async()=>{const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'msedge'})});try{
 const p=await b.newPage();p.setDefaultTimeout(75000);await p.route('**/js/preview-surroundings.js',async request=>{
   const response=await request.fetch();
   const body=(await response.text()).replace('export function mappedSurroundings(', 'function makeMappedSurroundings(')
     +'\nexport function mappedSurroundings(...args){return window.compilerSurroundings=makeMappedSurroundings(...args)}';
   await request.fulfill({response,body});
 });await p.goto(base);await p.waitForFunction(()=>window.THREE);
 await p.evaluate(()=>{const O=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends O{constructor(...args){super(...args);const draw=this.render;this.render=function(s,c){window.currentScene=s;return draw.call(this,s,c);};}};});
 const {previewCourse,clearanceGeometry}=await import('../js/preview-course.js');
 const result={...(await import('../data/preview-clearance.js')).default};
 const routes=data.routes.filter(route=>!process.env.ROUTE||route.variantId===process.env.ROUTE);
 for(const r of routes){
  const course=previewCourse(r);
  await p.evaluate(id=>location.hash='/explore/run/'+id,r.variantId);await p.locator('#preview-start').click();await p.waitForFunction(()=>document.querySelector('#preview-position')?.textContent.includes('%'));await p.locator('#preview-pause').click();
  const report=await p.evaluate(async ({raw,id,start})=>{
    const {stationWalkingPoint}=await import('./js/shihjia-alignment.js');
    const {corridorCollisions}=await import('./js/route-collision.js');
    const V=(x,z)=>new THREE.Vector3(x,0,z),pts=[];
    for(const [index,[y,x]] of raw.entries()){
      const projected=V((x-120.29)*102820,(22.61-y)*110750);
      const v=index<start?stationWalkingPoint(id,projected):projected;
      if(!pts.length||pts.at(-1).distanceTo(v)>.05)pts.push(v);
    }
    const solids=corridorCollisions(pts);
    for(const o of currentScene.children)if(o.isScene||o.isGroup&&!o.name)solids.add(o);
    if(id==='central-52'){
      // The app streams nearby façades and tests them during movement. The
      // initial scene at the library contains only the first few blocks.
      const seen=new Set(),mapped=window.compilerSurroundings;
      for(const point of pts){
        mapped.update(point);
        for(const mesh of mapped.buildings.children){
          if(!mesh.isMesh||seen.has(mesh))continue;
          seen.add(mesh);solids.add(mesh);
        }
      }
    }
    const rows=[{p:pts[0],index:0,t:0,s:0}],hot=[];
    function clear(a,b){
      const d=b.clone().sub(a).normalize();
      for(const h of [.45,1.05])for(const side of [-.23,0,.23]){
        const v=new THREE.Vector3(d.z*side,h,-d.x*side);
        if(Number.isFinite(solids.distance(a.clone().add(v),b.clone().add(v))))return false;
      }
      return true;
    }
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],len=a.distanceTo(b),n=Math.ceil(len/1.35);
      for(let j=1;j<=n;j++){
        const p=a.clone().lerp(b,j/n),prev=rows.at(-1);
        if(!clear(prev.p,p))hot.push(rows.length);
        rows.push({p,index:i,t:j/n,s:prev.s+len/n});
      }
    }
    const spans=[];for(const i of hot){let l=i-1,h=i;while(l>0&&rows[i].s-rows[l].s<14)l--;while(h<rows.length-1&&rows[h].s-rows[i].s<14)h++;
      if(spans.length&&l<=spans.at(-1)[1])spans.at(-1)[1]=h;else spans.push([l,h]);}
    const shifts=new Map(),failed=[];
    for(const [lo,hi] of spans){
      let last=[{x:rows[lo].p,side:0,cost:0}];
      for(let i=lo+1;i<=hi;i++){
        const row=rows[i],d=rows[Math.min(rows.length-1,i+1)].p.clone().sub(rows[i-1].p).normalize(),levels=[];
        const step=row.s-rows[i-1].s;
        for(let j=-12;j<=12;j++){
          if(i===hi&&j!==0)continue;
          const side=j*.4,x=row.p.clone().add(V(-d.z*side,d.x*side));
          let best=null;
          for(const prev of last){if(Math.abs(side-prev.side)>Math.max(.41,step*.85))continue;
            const cost=prev.cost+(side*side*.14+.08)*step+Math.abs(side-prev.side)*1.8;
            if((!best||cost<best.cost)&&clear(prev.x,x))best={x,side,cost,prev,i};}
          if(best)levels.push(best);
        }
        last=levels;if(!last.length)break;
      }
      if(!last.length){failed.push(hot.filter(i=>i>=lo&&i<=hi).map(i=>[rows[i].index,rows[i].p.x.toFixed(),rows[i].p.z.toFixed()]));continue;}
      let head=last[0];while(head.prev){shifts.set(head.i,head.x);head=head.prev;}
    }
    const edits={},changed=new Set();
    for(const [i,x] of shifts)if(x.distanceTo(rows[i].p)>.009){changed.add(rows[i].index);if(rows[i].t===1)changed.add(rows[i].index+1);}
    rows.forEach((row,i)=>{if(i&&changed.has(row.index)){
      const x=shifts.get(i)||row.p;(edits[row.index]??=[]).push([+x.x.toFixed(3),+x.z.toFixed(3)]);}});
    for(const [index,list] of Object.entries(edits)){
      const compact=[],a=pts[Number(index)-1];let last=[a.x,a.z];
      for(let i=0;i<list.length;i++){
        const p=list[i],q=list[i+1];
        if(q){const dx=q[0]-last[0],dz=q[1]-last[1],len=Math.hypot(dx,dz);
          const cross=Math.abs((p[0]-last[0])*dz-(p[1]-last[1])*dx);
          if(len>.001&&cross/len<.0015)continue;}
        compact.push(p);last=p;
      }
      edits[index]=compact;
    }
    return {edits,failed,hits:hot.length};
  },{raw:course.coordinates,id:r.variantId,start:course.start});
  if(report.failed.length)throw Error(r.variantId+' 無法接通 '+JSON.stringify(report.failed));
  result[r.variantId]={edges:report.edits,geometry:require('node:crypto').createHash('sha256').update(JSON.stringify(clearanceGeometry(r,course))).digest('hex')};console.log(r.variantId,report.hits,'obstructed samples;',Object.keys(report.edits).length,'adjusted edges;',JSON.stringify(report.failed));
  if(r!==routes.at(-1)){
    await p.evaluate(()=>location.hash='/');await p.locator('#preview-start').waitFor({state:'detached'});
  }
 }
 fs.writeFileSync('data/preview-clearance.js','// Scene-only offsets in local metres, keyed by original end vertex. Generated by scripts/compile-preview-clearance.cjs.\nexport default '+JSON.stringify(result)+';\n');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
