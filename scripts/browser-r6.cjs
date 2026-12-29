// Run on an existing local preview or set TEST_URL to the published root.
// OUT receives WebGL screenshots and the full UI position trace. FAST=0
// preserves wall time. Accelerated runs only change the animation clock.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const env=process.env,fast=Number(env.FAST??450);
assert(Number.isFinite(fast)&&fast>=0&&fast<=450);
const url=new URL(env.TEST_URL||'http://localhost:8789/');
url.hash='/explore/run/harbor-108';
const out=path.resolve(env.OUT||'test-results/r6');
fs.mkdirSync(out,{recursive:true});
const report={url:url.href,fast,passed:[],errors:[]};

function observe(ms){
  const canvas=document.querySelector('#preview-stage canvas:not(#preview-mini)');
  const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
  if(!gl||gl.isContextLost())throw Error('WebGL unavailable');
  const raf=requestAnimationFrame.bind(window),status=document.querySelector('#preview-position');
  let clock=performance.now(),last;
  if(ms)window.requestAnimationFrame=cb=>raf(t=>{
    if(t!==last){clock+=ms;last=t;}
    cb(clock);
  });
  window.r6Trace=[];
  function sample(){
    raf(sample);
    const d=status.dataset,act=document.querySelector('#metro-act');
    const row={...d,text:status.textContent,button:act.hidden?'':act.textContent};
    if(gl.isContextLost())row.error='Lost WebGL context';
    if(JSON.stringify(window.r6Trace.at(-1))!==JSON.stringify(row))window.r6Trace.push(row);
  }
  raf(sample);
  return {w:canvas.width,h:canvas.height,version:gl.getParameter(gl.VERSION)};
}

async function run(page){
  const loc=s=>page.locator(s),stage=loc('#preview-stage'),target=loc('#metro-target'),act=loc('#metro-act');
  const entry=loc('.metro-panel .station-entry b'),stepsButton=loc('#metro-steps');
  const state=()=>loc('#preview-position').evaluate(o=>({...o.dataset,text:o.textContent}));
  const trace=()=>page.evaluate(()=>window.r6Trace);
  const mark=()=>page.evaluate(()=>window.r6Trace.length);
  const frames=from=>page.evaluate(i=>window.r6Trace.slice(i),from);
  const screenshot=async name=>{
    await stage.screenshot({path:path.join(out,name+'.jpg'),quality:88,timeout:30000});
  };
  const pass=async name=>{
    report.passed.push({name,state:await state(),frame:await mark()});
    console.log('PASS',name);
  };
  const until=async (key,value)=>page.waitForFunction(([k,v])=>{
    const d=document.querySelector('#preview-position').dataset;
    return k==='ride'?!!d.ridePhase:k==='finish'?document.querySelector('#metro-act').textContent==='繼續跑步':
      k==='button'?document.querySelector('#metro-act').textContent===v&&!document.querySelector('#metro-act').hidden:
      k==='metres'?Number(d.metroMeters)>=v:d[k]===v;
  },[key,value],{timeout:240000});
  const advance=async (key,value)=>{
    await stage.focus();
    await page.keyboard.down('w');
    try{await until(key,value);}finally{await page.keyboard.up('w');}
    return state();
  };
  const reach=id=>advance('metroAt',id);
  async function rejoin(){
    await loc('#metro-back').click();
    await advance('finish');
    await act.click();
    await page.waitForFunction(()=>!document.querySelector('#preview-position').dataset.metroGoal&&
      !document.querySelector('#preview-mode').disabled);
    await loc('#metro-back').waitFor({state:'hidden'});
  }
  async function mainStop(mode){
    await loc('#preview-mode').selectOption(mode);
    await loc('#preview-stop').selectOption('kaixuan');
    await entry.filter({hasText:mode==='wheelchair'?'凱旋站・1 號出口':'凱旋站・3 號出口'}).waitFor();
    assert.equal(await loc('#metro-walk').innerText(),mode==='wheelchair'?'從這裡搭電梯進站':'從這裡進站');
  }
  async function ride(){
    const on=await advance('ride');
    assert.equal(on.metroDoor,'3');
    await until('ridePhase','');
    const off=await state();
    assert(Number(off.metroPose.split(',')[1])-Number(on.metroPose.split(',')[1])>5.5,'Hands-off ascent failed');
    await reach('street3');
    assert.equal((await state()).outside,'R6');
  }
  async function service(){
    await loc('select[aria-label="沿途服務資訊"]').selectOption('kaixuan');
    if(await loc('#service-visit').isVisible())
      await loc('#service-visit .metro-option').filter({hasText:'查看站內服務'}).click();
    await entry.filter({hasText:'凱旋站'}).waitFor();
    assert.equal(await target.locator('option[value^="preview-"]').count(),3);
    assert.equal(await target.inputValue(),'');
  }
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await loc('#preview-origin').selectOption('R6');
  await loc('#preview-start').click();
  await until('metroGoal','base3');
  report.screen=await page.evaluate(observe,fast);
  await screenshot('origin');
  assert.equal((await state()).outside,'R6');
  await reach('base3');
  await pass('R6 outdoor start to B1 by stair 3');

  // Stop in the long corridor, turn in place and walk back with W.
  await target.selectOption('wc');
  await until('metroGoal','wc');
  await advance('metres',Number((await state()).metroMeters)+24);
  await stage.evaluate(el=>el.scrollIntoView({block:'center'}));
  const box=await stage.boundingBox(),before=await state();
  const x=box.x+box.width/2,y=box.y+box.height*.63;
  await page.mouse.move(x-262,y);await page.mouse.down();
  await page.mouse.move(x+262,y,{steps:6});await page.mouse.up();
  await page.waitForFunction(h=>Math.cos(Number(document.querySelector('#preview-position').dataset.metroHeading)-h)<-.97,
    Number(before.metroHeading),{timeout:15000});
  assert.equal((await state()).metroPose,before.metroPose);
  await reach('base3');
  assert.equal((await state()).metroGoal,'base3');
  await pass('Drag 180 degrees in hall, W retraces the corridor');
  await act.click();await ride();
  await screenshot('exit3');
  await pass('Up escalator 3 continues after keyup');
  await rejoin();

  // Walk across the trigger on both legs. Passing it cannot enter a station.
  await mainStop('run');
  const at=Number((await state()).distance);
  for(const [key,side] of [['s',-1],['w',1],['s',-1]]){
    await stage.focus();await page.keyboard.down(key);
    try{
      await page.waitForFunction(([at,side])=>side*(Number(document.querySelector('#preview-position').dataset.distance)-at)>=2,
        [at,side],{timeout:20000});
    }finally{await page.keyboard.up(key);}
    assert.equal((await state()).metroAt,undefined);
    assert.match(await entry.innerText(),/凱旋站・3 號出口/);
  }
  await loc('#preview-travel').selectOption({index:1});
  await loc('#metro-walk').click();
  await until('metroGoal','base3');
  await reach('base3');
  await target.selectOption('street3');
  await stepsButton.filter({hasText:'改走樓梯'}).click();
  await stepsButton.filter({hasText:'搭電扶梯'}).waitFor();
  const stepStart=await mark();
  await reach('street3');
  assert(!(await frames(stepStart)).some(f=>f.ridePhase));
  await pass('Forward, reverse and free exploration near 3, walk in and return by fixed stair');
  // Exit, turn towards the mouth and hold W. Auto-guidance must not
  // drop the held key when focus moves from outdoors to the concourse.
  await stage.evaluate(el=>el.scrollIntoView({block:'center'}));
  const outside=await state(),rect=await stage.boundingBox();
  const cx=rect.x+rect.width/2,cy=rect.y+rect.height*.63;
  await page.mouse.move(cx-262,cy);await page.mouse.down();
  await page.mouse.move(cx+262,cy,{steps:6});await page.mouse.up();
  await page.waitForFunction(h=>Math.cos(Number(document.querySelector('#preview-position').dataset.metroHeading)-h)<-.97,
    Number(outside.metroHeading),{timeout:15000});
  await stage.focus();await page.keyboard.down('w');
  try{
    await page.waitForFunction(()=>document.querySelector('#preview-position').dataset.metroAt==='base3',null,{timeout:45000});
  }finally{await page.keyboard.up('w');}
  await pass('Street 3 turn and held reentry without pressing W again');
  await target.selectOption('street3');
  await stepsButton.waitFor();
  if(await stepsButton.innerText()==='搭電扶梯')await stepsButton.click();
  await ride();
  await rejoin();await loc('#preview-travel').selectOption({index:0});

  await mainStop('walk');
  await service();
  assert.match(await entry.innerText(),/凱旋站・3 號出口/);
  const start=await mark();
  await target.selectOption('wc');
  await until('metroGoal','wc');
  await reach('wc');
  await screenshot('wc');
  const toWC=await frames(start),steps=[...new Set(toWC.map(r=>r.metroStep).filter(Boolean))];
  const ordered=['base3-out3','base3-hall3','hall3-nw','nw-pass','pass-sw','sw-corner','corner-bend','bend-rest','rest-wc'];
  assert.deepEqual(steps.filter(s=>ordered.includes(s)),ordered);
  assert(!toWC.some(f=>/street1|base1|gate/.test(f.metroStep)||f.ridePhase));
  await pass('Services via 3 to exit 1 side WC along unpaid hall');
  await target.selectOption('street3');
  await ride();await rejoin();
  await pass('Return from WC via 3 and resume run');

  await service();
  await target.selectOption('preview-1');
  await until('metroAt','street1');
  assert.equal(await target.inputValue(),'base1');
  await stepsButton.filter({hasText:'搭電扶梯'}).click();
  await advance('ride');await until('ridePhase','');
  await reach('base1');
  await pass('Explicit entrance 1 preview and descending escalator');
  await target.selectOption('street1');
  await reach('street1');await rejoin();

  await mainStop('wheelchair');
  const wheel=await mark();
  await loc('#metro-walk').click();
  await until('metroGoal','wait1d');
  await advance('button','呼叫電梯');await act.click();
  await advance('button','搭往B1 穿堂');await act.click();
  await reach('wait1d');
  const ramp=await frames(wheel);
  assert(ramp.some(f=>f.metroStep==='cab1u-cab1d'));
  assert(!ramp.some(f=>f.ridePhase||/out[123]|base[123]/.test(f.metroStep)));
  assert.equal((await state()).metroDoor,'1');
  await screenshot('lift');
  await pass('Wheelchair from approach 3 via the exterior walk and lift 1');
  assert(!(await trace()).some(f=>f.error||f.level==='2'||/需持票通過閘門|・付費區/.test(f.text)));
}

(async()=>{
  const browser=await chromium.launch({channel:env.CHANNEL||'msedge',headless:true,
    args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-renderer-backgrounding','--mute-audio']});
  const page=await browser.newPage({viewport:{width:902,height:690},deviceScaleFactor:1});
  page.setDefaultTimeout(120000);
  page.on('pageerror',e=>report.errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error'&&/WebGL|shader/i.test(m.text()))report.errors.push(m.text());});
  try{
    await run(page);assert.deepEqual(report.errors,[]);
  }catch(e){
    report.errors.push(String(e));
    console.error(await page.locator('#preview-position').evaluate(o=>({...o.dataset,text:o.textContent})).catch(()=>null));
    await page.screenshot({path:path.join(out,'failure.jpg'),timeout:10000}).catch(()=>{});
    throw e;
  }finally{
    report.frames=await page.evaluate(()=>window.r6Trace).catch(()=>[]);
    fs.writeFileSync(path.join(out,'r6.json'),JSON.stringify(report,null,2));
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
