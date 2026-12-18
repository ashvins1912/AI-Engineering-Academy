import { experiments } from "../src/data/supportExperiments"
import { execFileSync } from "node:child_process"
import cases from "../src/data/lessonCases.json"
import { caseFor, optionsFor } from "../src/components/LessonCase"
import React from 'react'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { curriculum } from '../src/data/curriculum'
import catalog from '../src/data/fromScratchCatalog.json'
import agents from '../src/data/agenticCodingLessons.json'
import links from '../src/data/studyLinks.json'
import terms from '../src/data/studyTerms.json'
import StudyGuide, { conceptFor } from '../src/components/StudyGuide'

const core = curriculum.flatMap(s => s.modules.flatMap(m => m.lessons.map(l => l.id)))
const others = [
  ...catalog.phases.flatMap(p => p.lessons.map(l => 'fs:' + l.id)),
  ...agents.map(l => 'agentic:' + l.id)
]
assert.deepEqual(Object.keys(links).sort(), others.sort())
assert.equal(new Set(core.map(conceptFor)).size, core.length)
for (const id of [...core, ...others]) {
  const entry = conceptFor(id)
  assert.ok(entry, id)
  const html = renderToStaticMarkup(<StudyGuide lessonId={id} />)
  assert.ok(html.includes("Python lab") && html.includes("assert solve("), id)
  assert.ok(html.includes("Live model · rank lessons"),id)
  assert.ok(html.includes('Check your answer') && html.includes('hi-Latn'), id)
}
for (const item of Object.values(terms)) {
  for (const text of Object.values(item)) assert.ok(text.trim(), item.term)
}
assert.equal(conceptFor('fs:07-02'), terms.attention)
assert.equal(conceptFor('agentic:21'), terms.git)
assert.equal(conceptFor('fs:19-64'), terms.chunking)
assert.equal(conceptFor('stage-4:embeddings'), terms.embeddings)
assert.equal(conceptFor('stage-5:rag-embeddings'), terms['rag-embeddings'])
console.log(core.length + others.length, 'lesson guides rendered;', Object.keys(terms).length, 'concepts')

const allLessons = [
  ...curriculum.flatMap(s => s.modules.flatMap(m => m.lessons)),
  ...catalog.phases.flatMap(p => p.lessons.map(l => ({ id: 'fs:' + l.id, title: l.title }))),
  ...agents.map(l => ({ id: 'agentic:' + l.id, title: l.title }))
]
assert.deepEqual(Object.keys(cases).sort(), allLessons.map(l => l.id).sort())
const questions = new Set<string>()
for (const {id, title} of allLessons) {
  const item = caseFor(id)
  assert.ok(item, id)
  assert.equal(item.title, title, id)
  for (const value of Object.values(item)) assert.ok(value.trim(), id)
  assert.ok(!questions.has(item.question), id)
  questions.add(item.question)
  assert.notEqual(item.correct, item.alternative, id)
  const first = optionsFor(item, 0)
  assert.deepEqual(first.slice().sort(), [item.correct, item.alternative].sort(), id)
  assert.deepEqual(first.slice().reverse(), optionsFor(item, 1), id)
  const markup = renderToStaticMarkup(<StudyGuide lessonId={id} />)
  assert.ok(markup.includes('aria-label="Lesson practice"'), id)
  assert.ok(!markup.includes('Retry this case'), id)
}
assert.equal(caseFor('fs:07-02')?.correct, '6')
assert.equal(caseFor('fs:19-68')?.correct, '75%')
assert.equal(caseFor('stage-4:attention')?.correct, '2')
console.log(questions.size, 'distinct lesson questions with two choices and explanations')

assert.equal(experiments.length, curriculum.length)
const expectedStart = [8, 75, 2.56, 6.924, 0, 2, 1, 2, 95, 4, 70, 600]
let samples = 0
for (const [i, lab] of experiments.entries()) {
  const id = curriculum[i].modules[0].lessons[0].id
  assert.ok(renderToStaticMarkup(<StudyGuide lessonId={id} />).includes(lab.title), id)
  assert.equal(Number(lab.calculate(lab.start).toFixed(3)), expectedStart[i], id)
  // Only repository-authored snippets run here. Browser inputs never execute Python.
  const script = 'for x in range(' + (lab.max + 1) + '):\n    ' +
    lab.python.replaceAll('\n', '\n    ') + '\n    print(result)'
  const values = execFileSync('python3', ['-I', '-c', script], { encoding: 'utf8', timeout: 5000 })
    .trim().split('\n').map(Number)
  assert.equal(values.length, lab.max + 1)
  values.forEach((v, x) => {
    assert.ok(Math.abs(v - lab.calculate(x)) < 1e-9, lab.title + ' x=' + x)
    samples++
  })
}
console.log(samples, 'slider values agree with the Python examples')

import { rotateOptions } from '../src/components/PatternLab'
import patterns from '../src/data/algorithmPatterns.json'
const positions = new Set<number>()
for (const [id,lab] of Object.entries(patterns)) {
  const options = lab.examples.map(e=>e.expected)
  const quiz = rotateOptions({options,correctIndex:1},id)
  assert.equal(quiz.options[quiz.correctIndex],options[1])
  positions.add(quiz.correctIndex)
}
assert.equal(positions.size,2)
