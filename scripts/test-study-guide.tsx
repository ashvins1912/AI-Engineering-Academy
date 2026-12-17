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
