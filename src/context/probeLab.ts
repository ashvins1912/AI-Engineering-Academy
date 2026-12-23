import { probeIds } from './probe'

type Result = { name: string; outcome: string; trace: string[]; meetsGoal: boolean }
type Lab = {
  title: string
  task: string
  knob: string
  min: number
  max: number
  start: number
  stress: string
  run: (n: number, stress: boolean) => Result[]
}

const policy: Lab = {
  title: 'Find both policy clauses',
  task: 'A Pune employee asks whether L7 leave carries over. You need both the current L7 rule and the rollover exception. Compare pre-ranked results after office and version filtering. Each list costs one search. Hybrid alternates lists and drops duplicates.',
  knob: 'Passage limit',
  min: 1,
  max: 3,
  start: 2,
  stress: 'Remove L7 from the query',
  run(k, paraphrase) {
    const rule = 'L7 rule',
      exception = 'Rollover exception'
    const lexical = paraphrase ? ['Holiday FAQ', 'Leave index', rule] : [rule, 'Leave index', exception]
    const dense = [exception, 'Holiday FAQ', rule]
    const hybrid = [...new Set(lexical.flatMap((d, i) => [d, dense[i]]))]
    return [lexical, dense, hybrid].map((list, i) => {
      const top = list.slice(0, k)
      const hits = top.filter((d) => d === rule || d === exception).length
      return {
        name: ['Keyword', 'Vector', 'Hybrid'][i],
        outcome: hits + '/2 clauses · ' + (i === 2 ? '2 searches' : '1 search'),
        trace: [
          top.join(' → '),
          hits === 2
            ? 'Check that the answer cites both clauses.'
            : 'Missing evidence. Fetch more candidates or abstain.',
        ],
        meetsGoal: hits === 2,
      }
    })
  },
}
const refund: Lab = {
  title: 'Replay a lost acknowledgement',
  task: 'One approved ₹500 refund commits, but its response is lost. Every repeat carries the same operation ID. The goal is exactly one credit even after a restart. Count the original request separately from retries.',
  knob: 'Retries',
  min: 1,
  max: 4,
  start: 2,
  stress: 'Restart the worker before the first retry',
  run(n, restart) {
    return ['Blind retry', 'Worker memory', 'Atomic ledger key'].map((name, i) => {
      let credits = 1
      const trace = ['Initial credit +₹500 · response lost']
      let seen = !restart
      for (let j = 1; j <= n; j++) {
        const repeat = i === 2 || (i === 1 && seen)
        if (!repeat) credits++
        trace.push('Retry ' + j + (repeat ? ' · replay saved result' : ' · another ₹500 credited'))
        seen = true
      }
      trace.push(
        [
          'Each attempt is treated as new.',
          'The local record survives only while this worker stays alive.',
          'The ledger commits the scoped key and credit together. Reject a changed amount under the same key.',
        ][i],
      )
      return { name, outcome: '₹' + credits * 500 + ' credited', trace, meetsGoal: credits === 1 }
    })
  },
}
const incident: Lab = {
  title: 'Spend the six-call budget',
  task: 'Find the cause with read-only tools. A known incident can use the short runbook path or the full investigation. A new failure needs a health check, logs, dependency map and upstream trace. Each timeout consumes a call. The router pays one extra call to classify the incident.',
  knob: 'Initial health check timeouts',
  min: 0,
  max: 4,
  start: 1,
  stress: 'Investigate a new dependency failure',
  run(n, novel) {
    return ['Fixed runbook', 'Investigate all', 'Route by incident'].map((name, i) => {
      const investigate = i === 1 || (i === 2 && novel)
      const plan = [
        ...Array<string>(n).fill('Timeout'),
        'Health',
        ...(i === 2 ? ['Classify'] : []),
        ...(investigate ? ['Logs', 'Map', 'Upstream trace'] : ['Runbook']),
      ]
      const calls = plan.slice(0, 6)
      const complete = plan.length <= 6
      const meetsGoal = complete && (investigate || !novel)
      return {
        name,
        outcome: calls.length + '/6 calls · ' + (meetsGoal ? 'resolved' : 'escalate'),
        trace: [
          calls.join(' → '),
          !complete
            ? 'Budget exhausted. Hand off the partial trace.'
            : meetsGoal
              ? 'Evidence sufficient in this fixture.'
              : 'The runbook does not cover the new failure.',
        ],
        meetsGoal,
      }
    })
  },
}
export const probeLabs = new Map<string, Lab>([
  [probeIds[0], policy],
  [probeIds[1], refund],
  [probeIds[2], incident],
])
