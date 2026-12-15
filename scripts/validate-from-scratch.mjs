import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const catalog = JSON.parse(read('src/data/fromScratchCatalog.json'))
const guides = JSON.parse(read('src/data/fromScratchPhaseGuide.json'))
assert.equal(catalog.source, 'rohitg00/ai-engineering-from-scratch')
assert.match(catalog.commit, /^[a-f0-9]{40}$/)
assert.match(catalog.readmeBlob, /^[a-f0-9]{40}$/)
assert.equal(catalog.license, 'MIT')
assert.equal(catalog.phases.length,20)
const counts = [13,22,21,13,28,29,17,16,15,12,24,17,25,45,54,22,25,29,30,85]
const lessons = catalog.phases.flatMap((phase, i) => {
  assert.equal(phase.id,i)
  assert.equal(phase.lessons.length,counts[i])
  assert.equal(guides[i].id,i)
  for(const key of ['goal','flow','practice','evidence']) assert.ok(guides[i][key]?.trim())
  for(const l of phase.lessons) {
    assert.match(l.id,/^\d{2}-\d{2}$/)
    assert.match(l.path,/^phases\/\d{2}-[a-z0-9-]+\/\d{2}-[a-z0-9-]+$/)
    assert.ok(l.path.startsWith('phases/'+phase.slug+'/'))
    assert.ok(l.title.trim() && l.kind.trim() && l.languages.trim())
  }
  return phase.lessons
})
assert.equal(lessons.length,542)
assert.equal(catalog.indexedLessons,542)
assert.equal(new Set(lessons.map(l=>l.id)).size,542)
assert.equal(new Set(lessons.map(l=>l.path)).size,542)
assert.equal(guides.length,20)
assert.ok(read('src/App.tsx').includes('<FromScratchAcademy />'))
assert.ok(read('docs/from-scratch/UPSTREAM-LICENSE.txt').includes('MIT License'))
console.log('542 unique source entries and 20 teaching guides validated; source bodies and runtime not verified by this check.')

await import('./validate-indian-intuition.mjs')
