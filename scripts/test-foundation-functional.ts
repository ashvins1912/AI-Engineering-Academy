import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {beginnerTopics} from '../src/data/beginnerCurriculum'
const fixtures=JSON.parse(readFileSync('public/competency/foundation_cases.json','utf8'))
assert.deepEqual(Object.keys(fixtures).sort(),beginnerTopics.map(t=>t.id).sort())
const dir=mkdtempSync(join(tmpdir(),'academy-foundation-'))
try {
 let count=0
 for(const topic of beginnerTopics){
  const file=join(dir,'solution.py')
  writeFileSync(file,topic.handsOnPractice.codingChallenge.solutionCode)
  const run=()=>spawnSync('python',['public/competency/foundation_check.py',topic.id,file],{encoding:'utf8',timeout:5000})
  const good=run()
  assert.equal(good.status,0,topic.id+' '+good.stderr+' '+good.stdout)
  const report=JSON.parse(good.stdout)
  assert.equal(report.passed,report.total)
  count+=report.total
  writeFileSync(file,'# '+topic.handsOnPractice.codingChallenge.requiredTokens.join(' ')+'\nprint("not a solution")\n')
  assert.notEqual(run().status,0,topic.id+' keywords alone must fail')
  writeFileSync(file,'def '+fixtures[topic.id].fn+'(*args):\n    return None\n')
  assert.notEqual(run().status,0,topic.id+' invalid output must fail')
 }
 console.log(count+' functional cases passed across '+beginnerTopics.length+' trusted reference solutions; 24 negative submissions rejected')
}finally{rmSync(dir,{recursive:true,force:true})}
