// node scripts/browser-stations.cjs
// TEST_URL defaults to an ephemeral localhost server. IDS=R6-3,R8-7 selects
// entrances. OUT sets the evidence directory. FAST=0 keeps the real clock.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const env=process.env,root=path.resolve(__dirname,'..');
const out=path.resolve(env.OUT||'test-results/stations');
const fast=Number(env.FAST??450);
assert.ok(Number.isFinite(fast)&&fast>=0&&fast<=450,'FAST must be 0–450 ms');
const config=[
  ['harbor-108','R7','shihjia','1234'],['harbor-108','R6','kaixuan','312'],
  ['central-52','R8','r8','2345671'],['central-52','R9','r9','123'],
  ['heart-5','R13','aozihdi','4321']
];
const all=config.flatMap(([,code,,numbers])=>[...numbers].map(n=>code+'-'+n));
const ids=env.IDS?env.IDS.split(',').map(s=>s.trim().toUpperCase()):all;
assert.ok(ids.every(id=>all.includes(id))&&new Set(ids).size===ids.length,'Unknown or duplicate entrance in IDS');
fs.mkdirSync(out,{recursive:true});
const save=(file,data)=>fs.writeFileSync(path.join(out,file),JSON.stringify(data,null,2));

async function serve(){
  const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json',
    '.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.gpx':'application/gpx+xml'};
  const server=http.createServer((req,res)=>{
    const name=new URL(req.url,'http://localhost/').pathname;
    const file=path.resolve(root,'.'+(name==='/'?'/index.html':decodeURIComponent(name)));
    if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
    fs.readFile(file,(err,bytes)=>{
      if(err){res.writeHead(404);return res.end();}
      res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
      res.end(bytes);
    });
  });
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  return server;
}

// Observe the rendered position output. The only acceleration is the clock
// fed to animation frames. Inputs, route choice, rider physics, WebGL and
// camera updates all run in the site. Take each JPG on its rendered frame.
function observe(fast){
  const canvas=document.querySelector('#preview-stage canvas:not(#preview-mini)');
  const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
  if(!gl||gl.isContextLost())throw Error('WebGL unavailable');
  const status=document.getElementById('preview-position');
  const raf=window.requestAnimationFrame.bind(window);
  const probe=document.createElement('canvas');
  probe.width=32;probe.height=18;
  const pixels=probe.getContext('2d',{willReadFrequently:true});
  let clock=performance.now(),previous;
  if(fast)window.requestAnimationFrame=callback=>raf(time=>{
    if(time!==previous){clock+=fast;previous=time;}
    callback(clock);
  });
  window.stationTest={};
  function record(){
    raf(record);
    const test=window.stationTest;
    if(!test.frames||test.done||test.error)return;
    const d=status.dataset;
    if(gl.isContextLost()){test.error='Lost WebGL context';return;}
    if(!d.metroPose||d.metroGoal!==test.goal)return;
    const row={at:d.metroAt,step:d.metroStep,goal:d.metroGoal,door:d.metroDoor,
      pose:d.metroPose.split(',').map(Number),heading:Number(d.metroHeading),
      outside:d.outside,station:d.station,level:Number(d.level),ride:d.ridePhase,metres:Number(d.metroMeters)};
    const frames=test.frames,last=frames.at(-1);
    if(last&&last.metres===row.metres&&last.at===row.at&&last.step===row.step)return;
    frames.push(row);
    if(d.metroAction==='gate'||/需持票通過閘門|・付費區/.test(status.textContent)||row.level===2){
      test.error='Entered paid area or encountered gate';return;
    }
    function photo(name){
      if(test.photos[name])return;
      // Ensure we're saving the drawn scene, not a cleared back buffer.
      pixels.drawImage(canvas,0,0,probe.width,probe.height);
      const rgba=pixels.getImageData(0,0,probe.width,probe.height).data;
      if(!rgba.some((v,i)=>Math.abs(v-rgba[i%4])>2))test.error='Uniform WebGL frame at '+name;
      const url=canvas.toDataURL('image/jpeg',.88);
      test.photos[name]={frame:frames.length-1,jpeg:url.split(',')[1]};
    }
    if(test.leg==='enter'){
      if(!last)photo('street');
      if(row.pose[1]<-.4&&row.pose[1]>-3.5)photo('threshold');
    }
    if(row.at===test.goal){
      if(test.leg==='enter')photo('B1');
      if(test.leg==='same'||test.leg==='other')photo(test.leg);
      test.done=true;
    }
  }
  raf(record);
  return {width:canvas.width,height:canvas.height,webgl:gl.getParameter(gl.VERSION)};
}

async function traverse(page,id,leg,goal){
  const stage=page.locator('#preview-stage');
  await stage.focus();
  await page.evaluate(({leg,goal})=>{window.stationTest={leg,goal,frames:[],photos:{}};},{leg,goal});
  let trace;
  try{
    await page.waitForFunction(()=>window.stationTest.frames.length||window.stationTest.error,null,{timeout:30000});
    if(!await page.evaluate(()=>window.stationTest.done||window.stationTest.error))await page.keyboard.down('w');
    await page.waitForFunction(()=>window.stationTest.done||window.stationTest.error,null,{timeout:240000});
  }finally{
    await page.keyboard.up('w');
    trace=await page.evaluate(()=>window.stationTest);
    for(const [name,photo] of Object.entries(trace.photos)){
      const file=id+'-'+name+'.jpg';
      fs.writeFileSync(path.join(out,file),Buffer.from(photo.jpeg,'base64'));
      delete photo.jpeg;photo.file=file;
    }
    save(id+'-'+leg+'.json',trace);
    assert.ok(!trace.error,trace.error);
  }
  return trace.frames;
}

function verify(plan,frames,from,to,n){
  const distance=(p,q)=>Math.hypot(p[0]-q.x,p[1]-q.y,p[2]-q.z);
  for(const [point,node] of [[frames[0],from],[frames.at(-1),to]]){
    assert.equal(point.at,node);
    assert.ok(distance(point.pose,plan.nodes[node])<.02,node+' is not at its surveyed position');
    if(node.startsWith('street')){
      assert.equal(point.outside,plan.code);
      assert.equal(point.level,0);
      assert.equal(point.door,node.slice(6));
    }else{
      assert.equal(point.station,plan.code);
      assert.equal(point.level,1);
    }
  }
  const gateSteps=new Set(plan.edges.filter(e=>e.kind==='gate').map(e=>e.a.id+'-'+e.b.id));
  assert.ok(frames.some(f=>f.pose[1]<-.4&&f.pose[1]>-3.5),'No intermediate stair pose');
  const ascending=to.startsWith('street');
  const mouth=ascending&&plan.code==='R9'&&n==='1'?'rideTop':'out'+n;
  assert.ok(frames.some(f=>f.step.split('-').includes(mouth)&&f.pose[1]<-.4),'Wrong stair mouth '+mouth);
  let maxStep=0;
  for(const [i,f] of frames.entries()){
    assert.equal(f.goal,to);
    assert.equal(f.station||f.outside,plan.code);
    assert.ok(!gateSteps.has(f.step)&&f.level!==2,'Unexpected gate or platform');
    assert.ok([...f.pose,f.heading,f.metres].every(Number.isFinite),'Missing or invalid pose');
    if(i){
      const prior=frames[i-1];
      assert.ok(f.metres>=prior.metres);
      maxStep=Math.max(maxStep,Math.hypot(...f.pose.map((v,k)=>v-prior.pose[k])));
    }
  }
  assert.ok(maxStep<3,'Position discontinuity of '+maxStep+' m');
  return {from,to,frames:frames.length,maxStep,steps:[...new Set(frames.map(f=>f.step).filter(Boolean))],
    first:frames[0].pose,last:frames.at(-1).pose};
}

async function visit(page,code,service,numbers,selected,rejoin,results){
  const {makePlan,hallAt}=await import('../js/metro-plan.js');
  const plan=makePlan(code),first=selected[0];
  const loc=s=>page.locator(s);
  await loc('select[aria-label="沿途服務資訊"]').selectOption(service);
  if(await loc('#service-visit').isVisible())
    await loc('#service-visit .metro-option').filter({hasText:'查看站內服務'}).click();
  const target=loc('#metro-target');
  await target.waitFor();
  const entry=loc('.metro-panel .station-entry b');
  assert((await entry.innerText()).includes(plan.name+'站'));
  assert.equal(await target.locator('option[value^="preview-"]').count(),numbers.length);
  await target.selectOption('preview-'+first);
  await loc('#metro-guide').waitFor();
  assert.equal(await target.inputValue(),hallAt(plan,first));
  assert.equal(await target.locator('option[value^="preview-"]').count(),0);
  for(const [i,n] of selected.entries()){
    const id=code+'-'+n,hall=hallAt(plan,n),street='street'+n;
    const next=selected.length>1?selected[(i+1)%selected.length]:numbers[(numbers.indexOf(n)+1)%numbers.length];
    const record={id,other:code+'-'+next};
    console.log('Walking',id,'→ B1 →',id,'→ B1 →',record.other);
    if(i)await target.selectOption(hall);
    record.enter=verify(plan,await traverse(page,id,'enter',hall),street,hall,n);
    await target.selectOption(street);
    record.same=verify(plan,await traverse(page,id,'same',street),hall,street,n);
    await loc('#metro-act').click();
    record.reenter=verify(plan,await traverse(page,id,'reenter',hall),street,hall,n);
    await target.selectOption('street'+next);
    record.otherExit=verify(plan,await traverse(page,id,'other','street'+next),hall,'street'+next,next);
    results.passed.push(record);
    save('results.json',results);
    console.log('PASS',id);
  }
  if(rejoin){
    await loc('#metro-back').click();
    await page.waitForFunction(()=>document.querySelector('#preview-position').dataset.metroGoal!==window.stationTest.goal||
      document.querySelector('#metro-act').textContent==='繼續跑步');
    const join=await loc('#preview-position').getAttribute('data-metro-goal');
    const frames=await traverse(page,code,'return',join);
    assert.equal(frames.at(-1).at,join);
    assert.ok(frames.every(f=>f.level===0),'Return to route left the street');
    await loc('#metro-act').click();
    // A nearby entrance can present its entry prompt on this very frame.
    await page.waitForFunction(()=>!document.querySelector('#preview-position').dataset.metroGoal&&
      !document.querySelector('select[aria-label="沿途服務資訊"]').disabled);
    await loc('#metro-back').waitFor({state:'hidden'});
  }
}

(async()=>{
  const server=env.TEST_URL?null:await serve();
  const base=env.TEST_URL||'http://127.0.0.1:'+server.address().port+'/';
  const results={base,fast,ids,routes:[],passed:[],errors:[]};
  let browser;
  try{
    browser=await chromium.launch({channel:env.CHANNEL||'msedge',headless:true,
      args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-renderer-backgrounding','--mute-audio']});
    for(const route of new Set(config.map(c=>c[0]))){
      const batch=config.filter(([r,code])=>r===route&&ids.some(id=>id.startsWith(code+'-')));
      if(!batch.length)continue;
      const url=new URL(base);url.hash='/explore/run/'+route;
      const page=await browser.newPage({viewport:{width:812,height:650},deviceScaleFactor:1});
      page.setDefaultTimeout(120000);
      page.on('pageerror',e=>results.errors.push(String(e)));
      page.on('console',m=>{if(m.type()==='error'&&/WebGL|shader/i.test(m.text()))results.errors.push(m.text());});
      const files=new Set();
      page.on('response',r=>{if(/\/(metro-|route-preview\.js)/.test(r.url()))files.add(r.url().split('/').at(-1));});
      try{
        await page.goto(url.href,{waitUntil:'domcontentloaded'});
        await page.locator('#preview-start').click();
        await page.locator('#metro-target').waitFor({state:'attached'});
        await page.locator('#preview-mode').selectOption('walk');
        const screen=await page.evaluate(observe,fast);
        results.routes.push({route,url:url.href,screen,files:[...files]});
        for(const [i,[,code,service,numbers]] of batch.entries()){
          const selected=ids.filter(id=>id.startsWith(code+'-')).map(id=>id.split('-')[1]);
          await visit(page,code,service,numbers,selected,i+1<batch.length,results);
        }
        assert.deepEqual(results.errors,[]);
      }catch(error){
        results.errors.push(String(error));
        const state=await page.locator('#preview-position').evaluate(o=>({...o.dataset,text:o.textContent})).catch(()=>null);
        console.error(route,state);
        await page.screenshot({path:path.join(out,route+'-failure.jpg'),timeout:10000}).catch(()=>{});
        throw error;
      }finally{await page.close();}
    }
    assert.equal(results.passed.length,ids.length);
    console.log('PASS',ids.length,'entrances in',results.routes.length,'WebGL pages');
  }finally{
    save('results.json',results);
    await browser?.close();server?.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
