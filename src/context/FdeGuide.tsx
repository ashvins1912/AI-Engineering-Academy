import { ReferencePanel } from '../components/ReferencePanel'
import { useState } from 'react'
import { byId } from './catalog'
import { fieldById, fieldPath } from './fde'

export function FdeGuide({ id, choose }: { id: string; choose: (id: string) => void }) {
  const lesson = fieldById.get(id)
  const [step, setStep] = useState(0)
  if (!lesson) return null
  const { index, foundations, requires, steps, task } = lesson
  const previous = fieldPath[index - 1],
    next = fieldPath[index + 1]
  function link(target: string, label = '') {
    return (
      <button key={target} onClick={() => choose(target)}>
        {label}
        {byId.get(target)!.title}
      </button>
    )
  }
  return (
    <section className="fde-guide" aria-label="FDE field practice">
      <small>
        FDE pathway · Lesson {index + 1} of {fieldPath.length}
      </small>
      <h3>Before you begin</h3>
      {id === 'hub:fde-iac-terraform-envs' && <ReferencePanel pillar="terraform"/>}
      {requires.length ? (
        <details open={requires.length <= 3}>
          <summary>Prior lessons ({requires.length})</summary>
          {requires.map((key) => link(key))}
        </details>
      ) : (
        <p>Start here. No prior FDE lessons required.</p>
      )}
      <p>Check these skills before working through the case.</p>
      {foundations.map((p) => (
        <details key={p.title}>
          <summary>{p.title}</summary>
          <p>{p.explain}</p>
          <strong>{p.question}</strong>
          <details>
            <summary>Check your answer</summary>
            <p>{p.answer}</p>
          </details>
        </details>
      ))}
      <details>
        <summary>Key term · {lesson.term}</summary>
        <p>{lesson.definition}</p>
      </details>
      <h3>Work through the case</h3>
      <small>Use fictional data in an isolated exercise. Predict the result before revealing it.</small>
      <div className="fde-case">
        <div aria-live="polite">
          <strong>
            Step {step + 1} of {steps.length}
          </strong>
          <p>{steps[step].action}</p>
          <details key={step}>
            <summary>Show expected result</summary>
            <p>{steps[step].expected}</p>
          </details>
        </div>
        <button disabled={!step} onClick={() => setStep(step - 1)}>
          Previous step
        </button>
        <button
          className="ctx-primary"
          disabled={step === steps.length - 1}
          onClick={() => setStep(step + 1)}
        >
          Next step
        </button>
      </div>
      <h3>Independent assignment</h3>
      <p>{task}</p>
      <small>
        Self-review your work. Include your assumptions, observed result, failure case and recovery check.
        Only games record scores.
      </small>
      <nav aria-label="FDE pathway">
        {previous && link(previous.id, 'Previous lesson · ')}
        {next ? link(next.id, 'Next lesson · ') : link('field-exam', 'Finish with · ')}
      </nav>
    </section>
  )
}
