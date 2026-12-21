import { useState } from 'react'
import { incidents, type Note } from './catalog'
import { evaluateSystemScenario } from './simulation/evaluate'

type Props = { note: Note; save: (pass: boolean) => void }
export function Incident({ note, save }: Props) {
  const s = incidents.find((i) => i.id === note.incident)!
  const [ids, set] = useState<string[]>([])
  const [ran, run] = useState(false)
  const result = evaluateSystemScenario(s, ids)
  return (
    <section className="ctx-round">
      <h3>{s.flashAlert}</h3>
      <p>
        Simulated load {s.incomingRps} requests/s · baseline latency {s.baseMetrics.latencyMs} ms · errors{' '}
        {s.baseMetrics.errorRatePct}%
      </p>
      <p>
        Selected cost {result.budgetUsed} / {s.budget}
      </p>
      {s.mitigations.map((m) => (
        <label key={m.id}>
          <input
            type="checkbox"
            checked={ids.includes(m.id)}
            onChange={(e) => {
              run(false)
              set(e.target.checked ? [...ids, m.id] : ids.filter((id) => id !== m.id))
            }}
          />{' '}
          <strong>
            {m.name} · {m.cost}
          </strong>{' '}
          {m.shortEffect}
        </label>
      ))}
      <button
        disabled={ran || !ids.length}
        onClick={() => {
          run(true)
          save(result.allPassed)
        }}
      >
        Run simulation
      </button>
      {ran && (
        <div role="status">
          <h4>
            {result.allPassed ? 'Incident cleared' : 'Revise your controls'} · {result.grade} · {result.score}{' '}
            points
          </h4>
          <p>
            {result.latencyMs} ms · {result.errorRatePct.toFixed(2)}% errors · capacity {result.rpsCapacity}{' '}
            requests/s
          </p>
          {result.overBudget && <strong>Budget exceeded</strong>}
          {result.trapWarnings.map((w) => (
            <p key={w}>{w}</p>
          ))}
          {result.testResults.map((t) => (
            <p key={t.id}>
              <strong>
                {t.passed ? 'Pass' : 'Fail'} · {t.name}
              </strong>{' '}
              {t.message}
            </p>
          ))}
          <details>
            <summary>Compare with the proposed repair</summary>
            <p>{s.optimalSummary}</p>
          </details>
        </div>
      )}
    </section>
  )
}
