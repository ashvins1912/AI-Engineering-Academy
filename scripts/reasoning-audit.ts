import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { notes, byId, incidents, sections, groups } from '../src/context/catalog'
import { comparisonFor } from '../src/context/comparison'
import { explanations } from '../src/context/pathway'
import { fieldById } from '../src/context/fde'
import examples from '../src/context/comparisons.json'
import exercises from '../src/data/topicExercises.json'
import { reasoningFor } from '../src/data/lessonReasoning'
import { verifyExamples } from './reasoning-examples'

export function auditReasoning() {
  const tested = verifyExamples()
  const unique = new Set<string>()
  const flags = new Map<string, string>()
  const rows: string[] = []
  const applications = new Set<string>()
  for (const id of Object.keys(examples))
    assert.equal(comparisonFor(byId.get(id)!).example, examples[id as keyof typeof examples].example, id)
  for (const id of Object.keys(exercises)) assert.ok(reasoningFor(id)?.exercise, id)
  let count = 0,
    hits = 0
  const escape = (s: string) =>
    s.replaceAll('|', '&#124;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('`', '&#96;')
  for (const group of groups) {
    const collection = notes.filter((n) => n.group === group)
    const before = count,
      previous = hits
    const scenarios = new Set<string>()
    for (const n of collection) {
      const { id } = n
      function inspect(path: string, value: unknown) {
        if (typeof value === 'string') {
          value.split(/\r?\n/).forEach((raw, i) => {
            const line = raw.trim()
            if (!line) return
            count++
            unique.add(line)
            const location = id + ' / ' + path + ' L' + (i + 1)
            assert.doesNotMatch(
              line,
              /\[object Object\]|^(?:undefined|null|TBD|TODO)$|^<<<<<<< |^>>>>>>> /,
              location,
            )
            const match = /\b(?:always|never|guarantee(?:s|d)?|exactly[- ]once)\b|\b100%(?!\d)/i.exec(line)
            if (match) {
              hits++
              const start = Math.max(0, match.index - 45)
              if (!flags.has(line))
                flags.set(
                  line,
                  '| ' +
                    location +
                    ' | ' +
                    escape(
                      (start ? '…' : '') +
                        line.slice(start, start + 125) +
                        (line.length > start + 125 ? '…' : ''),
                    ) +
                    ' |',
                )
            }
          })
        } else if (value && typeof value === 'object') {
          for (const [k, v] of Object.entries(value)) inspect(path + '.' + k, v)
        }
      }
      const comparison = comparisonFor(n)
      assert.ok(
        comparison.example.trim() && comparison.limit.trim() && comparison.example !== comparison.limit,
        id,
      )
      scenarios.add(comparison.example)
      inspect('title', n.title)
      inspect('summary', n.summary)
      for (const [heading, body] of sections(n)) {
        inspect('heading', heading)
        inspect(escape(heading), body)
      }
      inspect('steps', n.steps)
      inspect('checks', n.checks)
      inspect('walkthrough', explanations.get(id))
      inspect('comparison', comparison)
      inspect('questions', reasoningFor(id)?.analogy.questions)
      inspect('guide', fieldById.get(id))
      if (n.incident)
        inspect(
          'simulation',
          incidents.find((s) => s.id === n.incident),
        )
      for (const q of n.checks)
        assert.ok(Number.isInteger(q.correct) && q.options[q.correct]?.trim() && q.why.trim(), id)
      const exercise = reasoningFor(id)?.exercise
      if (exercise) {
        assert.equal(exercise.steps.length, 3, id)
        assert.deepEqual(n.steps, exercise.steps, id)
        assert.equal(explanations.get(id)!.verify, exercise.check, id)
        assert.ok(!applications.has(exercise.application), id)
        applications.add(exercise.application)
      }
    }
    rows.push(
      '| ' + [group, collection.length, scenarios.size, count - before, hits - previous].join(' | ') + ' |',
    )
  }
  const doc = [
    '# Reasoning and example review',
    '',
    'All ' +
      notes.length +
      ' study entries have a comparison or applied example and a limit or practical failure check. Shared scenarios are counted once per collection. Field games use their linked FDE example. AI & ML and Handbook entries pair the imported example with a specific caveat. The original method limitations remain available separately.',
    '',
    'The validator scanned ' +
      count +
      ' nonblank line occurrences (' +
      unique.size +
      ' distinct trimmed lines) in the resolved study data. This includes titles, summaries, reference blocks, code, walkthroughs, questions, options, steps, comparisons, field guides and incident data. A line is newline-delimited within a field. Shared and projected text can occur more than once. The scan excludes separate reader pages and external resources.',
    '',
    '| Collection | Entries | Distinct examples | Lines | Review hits |',
    '|---|---:|---:|---:|---:|',
    ...rows,
    '',
    '## Worked checks',
    '',
    applications.size +
      ' lesson-specific exercises share their ordered steps with the sequence round. For ' +
      tested.size +
      ' exercises, [executable fixtures](../scripts/reasoning-examples.ts) compare selected answer values against calculations using fixed inputs. They do not parse arbitrary problem statements or prove every step.',
    '',
    [...tested].map((id) => '`' + id + '`').join(', '),
    '',
    '## Editorial checks',
    '',
    '- Separate a delivery retry from a repeated business action. Compare the [webhook delivery guidance](https://docs.stripe.com/webhooks) with the actual provider contract.',
    '- A saved timestamp can miss late commits. Check [transaction isolation and snapshot visibility](https://www.postgresql.org/docs/current/transaction-iso.html) when designing ingestion.',
    '- Validate output before acting. See [Spring AI structured output converters](https://docs.spring.io/spring-ai/reference/structured-output/converters.html).',
    '',
    '## Claims for human review',
    '',
    '[Original 528-line triage](Claim-Triage.md) · [Independent review protocol](Review-Protocol.md)',
    '',
    'The scan found ' +
      hits +
      ' occurrences across ' +
      flags.size +
      ' distinct lines mentioning always, never, guarantees, exactly once or 100%. Each row shows the first occurrence of a distinct line. Search the topic ID and inspect the field in context. Field line numbers start at one and array indexes at zero. Check assumptions, counterexamples and whether the analogy preserves the mechanism. Negations, sample measurements and deliberate wrong answers may be valid. Unflagged statements still need subject review.',
    '',
    '| Topic / field | Excerpt |',
    '|---|---|',
    ...flags.values(),
    '',
  ].join('\n')
  const file = 'docs/Reasoning-Review.md'
  if (process.argv.includes('--write')) writeFileSync(file, doc)
  else
    assert.ok(
      readFileSync(file, 'utf8') === doc,
      'Run node --import tsx scripts/check-study-context.ts --write',
    )
  console.log('Scanned', count, 'lines and checked', tested.size, 'worked examples.')
}
