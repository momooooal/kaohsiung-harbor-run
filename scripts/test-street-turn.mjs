import assert from 'node:assert/strict';
import {streetTurn,turnTowards} from '../js/street-turn.js';
const a=streetTurn();
for(const t of [0,Math.PI*.99,-2,6.28]){
  a.reset();
  a.drag(t,-Math.PI/2,t);assert.equal(a.sign,1);
  a.drag(t,-.1,t);assert.equal(a.sign,1);
  a.drag(t,-Math.PI/2+.1,t);assert.equal(a.sign,-1);
  a.follow();assert.equal(a.target,null);assert.equal(a.sign,-1);
  a.drag(t-Math.PI,Math.PI/2+.1,t);assert.equal(a.sign,-1);
  a.drag(t,Math.PI/2-.1,t);assert.equal(a.sign,1);
  assert(Math.abs(a.target-t)<1e-6);
}
assert(turnTowards(Math.PI-.03,-Math.PI+.03,.05)>Math.PI-.03);
assert(turnTowards(0,Math.PI,.05)<=.24);
console.log('Street drag, reverse, hysteresis and wrap passed');
