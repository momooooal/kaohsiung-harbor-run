// One viewport-relative control strip. Service reminders already own a
// fullscreen wrapper on two routes. The central loop needs the same frame.
export function stationFrame(stage){
  if(stage.closest('.run-screen'))return ()=>{};
  const shell=document.createElement('div'),moves=stage.nextElementSibling;
  shell.className='run-screen';stage.before(shell);shell.append(stage,moves);
  const expand=document.createElement('button'),leave=document.createElement('button');
  expand.type=leave.type='button';expand.textContent='全螢幕';leave.textContent='離開全螢幕';
  leave.className='leave-screen';moves.append(leave);
  document.getElementById('preview-reset').parentElement.append(expand);
  const sync=()=>{leave.hidden=document.fullscreenElement!==shell&&!shell.classList.contains('expanded');};
  document.addEventListener('fullscreenchange',sync);sync();
  expand.onclick=leave.onclick=async()=>{
    if(document.fullscreenElement===shell)await document.exitFullscreen();
    else if(shell.classList.contains('expanded'))shell.classList.remove('expanded');
    else try{await shell.requestFullscreen();}catch{shell.classList.add('expanded');}
    sync();stage.focus({preventScroll:true});
  };
  return ()=>{document.removeEventListener('fullscreenchange',sync);expand.remove();leave.remove();shell.replaceWith(stage,moves);};
}

export function stationDock(stage,orange=false){
  const panel=document.createElement('section'),badge=document.createElement('div');
  panel.className='station-dock '+(orange?'o1-dock':'metro-panel');
  badge.className='station-level o1-level';badge.hidden=panel.hidden=true;
  const attr=(red,orangeClass)=>orange?'class="'+orangeClass+'"':'id="metro-'+red+'"';
  panel.innerHTML='<div class="station-entry"><b></b><button type="button" '+attr('walk','o1-near')+'>從這裡進站</button></div>'+
    '<label>前往<select '+(orange?'aria-label="哈瑪星站內目的地"':'id="metro-target" aria-label="站內目的地"')+'></select></label>'+
    '<div class="station-actions">'+
    '<button type="button" hidden '+attr('act','o1-act')+'></button>'+
    '<button type="button" '+attr('guide','o1-go')+'>自動前進</button>'+
    '<button type="button" '+attr('steps','o1-stairs')+'>改走樓梯</button>'+
    (orange?'':'<button type="button" id="metro-free">自由走動</button>')+
    '<button type="button" '+attr('back','o1-return')+'>回跑線</button></div>'+
    '<div role="status"></div><details hidden><summary>置物櫃尺寸與費用</summary><div></div></details>';
  stage.after(panel);stage.append(badge);
  const el=s=>panel.querySelector(s),pick=(red,cls)=>el(orange?'.'+cls:'#metro-'+red);
  const entry=el('.station-entry'),actions=el('.station-actions'),note=el('[role=status]'),details=el('details');
  const select=el('select'),act=pick('act','o1-act'),go=pick('guide','o1-go');
  const stairs=pick('steps','o1-stairs'),back=pick('back','o1-return'),enter=pick('walk','o1-near');
  panel.addEventListener?.('pointerdown',e=>e.stopPropagation());
  panel.addEventListener?.('keydown',e=>e.stopPropagation());
  function fees(lines=[]){
    details.hidden=!lines.length;details.open=false;
    details.querySelector('div').replaceChildren(...lines.map(t=>{
      const row=document.createElement('div');row.textContent=t;return row;
    }));
  }
  function show(title=''){
    entry.hidden=!title;actions.hidden=!!title;badge.hidden=!!title;panel.hidden=false;
    if(title)entry.querySelector('b').textContent=title;
    note.textContent='';fees();
  }
  function hide(){panel.hidden=badge.hidden=true;fees();}
  function options(groups,placeholder){
    select.replaceChildren();
    if(placeholder)select.add(new Option(placeholder,''));
    for(const [name,items] of groups){
      if(!items.length)continue;
      const group=document.createElement('optgroup');group.label=name;
      for(const [value,label,disabled] of items){
        const option=new Option(label,value);option.disabled=!!disabled;
        group.append(option);
      }
      select.append(group);
    }
  }
  return {panel,badge,select,go,stairs,back,act,enter,note,fees,show,hide,options,
    dispose(){panel.remove();badge.remove();}};
}
