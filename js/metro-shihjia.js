// Restore the filmed R7 hall in the shared, multi-exit metro visit.
// Keep the original horizontal datum. Only reconcile the vertical distance
// between the original entrance treads and the B1 graph.
import {entrance} from './r7-entrance.js?v=shih27j';
import {shihjiaHall} from './r7-hall.js?v=shih27j';
import {floor,top} from '../data/r7-concourse.js';

export function shihjiaRoom(room,plan){
  const hall=shihjiaHall(room,plan);
  const {model,animate}=entrance(room,true);
  const {base1,out1}=plan.nodes;
  model.group.scale.y=(out1.y-base1.y)/(top-floor);
  model.group.position.y=out1.y-top*model.group.scale.y;
  for(const g of [hall.group,model.group]){
    g.traverse(o=>o.layers.enable(0));
    g.updateMatrixWorld(true);
  }
  return {
    update(gateOpen){
      animate(performance.now()*.00049);
      for(const {mesh,edge} of hall.shutters)mesh.visible=gateOpen!==true&&gateOpen!==edge;
    },
    dispose(){hall.dispose();model.dispose();}
  };
}
