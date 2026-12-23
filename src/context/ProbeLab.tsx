import { useState } from 'react'
import { probeLabs } from './probeLab'

export function ProbeLab({ id }: { id: string }) {
  const lab = probeLabs.get(id)!
  const [n, setN] = useState(lab.start)
  const [stress, setStress] = useState(false)
  const [ran, show] = useState(false)
  return (
    <details className="probe-lab">
      <summary>Hands-on lab · {lab.title}</summary>
      <p>{lab.task}</p>
      <label>
        {lab.knob} · {n}
        <input
          type="range"
          min={lab.min}
          max={lab.max}
          value={n}
          onChange={(e) => {
            setN(e.target.valueAsNumber)
            show(false)
          }}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={stress}
          onChange={(e) => {
            setStress(e.target.checked)
            show(false)
          }}
        />{' '}
        {lab.stress}
      </label>
      <p>
        Predict which designs meet the goal and what each costs. Change one input and replay. These synthetic
        traces are separate from your score.
      </p>
      <button className="ctx-primary" onClick={() => show(true)}>
        Compare three designs
      </button>
      <div aria-live="polite">
        {ran &&
          lab.run(n, stress).map((r) => (
            <article key={r.name} className="probe-trace" data-picked={r.meetsGoal}>
              <small>
                {r.meetsGoal ? 'Meets goal' : 'Needs attention'} · {r.name}
              </small>
              <strong>{r.outcome}</strong>
              {r.trace.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </article>
          ))}
      </div>
    </details>
  )
}
