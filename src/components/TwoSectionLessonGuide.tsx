import SearchControls from './SearchControls'
import { FocusControls, FocusTheory } from './Stage5Focus'
import { focusSteps } from '../data/stage5Focus'
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Database,
  ExternalLink,
  Eye,
  Gauge,
  GraduationCap,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Terminal,
  XCircle
} from 'lucide-react'
import type { Lesson } from '../data/curriculum'
import type { PlaybookId } from '../data/plainEnglishPlaybooks'
import type { StackModuleId } from '../data/aiStackModules'
import {
  getTwoSectionGuide,
  type CodeStackTab
} from '../data/twoSectionCurriculumGuides'

export type LessonViewMode = 'both' | 'theory' | 'code'

interface TwoSectionLessonGuideProps {
  lesson: Lesson
  stageId: string
  stageTitle: string
  viewMode: LessonViewMode
  onViewModeChange: (mode: LessonViewMode) => void
  onOpenPlaybook?: (playbookId: PlaybookId) => void
  onOpenStackModule?: (moduleId: StackModuleId) => void
}

export default function TwoSectionLessonGuide({
  lesson,
  stageId,
  stageTitle,
  viewMode,
  onViewModeChange,
  onOpenPlaybook,
  onOpenStackModule
}: TwoSectionLessonGuideProps) {
  const guide = useMemo(
    () => getTwoSectionGuide(lesson, stageId, stageTitle),
    [lesson, stageId, stageTitle]
  )

  // Interactive DFD state (Section 1)
  const [dfdStepIdx, setDfdStepIdx] = useState(0)
  const [dfdPlaying, setDfdPlaying] = useState(false)

  // Interactive Accuracy & Hallucination-Safety Virtual Simulator state
  const [dataQuality, setDataQuality] = useState(85) // 40..100
  const [groundingStrictness, setGroundingStrictness] = useState(80) // 0..100
  const [temperature, setTemperature] = useState(0.2) // 0.0..1.0
  const [enableAbstention, setEnableAbstention] = useState(true)

  // Section 2 Code Stack Tab + venv OS Tab + Copy Feedback
  const [activeCodeTab, setActiveCodeTab] = useState<CodeStackTab['id']>('numpy')
  const [venvOsTab, setVenvOsTab] = useState<'mac' | 'win'>('mac')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    setDfdStepIdx(0)
    setDfdPlaying(false)
    setActiveCodeTab('numpy')
  }, [lesson.id])

  useEffect(() => {
    if (!dfdPlaying) return
    const timer = window.setInterval(() => {
      setDfdStepIdx(prev => (prev + 1) % guide.theory.interactiveDfd.length)
    }, 2200)
    return () => window.clearInterval(timer)
  }, [dfdPlaying, guide.theory.interactiveDfd.length])

  const activeDfd = guide.theory.interactiveDfd[dfdStepIdx] ?? guide.theory.interactiveDfd[0]
  const activeCode =
    guide.implementation.codeTabs.find(t => t.id === activeCodeTab) ??
    guide.implementation.codeTabs[0]

  // Deterministic live accuracy & hallucination-risk computation for the simulator
  const simMetrics = useMemo(() => {
    const tempPenalty = temperature * 18
    const groundingBonus = groundingStrictness * 0.14
    const rawAcc = Math.min(99, Math.max(42, dataQuality * 0.88 + groundingBonus - tempPenalty * 0.6))
    const rawHallucination = Math.max(
      0.4,
      Math.min(
        48,
        (100 - dataQuality) * 0.28 +
          (100 - groundingStrictness) * 0.22 +
          temperature * 19 -
          (enableAbstention ? 6.5 : 0)
      )
    )
    const abstentionRate = enableAbstention
      ? Math.max(1.5, Math.min(28, (100 - dataQuality) * 0.25 + groundingStrictness * 0.06))
      : 0

    let verdict: 'healthy' | 'watch' | 'risk' = 'healthy'
    let verdictLabel = 'Production Safe · Grounded Output'
    if (rawHallucination > 12 || rawAcc < 72) {
      verdict = 'risk'
      verdictLabel = 'High Hallucination Risk · Tighten Guardrails'
    } else if (rawHallucination > 4.5 || rawAcc < 85) {
      verdict = 'watch'
      verdictLabel = 'Trade-Off Zone · Review Edge Cases'
    }

    return {
      accuracy: Number(rawAcc.toFixed(1)),
      hallucinationRisk: Number(rawHallucination.toFixed(1)),
      abstentionRate: Number(abstentionRate.toFixed(1)),
      verdict,
      verdictLabel
    }
  }, [dataQuality, groundingStrictness, temperature, enableAbstention])

  const handleCopyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(prev => (prev === id ? null : prev)), 1800)
    } catch {
      setCopiedId(null)
    }
  }

  const handleCodeTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const ids = guide.implementation.codeTabs.map(t => t.id)
    const idx = ids.indexOf(activeCodeTab)
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      setActiveCodeTab(ids[(idx + 1) % ids.length])
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      setActiveCodeTab(ids[(idx - 1 + ids.length) % ids.length])
    }
  }

  return (
    <div className="tsg-wrapper">
      {/* Clear Two-Section Mode Switcher */}
      <div className="tsg-mode-bar" role="region" aria-label="Choose lesson study section">
        <div className="tsg-mode-copy">
          <strong>Structured Two-Section Study Guide</strong>
          <span>
            Learn in plain English first (Section 1), then build step-by-step with NumPy, PyTorch,
            Hugging Face &amp; Google Colab (Section 2).
          </span>
        </div>
        <div className="bc-segmented tsg-mode-tabs" role="tablist" aria-label="Lesson view mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'theory'}
            className={viewMode === 'theory' ? 'active' : ''}
            onClick={() => onViewModeChange('theory')}
          >
            Section 1 · Theory &amp; Intuition
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'code'}
            className={viewMode === 'code' ? 'active' : ''}
            onClick={() => onViewModeChange('code')}
          >
            Section 2 · Builder Code &amp; Lab
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'both'}
            className={viewMode === 'both' ? 'active' : ''}
            onClick={() => onViewModeChange('both')}
          >
            Both Sections
          </button>
        </div>
      </div>

      {/* =====================================================================
          SECTION 1: PLAIN-ENGLISH THEORY, EXAMPLES, DFD, OPTIMIZATION & SAFETY
         ===================================================================== */}
      {(viewMode === 'both' || viewMode === 'theory') && (
        focusSteps(lesson.id) ? <FocusTheory id={lesson.id}/> : <section id="tsg-section-1" className="tsg-panel" aria-label="Section 1 Theory and Intuition">
          <div className="tsg-panel-header">
            <span className="tsg-section-label sky">
              <BookOpen size={14} />
              <span>Section 1 · Plain-English Theory, Examples, Optimization &amp; Accuracy</span>
            </span>
            <h2>Understand {lesson.title} Clearly Before Writing Code</h2>
            <p className="tsg-lead">{guide.theory.simpleSummary}</p>
          </div>

          {/* Everyday Example & What You Achieve */}
          <div className="tsg-two-col">
            <div className="tsg-card">
              <div className="tsg-card-kicker sky">Everyday Relatable Example</div>
              <h3>{guide.theory.everydayExample.title}</h3>
              <p>{guide.theory.everydayExample.story}</p>
              <div className="tsg-inline-example">
                <strong>Concrete Data Walkthrough</strong>
                <p>{guide.theory.everydayExample.dataWalkthrough}</p>
              </div>
            </div>

            <div className="tsg-card">
              <div className="tsg-card-kicker emerald">What You Achieve &amp; Why It Matters</div>
              <h3>Key Outcomes You Unlock</h3>
              <p>{guide.theory.whyItMatters}</p>
              <ul className="tsg-check-list">
                {guide.theory.whatYouAchieve.map(item => (
                  <li key={item}>
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Plain-English Big Picture + Beginner Decision Table + Silent Trace */}
          <div className="pe-lesson-clarity">
            <div className="pe-lesson-clarity-head">
              <div>
                <div className="tsg-card-kicker sky">Big Picture · How the Pieces Work Together</div>
                <h3>{guide.theory.plainEnglishClarity.bigPictureIntro}</h3>
              </div>
              {onOpenPlaybook && guide.theory.plainEnglishClarity.matchingPlaybookId && (
                <button
                  type="button"
                  className="pe-copy-btn"
                  onClick={() =>
                    onOpenPlaybook(guide.theory.plainEnglishClarity.matchingPlaybookId as PlaybookId)
                  }
                >
                  <span>Open Playbook: {guide.theory.plainEnglishClarity.matchingPlaybookLabel}</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>

            <div className="pe-flow-grid pe-flow-grid-3">
              {guide.theory.plainEnglishClarity.bigPictureSteps.map(step => (
                <div key={step.step} className="pe-flow-card">
                  <div className="pe-flow-top">
                    <span className="pe-step-num bc-tabular">{step.step}</span>
                    <span className="pe-flow-actor">{step.actor}</span>
                  </div>
                  <h5>{step.title}</h5>
                  <p>{step.detail}</p>
                </div>
              ))}
            </div>

            <div className="pe-clarity-split">
              <div className="pe-clarity-table-card">
                <div className="tsg-card-kicker emerald">
                  {guide.theory.plainEnglishClarity.decisionTableTitle}
                </div>
                <div className="pe-table-wrap">
                  <table className="pe-table pe-table-compact">
                    <thead>
                      <tr>
                        <th>Your Goal</th>
                        <th>Recommended Path</th>
                        <th>Why?</th>
                      </tr>
                    </thead>
                    <tbody>
                      {guide.theory.plainEnglishClarity.decisionRows.map(row => (
                        <tr key={row.goal}>
                          <td className="pe-td-lead">{row.goal}</td>
                          <td>{row.recommendedPath}</td>
                          <td>{row.why}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pe-trace-pane">
                <div className="pe-pane-top">
                  <span>
                    <Eye size={13} /> Behind the Scenes: What Your Trace Camera Records
                  </span>
                </div>
                <dl className="pe-trace-dl">
                  {guide.theory.plainEnglishClarity.behindTheScenesTrace.map(item => (
                    <div key={item.label}>
                      <dt>{item.label}</dt>
                      <dd className="bc-tabular">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* 5-Step Everyday Jargon Glossary & Ecosystem Bridge */}
            <div className="a5-lesson-glossary">
              <div className="tsg-card-kicker indigo">
                Step 1 · Everyday Jargon Translation (Zero-Buzzword Glossary)
              </div>
              <div className="pe-table-wrap">
                <table className="pe-table pe-table-compact">
                  <thead>
                    <tr>
                      <th>Technical Term</th>
                      <th>Plain-English Meaning</th>
                      <th>Everyday Real-World Analogy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guide.theory.plainEnglishClarity.jargonGlossary.map(item => (
                      <tr key={item.term}>
                        <td className="pe-td-lead">{item.term}</td>
                        <td>{item.plainEnglish}</td>
                        <td>{item.analogy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="a5-lesson-eco-bridge">
              <div>
                <div className="tsg-card-kicker sky">
                  Step 5 · Ecosystem Connection (Gradio · LangChain · LangGraph · MCP · Traces)
                </div>
                <p>{guide.theory.plainEnglishClarity.ecosystemBridge}</p>
              </div>
              {onOpenStackModule && (
                <button
                  type="button"
                  className="a5-primary-btn"
                  onClick={() =>
                    onOpenStackModule(guide.theory.plainEnglishClarity.matchingStackModuleId)
                  }
                >
                  <span>
                    Launch 5-Step Simulator: {guide.theory.plainEnglishClarity.matchingStackModuleLabel}
                  </span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>

          {/* When to Use vs When NOT to Use */}
          <div className="tsg-two-col">
            <div className="tsg-card tone-good">
              <div className="tsg-card-kicker emerald">When to Use</div>
              <ul className="tsg-check-list">
                {guide.theory.whenToUse.map(item => (
                  <li key={item}>
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="tsg-card tone-warn">
              <div className="tsg-card-kicker amber">When NOT to Use (Avoid Over-Engineering)</div>
              <ul className="tsg-warn-list">
                {guide.theory.whenNotToUse.map(item => (
                  <li key={item}>
                    <XCircle size={14} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Plain-English Data-Flow Diagram (DFD) */}
          <div className="tsg-dfd-box">
            <div className="tsg-dfd-head">
              <div>
                <div className="tsg-card-kicker sky">Interactive Learning Data-Flow Diagram (DFD)</div>
                <h3>Trace Data Step by Step — Easy for Any Human to Read</h3>
              </div>
              <div className="tsg-controls">
                <button
                  type="button"
                  className={`atp-ctrl-btn ${dfdPlaying ? 'playing' : 'primary'}`}
                  onClick={() => setDfdPlaying(v => !v)}
                >
                  {dfdPlaying ? <Pause size={14} /> : <Play size={14} />}
                  <span>{dfdPlaying ? 'Pause Flow' : 'Animate Flow'}</span>
                </button>
                <button
                  type="button"
                  className="atp-ctrl-btn"
                  aria-label="Previous flow step"
                  onClick={() => {
                    setDfdPlaying(false)
                    setDfdStepIdx(
                      prev => (prev - 1 + guide.theory.interactiveDfd.length) % guide.theory.interactiveDfd.length
                    )
                  }}
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="atp-ctrl-btn"
                  aria-label="Next flow step"
                  onClick={() => {
                    setDfdPlaying(false)
                    setDfdStepIdx(prev => (prev + 1) % guide.theory.interactiveDfd.length)
                  }}
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="tsg-dfd-flow" role="list" aria-label="Interactive data flow stages">
              {guide.theory.interactiveDfd.map((node, idx) => (
                <button
                  key={node.id}
                  type="button"
                  role="listitem"
                  className={`tsg-dfd-node ${idx === dfdStepIdx ? 'active' : idx < dfdStepIdx ? 'done' : ''}`}
                  aria-pressed={idx === dfdStepIdx}
                  onClick={() => {
                    setDfdPlaying(false)
                    setDfdStepIdx(idx)
                  }}
                >
                  <span className="tsg-dfd-badge bc-tabular">{node.stage}</span>
                  <strong>{node.actor}</strong>
                  <small>{node.plainAction}</small>
                </button>
              ))}
            </div>

            <div className="tsg-dfd-inspector" aria-live="polite">
              <div>
                <span className="tsg-card-kicker indigo">Active Data Payload ({activeDfd.stage})</span>
                <code className="tsg-payload-code">{activeDfd.sampleData}</code>
              </div>
              <div className="tsg-dfd-safety">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>
                  <strong>Safety &amp; Accuracy Gate:</strong> {activeDfd.safetyCheck}
                </span>
              </div>
            </div>
          </div>

          {/* Solving Approach Discussion + Optimization Possibilities */}
          <div className="tsg-two-col">
            <div className="tsg-card">
              <div className="tsg-card-kicker indigo">Solving Approach Discussion</div>
              <h3>How Engineers Solve This Step by Step</h3>
              <ol className="tsg-approach-list">
                {guide.theory.solvingApproach.map(s => (
                  <li key={s.step}>
                    <span className="tsg-step-num bc-tabular">{s.step}</span>
                    <div>
                      <strong>{s.title}</strong>
                      <p>{s.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="tsg-card">
              <div className="tsg-card-kicker sky">Optimization Possibilities</div>
              <h3>How to Make It Faster, Cheaper &amp; More Accurate</h3>
              <div className="tsg-opt-list">
                {guide.theory.optimizationLevers.map(opt => (
                  <div key={opt.lever} className="tsg-opt-item">
                    <div className="tsg-opt-head">
                      <strong>{opt.lever}</strong>
                      <span className="tsg-opt-gain bc-tabular">{opt.expectedGain}</span>
                    </div>
                    <p>{opt.howItHelps}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Accuracy Analysis, Expected Output & Hallucination-Safe Practices */}
          <div className="tsg-two-col">
            <div className="tsg-card">
              <div className="tsg-card-kicker sky">
                <Gauge size={13} aria-hidden="true" /> Accuracy &amp; Expected Output Analysis
              </div>
              <dl className="tsg-metric-dl">
                <div>
                  <dt>Primary Metric</dt>
                  <dd>{guide.theory.accuracyAnalysis.primaryMetric}</dd>
                </div>
                <div>
                  <dt>Ideal Target</dt>
                  <dd className="bc-tabular">{guide.theory.accuracyAnalysis.idealTarget}</dd>
                </div>
                <div>
                  <dt>Expected Output Shape</dt>
                  <dd>{guide.theory.accuracyAnalysis.expectedOutputShape}</dd>
                </div>
                <div>
                  <dt>How to Inspect Results</dt>
                  <dd>{guide.theory.accuracyAnalysis.howToInspect}</dd>
                </div>
              </dl>
              <div className="tsg-warning-strip">
                <AlertTriangle size={14} aria-hidden="true" />
                <span>{guide.theory.accuracyAnalysis.failureWarning}</span>
              </div>
            </div>

            <div className="tsg-card">
              <div className="tsg-card-kicker emerald">
                <ShieldCheck size={13} aria-hidden="true" /> Hallucination-Safe Engineering Practices
              </div>
              <div className="tsg-safety-grid">
                {guide.theory.hallucinationSafety.map(item => (
                  <div key={item.rule} className="tsg-safety-item">
                    <strong>{item.rule}</strong>
                    <p>{item.practice}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interview-Ready Summary Technique */}
          <div className="tsg-interview-strip">
            <Sparkles size={16} aria-hidden="true" />
            <div>
              <strong>Interview-Ready 4-Part Answer Technique</strong>
              <p>{guide.theory.interviewReadyTip}</p>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 2: BUILDER'S CODE-LEVEL IMPLEMENTATION & VIRTUAL PLAYGROUND
         ===================================================================== */}
      {(viewMode === 'both' || viewMode === 'code') && (
        <section
          id="tsg-section-2"
          className="tsg-panel"
          aria-label="Section 2 Builder Code Implementation and Virtual Playground"
        >
          <div className="tsg-panel-header">
            <span className="tsg-section-label emerald">
              <Code2 size={14} />
              <span>Section 2 · Builder&apos;s Step-by-Step Code Guide &amp; Virtual Playground</span>
            </span>
            <h2>Build &amp; Test {lesson.title} (NumPy, PyTorch, Hugging Face &amp; Colab)</h2>
            <p className="tsg-lead">{guide.implementation.builderOverview}</p>
          </div>

          {/* Step-by-Step Builder Notes */}
          <div className="tsg-builder-steps">
            {guide.implementation.stepByStepNotes.map(note => (
              <div key={note.stepNumber} className="tsg-builder-step">
                <div className="tsg-builder-step-top">
                  <span className="tsg-step-num bc-tabular">{note.stepNumber}</span>
                  <span className={`tsg-level-tag level-${note.level.toLowerCase()}`}>
                    {note.level}
                  </span>
                </div>
                <h3>{note.title}</h3>
                <p>{note.plainExplanation}</p>
                <div className="tsg-verify-note">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  <span>
                    <strong>Verify:</strong> {note.whatToVerify}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Step 3: Copyable Isolated Virtual Environment Setup */}
          <div className="a5-lesson-venv">
            <div className="a5-step-head-row">
              <div>
                <div className="tsg-card-kicker sky">
                  Step 3 · Isolated Virtual Environment Setup (Run Locally Without Conflicts)
                </div>
                <h3>Create Your Isolated Python Virtual Environment</h3>
              </div>
              <div className="pe-btn-row">
                <button
                  type="button"
                  className={`pe-seg-btn ${venvOsTab === 'mac' ? 'active' : ''}`}
                  onClick={() => setVenvOsTab('mac')}
                >
                  macOS / Linux
                </button>
                <button
                  type="button"
                  className={`pe-seg-btn ${venvOsTab === 'win' ? 'active' : ''}`}
                  onClick={() => setVenvOsTab('win')}
                >
                  Windows (PowerShell)
                </button>
                <button
                  type="button"
                  className="pe-copy-btn"
                  onClick={() =>
                    handleCopyCode(
                      'lesson-venv',
                      venvOsTab === 'mac'
                        ? guide.implementation.venvSetup.macLinux
                        : guide.implementation.venvSetup.windows
                    )
                  }
                >
                  {copiedId === 'lesson-venv' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedId === 'lesson-venv' ? 'Copied' : 'Copy Commands'}</span>
                </button>
              </div>
            </div>
            <pre className="pe-pre a5-venv-pre">
              <code>
                {venvOsTab === 'mac'
                  ? guide.implementation.venvSetup.macLinux
                  : guide.implementation.venvSetup.windows}
              </code>
            </pre>
            <p className="a5-venv-note">
              <Terminal size={14} aria-hidden="true" />
              <span>{guide.implementation.venvSetup.note}</span>
            </p>
          </div>

          {/* 5-Stack Runnable Code Workbench */}
          <div className="tsg-code-workbench">
            <div className="tsg-code-toolbar">
              <div
                className="tsg-code-tabs"
                role="tablist"
                aria-label="Implementation stack selector"
                onKeyDown={handleCodeTabKeyDown}
              >
                {guide.implementation.codeTabs.map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeCodeTab === tab.id}
                    className={`tsg-code-tab ${activeCodeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveCodeTab(tab.id)}
                  >
                    {tab.id === 'sql' ? <Database size={13} /> : <Terminal size={13} />}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="atp-ctrl-btn"
                onClick={() => handleCopyCode(activeCode.id, activeCode.code)}
              >
                {copiedId === activeCode.id ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedId === activeCode.id ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>

            <div className="tsg-code-summary">{activeCode.summary}</div>

            <div className="tsg-code-grid">
              <div className="tsg-code-pane">
                <div className="tsg-pane-bar">
                  <span>Runnable {activeCode.language.toUpperCase()} Snippet</span>
                  <span>{activeCode.label}</span>
                </div>
                <pre className="tsg-pre">
                  <code>{activeCode.code}</code>
                </pre>
              </div>

              <div className="tsg-output-pane">
                <div className="tsg-pane-bar">
                  <span>Expected Output</span>
                  <span>Sanity Check</span>
                </div>
                <pre className="tsg-pre output">
                  <code>{activeCode.expectedOutput}</code>
                </pre>
                <div className="tsg-day-notes">
                  <strong>Day-to-Day Work Notes</strong>
                  <ul>
                    {guide.implementation.dayToDayWorkNotes.map(n => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Accuracy & Hallucination-Safe Virtual Playground */}
          {focusSteps(lesson.id) ? (
            ['stage-5:chunking','stage-5:rag-embeddings'].includes(lesson.id)
              ? <FocusControls key={lesson.id} id={lesson.id}/>
              : <SearchControls key={lesson.id} lesson={lesson}/>
          ) : <>
          <div className="tsg-sim-box">
            <div className="tsg-dfd-head">
              <div>
                <div className="tsg-card-kicker indigo">
                  <Layers size={13} aria-hidden="true" /> Shared simulation · illustrative accuracy and risk
                </div>
                <h3>Adjust Real Engineering Controls &amp; Watch Expected Accuracy vs. Risk</h3>
              </div>
              <button
                type="button"
                className="atp-ctrl-btn"
                onClick={() => {
                  setDataQuality(85)
                  setGroundingStrictness(80)
                  setTemperature(0.2)
                  setEnableAbstention(true)
                }}
              >
                <RotateCcw size={13} />
                <span>Reset Safe Defaults</span>
              </button>
            </div>

            <div className="tsg-sim-grid">
              <div className="tsg-sim-controls">
                <label className="tsg-slider-field">
                  <div className="tsg-slider-top">
                    <span>Input Data / Retrieval Quality</span>
                    <strong className="bc-tabular">{dataQuality}%</strong>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={100}
                    step={5}
                    value={dataQuality}
                    onChange={e => setDataQuality(Number(e.target.value))}
                  />
                </label>

                <label className="tsg-slider-field">
                  <div className="tsg-slider-top">
                    <span>Grounding &amp; Schema Verification Strictness</span>
                    <strong className="bc-tabular">{groundingStrictness}%</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={groundingStrictness}
                    onChange={e => setGroundingStrictness(Number(e.target.value))}
                  />
                </label>

                <label className="tsg-slider-field">
                  <div className="tsg-slider-top">
                    <span>Decoding Temperature (Lower = More Factual)</span>
                    <strong className="bc-tabular">{temperature.toFixed(1)}</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.1}
                    value={temperature}
                    onChange={e => setTemperature(Number(e.target.value))}
                  />
                </label>

                <label className="tsg-toggle-row">
                  <input
                    type="checkbox"
                    checked={enableAbstention}
                    onChange={e => setEnableAbstention(e.target.checked)}
                  />
                  <span>
                    Enable &ldquo;I don&apos;t know&rdquo; Abstention Gate when confidence is low
                  </span>
                </label>
              </div>

              <div className="tsg-sim-readout" aria-live="polite">
                <div className={`tsg-verdict-banner tone-${simMetrics.verdict}`}>
                  {simMetrics.verdict === 'healthy' ? (
                    <CheckCircle2 size={15} aria-hidden="true" />
                  ) : (
                    <AlertTriangle size={15} aria-hidden="true" />
                  )}
                  <span>{simMetrics.verdictLabel}</span>
                </div>

                <div className="tsg-sim-kpis">
                  <div className="tsg-sim-kpi">
                    <span>Expected Accuracy</span>
                    <strong className="bc-tabular">{simMetrics.accuracy}%</strong>
                    <progress className="lcv-progress tone-optimal" value={simMetrics.accuracy} max={100} />
                  </div>
                  <div className="tsg-sim-kpi">
                    <span>Hallucination Risk</span>
                    <strong className="bc-tabular">{simMetrics.hallucinationRisk}%</strong>
                    <progress
                      className={`lcv-progress ${simMetrics.hallucinationRisk <= 5 ? 'tone-optimal' : 'tone-breaking'}`}
                      value={simMetrics.hallucinationRisk}
                      max={50}
                    />
                  </div>
                  <div className="tsg-sim-kpi">
                    <span>Safe Abstention Rate</span>
                    <strong className="bc-tabular">{simMetrics.abstentionRate}%</strong>
                    <progress className="lcv-progress tone-tradeoff" value={simMetrics.abstentionRate} max={30} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Basic -> Intermediate -> Advanced Guidelines & Curated Tutorial References */}
          <div className="tsg-two-col">
            <div className="tsg-card">
              <div className="tsg-card-kicker sky">
                <GraduationCap size={14} aria-hidden="true" /> Basic to Advanced Learning Roadmap
              </div>
              <div className="tsg-roadmap-tiers">
                <div className="tsg-tier">
                  <span className="tsg-level-tag level-basic">Basic</span>
                  <p>{guide.implementation.progressionGuidelines.basic}</p>
                </div>
                <div className="tsg-tier">
                  <span className="tsg-level-tag level-intermediate">Intermediate</span>
                  <p>{guide.implementation.progressionGuidelines.intermediate}</p>
                </div>
                <div className="tsg-tier">
                  <span className="tsg-level-tag level-advanced">Advanced</span>
                  <p>{guide.implementation.progressionGuidelines.advanced}</p>
                </div>
              </div>
            </div>

            <div className="tsg-card">
              <div className="tsg-card-kicker emerald">Best Curated Tutorials &amp; Official Docs</div>
              <ul className="tsg-ref-list">
                {guide.implementation.references.map(ref => (
                  <li key={ref.url}>
                    <a href={ref.url} target="_blank" rel="noreferrer noopener">
                      <div className="tsg-ref-top">
                        <strong>{ref.title}</strong>
                        <ExternalLink size={13} aria-hidden="true" />
                      </div>
                      <span className="tsg-ref-meta">
                        {ref.source} · {ref.level}
                      </span>
                      <p>{ref.whyRead}</p>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          </>}
        </section>
      )}
    </div>
  )
}
