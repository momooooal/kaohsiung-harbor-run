import assert from 'node:assert/strict';
import {o1Stops as stops,o1Path} from '../js/o1-path.js';
import {o1Approaches,o1Transfer} from '../js/o1-outside.js';
import {stationLockers} from '../data/station-lockers.js';

const ids=['platform','run1','run2','c14','hall1','hall2','locker1','locker2','locker3','wc'];
for(const a of ids)for(const b of ids){
  const route=o1Path(stops[a],b);
  const {length,sample,path}=route;
  assert.equal(sample(0),stops[a]);
  assert.equal(sample(length),stops[b]);
  assert.equal(path.filter(n=>/^gate/.test(n.id)).length,Number((a==='platform')!==(b==='platform')));
  assert.ok(Math.abs(length-o1Path(stops[b],a).length)<1e-7);
  assert.equal(new Set(path).size,path.length);
  for(let d=.12;d<length;d+=.12){
    const p=sample(d),last=sample(d-.12);
    if(p.indoor!==last.indoor)continue;
    assert(Math.hypot(...p.xyz.map((v,i)=>v-last.xyz[i]))<.121);
  }
  // Rerouting from a stair or corridor starts at the current foot, not
  // either landing. Verify a second replan on the resulting partial edge.
  if(length){
    const p=sample(length*.37),r=o1Path(p,'locker2');
    assert.equal(r.sample(0),p);
    const q=r.sample(Math.min(.02,r.length));
    assert.equal(o1Path(q,'locker3').sample(0),q);
  }
}
const idsBetween=(a,b)=>o1Path(stops[a],b).path.map(n=>n.id).filter(id=>!id.startsWith('link'));
assert.deepEqual(idsBetween('platform','c14'),['platform','platform2','escalator2','top2','landing2','paidEast','paid2','approach2','gate2','hall2','turn2','foyer2','stairs2','street2','exit2','door2','c14']);
assert.deepEqual(idsBetween('hall1','hall2'),['hall1','hallTurn','turn2','hall2']);
assert.deepEqual(idsBetween('run2','c14'),['run2','c14']);
assert.deepEqual(o1Approaches[2].at(-1),o1Transfer[0]);
assert.deepEqual(stationLockers.hamasen.map(([,g])=>Object.values(g).reduce((a,b)=>a+b)),[6,34,28]);
console.log('O1: 100 origin/destination pairs, B1 public corridor, C14 transfer, rerouting and locker inventory passed.');
