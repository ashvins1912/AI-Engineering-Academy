import {Paragraphs} from './ParagraphHelp'
import { useState } from 'react'
import lessons from '../data/agenticCodingLessons.json'
import IndianIntuition from './IndianIntuition'
import visuals from '../data/agenticCodingVisuals.json'
import AgenticCodingPlayground, { LessonAnimation } from './AgenticCodingPlayground'

export default function AgenticCodingMasterclass({initialId=''}:{initialId?:string}={}) {
  const [index, setIndex] = useState(()=>Math.max(0,lessons.findIndex(l=>l.id===initialId)))
  const [step, setStep] = useState(0)
  const [showFailure, setShowFailure] = useState(false)
  const [prediction, setPrediction] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)
  const lesson = lessons[index]
  const select = (i: number) => {
    setIndex(i); setStep(0); setShowFailure(false); setPrediction(''); setRevealed(false); setCopied(false)
  }
  const selectStep = (i: number) => {
    setStep(i); setPrediction(''); setRevealed(false)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(lesson.example); setCopied(true) }
    catch { setCopied(false) }
  }
  return (
    <section className="dsde-shell" aria-label="Agentic coding masterclass">
      <header className="dsde-header">
        <div>
          <span className="dsde-kicker">30 lessons · beginner to enterprise · local-first</span>
          <h2>Agentic Coding &amp; Claude Code Masterclass</h2>
          <a href="?study=agentic%3A30&amp;play=company">Practice · Build a company coding agent</a>
          <p>Learn why a component exists, what to configure, how to perform each action, what happens next, and how to verify it. Use synthetic projects only. The browser displays teaching traces, not actual Claude Code execution.</p>
          <p>Based on <a href="https://github.com/shanraisshan/claude-code-best-practice" target="_blank" rel="noreferrer">Claude Code Best Practice</a> and linked primary documentation. Client features vary by version, environment and subscription.</p>
        </div>
      </header>
      <div className="dsde-panel-stack">
        <article className="dsde-card">
          <label htmlFor="agentic-lesson">Choose lesson ({index + 1} of {lessons.length})</label>
          <select id="agentic-lesson" value={index} onChange={e => select(Number(e.target.value))} style={{ width: '100%', maxWidth: '100%' }}>
            {lessons.map((item, i) => <option key={item.id} value={i}>{item.id}. {item.phase} — {item.title}</option>)}
          </select>
          <div className="dsde-dfd-controls">
            <button type="button" className="bc-btn-secondary" disabled={index === 0} onClick={() => select(index - 1)}>Previous lesson</button>
            <button type="button" className="bc-btn-secondary" disabled={index === lessons.length - 1} onClick={() => select(index + 1)}>Next lesson</button>
          </div>
        </article>
        <IndianIntuition key={lesson.id} lessonId={'agentic:'+lesson.id}/>
        <article className="dsde-card">
          <span className="dsde-kicker">{lesson.phase} · Lesson {lesson.id}</span>
          <h3>{lesson.title}</h3>
          <h4>1. Why and how it works</h4>
          <Paragraphs text={lesson.why}/>
          <h4>2. Prerequisites and setup</h4>
          <Paragraphs text={lesson.setup}/>
          <h4>3. Command, configuration or worked fixture</h4>
          <p>Read the setup before using this example. Not every example is a shell command; configuration and design fixtures must be saved or interpreted as described.</p>
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{lesson.example}</pre>
          <button type="button" className="bc-btn-secondary" onClick={() => void copy()}>{copied ? 'Copied' : 'Copy example'}</button>
        </article>
        <article className="dsde-card">
          <h4>4. Guided execution and data flow</h4>
          <p>Action → predict the result → inspect expected observation → verify locally. These are instructional expectations, not measured runtime results.</p>
          <ol>
            {lesson.steps.map((item, i) => <li key={item.action}><button type="button" className="bc-btn-secondary" aria-pressed={step === i} onClick={() => selectStep(i)}>Step {i + 1}: {item.action}</button></li>)}
          </ol>
          <h5>Step {step + 1}: {lesson.steps[step].action}</h5>
          <label htmlFor="agentic-prediction">Predict what will happen before revealing the result</label>
          <textarea id="agentic-prediction" value={prediction} onChange={e => setPrediction(e.target.value)} rows={3} style={{ width: '100%' }} />
          <div className="dsde-dfd-controls">
            <button type="button" className="bc-btn-secondary" disabled={step === 0} onClick={() => selectStep(step - 1)}>Previous step</button>
            <button type="button" className="bc-btn-primary" onClick={() => setRevealed(v => !v)}>{revealed ? 'Hide expected result' : 'Reveal expected result'}</button>
            <button type="button" className="bc-btn-secondary" disabled={step === lesson.steps.length - 1} onClick={() => selectStep(step + 1)}>Next step</button>
          </div>
          {revealed && <p role="status"><strong>Expected observation:</strong> {lesson.steps[step].result}</p>}
        </article>
        <article className="dsde-card">
          <LessonAnimation key={lesson.id} steps={lesson.steps} labels={visuals[index]} />
        </article>
        <AgenticCodingPlayground key={lesson.id} lessonId={lesson.id} />
        <article className="dsde-card">
          <h4>5. Failure injection and recovery</h4>
          <button type="button" className="bc-btn-secondary" aria-expanded={showFailure} onClick={() => setShowFailure(v => !v)}>{showFailure ? 'Hide failure guide' : 'Show failure and recovery guide'}</button>
          {showFailure && <Paragraphs text={lesson.failure}/>}
          <h4>6. Independent assignment</h4><Paragraphs text={lesson.exercise}/>
          <h4>7. Mastery evidence</h4><Paragraphs text={lesson.evidence}/>
          <p>Self-assess out of 100: explanation 20, trace/prediction 20, implementation and evidence 30, failure recovery 20, limitations 10. Target 80, with no missing safety or verification evidence. This rubric is self-practice, not automatic certification.</p>
          <h4>8. Primary reference and local practice</h4>
          <a href={lesson.reference} target="_blank" rel="noreferrer">Read technical reference</a>
          <p><a href="https://github.com/ashvins1912/AI-Engineering-Academy/blob/main/docs/agentic-coding/README.md" target="_blank" rel="noreferrer">Repository learning guide (available on main after merge)</a></p>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{'python examples/agentic-coding/harness_lab.py\npython -m unittest discover -s examples/agentic-coding -v'}</pre>
          <p>The offline lab covers policy, validation, orchestration and verification; other lessons use the specific local tasks above. No arbitrary learner code runs in this studio.</p>
        </article>
      </div>
    </section>
  )
}
