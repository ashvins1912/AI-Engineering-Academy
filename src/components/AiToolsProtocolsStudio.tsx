import KnowledgeTransfer from './KnowledgeTransfer'
import { InlineCodeText } from './shared/InlineCodeText'
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Cpu,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Table2,
  Terminal,
  Wrench,
  Zap
} from 'lucide-react'
import {
  AI_TOOLS_PROTOCOLS,
  PROTOCOL_BOUNDARY_MATRIX,
  type AiToolProtocolSpec
} from '../data/aiToolsProtocolsData'
import AtlasDiagramCard from './AtlasDiagramCard'
import LiveCodeVisualizerPlayground from './LiveCodeVisualizerPlayground'
import TokenStreamTypewriter from './TokenStreamTypewriter'

function buildDefaultSimValues(spec: AiToolProtocolSpec): Record<string, number | boolean> {
  const out: Record<string, number | boolean> = {}
  for (const ctrl of spec.simControls) {
    out[ctrl.id] = ctrl.defaultValue
  }
  return out
}

const HEALTH_LABEL: Record<'optimal' | 'tradeoff' | 'breaking', string> = {
  optimal: 'PRODUCTION HEALTHY',
  tradeoff: 'TRADE-OFF / WATCH',
  breaking: 'FAILURE MODE DETECTED'
}

interface AiToolsProtocolsStudioProps {
  onLaunchVirtualLab?: () => void
}

export default function AiToolsProtocolsStudio({
  onLaunchVirtualLab
}: AiToolsProtocolsStudioProps) {
  const [activeId, setActiveId] = useState<AiToolProtocolSpec['id']>('rag')
  const [showMatrix, setShowMatrix] = useState(true)
  const [dfdStepIdx, setDfdStepIdx] = useState(0)
  const [isPlayingDfd, setIsPlayingDfd] = useState(false)
  const [simValues, setSimValues] = useState<Record<string, number | boolean>>(() =>
    buildDefaultSimValues(AI_TOOLS_PROTOCOLS[0])
  )

  const active = useMemo(
    () => AI_TOOLS_PROTOCOLS.find(item => item.id === activeId) ?? AI_TOOLS_PROTOCOLS[0],
    [activeId]
  )

  const activeIndex = useMemo(
    () => Math.max(0, AI_TOOLS_PROTOCOLS.findIndex(item => item.id === active.id)),
    [active.id]
  )

  // Reset interactive DFD & simulator parameters whenever the learner switches protocol/tool
  useEffect(() => {
    setDfdStepIdx(0)
    setIsPlayingDfd(false)
    setSimValues(buildDefaultSimValues(active))
  }, [active])

  // Auto-advance packet tracer when Play is active
  useEffect(() => {
    if (!isPlayingDfd) return
    const timer = window.setInterval(() => {
      setDfdStepIdx(prev => (prev + 1) % active.dfdSteps.length)
    }, 2400)
    return () => window.clearInterval(timer)
  }, [isPlayingDfd, active.dfdSteps.length])

  const currentDfdStep = active.dfdSteps[dfdStepIdx] ?? active.dfdSteps[0]

  const totalDfdLatencyMs = useMemo(
    () => active.dfdSteps.reduce((sum, s) => sum + s.latencyMs, 0),
    [active.dfdSteps]
  )

  const cumulativeLatencyMs = useMemo(
    () => active.dfdSteps.slice(0, dfdStepIdx + 1).reduce((sum, s) => sum + s.latencyMs, 0),
    [active.dfdSteps, dfdStepIdx]
  )

  const simResult = useMemo(() => active.runSim(simValues), [active, simValues])

  const simStreamKey = useMemo(
    () => `${active.id}:${JSON.stringify(simValues)}`,
    [active.id, simValues]
  )

  const handleSelectProtocol = (id: AiToolProtocolSpec['id']) => {
    setActiveId(id)
  }

  const updateSimControl = (id: string, value: number | boolean) => {
    setSimValues(prev => ({ ...prev, [id]: value }))
  }

  const resetSim = () => {
    setSimValues(buildDefaultSimValues(active))
  }

  return (
    <div className="atp-studio">
      {/* Studio Top Header */}
      <header className="atp-header">
        <div className="atp-header-copy">
          <div className="atp-kicker">
            <Cpu size={14} />
            <span>AI STACK, PROTOCOLS &amp; PRODUCTION TOOLING STUDIO · 8 INTERACTIVE SYSTEMS</span>
          </div>
          <h2>RAG, MCP, ACP, A2A &amp; Production AI Tools — Architecture to Live Code</h2>
          <p>
            Master how modern AI systems connect models to private knowledge, external tools, code
            editors, peer agents, guardrails, semantic caches, and telemetry. Every system includes
            an animated internal data-flow tracer, live interactive simulator, step-by-step build
            blueprint, runnable sandbox, and battle-tested failure modes.
          </p>
        </div>

        <div className="atp-header-actions">
          <button
            type="button"
            className={`atp-action-btn ${showMatrix ? 'active' : ''}`}
            onClick={() => setShowMatrix(v => !v)}
          >
            <Table2 size={15} />
            <span>{showMatrix ? 'Hide Boundary Matrix' : 'Compare All 8 Boundaries'}</span>
          </button>
          {onLaunchVirtualLab && (
            <button
              type="button"
              className="atp-action-btn primary"
              onClick={onLaunchVirtualLab}
            >
              <span>Open Full Virtual Lab</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </header>

      {/* Protocol & Tool Architectural Boundary Matrix */}
      {showMatrix && (
        <section className="atp-matrix-card" aria-label="AI protocol and tool architectural boundary matrix">
          <div className="atp-matrix-head">
            <div>
              <span className="atp-eyebrow indigo">ARCHITECTURAL BOUNDARIES AT A GLANCE</span>
              <h3>Which Protocol or AI Tool Solves Which Boundary?</h3>
            </div>
            <span className="atp-matrix-hint">Click any row to inspect its architecture, DFD, simulator &amp; live code</span>
          </div>

          <div className="atp-table-scroll">
            <table className="atp-matrix-table">
              <thead>
                <tr>
                  <th>System / Protocol</th>
                  <th>Connection Boundary</th>
                  <th>Wire Transport</th>
                  <th>Primary Engineering Purpose</th>
                  <th>Auth &amp; Policy Owner</th>
                </tr>
              </thead>
              <tbody>
                {PROTOCOL_BOUNDARY_MATRIX.map((row, idx) => {
                  const targetSpec = AI_TOOLS_PROTOCOLS[idx]
                  const isCurrent = targetSpec?.id === active.id
                  return (
                    <tr
                      key={row.system}
                      className={isCurrent ? 'is-active-row' : ''}
                      onClick={() => targetSpec && handleSelectProtocol(targetSpec.id)}
                    >
                      <td>
                        <button
                          type="button"
                          className="atp-row-trigger"
                          onClick={e => {
                            e.stopPropagation()
                            if (targetSpec) handleSelectProtocol(targetSpec.id)
                          }}
                        >
                          <span className="atp-row-num bc-tabular">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <strong>{row.system}</strong>
                        </button>
                      </td>
                      <td className="atp-mono-cell">{row.boundary}</td>
                      <td className="atp-mono-cell muted">{row.transport}</td>
                      <td>{row.primaryPurpose}</td>
                      <td className="atp-auth-cell">{row.authOwner}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Horizontal 8-System Selector Rail */}
      <nav className="atp-selector-rail" aria-label="Select an AI tool or protocol">
        {AI_TOOLS_PROTOCOLS.map((item, idx) => {
          const isSelected = item.id === active.id
          return (
            <button
              key={item.id}
              type="button"
              className={`atp-selector-btn ${isSelected ? 'active' : ''}`}
              aria-pressed={isSelected}
              onClick={() => handleSelectProtocol(item.id)}
            >
              <span className="atp-selector-num bc-tabular">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="atp-selector-copy">
                <strong>{item.shortLabel}</strong>
                <small>{item.category}</small>
              </span>
            </button>
          )
        })}
      </nav>

      {/* Active Protocol / Tool Workspace */}
      <article className="atp-workspace" aria-live="polite">
        {/* SECTION 1: Architecture Mental Model, Scale Anchor, Scope, Features, How It Helps & How to Use */}
        <section className="atp-card atp-hero-card">
          <div className="atp-hero-top">
            <div>
              <div className="atp-badge-row">
                <span className="atp-badge sky bc-tabular">
                  SYSTEM {String(activeIndex + 1).padStart(2, '0')} / {String(AI_TOOLS_PROTOCOLS.length).padStart(2, '0')}
                </span>
                <span className="atp-badge indigo">{active.category}</span>
              </div>
              <h3>{active.title}</h3>
              <p className="atp-tagline">{active.tagline}</p>
            </div>

            <div className="atp-quick-jump" aria-label="Jump to section">
              <a href="#atp-dfd-section">01. Live DFD</a>
              <a href="#atp-sim-section">02. Simulator</a>
              <a href="#atp-impl-section">03. Build Steps</a>
              <a href="#atp-code-section">04. Live Code</a>
              <a href="#atp-problems-section">05. Trade-offs</a>
            </div>
          </div>

          <details className="kt-studio-disclosure"><summary>Topic game and independent practice — {active.shortLabel}</summary><KnowledgeTransfer key={'protocol-studio:'+active.id} lessonId={'protocol-studio:'+active.id} title={active.title} studio={{overview:active.mentalModel,trace:active.dfdSteps.map(s=>s.title).join(' → '),practice:active.implementationSteps.map(s=>s.title).join(' → '),risk:active.problemsMayFace.map(p=>p.problem+' — '+p.mitigation).join('; '),goal:active.architecturalRule+' Scope: '+active.scopeBoundary.covers+' Outside scope: '+active.scopeBoundary.outOfScope}}/></details>
          <div className="atp-mental-model">
            <span className="atp-eyebrow sky">MENTAL MODEL &amp; ARCHITECTURAL ANCHOR</span>
            <p>{active.mentalModel}</p>
          </div>

          <div className="atp-scale-strip" aria-label="Production scale numbers">
            {active.scaleAnchor.map(metric => (
              <div key={metric} className="atp-scale-chip bc-tabular">
                <Zap size={13} />
                <span>{metric}</span>
              </div>
            ))}
          </div>

          <div className="atp-scope-grid">
            <div className="atp-scope-box covers">
              <span className="atp-scope-title">
                <CheckCircle2 size={14} />
                <span>What This Layer Covers</span>
              </span>
              <p>{active.scopeBoundary.covers}</p>
            </div>
            <div className="atp-scope-box out">
              <span className="atp-scope-title">
                <Compass size={14} />
                <span>Out of Scope (Handled Elsewhere)</span>
              </span>
              <p>{active.scopeBoundary.outOfScope}</p>
            </div>
          </div>

          <div className="atp-subsection">
            <span className="atp-eyebrow indigo">CORE PRODUCTION FEATURES</span>
            <div className="atp-feature-grid">
              {active.features.map(feat => (
                <div key={feat.title} className="atp-feature-item">
                  <h4>{feat.title}</h4>
                  <p>{feat.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="atp-two-col">
            <div className="atp-list-panel emerald">
              <h4>
                <Layers size={15} />
                <span>How It Helps Production Teams</span>
              </h4>
              <ul>
                {active.howItHelps.map(point => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>

            <div className="atp-list-panel sky">
              <h4>
                <Wrench size={15} />
                <span>How to Use &amp; Wire It In</span>
              </h4>
              <ol>
                {active.howToUse.map(point => (
                  <li key={point}>{point}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* SECTION 2: Interactive Animated Architecture & Data Flow Inside (DFD) */}
        <section id="atp-dfd-section" className="atp-card">
          <div className="atp-section-head">
            <div>
              <span className="atp-eyebrow sky">01 · INTERNAL ARCHITECTURE &amp; ANIMATED WIRE DATA FLOW</span>
              <h3>Step Inside {active.shortLabel}: Live Packet &amp; Wire Payload Tracer</h3>
              <p>
                Press Play or click any hop to watch a live request move left-to-right across the
                architecture while inspecting the exact wire JSON payload and latency budget at each boundary.
              </p>
            </div>

            <div className="atp-dfd-controls" role="toolbar" aria-label="Data flow animation controls">
              <button
                type="button"
                className={`atp-ctrl-btn ${isPlayingDfd ? 'playing' : 'primary'}`}
                onClick={() => setIsPlayingDfd(v => !v)}
              >
                {isPlayingDfd ? <Pause size={14} /> : <Play size={14} />}
                <span>{isPlayingDfd ? 'Pause Flow' : 'Animate Flow'}</span>
              </button>
              <button
                type="button"
                className="atp-ctrl-btn"
                onClick={() => {
                  setIsPlayingDfd(false)
                  setDfdStepIdx(prev => (prev - 1 + active.dfdSteps.length) % active.dfdSteps.length)
                }}
                aria-label="Previous hop"
              >
                <ChevronLeft size={14} />
                <span>Prev</span>
              </button>
              <button
                type="button"
                className="atp-ctrl-btn"
                onClick={() => {
                  setIsPlayingDfd(false)
                  setDfdStepIdx(prev => (prev + 1) % active.dfdSteps.length)
                }}
                aria-label="Next hop"
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
              <button
                type="button"
                className="atp-ctrl-btn"
                onClick={() => {
                  setIsPlayingDfd(false)
                  setDfdStepIdx(0)
                }}
                aria-label="Reset flow"
              >
                <RotateCcw size={13} />
              </button>
            </div>
          </div>

          <AtlasDiagramCard
            figureNumber={`Fig. ${activeIndex + 1}`}
            title={`${active.shortLabel} End-to-End Internal Data Flow`}
            syntax={active.mermaidDfd}
            highlightNode={currentDfdStep.nodeId}
            nodeLabels={active.dfdNodeLabels}
            architecturalRule={active.architecturalRule}
            stageLabel={active.category}
          />

          {/* Interactive Step Rail */}
          <div className="atp-step-strip" role="tablist" aria-label="Data flow steps">
            {active.dfdSteps.map((step, idx) => {
              const isCurrent = idx === dfdStepIdx
              const isVisited = idx < dfdStepIdx
              return (
                <button
                  key={`${active.id}-step-${step.step}`}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  className={`atp-step-pill ${isCurrent ? 'active' : ''} ${isVisited ? 'visited' : ''}`}
                  onClick={() => {
                    setIsPlayingDfd(false)
                    setDfdStepIdx(idx)
                  }}
                >
                  <span className="atp-step-num bc-tabular">Hop {step.step}</span>
                  <strong>{step.title}</strong>
                  <small className="bc-tabular">{step.latencyMs} ms</small>
                </button>
              )
            })}
          </div>

          {/* Active Hop Inspector + Live Wire Payload */}
          <div className="atp-tracer-grid">
            <div className="atp-tracer-narration">
              <div className="atp-tracer-meta">
                <span className="atp-badge sky bc-tabular">
                  HOP {currentDfdStep.step} OF {active.dfdSteps.length} · NODE [{currentDfdStep.nodeId}]
                </span>
                <span className="atp-badge indigo">{currentDfdStep.actor}</span>
                <span className="atp-badge emerald bc-tabular">
                  +{currentDfdStep.latencyMs} ms (cum {cumulativeLatencyMs} / {totalDfdLatencyMs} ms)
                </span>
              </div>

              <h4>{currentDfdStep.title}</h4>

              <TokenStreamTypewriter
                text={currentDfdStep.description}
                streamKey={`${active.id}:hop:${currentDfdStep.step}`}
                label={`Live Hop ${currentDfdStep.step} Trace`}
                variant="prose"
                tokenDelayMs={16}
              />

              <div className="atp-latency-track">
                <div className="atp-latency-head bc-tabular">
                  <span>Cumulative Critical-Path Latency</span>
                  <strong>
                    {cumulativeLatencyMs} ms / {totalDfdLatencyMs} ms
                  </strong>
                </div>
                <progress
                  className="lcv-progress tone-optimal"
                  value={cumulativeLatencyMs}
                  max={Math.max(1, totalDfdLatencyMs)}
                />
              </div>
            </div>

            <div className="atp-wire-box">
              <div className="atp-wire-head">
                <span className="atp-wire-title">
                  <Terminal size={14} />
                  <span>Wire Payload at Node [{currentDfdStep.nodeId}]</span>
                </span>
                <span className="atp-wire-tag bc-tabular">application/json</span>
              </div>
              <pre>
                <code>{JSON.stringify(currentDfdStep.wirePayload, null, 2)}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* SECTION 3: Live Interactive Application Simulator Playground */}
        <section id="atp-sim-section" className="atp-card">
          <div className="atp-section-head">
            <div>
              <span className="atp-eyebrow emerald">02 · LIVE APPLICATION SIMULATOR PLAYGROUND</span>
              <h3>{active.simTitle}</h3>
              <p>{active.simSubtitle}</p>
            </div>

            <button type="button" className="atp-ctrl-btn" onClick={resetSim}>
              <RotateCcw size={13} />
              <span>Reset Defaults</span>
            </button>
          </div>

          <div className="atp-sim-layout">
            {/* Controls Column */}
            <div className="atp-sim-controls">
              <div className="atp-sim-col-label">
                <Sliders size={14} />
                <span>Live Runtime Parameters</span>
              </div>

              {active.simControls.map(ctrl => {
                const rawVal = simValues[ctrl.id] ?? ctrl.defaultValue
                if (ctrl.type === 'toggle') {
                  const checked = Boolean(rawVal)
                  return (
                    <div key={ctrl.id} className="atp-toggle-row">
                      <div className="atp-toggle-copy">
                        <span>{ctrl.label}</span>
                        <small className={`atp-toggle-state ${checked ? 'on' : 'off'}`}>
                          {checked ? 'ENABLED' : 'DISABLED'}
                        </small>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        className={`atp-switch ${checked ? 'on' : ''}`}
                        onClick={() => updateSimControl(ctrl.id, !checked)}
                      >
                        <span className="atp-switch-thumb" />
                      </button>
                    </div>
                  )
                }

                const num = typeof rawVal === 'number' ? rawVal : Number(ctrl.defaultValue)
                return (
                  <label key={ctrl.id} className="atp-slider-row">
                    <div className="atp-slider-top">
                      <span>{ctrl.label}</span>
                      <strong className="bc-tabular">
                        {num}
                        {ctrl.unit ? ` ${ctrl.unit}` : ''}
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min ?? 0}
                      max={ctrl.max ?? 100}
                      step={ctrl.step ?? 1}
                      value={num}
                      onChange={e => updateSimControl(ctrl.id, Number(e.target.value))}
                    />
                  </label>
                )
              })}
            </div>

            {/* Live Telemetry & Streamed Output Column */}
            <div className="atp-sim-output">
              <div className={`atp-health-banner tone-${simResult.health}`}>
                <div className="atp-health-top">
                  <span className="atp-health-pill bc-tabular">
                    {HEALTH_LABEL[simResult.health]}
                  </span>
                  <strong>{simResult.headline}</strong>
                </div>
                <p>{simResult.explanation}</p>
              </div>

              <div className="atp-sim-kpis">
                {simResult.kpis.map(kpi => (
                  <div key={kpi.label} className={`atp-kpi-card tone-${kpi.status}`}>
                    <span className="atp-kpi-label">{kpi.label}</span>
                    <strong className="atp-kpi-val bc-tabular">{kpi.value}</strong>
                    <small>{kpi.sub}</small>
                  </div>
                ))}
              </div>

              <div className="atp-sim-bars">
                {simResult.bars.map(bar => (
                  <div key={bar.label} className="atp-bar-row">
                    <div className="atp-bar-top">
                      <span>{bar.label}</span>
                      <strong className="bc-tabular">{bar.display}</strong>
                    </div>
                    <progress
                      className={`lcv-progress tone-${bar.tone}`}
                      value={Math.max(0, Math.min(100, bar.pct))}
                      max={100}
                    />
                  </div>
                ))}
              </div>

              <div className="atp-sim-trace">
                <TokenStreamTypewriter
                  text={simResult.liveResponseTrace}
                  streamKey={simStreamKey}
                  label="Live Application Execution Trace"
                  variant="code"
                  tokenDelayMs={14}
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Step-by-Step Implementation Blueprint */}
        <section id="atp-impl-section" className="atp-card">
          <div className="atp-section-head">
            <div>
              <span className="atp-eyebrow indigo">03 · STEP-BY-STEP PRODUCTION IMPLEMENTATION BLUEPRINT</span>
              <h3>How to Implement {active.shortLabel} in Your Own Stack</h3>
              <p>
                Follow these concrete engineering stages in order to avoid subtle security,
                latency, or state-corruption bugs when shipping to production.
              </p>
            </div>
          </div>

          <div className="atp-impl-grid">
            {active.implementationSteps.map(step => (
              <div key={step.step} className="atp-impl-card">
                <div className="atp-impl-head">
                  <span className="atp-impl-num bc-tabular">
                    STEP {String(step.step).padStart(2, '0')}
                  </span>
                  <h4>{step.title}</h4>
                </div>
                <pre className="atp-impl-hint">
                  <code>{step.codeHint}</code>
                </pre>
                <p>{step.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 5: Live Code-Level Explainer & Runnable Sandbox */}
        <section id="atp-code-section" className="atp-card">
          <div className="atp-section-head">
            <div>
              <span className="atp-eyebrow sky">04 · CODE-LEVEL WALKTHROUGH &amp; LIVE RUNNABLE SANDBOX</span>
              <h3>
                <Code2 size={18} />
                <span>Inspect Every Line, Edit Parameters &amp; Run Live Visual Output</span>
              </h3>
              <p>
                Switch presets (including failure/attack scenarios), click any code block to read
                why it matters, edit the executable code directly, and run it in an isolated sandbox
                to inspect live visual metrics, chips, bars, and streamed console output.
              </p>
            </div>
          </div>

          <LiveCodeVisualizerPlayground key={active.playground.id} spec={active.playground} />
        </section>

        {/* SECTION 6: Problems Solved vs. Problems You May Face */}
        <section id="atp-problems-section" className="atp-card">
          <div className="atp-section-head">
            <div>
              <span className="atp-eyebrow amber">05 · REAL-WORLD IMPACT VS. PRODUCTION PITFALLS</span>
              <h3>Which Problems {active.shortLabel} Solves — and Problems You May Face</h3>
              <p>
                Knowing when to adopt a pattern is half the job; knowing how it fails under load
                and how to harden it separates production engineers from prototypes.
              </p>
            </div>
          </div>

          <div className="atp-problems-grid">
            {/* Problems Solved */}
            <div className="atp-problems-col">
              <div className="atp-col-banner emerald">
                <CheckCircle2 size={16} />
                <span>Problems This Solves in Production</span>
              </div>
              <div className="atp-card-stack">
                {active.problemsSolved.map(item => (
                  <div key={item.problem} className="atp-solved-card">
                    <h4><InlineCodeText text={item.problem} /></h4>
                    <p><InlineCodeText text={item.impact} /></p>
                  </div>
                ))}
              </div>
            </div>

            {/* Problems You May Face */}
            <div className="atp-problems-col">
              <div className="atp-col-banner rose">
                <ShieldAlert size={16} />
                <span>Problems You May Face &amp; Engineering Mitigations</span>
              </div>
              <div className="atp-card-stack">
                {active.problemsMayFace.map(pitfall => (
                  <div key={pitfall.problem} className="atp-pitfall-card">
                    <div className="atp-pitfall-title">
                      <AlertTriangle size={14} />
                      <h4><InlineCodeText text={pitfall.problem} /></h4>
                    </div>
                    <div className="atp-pitfall-block symptom">
                      <span>Symptom Under Load</span>
                      <p><InlineCodeText text={pitfall.symptomUnderLoad} /></p>
                    </div>
                    <div className="atp-pitfall-block mitigation">
                      <span>Production Mitigation</span>
                      <p><InlineCodeText text={pitfall.mitigation} /></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </article>
    </div>
  )
}
