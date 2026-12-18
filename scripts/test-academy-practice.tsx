import React from 'react'
import assert from 'node:assert/strict'
import {renderToStaticMarkup} from 'react-dom/server'
import {lessonPractice,practiceScore} from '../src/data/lessonPractice'
import {AcademyQuiz,LessonReplay} from '../src/components/AcademyPractice'
import {parseCheckpoint} from '../src/data/competencyEvidence'
import catalog from '../src/data/fromScratchCatalog.json'

const cases=new Set<string>()
for(const lesson of catalog.phases.flatMap(p=>p.lessons)){
  const id='fs:'+lesson.id
  const {card,item,quiz}=lessonPractice(id)
  assert.equal(item.title,lesson.title)
  cases.add(item.question)
  assert.ok(renderToStaticMarkup(<LessonReplay id={id}/>).includes('Advance example'))
  assert.equal(renderToStaticMarkup(<AcademyQuiz id={id}/>).split('<fieldset').length,5)
  assert.equal(quiz.length,4)
  for(let attempt=0;attempt<2;attempt++){
    const items=lessonPractice(id,attempt).quiz
    assert.equal(items[0].options[items[0].correct],item.correct)
    assert.equal(items[2].options[items[2].correct],card.steps[0])
    const fault=card.failures.find(([name])=>items[3].question.endsWith(name))
    assert.equal(items[3].options[items[3].correct],fault?.[1])
    for(const q of items){
      assert.equal(new Set(q.options).size,q.options.length)
      assert.ok(q.explanation.trim()&&q.options[q.correct].trim(),id)
    }
    assert.equal(practiceScore(items,{}).complete,false)
    for(let mask=0;mask<16;mask++){
      const answers=items.map((q,i)=>(q.correct+((mask>>i)&1))%q.options.length)
      const wanted=4-mask.toString(2).split('1').length+1
      assert.deepEqual(practiceScore(items,answers),{total:4,correct:wanted,answered:4,complete:true})
    }
  }
  const retry=lessonPractice(id,1).quiz
  assert.notEqual(quiz[0].correct,retry[0].correct)
  assert.notEqual(quiz[3].question,retry[3].question)
}
assert.ok(parseCheckpoint({unit:'fs:06-01',version:1,kind:'academy-quiz',at:new Date().toISOString(),correct:3,total:4},'fs:06-01'))
assert.equal(cases.size,542)
console.log(cases.size,'lesson decisions,',cases.size*4,'quiz slots,',cases.size*32,'answer combinations')
