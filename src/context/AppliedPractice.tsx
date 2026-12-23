import { useState } from 'react'
import type { Note, Check } from './catalog'
import { evaluateTrials, repair, trials } from './applied'

export function Repair({ note }: { note: Note }) {
  const [round, advance] = useState(() => Math.floor(Math.random() * note.steps.length))
  const [pick, mark] = useState<number>()
  const task = repair(note, round)
  return (
    <section>
      <h4>Repair a duplicated step</h4>
      <p>{task.task}</p>
      <p>
        One entry was overwritten by its neighbour. Select the position that needs repair using the published
        order. Explain what information was lost.
      </p>
      <div className="learn-options">
        {task.broken.map((step, i) => (
          <button key={i} disabled={pick !== undefined} onClick={() => mark(i)} aria-pressed={pick === i}>
            {i + 1}. {step}
          </button>
        ))}
      </div>
      {pick !== undefined && (
        <div className="learn-frame" role="status">
          <strong>
            {pick === task.index ? 'Correct location' : 'Check the original order'} · Restore step{' '}
            {task.index + 1}
          </strong>
          <p>{task.restore}</p>
          <strong>Check the corrected result</strong>
          <p>{task.verify}</p>
          <button
            onClick={() => {
              mark(undefined)
              advance(round + 1)
            }}
          >
            Repair another step
          </button>
        </div>
      )}
    </section>
  )
}

export function ThresholdLab({ checks }: { checks: Check[] }) {
  const [threshold, change] = useState(70)
  const [shifted, shift] = useState(false)
  const [guess, set] = useState('')
  const [shown, show] = useState(false)
  const data = trials(checks, shifted)
  const { tp, fp, fn, cost, precision } = evaluateTrials(data, threshold)
  function reset() {
    show(false)
    set('')
  }
  return (
    <section>
      <h4>Evaluate a confidence threshold</h4>
      <p>
        Six proposals answer three questions from this topic. A fictional evaluator assigns confidence. Accept
        at or above the threshold. Each wrong acceptance costs 3 points and each correct rejection costs 1.
        Predict the total penalty.
      </p>
      <button
        aria-pressed={shifted}
        onClick={() => {
          shift(!shifted)
          reset()
        }}
      >
        Simulate score drift
      </button>
      <label>
        Acceptance threshold · {threshold}%
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={threshold}
          onChange={(e) => {
            change(+e.target.value)
            reset()
          }}
        />
      </label>
      {data.map((r) => (
        <details key={r.confidence}>
          <summary>
            {r.confidence}% · {r.confidence >= threshold ? 'Accept' : 'Reject'} · {r.candidate}
          </summary>
          <p>{r.prompt}</p>
          {shown && (
            <>
              <strong>{r.valid ? 'Matches key' : 'Conflicts with key'}</strong>
              <p>{r.expected}</p>
              <p>{r.why}</p>
            </>
          )}
        </details>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (guess.trim()) show(true)
        }}
      >
        <label>
          Predicted penalty{' '}
          <input
            required
            min="0"
            type="number"
            value={guess}
            onChange={(e) => {
              set(e.target.value)
              show(false)
            }}
          />
        </label>
        <button className="ctx-primary">Evaluate proposals</button>
      </form>
      {shown && (
        <div role="status" className="learn-frame">
          <strong>
            {Number(guess) === cost ? 'Prediction matched' : 'Recalculate'} · {cost} penalty points
          </strong>
          <p>
            {fp} incorrect accepts × 3 + {fn} missed correct answers × 1 = {cost}.
          </p>
          <div className="experiment-bars">
            {[
              ['Correct', tp],
              ['False', fp],
              ['Missed', fn],
            ].map(([name, v]) => (
              <div key={name}>
                <span>{name}</span>
                <div>
                  <i style={{ width: (Number(v) / 3) * 100 + '%' }} />
                </div>
                <b>{v}</b>
              </div>
            ))}
          </div>
          <p>
            Precision ·{' '}
            {precision === null ? 'undefined with no accepts' : (100 * precision).toFixed(1) + '%'}. Recall ·{' '}
            {((100 * tp) / 3).toFixed(1)}%.
          </p>
          <p>
            Expand each proposal to inspect the answer key. Find a lower-cost threshold, then change the score
            distribution. Can a higher threshold eliminate errors without losing a correct answer?
          </p>
          <small>
            This controlled sample teaches evaluation. It cannot estimate real-world model accuracy or your
            interview readiness.
          </small>
        </div>
      )}
    </section>
  )
}
