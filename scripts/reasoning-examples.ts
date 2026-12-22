import assert from 'node:assert/strict'
import { byId } from '../src/context/catalog'
import { reasoningFor } from '../src/data/lessonReasoning'

export function verifyExamples() {
  const tested = new Set<string>()
  function check(key: string, ...results: string[]) {
    const id = key.startsWith('stage') ? key : 'fs:' + key
    const answer = reasoningFor(id)!.exercise!.check
    for (const result of results) assert.ok(answer.includes(result), id + ' expected ' + result)
    tested.add(id)
  }
  const format = (n: number) => n.toLocaleString('en-US')
  const scores = (tile: number) => (224 / tile) ** 4
  check('07-09', format(scores(8)), format(scores(16)))
  check('08-06', '= ' + (2 * Math.sqrt(0.64) - Math.sqrt(0.36)))
  check('08-07', format((512 / 8) ** 2), format(512 ** 2))
  check('08-10', '−' + (8 - 2))
  check('08-13', 'position is ' + (2 + 6 * 0.5), 'velocity is ' + (8 - 2))
  check('10-07', 'B wins ' + (4 - 0.5 * 1) + ' to ' + (5 - 0.5 * 4))
  check('10-15', ((4 * 10) / (12 + 18)).toFixed(2) + '×')
  const overlap = Math.min(10, 13) - Math.max(4, 7)
  check('12-17', '1/' + (6 + 6 - overlap) / overlap)
  const backlog = (workers: number) => (120 - Math.min(25 * workers, 110)) * 3
  check('16-22', backlog(4) + ' tasks', backlog(5) + ' tasks')
  check('17-05', 200 / 2 + ' to ' + 240 / 3)
  const gb = (8e9 * 4) / 8 / 1e9
  check('17-09', gb + ' GB', gb + 2 + ' GB')
  const serial = 100 + 200 + 150
  check('19-03', serial + ' ms', serial - 50 + ' ms')
  check('19-04', '₹' + format(12 * 1000))
  check('19-11', (((90 + 8) / (100 + 20)) * 100).toFixed(1) + '%')
  check('19-28', 900 - Math.max(700, 400) + ' ms')
  const tokens = Array.from({ length: 10 }, (_, i) => i)
  const starts = (shift: number) => tokens.filter((i) => i % 2 === 0 && i + 4 + shift <= tokens.length)
  const input = byId.get('fs:19-31')!.checks[0]
  assert.equal(input.options[input.correct], String(starts(0).length))
  assert.deepEqual(starts(1), [0, 2, 4])
  const last = starts(1).at(-1)!
  check(
    '19-31',
    '0, 2 and 4',
    JSON.stringify(tokens.slice(last, last + 4)),
    JSON.stringify(tokens.slice(last + 1, last + 5)),
  )
  check(
    '19-32',
    ...[
      [1, 0],
      [0, 1],
    ].map(([x, y]) => JSON.stringify([2 + x, 3 + y])),
  )
  check('19-40', 'from ' + (-2 + 4 - (-3 + 4)) + ' to −1')
  const offsets = [0]
  for (const length of [2, 0, 3]) offsets.push(offsets.at(-1)! + length)
  check('19-43', JSON.stringify(offsets))
  check('19-48', 'subtract ' + (0.1 * (2 + 6)) / 2, 'subtract ' + 0.1 * (2 + 6))
  check('19-58', 8 * 8 * 3 + ' values')
  check('19-59', format((49 + 1) ** 2))
  check('19-60', 4 * 6 + ' weights')
  const lists = ['AB', 'BC']
  const terms = (key: string) => lists.filter((l) => l.includes(key)).map((l) => 1 / (11 + l.indexOf(key)))
  const rank = (key: string) => terms(key).reduce((a, b) => a + b, 0)
  assert.equal(['A', 'B', 'C'].sort((a, b) => rank(b) - rank(a))[0], 'B')
  check(
    '19-65',
    'B scores ' +
      terms('B')
        .map((x) => '1/' + Math.round(1 / x))
        .join(' + '),
  )
  check('19-68', (3 / 5) * 100 + '%', (3 / 4) * 100 + '%')
  check('19-77', '= ' + (2 * 3 + 6) / 4 + '.')
  check('19-79', (4 + 3 - 1) * 3 + ' stage slots')
  check('19-83', (18 / 20) * 100 + '%', (4 / 80) * 100 + '%')
  const times = [...Array(90).fill(100), ...Array(10).fill(1000)]
  check(
    'stage-9:serving',
    times.reduce((a, b) => a + b) / times.length + ' ms',
    format(times[Math.ceil(0.95 * times.length) - 1]) + ' ms',
  )
  const body = (id: string, key: string) => byId.get('hub:' + id)!.blocks.find(([h]) => h === key)![1]
  assert.match(body('fde-cdc-idempotency-dq', 'Code'), /source_version > ontology_shipments.source_version/)
  assert.doesNotMatch(body('fde-acl-aware-retrieval', 'Blueprint'), /min_rrf|"grounded": True/)
  assert.match(body('fde-entity-resolution-fuzzy', 'Blueprint'), /human_review/)
  assert.doesNotMatch(body('mod-02-prompt-template', 'Walkthrough'), /Policy adherence: 100%/)
  assert.doesNotMatch(body('mod-03-structured-outputs', 'Walkthrough'), /Enum guaranteed valid/)
  return tested
}
