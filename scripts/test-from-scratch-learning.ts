import assert from 'node:assert/strict'
import {parseQuiz,scoreQuiz,splitLesson} from '../src/data/fromScratchLearning.ts'
const input={questions:[{stage:'pre',question:'2+2?',options:['4','5'],correct:0,explanation:'Addition'},{stage:'post',question:'3+2?',options:['4','5'],correct:1,explanation:'Addition'}]}
const q=parseQuiz(JSON.stringify(input))
assert.deepEqual(scoreQuiz(q,{}),{answered:0,total:2,correct:0,complete:false})
assert.deepEqual(scoreQuiz(q,{0:0,1:1}),{answered:2,total:2,correct:2,complete:true})
assert.deepEqual(scoreQuiz(q,{0:1,1:0}),{answered:2,total:2,correct:0,complete:true})
assert.equal(scoreQuiz(q,{0:0,1:99}).complete,false)
for(const value of [null,{}, {questions:[]},{questions:[{...input.questions[0],correct:-1}]},{questions:[{...input.questions[0],correct:2}]},{questions:[{...input.questions[0],options:['4',null]}]}]) assert.throws(()=>parseQuiz(JSON.stringify(value)))
const md=['# Title','Introduction','## Build','```python','## not a heading','print(1)','```','## Test','Output','~~~text','## still not heading','~~~'].join('\n')
const s=splitLesson(md)
assert.deepEqual(s.map(x=>x.heading),['Title','Build','Test'])
assert.ok(s[1].body.includes('## not a heading'))
assert.ok(s[2].body.includes('## still not heading'))
assert.equal(splitLesson('plain text')[0].body,'plain text')
console.log('Source quiz scoring and safe section parsing passed')

assert.deepEqual(parseQuiz(JSON.stringify(input.questions)), q)
assert.equal(parseQuiz(JSON.stringify([{...input.questions[0], explanation:''}]))[0].explanation,'')
for (const bad of [[],[{...input.questions[0], explanation:null}],[{...input.questions[0], correct:3}]]) {
  assert.throws(()=>parseQuiz(JSON.stringify(bad)))
}
