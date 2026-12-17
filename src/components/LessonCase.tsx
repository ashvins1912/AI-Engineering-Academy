import { useState } from 'react'
import cases from '../data/lessonCases.json'

export type LessonCaseData = typeof cases['fs:00-01']
const index: Record<string, LessonCaseData> = cases

export function caseFor(id: string): LessonCaseData | undefined {
  return index[id]
}

// Stable on re-render and server rendering. Retrying changes the order.
export function optionsFor(item: LessonCaseData, retry: number) {
  const values = [item.correct, item.alternative]
  const hash = Array.from(item.question).reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 31), 0)
  return (hash + retry) & 1 ? values : values.reverse()
}

export default function LessonCase({ lessonId }: { lessonId: string }) {
  const [choice, setChoice] = useState<string>()
  const [attempt, setAttempt] = useState(0)
  const item = caseFor(lessonId)
  if (!item) return null
  const correct = choice === item.correct
  return <div className="lesson-case" role="group" aria-label="Lesson practice">
    <small>Apply it · {item.title}</small>
    <p lang="hi-Latn">{item.question}</p>
    <div className="lesson-options">
      {optionsFor(item, attempt).map(option =>
        <button key={option} type="button" aria-pressed={choice === option}
          onClick={() => setChoice(option)}>{option}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      {choice && <p><strong>{correct ? 'Sahi jawab' : 'Dobara samjho'} · {item.correct}</strong><br/>{item.why}</p>}
    </div>
    {choice && <>
      <p lang="hi-Latn">Ab ek input ya condition badlo. Result kaise badlega? Neeche ke example se apna reason compare karo.</p>
      <button type="button" onClick={() => { setChoice(undefined); setAttempt(n => n + 1) }}>Retry this case</button>
    </>}
  </div>
}
