import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { byId, incidents } from '../src/context/catalog'
import { labByTopic } from '../src/context/experiments'
import { frames, challenges } from '../src/context/practice'
import { explanations } from '../src/context/pathway'
import { reasoningFor } from '../src/data/lessonReasoning'

function packet(id: string) {
  const topic = byId.get(id)
  assert(topic, 'Unknown topic')
  const lab = labByTopic.get(id)!
  const trials = Array.from({ length: lab.max - lab.min + 1 }, (_, i) => i + lab.min)
  const material = {
    topic,
    explanation: explanations.get(id),
    reasoning: reasoningFor(id),
    incident: incidents.find((s) => s.id === topic.incident),
    walkthrough: frames(topic),
    quiz: challenges(topic, 0),
    lab,
    solutions: trials.map((x) => lab.run(x)),
  }
  const revision = createHash('sha256').update(JSON.stringify(material)).digest('hex')
  const exercise = (x: number) => ({
    topic: topic.title,
    question: lab.prompt,
    variable: lab.variable,
    input: lab.settings?.[x] ?? x,
    transfer: lab.test,
  })
  const common = { id, revision, reviewer: '', independent: false, evidence: '', notes: '' }
  return {
    before: exercise(lab.min),
    after: exercise(lab.max),
    material,
    templates: [
      { ...common, kind: 'fact', source: '', verdict: '' },
      { ...common, kind: 'interview', learner: '', beforeCase: '', afterCase: '', before: [], after: [] },
    ],
  }
}
function report(rows: unknown) {
  assert(Array.isArray(rows))
  const seen = new Set<string>(),
    reviewed = new Set<string>(),
    blocked = new Set<string>(),
    observed = new Set<string>()
  let pairs = 0,
    change = 0
  const present = (v: unknown) => typeof v === 'string' && v.trim().length > 0
  for (const r of rows) {
    assert(r && r.revision === packet(r.id).templates[0].revision, 'Missing or outdated content revision')
    assert(
      r.independent === true && [r.reviewer, r.evidence, r.notes].every(present),
      'Independent reviewer, evidence reference and notes required',
    )
    const fact = r.kind === 'fact'
    assert(fact || r.kind === 'interview')
    const key = JSON.stringify([r.id, r.kind, fact ? r.reviewer : r.learner])
    assert(!seen.has(key), 'Duplicate record')
    seen.add(key)
    if (fact) {
      assert(
        new URL(r.source).protocol === 'https:' && ['supported', 'revise', 'uncertain'].includes(r.verdict),
      )
      reviewed.add(r.id)
      if (r.verdict !== 'supported') blocked.add(r.id)
    } else {
      assert(
        [r.learner, r.beforeCase, r.afterCase].every(present) &&
          r.learner.trim() !== r.reviewer.trim() &&
          r.beforeCase.trim() !== r.afterCase.trim(),
      )
      const total = (a: number[]) => {
        assert(Array.isArray(a) && a.length === 4 && a.every((n) => [0, 1, 2].includes(n)))
        return a.reduce((x, y) => x + y, 0)
      }
      change += total(r.after) - total(r.before)
      pairs++
      observed.add(r.id)
    }
  }
  return {
    topics: byId.size,
    unreviewed: byId.size - reviewed.size,
    withConcerns: blocked.size,
    reportedSupported: reviewed.size - blocked.size,
    topicsObserved: observed.size,
    pairs,
    meanChangeOutOfEight: pairs ? change / pairs : null,
  }
}

export function checkReview() {
  const rows = readFileSync('docs/Claim-Triage.md', 'utf8')
    .split('\n')
    .filter((r) => /^\| \d+ \|/.test(r))
  assert.equal(rows.length, 528)
  rows.forEach((row, i) => {
    assert(row.startsWith('| ' + (i + 1) + ' | '))
    if (!row.includes('| Distractor |')) return
    const match = row.match(/^\| \d+ \| (\S+) \/ checks\.(\d+)\.options\.(\d+) L/)
    assert(match, row)
    const q = byId.get(match[1])!.checks[+match[2]]
    assert(q.options[+match[3]] && q.correct !== +match[3], row)
  })
  const [f, t] = packet('hub:gradient-descent').templates
  const sample = { reviewer: 'tester', evidence: 'fixture', independent: true, notes: 'Test only' }
  const a = { ...f, ...sample, source: 'https://example.org', verdict: 'supported' }
  const b = {
    ...t,
    ...sample,
    learner: 'participant',
    beforeCase: 'a',
    afterCase: 'b',
    before: [0, 1, 1, 2],
    after: [2, 2, 2, 2],
  }
  assert.equal(report([a, b]).meanChangeOutOfEight, 4)
  assert.equal(report([a, { ...a, reviewer: 'other', verdict: 'revise' }]).reportedSupported, 0)
  for (const bad of [
    [a, a],
    [{ ...a, revision: 'old' }],
    [{ ...a, independent: false }],
    [{ ...b, after: [3] }],
    [{ ...b, afterCase: 'a' }],
  ])
    assert.throws(() => report(bad))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [op, arg] = process.argv.slice(2)
  assert(
    !op || (arg && ['--pack', '--check'].includes(op)),
    'Expected --pack topic-id or --check reviews.json',
  )
  console.log(
    JSON.stringify(
      op === '--pack' ? packet(arg) : report(op ? JSON.parse(readFileSync(arg, 'utf8')) : []),
      null,
      2,
    ),
  )
}
