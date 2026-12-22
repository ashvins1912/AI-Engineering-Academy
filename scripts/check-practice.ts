import { evaluateProbe, probeCases } from '../src/context/probeCases'
import assert from 'node:assert/strict'
import { audit, challenges, practicePoints, tracePoints, frames } from '../src/context/practice'
import { observe, prioritize, validEvidence } from '../src/context/intelligence/skillPractice'
import { byId, notes, record } from '../src/context/catalog'
import { plan } from '../src/context/pathway'
import { experiments, labByTopic } from '../src/context/experiments'
export function checkPractice() {
  let paths = 0
  assert.equal(probeCases.size, 3)
  for (const [id, scenario] of probeCases) {
    assert.ok(byId.has(id))
    assert.equal(scenario.stages.length, 5)
    for (const [topic, observation, options] of scenario.stages) {
      assert.ok(byId.has('hub:' + topic), topic)
      assert.ok(observation.trim() && options.every(([action, reason]) => action.trim() && reason.trim()))
      assert.equal(new Set(options.map((o) => o[0])).size, 3)
    }
    for (let i = 0; i < 3 ** 5; i++) {
      const picks = i.toString(3).padStart(5, '0').split('').map(Number)
      const result = evaluateProbe(picks)
      const good = picks.filter((v) => v === 1).length
      const best = picks.filter((v) => v === 2).length
      assert.equal(result.score, good + 2 * best)
      assert.equal(result.pass, best >= 3 && best + good === 5)
      assert.equal(picks[result.review], picks.slice().sort()[0])
      paths++
    }
    const history = record({}, id, true, 1000, undefined, true)
    assert.equal(history[id].lastProbe, true)
    assert.ok(!record(history, id, false, 2000)[id].lastProbe)
  }
  assert.throws(() => evaluateProbe([2, 2, 2, 2]))
  assert.throws(() => evaluateProbe([2, 2, 2, 2, 3]))
  console.log('P.R.O.B.E. simulation paths checked', paths)

  let points = 0,
    steps = 0
  const histogram = new Map<number, number>()
  for (const n of notes) {
    const trace = tracePoints(n)
    assert.ok(trace.length >= 2 && trace.every((s) => s.trim()), n.id)
    steps += trace.length
    const list = practicePoints(n)
    assert.ok(
      list.every(([k, v]) => k.trim() && v.trim()),
      n.id,
    )
    points += list.length
    assert.equal(frames(n).length, 5)
    const { score } = audit(n)
    histogram.set(score, (histogram.get(score) || 0) + 1)
    for (let attempt = 0; attempt < Math.max(n.checks.length, n.steps.length, 3); attempt++) {
      const quiz = challenges(n, attempt)
      assert.equal(quiz.length, 3, n.id)
      for (const item of quiz) {
        assert.ok(item.prompt && item.why && item.options[item.correct], n.id)
        assert.equal(item.options.length, new Set(item.options.map((s) => s.trim())).size, n.id)
        assert.ok(item.options.length >= 2, n.id)
      }
    }
  }
  const oracles = [
    (x: number) => ((4 * x) / 10 - 2) ** 2,
    (x: number) => 2 * x + 5,
    (x: number) => [0, 1, 2, 3, 4, 5, 6].filter((i) => i % x === 0).length,
    (x: number) => Array.from({ length: x }, (_, i) => i + 1).reduce((a, b) => a + b),
    (x: number) => (2 * 32 * 8 * 128 * 2 * x * 1024) / 1024 ** 2,
    (x: number) => 64 * x + x * 64,
    (x: number) => (100 * x) / 5,
    (x: number) => 360 - 3 * Math.min(110, x * 25),
    (x: number) => (x + 1) * 3 - 3,
    (x: number) => 8192 - 2048 - 512 * x,
  ]
  assert.equal(experiments.length, oracles.length)
  let variants = 0
  experiments.forEach((lab, i) => {
    for (const id of lab.ids.split(' ')) {
      assert.ok(byId.has(id), id)
      assert.equal(labByTopic.get(id), lab, id)
    }
    for (let x = lab.min; x <= lab.max; x++) {
      const r = lab.run(x)
      assert.ok(Math.abs(r.value - oracles[i](x)) < 1e-8, lab.title)
      assert.ok(r.bars.every((b) => b >= 0 && Number.isFinite(b)) && r.labels.length === r.bars.length)
      variants++
    }
  })
  const miss = observe(
    undefined,
    [
      { pass: true, rating: 'Unsure' },
      { pass: false, rating: 'Likely' },
      { pass: false, rating: 'Certain' },
    ],
    1000,
  )
  assert.deepEqual(prioritize(miss), [2, 1, 0])
  assert.equal(validEvidence({ ...miss, scores: [] }), false)
  const retry = observe(
    miss,
    miss.scores.map((s) => ({ ...s, pass: true })),
    2000,
  )
  assert.equal(retry.first, 1)
  assert.equal(retry.rounds, 2)
  const id = 'fs:00-01'
  const h = record({}, id, false, 1000, miss)
  assert.equal(plan.guide(id, h, 1200).reason, 'Recheck a confident mistake')
  assert.equal(record(h, id, true, 1200)[id].puzzle, miss)
  console.log({ points, steps, variants, topicsWithExperiments: labByTopic.size, histogram })
}
