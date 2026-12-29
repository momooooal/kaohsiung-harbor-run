// Heading is measured from +Z, so dragging right decreases it.
// Only a deliberate turn changes the meaning of Forward in guided travel.
// Route bends and the spring following the actor must not flip that latch.
export function streetTurn(){
  let target=null,sign=1;
  return {
    get target(){return target;},
    get sign(){return sign;},
    drag(current,delta,tangent){
      target=(target??current)+delta;
      const projection=Math.cos(target-tangent);
      if(Math.abs(projection)>.28)sign=Math.sign(projection);
    },
    follow(){target=null;},
    reset(){target=null;sign=1;}
  };
}

export function turnTowards(current,target,dt){
  if(current==null)return target;
  const gap=target-current,arc=Math.atan2(Math.sin(gap),Math.cos(gap));
  const step=arc*(1-Math.exp(-dt*13));
  return current+Math.max(-dt*4.8,Math.min(dt*4.8,step));
}
