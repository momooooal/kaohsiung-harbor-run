// The station is still exposed at 145 m. Prepare the detached room as we
// approach, then hand that same object to the street and indoor controller.
export function stationBuffer(base,create,renderer){
  const doors=base?Object.keys(base.info).map(n=>base.nodes['out'+n]):[];
  const paints=[];
  let staged=null,leaving=false;
  function dispose(){
    paints.length=0;
    staged?.dispose();
    staged=null;
  }
  function approach(p){
    if(!base)return;
    const range=Math.min(...doors.map(d=>Math.hypot(d.x-p.x,d.z-p.z)));
    if(range>285){dispose();leaving=false;return;}
    // Don't build a second station immediately after crossing the 180 m
    // unload boundary. A reversal still has time to prepare the room.
    if(leaving&&range>=180)return;
    if(!staged){
      if(range<255)staged=create(base,paints);
      return;
    }
    if(paints.length){
      const texture=paints.shift()();
      renderer?.initTexture?.(texture);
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
    staged=null;
    return room;
  }
  return {approach,take,dispose};
}
