import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const lessons = JSON.parse(readFileSync(new URL('../src/data/agenticCodingLessons.json', import.meta.url), 'utf8'))
assert.equal(lessons.length, 30)
assert.equal(new Set(lessons.map(x => x.id)).size, lessons.length)
for (const [index, lesson] of lessons.entries()) {
  assert.equal(lesson.id, String(index + 1).padStart(2, '0'))
  assert.ok(['Foundations', 'Configuration', 'Integration', 'Execution', 'Advanced', 'Capstone'].includes(lesson.phase), lesson.id + ':phase')
  for (const key of ['title', 'why', 'setup', 'example', 'failure', 'exercise', 'evidence', 'reference']) {
    assert.ok(typeof lesson[key] === 'string' && lesson[key].trim().length > 10, lesson.id + ':' + key)
  }
  assert.ok(lesson.reference.startsWith('https://'))
  assert.equal(lesson.steps.length, 3)
  for (const step of lesson.steps) {
    assert.ok(step.action?.trim() && step.result?.trim(), lesson.id)
  }
}
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
assert.ok(app.includes('<AgenticCodingMasterclass />'), 'studio must be reachable')
console.log('30 lesson records and studio integration validated (structural checks only)')
