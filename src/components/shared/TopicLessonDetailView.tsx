import { useMemo, useState } from 'react'
import { BookOpen, Bug, Code2, Lightbulb, Sparkles, Target } from 'lucide-react'
import { rotateOptions } from '../PatternLab'
import LiveRanking from '../LiveRanking'
import { getStudyHrefForSlug, getTopicMasteryGuide } from '../../data/topicMasteryGuides'
import { getDomainForTopic } from '../../data/aiTaxonomy'
import { InlineCodeText } from './InlineCodeText'
import '../CompleteTopicGuideCard.css'

export interface DetailLessonData {
  topic: { id: string; stage: number; title?: string }
  learning: { glossary?: Array<{ term: string; definition: string }> }
  explanation: {
    plainLanguage: string
    everydayAnalogy?: string
    mathMadeSimple?: string
    productionImpact?: string
  }
  workedExample: {
    problem: string
    input: string
    steps: Array<{ operation: string; reasoning: string; result: string }>
    expectedOutput: string
  }
  failures: Array<{
    name: string
    symptom: string
    rootCause: string
    recovery: string
    regressionTest: string
  }>
  codeWalkthrough: Array<{ lines: string; explanation: string }>
  practice: {
    guidedExercise: {
      title: string
      instructions: string
      starterCode: string
      solutionCode: string
      unitTests: string
    }
    miniAppIntegration: {
      projectGoal: string
      steps: string[]
    }
    scenarioQuiz: Array<{
      question: string
      options: string[]
      correctIndex: number
      explanation: string
    }>
  }
}

export interface TopicLessonDetailViewProps {
  lesson: DetailLessonData
  quizPrefix: string
  firstPrinciplesTitle: string
  workedKicker?: string
  failuresKicker?: string
  failuresTitle: string
  codeTitle: string
  quizKicker?: string
  mathLabel?: string
  showGlossary?: boolean
  rankingExample?: string
}

/**
 * Shared specialist lesson details view for Stage 6–9 topics.
 * Centralizes paragraph splitting, InlineCodeText chip rendering, deterministic
 * quiz option rotation, and collapsible Complete Topic Mastery Guide links.
 */
export function TopicLessonDetailView({
  lesson,
  quizPrefix,
  firstPrinciplesTitle,
  workedKicker = 'WORKED TRACE',
  failuresKicker = 'FAILURE INJECTION LABS',
  failuresTitle,
  codeTitle,
  quizKicker = 'ENGINEERING DECISION CHECK',
  mathLabel = 'Math made simple',
  showGlossary = true,
  rankingExample
}: TopicLessonDetailViewProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [checked, setChecked] = useState(false)

  const quiz = useMemo(
    () => lesson.practice.scenarioQuiz.map(q => rotateOptions(q, `${lesson.topic.id}:${q.question}`)),
    [lesson.topic.id, lesson.practice.scenarioQuiz]
  )
  const score = quiz.filter((q, i) => answers[i] === q.correctIndex).length
  const guide = getTopicMasteryGuide(lesson.topic.id)
  const domain = getDomainForTopic(lesson.topic.id)

  return (
    <section className="agent-topic-content">
      {rankingExample && <LiveRanking example={rankingExample} />}

      {guide && (
        <details className="ctg-card" style={{ padding: '14px 18px' }}>
          <summary style={{ cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="ctg-kicker"><Sparkles size={13} /> Complete Topic Mastery Reference · {domain ? domain.label : `Stage ${lesson.topic.stage}`}</span>
            <span className="ctg-badge">Open What / When / How / Origin / Config</span>
          </summary>
          <div style={{ display: 'grid', gap: 12, marginTop: 14 }}>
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
                <a key={slug} className="ctg-link-chip" href={getStudyHrefForSlug(slug)}>
                  {slug}
                </a>
              ))}
            </div>
          </div>
        </details>
      )}

      <div className="agent-topic-section">
        <span className="agent-topic-kicker"><BookOpen size={13} /> FIRST PRINCIPLES</span>
        <h3>{firstPrinciplesTitle}</h3>
        {lesson.explanation.plainLanguage.split(/\n\s*\n/).map((p, i) => (
          <p key={i}><InlineCodeText text={p} /></p>
        ))}
        {lesson.explanation.everydayAnalogy && (
          <div className="agent-topic-callout">
            <strong>Everyday analogy</strong>
            <p><InlineCodeText text={lesson.explanation.everydayAnalogy} /></p>
          </div>
        )}
        <div className="agent-topic-grid">
          {lesson.explanation.mathMadeSimple && (
            <article>
              <h4><Lightbulb size={14} /> {mathLabel}</h4>
              <p><InlineCodeText text={lesson.explanation.mathMadeSimple} /></p>
            </article>
          )}
          {lesson.explanation.productionImpact && (
            <article>
              <h4><Target size={14} /> Production impact</h4>
              <p><InlineCodeText text={lesson.explanation.productionImpact} /></p>
            </article>
          )}
        </div>
        {showGlossary && lesson.learning.glossary && lesson.learning.glossary.length > 0 && (
          <div className="memory-type-table">
            {lesson.learning.glossary.map(x => (
              <article key={x.term}>
                <strong>{x.term}</strong>
                <p><InlineCodeText text={x.definition} /></p>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="agent-topic-section">
        <span className="agent-topic-kicker">{workedKicker}</span>
        <h3><InlineCodeText text={lesson.workedExample.problem} /></h3>
        <p className="agent-topic-input"><InlineCodeText text={lesson.workedExample.input} /></p>
        <ol className="agent-topic-steps">
          {lesson.workedExample.steps.map((x, i) => (
            <li key={i}>
              <strong>{x.operation}</strong>
              <p><InlineCodeText text={x.reasoning} /></p>
              <code>{x.result}</code>
            </li>
          ))}
        </ol>
        <div className="agent-topic-result">
          <small>EXPECTED OUTPUT</small>
          <p><InlineCodeText text={lesson.workedExample.expectedOutput} /></p>
        </div>
      </div>

      <div className="agent-topic-section">
        <span className="agent-topic-kicker"><Bug size={13} /> {failuresKicker}</span>
        <h3>{failuresTitle}</h3>
        <div className="agent-topic-failures">
          {lesson.failures.map((x, i) => (
            <article key={x.name}>
              <h4>{i + 1}. {x.name}</h4>
              <p><b>Symptom:</b> <InlineCodeText text={x.symptom} /></p>
              <p><b>Root cause:</b> <InlineCodeText text={x.rootCause} /></p>
              <p><b>Recovery:</b> <InlineCodeText text={x.recovery} /></p>
              <p><b>Regression test:</b> <InlineCodeText text={x.regressionTest} /></p>
            </article>
          ))}
        </div>
      </div>

      <div className="agent-topic-section">
        <span className="agent-topic-kicker"><Code2 size={13} /> CODE WALKTHROUGH</span>
        <h3>{codeTitle}</h3>
        {lesson.codeWalkthrough.map((x, i) => (
          <article className="agent-topic-code-line" key={i}>
            <code>{x.lines}</code>
            <p><InlineCodeText text={x.explanation} /></p>
          </article>
        ))}
        <div className="agent-topic-practice">
          <h4>{lesson.practice.guidedExercise.title}</h4>
          <p><InlineCodeText text={lesson.practice.guidedExercise.instructions} /></p>
          <small>STARTER CODE</small>
          <pre>{lesson.practice.guidedExercise.starterCode}</pre>
          <small>SOLUTION</small>
          <pre>{lesson.practice.guidedExercise.solutionCode}</pre>
          <small>UNIT TESTS</small>
          <pre>{lesson.practice.guidedExercise.unitTests}</pre>
        </div>
      </div>

      <div className="agent-topic-section">
        <span className="agent-topic-kicker">MINI-APP INTEGRATION</span>
        <h3><InlineCodeText text={lesson.practice.miniAppIntegration.projectGoal} /></h3>
        <ol>
          {lesson.practice.miniAppIntegration.steps.map((x, i) => (
            <li key={i}><InlineCodeText text={x} /></li>
          ))}
        </ol>
      </div>

      <div className="agent-topic-section agent-topic-quiz">
        <span className="agent-topic-kicker">{quizKicker}</span>
        <h3>Scenario quiz</h3>
        {quiz.map((q, i) => (
          <article className="agent-topic-question" key={i}>
            <strong>{i + 1}. <InlineCodeText text={q.question} /></strong>
            <div>
              {q.options.map((option, j) => (
                <label key={j}>
                  <input
                    type="radio"
                    name={quizPrefix + i}
                    checked={answers[i] === j}
                    onChange={() => {
                      setAnswers(old => ({ ...old, [i]: j }))
                      setChecked(false)
                    }}
                  />
                  <span><InlineCodeText text={option} /></span>
                </label>
              ))}
            </div>
            {checked && (
              <p className={answers[i] === q.correctIndex ? 'correct' : 'incorrect'}>
                {answers[i] === q.correctIndex ? 'Correct. ' : `Correct answer: ${q.options[q.correctIndex]}. `}
                <InlineCodeText text={q.explanation} />
              </p>
            )}
          </article>
        ))}
        <button
          type="button"
          className="agent-topic-check"
          onClick={() => setChecked(true)}
          disabled={Object.keys(answers).length !== quiz.length}
        >
          Check answers
        </button>
        {checked && <strong className="agent-topic-score">Score: {score} / {quiz.length}</strong>}
      </div>
    </section>
  )
}
