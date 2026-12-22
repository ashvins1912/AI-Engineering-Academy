import { reasoningFor } from '../data/lessonReasoning'

export function Exercise({ id }: { id: string }) {
  const exercise = reasoningFor(id)?.exercise
  if (!exercise) return null
  return (
    <section aria-label="Worked reasoning exercise">
      <h4>Apply the idea</h4>
      <p>{exercise.application}</p>
      <p>{exercise.why}</p>
      <ol>
        {exercise.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <details>
        <summary>Compare your reasoning</summary>
        <p>{exercise.check}</p>
      </details>
    </section>
  )
}

export function Analogy({ id }: { id: string }) {
  const entry = reasoningFor(id)
  if (!entry) return null
  const { analogy } = entry
  return (
    <details className="reasoning-map">
      <summary>Everyday example</summary>
      <p>{analogy.scenario}</p>
      <dl>
        {analogy.mapping.map(([term, meaning]) => (
          <div key={term}>
            <dt>
              <strong>{term}</strong>
            </dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
      <strong>Where the comparison stops</strong>
      <p>{analogy.limits}</p>
      <h4>Explain it in your own words</h4>
      {analogy.questions.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </details>
  )
}
