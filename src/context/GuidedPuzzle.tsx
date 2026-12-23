import { Repair, ThresholdLab } from './AppliedPractice'
import { explanations } from './pathway'
import { useEffect, useState } from 'react'
import type { Note } from './catalog'
import { challengePrompt, tracePoints, audit, challenges, frames, practicePoints } from './practice'
import { labByTopic, type Experiment } from './experiments'
import {
  skills,
  prioritize,
  observe,
  type Evidence,
  type Rating,
  type Response,
} from './intelligence/skillPractice'

type Props = { note: Note; evidence?: Evidence; save: (pass: boolean, evidence: Evidence) => void }

function Trace({ note }: { note: Note }) {
  const [points] = useState(() => tracePoints(note))
  const [at, move] = useState(0)
  const [playing, play] = useState(false)
  const [hidden, hide] = useState(false)
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(
      () => {
        if (at + 1 < points.length) move(at + 1)
        if (at + 2 >= points.length) play(false)
      },
      Math.max(3500, points[at].length * 60),
    )
    return () => window.clearTimeout(timer)
  }, [playing, at, points])
  function seek(i: number) {
    play(false)
    hide(false)
    move(i)
  }
  return (
    <section className="learn-trace" aria-label="Step player">
      <p>{explanations.get(note.id)!.when}</p>
      <small>
        {note.group === 'Incident game'
          ? 'Controls in the simulation'
          : note.group === 'Field game'
            ? 'Linked field guide'
            : 'Published walkthrough'}{' '}
        · {at + 1} of {points.length}
      </small>
      <div className="trace-rail" aria-hidden="true">
        <span style={{ left: (at / (points.length - 1)) * 100 + '%' }} />
      </div>
      <div className="trace-choices">
        {points.map((_, i) => (
          <button key={i} aria-label={'View step ' + (i + 1)} aria-pressed={at === i} onClick={() => seek(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <div key={at} className="learn-frame" aria-live={playing ? 'off' : 'polite'}>
        {hidden ? (
          <p>Before revealing step {at + 1}, predict the action and its effect. What could go wrong here?</p>
        ) : (
          <p>{points[at]}</p>
        )}
      </div>
      <button disabled={!at} onClick={() => seek(at - 1)}>
        Step back
      </button>
      <button
        onClick={() => {
          if (at === points.length - 1) move(0)
          hide(false)
          play(!playing)
        }}
      >
        {playing ? 'Pause trace' : at === points.length - 1 ? 'Replay trace' : 'Play trace'}
      </button>
      {hidden ? (
        <button onClick={() => hide(false)}>Reveal this step</button>
      ) : (
        <button
          disabled={at === points.length - 1}
          onClick={() => {
            seek(at + 1)
            hide(true)
          }}
        >
          Predict next step
        </button>
      )}
      <details>
        <summary>See the full worked example</summary>
        <p>{explanations.get(note.id)!.trace}</p>
      </details>
    </section>
  )
}

function Walk({ note }: { note: Note }) {
  const [index, set] = useState(0)
  const list = frames(note)
  const frame = list[index]
  return (
    <div>
      <div className="learn-path" aria-label="Explanation map">
        {list.map((f, i) => (
          <button key={f.title} aria-current={i === index} onClick={() => set(i)}>
            <span>{i + 1}</span>
            {f.title}
          </button>
        ))}
      </div>
      <section key={index} className="learn-frame" aria-live="polite">
        <strong>{frame.question}</strong>
        {index === 2 ? <Trace note={note} /> : <p>{frame.body}</p>}
      </section>
      <button disabled={!index} onClick={() => set(index - 1)}>
        Previous frame
      </button>
      <button disabled={index === list.length - 1} onClick={() => set(index + 1)}>
        Next frame
      </button>
    </div>
  )
}

function ExperimentPanel({ lab }: { lab: Experiment }) {
  const [value, set] = useState(lab.start)
  const [guess, predict] = useState('')
  const [shown, reveal] = useState(false)
  const current = lab.run(value)
  const peak = Math.max(1, ...current.bars)
  return (
    <section>
      <h4>{lab.title}</h4>
      <p>{lab.prompt}</p>
      <label>
        {lab.variable} · {lab.settings?.[value] ?? value}
        <input
          type="range"
          aria-valuetext={String(lab.settings?.[value] ?? value)}
          min={lab.min}
          max={lab.max}
          value={value}
          onChange={(e) => {
            set(+e.target.value)
            predict('')
            reveal(false)
          }}
        />
      </label>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (guess.trim()) reveal(true)
        }}
      >
        <label>
          Your prediction{' '}
          <input
            required
            type="number"
            step="any"
            value={guess}
            onChange={(e) => {
              predict(e.target.value)
              reveal(false)
            }}
          />
        </label>
        <button className="ctx-primary">Run experiment</button>
      </form>
      {shown && (
        <div role="status">
          <strong>
            {Math.abs(Number(guess) - current.value) < 1e-8 ? 'Prediction matched' : 'Compare your result'} ·{' '}
            {current.value}
          </strong>
          <p>{current.math}</p>
          <div className="experiment-bars">
            {current.bars.map((bar, i) => (
              <div key={i}>
                <span>{current.labels[i]}</span>
                <div>
                  <i style={{ width: (bar / peak) * 100 + '%' }} />
                </div>
                <b>{current.signed?.[i] ?? bar}</b>
              </div>
            ))}
          </div>
          <p>{lab.test}</p>
        </div>
      )}
    </section>
  )
}

function Explain({ note }: { note: Note }) {
  const [points] = useState(() => practicePoints(note))
  const [index, set] = useState(0)
  const [draft, write] = useState('')
  const [shown, reveal] = useState(false)
  function select(i: number) {
    set(i)
    write('')
    reveal(false)
  }
  return (
    <section>
      <h4>Transfer the idea to a new case</h4>
      <label>
        Practice point · {index + 1} of {points.length}
        <select value={index} onChange={(e) => select(+e.target.value)}>
          {points.map(([title], i) => (
            <option key={i} value={i}>
              {i + 1}. {title.slice(0, 72)}
            </option>
          ))}
        </select>
      </label>
      <p>
        <strong>{points[index][0]}</strong>
      </p>
      <label>
        {challengePrompt(points[index][0])}
        <textarea
          rows={4}
          value={draft}
          onChange={(e) => write(e.target.value)}
          placeholder="In my example … I expect … It fails when …"
        />
      </label>
      <small>
        Self-review only. Your draft stays in this panel and clears when you change point or leave.
      </small>
      <button disabled={!draft.trim()} onClick={() => reveal(true)}>
        Compare with lesson
      </button>
      {shown && (
        <div className="learn-frame">
          <p>{points[index][1]}</p>
          <strong>Check your reasoning</strong>
          {[
            'I explained why the result follows.',
            'I tested an edge case.',
            'I named a way to detect the failure.',
          ].map((x) => (
            <label key={x}>
              <input type="checkbox" /> {x}
            </label>
          ))}
          <button onClick={() => select((index + 1) % points.length)}>Next practice point</button>
        </div>
      )}
    </section>
  )
}

function Quiz({ note, evidence, save }: Props) {
  // Freeze the order for a round even when saving changes the next recommendation.
  const [order] = useState(() => prioritize(evidence))
  const [items] = useState(() =>
    challenges(note, evidence?.rounds ?? 0).map((q) => {
      const indexes = q.options.map((_, i) => i)
      for (let i = indexes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[indexes[i], indexes[j]] = [indexes[j], indexes[i]]
      }
      return { ...q, indexes }
    }),
  )
  const [answers, update] = useState<Response[]>([])
  const [pos, move] = useState(0)
  const [rating, rate] = useState<Rating>()
  const [picked, pick] = useState<number>()
  const index = order[pos],
    item = items[index]
  function answer(i: number) {
    if (!rating || picked !== undefined) return
    pick(i)
    const list = [...answers]
    list[index] = { pass: i === item.correct, rating }
    update(list)
    if (pos === order.length - 1)
      save(
        list.every((s) => s.pass),
        observe(evidence, list, Date.now()),
      )
  }
  return (
    <section>
      <h4>
        Checkpoint {pos + 1} of {skills.length} · {skills[index]}
      </h4>
      <p>{item.prompt}</p>
      <small>How confident are you? Choose before answering.</small>
      {(['Unsure', 'Likely', 'Certain'] as const).map((r) => (
        <button key={r} aria-pressed={rating === r} disabled={picked !== undefined} onClick={() => rate(r)}>
          {r}
        </button>
      ))}
      <div className="learn-options">
        {item.indexes.map((i) => (
          <button
            key={i}
            disabled={!rating || picked !== undefined}
            aria-pressed={picked === i}
            onClick={() => answer(i)}
          >
            {item.options[i]}
          </button>
        ))}
      </div>
      {picked !== undefined && (
        <div role="status" className="learn-frame">
          <strong>
            {picked === item.correct
              ? 'Correct choice'
              : rating === 'Certain'
                ? 'Recheck your assumption'
                : 'Review this step'}
          </strong>
          <p>{item.options[item.correct]}</p>
          <p>{item.why}</p>
          {pos < order.length - 1 ? (
            <button
              className="ctx-primary"
              onClick={() => {
                move(pos + 1)
                pick(undefined)
                rate(undefined)
              }}
            >
              Next checkpoint
            </button>
          ) : (
            <p>
              Round complete · {answers.filter((s) => s.pass).length} of {skills.length} correct. Review the
              reasoning before replaying.
            </p>
          )}
        </div>
      )}
    </section>
  )
}

export function GuidedPuzzle({ note, evidence, save }: Props) {
  const lab = labByTopic.get(note.id)!
  const [panel, show] = useState('Walkthrough')
  const [round, restart] = useState(0)
  const [started, begin] = useState(evidence)
  const report = audit(note)
  const weak = evidence && prioritize(evidence)[0]
  return (
    <section className="learn-lab" aria-label="Guided practice">
      <small>GUIDED PRACTICE</small>
      <h3>Explore, predict and explain</h3>
      <small>{note.title}</small>
      {evidence ? (
        <div>
          <strong>
            First round {evidence.first}/3 · Latest {evidence.scores.filter((s) => s.pass).length}/3 ·{' '}
            {evidence.rounds} completed
          </strong>
          <div className="learn-scores">
            {evidence.scores.map((s, i) => (
              <span key={i}>
                {skills[i]} · {s.pass ? 'Correct' : 'Retry'} · {s.rating}
              </span>
            ))}
          </div>
          <small>
            {weak !== undefined && !evidence.scores[weak].pass
              ? 'Next round starts with ' + skills[weak] + '.'
              : 'Try explaining a new example without the hints.'}
          </small>
        </div>
      ) : (
        <p>
          Follow the map, solve three checkpoints and explain a new case. Your confidence rating guides
          practice. Finish all three answers to save a puzzle result.
        </p>
      )}
      <div className="learn-switch">
        {['Walkthrough', 'Experiment', 'Repair steps', 'Solve puzzle', 'Teach back'].map((label) => (
          <button key={label} aria-pressed={panel === label} onClick={() => show(label)}>
            {label}
          </button>
        ))}
      </div>
      {panel === 'Walkthrough' && <Walk note={note} />}
      {panel === 'Experiment' && (
        <>
          <ExperimentPanel lab={lab} />
          <details>
            <summary>Connect this calculation to {note.title}</summary>
            <p>{explanations.get(note.id)!.when}</p>
            <p>
              Which input in this model would you measure in the case above? Identify one assumption that
              would change the answer. Use the lesson’s check below to decide whether this simplified example
              applies.
            </p>
            <p>{explanations.get(note.id)!.verify}</p>
          </details>
          <ThresholdLab checks={challenges(note, 0)} />
        </>
      )}
      {panel === 'Repair steps' && <Repair note={note} />}
      <div hidden={panel !== 'Solve puzzle'}>
        <Quiz key={round} note={note} evidence={started} save={save} />
        {started !== evidence && (
          <button
            onClick={() => {
              begin(evidence)
              restart(round + 1)
            }}
          >
            Replay puzzle
          </button>
        )}
      </div>
      <div hidden={panel !== 'Teach back'}>
        <Explain note={note} />
      </div>
      <details>
        <summary>Content coverage · {report.score}/8</summary>
        <p>
          Each point counts one available teaching or practice feature. This checklist cannot measure factual
          accuracy or your expertise.
        </p>
        {Object.entries(report.criteria).map(([key, yes]) => (
          <small key={key}>
            {yes ? 'Present' : 'Absent'} · {key}
          </small>
        ))}
      </details>
    </section>
  )
}
