// TEST_URL points at the deployed site or project server, OUT is outside Pages.
// The accelerated pass shortens the animation clock only. Use FAST=0 for real time.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const env=process.env,folder=env.OUT+'/';
fs.mkdirSync(folder,{recursive:true});
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog','--mute-audio','--disable-renderer-backgrounding']});
let p;
try{
for(const code of (env.LIST||'R13 R8 R9 R7 R6 O1').split(' ')){
  const n={O1:'2',R13:'4',R8:'2',R9:'1',R7:'1',R6:'3'}[code],o=code==='O1';
  const r={R13:'heart-5',R8:'central-52',R9:'central-52'}[code]||'harbor-108';
  const view=env.PHONE?{width:390,height:844}:{width:904,height:710};
  p=await browser.newPage({viewport:view,deviceScaleFactor:1,isMobile:!!env.PHONE,hasTouch:!!env.PHONE});
  p.setDefaultTimeout(110000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
  const q=s=>p.locator(s),click=s=>env.PHONE?q(s).tap():q(s).click(),hold=t=>p.waitForTimeout(t);
  const stage=q('#preview-stage'),dock='.station-dock:not([hidden])',sel=q(dock+' select');
  const act=o?'.o1-act':'#metro-act',go=o?'.o1-go':'#metro-guide',back=o?'.o1-return':'#metro-back';
  const url=env.TEST_URL+'#/explore/run/'+r+'/from/'+(o?'o1-run2':'metro-'+code.toLowerCase()+'-'+n);
  const state=()=>q('#preview-position').evaluate(s=>({...s.dataset,txt:s.textContent}));
  await p.goto(url,{waitUntil:'domcontentloaded'});await click('#preview-start');await sel.waitFor();await hold(300);
  console.log('start',code,await sel.inputValue());
  await click('#preview-camera');
  await p.evaluate(fast=>{
    const canvas=document.querySelector('#preview-stage canvas:not(#preview-mini)');
    if(!canvas.getContext('webgl2'))throw Error('No WebGL2');
    let raf=requestAnimationFrame.bind(window),t0,c=performance.now();
    if(fast)window.requestAnimationFrame=cb=>raf(t=>{if(t0!==t){c+=fast;t0=t}cb(c)});
    window.shot=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(canvas.toDataURL('image/jpeg',.9).split(',')[1])));
  },Number(env.FAST??420));
  const shot=async name=>fs.writeFileSync(folder+code+'-'+name+'.jpg',Buffer.from(await p.evaluate(()=>shot()),'base64'));
  async function screen(name){
    assert.equal(await q(dock).count(),1);
    assert.equal(await q('select[aria-label="沿途服務資訊"]').isDisabled(),true,code+' locks street lookup');
    assert.equal(await q('.service-note:visible,.service-pin:visible').count(),0,code+' no stale street services');
    await q('.run-screen').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await hold(200);
    await p.screenshot({path:folder+code+'-'+name+'.jpg',quality:88});
    const ok=await q(dock).evaluate(e=>{
      const b=e.getBoundingClientRect(),stage=document.querySelector('#preview-stage').getBoundingClientRect();
      const pad=document.querySelector('[data-move]').getBoundingClientRect();
      return [b.left>=0&&b.right<=innerWidth+1,e.scrollWidth<=e.clientWidth+1,b.top>=stage.bottom-1,pad.top>=b.bottom-1,stage.height>115];
    });
    assert.ok(ok.every(Boolean),code+' '+name+' layout '+ok);
  }
  if(env.PHONE){
    await screen('portrait');
    await p.getByText('全螢幕',{exact:true}).first().tap();
    await p.waitForFunction(()=>document.fullscreenElement||document.querySelector('.run-screen.expanded'));
    await screen('full');
    await p.setViewportSize({width:844,height:390});await hold(300);
    await screen('landscape');
    await click('.leave-screen');await p.setViewportSize(view);
  }else await screen('desktop');
  async function choose(id){
    await sel.selectOption(id);
    await p.waitForFunction(g=>document.querySelector('#preview-position').dataset.metroGoal===g,id);
  }
  async function leg(goal,tag){
    await choose(goal);
    let actions=[];
    for(let i=0;i<8;i++){
      if(await q(go).isVisible()&&await q(go).innerText()==='自動前進')await click(go);
      const h=await p.waitForFunction(g=>{
        const d=document.querySelector('#preview-position').dataset;
        if(d.metroAction)return d.metroAction;
        if(d.stationAt===g||d.metroAt===g&&d.metroGoal===g)return 'done';
        return '';
      },goal);
      const v=await h.jsonValue();
      if(v==='done'){await hold(320);await shot(tag);return actions}
      actions.push(v);
      await shot(tag+'-'+v);await screen(tag+'-action');
      await click(act);await p.waitForFunction(()=>!document.querySelector('#preview-position').dataset.metroAction);
    }
    throw Error('guide did not finish '+goal);
  }
  async function record(on){
    if(!env.VIDEO)return;
    if(on)await p.evaluate(()=>{
      const canvas=document.querySelector('#preview-stage canvas:not(#preview-mini)');
      const stream=canvas.captureStream(12),rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1200000}),parts=[];
      rec.ondataavailable=e=>parts.push(e.data);
      rec.start(800);
      window.saveClip=()=>new Promise(resolve=>{
        rec.onstop=()=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(parts));stream.getTracks().forEach(t=>t.stop());
        };
        rec.stop();
      });
    });
    else{
      const length=await p.evaluate(async()=>{window.movie=await saveClip();return movie.length});
      const f=folder+code+'.webm';fs.writeFileSync(f,Buffer.alloc(0));
      for(let i=0;i<length;i+=1048576){
        const bytes=await p.evaluate(i=>movie.slice(i,i+1048576),i);
        fs.appendFileSync(f,Buffer.from(bytes,'base64'));
      }
    }
  }
  await record(true);
  const locker=o?'locker2':'store1',desk=o?'counter2':'deskS';
  await choose(desk);await click(go);
  await p.waitForFunction(()=>+document.querySelector('#preview-position').dataset.metroMeters>1.1);
  await click(go);await hold(100);
  let where=await state();await hold(160);
  if(!where.ridePhase)assert.equal(where.metroPose,(await state()).metroPose,code+' stopped');
  await choose(locker);
  if(!where.ridePhase)assert.equal(where.metroPose,(await state()).metroPose,code+' retarget');
  await leg(locker,'locker');
  await click(dock+' summary');await screen('fees');await click(dock+' summary');
  if(!env.PHONE){
    await leg(desk,'desk');
    assert.ok((await leg('platform','in')).includes('gate'));
    assert.ok((await leg(o?'run1':'street'+(n==='1'?2:1),'out')).includes('gate'));
  }
  await record(false);
  await click(back);
  if(!o){
    await p.waitForFunction(()=>{
      const d=document.querySelector('#preview-position').dataset;
      return d.metroGoal?.startsWith('join')||d.metroGoal?.startsWith('return');
    });
    if((await state()).metroAuto!=='1'&&await q(go).isVisible())await click(go);
    await p.waitForFunction(()=>document.querySelector('#metro-act').textContent==='繼續跑步');
    await click(act);
  }
  await p.waitForFunction(()=>!document.querySelector('#preview-position').dataset.metroGoal);
  assert.equal(await q('select[aria-label="沿途服務資訊"]').isEnabled(),true,code+' resumes street lookup');
  assert.ok(!errors.length);console.log('PASS',code);await p.close();
}
} catch(e){console.error(await p?.locator('#preview-position').evaluate(o=>({...o.dataset,t:o.textContent})).catch(()=>{}));throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
