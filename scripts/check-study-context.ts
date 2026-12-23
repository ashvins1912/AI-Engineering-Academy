import { checkCompany } from './check-company'
import { checkPlayground } from './check-playground'
import { checkReview } from './review-evidence'
import { checkPractice } from './check-practice'
import { auditReasoning } from './reasoning-audit'
import { auditSubjects } from './subject-audit'
import focus from '../src/context/scratchFocus.json'
import { orderedNotes, plan, prerequisites, explanations, items } from '../src/context/pathway'
import field from '../src/context/bank/field.json'
import { fieldPath, primers, practiceText } from '../src/context/fde'
import { roundFor, rounds, studyURL } from '../src/context/gameLinks'
import { referenceChecks } from '../src/context/referenceChecks'
import { match } from '../src/context/studioChecks'
import { mlRoadmapTracksPart1 } from '../src/data/mlRoadmap2026Part1'
import { mlRoadmapTracksPart2 } from '../src/data/mlRoadmap2026Part2'
import { designs } from '../src/data/designFlow'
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
const needsChecks = notes.filter((n) =>
  ['Handbook', 'Spring AI', 'Agent interviews', 'Patterns'].includes(n.group),
)
assert.equal(needsChecks.length, 74)
assert.deepEqual(new Set(Object.keys(referenceChecks)), new Set(needsChecks.map((n) => n.id)))
assert.equal(new Set(needsChecks.map((n) => n.checks[0].prompt)).size, 74)
const roadmap = [...mlRoadmapTracksPart1, ...mlRoadmapTracksPart2]
assert.equal(new Set(roadmap.flatMap((track) => track.topics.map((t) => t.id))).size, 157)
function checkMatch(prompt: string, answer: string, pool: string[], why: string) {
  const check = match(prompt, answer, pool, why)
  assert.ok(check.options.length >= 2 && check.why && check.options[check.correct] === answer)
}
for (const track of roadmap)
  for (const topic of track.topics)
    checkMatch(
      topic.explanation,
      topic.productionPitfall,
      track.topics.map((t) => t.productionPitfall),
      topic.technicalDetail,
    )
for (const d of designs)
  checkMatch(
    d.impact,
    d.recovery,
    designs.map((x) => x.recovery),
    d.verify,
  )
for (const n of notes) {
  assert.ok(links.get(n.id)?.size, 'Orphaned note ' + n.id)
  assert.ok(rounds(n).length, 'Missing game ' + n.id)
  for (const mode of rounds(n)) {
    const params = new URLSearchParams(studyURL(n.id, mode))
    assert.equal(byId.get(params.get('study')!), n)
    assert.equal(roundFor(n, params.get('play')), mode)
    if (mode === 'interview') assert.equal(n.blocks.slice(2).length, 10)
  }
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
const engine = createSearch(items, prerequisites)
assert.equal(plan.tracks.size, groups.length)
for (const key of Object.keys(focus)) assert.equal(byId.get(key)?.group, 'From Scratch', key)
for (const [name, ids] of plan.tracks) {
  assert.equal(
    new Set(ids.map((id) => explanations.get(id)!.idea)).size,
    ids.length,
    name + ' repeats a concept introduction',
  )
}
assert.equal(orderedNotes.length, notes.length)
assert.deepEqual(new Set(orderedNotes.map((n) => n.id)), new Set(byId.keys()))
for (const n of orderedNotes) {
  const path = plan.guide(n.id, {}, 0)
  assert.equal(path.track[path.position], n.id)
  assert.ok(path.track.includes(path.suggestion!), n.id)
  for (const pre of path.prerequisites)
    assert.ok(path.track.indexOf(pre) >= 0 && path.track.indexOf(pre) < path.position, n.id)
  const depth = explanations.get(n.id)!
  for (const value of [depth.idea, depth.trace, depth.verify])
    assert.ok(value?.trim() && !value.includes('[object Object]'), n.id)
  if (n.group === 'From Scratch') assert.ok(depth.foundation?.body && depth.foundation.goal, n.id)
}
assert.throws(() => createSearch(items, [[items[0].id, items[0].id]]).learningPlan(), /cycle/)
assert.throws(() => createSearch(items, [[items[0].id, 'missing']]).learningPlan(), /Unknown prerequisite/)
const [first, second, third] = plan.tracks.get('FDE')!
const pass = record({}, first, true, 0)
assert.equal(plan.guide(third, {}, 0).suggestion, first)
assert.equal(plan.guide(third, pass, 1).suggestion, second)
assert.equal(plan.guide(first, pass, 1).suggestion, second)
assert.equal(plan.guide(second, pass, 86400001).suggestion, first)
assert.equal(plan.guide(second, record(pass, second, false, 1), 2).suggestion, second)
assert.equal(plan.guide(second, pass, 1).passed, 1)
assert.equal(plan.guide(first, pass, 0).position, 0)
assert.deepEqual(
  plan.tracks.get('FDE'),
  fieldPath.map((n) => n.id),
)
console.log(
  'Verified guided paths and explanation fields across ' +
    orderedNotes.length +
    ' entries and ' +
    prerequisites.length +
    ' prerequisite links.',
)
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
assert.deepEqual(fieldPath.map((l) => l.id).sort(), field.map((n) => n.id).sort())
const prior = new Set<string>()
const required = new Set<string>()
for (const lesson of fieldPath) {
  const n = byId.get(lesson.id)!
  assert.equal(n.group, 'FDE')
  assert.equal(n.checks.length, 2)
  assert.deepEqual(n.checks[1], lesson.check)
  assert.ok(n.steps.length && lesson.concept && lesson.task && lesson.skills.length)
  assert.ok(lesson.term.trim() && lesson.definition.trim())
  assert.equal(lesson.steps.length, 4)
  assert.ok(lesson.steps.every((s) => s.action.trim() && s.expected.trim()))
  assert.equal(lesson.requires.length, new Set(lesson.requires).size)
  assert.ok(!prior.size || lesson.requires.length)
  for (const pre of lesson.requires) {
    assert.ok(prior.has(pre), lesson.id + ' requires earlier lesson ' + pre)
    assert.ok(links.get(lesson.id)?.has(pre))
    required.add(pre)
  }
  for (const key of lesson.skills) assert.ok(Object.hasOwn(primers, key), lesson.id)
  assert.ok(project(n).content.includes(lesson.steps[3].expected))
  assert.ok(practiceText(n.id).includes(lesson.task))
  prior.add(lesson.id)
}
assert.deepEqual(
  [...prior].filter((key) => !required.has(key)),
  ['hub:fde-capstone-rollout'],
)
assert.equal(new Set(fieldPath.flatMap((l) => l.steps.map((s) => s.action))).size, 144)
assert.equal(new Set(fieldPath.map((l) => l.check.prompt)).size, 36)
assert.deepEqual(new Set(fieldPath.flatMap((l) => l.skills)), new Set(Object.keys(primers)))

assert.equal(
  group('Agent interviews').reduce((a, n) => a + n.blocks.length - 2, 0),
  200,
)
auditSubjects()
auditReasoning()
checkPractice()
checkReview()
checkPlayground()
checkCompany()
const lines = [
  '# Study context index',
  '',
  'Open **Study notes & practice games** on the home screen. Search for an ID below or append `?study=<ID>` to the Academy URL. The target column identifies the linked reader or next note. Every entry supports `&play=puzzle` for guided practice. Append `&play=decision`, `&play=sequence`, `&play=interview` or `&play=incident` for the listed game. Use `&play=company` for the team coding lab on `agentic:30`. Each section includes a short context cue. Full explanations, code, questions and simulations are available inside the reader.',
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
  lines.push(
    '',
    '## ' + g,
    '',
    '| ID | Topic | Context | Target | Games |',
    '| --- | --- | --- | --- | --- |',
  )
  for (const n of group(g))
    lines.push(
      '| `' +
        n.id +
        '` | ' +
        escape(n.title) +
        ' | ' +
        escape(n.summary) +
        ' | `' +
        n.link +
        '` | ' +
        rounds(n).join(', ') +
        ' |',
    )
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

const { tsImport } = await import('tsx/esm/api')
await tsImport('./check-game-render.ts', { parentURL: import.meta.url, tsconfig: 'tsconfig.app.json' })
