import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import {
  canonicalTopics,
  notes,
  groups,
  byId,
  links,
  record,
  suggestReview,
  incidents,
  sections,
} from '../src/context/catalog'
import { project, createSearch } from '../src/context/search'
import { labLinks } from '../src/context/labs'
import { evaluateSystemScenario } from '../src/context/simulation/evaluate'
import { curriculum } from '../src/data/curriculum'
import source from '../src/data/fromScratchCatalog.json'
import coding from '../src/data/agenticCodingLessons.json'
import origin from '../src/context/bank/provenance.json'
const native = [
  ...curriculum.flatMap((s) => s.modules.flatMap((m) => m.lessons.map((l) => l.id))),
  ...source.phases.flatMap((p) => p.lessons.map((l) => 'fs:' + l.id)),
  ...coding.map((l) => 'agentic:' + l.id),
]
assert.deepEqual(new Set(notes.filter((n) => n.link === n.id).map((n) => n.id)), new Set(native))
const records = readdirSync('content/topics').filter((x) =>
  existsSync('content/topics/' + x + '/lesson.json'),
)
assert.deepEqual(new Set(native.flatMap(canonicalTopics)), new Set(records))
for (const slug of records) {
  const topic = JSON.parse(readFileSync('content/topics/' + slug + '/lesson.json', 'utf8'))
  assert.equal(topic.topic.id, slug)
  assert.ok(
    topic.practice.scenarioQuiz.length && topic.implementations.length && topic.workedExample.steps.length,
  )
}
assert.equal(notes.length, byId.size)
assert.deepEqual(new Set(labLinks.map((l) => l.file)), new Set(origin.services))
for (const lab of labLinks) assert.ok(byId.has(lab.id), lab.file)
for (const n of notes) {
  assert.ok(n.title && n.section && n.summary && byId.has(n.link), n.id)
  const dest = byId.get(n.link)!
  assert.ok(native.includes(dest.link) || native.includes(byId.get(dest.link)!.link), n.id)
  if (n.incident)
    assert.ok(
      incidents.some((s) => s.id === n.incident),
      n.id,
    )
  assert.equal(n.steps.length, new Set(n.steps).size, n.id)
  for (const [k, v] of sections(n)) assert.ok(k && v && !v.includes('[object Object]'), n.id)
  for (const q of n.checks) {
    assert.ok(
      q.prompt && q.why && Number.isInteger(q.correct) && q.options[q.correct] && q.options.length > 1,
      n.id,
    )
    assert.equal(q.options.length, new Set(q.options).size, n.id)
  }
  for (const id of links.get(n.id) ?? []) assert.ok(byId.has(id) && links.get(id)?.has(n.id), n.id)
}
for (const s of incidents) {
  const ok = s.mitigations.filter((m) => !m.isTrap).map((m) => m.id)
  assert.equal(evaluateSystemScenario(s, []).allPassed, false, s.id)
  assert.equal(evaluateSystemScenario(s, ok).allPassed, true, s.id)
  assert.deepEqual(evaluateSystemScenario(s, ok), evaluateSystemScenario(s, ok.concat(ok)))
  assert.equal(evaluateSystemScenario({ ...s, budget: 1 }, ok).allPassed, false)
}
const id = 'hub:fde-acl-aware-retrieval',
  day = 86400000
let h = record({}, id, false, 0)
assert.equal(suggestReview(h, 1)?.id, id)
h = record(h, id, true, day)
assert.equal(h[id].due, 2 * day)
assert.deepEqual(record(h, id, true, day + 1)[id].due, 2 * day)
h = record(h, id, true, day * 2)
assert.equal(h[id].due, 5 * day)
h = record(h, id, true, day * 5)
assert.equal(h[id].due, 12 * day)
assert.equal(suggestReview(h, day * 12)?.why, 'Oldest due review')
const engine = createSearch(notes.map(project))
assert.ok(
  engine
    .query('tenant ACL')
    .results.slice(0, 5)
    .some((r) => r.node.id === id),
)
const filtered = engine.query('agent', { domain: 'FDE' }).results
assert.ok(filtered.length && filtered.every((r) => r.node.domain === 'FDE'))
const group = (key: string) => notes.filter((n) => n.group === key)
assert.equal(group('AI & ML').length, 157)
assert.equal(group('FDE').length, 36)
assert.equal(
  group('Agent interviews').reduce((a, n) => a + n.blocks.length - 2, 0),
  200,
)
const lines = [
  '# Study context index',
  '',
  'Open **Study notes & practice games** on the home screen. Search for an ID below or append `?study=<ID>` to the Academy URL. The target column identifies the linked reader or next note. Each section includes a short context cue. Full explanations, code, questions and simulations are available inside the reader.',
  '',
  '[How the content and engines connect](Study-Context.md)',
  '',
  '| Collection | Entries | Decisions | Sequences |',
  '| --- | ---: | ---: | ---: |',
]
for (const g of groups) {
  const rows = group(g)
  lines.push(
    '| ' +
      [
        g,
        rows.length,
        rows.reduce((a, n) => a + n.checks.length, 0),
        rows.filter((n) => n.steps.length > 1).length,
      ].join(' | ') +
      ' |',
  )
}
const escape = (v: string) => v.replaceAll('|', '&#124;').replaceAll('<', '&lt;').replace(/\s+/g, ' ')
for (const g of groups) {
  lines.push('', '## ' + g, '', '| ID | Topic | Context | Target |', '| --- | --- | --- | --- |')
  for (const n of group(g))
    lines.push('| `' + n.id + '` | ' + escape(n.title) + ' | ' + escape(n.summary) + ' | `' + n.link + '` |')
}
lines.push('', '## Tutorial-Hub lab sources', '', '| Lab | Study ID | Experiment |', '| --- | --- | --- |')
for (const l of labLinks) lines.push('| [' + l.title + '](' + l.url + ') | `' + l.id + '` | ' + l.task + ' |')
const path = 'docs/Study-Index.md'
const output = lines.join('\n') + '\n'
if (process.argv.includes('--write')) writeFileSync(path, output)
else
  assert.ok(
    readFileSync(path, 'utf8') === output,
    'Regenerate the index with node --import tsx scripts/check-study-context.ts --write',
  )
console.log(
  'Validated',
  byId.size,
  'entries,',
  incidents.length,
  'incidents,',
  labLinks.length,
  'lab links and',
  native.length,
  'reader mappings.',
)
