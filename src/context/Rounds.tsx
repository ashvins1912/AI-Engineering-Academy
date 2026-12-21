import { useState } from 'react'
import type { Note } from './catalog'

function shuffled(length: number, unsolved = false) {
  const list = Array.from({ length }, (_, i) => i)
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  if (unsolved && length > 1 && list.every((v, i) => v === i)) list.push(list.shift()!)
  return list
}
type Props<K extends keyof Note> = { note: Pick<Note, K>; save: (pass: boolean) => void }
export function Recall({ note, save }: Props<'checks'>) {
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
export function Sequence({ note, save }: Props<'steps'>) {
  const [tiles, setTiles] = useState(() => shuffled(note.steps.length, true))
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
              setTiles(shuffled(note.steps.length, true))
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

export function InterviewCards({ note }: { note: Pick<Note, 'blocks'> }) {
  const cards = note.blocks.slice(2)
  const [order, shuffle] = useState(() => shuffled(cards.length))
  const [pos, setPos] = useState(0)
  const [show, reveal] = useState(false)
  const [question, answer] = cards[order[pos]]
  return (
    <section className="ctx-round">
      <h3>
        Interview recall · {pos + 1} of {cards.length}
      </h3>
      <p>{question}</p>
      <p>Explain your answer aloud before comparing. This round is ungraded.</p>
      <button onClick={() => reveal(!show)}>{show ? 'Hide reference' : 'Compare answer'}</button>
      {show && <p>{answer}</p>}
      <button
        onClick={() => {
          reveal(false)
          if (pos + 1 === cards.length) {
            shuffle(shuffled(cards.length))
            setPos(0)
          } else setPos(pos + 1)
        }}
      >
        {pos + 1 === cards.length ? 'Shuffle and restart' : 'Next interview card'}
      </button>
    </section>
  )
}
