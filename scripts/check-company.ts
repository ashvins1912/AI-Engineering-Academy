import assert from 'node:assert/strict'
import { lessons, sketches, workbook } from '../src/context/company/course'
import { replay, available, scenarios, type Case } from '../src/context/company/runtime'
import { byId } from '../src/context/catalog'
import { rounds } from '../src/context/gameLinks'
export function checkCompany() {
  assert.equal(lessons.length, 13)
  assert.equal(lessons.length, sketches.length)
  assert(rounds(byId.get('agentic:30')!).includes('company'))
  for (const [i, l] of lessons.entries()) {
    assert(byId.has('agentic:' + l[2]))
    assert.equal(new Set(l[8]).size, 3)
    assert.notEqual(l[5], l[6])
    assert(workbook([i]).includes('- [x] ' + l[1]))
  }
  let count = 0
  for (const task of Object.keys(scenarios) as Case[])
    for (const fault of available(task))
      for (const user of ['Asha', 'Dev'] as const)
        for (const decision of ['approve', 'reject', 'pending'] as const) {
          const r = replay({ task, fault, user, decision })
          const digest = task === 'digest'
          const completed = digest
            ? fault === 'clean' || fault === 'empty'
            : decision === 'approve' && fault === 'clean'
          assert.equal(r.status === 'Completed', completed)
          assert.equal(r.writes, completed && !digest ? 3 : 0)
          assert.equal(r.deliveries, completed ? 1 : 0)
          assert(r.trace.every((t) => lessons[t.step] && t.ms > 0))
          if (digest) assert(!JSON.stringify(r).includes(user))
          if (fault === 'secret' || fault === 'unknown') assert.equal(r.calls, 0)
          if (fault === 'clean' && !digest && decision === 'pending') assert.equal(r.status, 'Paused')
          if (fault === 'broken') assert.equal(r.step, 11)
          if (r.writes)
            assert(
              r.trace.findIndex((t) => t.action === 'Reviewer') > 0 &&
                r.trace.findIndex((t) => t.action === 'Reviewer') <
                  r.trace.findIndex((t) => t.action === 'Push files'),
            )
          count++
        }
  console.log('Company agent fixtures checked', count)
}
