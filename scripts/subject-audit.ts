import { audit, practicePoints, tracePoints } from '../src/context/practice'
import { labByTopic } from '../src/context/experiments'
import { topicSubject } from '../src/context/topicSubject'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resources, subjects, subjectFor } from '../src/context/subjects'
import { groups, notes, byId, sections } from '../src/context/catalog'
import { edits } from '../src/context/editorial'
import { explanations, plan, subjectTopics } from '../src/context/pathway'
import { rounds } from '../src/context/gameLinks'

export function auditSubjects() {
  assert.equal(new Set(resources.map((r) => r.id)).size, resources.length)
  assert.deepEqual(new Set(resources.filter((r) => r.kind === 'study').map((r) => r.id)), new Set(groups))
  for (const [kind, count] of Object.entries({ studio: 6, 'frontier-ops': 10, vlab: 3, curriculum: 1 })) {
    assert.equal(resources.filter((r) => r.kind === kind).length, count, kind)
  }
  for (const [id, patch] of Object.entries(edits)) {
    const n = byId.get(id)!
    for (const [key, text] of Object.entries(patch)) {
      assert.equal(
        key === 'summary' ? n.summary : n.blocks.find((b) => b[0] === key)?.[1],
        text,
        id + ' ' + key,
      )
    }
  }
  const fields = ['idea', 'why', 'trace', 'when', 'verify'] as const
  const labels = ['What', 'Why', 'How', 'When', 'Check']
  const lines = [
    '# Subject and lesson review',
    '',
    'The directory groups ' +
      resources.length +
      ' destinations in ' +
      subjects.length +
      ' subjects. Study collections contain ' +
      notes.length +
      ' entries. A studio and its associated notes can teach the same material, so destination counts are separate from lesson counts.',
    '',
    '| Subject | Study entries | Destinations |',
    '| --- | ---: | --- |',
  ]
  const allTopics = [...subjectTopics.values()].flat()
  assert.equal(allTopics.length, notes.length)
  assert.deepEqual(new Set(allTopics.map((n) => n.id)), new Set(byId.keys()))
  for (const s of subjects) {
    const entries = subjectTopics.get(s.key)!.length
    assert.ok(entries, s.key)
    lines.push(
      '| ' +
        s.name +
        ' (`' +
        s.key +
        '`) | ' +
        entries +
        ' | ' +
        s.resources.map((r) => r.label).join(' · ') +
        ' |',
    )
  }
  lines.push(
    '',
    '## Reading the results',
    '',
    'Coverage counts eight features. Each earns one point for presence. The features are definition and reason, when and how, example and limit, verification prompt, a scored decision or incident, ordered practice, an experiment or incident simulation, and an applied repair exercise, dedicated worked exercise or field guide. Inspect missing features in the topic’s Guided puzzle. Format differences affect the total. Scores cannot establish factual accuracy, confidence or interview readiness.',
    '',
    'Steps are player frames in the published walkthrough. Points are distinct teach-back prompts within a topic. All topics include a confidence-threshold simulation using lesson answers. The experiment column separately names domain formula labs. Incident games have their own simulation. Personal results stay in browser storage and are excluded from this content audit.',
    '',
    '',
    'Every row has five distinct populated teaching fields, a linked target and a practice route. Reference counts include expandable source sections. Scenarios can use linked preparation or simulation data without separate reference sections.',
    '',
    'The reuse column flags identical teaching fields within a collection. Review these alongside the lesson-specific example before splitting an intentionally shared analogy. An empty reuse list does not establish correctness or depth. The decision counts cover scored questions. Interview cards use self-review. See the [topic index](Study-Index.md) for titles, reader targets and game types.',
    '',
  )
  let shared = 0
  for (const [group, ids] of plan.tracks) {
    assert.ok(subjectFor(group))
    const counts = fields.map((k) => {
      const map = new Map<string, number>()
      for (const id of ids) {
        const text = explanations.get(id)![k].trim()
        map.set(text, (map.get(text) ?? 0) + 1)
      }
      return map
    })
    lines.push(
      '## ' + group,
      '',
      '| Study ID | Subject key | Reference sections | Decisions | Practice modes | Coverage /8 | Steps | Points | Experiment | Reused fields |',
      '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |',
    )
    for (const id of ids) {
      const n = byId.get(id)!,
        d = explanations.get(id)!
      const values = fields.map((k) => d[k].trim())
      assert.equal(new Set(values).size, 5, id)
      assert.ok(
        values.every((v) => v && !v.includes('[object Object]')),
        id,
      )
      const reused = labels.filter((_, i) => counts[i].get(values[i])! > 1)
      if (reused.length) shared++
      assert.ok(byId.has(n.link) && rounds(n).length, id)
      lines.push(
        '| `' +
          id +
          '` | ' +
          topicSubject(n) +
          ' | ' +
          sections(n).length +
          ' | ' +
          n.checks.length +
          ' | ' +
          rounds(n).length +
          ' | ' +
          [audit(n).score, tracePoints(n).length, practicePoints(n).length, labByTopic.get(id)!.title].join(
            ' | ',
          ) +
          ' | ' +
          (reused.join(', ') || '—') +
          ' |',
      )
    }
    lines.push('')
  }
  lines.splice(
    4,
    0,
    shared +
      ' entries share at least one teaching field with another entry in their collection. This is a structural review. Expert assessment of claims and learner testing are separate.',
    '',
  )
  const path = 'docs/Subject-Review.md'
  const report = lines.join('\n')
  if (process.argv.includes('--write')) writeFileSync(path, report)
  else
    assert.equal(
      readFileSync(path, 'utf8') === report,
      true,
      'Refresh subject review with node --import tsx scripts/check-study-context.ts --write',
    )
}
