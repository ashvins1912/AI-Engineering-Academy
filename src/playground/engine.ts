import { fixtures } from './fixtures'
import blocks from './components.json'
import { systems, type System } from './catalog'
import { buildLearningPlan } from '../context/intelligence/learningPlan'
export const domains = ['Data', 'Retrieval', 'Modeling', 'Agents', 'Evals', 'Ops']
export const names = ['Ingestion', 'Preparation', 'Core', 'Coordination', 'Controls', 'Evaluation', 'Serving']
export const tiers = ['OK · Minimum viable', 'Good · Production', 'Best · Scale-ready']
export const dimensions = [
  'Quality %',
  'Latency ms',
  '$/1K requests',
  'Capacity RPS',
  'Reliability %',
  'Build effort',
]
export const prompts = [
  'How will you ingest',
  'How will you prepare evidence or features for',
  'What should produce',
  'How will you coordinate work for',
  'Which checks should protect',
  'How will you measure',
  'How will you serve',
]
export type Component = Omit<(typeof blocks.source)[number], 'requires'> & { requires: string[] }
type Group = keyof typeof blocks
const prep: Record<string, Group> = {
  text: 'tokens',
  train: 'tokens',
  agent: 'context',
  classify: 'features',
  rank: 'features',
  forecast: 'features',
  rag: 'search',
  graph: 'search',
  vision: 'pixels',
  generate: 'pixels',
  audio: 'audioPrep',
}
export function stages(s: System): Component[][] {
  const judge = ['rag', 'text', 'train', 'agent'].includes(s.profile)
  const cache = ['docs', 'wiki', 'manual', 'parts', 'policy'].includes(s.id)
  return [
    blocks.source,
    blocks[prep[s.profile]],
    blocks[s.profile as Group],
    s.profile === 'agent' ? blocks.controlFlow : blocks.flow,
    blocks.guard,
    blocks.evaluation.slice(0, judge ? 4 : 3),
    blocks.deploy.slice(0, cache ? 4 : 3),
  ]
}
export const path = (tier: number) => names.map(() => tier)
export function preset(s: System, tier: number) {
  const picks = path(tier)
  if (s.id === 'fraud' && tier > 0) picks[1] = 2
  if (s.profile === 'rag' && tier === 1 && ['parts', 'manual', 'finance'].includes(s.id)) picks[1] = 2
  if (s.profile === 'agent' && tier === 1) picks[4] = 2
  return picks
}
export function skills(s: System) {
  return [
    'Data',
    ['rag', 'graph'].includes(s.profile) ? 'Retrieval' : 'Data',
    'Modeling',
    s.profile === 'agent' ? 'Agents' : 'Ops',
    'Ops',
    'Evals',
    'Ops',
  ]
}
export const plan = buildLearningPlan(
  systems.map((s) => ({
    id: s.id,
    title: s.title,
    summary: s.goal,
    domain: s.track,
    sourceLabel: 'Playground',
    tags: [s.profile],
  })),
  systems.flatMap((s) => {
    const pre = systems.find((p) => p.track === s.track && p.level === s.level - 1)
    return pre ? [{ source: pre.id, target: s.id, relation: 'prerequisite' as const, weight: 1 }] : []
  }),
)
export function selected(s: System, p: number[]) {
  return stages(s).map((options, i) => options[p[i]] as Component | undefined)
}
// Synthetic workload model. Stage latency weights omit offline evaluation.
// Capacity is constrained by the narrowest stage, including its replica preset.
export function simulate(s: System, p: number[]) {
  const nodes = selected(s, p)
  const violations: { i: number; reason: string }[] = []
  const capabilities = new Set<string>()
  const factor = s.profile === 'generate' ? 4 : s.profile === 'agent' ? 2 : s.profile === 'train' ? 3 : 1
  let q = 75,
    ms = 0.12 * s.sla,
    cost = 0.02,
    cap = Infinity,
    reliability = 79,
    effort = 0,
    weak = -1
  const capacities = nodes.map((c, i) => {
    if (!c) return Infinity
    for (const req of c.requires)
      if (!capabilities.has(req))
        violations.push({
          i,
          reason: 'Needs upstream ' + (req === 'gate' ? 'evidence and policy gate' : req),
        })
    c.provides.forEach((x) => capabilities.add(x))
    const [quality, time, price, throughput, safe, build] = c.impact
    q += quality * [0.7, 1.3, 2, 0.6, 1, 0, 0][i]
    ms += (s.sla * time * [0.5, 1.5, 3, 1, 1, 0, 1][i]) / 100
    cost += price * factor * [0.01, 0.03, 0.25, 0.04, 0.02, 0.01, 0.05][i]
    reliability += safe
    effort += build
    return i === 5 ? Infinity : Math.floor(s.rps * throughput * [1.4, 1.1, 1, 1.2, 1.3, 1.05, 1.15][i])
  })
  if (s.id === 'fraud' && nodes[1] && nodes[1].id !== 'fresh')
    violations.push({ i: 1, reason: 'This 45 ms brief requires streaming velocity features.' })
  cap = Math.min(...capacities)
  weak = capacities.indexOf(cap)
  const queue = Number.isFinite(cap) && cap < s.rps
  if (queue) ms += s.sla
  const values = [
    Math.min(100, Math.round(q)),
    Math.ceil(ms),
    +cost.toFixed(2),
    Number.isFinite(cap) ? cap : 0,
    Math.min(100, reliability),
    effort,
  ]
  const checks: [string, boolean, number][] = [
    ['All seven decisions', nodes.every(Boolean), nodes.findIndex((x) => !x)],
    ['Compatible components', !violations.length, violations[0]?.i ?? 0],
    [s.test + ' ≥ ' + s.quality + '%', values[0] >= s.quality, 2],
    ['Latency ≤ ' + s.sla + ' ms', values[1] <= s.sla, queue ? weak : 2],
    ['Capacity ≥ ' + s.rps + ' RPS', values[3] >= s.rps, weak],
    ['Reliability ≥ 95%', values[4] >= 95, 4],
    ...(['rag', 'graph'].includes(s.profile)
      ? [
          ['Semantic matching', capabilities.has('vector') || capabilities.has('hybrid'), 1] as [
            string,
            boolean,
            number,
          ],
        ]
      : []),
    ['Policy enforcement', !!nodes[4] && p[4] > 0, 4],
    ['Regression checks', !!nodes[5] && p[5] > 0, 5],
  ]
  const test = (label: string, i: number, pass: boolean, trace: string, ask: string) => ({
    label,
    i,
    pass,
    trace,
    ask,
  })
  const tests = [
    test(
      '10× traffic',
      weak,
      values[3] >= 10 * s.rps,
      10 * s.rps + ' RPS requested against ' + values[3] + ' RPS at ' + nodes[weak]?.label,
      'Which stage would fill its queue first? Can you raise its capacity without changing the model?',
    ),
    test(
      'Distribution shift',
      5,
      nodes[5]?.id === 'monitor',
      s.failure +
        '. ' +
        (nodes[5]?.id === 'monitor'
          ? 'Slice monitoring raises an alert.'
          : 'No explicit drift alert in the chosen evaluation path.'),
      'Which cohort would hide inside an aggregate score? How would you detect a change over time?',
    ),
    test(
      'Invalid evidence or input',
      4,
      nodes[4]?.id === 'gate',
      s.output +
        ' requires both authorization and evidence checks. ' +
        (nodes[4]?.id === 'gate'
          ? 'Unsupported output held for review.'
          : 'Unverified output reaches the release boundary.'),
      'If the model accepts a false premise, which independent check can prevent release?',
    ),
    test(
      'Worker outage',
      3,
      p[3] === 2 && p[6] >= 1,
      p[3] !== 2
        ? 'No bounded recovery path.'
        : p[6] < 1
          ? 'Only one serving replica.'
          : 'Fallback and redundant serving configured.',
      'What survives a lost worker? Where does a retry stop?',
    ),
  ]
  if (p[3] === 2 && p[6] < 1) tests[3].i = 6
  const score = Math.round(
    (60 * checks.filter((x) => x[1]).length) / checks.length + 10 * tests.filter((t) => t.pass).length,
  )
  return { nodes, values, violations, checks, tests, score, weak, queue }
}
export function blueprint(s: System, p: number[]) {
  const r = simulate(s, p)
  const lines = [
    '# ' + s.title,
    s.goal,
    'Synthetic exercise · ' + r.score + '/100',
    '```mermaid',
    'flowchart TD',
    'IN["' + s.input + '"] --> N0',
  ]
  r.nodes.forEach((c, i) => lines.push('N' + i + '["' + c!.label + '"]'))
  lines.push(
    'N0 --> N1 --> N2 --> N3 --> N4 --> OUT["' + s.output + '"]',
    'N6 -->|serve| IN',
    'N4 -.->|sample| N5',
    'N5 -.->|release check| N6',
    '```',
    '## Stack and starter checklist',
  )
  r.nodes.forEach((c, i) => lines.push('- [ ] ' + names[i] + ' · ' + c!.label + ' — ' + c!.how))
  lines.push(
    '- [ ] ' + fixtures[s.id],
    '- [ ] Create fixtures for ' + s.failure + '.',
    '- [ ] Test ' + s.test + ' on a held-out set.',
    '- [ ] Load test at ' + s.rps + ' RPS. Rehearse rollback.',
    '## Estimates',
    ...dimensions.map((d, i) => '- ' + d + ' · ' + r.values[i]),
    '## Checks',
    ...r.checks.map(([name, ok]) => '- ' + (ok ? 'Met' : 'Missing') + ' · ' + name),
    ...r.violations.map((v) => '- ' + v.reason),
    ...r.tests.map((t) => '- ' + t.label + ' · ' + (t.pass ? 'Pass' : 'Fail') + ' · ' + t.trace),
  )
  return lines.join('\n')
}

// Use observed failures and the learner's hypothesis to choose a follow-up.
export const reviewTopics = [
  'sys-serving-benchmark',
  'drift-monitoring-rollback',
  'fde-agents-hitl-guardrails',
  'agent-tool-contracts',
]
export function tutor(s: System, p: number[], fault: number, guess: number) {
  const r = simulate(s, p)
  const test = r.tests[fault]
  if (test.pass)
    return [
      'Try a counterexample. What could still fail even when this check passes?',
      'How would you measure the cost of removing a safeguard for ' + s.title + '?',
    ]
  const candidate = simulate(
    s,
    p.map((x, i) => (i === guess ? 2 : x)),
  )
  if (candidate.tests[fault].pass)
    return [
      'Your hypothesis changes the outcome in this workload. What new cost would that introduce?',
      'Compare the two designs before committing. Which trace would disprove your explanation?',
    ]
  if (guess === test.i)
    return [
      'You located a constraint. One change may expose another.',
      'Which other stage also needs to withstand this fault? Inspect the next trace after one change.',
    ]
  return [
    'Changing ' + names[guess].toLowerCase() + ' alone leaves the test failing.',
    [
      'Where is capacity below ' + s.rps * 10 + ' requests per second?',
      'What checks a held-out slice after deployment?',
      'Which boundary sees the proposed result before release?',
      'Which component detects timeouts and which instance can take over?',
    ][fault],
  ]
}
