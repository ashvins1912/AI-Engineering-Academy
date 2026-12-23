import { repair } from './applied'
import { notes, byId, incidents, links, sections, type Note, type Check } from './catalog'
import { comparisonFor } from './comparison'
import { explanations } from './pathway'
import { labByTopic } from './experiments'
import { fieldById } from './fde'
import { reasoningFor } from '../data/lessonReasoning'

export function tracePoints(n: Note) {
  const field = fieldById.get(n.group === 'Field game' ? n.link : n.id)
  if (field) return field.steps.map((s) => s.action + '\n' + s.expected)
  if (
    !['Spring AI', 'Handbook', 'Agent interviews', 'Incident game'].includes(n.group) &&
    n.id !== 'hub:weights'
  )
    return n.steps
  return explanations
    .get(n.id)!
    .trace.split(/\n(?=\d+\. )|\n\n/)
    .map((s) => s.trim())
    .filter(Boolean)
}
function puzzlePair(n: Note) {
  const exercise = reasoningFor(n.id)?.exercise
  return exercise ? { example: exercise.application, limit: exercise.check } : comparisonFor(n)
}

export function frames(n: Note) {
  const d = explanations.get(n.id)!
  const example = comparisonFor(n)
  const guide = fieldById.get(n.id)
  return [
    { title: 'Idea', question: 'Which problem does this solve?', body: d.idea + '\n\n' + d.why },
    { title: 'Example', question: 'What corresponds to the real inputs and outputs?', body: example.example },
    { title: 'Process', question: 'What changes at each step? Predict the next state.', body: d.trace },
    { title: 'Limit', question: 'Which assumption could break the comparison?', body: example.limit },
    {
      title: 'Check',
      question: 'How would you catch the failure?',
      body: guide ? guide.task + '\n' + guide.steps.map((s) => s.expected).join('\n') : d.verify,
    },
  ]
}
export function practicePoints(n: Note) {
  const fields = frames(n).map((f) => [f.title, f.body])
  return [
    ...fields,
    ['When to use it', explanations.get(n.id)!.when],
    ...sections(n).filter(([key]) => !['Level', 'Duration', 'Minutes', 'Next'].includes(key)),
    ...tracePoints(n).map((s, i) => ['Step ' + (i + 1), s]),
    ...n.checks.map((q) => [q.prompt, q.options[q.correct] + '\n' + q.why]),
    ...(reasoningFor(n.id)?.analogy.questions ?? []),
  ].filter(([, body], i, all) => body?.trim() && all.findIndex(([, b]) => body === b) === i)
}
const grouped = new Map<string, Note[]>()
for (const n of notes) {
  if (!grouped.has(n.group)) grouped.set(n.group, [])
  grouped.get(n.group)!.push(n)
}
// Pick distinct distractors from the same collection before falling back to a linked topic.
function match(n: Note, key: 'example' | 'limit', attempt: number): Check {
  const pair = puzzlePair(n)
  const peers = grouped.get(n.group)!
  const start = peers.indexOf(n) + 1 + (attempt % Math.max(1, peers.length - 1))
  const choices = new Map([[pair[key], n.title]])
  for (const peer of [
    ...peers.slice(start % peers.length),
    ...peers.slice(0, start % peers.length),
    ...[...(links.get(n.id) ?? [])].map((id) => byId.get(id)!),
  ]) {
    const value = puzzlePair(peer)[key]
    if (!choices.has(value) && peer.title !== n.title) choices.set(value, peer.title)
    if (choices.size === 3) break
  }
  return {
    prompt:
      key === 'example'
        ? 'Which application or example is paired with this topic?\n' + explanations.get(n.id)!.idea
        : 'Which result or limit belongs with this example?\n' + pair.example,
    options: [...choices.keys()],
    correct: 0,
    why:
      (key === 'example' ? explanations.get(n.id)!.why : explanations.get(n.id)!.when) +
      '\n\nCompare the other topics — ' +
      [...choices.values()].slice(1).join(' · '),
  }
}
function apply(n: Note, attempt: number): Check {
  if (n.checks.length) {
    const q = n.checks[attempt % n.checks.length]
    return n.group === 'Field game' && n.id !== 'field-exam'
      ? { ...q, prompt: n.summary + '\n' + q.prompt }
      : q
  }
  const game = incidents.find((s) => s.id === n.incident)
  if (game) {
    const trap = game.mitigations.find((m) => m.isTrap)!
    const valid = game.mitigations.filter((m) => !m.isTrap)
    const other = valid[attempt % valid.length]
    return {
      prompt: game.incidentStory + '\nWhich action is the trap in this simulation?',
      options: [trap.name, other.name, valid[(attempt + 1) % valid.length].name],
      correct: 0,
      why: (trap.trapReason || trap.why) + '\n' + other.name + ' — ' + other.why,
    }
  }
  const i = attempt % (n.steps.length - 1)
  return {
    prompt: 'Which step immediately follows this one in the published walkthrough?\n' + n.steps[i],
    options: n.steps,
    correct: i + 1,
    why: explanations.get(n.id)!.trace,
  }
}
export const challenges = (n: Note, attempt: number) => [
  match(n, 'example', attempt),
  apply(n, attempt),
  match(n, 'limit', attempt),
]
export function audit(n: Note) {
  const explanation = explanations.get(n.id)!
  const example = comparisonFor(n)
  const task = repair(n, 0)
  const criteria = {
    'Definition and reason': !!(explanation.idea && explanation.why),
    'When and how': !!(explanation.when && explanation.trace),
    'Example and limit': !!(example.example && example.limit),
    'Verification prompt': !!explanation.verify,
    'Scored decision': n.checks.length > 0 || !!n.incident,
    'Ordered practice': n.steps.length > 1,
    'Interactive experiment or simulation': labByTopic.has(n.id) || !!n.incident,
    'Lesson-specific applied exercise or field guide':
      !!reasoningFor(n.id)?.exercise ||
      fieldById.has(n.id) ||
      !!(task.task && task.restore && task.verify && task.broken[0] !== task.restore),
  }
  return { score: Object.values(criteria).filter(Boolean).length, criteria }
}

export function challengePrompt(key: string) {
  if (/formula|parameter|weight|algorithm/i.test(key))
    return 'Define the variables and their units. Work a tiny case by hand, then try zero or an extreme value. When is the rule undefined?'
  if (/code|api|blueprint|tooling/i.test(key))
    return 'Choose a valid input and trace the values line by line. Now try a malformed input. Which line should reject it, and how would you test that?'
  if (/step|flow|diagram|process|architecture|walkthrough|method|layer/i.test(key))
    return 'Name the input and output of this step. Sketch the handoff. Remove a step or delay its result and predict the first observable change.'
  if (/limit|fail|avoid|pitfall|check|tradeoff/i.test(key))
    return 'Give a counterexample. What would look correct at first? Name the evidence that exposes the problem and how to recover.'
  if (/task|project|experiment|exercise|lab|deliverable|practice/i.test(key))
    return 'Specify a baseline, one controlled change and a success measure. Run a small case and explain whether the outcome supports the change.'
  if (/example|analogy|scenario|case/i.test(key))
    return 'Map two details of this example to the real system. Change one detail until the comparison breaks. How would the real system behave?'
  if (key.includes('?'))
    return 'Answer without the options. Explain your reasoning and name a change to the question that would change your answer.'
  return 'Teach this point to a teammate. Give a small input, predict the output and change one assumption to break your solution.'
}
