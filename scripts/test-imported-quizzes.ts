import {sourcePractice,practiceScore} from '../src/data/lessonPractice'
import academyOnly from '../src/data/academyQuizOnly.json'
import notes from '../src/data/quizReasons.json'
const explanations = new Set<string>()
let reviewed=0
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
  assert.equal(academyOnly.includes(row.id), !row.quiz, row.id)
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
  const items=sourcePractice('fs:'+row.id,questions)
  const graded=items.filter(q=>!q.review).length
  reviewed+=items.length-graded
  assert.ok(graded>0)
  for (const q of items) {
    assert.ok(q.explanation.trim())
    if(q.academy) explanations.add(q.explanation)
  }
  for(const [picks,want] of [[correct,graded],[wrong,0]] as const){
    const answers=Object.fromEntries(Object.entries(picks).filter(([i])=>!items[+i].review))
    assert.deepEqual(practiceScore(items,answers),{correct:want,total:graded,answered:graded,complete:true})
  }
  if(row.id==='11-15'){
    assert.deepEqual(items.map(q=>!!q.review),[false,false,false,true,true])
    const altered={...questions[1],correct:(questions[1].correct+1)%questions[1].options.length}
    assert.ok(sourcePractice(row.id,[altered])[0].review)
    assert.equal(sourcePractice(row.id,[questions[4]])[0].explanation,items[4].explanation)
    assert.equal(125+10,135)
    assert.match(items[4].explanation,/1.35 versus two/)
  }
  files++
  count+=questions.length
}
assert.equal(rows.length,catalog.indexedLessons)
assert.equal(files,392)
assert.equal(academyOnly.length,150)
assert.equal(explanations.size,missing)
assert.equal(Object.keys(notes).length,missing)
assert.equal(reviewed,14)
console.log({files,count,filled:explanations.size,reviewed,graded:count-reviewed,lists,affected})

// Independent arithmetic on pinned examples. Use the question's stated estimator.
const calculations:[string,number,string][]=[
  ['01-15',2,Math.round(100*(1-.95**20))+'%'],
  ['02-04',3,(1-(8/10)**2-(2/10)**2).toFixed(2)],
  ['02-09',1,(100-5)+'%'],
  ['02-12',1,String(5**4)],
  ['02-17',0,(100-.1)+'%'],
  ['13-27',1,String(8/(8+2))],
  ['19-27',1,(1-(1-3/5)**5).toFixed(2)],
  ['19-38',3,(2*.9*.6/(.9+.6)).toFixed(2)],
  ['19-58',3,String((224/16)**2+1)],
  ['19-83',2,String(6/(6+2))],
  ['19-84',2,(5/30).toFixed(2)]
]
for(const [id,i,result] of calculations){
  const q=parseQuiz(readFileSync(dir+'/'+id+'/quiz.txt','utf8'))[i]
  assert.equal(q.options[q.correct],result,id)
}
console.log(calculations.length,'source calculations matched')
