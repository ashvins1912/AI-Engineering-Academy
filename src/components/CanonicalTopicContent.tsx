import PatternLab, { rotateOptions } from './PatternLab'
import {Paragraphs} from './ParagraphHelp'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Code2, ExternalLink, RotateCcw, Sparkles } from 'lucide-react'
import MermaidDiagram from './MermaidDiagram'
import { getStudyHrefForSlug, getTopicMasteryGuide } from '../data/topicMasteryGuides'
import { getDomainForTopic } from '../data/aiTaxonomy'
import { InlineCodeText } from './shared/InlineCodeText'
import './CompleteTopicGuideCard.css'

type QuizQuestion = { question: string; options: string[]; correctIndex: number; explanation: string }
type CanonicalProgress = { lastScore: number | null; quizTotal: number; quizCompleted: boolean; evidence: boolean[]; walkthroughCompleted: boolean; updatedAt: string }
const progressKey = (id: string) => 'ai-academy.canonical-progress.v1.' + id
const emptyProgress = (): CanonicalProgress => ({ lastScore: null, quizTotal: 0, quizCompleted: false, evidence: [false, false, false], walkthroughCompleted: false, updatedAt: '' })
function readCanonicalProgress(id: string): CanonicalProgress {
  try {
    const raw = localStorage.getItem(progressKey(id))
    if (!raw) return emptyProgress()
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return emptyProgress()
    const record = value as Record<string, unknown>
    const rawEvidence = record.evidence
    const evidence = Array.isArray(rawEvidence) ? [0, 1, 2].map(index => rawEvidence[index] === true) : [false, false, false]
    const lastScore = typeof record.lastScore === 'number' && Number.isInteger(record.lastScore) && record.lastScore >= 0 ? record.lastScore : null
    const quizTotal = typeof record.quizTotal === 'number' && Number.isInteger(record.quizTotal) && record.quizTotal >= 0 ? record.quizTotal : 0
    return { lastScore: lastScore !== null && lastScore <= quizTotal ? lastScore : null, quizTotal, quizCompleted: record.quizCompleted === true && quizTotal > 0, evidence, walkthroughCompleted: record.walkthroughCompleted === true, updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt.slice(0, 40) : '' }
  } catch { return emptyProgress() }
}
type CanonicalLesson = {
  topic: { id: string; title: string; stage: number; estimatedMinutes: number }
  state: string
  learning: { outcomes: string[]; prerequisites: string[]; glossary: { term: string; definition: string }[] }
  explanation: { problem: string; plainLanguage: string; mentalModel: string; limitations: string[]; everydayAnalogy?: string; mathMadeSimple?: string; productionImpact?: string }
  useCase: { scenario: string; actors: string[]; inputs: string[]; constraints: string[]; outputs: string[]; successMetric: string }
  architecture: { diagram: string; components: string[]; dataFlow: { from: string; to: string; payload: string; purpose: string }[]; trustBoundaries: string[]; failurePaths: string[] }
  visual: { kind: string; fixture: string; steps: { label: string; explanation: string; expectedState: string }[]; accessibility: string[]; animation: { objective: string; stages: { step: number; title: string; narration: string; input: string; transformation: string; output: string; visualState: string }[]; accessibilitySummary: string } }
  workedExample: { problem: string; input: string; steps: { operation: string; reasoning: string; result: string }[]; expectedOutput: string }
  implementations: { language: string; path: string; runCommand: string; testsPath: string; expectedResult: string; role: string }[]
  failures: { name: string; symptom: string; rootCause: string; recovery: string; regressionTest: string }[]
  practice: { guided: string; independent: string; realWorld: string; expertExtension: string; guidedExercise: { title: string; instructions: string; starterCode: string; solutionCode: string; unitTests: string }; miniAppIntegration: { projectGoal: string; steps: string[] }; scenarioQuiz: QuizQuestion[] }
  assessment: { rubric: { criterion: string; weight: number; evidence: string }[]; passThreshold: number; evidence: string[] }
  references: { title: string; url: string; sourceType: string; checkedOn: string }[]
  codeWalkthrough: { lines: string; explanation: string }[]
}

const topicLoaders = import.meta.glob('../../content/topics/*/lesson.json') as Record<string, () => Promise<{ default: CanonicalLesson }>>
const diagramLoaders = import.meta.glob('../../content/**/*.mmd', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>

function List({ items }: { items: string[] }) {
  return <ul className="canonical-list">{items.map((item, index) => <li key={String(index) + item}>{item}</li>)}</ul>
}

export default function CanonicalTopicContent({ topicId }: { topicId: string }) {
  const [lesson, setLesson] = useState<CanonicalLesson | null>(null)
  const [diagram, setDiagram] = useState('')
  const [loadError, setLoadError] = useState('')
  const [activeStep, setActiveStep] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [quizChecked, setQuizChecked] = useState(false)
  const [progress, setProgress] = useState<CanonicalProgress>(() => emptyProgress())

  useEffect(() => {
    let cancelled = false
    setLesson(null); setDiagram(''); setLoadError(''); setActiveStep(0); setAnswers({}); setQuizChecked(false); setProgress(readCanonicalProgress(topicId))
    const path = '../../content/topics/' + topicId + '/lesson.json'
    const loader = topicLoaders[path]
    if (!loader) {
      setLoadError('The canonical lesson record is not available for this topic yet.')
      return () => { cancelled = true }
    }
    loader().then(async module => {
      if (cancelled) return
      const record = module.default
      setLesson(record)
      const diagramPath = '../../' + record.architecture.diagram
      const diagramLoader = diagramLoaders[diagramPath]
      if (diagramLoader) {
        try {
          const source = await diagramLoader()
          if (!cancelled) setDiagram(source)
        } catch {
          if (!cancelled) setDiagram('')
        }
      }
    }).catch(() => {
      if (!cancelled) setLoadError('The canonical lesson could not be loaded. The existing lesson workspace remains available.')
    })
    return () => { cancelled = true }
  }, [topicId])

  const nodeLabels = useMemo(() => Object.fromEntries(
    (lesson?.architecture.components ?? []).map((label, index) => ['component' + (index + 1), label])
  ), [lesson?.architecture.components])

  if (loadError) return <section className="canonical-topic"><p role="status">{loadError}</p></section>
  if (!lesson) return <section className="canonical-topic" aria-live="polite"><p>Loading canonical lesson…</p></section>

  const stages = lesson.visual.animation.stages
  const current = stages[Math.min(activeStep, stages.length - 1)]
  const quiz = lesson.practice.scenarioQuiz.map(q => rotateOptions(q, topicId + q.question))
  const score = quiz.filter((question, index) => answers[index] === question.correctIndex).length

  const saveProgress = (next: CanonicalProgress) => {
    const updated = { ...next, updatedAt: new Date().toISOString() }
    setProgress(updated)
    try { localStorage.setItem(progressKey(topicId), JSON.stringify(updated)) } catch { /* browser storage can be unavailable */ }
  }
  const evidenceLabels = ['I ran the implementation and inspected its output.', 'I ran the tests and checked an edge case.', 'I diagnosed a failure and can explain the root cause and fix.']
  const evidenceComplete = progress.evidence.every(Boolean)
  const quizPassed = progress.quizCompleted && progress.lastScore !== null && progress.quizTotal > 0 && progress.lastScore / progress.quizTotal * 100 >= lesson.assessment.passThreshold
  const masteryComplete = quizPassed && evidenceComplete && progress.walkthroughCompleted

  return (
    <section className="canonical-topic" aria-labelledby="canonical-topic-title">
      <header className="canonical-topic-header">
        <div>
          <span className="canonical-kicker">CANONICAL LESSON · STAGE {String(lesson.topic.stage).padStart(2, '0')} · {lesson.topic.estimatedMinutes} MIN</span>
          <h3 id="canonical-topic-title">{lesson.topic.title}</h3>
          <Paragraphs text={lesson.explanation.problem}/>
        </div>
        <span className="canonical-state">{lesson.state}</span>
      </header>
      <button className="bc-btn-primary" type="button" onClick={()=>{const game=document.getElementById('scenario-'+topicId);game?.focus({preventScroll:true});game?.scrollIntoView()}}>Play topic scenarios</button>

      {(() => {
        const guide = getTopicMasteryGuide(topicId)
        const domain = getDomainForTopic(topicId)
        if (!guide) return null
        return (
          <section className="ctg-card" aria-label={`Complete mastery reference for ${lesson.topic.title}`}>
            <div className="ctg-head">
              <span className="ctg-kicker"><Sparkles size={13}/> Complete Topic Mastery Guide · {domain ? domain.label : `Stage ${lesson.topic.stage}`}</span>
              {domain && <span className="ctg-badge">{domain.tier}</span>}
            </div>
            <div className="ctg-grid">
              <div className="ctg-cell"><strong>What (Exact Definition)</strong><p><InlineCodeText text={guide.what} /></p></div>
              <div className="ctg-cell"><strong>When to Use (&amp; When Not)</strong><p><InlineCodeText text={guide.whenToUse} /></p></div>
              <div className="ctg-cell"><strong>How It Works (Flow)</strong><p><InlineCodeText text={guide.howItWorks} /></p></div>
              <div className="ctg-cell"><strong>Output / Deliverable</strong><p><InlineCodeText text={guide.output} /></p></div>
              <div className="ctg-cell"><strong>What to Know Before Thinking</strong><p><InlineCodeText text={guide.knowBeforeThinking} /></p></div>
              <div className="ctg-cell"><strong>Real-World Application</strong><p><InlineCodeText text={guide.realWorldApplication} /></p></div>
            </div>
            <div className="ctg-origin">
              <div className="ctg-origin-box is-before"><strong>Before This (Pain Point)</strong><p><InlineCodeText text={guide.originBeforeAfter.before} /></p></div>
              <div className="ctg-origin-box is-after"><strong>After This (Improvement)</strong><p><InlineCodeText text={guide.originBeforeAfter.after} /></p></div>
              <div className="ctg-origin-box is-why"><strong>Why It Was Made (Origin)</strong><p><InlineCodeText text={guide.originBeforeAfter.whyMade} /></p></div>
            </div>
            <div className="ctg-config">
              <strong>Code-Level Configuration &amp; Tuning Knobs</strong>
              <code>{guide.configAndKnobs}</code>
            </div>
            <div className="ctg-links">
              <span>Correlated Topics:</span>
              {guide.correlatedTopics.map(slug => (
                <a
                  key={slug}
                  className="ctg-link-chip"
                  href={getStudyHrefForSlug(slug)}
                >
                  {slug}
                </a>
              ))}
            </div>
          </section>
        )
      })()}

      <section className="canonical-section">
        <h4><BookOpen size={16}/> First principles</h4>
        <Paragraphs text={lesson.explanation.plainLanguage}/>
        <div className="canonical-callout"><strong>Mental model</strong><Paragraphs text={lesson.explanation.mentalModel}/></div>
        {lesson.explanation.everydayAnalogy && <div className="canonical-callout"><strong>Everyday analogy</strong><Paragraphs text={lesson.explanation.everydayAnalogy}/></div>}
        <div className="canonical-two-col">
          {lesson.explanation.mathMadeSimple && <article><strong>Math made simple</strong><Paragraphs text={lesson.explanation.mathMadeSimple}/></article>}
          {lesson.explanation.productionImpact && <article><strong>Production impact</strong><Paragraphs text={lesson.explanation.productionImpact}/></article>}
        </div>
        <h5>What you will be able to do</h5><List items={lesson.learning.outcomes}/>
        <h5>Prerequisites</h5><List items={lesson.learning.prerequisites}/>
        <div className="canonical-glossary">{lesson.learning.glossary.map(item => <article key={item.term}><strong>{item.term}</strong><Paragraphs text={item.definition}/></article>)}</div>
        {lesson.explanation.limitations.length > 0 && <><h5>Important limitations</h5><List items={lesson.explanation.limitations}/></>}
      </section>

      <section className="canonical-section">
        <h4>Real engineering use case</h4>
        <Paragraphs text={lesson.useCase.scenario}/>
        <div className="canonical-two-col"><article><strong>Inputs</strong><List items={lesson.useCase.inputs}/></article><article><strong>Constraints</strong><List items={lesson.useCase.constraints}/></article></div>
        <h5>System actors</h5><List items={lesson.useCase.actors}/>
        <h5>Expected outputs</h5><List items={lesson.useCase.outputs}/>
        <div className="canonical-callout"><strong>Success metric</strong><Paragraphs text={lesson.useCase.successMetric}/></div>
      </section>

      <section className="canonical-section">
        <h4>Architecture and data flow</h4>
        {diagram ? <MermaidDiagram syntax={diagram} diagramType="flowchart" nodeLabels={nodeLabels}/> : <div className="canonical-flow-list">{lesson.architecture.components.map((item, index) => <article key={String(index) + item}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item}</strong></article>)}</div>}
        <div className="canonical-dataflow">{lesson.architecture.dataFlow.map((item, index) => <article key={String(index) + item.from}><strong>{item.from} → {item.to}</strong><p>{item.purpose}</p><code>{item.payload}</code></article>)}</div>
        <h5>Trust boundaries</h5><List items={lesson.architecture.trustBoundaries}/>
        <h5>Failure paths</h5><List items={lesson.architecture.failurePaths}/>
      </section>

      <section className="canonical-section">
        <h4>Worked example: {lesson.workedExample.problem}</h4>
        <div className="canonical-code"><small>INPUT</small><code>{lesson.workedExample.input}</code></div>
        <ol className="canonical-worked-steps">{lesson.workedExample.steps.map((item, index) => <li key={String(index) + item.operation}><strong>{item.operation}</strong><p>{item.reasoning}</p><code>{item.result}</code></li>)}</ol>
        <div className="canonical-callout"><strong>Expected output</strong><p>{lesson.workedExample.expectedOutput}</p></div>
      </section>

      <section className="canonical-section">
        <h4>Visual walkthrough</h4>
        <Paragraphs text={lesson.visual.animation.objective}/>
        <div className="canonical-step-track" role="group" aria-label="Animation storyboard steps">
          {stages.map((item, index) => <button type="button" key={item.step} className={index === activeStep ? 'active' : index < activeStep ? 'visited' : ''} onClick={() => { setActiveStep(index); if (index === stages.length - 1) saveProgress({ ...progress, walkthroughCompleted: true }) }} aria-current={index === activeStep ? 'step' : undefined}>Step {item.step}<span>{item.title}</span></button>)}
        </div>
        <article className="canonical-active-step" aria-live="polite">
          <small>{String(current.step).padStart(2, '0')} / {stages.length} · {current.title}</small>
          <p>{current.narration}</p>
          <div className="canonical-two-col"><div><strong>Input</strong><code>{current.input}</code></div><div><strong>Transformation</strong><code>{current.transformation}</code></div></div>
          <div className="canonical-callout"><strong>Output / visual state</strong><p>{current.output}</p><code>{current.visualState}</code></div>
        </article>
        <div className="canonical-controls">
          <button type="button" onClick={() => setActiveStep(value => Math.max(0, value - 1))} disabled={activeStep === 0}><ArrowLeft size={14}/> Previous</button>
          <button type="button" onClick={() => setActiveStep(0)}><RotateCcw size={14}/> Reset</button>
          <button type="button" onClick={() => { const next = Math.min(stages.length - 1, activeStep + 1); setActiveStep(next); if (next === stages.length - 1) saveProgress({ ...progress, walkthroughCompleted: true }) }} disabled={activeStep === stages.length - 1}>Next <ArrowRight size={14}/></button>
        </div>
        <p className="canonical-accessibility">{lesson.visual.animation.accessibilitySummary}</p>
      </section>

      <section className="canonical-section">
        <h4><Code2 size={16}/> Runnable implementations</h4>
        {lesson.implementations.map((item, index) => <article className="canonical-implementation" key={item.path + index}><div><strong>{item.role === 'from-scratch' ? 'From-scratch reference' : 'Integrated project'}</strong><span>{item.language} · {item.path}</span></div><code>{item.runCommand}</code><p>{item.expectedResult}</p><small>Tests: {item.testsPath}</small></article>)}
      </section>

      <section className="canonical-section">
        <h4>Failure injection and recovery</h4>
        <div className="canonical-failures">{lesson.failures.map((item, index) => <article key={item.name}><h5>{index + 1}. {item.name}</h5><p><b>Symptom:</b> {item.symptom}</p><p><b>Root cause:</b> {item.rootCause}</p><p><b>Recovery:</b> {item.recovery}</p><p><b>Regression test:</b> {item.regressionTest}</p></article>)}</div>
      </section>

      <section className="canonical-section">
        <h4>Progressive practice</h4>
        {(['guided', 'independent', 'realWorld', 'expertExtension'] as const).map(key => <article className="canonical-practice-level" key={key}><strong>{({guided:'Guided practice',independent:'Independent practice',realWorld:'Real-world transfer',expertExtension:'Expert extension'})[key]}</strong><Paragraphs text={lesson.practice[key]}/></article>)}
        <PatternLab key={topicId} topic={topicId}/>
        <details><summary>Project exercise · requires repository files and helpers</summary>
        <article className="canonical-implementation"><strong>{lesson.practice.guidedExercise.title}</strong><Paragraphs text={lesson.practice.guidedExercise.instructions}/><small>STARTER CODE</small><pre>{lesson.practice.guidedExercise.starterCode}</pre><small>REFERENCE OR PROJECT POINTER</small><pre>{lesson.practice.guidedExercise.solutionCode}</pre><small>TEST NOTES OR ASSERTIONS</small><pre>{lesson.practice.guidedExercise.unitTests}</pre></article>
        </details>
        <h5>Mini-project integration: {lesson.practice.miniAppIntegration.projectGoal}</h5><List items={lesson.practice.miniAppIntegration.steps}/>
      </section>

      <section className="canonical-section">
        <h4 style={{scrollMarginTop:100}} tabIndex={-1} id={'scenario-'+topicId}>Scenario-based knowledge check</h4>
        {quiz.map((question, index) => <fieldset className="canonical-question" key={index}><legend>{index + 1}. {question.question}</legend>{question.options.map((option, optionIndex) => <label key={optionIndex}><input type="radio" name={topicId + '-quiz-' + index} checked={answers[index] === optionIndex} onChange={() => {setAnswers(previous => ({...previous, [index]: optionIndex}));setQuizChecked(false)}}/><span>{option}</span></label>)}{quizChecked && <p className={answers[index] === question.correctIndex ? 'correct' : 'incorrect'}>{answers[index] === question.correctIndex ? 'Correct. ' : 'Review. Correct answer · ' + question.options[question.correctIndex] + '. '}{question.explanation}</p>}</fieldset>)}
        <div className="canonical-controls"><button type="button" onClick={() => { setQuizChecked(true); saveProgress({ ...progress, lastScore: score, quizTotal: quiz.length, quizCompleted: true }) }} disabled={!quiz.length || Object.keys(answers).length !== quiz.length}>Check answers &amp; save</button><button type="button" onClick={() => {setAnswers({});setQuizChecked(false)}}><RotateCcw size={14}/> Retry quiz</button>{quizChecked && <strong aria-live="polite">Score: {score}/{quiz.length}</strong>}</div>
        {progress.quizCompleted && <p className="canonical-progress-note" role="status">Last saved quiz: {progress.lastScore}/{progress.quizTotal} · {progress.updatedAt ? new Date(progress.updatedAt).toLocaleString() : 'Saved on this device'}</p>}
      </section>

      <section className="canonical-section">
        <h4>Practical evidence checklist</h4>
        <p>Mark evidence only after you have completed the work. These are self-reported checkpoints, not automatically verified execution results.</p>
        <div className="canonical-evidence-list">{evidenceLabels.map((label, index) => <label key={index}><input type="checkbox" checked={progress.evidence[index]} onChange={event => { const evidence = progress.evidence.map((value, item) => item === index ? event.target.checked : value); saveProgress({ ...progress, evidence }) }}/><span>{label}</span></label>)}</div>
        <p className="canonical-progress-note">Storyboard: {progress.walkthroughCompleted ? 'completed' : 'not yet completed'} · Quiz: {quizPassed ? 'passed' : 'not passed'} · Practical evidence: {progress.evidence.filter(Boolean).length}/3</p>
        <div className={masteryComplete ? 'canonical-mastery-status complete' : 'canonical-mastery-status'} role="status"><strong>{masteryComplete ? 'Topic mastery checkpoint complete' : 'Mastery checkpoint in progress'}</strong><span>{masteryComplete ? 'Quiz threshold, walkthrough and all practical evidence checkpoints are complete.' : 'Complete the walkthrough, pass the quiz threshold and record all three practical evidence checkpoints.'}</span></div>
      </section>

      <section className="canonical-section">
        <h4>Mastery rubric</h4>
        <div className="canonical-rubric">{lesson.assessment.rubric.map(item => <article key={item.criterion}><div><strong>{item.criterion}</strong><b>{item.weight}%</b></div><p>{item.evidence}</p></article>)}</div>
        <div className="canonical-callout"><strong>Pass threshold: {lesson.assessment.passThreshold}%</strong><List items={lesson.assessment.evidence}/></div>
      </section>

      <section className="canonical-section">
        <h4>References and further reading</h4>
        <ul className="canonical-references">{lesson.references.map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer">{item.title} <ExternalLink size={12}/></a><span>{item.sourceType} · checked {item.checkedOn}</span></li>)}</ul>
        <h5>Code walkthrough</h5>
        {lesson.codeWalkthrough.map((item, index) => <article className="canonical-code-walk" key={index}><code>{item.lines}</code><Paragraphs text={item.explanation}/></article>)}
      </section>
    </section>
  )
}
