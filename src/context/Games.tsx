import { useState } from 'react'
import { incidents, type Note } from './catalog'
import { evaluateSystemScenario } from './simulation/evaluate'

function shuffled(length: number) {
  const list = Array.from({ length }, (_, i) => i)
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
type Props = { note: Note; save: (pass: boolean) => void }
export function Recall({ note, save }: Props) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const q = note.checks[index]
  const [choices, setChoices] = useState(() => shuffled(q.options.length))
  const chosen = answers[index]
  const done = chosen !== undefined
  function next() {
    const i = (index + 1) % note.checks.length
    if (i === 0) setAnswers([])
    setIndex(i)
    setChoices(shuffled(note.checks[i].options.length))
  }
  return (
    <section className="ctx-round">
      <h3>
        Decision {index + 1} of {note.checks.length}
      </h3>
      <p>{q.prompt}</p>
      {choices.map((i) => (
        <button
          key={i}
          disabled={done}
          aria-pressed={chosen === i}
          onClick={() => {
            if (done) return
            const picks = [...answers, i]
            setAnswers(picks)
            if (picks.length === note.checks.length)
              save(picks.every((value, k) => note.checks[k].correct === value))
          }}
        >
          {q.options[i]}
        </button>
      ))}
      {done && (
        <div role="status">
          <strong>{chosen === q.correct ? 'Correct' : 'Review the decision'}</strong>
          <p>{q.options[q.correct]}</p>
          <p>{q.why}</p>
          <button onClick={next}>
            {index + 1 === note.checks.length ? 'Retry decisions' : 'Next decision'}
          </button>
        </div>
      )}
    </section>
  )
}
export function Sequence({ note, save }: Props) {
  const [tiles, setTiles] = useState(() => shuffled(note.steps.length))
  const [picks, set] = useState<number[]>([])
  const [submitted, submit] = useState(false)
  const wrong = picks.findIndex((x, i) => x !== i)
  return (
    <section className="ctx-round">
      <h3>Rebuild the walkthrough</h3>
      <p>Select the steps in the published order.</p>
      <ol>
        {picks.map((i) => (
          <li key={i}>{note.steps[i]}</li>
        ))}
      </ol>
      {tiles
        .filter((i) => !picks.includes(i))
        .map((i) => (
          <button key={i} onClick={() => set([...picks, i])}>
            {note.steps[i]}
          </button>
        ))}
      {submitted ? (
        <>
          <p role="status">
            {wrong < 0
              ? 'Sequence matched.'
              : 'First mismatch at step ' + (wrong + 1) + '. Expected ' + note.steps[wrong]}
          </p>
          <button
            onClick={() => {
              set([])
              submit(false)
              setTiles(shuffled(note.steps.length))
            }}
          >
            Rebuild again
          </button>
        </>
      ) : (
        <>
          <button disabled={!picks.length} onClick={() => set(picks.slice(0, -1))}>
            Undo
          </button>
          <button
            disabled={picks.length !== note.steps.length}
            onClick={() => {
              submit(true)
              save(wrong < 0)
            }}
          >
            Check sequence
          </button>
        </>
      )}
    </section>
  )
}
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
