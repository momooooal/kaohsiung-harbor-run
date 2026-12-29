// node scripts/browser-o1.cjs
// TEST_URL selects a deployed build. Otherwise serve the working tree.
// FAST=0 uses native animation time. Set VIDEO=1 for a manual-play WebM.
// MOBILE=1 uses a narrow touch viewport and actual touch drag input.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const env=process.env,root=path.resolve(__dirname,'..'),out=path.resolve(env.OUT||'test-results/o1');
const fast=Number(env.FAST??450),mobile=env.MOBILE==='1';
assert.ok(Number.isFinite(fast)&&fast>=0&&fast<=450,'FAST must be 0–450 ms');
fs.mkdirSync(out,{recursive:true});
const save=(name,data)=>fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(data,null,2));
const distance=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
const rotation=(a,b)=>Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)));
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

// Observe the site's rendered positions and read pixels in the same frame.
// Movement, selection and turns below all use the public controls.
function observe(fast){
  const canvas=document.querySelector('#preview-stage canvas:not(#preview-mini)');
  const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
  if(!gl||gl.isContextLost())throw Error('WebGL unavailable');
  const status=document.getElementById('preview-position');
  const raf=window.requestAnimationFrame.bind(window);
  let clock=performance.now(),previous;
  if(fast)window.requestAnimationFrame=callback=>raf(t=>{
    if(t!==previous){clock+=fast;previous=t;}
    callback(clock);
  });
  window.o1Test={};
  function record(){
    raf(record);
    const sample=window.o1Test,d=status.dataset;
    if(!sample.frames||sample.done||sample.error)return;
    if(gl.isContextLost()){sample.error='Lost WebGL context';return;}
    if(!d.metroPose||d.metroGoal!==sample.goal)return;
    const row={at:d.metroAt,step:d.metroStep,goal:d.metroGoal,door:d.metroDoor,level:d.level,
      pose:d.metroPose.split(',').map(Number),eye:d.metroCamera.split(',').map(Number),
      heading:Number(d.metroHeading),metres:Number(d.metroMeters),outside:d.outside,station:d.station};
    const frames=sample.frames,last=frames.at(-1);
    if(last&&last.metres===row.metres&&last.heading===row.heading)return;
    frames.push(row);
    if(/gate|platform|paid/i.test(row.step)||row.level.includes('B2')){
      sample.error='Unexpected paid area or gate on public route';return;
    }
    function photo(name){
      if(sample.photos[name])return;
      sample.photos[name]={frame:frames.length-1,jpeg:canvas.toDataURL('image/jpeg',.9).split(',')[1]};
    }
    if(!last)photo('start');
    if(/door|exit/.test(row.step)&&row.pose[1]>.59)photo('door'+row.door);
    if(row.pose[1]<-.4&&row.pose[1]>-3.5)photo('stair'+row.door);
    if(row.step.includes('hallTurn')&&row.step.includes('turn2'))photo('unpaid');
    if(sample.turn?row.metres===0&&last:d.stationAt===sample.goal){
      photo('arrival');sample.done=true;
    }
  }
  raf(record);
  return {width:canvas.width,height:canvas.height,webgl:gl.getParameter(gl.VERSION)};
}
async function drag(page,touch){
  const stage=page.locator('#preview-stage');
  await stage.scrollIntoViewIfNeeded();
  const box=await stage.boundingBox();
  const x=Math.round(box.x+(box.width-262)/2),y=Math.round(box.y+box.height*.55);
  if(!touch){
    await page.mouse.move(x,y);await page.mouse.down();
    await page.mouse.move(x+262,y,{steps:8});await page.mouse.up();return;
  }
  const send=(type,dx)=>touch.send('Input.dispatchTouchEvent',{
    type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y}]
  });
  await send('touchStart',0);
  for(let i=1;i<=8;i++)await send('touchMove',Math.round(262*i/8));
  await send('touchEnd');
}
async function walk(page,stops,results,label,from,goal,{turn=false,auto=false,touch=null}={}){
  const stage=page.locator('#preview-stage'),name='O1-'+label;
  await page.locator('.o1-dock select').selectOption(goal);
  // This suite exercises the fixed stairs, including a mid-flight turn.
  const stairs=page.locator('.o1-stairs');
  if(await stairs.textContent()==='改走樓梯')await stairs.click();
  await stage.focus();
  await page.evaluate(({goal,turn})=>{window.o1Test={goal,turn,frames:[],photos:{}};},{goal,turn});
  await page.waitForFunction(()=>window.o1Test.frames.length||window.o1Test.error);
  console.log('Walking',name,from,'→',goal,turn?'(turn back on stairs)':'');
  let trace;
  try{
    if(auto)await page.locator('.o1-go').click();
    else await page.keyboard.down('w');
    if(turn){
      await page.waitForFunction(()=>window.o1Test.frames.at(-1)?.pose[1]<-1.05);
      await page.keyboard.up('w');
      const heading=()=>page.locator('#preview-position').evaluate(el=>Number(el.dataset.metroHeading));
      const before=await heading();
      await drag(page,touch);
      await page.waitForFunction(h=>Math.abs(Number(document.querySelector('#preview-position').dataset.metroHeading)-h)>1.2,before);
      const side=await heading();
      assert(Math.abs(rotation(before,side)-Math.PI/2)<.13);
      await drag(page,touch);
      await page.waitForFunction(h=>Math.abs(Number(document.querySelector('#preview-position').dataset.metroHeading)-h)>1.2,side);
      const back=await heading();
      assert(Math.abs(rotation(before,back)-Math.PI)<.22);
      await page.locator('#preview-camera').click();
      assert(rotation(back,await heading())<.01);
      await stage.focus();
      await page.keyboard.down('w');
    }
    await page.waitForFunction(()=>window.o1Test.done||window.o1Test.error,null,{timeout:360000});
  }finally{
    await page.keyboard.up('w');
    trace=await page.evaluate(()=>window.o1Test);
    for(const [key,photo] of Object.entries(trace.photos)){
      const file=name+'-'+key+'.jpg';
      fs.writeFileSync(path.join(out,file),Buffer.from(photo.jpeg,'base64'));
      delete photo.jpeg;photo.file=file;
    }
    save(name,trace);
  }
  assert.ok(!trace.error,trace.error);
  const frames=trace.frames,first=frames[0],last=frames.at(-1);
  assert(distance(first.pose,stops[from].xyz)<.02,from+' starting pose');
  assert(distance(last.pose,stops[turn?from:goal].xyz)<.02,goal+' final pose');
  const steps=[...new Set(frames.map(f=>f.step).filter(Boolean))];
  const street=id=>id.startsWith('run')||id==='c14';
  const exit=id=>id==='c14'?'2':id.at(-1);
  const crossings=new Set();
  if(street(from)&&(!street(goal)||exit(from)!==exit(goal)))crossings.add(exit(from));
  if(street(goal)&&(!street(from)||exit(from)!==exit(goal)))crossings.add(exit(goal));
  for(const n of crossings){
    assert(frames.some(f=>f.step.includes('stairs'+n)&&f.pose[1]<-.4&&f.pose[1]>-4.8),'missing flight '+n);
    assert(frames.some(f=>f.step.includes('door'+n)||f.step.includes('exit'+n)),'wrong doorway '+n);
  }
  if(street(last.at))assert.equal(last.outside,'O1');else assert.equal(last.station,'O1');
  let maxStep=0,maxDoorEye=0;
  for(const [i,f] of frames.entries()){
    assert([...f.pose,...f.eye,f.metres,f.heading].every(Number.isFinite),'Invalid frame');
    if(!i)continue;
    const prev=frames[i-1];
    const gap=distance(prev.pose,f.pose);
    maxStep=Math.max(maxStep,gap);
    if(/door|exit/.test(f.step)&&/door|exit/.test(prev.step)){
      maxDoorEye=Math.max(maxDoorEye,distance(prev.eye,f.eye));
      assert(rotation(prev.heading,f.heading)<.09,'heading discontinuity at threshold');
    }
    if(!turn)assert(f.metres>=prev.metres);
  }
  assert(maxStep<1.25,'Foot discontinuity '+maxStep);
  assert(maxDoorEye<2.5,'Camera discontinuity '+maxDoorEye);
  results.passed.push({name,from,goal,turn,frames:frames.length,maxStep,maxDoorEye,steps,first:first.pose,last:last.pose});
  save('results',results);
}
(async()=>{
  const {o1Stops}=await import('../js/o1-path.js');
  const server=env.TEST_URL?null:await serve();
  const url=new URL(env.TEST_URL||'http://127.0.0.1:'+server.address().port+'/');
  url.hash='/explore/run/harbor-108/from/o1-run1';
  const results={url:url.href,fast,mobile,passed:[],errors:[]};
  let browser,page;
  try{
    browser=await chromium.launch({channel:env.CHANNEL||'msedge',headless:true,
      args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-renderer-backgrounding','--mute-audio']});
    page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:812,height:650},
      deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,recordVideo:env.VIDEO==='1'?{dir:out}:undefined});
    page.setDefaultTimeout(120000);
    page.on('pageerror',e=>results.errors.push(String(e)));
    page.on('console',m=>{if(m.type()==='error'&&/WebGL|shader/i.test(m.text()))results.errors.push(m.text());});
    const files=new Set();
    page.on('response',r=>{if(/\/(o1-|route-preview\.js|station-entrance\.js)/.test(r.url()))files.add(r.url().split('/').at(-1));});
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.locator('#preview-start').click();
    await page.locator('.o1-dock select').waitFor();
    results.screen=await page.evaluate(observe,fast);
    results.files=[...files];
    const touch=mobile?await page.context().newCDPSession(page):null;
    const leg=(...args)=>walk(page,o1Stops,results,...args);
    for(const n of ['1','2']){
      const start='run'+n,hall='hall'+n,other='run'+(3-Number(n));
      await leg(n+'-turn',start,hall,{turn:true,touch});
      await leg(n+'-enter',start,hall);
      await leg(n+'-same',hall,start);
      await leg(n+'-reenter',start,hall);
      if(n==='2'){
        await leg('wc',hall,'wc',{auto:true});
        await leg('wc-return','wc',hall,{auto:true});
      }
      await leg(n+'-other',hall,other);
    }
    await leg('transfer','run1','c14',{auto:true});
    await leg('transfer-return','c14','run1',{auto:true});
    assert.deepEqual(results.errors,[]);
    console.log('PASS',results.passed.length,'O1 WebGL walks');
  }catch(error){
    results.errors.push(String(error));
    if(page){
      results.failure=await page.locator('#preview-position').evaluate(o=>({...o.dataset,text:o.textContent})).catch(()=>null);
      await page.screenshot({path:path.join(out,'failure.jpg'),timeout:10000}).catch(()=>{});
    }
    throw error;
  }finally{
    save('results',results);
    if(page)await page.close();
    await browser?.close();server?.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
