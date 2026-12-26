import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bug,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  GitBranch,
  Layers,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  XCircle
} from 'lucide-react'
import {
  COMPARISON_ROWS,
  CONFIG_PARAMETERS,
  DAG_CYCLIC_QUIZ,
  DAG_CYCLIC_TERMS,
  DECISION_QUESTIONS,
  EVOLUTION_ERAS,
  FAILURE_MODES_GUIDE,
  LANGGRAPH_CODE_SECTIONS,
  REAL_WORLD_BLUEPRINTS,
  type GraphMode
} from '../data/dagVsCyclicData'
import { InlineCodeText } from './shared/InlineCodeText'
import './DagVsCyclicGuide.css'

type GuideTab =
  | 'simulator'
  | 'concepts'
  | 'origin'
  | 'code'
  | 'failures'
  | 'use-cases'
  | 'quiz'

const TABS: Array<{ id: GuideTab; label: string }> = [
  { id: 'simulator', label: '01 · Live Simulator' },
  { id: 'concepts', label: '02 · Definitions & Matrix' },
  { id: 'origin', label: '03 · Origin & Decision' },
  { id: 'use-cases', label: '04 · Real-World Cases' },
  { id: 'code', label: '05 · LangGraph Code & Config' },
  { id: 'failures', label: '06 · Failures & Debug' },
  { id: 'quiz', label: '07 · Mastery Quiz' }
]

interface SimStep {
  step: number
  node: string
  action: string
  stateNote: string
  status: 'ok' | 'warn' | 'error' | 'loop'
  tokens: number
}

interface DagVsCyclicGuideProps {
  embedded?: boolean
  onExit?: () => void
}

function SimulatorTab() {
  const [mode, setMode] = useState<GraphMode>('cyclic')
  const [injectError, setInjectError] = useState(true)
  const [simulateOscillation, setSimulateOscillation] = useState(false)
  const [hashGuard, setHashGuard] = useState(true)
  const [trimState, setTrimState] = useState(true)
  const [maxAttempts, setMaxAttempts] = useState(3)
  const [recursionLimit, setRecursionLimit] = useState(12)

  const simulation = useMemo(() => {
    const steps: SimStep[] = []
    let n = 1
    let totalTokens = 0
    let tone: 'good' | 'warn' | 'bad' = 'good'
    let outcome = ''
    let activeEdges: string[] = []

    if (mode === 'dag') {
      const add = (node: string, action: string, stateNote: string, status: SimStep['status'], tokens: number) => {
        totalTokens += tokens
        steps.push({ step: n++, node, action, stateNote, status, tokens })
      }
      add('Fetch Profile', 'Load tenant & ACL scope', 'tenant="acme", role="reader"', 'ok', 180)
      add('Embed Query', 'Vectorize question', 'dim=1536, v="emb-v3"', 'ok', 90)
      if (injectError) {
        add(
          'Search Postgres',
          'Query emitted column typo `rev` (Syntax/Schema Error)',
          'ERROR: column "rev" does not exist',
          'error',
          260
        )
        add(
          'Format JSON',
          'No backward edge allowed — pushes broken error straight to END!',
          'output={"answer":"Sorry, error"}',
          'error',
          210
        )
        tone = 'bad'
        outcome = 'DAG terminated predictably (zero loop risk), BUT pushed an unrecovered tool error straight to the user!'
      } else {
        add('Search Postgres', 'Hybrid BM25 + pgvector returned 5 docs', 'docs=5, acl_ok=True', 'ok', 280)
        add('Format JSON', 'Emit cited structured answer', 'status="ok", citations=5', 'ok', 240)
        tone = 'good'
        outcome = 'Optimal DAG run! Zero loop overhead, predictable latency (~1.1s), lowest token cost.'
      }
      activeEdges = ['a-b', 'b-c', 'c-d']
    } else {
      const isHybrid = mode === 'hybrid'
      const add = (node: string, action: string, stateNote: string, status: SimStep['status'], tokens: number) => {
        totalTokens += tokens
        steps.push({ step: n++, node, action, stateNote, status, tokens })
      }

      if (isHybrid) {
        add('Outer DAG: Auth', 'Validate tenant & ACL scope', 'tenant="acme", budget=$0.05', 'ok', 120)
        add('Outer DAG: Schema', 'Fetch compact table DDL', 'tables=["orders","skus"]', 'ok', 160)
      }

      let supersteps = isHybrid ? 2 : 0
      let rawBlobs = 0
      const seenHashes = new Set<string>()
      let resolved = false

      const capLoop = Math.max(1, maxAttempts)
      for (let attempt = 1; attempt <= capLoop; attempt++) {
        supersteps += 2
        if (supersteps > recursionLimit) {
          add(
            'Runtime Guard',
            `GraphRecursionError! Exceeded recursion_limit=${recursionLimit}`,
            'status="step_limit_reached"',
            'error',
            0
          )
          tone = 'bad'
          outcome = `Hard circuit breaker tripped at recursion_limit=${recursionLimit}. Raise limit slightly or lower MAX_ATTEMPTS.`
          resolved = true
          break
        }

        const candidate = !injectError
          ? 'SELECT sku, revenue FROM sales LIMIT 5'
          : simulateOscillation
            ? attempt % 2 === 1
              ? 'SELECT rev FROM sales'
              : 'SELECT total_rev FROM sales'
            : attempt === 1
              ? 'SELECT rev FROM sales'
              : attempt === 2
                ? 'SELECT sales_rev FROM sales'
                : 'SELECT sku, revenue FROM sales LIMIT 5'

        const hashRepeated = seenHashes.has(candidate)
        seenHashes.add(candidate)

        rawBlobs += trimState ? 0 : 1200 * attempt
        const genTokens = 240 + (trimState ? 110 : rawBlobs)

        if (hashGuard && hashRepeated) {
          add(
            'Oscillation Guard',
            `Repeated candidate hash detected: "${candidate}"`,
            `seen_hashes hit on attempt #${attempt}`,
            'warn',
            40
          )
          add(
            'Escalate Human',
            'Stopped ping-pong loop early — saved wasted retries!',
            'status="escalated_oscillation"',
            'warn',
            90
          )
          tone = 'warn'
          outcome = `Oscillation caught immediately on attempt #${attempt}! Saved remaining API credits.`
          resolved = true
          break
        }

        add(
          `Generate SQL (#${attempt})`,
          candidate,
          trimState ? 'compacted state (bounded tokens)' : `state bloat: +${rawBlobs} raw error tokens!`,
          attempt > 1 ? 'loop' : 'ok',
          genTokens
        )

        const succeeded = !injectError || (!simulateOscillation && attempt === 3)
        if (succeeded) {
          add('Execute SQL', 'Read-only Postgres returned 5 rows', 'last_error=None, rows=5', 'ok', 140)
          add(
            isHybrid ? 'Outer DAG: Format' : 'Format Answer',
            'Verified table returned cleanly',
            'status="ok"',
            'ok',
            180
          )
          tone = 'good'
          outcome = injectError
            ? `Self-corrected on attempt #${attempt}! ${trimState ? 'State stayed lean.' : 'Warning: state bloat inflated tokens!'}`
            : 'Succeeded on attempt #1 — cycle exited immediately without wasting retries.'
          resolved = true
          break
        }

        add(
          'Execute SQL',
          attempt % 2 === 1 ? 'Error: column "rev" does not exist' : 'Error: column "total_rev" does not exist',
          `attempts=${attempt}/${maxAttempts} → conditional back-edge`,
          'warn',
          trimState ? 130 : 950
        )
        activeEdges.push('c-b')
      }

      if (!resolved) {
        add(
          'Escalate Human',
          `Soft exit: attempts (${maxAttempts}) reached MAX_ATTEMPTS`,
          'status="escalated_max_attempts"',
          'warn',
          110
        )
        tone = 'warn'
        outcome = `Graceful soft exit at MAX_ATTEMPTS=${maxAttempts} BEFORE recursion_limit=${recursionLimit} crashed the app.`
      }
      activeEdges = [...activeEdges, 'a-b', 'b-c', 'c-d']
    }

    const estCost = (totalTokens / 1000) * 0.005
    return { steps, totalTokens, estCost, tone, outcome, activeEdges }
  }, [mode, injectError, simulateOscillation, hashGuard, trimState, maxAttempts, recursionLimit])

  return (
    <div className="dvc-section">
      <div className="dvc-card">
        <div className="dvc-card-head">
          <div>
            <span className="dvc-kicker">Interactive Execution Lab</span>
            <h3>Compare DAG vs. Cyclic Graph vs. Hybrid Live</h3>
          </div>
          <div className="dvc-mode-switch" role="tablist" aria-label="Execution graph architecture">
            {(['dag', 'cyclic', 'hybrid'] as GraphMode[]).map(m => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                className={mode === m ? 'active' : ''}
                onClick={() => setMode(m)}
              >
                {m === 'dag' ? 'Pure DAG' : m === 'cyclic' ? 'Cyclic Graph' : 'Hybrid (Best)'}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="dvc-controls">
          <label className="dvc-toggle">
            <input type="checkbox" checked={injectError} onChange={e => setInjectError(e.target.checked)} />
            <span>Inject SQL Typo Error (<code className="inline-code-chip">rev</code> ≠ <code className="inline-code-chip">revenue</code>)</span>
          </label>
          <label className="dvc-toggle is-warn">
            <input
              type="checkbox"
              disabled={mode === 'dag'}
              checked={simulateOscillation}
              onChange={e => setSimulateOscillation(e.target.checked)}
            />
            Simulate Oscillation (A → B → A)
          </label>
          <label className="dvc-toggle is-good">
            <input type="checkbox" disabled={mode === 'dag'} checked={hashGuard} onChange={e => setHashGuard(e.target.checked)} />
            Hash Oscillation Guard
          </label>
          <label className="dvc-toggle is-good">
            <input type="checkbox" disabled={mode === 'dag'} checked={trimState} onChange={e => setTrimState(e.target.checked)} />
            <span>State Compaction (<code className="inline-code-chip">trim_messages</code>)</span>
          </label>
          <label className="dvc-slider">
            <span>MAX_ATTEMPTS: <strong>{maxAttempts}</strong></span>
            <input
              type="range"
              min={1}
              max={6}
              disabled={mode === 'dag'}
              value={maxAttempts}
              onChange={e => setMaxAttempts(Number(e.target.value))}
            />
          </label>
          <label className="dvc-slider">
            <span>recursion_limit: <strong>{recursionLimit}</strong></span>
            <input
              type="range"
              min={3}
              max={20}
              disabled={mode === 'dag'}
              value={recursionLimit}
              onChange={e => setRecursionLimit(Number(e.target.value))}
            />
          </label>
        </div>

        {/* Animated SVG Topology Diagram */}
        <div className="dvc-svg-box">
          <svg viewBox="0 0 820 220" className="dvc-svg" role="img" aria-label={`${mode} execution flow diagram`}>
            <defs>
              <marker id="dvc-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8" />
              </marker>
              <marker id="dvc-arr-loop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" />
              </marker>
            </defs>

            {mode === 'hybrid' && (
              <rect
                x="212"
                y="22"
                width="396"
                height="176"
                rx="16"
                fill="rgba(245,158,11,0.06)"
                stroke="#f59e0b"
                strokeDasharray="6 4"
                strokeWidth="1.5"
              />
            )}
            {mode === 'hybrid' && (
              <text x="410" y="42" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="JetBrains Mono, monospace">
                INNER BOUNDED CYCLIC SUB-GRAPH (MAX_ATTEMPTS={maxAttempts})
              </text>
            )}

            {/* Forward edges */}
            <path d="M 180 102 L 240 102" stroke="#38bdf8" strokeWidth="2.4" markerEnd="url(#dvc-arr)" />
            <path d="M 390 102 L 430 102" stroke="#38bdf8" strokeWidth="2.4" markerEnd="url(#dvc-arr)" />
            <path d="M 580 102 L 640 102" stroke="#38bdf8" strokeWidth="2.4" markerEnd="url(#dvc-arr)" />

            {/* Moving dot on forward */}
            <circle r="5" fill="#38bdf8">
              <animateMotion dur="2.2s" repeatCount="indefinite" path="M 110 102 L 710 102" />
            </circle>

            {/* Backward loop edge (ONLY for cyclic / hybrid) */}
            {mode !== 'dag' && (
              <>
                <path
                  d="M 505 138 Q 410 198 315 138"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                  markerEnd="url(#dvc-arr-loop)"
                />
                <text x="410" y="182" textAnchor="middle" fill="#fde68a" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                  Error? retry &amp; compact (limit={recursionLimit})
                </text>
                {injectError && (
                  <circle r="5" fill="#f59e0b">
                    <animateMotion dur="1.7s" repeatCount="indefinite" path="M 505 138 Q 410 198 315 138" />
                  </circle>
                )}
              </>
            )}

            {/* Nodes */}
            {[
              { x: 40, label: mode === 'dag' ? 'Fetch Profile' : mode === 'hybrid' ? 'Outer: Auth/DDL' : 'User Question', sub: mode === 'hybrid' ? 'Deterministic' : 'Entry' },
              { x: 240, label: mode === 'dag' ? 'Embed Query' : 'Generate SQL', sub: mode === 'dag' ? 'One-way' : 'LLM Node' },
              { x: 430, label: mode === 'dag' ? 'Search Postgres' : 'Execute SQL', sub: mode === 'dag' ? 'No retry loop' : 'Read-Only Tool' },
              { x: 640, label: mode === 'dag' ? 'Format JSON' : 'Answer / Escalate', sub: 'END' }
            ].map((node, i) => (
              <g key={i} transform={`translate(${node.x}, 68)`}>
                <rect width="146" height="68" rx="12" fill="#0f172a" stroke={i === 2 && injectError ? '#f59e0b' : '#38bdf8'} strokeWidth="1.8" />
                <text x="73" y="30" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">{node.label}</text>
                <text x="73" y="50" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">{node.sub}</text>
              </g>
            ))}
          </svg>
        </div>

        {/* Verdict & Live Metrics */}
        <div className={`dvc-verdict tone-${simulation.tone}`} role="status">
          <div>
            {simulation.tone === 'good' && <CheckCircle2 size={20} />}
            {simulation.tone === 'warn' && <AlertTriangle size={20} />}
            {simulation.tone === 'bad' && <XCircle size={20} />}
          </div>
          <p>{simulation.outcome}</p>
          <div className="dvc-verdict-stats">
            <span>{simulation.steps.length} steps</span>
            <span>{simulation.totalTokens.toLocaleString()} tok</span>
            <span>${simulation.estCost.toFixed(4)}</span>
          </div>
        </div>

        {/* Execution Trace */}
        <ol className="dvc-trace">
          {simulation.steps.map(s => (
            <li key={s.step} className={`st-${s.status}`}>
              <span className="dvc-tr-num">#{s.step}</span>
              <strong>{s.node}</strong>
              <span className="dvc-tr-act">{s.action}</span>
              <code>{s.stateNote}</code>
              <small>{s.tokens} tok</small>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function ConceptsAndMatrixTab() {
  const [cat, setCat] = useState<string>('All')
  const categories = ['All', 'Core Graph', 'Control & Safety', 'Architecture', 'Failure Mode']
  const filtered = cat === 'All' ? DAG_CYCLIC_TERMS : DAG_CYCLIC_TERMS.filter(t => t.category === cat)

  return (
    <div className="dvc-section">
      {/* Side-by-Side Comparison Matrix */}
      <div className="dvc-card">
        <span className="dvc-kicker">At a Glance</span>
        <h3>DAG vs. Cyclic Graph vs. Hybrid Architecture</h3>
        <div className="dvc-table-wrap">
          <table className="dvc-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th>DAG (LCEL / Airflow)</th>
                <th>Cyclic Graph (LangGraph)</th>
                <th>Hybrid (Production Standard)</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map(r => (
                <tr key={r.feature}>
                  <td><strong>{r.feature}</strong><small className="dvc-cell-note"><InlineCodeText text={r.engineeringNote} /></small></td>
                  <td><InlineCodeText text={r.dag} /></td>
                  <td><InlineCodeText text={r.cyclic} /></td>
                  <td className="is-hybrid-col"><InlineCodeText text={r.hybrid} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Dictionary */}
      <div className="dvc-card">
        <div className="dvc-card-head">
          <div>
            <span className="dvc-kicker">Word-Level Accurate Definitions</span>
            <h3>Complete Glossary: What · When · How · Output · Origin</h3>
          </div>
          <div className="dvc-chip-bar">
            {categories.map(c => (
              <button
                key={c}
                type="button"
                className={cat === c ? 'active' : ''}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="dvc-terms-grid">
          {filtered.map(item => (
            <article key={item.term} className="dvc-term-card">
              <div className="dvc-term-head">
                <h4>{item.term}</h4>
                <span className="dvc-pill">{item.category}</span>
              </div>
              <p className="dvc-term-def"><InlineCodeText text={item.definition} /></p>
              <dl className="dvc-dl">
                <div><dt>What</dt><dd><InlineCodeText text={item.what} /></dd></div>
                <div><dt>When to use</dt><dd><InlineCodeText text={item.whenToUse} /></dd></div>
                <div><dt>How it works</dt><dd><InlineCodeText text={item.howItWorks} /></dd></div>
                <div><dt>Output</dt><dd><InlineCodeText text={item.output} /></dd></div>
                <div><dt>Analogy</dt><dd><InlineCodeText text={item.analogy} /></dd></div>
                <div><dt>Why it was made (Origin)</dt><dd><InlineCodeText text={item.originReason} /></dd></div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

function OriginAndDecisionTab() {
  const [answers, setAnswers] = useState<Record<string, boolean>>({
    'q-det': false,
    'q-ext': true,
    'q-sla': true,
    'q-crit': true,
    'q-state': true
  })

  const recommendation = useMemo(() => {
    const scores: Record<GraphMode, number> = { dag: 0, cyclic: 0, hybrid: 0 }
    for (const q of DECISION_QUESTIONS) {
      if (answers[q.id]) scores[q.yesPointsTo] += 1
      else if (q.id === 'q-ext') scores.dag += 2
    }
    if (answers['q-det'] && !answers['q-ext']) {
      return { mode: 'dag' as GraphMode, title: 'Choose a Pure DAG', reason: 'Your steps are deterministic and do not face uncertain external tool errors — cycles would only add latency and token cost.' }
    }
    if (answers['q-ext'] && (answers['q-sla'] || answers['q-state'] || answers['q-det'])) {
      return { mode: 'hybrid' as GraphMode, title: 'Choose Hybrid (Outer DAG + Bounded Inner Cycles)', reason: 'Wrap your deterministic skeleton in a DAG while confining capped self-correction loops (MAX_ATTEMPTS=2–3) strictly to the error-prone step.' }
    }
    if (answers['q-ext'] && answers['q-crit']) {
      return { mode: 'cyclic' as GraphMode, title: 'Choose a Bounded Cyclic State Machine', reason: 'You have uncertain tool feedback AND an objective verifier — pair LangGraph cycles with `MAX_ATTEMPTS`, `recursion_limit`, and hash oscillation checks.' }
    }
    return { mode: 'dag' as GraphMode, title: 'Start with a DAG + Validation', reason: 'Without an objective verifier, start deterministic and log real error traces before introducing runtime cycles.' }
  }, [answers])

  return (
    <div className="dvc-section">
      {/* Before -> After Evolution Timeline */}
      <div className="dvc-card">
        <span className="dvc-kicker">Origin Story · Before vs. After</span>
        <h3>Why Cyclic Graphs &amp; Hybrid Architectures Were Invented</h3>
        <div className="dvc-timeline">
          {EVOLUTION_ERAS.map(era => (
            <article key={era.era} className="dvc-era-card">
              <div className="dvc-era-top">
                <span className="dvc-pill">{era.era} · {era.years}</span>
                <code>{era.tools}</code>
              </div>
              <h4>{era.title}</h4>
              <div className="dvc-ba-grid">
                <div className="dvc-ba is-before">
                  <strong>Before (Pain Point)</strong>
                  <p><InlineCodeText text={era.beforeProblem} /></p>
                </div>
                <div className="dvc-ba is-built">
                  <strong>What Was Built</strong>
                  <p><InlineCodeText text={era.whatWasBuilt} /></p>
                </div>
                <div className="dvc-ba is-after">
                  <strong>After (Improvement)</strong>
                  <p><InlineCodeText text={era.improvementAfter} /></p>
                </div>
                <div className="dvc-ba is-limit">
                  <strong>Remaining Limit</strong>
                  <p><InlineCodeText text={era.remainingLimit} /></p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Interactive Pre-Design Decision Checklist */}
      <div className="dvc-card">
        <div className="dvc-card-head">
          <div>
            <span className="dvc-kicker"><Sliders size={12} /> What to Know Before Thinking</span>
            <h3>5-Question Architecture Decision Wizard</h3>
          </div>
          <span className={`dvc-rec-badge mode-${recommendation.mode}`}>{recommendation.title}</span>
        </div>

        <div className="dvc-checklist">
          {DECISION_QUESTIONS.map(q => (
            <label key={q.id} className="dvc-q-row">
              <input
                type="checkbox"
                checked={Boolean(answers[q.id])}
                onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.checked }))}
              />
              <div>
                <strong><InlineCodeText text={q.question} /></strong>
                <small><InlineCodeText text={q.whyItMatters} /></small>
              </div>
            </label>
          ))}
        </div>

        <div className={`dvc-verdict tone-${recommendation.mode === 'hybrid' ? 'good' : 'warn'}`} style={{ marginTop: 14 }}>
          <Sparkles size={18} />
          <p><strong>Recommendation: {recommendation.title}.</strong> <InlineCodeText text={recommendation.reason} /></p>
        </div>
      </div>
    </div>
  )
}

function UseCasesTab() {
  return (
    <div className="dvc-section">
      <div className="dvc-card">
        <span className="dvc-kicker">Production Correlations</span>
        <h3>Real-World Blueprints: Before → After → Config → Measured Outcome</h3>
        <div className="dvc-cases-grid">
          {REAL_WORLD_BLUEPRINTS.map(bp => (
            <article key={bp.id} className="dvc-case-card">
              <div className="dvc-case-head">
                <span className="dvc-pill">{bp.domain}</span>
                <span className={`dvc-mode-tag mode-${bp.architecture}`}>{bp.architecture.toUpperCase()}</span>
              </div>
              <h4>{bp.title}</h4>
              <div className="dvc-case-block is-before">
                <strong>Before (Broken)</strong>
                <p><InlineCodeText text={bp.beforeBroken} /></p>
              </div>
              <div className="dvc-case-block is-after">
                <strong>After (Architecture)</strong>
                <p><InlineCodeText text={bp.afterSolution} /></p>
              </div>
              <div className="dvc-flow-pills">
                {bp.flowSteps.map((st, idx) => (
                  <span key={st}>{st}{idx < bp.flowSteps.length - 1 && <ArrowRight size={11} />}</span>
                ))}
              </div>
              <code className="dvc-cfg-line">{bp.keyConfig}</code>
              <p className="dvc-outcome"><strong>Outcome:</strong> <InlineCodeText text={bp.measuredOutcome} /></p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

function CodeTab() {
  const [selected, setSelected] = useState(0)
  const [copied, setCopied] = useState(false)
  const active = LANGGRAPH_CODE_SECTIONS[selected]

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(LANGGRAPH_CODE_SECTIONS.map(s => s.code).join('\n\n'))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="dvc-section">
      <div className="dvc-card">
        <div className="dvc-card-head">
          <div>
            <span className="dvc-kicker"><Code2 size={12} /> Executable Reference</span>
            <h3>Production LangGraph Cyclic Sub-Graph (Python)</h3>
          </div>
          <button type="button" className="dvc-btn" onClick={copyAll}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied Python' : 'Copy Full Script'}
          </button>
        </div>

        <div className="dvc-code-layout">
          <div className="dvc-code-list">
            {LANGGRAPH_CODE_SECTIONS.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                className={idx === selected ? 'active' : ''}
                onClick={() => setSelected(idx)}
              >
                <strong>{sec.title}</strong>
                <small><InlineCodeText text={sec.configNote} /></small>
              </button>
            ))}
          </div>
          <div className="dvc-code-viewer">
            <div className="dvc-code-bar">
              <span>{active.title}</span>
              <span>Python · LangGraph</span>
            </div>
            <pre><code>{active.code}</code></pre>
            <div className="dvc-why-box">
              <strong>Why this matters:</strong> <InlineCodeText text={active.whyItMatters} />
            </div>
          </div>
        </div>
      </div>

      {/* Config Tuning Table */}
      <div className="dvc-card">
        <span className="dvc-kicker">Code-Level Configuration Reference</span>
        <h3>Safety &amp; Budget Tuning Matrix</h3>
        <div className="dvc-table-wrap">
          <table className="dvc-table">
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Scope</th>
                <th>Recommended Production Value</th>
                <th>If Too Low</th>
                <th>If Too High</th>
              </tr>
            </thead>
            <tbody>
              {CONFIG_PARAMETERS.map(cp => (
                <tr key={cp.parameter}>
                  <td><code>{cp.parameter}</code></td>
                  <td><InlineCodeText text={cp.scope} /></td>
                  <td><InlineCodeText text={cp.recommended} /></td>
                  <td><InlineCodeText text={cp.tooLowRisk} /></td>
                  <td><InlineCodeText text={cp.tooHighRisk} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function FailuresTab() {
  return (
    <div className="dvc-section">
      <div className="dvc-card">
        <span className="dvc-kicker"><Bug size={12} /> Debug Playbook</span>
        <h3>6 Common Cyclic Agent Failure Modes &amp; How to Fix Them</h3>
        <div className="dvc-failures-grid">
          {FAILURE_MODES_GUIDE.map(f => (
            <article key={f.id} className="dvc-fail-card">
              <div className="dvc-term-head">
                <h4>{f.name}</h4>
                <span className={`dvc-sev sev-${f.severity.toLowerCase()}`}>{f.severity}</span>
              </div>
              <dl className="dvc-dl">
                <div><dt>Root Cause (Origin)</dt><dd><InlineCodeText text={f.originCause} /></dd></div>
                <div><dt>Symptom</dt><dd><InlineCodeText text={f.symptom} /></dd></div>
                <div><dt>Detection Signal</dt><dd><InlineCodeText text={f.detectionSignal} /></dd></div>
                <div><dt>Fix Strategy</dt><dd><InlineCodeText text={f.fixSummary} /></dd></div>
              </dl>
              <pre className="dvc-fix-code"><code>{f.fixCode}</code></pre>
              <p className="dvc-reg-test"><strong>Regression Test:</strong> <InlineCodeText text={f.regressionTest} /></p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

function QuizTab() {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [checked, setChecked] = useState(false)
  const score = DAG_CYCLIC_QUIZ.filter(q => answers[q.id] === q.correctIndex).length

  return (
    <div className="dvc-section">
      <div className="dvc-card">
        <div className="dvc-card-head">
          <div>
            <span className="dvc-kicker"><ShieldCheck size={12} /> Interview Readiness</span>
            <h3>DAG vs. Cyclic Graphs Mastery Quiz</h3>
          </div>
          {checked && (
            <span className="dvc-pill">Score: {score} / {DAG_CYCLIC_QUIZ.length}</span>
          )}
        </div>
        <div className="dvc-quiz-list">
          {DAG_CYCLIC_QUIZ.map((q, idx) => (
            <article key={q.id} className="dvc-quiz-card">
              <h4>{idx + 1}. <InlineCodeText text={q.question} /></h4>
              <div className="dvc-quiz-opts">
                {q.options.map((opt, oi) => {
                  const chosen = answers[q.id] === oi
                  const cls = checked
                    ? oi === q.correctIndex
                      ? 'is-ok'
                      : chosen
                        ? 'is-bad'
                        : ''
                    : chosen
                      ? 'is-sel'
                      : ''
                  return (
                    <label key={oi} className={cls}>
                      <input
                        type="radio"
                        name={q.id}
                        checked={chosen}
                        onChange={() => {
                          setAnswers(prev => ({ ...prev, [q.id]: oi }))
                          setChecked(false)
                        }}
                      />
                      <span><InlineCodeText text={opt} /></span>
                    </label>
                  )
                })}
              </div>
              {checked && (
                <p className={`dvc-quiz-exp ${answers[q.id] === q.correctIndex ? 'ok' : 'bad'}`}>
                  {answers[q.id] === q.correctIndex ? 'Correct! ' : 'Not quite. '}
                  <InlineCodeText text={q.explanation} />
                </p>
              )}
            </article>
          ))}
        </div>
        <div className="dvc-actions-row">
          <button
            type="button"
            className="dvc-btn is-primary"
            disabled={Object.keys(answers).length < DAG_CYCLIC_QUIZ.length}
            onClick={() => setChecked(true)}
          >
            <Play size={14} /> Check Answers
          </button>
          <button
            type="button"
            className="dvc-btn"
            onClick={() => {
              setAnswers({})
              setChecked(false)
            }}
          >
            <RotateCcw size={14} /> Reset Quiz
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DagVsCyclicGuide({ embedded = false, onExit }: DagVsCyclicGuideProps) {
  const [tab, setTab] = useState<GuideTab>('simulator')

  return (
    <div className={`dvc-shell ${embedded ? 'is-embedded' : 'is-standalone'}`}>
      <header className="dvc-header">
        <div className="dvc-header-top">
          <div>
            <span className="dvc-kicker">
              <GitBranch size={13} /> Complete Architecture Guide · Theory · Code · Debug · Simulator
            </span>
            <h2>DAGs vs. Cyclic Graphs (State Machines)</h2>
            <p>
              One-way deterministic assembly lines (Airflow, early LCEL) vs. bounded self-correcting loops
              (LangGraph <code className="inline-code-chip">recursion_limit</code>, oscillation hashing, state compaction) — and how production
              engineers combine both in <strong>Hybrid Architectures</strong>.
            </p>
          </div>
          {!embedded && (
            <button
              type="button"
              className="dvc-btn"
              onClick={() => {
                if (onExit) onExit()
                else window.location.href = window.location.pathname
              }}
            >
              <ArrowLeft size={14} /> Back to Academy
            </button>
          )}
        </div>

        <nav className="dvc-tabs" role="tablist" aria-label="DAG vs Cyclic guide sections">
          {TABS.map(t => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={tab === t.id ? 'active' : ''}
              onClick={() => setTab(t.id)}
            >
              {t.id === 'simulator' && <RefreshCw size={13} />}
              {t.id === 'concepts' && <BookOpen size={13} />}
              {t.id === 'origin' && <Layers size={13} />}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <div className="dvc-body">
        {tab === 'simulator' && <SimulatorTab />}
        {tab === 'concepts' && <ConceptsAndMatrixTab />}
        {tab === 'origin' && <OriginAndDecisionTab />}
        {tab === 'use-cases' && <UseCasesTab />}
        {tab === 'code' && <CodeTab />}
        {tab === 'failures' && <FailuresTab />}
        {tab === 'quiz' && <QuizTab />}
      </div>
    </div>
  )
}
