import { useEffect, useState } from 'react'
import { scenarios, simulate, type Frame, type ScenarioId } from '../data/agenticCodingSimulator'
import './AgenticCodingPlayground.css'

type LessonStep = { action: string; result: string }

function AnimatedTrace({ frames, title }: { frames: Frame[]; title: string }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1500)
  const last = frames.length - 1
  const active = Math.min(index, last)
  const frame = frames[active]
  useEffect(() => {
    if (!playing || active >= last) return
    const timer = window.setTimeout(() => setIndex(active + 1), speed)
    return () => window.clearTimeout(timer)
  }, [playing, active, last, speed])
  const move = (next: number) => { setPlaying(false); setIndex(next) }
  return (
    <section className="ac-visual" aria-label={title}>
      <h4>{title}</h4>
      <div className="ac-controls">
        <button type="button" className="bc-btn-secondary" disabled={active === 0} onClick={() => move(active - 1)}>Previous</button>
        <button type="button" className="bc-btn-primary" onClick={() => {
          if (active === last) { setIndex(0); setPlaying(true) }
          else setPlaying(v => !v)
        }}>{playing && active < last ? 'Pause' : active === last ? 'Replay' : 'Play'}</button>
        <button type="button" className="bc-btn-secondary" disabled={active === last} onClick={() => move(active + 1)}>Next</button>
        <button type="button" className="bc-btn-secondary" onClick={() => move(0)}>Reset</button>
        <label>Speed <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>
          <option value={2600}>Slow</option><option value={1500}>Normal</option><option value={700}>Fast</option>
        </select></label>
      </div>
      <progress value={active + 1} max={frames.length} aria-label="Trace progress" />
      <p>Step {active + 1} of {frames.length}</p>
      <ol className="ac-flow" aria-label="Execution path">
        {frames.map((f, i) => <li key={i}>
          <button type="button" className={'ac-node ' + (i === active ? 'ac-active' : '') + (i < active ? ' ac-past' : '')} aria-current={i === active ? 'step' : undefined} onClick={() => move(i)}>
            <small>{i + 1} · {i < active ? 'Visited' : i === active ? 'Active' : 'Pending'}</small><strong>{f.node}</strong>
          </button>
        </li>)}
      </ol>
      <div className="ac-payload" aria-live={playing ? 'off' : 'polite'}>
        <strong>{frame.node} · {frame.outcome === 'pass' ? 'PASS (teaching fixture)' : frame.outcome === 'blocked' ? 'BLOCKED' : 'In progress'}</strong>
        <p>{frame.explanation}</p>
        <pre>{JSON.stringify(frame.state, null, 2)}</pre>
      </div>
      <details><summary>Accessible full trace / static explanation</summary>
        <ol>{frames.map((f,i) => <li key={i}><strong>{f.node}: </strong>{f.explanation}<pre>{JSON.stringify(f.state)}</pre></li>)}</ol>
      </details>
    </section>
  )
}

export function LessonAnimation({ steps, labels }: { steps: LessonStep[]; labels: string[] }) {
  const frames: Frame[] = steps.map((s, i) => ({
    node: labels[i], explanation: s.action,
    state: { expectedObservation: s.result, source: 'lesson walkthrough, not measured execution' },
    outcome: 'progress'
  }))
  return <AnimatedTrace frames={frames} title="Animated lesson walkthrough" />
}

export default function AgenticCodingPlayground({ lessonId }: { lessonId: string }) {
  const initial = scenarios.find(s => s.lessonIds.includes(lessonId)) ?? scenarios[0]
  const [scenarioId, setScenarioId] = useState<ScenarioId>(initial.id)
  const [approved, setApproved] = useState(true)
  const [fault, setFault] = useState(false)
  const [budget, setBudget] = useState(3)
  const [prediction, setPrediction] = useState<'pass' | 'blocked'>('pass')
  const [run, setRun] = useState<{ frames: Frame[]; prediction: 'pass' | 'blocked'; input: string; sequence: number } | null>(null)
  const scenario = scenarios.find(s => s.id === scenarioId) ?? initial
  const invalidate = () => setRun(null)
  const execute = () => setRun(prev => ({
    frames: simulate(scenario.id, { approved, fault, budget }), prediction,
    input: JSON.stringify({ scenario: scenario.id, approved, fault, budget }, null, 2),
    sequence: (prev?.sequence ?? 0) + 1
  }))
  const final = run?.frames.at(-1)
  return (
    <section className="dsde-card ac-playground" aria-label="Virtual agentic engineering playground">
      <span className="dsde-kicker">Local deterministic simulation · no API calls</span>
      <h3>Virtual Playground: Predict → Run → Observe → Debug</h3>
      <p>Try the normal path, then inject a fault or remove approval and run again. These are six shared teaching models linked to relevant lessons; they do not execute Claude Code, Git, real tools or learner code.</p>
      <label>Scenario <select value={scenarioId} onChange={e => {setScenarioId(e.target.value as ScenarioId); invalidate()}}>
        {scenarios.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
      </select></label>
      <label><input type="checkbox" checked={approved} onChange={e => {setApproved(e.target.checked); invalidate()}} /> {scenario.approvalLabel}</label>
      <label><input type="checkbox" checked={fault} onChange={e => {setFault(e.target.checked); invalidate()}} /> Inject failure: {scenario.faultLabel}</label>
      <label>{scenario.budgetLabel}: {budget} <input type="range" min={1} max={5} value={budget} onChange={e => {setBudget(Number(e.target.value)); invalidate()}} /></label>
      <label>Predict the final result <select value={prediction} onChange={e => {setPrediction(e.target.value as 'pass' | 'blocked'); invalidate()}}>
        <option value="pass">Pass</option><option value="blocked">Blocked</option>
      </select></label>
      <div className="ac-controls">
        <button type="button" className="bc-btn-primary" onClick={execute}>Run simulation</button>
        <button type="button" className="bc-btn-secondary" onClick={() => {setScenarioId(initial.id); setApproved(true); setFault(false); setBudget(3); setPrediction('pass'); invalidate()}}>Reset inputs</button>
      </div>
      {run && final && <>
        <details><summary>Input snapshot</summary><pre>{run.input}</pre></details>
        <AnimatedTrace key={run.sequence} frames={run.frames} title="Simulated runtime trace" />
        <details><summary>Reveal final result and compare your prediction</summary>
          <p><strong>{final.outcome.toUpperCase()}</strong> — {run.prediction === final.outcome ? 'Your prediction matched.' : 'Your prediction did not match. Review the first decision that changed the path.'}</p>
          <p>{final.explanation}</p>
          <p>Recovery practice: return to the inputs, change one condition, predict again and compare the trace.</p>
          <pre>{JSON.stringify(final.state, null, 2)}</pre>
        </details>
      </>}
    </section>
  )
}
