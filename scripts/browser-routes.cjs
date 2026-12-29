const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert'),http=require('http'),path=require('path');
const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/kaohsiung-harbor-run/,'');let file=path.resolve('.','.'+name);if(!file.startsWith(process.cwd()+path.sep)&&file!==process.cwd()){res.writeHead(403);return res.end()}if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');fs.readFile(file,(e,b)=>{if(e){res.writeHead(404);return res.end()}res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'})[path.extname(file)]||'application/octet-stream');res.end(b)})}).listen(8784,'127.0.0.1');
const base=process.env.TEST_URL||'http://127.0.0.1:8784/kaohsiung-harbor-run/',out=process.env.TEST_OUT||'test-results/routes';fs.mkdirSync(out,{recursive:true});
const routes=['harbor-108','central-52','heart-5'];
const retired=['harbor-5','love-21','pier-22'];
const errors=[],results=[];
async function checkPages(page,mobile){
  const find=s=>page.locator(s),device=mobile?'mobile':'desktop';
  const photo=(key,fullPage=false)=>page.screenshot({path:path.join(out,device+'-'+key+'.png'),fullPage});
  const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),device+' overflow on '+page.url());
  const goto=async(hash,selector)=>{
    await page.goto(base+'#'+hash);
    await find(selector).waitFor();
  };
  const routePage=id=>goto('/run/'+id,'#run-app[data-route-id="'+id+'"] #run-selector');
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(/maps\.googleapis\.com|google-maps-config/.test(r.url()))errors.push('Unexpected Google API request');
    if(r.method()==='POST'&&/contact/.test(r.url()))errors.push('Unexpected contact form submission');
  });
  await goto('/','.hero');
  assert.deepEqual(await find('#nav-links a').allTextContents(),['首頁','計畫介紹','公民共創','友善地圖','3D 探索','聯絡我們']);
  assert.deepEqual(await find('#nav-links a').evaluateAll(links=>links.map(a=>a.hash)),['#/','#/about','#/community','#/map','#/explore','#/contact']);
  if(mobile){
    const toggle=find('#menu-toggle');
    await toggle.click();assert(await find('#nav-links').isVisible());
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    await toggle.click();assert(await find('#nav-links').isHidden());
  }
  await fits();await photo('home',true);

  await goto('/community','.civic-stories');
  const summary=find('.civic-panel:not([hidden]) summary').filter({hasText:'看完整四個時段'});
  await summary.focus();await page.keyboard.press('Enter');
  assert(await summary.evaluate(el=>el.parentElement.open));
  await page.keyboard.press('Enter');
  assert(!await summary.evaluate(el=>el.parentElement.open));
  await find('[aria-label="問卷主題"] button').filter({hasText:'設施需求'}).click();
  assert(await find('.civic-pairs').isVisible());
  await page.evaluate(()=>scrollTo(0,0));
  await fits();await photo('community',true);

  // The project timeline is rendered inside an open shadow root.
  await goto('/about','#studio-about #evolution-timeline');
  await fits();await photo('timeline',true);

  // Exercise both public panels without filling or submitting a form.
  await goto('/about/contact','#contact-runner');
  assert(await find('#contact-runner textarea[name="message"][required]').isVisible());
  assert(await find('#contact-shop').isHidden());
  await find('[data-show="shop"]').click();
  await page.waitForURL('**/#/contact/shop');
  assert(await find('#contact-shop input[name="shop"][required]').isVisible());
  assert(await find('#contact-runner').isHidden());
  await find('[data-show="runner"]').click();
  await page.waitForURL('**/#/contact/runner');
  await find('#contact-runner').scrollIntoViewIfNeeded();
  await fits();await photo('contact');
  results.push(device+' header/community/timeline/contact PASS');

  await goto('/map','.route-picks .run-route-card');
  const links=find('.run-route-card a[href^="#/run/"]');
  const routeLinks=routes.map(id=>'#/run/'+id);
  assert.equal(await find('.run-route-card').count(),routes.length);
  assert.deepEqual(await links.evaluateAll(items=>items.map(a=>a.hash)),routeLinks);
  assert((await find('.run-route-card').first().innerText()).includes('最推薦的跑步路線'));
  await photo('routes',true);

  // Old links still receive explicit coverage. The public catalog now
  // offers a choice of the three published runs when an old URL is opened.
  for(const id of retired){
    await goto('/run/'+id,'#run-app:not([aria-busy]) .route-picks');
    assert.match(await find('#run-app [role="status"]').innerText(),/找不到這條路線/);
    assert.deepEqual(await links.evaluateAll(items=>items.map(a=>a.hash)),routeLinks);
    assert.equal(await find('#run-selector').count(),0);
    await fits();
    results.push(device+' '+id+' retired-link fallback PASS');
  }

  for(const id of routes){
    await routePage(id);
    assert.equal(await find('h1').count(),1);
    assert.equal(await find('#run-selector').inputValue(),id);
    assert.deepEqual(await find('#run-selector option').evaluateAll(opts=>opts.map(o=>o.value)),routes);
    assert.doesNotMatch(await find('#run-app').innerText(),/成果圖卡|路線 2-1|圖卡線索|官方已確認設施|候選路網|非正式軌跡|導航精度/);
    assert.equal(await find('#run-sources').count(),0);
    assert.deepEqual(await find('[data-view]').allTextContents(),['路線圖卡','地理地圖']);
    assert(await find('#run-card-panel').isVisible());
    await page.waitForFunction(()=>{const i=document.querySelector('#run-image-wrap img');return i?.complete&&i.naturalWidth>0;});
    assert(await find('#run-geo-panel').isHidden());
    if(id==='heart-5')await photo('card');
    await find('[data-view="geo"]').click();
    await find('#run-map.leaflet-container').waitFor();
    await find('.leaflet-marker-icon').first().waitFor();
    assert.match(await find('.leaflet-control-attribution').innerText(),/OpenStreetMap/);
    assert(await find('.leaflet-overlay-pane path').count()>0);
    // Some numbered stops share coordinates with facility icons. Click a
    // visible marker by hit-testing the actual rendered map, also on mobile.
    await find('#run-map').scrollIntoViewIfNeeded();
    const markers=find('.leaflet-marker-icon');
    const index=await markers.evaluateAll(items=>items.findIndex(el=>{
      const box=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
    }));
    assert(index>=0,'No clickable map marker for '+id);
    await markers.nth(index).click();
    assert(await find('#run-resource-dialog').isVisible());
    await page.keyboard.press('Escape');
    if(id==='heart-5'){
      await find('[data-view="card"]').click();
      await find('[data-view="geo"]').click();
      await page.waitForFunction(()=>[...document.querySelectorAll('.leaflet-tile')].some(i=>i.complete&&i.naturalWidth>0));
      await find('#run-geo-panel').scrollIntoViewIfNeeded();
      await photo('geo');
    }
    await find('[data-view="card"]').click();
    await find('#run-share-open').click();
    await find('#run-qr-button').click();
    assert(await find('#run-qr img').isVisible());
    await page.waitForFunction(()=>document.querySelector('#run-qr img')?.naturalWidth>0);
    await page.keyboard.press('Escape');
    await find('.run-hotspot').first().click();
    assert(await find('#run-resource-dialog').isVisible());
    await page.keyboard.press('Escape');
    await page.reload();
    await find('#run-selector').waitFor();
    assert.equal(await find('#run-selector').inputValue(),id);
    assert(await find('#run-card-panel').isVisible());
    await fits();
    results.push(device+' '+id+' names/header/share/hotspot/reload/card-default/Leaflet/markers PASS');
  }

  await routePage('harbor-108');
  const water=find('[data-filter="water"]'),toilet=find('[data-filter="toilet"]');
  const resource=id=>find('.run-resource[data-poi="'+id+'"]');
  // Water and toilets start selected together. Exhibition Centre discloses
  // that its water is restricted and appears only under public toilets.
  assert.equal(await water.getAttribute('aria-pressed'),'true');
  assert.equal(await toilet.getAttribute('aria-pressed'),'true');
  await toilet.click();
  assert.equal(await resource('exhibition').count(),0);
  assert.equal(await resource('park-g-toilet').count(),0);
  assert.equal(await resource('shihjia').count(),1);
  await water.click();
  assert.equal(await find('.run-resource').count(),0);
  await toilet.click();
  assert.equal(await resource('music').count(),0);
  await find('#run-list-toggle').click();
  assert(await find('#run-list').isVisible());
  await resource('exhibition').click();
  const text=await find('#run-selection').innerText();
  assert.match(text,/飲水設備不一定對一般跑者開放/);
  assert.match(text,/廁所不另收費/);
  await page.keyboard.press('Escape');
  await resource('park-g-toilet').click();
  const nav=await find('#run-selection a').filter({hasText:'導航前往'}).getAttribute('href');
  assert.equal(new URL(nav).searchParams.get('destination'),'22.6032925,120.3095295');
  await photo('resource');await page.keyboard.press('Escape');
  await find('#run-list-toggle').click();
  assert(await find('#run-card-panel').isVisible());
  await find('#run-selector').selectOption('central-52');
  await page.waitForURL('**/#/run/central-52');
  await find('#run-app[data-route-id="central-52"] .run-journey').waitFor();
  assert.match(await find('.run-journey').innerText(),/5\.2 公里/);
  await photo('detail');
  await page.evaluate(()=>navigator.geolocation.getCurrentPosition=(ok,bad)=>bad({code:1}));
  await find('[data-view="geo"]').click();
  await find('#run-locate').click();
  assert.match(await find('#run-message').innerText(),/未獲允許/);
  results.push(device+' resource filters/fees/directions/list/selector/denied geolocation PASS');
}

(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    for(const mobile of [false,true]){
      const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:1000},isMobile:mobile,hasTouch:mobile});
      const page=await context.newPage();
      try{await checkPages(page,mobile);}
      catch(error){console.error('Failed at',page.url());throw error;}
      finally{await context.close();}
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({base,results,errors,leafletVerified:true,cardDefaultVerified:true,realPhoneTested:false},null,2));
    console.log(results.join('\n'));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
