const km = m => (m / 1000).toFixed(3);
const node = (tag, text) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  return e;
};

export function corridorAtlas(route, section, resume, changeSection) {
  const details = node('details'), summary = node('summary', '查看本段沿程畫面');
  details.className = 'tour-atlas';
  details.append(summary);
  let loaded = false;
  async function open() {
    if (!details.open || loaded) return;
    loaded = true;
    const loading = node('p', '正在載入這段的巡覽畫面…');
    details.append(loading);
    try {
      const response = await fetch('corridor-atlas/' + route.id + '-' + section + '.json', {cache:'no-cache'});
      if (!response.ok) throw Error();
      const atlas = await response.json();
      if (atlas.route !== route.id || atlas.section !== section || atlas.actor !== route.actorVersion || atlas.geometry !== route.version) throw Error();
      if (!details.isConnected) return;
      loading.remove();
      mount(atlas);
    } catch {
      loading.textContent = '本段畫面暫時無法載入。';
      const retry = node('button', '重試');
      retry.onclick = () => { loading.remove(); loaded = false; open(); };
      loading.append(' ', retry);
    }
  }
  details.addEventListener('toggle', open);
  if (resume) details.open = true;

  function mount(atlas) {
    const parentIds = Object.keys(route.checks), parent = parentIds.indexOf(section);
    let direction = resume?.direction || 'forward', index = 0, revision = 0, image, selectedSheet;
    const bar = node('div'), controls = node('div'), select = node('select'), positionLabel = node('label','選擇里程 ');
    const info = node('p'), caption = node('figcaption'), figure = node('figure'), canvas = node('canvas');
    const previous = node('button'), next = node('button'), message = node('p');
    info.className = 'note'; info.textContent = '沿 3D 路線加速跑步時擷取，每格至多一張。里程從這條路線的起點算起。';
    bar.className = controls.className = 'tour-atlas-controls';
    bar.setAttribute('role','group'); bar.setAttribute('aria-label','巡覽方向');
    const directions = new Map();
    for (const [key, name] of [['forward','順向'],['reverse','逆向']]) {
      const button = node('button', name); directions.set(key, button); bar.append(button);
      button.onclick = () => {
        if (direction === key) return;
        const id = entries()[index].id;
        direction = key; setup(id);
      };
    }
    positionLabel.append(select);
    message.setAttribute('role','status');
    canvas.setAttribute('role','img');
    figure.append(canvas, caption);
    controls.append(previous, next);
    const version = node('a', '巡覽版本 ' + atlas.commit.slice(0,7));
    version.href = 'https://github.com/momooooal/kaohsiung-harbor-run/commit/' + atlas.commit;
    details.append(info, bar, positionLabel, controls, figure, message, version);
    const entries = () => atlas.directions[direction].entries;

    function setup(id) {
      const list = entries();
      for (const [key,b] of directions) b.setAttribute('aria-pressed', String(key === direction));
      select.replaceChildren(...list.map((e,i) => new Option(km(e.range[0])+'–'+km(e.range[1])+' 公里'+(e.frame == null?'（無影格）':''),String(i))));
      index = id ? list.findIndex(e=>e.id===id) : resume?.edge === 'last' ? list.length-1 : 0;
      render();
    }
    function neighbour(step) { return parentIds[parent + step * (direction === 'forward' ? 1 : -1)]; }
    function move(step) {
      const j = index + step;
      if (j >= 0 && j < entries().length) { index=j; render(); }
      else if (neighbour(step)) changeSection(neighbour(step), {direction, edge:step>0?'first':'last'});
    }
    previous.onclick = () => move(-1);
    next.onclick = () => move(1);
    select.onchange = () => { index=Number(select.value); render(); };
    function render() {
      const tick=++revision, list=entries(), e=list[index];
      select.value=String(index);
      previous.textContent=index===0?'上一段':'上一格'; next.textContent=index===list.length-1?'下一段':'下一格';
      previous.disabled=index===0&&!neighbour(-1); next.disabled=index===list.length-1&&!neighbour(1);
      const gaps=(e.gaps||[]).map(([a,b])=>km(a)===km(b)?km(a)+' 公里附近':km(a)+'–'+km(b)+' 公里').join('、');
      const warning=gaps?'巡覽在 '+gaps+' 遇阻，後段由另一位置接續。':'';
      canvas.hidden=true; caption.textContent=''; message.textContent=warning;
      if (e.frame == null) {
        caption.textContent='這一格沒有拍到巡覽畫面。'; return;
      }
      const label=km(e.at)+' 公里 · '+(direction==='forward'?'順向':'逆向')+' · '+(e.third?'第三':'第一')+'人稱';
      caption.textContent=label; canvas.setAttribute('aria-label',route.name+'，'+label+'的 3D 畫面');
      const sheet=atlas.directions[direction].sheets[Math.floor(e.frame/atlas.perSheet)];
      const paint = () => {
        if (revision!==tick || !details.isConnected) return;
        const slot=e.frame%atlas.perSheet;
        canvas.width=sheet.width; canvas.height=sheet.height;
        canvas.getContext('2d').drawImage(image,slot%atlas.columns*sheet.width,Math.floor(slot/atlas.columns)*sheet.height,
          sheet.width,sheet.height,0,0,sheet.width,sheet.height);
        canvas.hidden=false;
      };
      if (selectedSheet!==sheet.file) {
        selectedSheet=sheet.file; image=new Image();
        image.src='corridor-atlas/'+sheet.file;
      }
      if (image.complete&&image.naturalWidth) paint();
      else {
        image.decode().then(paint).catch(()=>{
          if (revision!==tick || !details.isConnected) return;
          selectedSheet=null;
          const retry=node('button','重試畫面');retry.onclick=render;
          message.textContent='畫面暫時無法顯示。'+warning;message.append(' ',retry);
        });
      }
    }
    setup();
    if (resume) summary.focus({preventScroll:true});
  }
  return details;
}
