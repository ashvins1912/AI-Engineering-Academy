import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseQuiz,scoreQuiz,splitLesson} from '../src/data/fromScratchLearning'
import catalog from '../src/data/fromScratchCatalog.json'

const dir='public/from-scratch-source/'+catalog.commit
const rows:{id:string, quiz:boolean}[]=JSON.parse(readFileSync(dir+'/coverage-assessment.json','utf8')).rows
let files=0, count=0, missing=0, lists=0, affected=0
for(const row of rows){
  const folder=dir+'/'+row.id
  assert.ok(splitLesson(readFileSync(folder+'/lesson.txt','utf8')).length,row.id)
  if(!row.quiz) continue
  const text=readFileSync(folder+'/quiz.txt','utf8')
  const questions=parseQuiz(text)
  const blank=questions.filter(q=>!q.explanation.trim()).length
  missing+=blank
  lists+=Number(Array.isArray(JSON.parse(text)))
  affected+=Number(blank>0 || Array.isArray(JSON.parse(text)))
  const correct=Object.fromEntries(questions.map((q,i)=>[i,q.correct]))
  const wrong=Object.fromEntries(questions.map((q,i)=>[i,(q.correct+1)%q.options.length]))
  assert.equal(scoreQuiz(questions,correct).correct,questions.length,row.id)
  assert.equal(scoreQuiz(questions,wrong).correct,0,row.id)
  files++
  count+=questions.length
}
assert.equal(rows.length,catalog.indexedLessons)
assert.equal(files,392)
console.log({files,count,missing,lists,affected})
