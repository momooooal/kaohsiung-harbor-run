import assert from 'node:assert/strict';
import {stations,makePlan,lockerInfo,entrance} from '../js/metro-plan.js';
import {navigator,stepFree} from '../js/metro-motion.js';

for(const code of Object.keys(stations)){
  const plan=makePlan(code);
  let count=0;
  for(const n of Object.values(plan.nodes))if(n.bank)assert.ok(lockerInfo(n).length>2);
  for(const mode of ['walk','wheelchair','cane']){
    const free=stepFree(mode);
    const street=Object.keys(plan.info).filter(n=>!free||plan.lifts[n]).map(n=>entrance(plan,n,free));
    for(const start of street){
      const walk=navigator(plan,start,mode);
      const reach=id=>{
        assert.ok(walk.choose(id),code+' '+mode+' '+start+' → '+id);
        let gates=0,rides=0;
        for(let i=0;!walk.arrived&&i<17000;i++){
          if(walk.action){
            if(walk.action.kind==='gate')gates++;
            else if(walk.action.kind==='ride')rides++;
            else {assert.equal(walk.move(.025,1,0),0,'closed door');}
            walk.activate();
          }
          const p=walk.point();
          walk.move(.035,1,0);
          const q=walk.point();
          assert(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<.16,'discontinuity');
          if(free)assert.notEqual(walk.step?.kind,'stair');
        }
        assert.equal(walk.at?.id,id,[code,mode,start,id,walk.action?.label,walk.step?.a.id].join('/'));
        assert.equal(gates,id==='platform'||walk.goal.id==='platform'?1:0);
        if(free&&id==='platform')assert.equal(rides,2);
        count++;
      };
      for(const id of [...street,...plan.targets.filter(s=>s==='wc'||s.startsWith('store'))]){
        reach(id);reach(start);
      }
      reach('platform');
      assert.ok(walk.paid);
      assert.ok(walk.choose(start));
      for(let i=0;!walk.arrived&&i<17000;i++){walk.activate();walk.move(.035,1,0);}
      assert.equal(walk.at?.id,start);
      if(free)for(const n of Object.keys(plan.info))if(!plan.lifts[n]&&!plan.accessibleJoin?.[n])assert.equal(walk.choose('street'+n),false);
    }
  }
  console.log(code,count,'navigation checks');
}
