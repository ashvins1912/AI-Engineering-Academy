import assert from 'node:assert/strict'
import { scenarios, simulate } from '../src/data/agenticCodingSimulator.ts'
import visuals from '../src/data/agenticCodingVisuals.json'
import lessons from '../src/data/agenticCodingLessons.json'

const ids = scenarios.flatMap(s => s.lessonIds).sort()
assert.deepEqual(ids, lessons.map(l => l.id))
assert.equal(visuals.length, lessons.length)
visuals.forEach((nodes, i) => { assert.equal(nodes.length, lessons[i].steps.length); assert.ok(nodes.every(n => n.trim())) })
let cases = 0
for (const {id} of scenarios) {
  for (const approved of [true, false]) for (const fault of [true, false]) for (const budget of [1,2,3,4,5]) {
    const input = {approved, fault, budget}
    const trace = simulate(id, input)
    assert.deepEqual(trace, simulate(id, input))
    assert.ok(trace.length >= 2)
    const terminal = trace.at(-1)!
    const enough = !['context','team','retry'].includes(id) || budget >= 2
    assert.equal(terminal.outcome, approved && !fault && enough ? 'pass' : 'blocked', JSON.stringify({id,...input}))
    assert.ok(trace.slice(0,-1).every(f => f.outcome === 'progress'))
    if (id === 'weather') assert.deepEqual(terminal.state.artifacts, terminal.outcome === 'pass' ? {'report.txt':'Bengaluru: 26 C'} : {})
    if (id === 'retry') assert.ok(trace.filter(f => f.node === 'Verifier').length <= budget)
    if (id === 'events') assert.equal(terminal.state.delivered, terminal.outcome === 'pass' ? 1 : 0)
    if (id === 'release' && terminal.outcome === 'pass') assert.equal(terminal.state.actualMerge, false)
    cases++
  }
}
assert.equal(simulate('retry',{approved:true,fault:true,budget:999}).filter(f=>f.node==='Verifier').length,5)
assert.equal(simulate('retry',{approved:true,fault:true,budget:NaN}).filter(f=>f.node==='Verifier').length,1)
console.log(cases + ' deterministic scenario combinations, bounds and 30 lesson mappings passed')
