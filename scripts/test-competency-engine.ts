import assert from 'node:assert/strict'
import {curriculum} from '../src/data/curriculum'
import {prerequisiteGraph,validatePrerequisites,recoveryOptions} from '../src/data/adaptiveLearning'
import {parseCheckpoint,reviewInterval,nextReview,readUnits,summarizeUnits,practicePrefix,checkpointPrefix} from '../src/data/competencyEvidence'
const ids=curriculum.flatMap(s=>s.modules.flatMap(m=>m.lessons.map(l=>l.id)))
assert.equal(validatePrerequisites(prerequisiteGraph,ids),106)
assert.throws(()=>validatePrerequisites({a:['b'],b:['a']},['a','b']),/cycle/)
assert.throws(()=>validatePrerequisites({a:['missing']},['a']),/Unknown/)
assert.throws(()=>validatePrerequisites({a:[]},['a','b']),/inventory/)
assert.deepEqual(recoveryOptions.map(x=>x.step),[0,1,2,3,4,5])
const c={version:1,unit:'fs:01-01',kind:'source-key',correct:2,total:2,at:'2026-01-01T00:00:00.000Z'}
assert.ok(parseCheckpoint(c,c.unit))
assert.equal(parseCheckpoint(c,'other'),null)
assert.equal(parseCheckpoint({...c,correct:3},c.unit),null)
assert.equal(parseCheckpoint({...c,kind:'verified'},c.unit),null)
assert.equal(reviewInterval(2,2),7)
assert.equal(reviewInterval(8,10),3)
assert.equal(reviewInterval(0,10),1)
assert.equal(nextReview(c as Parameters<typeof nextReview>[0]),'2026-01-08T00:00:00.000Z')
const m=new Map([[practicePrefix+'x',JSON.stringify({write:{level:4,artifact:' '}})],[checkpointPrefix+c.unit,JSON.stringify(c)],[checkpointPrefix+'self',JSON.stringify({...c,unit:'self',kind:'self-review'})]])
const storage={length:m.size,key:(i:number)=>[...m.keys()][i]??null,getItem:(k:string)=>m.get(k)??null}
const units=readUnits(storage)
assert.equal(units.length,2)
assert.equal(summarizeUnits(units).counts.checkpointPassed,1)
assert.equal(summarizeUnits(units).counts.selfIndependent,0)
console.log('106 canonical prerequisite nodes, cycle and unknown-ID negative controls, recovery routing, evidence and review intervals verified')

import {parseReaderBlocks} from '../src/data/readerBlocks'
const sample='# Heading\n\nA paragraph.\n- One\n- Two\n```python\n# not a heading\nprint(1)\n```\n$$\nx^2\n$$\n<script>alert(1)</script>'
const blocks=parseReaderBlocks(sample)
assert.deepEqual(blocks.map(b=>b.kind),['heading','text','list','code','math','text'])
assert.equal(blocks[3].text,'# not a heading\nprint(1)')
assert.equal(blocks[5].text,'<script>alert(1)</script>')
assert.equal(parseReaderBlocks('```py\nunfinished')[0].kind,'text')
console.log('Safe reader headings, lists, fenced code, formula and inert HTML fixtures verified')
