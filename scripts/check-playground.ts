import { fixtures } from '../src/playground/fixtures'
import assert from 'node:assert/strict'
import { systems, tracks } from '../src/playground/catalog'
import {
  blueprint,
  preset,
  path,
  simulate,
  stages,
  reviewTopics,
  tutor,
  plan,
} from '../src/playground/engine'
import { radar } from '../src/playground/progress'
import { byId } from '../src/context/catalog'
import blocks from '../src/playground/components.json'

export function checkPlayground() {
  assert.deepEqual(
    tracks.map((track) => systems.filter((s) => s.track === track).length),
    [8, 10, 12, 12, 8],
  )
  assert.equal(new Set(systems.map((s) => s.id)).size, 50)
  const all = Object.values(blocks).flat()
  assert.equal(new Set(all.map((c) => c.id)).size, all.length)
  for (const c of all) {
    assert(c.id && c.label && c.use && c.skip && c.how.includes('like') && c.provides.length, c.id)
    assert(c.impact.length === 6 && c.impact.every(Number.isFinite))
  }
  for (const t of reviewTopics) assert(byId.has('hub:' + t), t)
  let runs = 0
  const seen = new Set<string>()
  for (const s of systems) {
    assert(fixtures[s.id]?.length > 60, s.id)
    assert.equal(simulate(s, preset(s, 1)).violations.length, 0)
    const opts = stages(s)
    assert.equal(opts.length, 7)
    assert(opts.every((row) => row.length >= 3 && row.length <= 4))
    opts.flat().forEach((c) => seen.add(c.id))
    assert(plan.guide(s.id, {}, 0).track.includes(s.id))
    const ref = simulate(s, path(2))
    assert.equal(ref.score, 100, s.title)
    assert(ref.tests.every((t) => t.pass))
    assert.equal(
      radar({ [s.id]: { picks: path(2), passed: true, due: 1 } }).reduce((a, b) => a + b.passed, 0),
      7,
    )
    assert(simulate(s, path(0)).queue)
    assert(simulate(s, path(0)).values[1] > s.sla)
    assert(simulate(s, path(0)).score < ref.score)
    assert(blueprint(s, path(2)).includes('flowchart TD'))
    for (let i = 0; i < 7; i++) {
      const draft = path(2)
      draft[i] = -1
      assert(!simulate(s, draft).checks[0][1])
    }
    function enumerate(p: number[]) {
      if (p.length < 7) {
        opts[p.length].forEach((_, j) => enumerate([...p, j]))
        return
      }
      const r = simulate(s, p)
      assert(r.values.every((v) => Number.isFinite(v) && v >= 0))
      assert(r.tests.length === 4 && r.tests.every((t) => t.i >= 0 && t.i < 7 && t.trace.length > 5))
      assert.equal(r.violations.length > 0, (s.id === 'fraud' && p[1] !== 2) || (p[6] === 3 && p[4] !== 2))
      assert.equal(r.score === 100, r.tests.every((t) => t.pass) && r.checks.every((c) => c[1]))
      runs++
    }
    enumerate([])
  }
  assert.equal(seen.size, all.length)
  const docs = systems.find((s) => s.id === 'docs')!
  assert(simulate(docs, [0, -1, 2]).violations.length)
  assert(tutor(docs, path(0), 1, 5)[0].includes('changes the outcome'))
  console.log('Playground verified', all.length, 'components and', runs, 'designs')
}
