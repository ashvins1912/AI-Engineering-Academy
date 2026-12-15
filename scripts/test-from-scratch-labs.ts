import assert from 'node:assert/strict'
import { labs, simulate } from '../src/data/fromScratchLabs.ts'
const expected=['Ready','14','0.80','Loss 2.5600','1.4444','0.75','Above Nyquist','0.2689, 0.7311','0.5','3.40','0.5108','0.60','0.50','Valid','Verified','Recovered, one effect','Two tasks integrated','100.00 requests/s (illustrative)','Authorized','Eligible for review']
assert.equal(labs.length,20)
let count=0
for(const [phase,lab] of labs.entries()){
 assert.equal(simulate(phase,lab.initial,false).result,expected[phase],lab.title)
 assert.throws(()=>simulate(phase,lab.min-1,false),RangeError)
 assert.throws(()=>simulate(phase,lab.max+1,false),RangeError)
 for(let n=lab.min;n<=lab.max;n++)for(const fault of [false,true]){
  const result=simulate(phase,n,fault)
  assert.deepEqual(result,simulate(phase,n,fault))
  assert.ok(result.steps.length>=2 && result.result.length>0)
  if(fault)assert.equal(result.blocked,true)
  count++
 }
}
assert.equal(simulate(14,2,false).blocked,true)
assert.equal(simulate(15,1,false).blocked,true)
assert.equal(simulate(19,3,false).blocked,true)
assert.equal(simulate(3,12,false).result,'Loss 31.3600')
console.log(count+' deterministic phase input/fault combinations, 20 expected results and invalid bounds verified')

import './test-knowledge-transfer.ts'
import './test-from-scratch-learning.ts'

import challenges from '../src/data/fromScratchExitChallenges.json'
assert.equal(challenges.length,labs.length)
for(const [phase,challenge] of challenges.entries()){
 assert.equal(challenge.phase,phase)
 assert.equal(challenge.options.length,3)
 assert.equal(new Set(challenge.options).size,3)
 assert.equal(challenge.options.filter(option=>option===challenge.expected).length,1)
 assert.notEqual(challenge.input,labs[phase].initial)
 assert.equal(simulate(phase,challenge.input,false).result,challenge.expected,challenge.question)
 assert.ok(challenge.explanation.trim())
}
console.log('20 separate phase exit challenge expected answers agree with fixture execution')

import './test-foundation-functional.ts'

import './test-competency-engine.ts'
