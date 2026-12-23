import { reviewedClaims } from './claimReview'
import { validEvidence, type Evidence } from './intelligence/skillPractice'
import { incidentReview } from './incidentReview'
import { fieldReview } from './fieldReview'
import { reviewed } from './editorial'
import { fieldPath } from './fde'
import { nearby, sharedExamples } from './routes'
import { referenceChecks } from './referenceChecks'
import { engines } from './engines'
import academy from './bank/academy.json'
import field from './bank/field.json'
import reference from './bank/reference.json'
import architecture from './bank/architectures.json'
import scenarios from './bank/incidents.json'
import kit from './bank/fieldKit.json'
import cases from '../data/lessonCases.json'
import { reasoningFor } from '../data/lessonReasoning'

import type { SystemCrisisScenario } from './simulation/types'

export type Check = { prompt: string; options: string[]; correct: number; why: string }
export type Note = {
  id: string
  title: string
  group: string
  section: string
  summary: string
  blocks: string[][]
  steps: string[]
  checks: Check[]
  link: string
  phase?: string
  incident?: string
}
export const incidents: SystemCrisisScenario[] = (scenarios as SystemCrisisScenario[]).map(incidentReview)
const architectures: Record<string, string> = architecture
const originals: Note[] = Object.entries(cases).map(([id, c]) => {
  const { analogy: card, exercise } = reasoningFor(id)!
  const group = id.startsWith('fs:') ? 'From Scratch' : id.startsWith('agentic:') ? 'Agentic coding' : 'Core'
  return {
    id,
    title: c.title,
    group,
    section: id,
    summary: card?.scenario || c.question,
    link: id,
    blocks: card
      ? [
          ['Concepts', card.mapping.map(([term, value]) => term + ' — ' + value).join('\n')],
          ['Why this matters', card.need],
          ['Use case', card.useCase],
          ['Walkthrough', card.steps.join('\n')],
          ['Failure and recovery', card.failures.map((f) => f.join(' → ')).join('\n')],
          ['Practice', card.practice],
          ['Limits', card.limits],
          ...(exercise
            ? [['Applied exercise', [exercise.application, ...exercise.steps, exercise.check].join('\n')]]
            : []),
        ]
      : [],
    steps: exercise?.steps ?? card.steps,
    checks: [{ prompt: c.question, options: [c.correct, c.alternative], correct: 0, why: c.why }],
  }
})
const incidentLessons: Record<string, string> = {
  'flash-1m-ticket-drop': 'stage-10:slos',
  'db-primary-crash-checkout': 'stage-10:incidents',
  'viral-fanout-herd': 'stage-8:event-driven',
  'poison-retry-loop': 'stage-8:durable',
  'upi-timeout-reconcile': 'stage-8:durable',
  'uber-gps-ingestion-flood': 'stage-9:data-pipeline',
  'whatsapp-ws-crash': 'stage-10:incidents',
  'video-cdn-spike': 'stage-10:cost',
  'distributed-rate-limit-ddos': 'stage-10:slos',
  'llm-gpu-oom-crisis': 'hub:sys-gpu-memory-accounting',
  'pg-pool-lock-storm': 'stage-10:incidents',
  'url-shortener-cache-penetration': 'stage-10:slos',
  'fde-rag-acl-leak': 'hub:fde-acl-aware-retrieval',
  'fde-legacy-erp-sync': 'hub:fde-messy-data-ingestion',
  'fde-airgap-vpc-cutover': 'hub:fde-airgapped-compliance',
  'fde-webhook-replay-storm': 'hub:fde-api-resilience-webhooks',
}
const incidentNotes = incidents.map((s) => ({
  id: 'incident:' + s.id,
  group: 'Incident game',
  title: s.title,
  summary: s.incidentStory,
  section: s.severity,
  blocks: [],
  checks: [],
  steps: [],
  link: incidentLessons[s.id],
  incident: s.id,
}))
const fieldTargets: Record<string, string> = {
  'sim-erp-drift': 'fde-messy-data-ingestion',
  'sim-rag-leak': 'fde-acl-aware-retrieval',
  'sim-scope-creep': 'fde-discovery-scoping',
  'sim-vpc-egress': 'fde-vpc-privatelink-egress',
  'sim-webhook-storm': 'fde-api-resilience-webhooks',
  'sim-entity-dup': 'fde-entity-resolution-fuzzy',
  'sim-shadow-mismatch': 'fde-contract-testing-shadow',
  'sim-fork-hell': 'fde-multi-customer-branching',
}
const decisions = kit.scenarios.map((s) => ({
  id: s.id,
  group: 'Field game',
  title: s.title,
  summary: s.situation,
  section: s.customer,
  blocks: [],
  steps: [],
  link: 'hub:' + fieldTargets[s.id],
  checks: [
    {
      prompt: 'Which response best protects the customer and delivery plan?',
      options: s.options.map((o) => o.label + ' — ' + o.detail),
      correct: s.options.findIndex((o) => 'isOptimal' in o && o.isOptimal),
      why: s.options
        .map(
          (o) =>
            o.label +
            ' → ' +
            o.outcome +
            ' (' +
            Object.entries(o.deltas)
              .map(([k, v]) => k + ' ' + v)
              .join(', ') +
            ')',
        )
        .join('\n'),
    },
  ],
}))
const fieldNotes = new Map(field.map((n) => [n.id, n]))
const sourceNotes: Note[] = [
  ...academy,
  ...fieldPath.map((lesson) => {
    const n = fieldNotes.get(lesson.id)!
    return { ...n, checks: [...n.checks, lesson.check] }
  }),
  ...reference
    .map(reviewed)
    .map((n) => (referenceChecks[n.id] ? { ...n, checks: [referenceChecks[n.id]] } : n)),
  ...decisions,
  ...incidentNotes,
  ...engines,
  {
    id: 'field-exam',
    group: 'Field game',
    section: 'Practice',
    title: 'FDE readiness review',
    summary: 'Check your decisions against field scenarios. Metric changes are illustrative.',
    link: 'hub:fde-interview-cases',
    steps: [],
    blocks: kit.checklists.map((c) => [c.title, [c.purpose, ...c.items].join('\n')]),
    checks: kit.exam.map((q) => ({ prompt: q.q, options: q.options, correct: q.answer, why: q.explanation })),
  },
  ...originals,
]
// Use authored order for reading exercises. This does not impose an execution order on independent controls.
function orderedNote(n: Note): Note {
  if (n.steps.length > 1) return n
  const field = fieldPath.find((f) => n.group === 'Field game' && f.id === n.link)
  const incident = incidents.find((s) => s.id === n.incident)
  const heading: Record<string, string> = {
    'AI systems': 'Illustrative Layers',
    Handbook: 'Method',
    'Spring AI': 'Walkthrough',
    'Agent interviews': 'Takeaways',
  }
  const text = n.blocks.find(([h]) => h === heading[n.group])?.[1]
  const steps = field
    ? field.steps.map((s) => s.action)
    : incident
      ? incident.mitigations.filter((m) => !m.isTrap).map((m) => m.name + ' — ' + m.why)
      : text
          ?.split(/\n(?=\d+\. )|\n\n/)
          .map((s) => {
            const lines = s
              .replace(/^\d+\. /, '')
              .trim()
              .split('\n')
            return n.group === 'Spring AI' ? lines[1].replace(/^Stage Label — /, '') : lines[0]
          })
          .filter(Boolean)
  if (!steps || steps.length < 2) throw Error('Missing order for ' + n.id)
  return { ...n, steps }
}
export const notes = sourceNotes
  .map((n) => (n.group === 'FDE' || n.group === 'Field game' ? fieldReview(n) : n))
  .map(reviewedClaims)
  .map(orderedNote)
export const byId = new Map(notes.map((n) => [n.id, n]))
export function sections(n: Note) {
  const system = n.phase && architectures[n.phase]
  return system ? [...n.blocks, ['Phase architecture', system]] : n.blocks
}
export const groups = Array.from(new Set(notes.map((n) => n.group)))
export const links = new Map<string, Set<string>>()
function connect(a: string, b: string) {
  if (a === b) return
  if (!links.has(a)) links.set(a, new Set())
  links.get(a)!.add(b)
}
for (const item of fieldPath)
  for (const prerequisite of item.requires) {
    connect(item.id, prerequisite)
    connect(prerequisite, item.id)
  }
for (const n of notes) {
  connect(n.id, n.link)
  connect(n.link, n.id)
  if (n.incident) {
    const id = 'incident:' + n.incident
    connect(n.id, id)
    connect(id, n.id)
  }
}

for (const [id, r] of nearby) {
  for (const other of [r.next, ...r.prerequisites]) {
    if (other) {
      connect(id, other)
      connect(other, id)
    }
  }
}
for (const ids of sharedExamples) for (const a of ids) for (const b of ids) connect(a, b)
export type History = Record<
  string,
  {
    attempts: number
    streak: number
    due: number
    passed: boolean
    puzzle?: Evidence
    lastCompany?: boolean
    lastProbe?: boolean
    lastPuzzle?: boolean
  }
>
export const historyKey = 'academy.study-practice.v1'
export function loadHistory(): History {
  try {
    const raw = JSON.parse(localStorage.getItem(historyKey) || '{}')
    return Object.fromEntries(
      Object.entries(raw).filter(([id, value]) => {
        const r = value as History[string]
        if (r && typeof r === 'object' && !validEvidence(r.puzzle)) {
          delete r.puzzle
          delete r.lastPuzzle
        }
        return (
          byId.has(id) &&
          r &&
          Number.isSafeInteger(r.attempts) &&
          r.attempts > 0 &&
          Number.isSafeInteger(r.streak) &&
          r.streak >= 0 &&
          Number.isFinite(r.due) &&
          typeof r.passed === 'boolean'
        )
      }),
    ) as History
  } catch {
    return {}
  }
}
export function record(
  previous: History,
  id: string,
  passed: boolean,
  now: number,
  puzzle?: Evidence,
  probe = false,
): History {
  const old = previous[id]
  const streak = passed ? Math.min(3, (old?.streak || 0) + (old?.passed && old.due > now ? 0 : 1)) : 0
  const due = passed && old?.passed && old.due > now ? old.due : now + [1, 1, 3, 7][streak] * 86400000
  return {
    ...previous,
    [id]: {
      attempts: (old?.attempts || 0) + 1,
      streak,
      due,
      passed,
      ...(probe ? { lastProbe: true } : {}),
      ...(puzzle || old?.puzzle ? { puzzle: puzzle ?? old?.puzzle, lastPuzzle: !!puzzle } : {}),
    },
  }
}

export function suggestReview(history: History, now: number) {
  const attempted = Object.entries(history)
    .filter(([id]) => byId.has(id))
    .sort(([, a], [, b]) => a.due - b.due)
  const due = attempted.find(([, r]) => r.due <= now)
  if (due) return { id: due[0], why: 'Oldest due review' }
  const missed = attempted.find(([, r]) => !r.passed)
  if (missed) return { id: missed[0], why: 'Revisit a missed round' }
  const next = notes.find(
    (n) => !history[n.id] && (n.checks.length || n.steps.length >= 2 || n.id.startsWith('incident:')),
  )
  return next ? { id: next.id, why: 'New practice' } : null
}

// Two additional Stage 7 lab records are available alongside their reader topics.
export function canonicalTopics(readerId: string) {
  if (!readerId.startsWith('stage-')) return []
  const slug = readerId.split(':')[1]
  if (slug === 'mcp-transport') return [slug, 'mcp-transports']
  if (slug === 'mcp-advanced') return [slug, 'mcp-observability']
  return [slug]
}
