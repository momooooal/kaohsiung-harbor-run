// The station is still exposed at 145 m. Prepare the detached room as we
// approach, then hand that same object to the street and indoor controller.
export function stationBuffer(base,create,renderer,{junction,prepare}={}){
  const doors=base?Object.keys(base.info).map(n=>base.nodes['out'+n]):[];
  const paints=[];
  let staged=null,leaving=false,work=null;
  function dispose(){
    work?.cancel();
    work=null;
    paints.length=0;
    staged?.dispose();
    staged=null;
  }
  function approach(p){
    if(!base)return;
    const range=Math.min(...doors.map(d=>Math.hypot(d.x-p.x,d.z-p.z)));
    // R9's west park turn is over 250 m away from the nearest station
    // door. Stage before that turn, but do not show or relocate a door.
    const approachRange=junction&&!leaving?
      Math.min(range,Math.hypot(junction.x-p.x,junction.z-p.z)):range;
    if(approachRange>285){dispose();leaving=false;return;}
    // Don't build a second station immediately after crossing the 180 m
    // unload boundary. A reversal still has time to prepare the room.
    if(leaving&&range>=180)return;
    if(!staged){
      if(approachRange<255)staged=create(base,paints);
      return;
    }
    if(paints.length){
      const texture=paints.shift()();
      renderer?.initTexture?.(texture);
    }else if(prepare){
      work??=prepare(staged.room);
      work.step(p);
    }
  }
  function take(plan){
    if(!base||plan.code!==base.code){dispose();leaving=false;return create(plan);}
    leaving=true;
    if(!staged)return create(plan);
    // A direct entry, or returning to a tab in the middle of the approach,
    // must never show an unfinished floor or an empty sign.
    for(const paint of paints)paint();
    paints.length=0;
    const room=staged;
    work=null;
    staged=null;
    return room;
  }
  return {approach,take,dispose};
}

// Leaving R7 on the recorded course crosses the 180 m boundary at
// 398.96 m. Remove the room at once, but do not delete hundreds of GL
// objects in that same frame. A new entry always owns a fresh room.
export function stationRetirement(){
  const pending=new Set();
  return {
    enqueue(resource){pending.add(resource);},
    step(){
      if(!pending.size)return;
      const deadline=performance.now()+1.5;
      let count=0;
      for(const resource of pending){
        pending.delete(resource);
        resource.dispose();
        if(++count===12||performance.now()>=deadline)break;
      }
    },
    flush(){
      for(const resource of pending)resource.dispose();
      pending.clear();
    }
  };
}
