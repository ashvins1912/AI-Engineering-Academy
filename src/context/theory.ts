import { reasoningFor } from '../data/lessonReasoning'
import {
  patternReasons,
  incidentRisks,
  systemCases,
  interviewSituations,
  springSituations,
} from './applications'
import focus from './scratchFocus.json'
import { patternIntuition } from './patternIntuition'
import { curriculum } from '../data/curriculum'
import scratch from '../data/fromScratchCatalog.json'
import phases from '../data/fromScratchPhaseGuide.json'
import coding from '../data/agenticCodingLessons.json'
import { byId, incidents, type Note } from './catalog'
import { fieldById } from './fde'

// One small, concrete mechanism per phase. Keep this separate from the specific lesson example.
const foundations: Record<number, string> = {
  0: 'A program runs inside an environment. The terminal and a notebook can point to different Python installations. Compare their executable paths before reinstalling a missing package.',
  1: 'A model can turn several measurements into one score by multiplying each measurement by a weight and adding the products. With inputs [2, 3] and weights [4, 1] the score is 11. Swapping the weights gives 14.',
  2: 'A model learns a rule from examples. If tomorrow’s result appears in today’s inputs, even a perfect test score can be misleading. Split by time before fitting any transformation that learns from data.',
  3: 'Training alternates prediction and correction. For loss (w − 3)² at w = 1, the slope is −4. A learning rate of 0.1 moves w to 1.4 and lowers loss from 4 to 2.56.',
  4: 'A convolution slides a small grid of weights across pixels. A 3 × 3 filter on a 5 × 5 image has nine positions at stride one without padding. Reusing the weights lets the same detector work at different locations.',
  5: 'Text first becomes tokens and then numbers. A vocabulary might split “unhappy” into two pieces. Token IDs are lookup keys, so adjacent numbers need not have similar meanings.',
  6: 'Digital audio stores samples at regular intervals. At 16,000 samples per second a 25 ms frame has 400 samples. Feeding those samples to a system expecting a different rate changes the time scale.',
  7: 'Attention scores how much each allowed token matters to the current one. Scores of 0 and 0 give equal weights after softmax. For scalar values 2 and 6 the result is 4. Masking the second token leaves 2.',
  8: 'A generator produces a sample from a learned distribution. If two continuations have probabilities 0.8 and 0.2, greedy decoding always picks the first. Sampling can return either, so compare multiple runs.',
  9: 'An agent chooses an action, receives a reward and observes the next state. With discount 0.9, a reward of 10 one step later contributes 9 now. That can beat an immediate reward of 8.',
  10: 'A next-token model learns from shifted pairs. For tokens A B C, the inputs A and A B should predict B and C respectively. Prevent each position from seeing its own target.',
  11: 'An application has to fit instructions, retrieved material and the reply into a context budget. With 8,000 tokens and 2,000 reserved for output, at most 6,000 remain for all inputs and formatting.',
  12: 'Different encoders turn text, images or sound into representations a model can combine. To test whether an answer uses the image, hold the question fixed and change one visible detail that should change the answer.',
  13: 'A tool call crosses a software boundary. A model can propose an order ID but the service must validate its type and the caller’s rights. Test a missing ID and an inaccessible order separately.',
  14: 'An agent loop chooses an action, observes a result and updates its plan. Repeating the same failed action spends time without new evidence. Stop after a bounded number of attempts and report what remains unknown.',
  15: 'A long-running task must survive interruption. If a job sends a request and crashes before saving its receipt, reconcile the original operation before retrying so a restart cannot duplicate the effect.',
  16: 'Agents exchange messages with explicit owners and completion criteria. If two workers read revision 4 and both submit updates, accept only a write based on the current revision and reconcile the stale one.',
  17: 'Serving capacity depends on both traffic and processing time. At a stable 50 completions per second and 0.2 seconds mean residence time, ten requests are in flight on average. Measure peaks separately.',
  18: 'An overall score can hide uneven errors. If one group has 90 correct results out of 90 and another has 5 out of 10, overall accuracy is 95% while the smaller group sees 50%. Inspect both counts.',
  19: 'A capstone joins an input contract, a working system and a measured outcome. Compare a baseline and candidate on the same held-out cases. Check which cases changed even when their total scores tie.',
}
const core = new Map(
  curriculum.flatMap((s) => s.modules.flatMap((m) => m.lessons.map((l) => [l.id, l] as const))),
)
const phaseByTopic = new Map(scratch.phases.flatMap((p) => p.lessons.map((l) => ['fs:' + l.id, p] as const)))
const agents = new Map(coding.map((l) => ['agentic:' + l.id, l]))
const games = new Map(incidents.map((s) => ['incident:' + s.id, s]))

function mechanism(n: Note) {
  const fields = new Map(n.blocks.map(([k, v]) => [k, v]))
  const read = (key: string) => fields.get(key) ?? ''
  const lesson = core.get(n.id),
    phase = phaseByTopic.get(n.id),
    agent = agents.get(n.id),
    game = games.get(n.id),
    fde = fieldById.get(n.id)
  if (lesson)
    return {
      idea: lesson.intuition,
      trace: lesson.workedExample,
      verify: read('Failure and recovery') + '\n' + lesson.productionNote,
    }
  if (phase) {
    const guide = phases.find((p) => p.id === phase.id)!
    return {
      idea: focus[n.id as keyof typeof focus] ?? read('Concepts'),
      trace: read('Walkthrough'),
      verify: read('Failure and recovery'),
      foundation: { title: phase.title, body: foundations[phase.id], goal: guide.goal },
    }
  }
  if (agent)
    return {
      idea: agent.why,
      trace: [agent.setup, ...agent.steps.map((s) => s.action + ' → ' + s.result)].join('\n'),
      verify: agent.evidence,
    }
  if (game)
    return {
      idea: game.subtitle,
      trace: game.mitigations
        .filter((m) => !m.isTrap)
        .map((m) => m.layer + ' · ' + m.name + ' — ' + m.why)
        .join('\n\n'),
      verify: game.testCases.map((t) => t.description).join('\n'),
    }
  if (fde) return { idea: fde.concept, trace: fde.steps.map((s) => s.action).join('\n'), verify: fde.task }
  switch (n.group) {
    case 'AI & ML':
      return { idea: read('Concept'), trace: read('Worked Example'), verify: read('Pitfalls') }
    case 'AI systems':
      return {
        idea:
          n.id === 'hub:weights'
            ? 'Weights are numbers that control how strongly inputs contribute to an output. Residual connections add a transformed signal back to its input.'
            : n.summary,
        trace: read('Data Flow') || read('Illustrative Layers'),
        verify: read('Lab') || read('Access Example'),
      }
    case 'Patterns':
      return { idea: patternIntuition[n.id], trace: read('Steps'), verify: read('Avoid') }
    case 'Handbook':
      return {
        idea: n.summary,
        trace: read('Method') + '\n' + read('Formula'),
        verify: read('Limitations'),
      }
    case 'Agent interviews':
      return { idea: n.blocks[2][1], trace: read('Takeaways'), verify: n.blocks[3].join('\n') }
    case 'Spring AI':
      return { idea: n.summary, trace: read('Walkthrough'), verify: read('Experiment') }
    case 'Field game': {
      const prep = fieldById.get(n.link)!
      return {
        idea: prep.concept,
        trace: prep.steps.map((s) => s.action + ' → ' + s.expected).join('\n'),
        verify: prep.task,
        source: byId.get(n.link)!.title,
      }
    }
    default:
      return { idea: n.blocks[0][1], trace: read('Work an example'), verify: n.blocks.at(-1)![1] }
  }
}

function context(n: Note) {
  const read = (heading: string) => n.blocks.find((b) => b[0] === heading)?.[1] ?? ''
  const slug = n.id.slice(4)
  switch (n.group) {
    case 'Core':
    case 'From Scratch':
    case 'Agentic coding':
      return { why: read('Why this matters'), when: read('Use case'), boundary: read('Limits') }
    case 'FDE':
      return { why: read('Why'), when: read('Customer Scenario'), boundary: read('Tradeoffs') }
    case 'AI & ML':
      return { why: n.summary, when: read('Project') }
    case 'AI systems': {
      const [why, when] = systemCases[slug]
      return { why, when }
    }
    case 'Patterns':
      return { why: patternReasons[slug.slice(4)], when: read('Use') }
    case 'Handbook':
      return { why: read('Why'), when: read('When') }
    case 'Agent interviews':
      return { why: n.summary, when: interviewSituations[slug.slice(6)] }
    case 'Spring AI':
      return { why: read('Why'), when: springSituations[slug.slice(7)] }
    case 'Incident game':
      return { why: incidentRisks[n.id.slice(9)], when: n.summary }
    case 'Field game':
      return { why: byId.get(n.link)!.blocks.find((b) => b[0] === 'Why')![1], when: n.summary }
    case 'Engine notes':
      return {
        why:
          n.id === 'engine:game'
            ? 'A plausible choice can still miss a requirement or exceed the budget. Checking each constraint gives the learner a specific failure to correct.'
            : 'Similar words can lead to unrelated lessons. Keeping a stable topic ID and an explicit link lets the learner verify where a recommendation leads.',
        when: n.summary,
      }
    default:
      throw Error('Missing study context for ' + n.id)
  }
}
export function theory(n: Note) {
  const base = { ...mechanism(n), ...context(n) }
  const practice = reasoningFor(n.id)?.exercise
  if (!practice) return base
  return {
    ...base,
    why: practice.why,
    when: practice.application,
    trace: practice.steps.join('\n'),
    verify: practice.check,
  }
}
