import { ReferencePanel } from '../components/ReferencePanel'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Cpu,
  Database,
  DollarSign,
  Eye,
  GitBranch,
  Layers,
  Lock,
  Network,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Timer,
  Wrench,
  XCircle,
  Zap
} from 'lucide-react'
import {
  BUILDING_BLOCKS,
  CREWAI_WALKTHROUGH,
  DOMAIN_USE_CASES,
  LANGGRAPH_WALKTHROUGH,
  MODEL_TIERS,
  MULTI_AGENT_QUIZ,
  REFUND_PRESETS,
  TOPOLOGY_PATTERNS,
  type BuildingBlockInfo,
  type DomainUseCase,
  type ModelTier,
  type OrchestrationPatternId,
  type RefundPreset
} from '../data/multiAgentLearningData'
import { getKnowledgeProfile } from '../data/aiKnowledgeLinkRegistry'
import type { PillarId } from '../data/sixPillarAiMap'
import SixPillarAiBar from './shared/SixPillarAiBar'
import './MultiAgentLearningStudio.css'

type StudioTab = 'overview' | 'patterns' | 'refund-sim' | 'playground' | 'challenges' | 'code-quiz'

interface MultiAgentLearningStudioProps {
  embedded?: boolean
  initialTab?: StudioTab
  onExit?: () => void
}

const STUDIO_TABS: Array<{ id: StudioTab; label: string; short: string }> = [
  { id: 'overview', label: '01 · Core Concepts', short: 'Concepts' },
  { id: 'patterns', label: '02 · Pattern Animator', short: 'Patterns' },
  { id: 'refund-sim', label: '03 · Refund Fraud Sim', short: 'Case Sim' },
  { id: 'playground', label: '04 · System Playground', short: 'Playground' },
  { id: 'challenges', label: '05 · Production Chaos', short: 'Failures' },
  { id: 'code-quiz', label: '06 · Code & Quiz', short: 'Code + Quiz' }
]

const buildEdgePath = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  curved = 0
): string => {
  if (curved === 0) {
    return `M ${x1} ${y1} L ${x2} ${y2}`
  }
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2 + curved
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`
}

const edgeMidpoint = (x1: number, y1: number, x2: number, y2: number, curved = 0) => ({
  x: (x1 + x2) / 2,
  y: (y1 + y2) / 2 + curved * 0.55
})

/* ============================================================================
 * TAB 1: OVERVIEW — Single vs Multi-Agent + 4 Core Building Blocks
 * ========================================================================== */
function OverviewSection({ onJump }: { onJump: (tab: StudioTab) => void }) {
  const [taskSteps, setTaskSteps] = useState(6)
  const [selectedBlockId, setSelectedBlockId] = useState<BuildingBlockInfo['id']>('agents')
  const [compareMode, setCompareMode] = useState<'side-by-side' | 'single' | 'multi'>('side-by-side')

  // Illustrative educational model showing context clutter & instruction drift
  const singleClutter = Math.min(96, Math.round(18 + taskSteps * 7.2))
  const singleConflict = Math.min(92, Math.round(14 + taskSteps * 6.8))
  const singleReliability = Math.max(24, Math.round(92 - taskSteps * 5.8))

  const multiClutter = Math.min(34, Math.round(12 + taskSteps * 1.6))
  const multiConflict = Math.min(18, Math.round(6 + taskSteps * 0.8))
  const multiReliability = Math.max(82, Math.round(97 - taskSteps * 1.1))

  const activeBlock = useMemo(
    () => BUILDING_BLOCKS.find(b => b.id === selectedBlockId) ?? BUILDING_BLOCKS[0],
    [selectedBlockId]
  )

  return (
    <div className="mas-section">
      {/* Intro Banner */}
      <div className="mas-lead-card">
        <div className="mas-lead-copy">
          <span className="mas-eyebrow">
            <Sparkles size={13} /> Mental Model
          </span>
          <h2>One overworked generalist vs. a focused team of specialists</h2>
          <p>
            A <strong>multi-agent system</strong> divides a complex problem across distinct AI workers—each
            given a tight role, isolated context window, scoped tools, and clear instructions—coordinated
            to reach a verified outcome.
          </p>
          <div className="mas-lead-actions">
            <button type="button" className="mas-btn mas-btn-primary" onClick={() => onJump('refund-sim')}>
              <Play size={14} /> Run Refund Fraud Simulator
            </button>
            <button type="button" className="mas-btn mas-btn-ghost" onClick={() => onJump('patterns')}>
              Explore 4 Orchestration Patterns <ArrowRight size={14} />
            </button>
          </div>
        </div>
        <div className="mas-pulse-mini" aria-hidden="true">
          <div className="mas-mini-hub">
            <Cpu size={20} />
            <span>Manager</span>
          </div>
          <div className="mas-mini-orbit">
            <span className="mas-orbit-dot d1"><Database size={13} /> SQL</span>
            <span className="mas-orbit-dot d2"><Eye size={13} /> Vision</span>
            <span className="mas-orbit-dot d3"><ShieldAlert size={13} /> Fraud</span>
          </div>
        </div>
      </div>

      {/* Interactive Single vs Multi Comparison */}
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker">Interactive Trade-Off Lab</span>
            <h3>Why Use Multiple Agents Instead of One?</h3>
          </div>
          <div className="mas-seg">
            {(['side-by-side', 'single', 'multi'] as const).map(m => (
              <button
                key={m}
                type="button"
                className={compareMode === m ? 'active' : ''}
                onClick={() => setCompareMode(m)}
              >
                {m === 'side-by-side' ? 'Compare' : m === 'single' ? 'Single Prompt' : 'Multi-Agent'}
              </button>
            ))}
          </div>
        </div>

        <div className="mas-slider-bar">
          <label htmlFor="mas-task-steps">
            <span>Task complexity &amp; tool steps</span>
            <strong>{taskSteps} steps</strong>
          </label>
          <input
            id="mas-task-steps"
            type="range"
            min={1}
            max={12}
            value={taskSteps}
            onChange={e => setTaskSteps(Number(e.target.value))}
          />
          <span className="mas-slider-hint">
            {taskSteps <= 3
              ? 'Simple task: a single well-prompted model is faster and cheaper!'
              : taskSteps <= 7
                ? 'Medium task: context clutter & conflicting roles start hurting single-prompt reliability.'
                : 'Complex task: specialized multi-agent isolation strongly outperforms a monolithic prompt.'}
          </span>
        </div>

        <div className={`mas-compare-grid mode-${compareMode}`}>
          {compareMode !== 'multi' && (
            <div className="mas-compare-panel is-single">
              <div className="mas-compare-title">
                <Bot size={16} />
                <div>
                  <strong>Single-Prompt Monolith</strong>
                  <span>Research + Write + Audit + Test in 1 context</span>
                </div>
              </div>

              <div className="mas-clutter-visual" aria-label="Single context window clutter visualization">
                <div className="mas-ctx-label">
                  <span>Shared Context Window</span>
                  <span className="mas-bad">{singleClutter}% cluttered</span>
                </div>
                <div className="mas-ctx-blocks">
                  {Array.from({ length: taskSteps }).map((_, i) => (
                    <span
                      key={i}
                      className={`mas-ctx-chip ${i % 3 === 0 ? 'tone-a' : i % 3 === 1 ? 'tone-b' : 'tone-c'}`}
                      style={{ animationDelay: `${i * 55}ms` }}
                    >
                      S{i + 1}
                    </span>
                  ))}
                  {taskSteps >= 5 && <span className="mas-ctx-conflict">⚠ Role clash!</span>}
                </div>
              </div>

              <div className="mas-metric-bars">
                <MetricBar label="Context Clutter" value={singleClutter} color="#F43F5E" />
                <MetricBar label="Persona Conflict Risk" value={singleConflict} color="#F59E0B" />
                <MetricBar label="Illustrative Reliability" value={singleReliability} color="#94A3B8" />
              </div>

              <ul className="mas-bullets">
                <li><strong>Context clutter:</strong> earlier tool outputs distract attention from core rules.</li>
                <li><strong>Jack-of-all-trades weakness:</strong> strict auditor &amp; creative writer fight inside one prompt.</li>
                <li><strong>Over-privileged tools:</strong> one prompt holds write access to every tool at once.</li>
              </ul>
            </div>
          )}

          {compareMode !== 'single' && (
            <div className="mas-compare-panel is-multi">
              <div className="mas-compare-title">
                <Network size={16} />
                <div>
                  <strong>Multi-Agent Specialist Team</strong>
                  <span>Clean isolated workspaces + peer verification</span>
                </div>
              </div>

              <div className="mas-clutter-visual is-clean" aria-label="Isolated multi-agent context workspaces">
                <div className="mas-ctx-label">
                  <span>Isolated Workspaces</span>
                  <span className="mas-good">{multiClutter}% clutter/agent</span>
                </div>
                <div className="mas-lanes">
                  {[
                    { name: 'Research', color: '#38BDF8', tool: 'SQL Read' },
                    { name: 'Builder', color: '#818CF8', tool: 'Code Edit' },
                    { name: 'Auditor', color: '#34D399', tool: 'Policy Gate' }
                  ].map(lane => (
                    <div key={lane.name} className="mas-lane" style={{ borderColor: lane.color }}>
                      <span className="mas-lane-dot" style={{ background: lane.color }} />
                      <strong>{lane.name}</strong>
                      <small>{lane.tool}</small>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mas-metric-bars">
                <MetricBar label="Avg Context Clutter" value={multiClutter} color="#34D399" />
                <MetricBar label="Persona Conflict Risk" value={multiConflict} color="#38BDF8" />
                <MetricBar label="Illustrative Reliability" value={multiReliability} color="#818CF8" />
              </div>

              <ul className="mas-bullets">
                <li><strong>Clean context:</strong> each agent sees only the slice of state needed for its job.</li>
                <li><strong>Least-privilege tools:</strong> Vision checks photos; SQL reads orders; neither moves money.</li>
                <li><strong>Peer checking:</strong> a Critic or deterministic gate verifies outputs before action.</li>
              </ul>
            </div>
          )}
        </div>
        <p className="mas-footnote">
          Illustrative curves for intuition building — always benchmark single-agent vs. multi-agent on your own eval set before adding orchestration overhead.
        </p>
      </div>

      {/* 4 Core Building Blocks Interactive Explorer */}
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker">Architecture Blueprint</span>
            <h3>The 4 Core Building Blocks</h3>
          </div>
          <span className="mas-badge">Click any pillar to inspect</span>
        </div>

        <div className="mas-pillars-grid">
          {BUILDING_BLOCKS.map(block => {
            const active = block.id === selectedBlockId
            return (
              <button
                key={block.id}
                type="button"
                className={`mas-pillar-btn ${active ? 'active' : ''}`}
                style={{ '--accent': block.color } as React.CSSProperties}
                onClick={() => setSelectedBlockId(block.id)}
              >
                <div className="mas-pillar-top">
                  <span className="mas-pillar-num">{block.number}</span>
                  {block.id === 'agents' && <Bot size={16} />}
                  {block.id === 'tools' && <Wrench size={16} />}
                  {block.id === 'memory' && <Layers size={16} />}
                  {block.id === 'orchestration' && <GitBranch size={16} />}
                </div>
                <strong>{block.title}</strong>
                <small>{block.nickname}</small>
              </button>
            )
          })}
        </div>

        <div className="mas-pillar-detail" style={{ '--accent': activeBlock.color } as React.CSSProperties}>
          <div>
            <span className="mas-pill" style={{ borderColor: activeBlock.color, color: activeBlock.color }}>
              {activeBlock.number} · {activeBlock.nickname}
            </span>
            <h4>{activeBlock.title}</h4>
            <p className="mas-pillar-summary">{activeBlock.summary}</p>
            <div className="mas-analogy">
              <strong>Real-world analogy:</strong> {activeBlock.analogy}
            </div>
            <ul className="mas-bullets">
              {activeBlock.details.map(line => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="mas-code-box">
            <div className="mas-code-head">
              <span>{activeBlock.title} · Shape</span>
              <span>JSON / Python</span>
            </div>
            <pre><code>{activeBlock.exampleSnippet}</code></pre>
          </div>
        </div>
      </div>
    </div>
  )
}

function MetricBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="mas-mbar">
      <div className="mas-mbar-head">
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div className="mas-mbar-track">
        <div
          className="mas-mbar-fill"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  )
}

/* ============================================================================
 * TAB 2: ANIMATED ORCHESTRATION PATTERN VISUALIZER
 * ========================================================================== */
function PatternAnimatorSection() {
  const [patternId, setPatternId] = useState<OrchestrationPatternId>('hierarchical')
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)

  const pattern = useMemo(
    () => TOPOLOGY_PATTERNS.find(p => p.id === patternId) ?? TOPOLOGY_PATTERNS[0],
    [patternId]
  )

  useEffect(() => {
    setStep(0)
    setPlaying(true)
  }, [patternId])

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      setStep(prev => {
        if (prev >= pattern.steps.length - 1) return 0
        return prev + 1
      })
    }, 2400 / speed)
    return () => window.clearTimeout(timer)
  }, [playing, step, speed, pattern.steps.length])

  const currentStep = pattern.steps[Math.min(step, pattern.steps.length - 1)]
  const cumulativeLatency = pattern.steps
    .slice(0, step + 1)
    .reduce((acc, s) => acc + s.latencyDeltaMs, 0)
  const cumulativeCost = pattern.steps
    .slice(0, step + 1)
    .reduce((acc, s) => acc + s.costDeltaUsd, 0)

  const nodeMap = useMemo(
    () => new Map(pattern.nodes.map(n => [n.id, n])),
    [pattern.nodes]
  )

  return (
    <div className="mas-section">
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker">Animated Graph Execution</span>
            <h3>Orchestration Pattern Animator</h3>
          </div>
          <div className="mas-kpi-inline">
            <span><Timer size={13} /> {(cumulativeLatency / 1000).toFixed(2)}s</span>
            <span><DollarSign size={13} /> ${cumulativeCost.toFixed(3)}</span>
          </div>
        </div>

        {/* Pattern Picker */}
        <div className="mas-pattern-tabs" role="tablist" aria-label="Orchestration patterns">
          {TOPOLOGY_PATTERNS.map(p => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={p.id === patternId}
              className={p.id === patternId ? 'active' : ''}
              onClick={() => setPatternId(p.id)}
            >
              <strong>{p.name.split(' (')[0]}</strong>
              <small>{p.parallelism}</small>
            </button>
          ))}
        </div>

        <div className="mas-pattern-meta">
          <p>{pattern.tagline}</p>
          <div className="mas-meta-chips">
            <span><b>Best for:</b> {pattern.whenToUse}</span>
            <span><b>Trade-off:</b> {pattern.tradeoff}</span>
          </div>
        </div>

        {/* Animated SVG Canvas */}
        <div className="mas-svg-stage">
          <svg
            viewBox="0 0 830 300"
            className="mas-topo-svg"
            role="img"
            aria-label={`${pattern.name} animated diagram`}
          >
            <defs>
              <marker
                id="mas-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
              </marker>
              <marker
                id="mas-arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#38BDF8" />
              </marker>
              <filter id="mas-glow">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle grid dots */}
            <pattern id="mas-dot-grid" width="26" height="26" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="rgba(148,163,184,0.14)" />
            </pattern>
            <rect width="830" height="300" fill="url(#mas-dot-grid)" />

            {/* Edges */}
            {pattern.edges.map((edge, idx) => {
              const a = nodeMap.get(edge.from)
              const b = nodeMap.get(edge.to)
              if (!a || !b) return null
              const isActive = currentStep.activeEdges.some(
                ([ef, et]) => ef === edge.from && et === edge.to
              )
              const d = buildEdgePath(a.x, a.y, b.x, b.y, edge.curved ?? 0)
              const mid = edgeMidpoint(a.x, a.y, b.x, b.y, edge.curved ?? 0)
              return (
                <g key={`${edge.from}-${edge.to}-${idx}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke={isActive ? '#38BDF8' : 'rgba(100,116,139,0.45)'}
                    strokeWidth={isActive ? 3 : 1.75}
                    strokeDasharray={edge.dashed ? '6 5' : undefined}
                    markerEnd={isActive ? 'url(#mas-arrow-active)' : 'url(#mas-arrow)'}
                    className={isActive ? 'mas-edge-active' : ''}
                  />
                  {isActive && (
                    <circle r="6" fill="#38BDF8" filter="url(#mas-glow)">
                      <animateMotion
                        dur={`${1.15 / speed}s`}
                        repeatCount="indefinite"
                        path={d}
                      />
                    </circle>
                  )}
                  {edge.label && (
                    <g transform={`translate(${mid.x}, ${mid.y - 10})`}>
                      <rect
                        x="-32"
                        y="-10"
                        width="64"
                        height="18"
                        rx="9"
                        fill={isActive ? '#0C2A42' : '#0F172A'}
                        stroke={isActive ? '#38BDF8' : 'rgba(51,65,85,0.8)'}
                      />
                      <text
                        textAnchor="middle"
                        y="3"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                        fill={isActive ? '#E0F2FE' : '#94A3B8'}
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              )
            })}

            {/* Nodes */}
            {pattern.nodes.map(node => {
              const isActive = currentStep.activeNodes.includes(node.id)
              return (
                <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                  {isActive && (
                    <rect
                      x="-74"
                      y="-42"
                      width="148"
                      height="84"
                      rx="16"
                      fill="none"
                      stroke={node.roleColor}
                      strokeWidth="2"
                      opacity="0.55"
                      className="mas-node-ring"
                    />
                  )}
                  <rect
                    x="-68"
                    y="-36"
                    width="136"
                    height="72"
                    rx="12"
                    fill={isActive ? '#17253E' : '#0F172A'}
                    stroke={isActive ? node.roleColor : 'rgba(71,85,105,0.75)'}
                    strokeWidth={isActive ? 2.4 : 1.3}
                  />
                  <circle cx="-55" cy="-23" r="3.5" fill={node.roleColor} />
                  <text
                    x="2"
                    y="-12"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill="#F1F5F9"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {node.label}
                  </text>
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fontSize="9"
                    fill="#94A3B8"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.sublabel}
                  </text>
                  <rect
                    x="-36"
                    y="13"
                    width="72"
                    height="16"
                    rx="8"
                    fill="#090D16"
                    stroke={MODEL_TIERS[node.tier].color}
                    strokeWidth="0.95"
                  />
                  <text
                    x="0"
                    y="24"
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="600"
                    fill={MODEL_TIERS[node.tier].color}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {MODEL_TIERS[node.tier].shortLabel}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Step Controls + Live State Diff */}
        <div className="mas-step-deck" aria-live="polite">
          <div className="mas-step-info">
            <span className="mas-step-num">
              STEP {step + 1} / {pattern.steps.length}
            </span>
            <h4>{currentStep.title}</h4>
            <p>{currentStep.narration}</p>
            <div className="mas-step-dots">
              {pattern.steps.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  aria-label={`Jump to step ${i + 1}`}
                  className={i === step ? 'active' : i < step ? 'done' : ''}
                  onClick={() => {
                    setPlaying(false)
                    setStep(i)
                  }}
                />
              ))}
            </div>
          </div>
          <div className="mas-code-box mas-state-mini">
            <div className="mas-code-head">
              <span>Shared State Whiteboard</span>
              <span>Live Snapshot</span>
            </div>
            <pre><code>{currentStep.stateSnapshot}</code></pre>
          </div>
        </div>

        <div className="mas-controls-row">
          <button
            type="button"
            className="mas-btn mas-btn-ghost"
            onClick={() => {
              setPlaying(false)
              setStep(s => (s - 1 + pattern.steps.length) % pattern.steps.length)
            }}
          >
            <ArrowLeft size={14} /> Prev
          </button>
          <button
            type="button"
            className="mas-btn mas-btn-primary"
            onClick={() => setPlaying(p => !p)}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Pause Animation' : 'Play Animation'}
          </button>
          <button
            type="button"
            className="mas-btn mas-btn-ghost"
            onClick={() => {
              setPlaying(false)
              setStep(s => (s + 1) % pattern.steps.length)
            }}
          >
            Next <ArrowRight size={14} />
          </button>
          <button
            type="button"
            className="mas-btn mas-btn-ghost"
            onClick={() => {
              setStep(0)
              setPlaying(true)
            }}
          >
            <RotateCcw size={14} /> Replay
          </button>
          <label className="mas-speed-select">
            Speed
            <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>
              <option value={0.5}>0.5×</option>
              <option value={1}>1×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2×</option>
            </select>
          </label>
        </div>
      </div>

      {/* Side-by-side Pattern Comparison Table */}
      <div className="mas-card">
        <span className="mas-kicker">Architecture Cheat Sheet</span>
        <h3>Comparing Orchestration Patterns</h3>
        <div className="mas-table-wrap">
          <table className="mas-table">
            <thead>
              <tr>
                <th>Pattern</th>
                <th>Parallelism</th>
                <th>Latency</th>
                <th>Token Cost</th>
                <th>Top Failure Risk</th>
                <th>Example</th>
              </tr>
            </thead>
            <tbody>
              {TOPOLOGY_PATTERNS.map(p => (
                <tr
                  key={p.id}
                  className={p.id === patternId ? 'is-selected' : ''}
                  onClick={() => setPatternId(p.id)}
                >
                  <td><strong>{p.name}</strong></td>
                  <td>{p.parallelism}</td>
                  <td>{p.typicalLatency}</td>
                  <td>{p.tokenCost}</td>
                  <td>{p.failureRisk}</td>
                  <td>{p.realWorldExample}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
 * TAB 3: DEEP-DIVE SIMULATOR — Automated Customer Refund & Fraud Investigation
 * ========================================================================== */
function RefundFraudSimulator() {
  const [presetId, setPresetId] = useState<string>(REFUND_PRESETS[0].id)
  const [orderValue, setOrderValue] = useState(450)
  const [threshold, setThreshold] = useState(300)
  const [priorRefunds, setPriorRefunds] = useState(2)
  const [photoAuthentic, setPhotoAuthentic] = useState(true)
  const [chargebackThreat, setChargebackThreat] = useState(true)
  const [deliveryStatus, setDeliveryStatus] = useState<RefundPreset['deliveryStatus']>('delivered_2h')
  const [parallelMode, setParallelMode] = useState(true)
  const [tieredModels, setTieredModels] = useState(true)

  // Animation run state: 0=idle, 1=triage, 2=workers, 3=synthesis, 4=action
  const [phase, setPhase] = useState(4)
  const [isRunning, setIsRunning] = useState(false)
  const timersRef = useRef<number[]>([])

  const clearTimers = () => {
    timersRef.current.forEach(t => window.clearTimeout(t))
    timersRef.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const applyPreset = (preset: RefundPreset) => {
    setPresetId(preset.id)
    setOrderValue(preset.orderValue)
    setThreshold(preset.guardrailThreshold)
    setPriorRefunds(preset.priorRefunds30d)
    setPhotoAuthentic(preset.photoAuthentic)
    setChargebackThreat(preset.chargebackThreat)
    setDeliveryStatus(preset.deliveryStatus)
    runInvestigation()
  }

  const runInvestigation = () => {
    clearTimers()
    setIsRunning(true)
    setPhase(1)
    const workerDelay = parallelMode ? 1150 : 2300
    timersRef.current.push(window.setTimeout(() => setPhase(2), 700))
    timersRef.current.push(window.setTimeout(() => setPhase(3), 700 + workerDelay))
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase(4)
        setIsRunning(false)
      }, 700 + workerDelay + 1100)
    )
  }

  // Deterministic policy & findings
  const activePreset = REFUND_PRESETS.find(p => p.id === presetId) ?? REFUND_PRESETS[0]
  const orderValid = deliveryStatus === 'delivered_2h'
  const fraudFlag = priorRefunds >= 2 || !photoAuthentic
  const highValue = orderValue > threshold

  let decision: 'AUTO_APPROVE' | 'ESCALATE_HUMAN' | 'HOLD_MORE_PROOF' = 'AUTO_APPROVE'
  let decisionTitle = 'Auto-Approve Instant Refund'
  let decisionReason = `Order valid, photo authentic, and below guardrail risk ($${orderValue} vs $${threshold} limit, ${priorRefunds} prior refunds).`
  let decisionTone: 'good' | 'warn' | 'bad' = 'good'

  if (!orderValid) {
    decision = 'HOLD_MORE_PROOF'
    decisionTone = 'warn'
    decisionTitle = deliveryStatus === 'in_transit' ? 'Hold — Package Still In Transit' : 'Hold — Outside Return Window'
    decisionReason =
      deliveryStatus === 'in_transit'
        ? 'Carrier API reports shipment has not been delivered yet. Trigger wait-and-track reply.'
        : 'Delivered 28 days ago (outside 14-day damaged-on-arrival policy). Route to policy review.'
  } else if (!photoAuthentic) {
    decision = 'HOLD_MORE_PROOF'
    decisionTone = 'bad'
    decisionTitle = 'Block Auto-Refund — Photo Failed Forensics'
    decisionReason = 'Vision Agent flagged tampered EXIF / mismatched serial number. Escalate to Fraud Ops immediately.'
  } else if (highValue && fraudFlag) {
    decision = 'ESCALATE_HUMAN'
    decisionTone = 'warn'
    decisionTitle = 'Route to Human Specialist (Evidence Packet Attached)'
    decisionReason = `Guardrail triggered: $${orderValue} exceeds $${threshold} threshold AND Fraud Agent flagged ${priorRefunds} prior refunds in 30d. Saves ~15 min manual lookup.`
  } else if (fraudFlag && chargebackThreat) {
    decision = 'ESCALATE_HUMAN'
    decisionTone = 'warn'
    decisionTitle = 'Route to Human Specialist (Chargeback Risk)'
    decisionReason = `Prior refund pattern (${priorRefunds} in 30d) combined with chargeback threat requires human sign-off.`
  }

  // Latency & cost calculator
  const mgrMs = tieredModels ? 650 : 2100
  const wOrderMs = tieredModels ? 520 : 1850
  const wVisionMs = tieredModels ? 1450 : 2400
  const wFraudMs = tieredModels ? 480 : 1750
  const synMs = tieredModels ? 900 : 2200

  const workersTotalMs = parallelMode
    ? Math.max(wOrderMs, wVisionMs, wFraudMs)
    : wOrderMs + wVisionMs + wFraudMs
  const totalMs = mgrMs + workersTotalMs + synMs
  const seqBaselineMs = 2100 + (1850 + 2400 + 1750) + 2200
  const totalCost = tieredModels ? 0.019 : 0.094

  const sharedStateJson = JSON.stringify(
    {
      ticket_id: 'TKT-8841',
      order_value_usd: orderValue,
      chargeback_threat: chargebackThreat,
      order_lookup: phase >= 2 ? { valid: orderValid, status: deliveryStatus, item: 'Fragile Glass Monitor' } : 'pending...',
      damage_vision: phase >= 2 ? { authentic: photoAuthentic, serial_match: photoAuthentic } : 'pending...',
      fraud_risk: phase >= 2 ? { prior_refunds_30d: priorRefunds, risk_flag: fraudFlag } : 'pending...',
      guardrail_decision: phase >= 4 ? decision : 'awaiting_synthesis'
    },
    null,
    2
  )

  return (
    <div className="mas-section">
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker">Deep-Dive Real-Life Case Study</span>
            <h3>Automated Customer Refund &amp; Fraud Investigation</h3>
          </div>
          <button
            type="button"
            className="mas-btn mas-btn-primary"
            onClick={runInvestigation}
            disabled={isRunning}
          >
            {isRunning ? <RefreshCw size={14} className="mas-spin" /> : <Play size={14} />}
            {isRunning ? 'Investigating...' : 'Re-Run Investigation'}
          </button>
        </div>

        {/* Preset Tickets */}
        <div className="mas-preset-row">
          {REFUND_PRESETS.map(p => (
            <button
              key={p.id}
              type="button"
              className={`mas-preset-btn ${presetId === p.id ? 'active' : ''}`}
              onClick={() => applyPreset(p)}
            >
              <span>{p.label}</span>
              <small>{p.badge}</small>
            </button>
          ))}
        </div>

        {/* Incoming Ticket */}
        <div className="mas-ticket-box">
          <div className="mas-ticket-meta">
            <span>Incoming Support Ticket</span>
            <strong>Order #8841 · ${orderValue}</strong>
            {chargebackThreat && <span className="mas-tag-danger">⚠ Chargeback Threat</span>}
          </div>
          <p>&ldquo;{activePreset.ticketText}&rdquo;</p>
        </div>

        {/* Interactive What-If Controls */}
        <div className="mas-controls-grid">
          <div className="mas-ctrl">
            <label htmlFor="sim-value">Order Value <strong>${orderValue}</strong></label>
            <input id="sim-value" type="range" min={50} max={1200} step={10} value={orderValue} onChange={e => setOrderValue(Number(e.target.value))} />
          </div>
          <div className="mas-ctrl">
            <label htmlFor="sim-thresh">Guardrail Threshold <strong>${threshold}</strong></label>
            <input id="sim-thresh" type="range" min={100} max={800} step={25} value={threshold} onChange={e => setThreshold(Number(e.target.value))} />
          </div>
          <div className="mas-ctrl">
            <label htmlFor="sim-refunds">Prior Refunds (30d) <strong>{priorRefunds}</strong></label>
            <input id="sim-refunds" type="range" min={0} max={5} step={1} value={priorRefunds} onChange={e => setPriorRefunds(Number(e.target.value))} />
          </div>
          <div className="mas-ctrl">
            <label htmlFor="sim-delivery">Delivery Status</label>
            <select id="sim-delivery" value={deliveryStatus} onChange={e => setDeliveryStatus(e.target.value as RefundPreset['deliveryStatus'])}>
              <option value="delivered_2h">Delivered 2h ago</option>
              <option value="in_transit">Still in transit</option>
              <option value="delivered_28d">Delivered 28d ago</option>
            </select>
          </div>
          <label className="mas-toggle-chip">
            <input type="checkbox" checked={photoAuthentic} onChange={e => setPhotoAuthentic(e.target.checked)} />
            Photo EXIF Authentic
          </label>
          <label className="mas-toggle-chip">
            <input type="checkbox" checked={chargebackThreat} onChange={e => setChargebackThreat(e.target.checked)} />
            Chargeback Threat
          </label>
          <label className="mas-toggle-chip">
            <input type="checkbox" checked={parallelMode} onChange={e => setParallelMode(e.target.checked)} />
            Parallel Fan-Out
          </label>
          <label className="mas-toggle-chip">
            <input type="checkbox" checked={tieredModels} onChange={e => setTieredModels(e.target.checked)} />
            Tiered Model Routing
          </label>
        </div>

        {/* Animated 4-Step Pipeline */}
        <div className="mas-pipeline-steps">
          <div className={`mas-pipe-card ${phase >= 1 ? 'lit' : ''} ${phase === 1 ? 'pulse' : ''}`}>
            <span className="mas-pipe-step">Step 1 · Decomposition</span>
            <strong>Triage Manager</strong>
            <p>
              Reads urgency (${orderValue}{chargebackThreat ? ' + dispute threat' : ''}) and spawns 3 isolated subtasks.
            </p>
            <small>{tieredModels ? 'Fast/Balanced Router' : 'Heavy Reasoning'} · {mgrMs}ms</small>
          </div>

          <div className={`mas-pipe-card mas-pipe-wide ${phase >= 2 ? 'lit' : ''} ${phase === 2 ? 'pulse' : ''}`}>
            <span className="mas-pipe-step">
              Step 2 · {parallelMode ? 'Parallel Execution (3 at once)' : 'Sequential Execution (Slow)'}
            </span>
            <div className="mas-worker-lanes">
              <WorkerLane
                icon={<Database size={14} />}
                name="Order Lookup Agent"
                tool="PostgreSQL + Carrier API"
                finding={orderValid ? `Valid · Delivered 2h ago · $${orderValue}` : `Alert · Status: ${deliveryStatus}`}
                ok={orderValid}
                ms={wOrderMs}
                lit={phase >= 2}
              />
              <WorkerLane
                icon={<Eye size={14} />}
                name="Damage Vision Agent"
                tool="EXIF + Serial Log"
                finding={photoAuthentic ? 'Photo authentic · Serial matches' : 'TAMPERED · Stock photo detected'}
                ok={photoAuthentic}
                ms={wVisionMs}
                lit={phase >= 2}
              />
              <WorkerLane
                icon={<ShieldAlert size={14} />}
                name="Fraud Risk Agent"
                tool="Account History SQL"
                finding={fraudFlag ? `Warning · ${priorRefunds} prior refunds (30d)` : `Clean · ${priorRefunds} prior refunds (30d)`}
                ok={!fraudFlag}
                ms={wFraudMs}
                lit={phase >= 2}
              />
            </div>
          </div>

          <div className={`mas-pipe-card ${phase >= 3 ? 'lit' : ''} ${phase === 3 ? 'pulse' : ''}`}>
            <span className="mas-pipe-step">Step 3 · Synthesis</span>
            <strong>Manager Policy Check</strong>
            <p>
              Checks deterministic rule: <code>amount &gt; ${threshold} &amp;&amp; fraud_flag</code>.
            </p>
            <small>Guardrail enforced in code · {synMs}ms</small>
          </div>

          <div className={`mas-pipe-card mas-pipe-decision tone-${decisionTone} ${phase >= 4 ? 'lit' : ''}`}>
            <span className="mas-pipe-step">Step 4 · Guardrailed Action</span>
            <div className="mas-decision-head">
              {decisionTone === 'good' && <CheckCircle2 size={18} />}
              {decisionTone === 'warn' && <AlertTriangle size={18} />}
              {decisionTone === 'bad' && <XCircle size={18} />}
              <strong>{decisionTitle}</strong>
            </div>
            <p>{decisionReason}</p>
          </div>
        </div>

        {/* Bottom Split: Shared State Whiteboard + Live Telemetry */}
        <div className="mas-sim-bottom">
          <div className="mas-code-box">
            <div className="mas-code-head">
              <span>Live Shared Memory / State (Whiteboard)</span>
              <span>Typed JSON</span>
            </div>
            <pre><code>{sharedStateJson}</code></pre>
          </div>

          <div className="mas-telemetry-panel">
            <h4>Execution Telemetry Comparison</h4>
            <div className="mas-kpi-grid">
              <div className="mas-kpi">
                <span>Wall-Clock Latency</span>
                <strong>{(totalMs / 1000).toFixed(2)}s</strong>
                <small>{Math.round((1 - totalMs / seqBaselineMs) * 100)}% vs heavy sequential</small>
              </div>
              <div className="mas-kpi">
                <span>Est. API Cost / Ticket</span>
                <strong>${totalCost.toFixed(3)}</strong>
                <small>${(totalCost * 10000).toFixed(0)} per 10k tickets</small>
              </div>
              <div className="mas-kpi">
                <span>Human Time Saved</span>
                <strong>{decision === 'ESCALATE_HUMAN' ? '15 min' : '20 min'}</strong>
                <small>Pre-assembled evidence</small>
              </div>
            </div>
            <div className="mas-draft-box">
              <span>Pre-drafted Customer Response</span>
              <p>
                {decision === 'AUTO_APPROVE'
                  ? `Hi there — we verified Order #8841 and your damage photo. Your $${orderValue} refund has been processed automatically.`
                  : decision === 'ESCALATE_HUMAN'
                    ? `Hi there — we received your report and verified the photo for Order #8841. A senior specialist is reviewing your $${orderValue} refund with full evidence attached and will reply within 15 minutes.`
                    : `Hi there — before we can process the $${orderValue} refund on Order #8841, we need one additional verification step from our specialist team.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function WorkerLane({
  icon,
  name,
  tool,
  finding,
  ok,
  ms,
  lit
}: {
  icon: React.ReactNode
  name: string
  tool: string
  finding: string
  ok: boolean
  ms: number
  lit: boolean
}) {
  return (
    <div className={`mas-worker-lane ${lit ? (ok ? 'ok' : 'flag') : ''}`}>
      <div className="mas-wl-head">
        {icon}
        <strong>{name}</strong>
        <span className="mas-wl-ms">{ms}ms</span>
      </div>
      <small className="mas-wl-tool"><Lock size={10} /> Tool: {tool}</small>
      <div className="mas-wl-bar">
        <div className="mas-wl-fill" style={{ width: lit ? '100%' : '0%' }} />
      </div>
      <span className="mas-wl-finding">{lit ? finding : 'Waiting for manager dispatch...'}</span>
    </div>
  )
}

/* ============================================================================
 * TAB 4: BUILD-YOUR-OWN MULTI-AGENT SYSTEM PLAYGROUND
 * ========================================================================== */
interface TraceLog {
  id: number
  agent: string
  tier: ModelTier
  message: string
  status: 'ok' | 'warn' | 'error'
  ms: number
  cost: number
}

function MultiAgentPlayground() {
  const [domainId, setDomainId] = useState<DomainUseCase['id']>('swe')
  const domain = useMemo(
    () => DOMAIN_USE_CASES.find(d => d.id === domainId) ?? DOMAIN_USE_CASES[0],
    [domainId]
  )

  const [pattern, setPattern] = useState<OrchestrationPatternId>(domain.defaultPattern)
  const [enabledAgents, setEnabledAgents] = useState<Record<string, boolean>>({})
  const [agentTiers, setAgentTiers] = useState<Record<string, ModelTier>>({})
  const [maxIterations, setMaxIterations] = useState(3)
  const [strictSchema, setStrictSchema] = useState(true)
  const [parallelFanOut, setParallelFanOut] = useState(true)
  const [injectNoise, setInjectNoise] = useState(false)
  const [logs, setLogs] = useState<TraceLog[]>([])
  const [verdict, setVerdict] = useState<{ tone: 'good' | 'warn' | 'bad'; title: string; detail: string } | null>(null)
  const [copiedBlueprint, setCopiedBlueprint] = useState(false)

  useEffect(() => {
    setPattern(domain.defaultPattern)
    setEnabledAgents(Object.fromEntries(domain.agents.map(a => [a.id, true])))
    setAgentTiers(Object.fromEntries(domain.agents.map(a => [a.id, a.tier])))
    setLogs([])
    setVerdict(null)
  }, [domain])

  const activeAgents = domain.agents.filter(a => enabledAgents[a.id] !== false)
  const disabledCritical = domain.agents.filter(a => enabledAgents[a.id] === false && a.critical)

  const runPlayground = () => {
    const newLogs: TraceLog[] = []
    let counter = 1
    let schemaHalted = false

    const effectiveIters = pattern === 'reflection' ? Math.min(maxIterations, 8) : 1
    const unlimitedLoopRisk = pattern === 'reflection' && maxIterations >= 8 && injectNoise

    for (const agent of activeAgents) {
      const tier = agentTiers[agent.id] ?? agent.tier
      const spec = MODEL_TIERS[tier]
      const cost = (spec.costPer1kInput * 1.4 + spec.costPer1kOutput * 0.6)

      if (injectNoise && counter === 2) {
        if (strictSchema) {
          newLogs.push({
            id: counter++,
            agent: 'Schema Gate (Pydantic)',
            tier: 'fast',
            status: 'warn',
            message: `BLOCKED corrupt handoff from ${activeAgents[0]?.name ?? 'Agent 1'} (invalid number format). Triggered safe retry!`,
            ms: 45,
            cost: 0
          })
        } else {
          schemaHalted = true
          newLogs.push({
            id: counter++,
            agent: agent.name,
            tier,
            status: 'error',
            message: `CASCADING HALLUCINATION: received unvalidated bad value from upstream and amplified it via ${agent.tool}.`,
            ms: spec.latencyMs,
            cost
          })
          continue
        }
      }

      newLogs.push({
        id: counter++,
        agent: agent.name,
        tier,
        status: 'ok',
        message: `Executed ${agent.tool} → posted validated finding to Shared State.`,
        ms: spec.latencyMs,
        cost
      })
    }

    if (pattern === 'reflection' && activeAgents.length >= 2) {
      const loops = unlimitedLoopRisk ? 6 : Math.min(effectiveIters - 1, 2)
      for (let i = 1; i <= loops; i++) {
        newLogs.push({
          id: counter++,
          agent: 'Critic Loop',
          tier: 'reasoning',
          status: unlimitedLoopRisk && i >= 3 ? 'error' : 'warn',
          message:
            unlimitedLoopRisk && i >= 3
              ? `Revision #${i + 1} STILL disagreeing — burning API credits without a tight max_iterations cap!`
              : `Revision #${i + 1}/${maxIterations}: Critic requested tighter fix.`,
          ms: 1400,
          cost: 0.016
        })
      }
    }

    setLogs(newLogs)

    if (activeAgents.length === 0) {
      setVerdict({
        tone: 'bad',
        title: 'Pipeline Empty',
        detail: 'Enable at least one specialized agent to run this simulation.'
      })
    } else if (schemaHalted) {
      setVerdict({
        tone: 'bad',
        title: 'Cascading Hallucination Occurred',
        detail: 'Upstream bad output propagated silently. Turn ON Strict JSON Schema Validation to block corrupt handoffs.'
      })
    } else if (unlimitedLoopRisk) {
      setVerdict({
        tone: 'bad',
        title: 'Runaway Loop Burn!',
        detail: `High max_iterations (${maxIterations}) let disagreeing agents bounce repeatedly. Cap retries at 3 with a human fallback.`
      })
    } else if (disabledCritical.length > 0) {
      setVerdict({
        tone: 'warn',
        title: `Missing Critical Agent: ${disabledCritical[0].name}`,
        detail: disabledCritical[0].missingFailure
      })
    } else {
      setVerdict({
        tone: 'good',
        title: 'Production-Safe Multi-Agent Run Passed',
        detail: `${activeAgents.length} scoped specialists coordinated with bounded retries and clean state handoffs.`
      })
    }
  }

  const totalLatencyMs = logs.length
    ? parallelFanOut && pattern === 'hierarchical'
      ? Math.max(...logs.map(l => l.ms)) + 650
      : logs.reduce((s, l) => s + l.ms, 0)
    : 0
  const totalCost = logs.reduce((s, l) => s + l.cost, 0)

  const copyBlueprint = async () => {
    const blueprint = JSON.stringify(
      {
        domain: domain.domain,
        orchestration_pattern: pattern,
        parallel_fan_out: parallelFanOut,
        guardrails: {
          max_iterations: maxIterations,
          strict_json_schema_validation: strictSchema
        },
        agents: activeAgents.map(a => ({
          id: a.id,
          name: a.name,
          role: a.role,
          tool: a.tool,
          model_tier: agentTiers[a.id] ?? a.tier
        }))
      },
      null,
      2
    )
    try {
      await navigator.clipboard.writeText(blueprint)
      setCopiedBlueprint(true)
      window.setTimeout(() => setCopiedBlueprint(false), 1800)
    } catch {
      setCopiedBlueprint(false)
    }
  }

  return (
    <div className="mas-section">
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker">Interactive Sandbox</span>
            <h3>Build &amp; Stress-Test Your Own Multi-Agent Team</h3>
          </div>
          <div className="mas-head-btns">
            <button type="button" className="mas-btn mas-btn-ghost" onClick={copyBlueprint}>
              {copiedBlueprint ? <Check size={14} /> : <Copy size={14} />}
              {copiedBlueprint ? 'Copied JSON' : 'Export Blueprint'}
            </button>
            <button type="button" className="mas-btn mas-btn-primary" onClick={runPlayground}>
              <Play size={14} /> Run Simulation
            </button>
          </div>
        </div>

        {/* Domain Selector */}
        <div className="mas-domain-grid">
          {DOMAIN_USE_CASES.map(d => (
            <button
              key={d.id}
              type="button"
              className={`mas-domain-card ${d.id === domainId ? 'active' : ''}`}
              style={{ '--accent': d.color } as React.CSSProperties}
              onClick={() => setDomainId(d.id)}
            >
              <strong>{d.domain}</strong>
              <small>{d.tagline}</small>
            </button>
          ))}
        </div>

        <div className="mas-play-prompt">
          <span>Sample Goal</span>
          <strong>&ldquo;{domain.samplePrompt}&rdquo;</strong>
          <small>{domain.problemSolved}</small>
        </div>

        {/* Guardrails & Pattern Controls */}
        <div className="mas-controls-grid">
          <div className="mas-ctrl">
            <label htmlFor="pg-pattern">Orchestration Pattern</label>
            <select id="pg-pattern" value={pattern} onChange={e => setPattern(e.target.value as OrchestrationPatternId)}>
              <option value="sequential">Sequential (Assembly Line)</option>
              <option value="hierarchical">Hierarchical (Manager-Worker)</option>
              <option value="reflection">Reflection / Critique Loop</option>
              <option value="swarm">Swarm / Peer Handoff</option>
            </select>
          </div>
          <div className="mas-ctrl">
            <label htmlFor="pg-max-iter">
              max_iterations Cap <strong>{maxIterations >= 8 ? '8 (Risky!)' : maxIterations}</strong>
            </label>
            <input id="pg-max-iter" type="range" min={1} max={8} value={maxIterations} onChange={e => setMaxIterations(Number(e.target.value))} />
          </div>
          <label className="mas-toggle-chip">
            <input type="checkbox" checked={strictSchema} onChange={e => setStrictSchema(e.target.checked)} />
            Strict JSON Schema Gate
          </label>
          <label className="mas-toggle-chip">
            <input type="checkbox" checked={parallelFanOut} onChange={e => setParallelFanOut(e.target.checked)} />
            Parallel Fan-Out
          </label>
          <label className="mas-toggle-chip is-danger">
            <input type="checkbox" checked={injectNoise} onChange={e => setInjectNoise(e.target.checked)} />
            Inject Upstream Error / Disagreement
          </label>
        </div>

        {/* Editable Agent Roster */}
        <div className="mas-roster-grid">
          {domain.agents.map(agent => {
            const enabled = enabledAgents[agent.id] !== false
            const tier = agentTiers[agent.id] ?? agent.tier
            return (
              <div key={agent.id} className={`mas-agent-card ${enabled ? '' : 'is-off'}`}>
                <div className="mas-agent-head">
                  <label className="mas-agent-toggle">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={e =>
                        setEnabledAgents(prev => ({ ...prev, [agent.id]: e.target.checked }))
                      }
                    />
                    <strong>{agent.name}</strong>
                  </label>
                  {agent.critical && <span className="mas-tag-core">Critical</span>}
                </div>
                <p>{agent.role}</p>
                <div className="mas-agent-foot">
                  <code><Wrench size={11} /> {agent.tool}</code>
                  <select
                    aria-label={`Model tier for ${agent.name}`}
                    value={tier}
                    disabled={!enabled}
                    onChange={e =>
                      setAgentTiers(prev => ({ ...prev, [agent.id]: e.target.value as ModelTier }))
                    }
                  >
                    <option value="fast">Fast</option>
                    <option value="balanced">Balanced</option>
                    <option value="reasoning">Reasoning</option>
                  </select>
                </div>
              </div>
            )
          })}
        </div>

        {/* Verdict & Trace Log */}
        {verdict && (
          <div className={`mas-verdict tone-${verdict.tone}`} role="status">
            <div>
              {verdict.tone === 'good' && <ShieldCheck size={20} />}
              {verdict.tone === 'warn' && <AlertTriangle size={20} />}
              {verdict.tone === 'bad' && <XCircle size={20} />}
            </div>
            <div>
              <strong>{verdict.title}</strong>
              <p>{verdict.detail}</p>
            </div>
            <div className="mas-verdict-kpis">
              <span>{(totalLatencyMs / 1000).toFixed(2)}s</span>
              <span>${totalCost.toFixed(4)}</span>
            </div>
          </div>
        )}

        <div className="mas-trace-log">
          <div className="mas-trace-head">
            <span><Activity size={14} /> Execution Trace</span>
            <span>{logs.length ? `${logs.length} events recorded` : 'Click "Run Simulation" to trace'}</span>
          </div>
          {logs.length === 0 ? (
            <p className="mas-trace-empty">
              Try toggling off a <strong>Critical</strong> agent, setting <code>max_iterations</code> to <code>8</code>, or turning on <strong>Inject Upstream Error</strong> with Schema Gate OFF to watch real multi-agent failure modes!
            </p>
          ) : (
            <ol>
              {logs.map(entry => (
                <li key={entry.id} className={`tone-${entry.status}`}>
                  <span className="mas-log-agent">{entry.agent}</span>
                  <span className="mas-log-msg">{entry.message}</span>
                  <small>{entry.ms}ms · ${entry.cost.toFixed(4)}</small>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
 * TAB 5: PRODUCTION CHALLENGES — Break & Fix Chaos Labs
 * ========================================================================== */
function ProductionChallengesSection() {
  // Challenge 1: Infinite Loop
  const [loopCapped, setLoopCapped] = useState(false)
  const [loopCount, setLoopCount] = useState(0)
  const [loopRunning, setLoopRunning] = useState(false)

  useEffect(() => {
    if (!loopRunning) return
    const limit = loopCapped ? 3 : 12
    if (loopCount >= limit) {
      setLoopRunning(false)
      return
    }
    const t = window.setTimeout(() => setLoopCount(c => c + 1), 360)
    return () => window.clearTimeout(t)
  }, [loopRunning, loopCount, loopCapped])

  // Challenge 2: Latency & Cost at Scale
  const [dailyVolume, setDailyVolume] = useState(10000)
  const heavySeqCost = dailyVolume * 0.21 * 30
  const tieredParCost = dailyVolume * 0.042 * 30

  // Challenge 3: Cascading Hallucination
  const [validateHandoff, setValidateHandoff] = useState(false)

  return (
    <div className="mas-section">
      {/* Lab 1: Infinite Loops */}
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker">Challenge 01 · Control Flow</span>
            <h3>Infinite Loops (Coder ↔ Critic Deadlock)</h3>
          </div>
          <div className="mas-head-btns">
            <label className="mas-toggle-chip">
              <input
                type="checkbox"
                checked={loopCapped}
                onChange={e => {
                  setLoopCapped(e.target.checked)
                  setLoopCount(0)
                  setLoopRunning(false)
                }}
              />
              Enable max_iterations = 3
            </label>
            <button
              type="button"
              className="mas-btn mas-btn-primary"
              onClick={() => {
                setLoopCount(0)
                setLoopRunning(true)
              }}
            >
              <Play size={14} /> Run Loop Test
            </button>
          </div>
        </div>

        <div className="mas-loop-arena">
          <div className={`mas-loop-node ${loopRunning && loopCount % 2 === 0 ? 'hit' : ''}`}>
            <Bot size={18} />
            <strong>Coder Agent</strong>
            <span>{loopCount > 0 ? `Patch attempt #${Math.ceil(loopCount / 2)}` : 'Idle'}</span>
          </div>
          <div className="mas-loop-bridge">
            <span className={`mas-ping-dot ${loopRunning ? 'active' : ''}`} />
            <strong>{loopCount} iterations</strong>
            <small>${(loopCount * 0.032).toFixed(3)} burned</small>
          </div>
          <div className={`mas-loop-node is-critic ${loopRunning && loopCount % 2 === 1 ? 'hit' : ''}`}>
            <ShieldAlert size={18} />
            <strong>Critic Agent</strong>
            <span>{loopCount > 0 ? 'Disagrees on edge case' : 'Idle'}</span>
          </div>
        </div>

        <p className={`mas-lab-verdict ${loopCapped ? 'good' : 'bad'}`}>
          {loopCapped
            ? 'Safe fix active: stopped cleanly at iteration 3 ($0.096 spent) and escalated diff to human engineer.'
            : loopCount >= 12
              ? 'Runaway burn! Reached 12 bounces ($0.384 wasted) — would keep looping indefinitely in production without a hard cap.'
              : 'Without max_iterations, disagreeing agents bounce forever burning API credits.'}
        </p>
      </div>

      {/* Lab 2: Latency & Cost Explosion */}
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker">Challenge 02 · Performance &amp; Economics</span>
            <h3>Latency &amp; Cost Explosion</h3>
          </div>
          <span className="mas-badge">Save ${Math.round(heavySeqCost - tieredParCost).toLocaleString()} / month</span>
        </div>

        <div className="mas-slider-bar">
          <label htmlFor="mas-volume">
            <span>Daily workflow volume</span>
            <strong>{dailyVolume.toLocaleString()} tickets / day</strong>
          </label>
          <input
            id="mas-volume"
            type="range"
            min={500}
            max={50000}
            step={500}
            value={dailyVolume}
            onChange={e => setDailyVolume(Number(e.target.value))}
          />
        </div>

        <div className="mas-race-grid">
          <div className="mas-race-row">
            <div className="mas-race-label">
              <strong>5 Sequential Heavy Models</strong>
              <span>14.5s latency · ${Math.round(heavySeqCost).toLocaleString()}/mo</span>
            </div>
            <div className="mas-race-track">
              <div className="mas-race-bar is-slow" style={{ width: '100%' }}>
                <span>A</span><span>B</span><span>C</span><span>D</span><span>E</span>
              </div>
            </div>
          </div>
          <div className="mas-race-row">
            <div className="mas-race-label">
              <strong>Parallel + Tiered Routing</strong>
              <span>3.4s latency · ${Math.round(tieredParCost).toLocaleString()}/mo</span>
            </div>
            <div className="mas-race-track">
              <div className="mas-race-bar is-fast" style={{ width: '24%' }}>
                <span>A∥B∥C → D</span>
              </div>
            </div>
          </div>
        </div>
        <p className="mas-footnote">
          Fix: route extraction, classification, and lookup tasks to fast small models, run independent branches in parallel, and reserve expensive reasoning models for final decisions.
        </p>
      </div>

      {/* Lab 3: Cascading Hallucinations */}
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker">Challenge 03 · Data Integrity</span>
            <h3>Cascading Hallucinations (Telephone-Game Error)</h3>
          </div>
          <label className="mas-toggle-chip">
            <input
              type="checkbox"
              checked={validateHandoff}
              onChange={e => setValidateHandoff(e.target.checked)}
            />
            Strict JSON Schema Validator
          </label>
        </div>

        <div className="mas-cascade-row">
          <div className="mas-cascade-card is-bad">
            <span>Agent 1 · OCR Reader</span>
            <strong>&ldquo;$4,500.00&rdquo;</strong>
            <small>Misread decimal on receipt ($450.00 → $4,500.00)</small>
          </div>
          <div className={`mas-cascade-gate ${validateHandoff ? 'is-on' : ''}`}>
            {validateHandoff ? (
              <>
                <ShieldCheck size={20} />
                <span>Pydantic Gate</span>
                <small>REJECTED &gt; order_total</small>
              </>
            ) : (
              <>
                <Zap size={20} />
                <span>No Validation</span>
                <small>Free-text handoff</small>
              </>
            )}
          </div>
          <div className={`mas-cascade-card ${validateHandoff ? 'is-good' : 'is-bad'}`}>
            <span>Agent 2 · Quant Math</span>
            <strong>{validateHandoff ? '$450.00 (recovered)' : '$4,500.00 refund!'}</strong>
            <small>
              {validateHandoff
                ? 'Cross-checked against SQL invoice total'
                : 'Confidently multiplies the hallucinated number'}
            </small>
          </div>
          <div className={`mas-cascade-card ${validateHandoff ? 'is-good' : 'is-bad'}`}>
            <span>Agent 3 · Decision Memo</span>
            <strong>{validateHandoff ? 'Valid Payout Match' : '10× Over-Refund Sent!'}</strong>
            <small>
              {validateHandoff
                ? 'Schema + DB invariant passed'
                : 'Polished prose hides the catastrophic error'}
            </small>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
 * TAB 6: CODE WALKTHROUGH (LangGraph + CrewAI) & MASTERY QUIZ
 * ========================================================================== */
function CodeAndQuizSection() {
  const [framework, setFramework] = useState<'langgraph' | 'crewai'>('langgraph')
  const [selectedBlock, setSelectedBlock] = useState(0)
  const [copied, setCopied] = useState(false)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)

  const blocks = framework === 'langgraph' ? LANGGRAPH_WALKTHROUGH : CREWAI_WALKTHROUGH
  const activeBlock = blocks[Math.min(selectedBlock, blocks.length - 1)]

  const copyAllCode = async () => {
    try {
      await navigator.clipboard.writeText(blocks.map(b => b.code).join('\n\n'))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const score = MULTI_AGENT_QUIZ.filter(q => answers[q.id] === q.correctIndex).length

  return (
    <div className="mas-section">
      {/* Annotated Code Walkthrough */}
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker"><Code2 size={12} /> Production Blueprint</span>
            <h3>Annotated Python Code Walkthrough</h3>
          </div>
          <div className="mas-head-btns">
            <div className="mas-seg">
              <button
                type="button"
                className={framework === 'langgraph' ? 'active' : ''}
                onClick={() => { setFramework('langgraph'); setSelectedBlock(0) }}
              >
                LangGraph
              </button>
              <button
                type="button"
                className={framework === 'crewai' ? 'active' : ''}
                onClick={() => { setFramework('crewai'); setSelectedBlock(0) }}
              >
                CrewAI
              </button>
            </div>
            <button type="button" className="mas-btn mas-btn-ghost" onClick={copyAllCode}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy Python'}
            </button>
          </div>
        </div>

        <div className="mas-code-walk-grid">
          <div className="mas-code-blocks">
            {blocks.map((b, i) => (
              <button
                key={i}
                type="button"
                className={`mas-code-block-btn ${i === selectedBlock ? 'active' : ''}`}
                onClick={() => setSelectedBlock(i)}
              >
                <span className="mas-cb-num">{String(i + 1).padStart(2, '0')}</span>
                <pre><code>{b.code}</code></pre>
              </button>
            ))}
          </div>
          <aside className="mas-code-note">
            <span className="mas-pill">Block {String(selectedBlock + 1).padStart(2, '0')} Explanation</span>
            <h4>Why this block matters</h4>
            <p>{activeBlock.note}</p>
            <div className="mas-analogy">
              <strong>{framework === 'langgraph' ? 'When to choose LangGraph:' : 'When to choose CrewAI:'}</strong>{' '}
              {framework === 'langgraph'
                ? 'Explicit graph edges, cyclic loops, deterministic guardrail routing, and durable state checkpoints.'
                : 'Rapid role-based team prototyping with personas, goals, and hierarchical manager delegation.'}
            </div>
          </aside>
        </div>
      </div>

      {/* Mastery Quiz */}
      <div className="mas-card">
        <div className="mas-card-head">
          <div>
            <span className="mas-kicker">Check Your Understanding</span>
            <h3>Multi-Agent Engineering Quiz</h3>
          </div>
          {submitted && (
            <span className={`mas-score-badge ${score >= 5 ? 'good' : 'warn'}`}>
              Score: {score} / {MULTI_AGENT_QUIZ.length}
            </span>
          )}
        </div>

        <div className="mas-quiz-list">
          {MULTI_AGENT_QUIZ.map((q, idx) => (
            <article key={q.id} className="mas-quiz-item">
              <h4>{idx + 1}. {q.question}</h4>
              <div className="mas-quiz-options">
                {q.options.map((opt, oi) => {
                  const chosen = answers[q.id] === oi
                  const isCorrect = q.correctIndex === oi
                  const stateCls = submitted
                    ? isCorrect
                      ? 'is-correct'
                      : chosen
                        ? 'is-wrong'
                        : ''
                    : chosen
                      ? 'is-chosen'
                      : ''
                  return (
                    <label key={oi} className={stateCls}>
                      <input
                        type="radio"
                        name={q.id}
                        checked={chosen}
                        onChange={() => {
                          setAnswers(prev => ({ ...prev, [q.id]: oi }))
                          setSubmitted(false)
                        }}
                      />
                      <span>{opt}</span>
                    </label>
                  )
                })}
              </div>
              {submitted && (
                <p className={`mas-quiz-exp ${answers[q.id] === q.correctIndex ? 'good' : 'bad'}`}>
                  {answers[q.id] === q.correctIndex ? 'Correct! ' : 'Not quite. '}
                  {q.explanation}
                </p>
              )}
            </article>
          ))}
        </div>

        <div className="mas-controls-row">
          <button
            type="button"
            className="mas-btn mas-btn-primary"
            disabled={Object.keys(answers).length < MULTI_AGENT_QUIZ.length}
            onClick={() => setSubmitted(true)}
          >
            Check Answers
          </button>
          <button
            type="button"
            className="mas-btn mas-btn-ghost"
            onClick={() => {
              setAnswers({})
              setSubmitted(false)
            }}
          >
            <RotateCcw size={14} /> Reset Quiz
          </button>
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
 * MAIN EXPORTED STUDIO SHELL
 * ========================================================================== */
export default function MultiAgentLearningStudio({
  embedded = false,
  initialTab = 'overview',
  onExit
}: MultiAgentLearningStudioProps) {
  const [tab, setTab] = useState<StudioTab>(initialTab)
  const [visited, setVisited] = useState<Set<StudioTab>>(() => new Set([initialTab]))

  const goTab = (next: StudioTab) => {
    setTab(next)
    setVisited(prev => {
      const copy = new Set(prev)
      copy.add(next)
      return copy
    })
  }

  const activePillar: PillarId =
    tab === 'overview'
      ? 'explain'
      : tab === 'patterns'
        ? 'animate'
        : tab === 'refund-sim' || tab === 'challenges'
          ? 'simulate'
          : 'practice'

  const knowledgeProfile = getKnowledgeProfile('multi-agent-studio')
  const progressPct = Math.round((visited.size / STUDIO_TABS.length) * 100)

  return (
    <div className={`mas-shell ${embedded ? 'is-embedded' : 'is-standalone'}`}>
      <header className="mas-header">
        <div className="mas-header-top">
          <div>
            <div className="mas-eyebrow">
              <Network size={14} /> Interactive Visual Learning Studio · Animations + Simulator + Playground
            </div>
            <h1>Multi-Agent Systems &amp; Orchestration</h1>
            <p>
              Master why teams of specialized agents beat monolithic prompts—through live animations,
              the Order #8841 refund &amp; fraud simulator, a build-your-own playground, and chaos labs.
            </p>
          </div>
          <div className="mas-header-right">
            <div className="mas-progress-box">
              <span>Studio progress <strong>{visited.size}/{STUDIO_TABS.length}</strong></span>
              <div className="mas-progress-track">
                <div style={{ width: `${progressPct}%` }} />
              </div>
            </div>
            {!embedded && (
              <a
                href={window.location.pathname}
                className="mas-btn mas-btn-ghost"
                onClick={e => {
                  if (onExit) {
                    e.preventDefault()
                    onExit()
                  }
                }}
              >
                <ArrowLeft size={14} /> Back to Academy
              </a>
            )}
          </div>
        </div>

        <SixPillarAiBar
          topicKey="multi-agent"
          activePillar={activePillar}
          onSelectTab={next => goTab(next as StudioTab)}
        />

        <nav className="mas-tabs" role="tablist" aria-label="Multi-agent learning studio sections">
          {STUDIO_TABS.map(t => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`${tab === t.id ? 'active' : ''} ${visited.has(t.id) ? 'visited' : ''}`}
              onClick={() => goTab(t.id)}
            >
              <span>{t.label}</span>
              {visited.has(t.id) && tab !== t.id && <Check size={12} />}
            </button>
          ))}
        </nav>
      </header>
      <div className="mas-header"><ReferencePanel pillar="graph"/></div>

      <main className="mas-body">
        {tab === 'overview' && <OverviewSection onJump={goTab} />}
        {tab === 'patterns' && <PatternAnimatorSection />}
        {tab === 'refund-sim' && <RefundFraudSimulator />}
        {tab === 'playground' && <MultiAgentPlayground />}
        {tab === 'challenges' && <ProductionChallengesSection />}
        {tab === 'code-quiz' && <CodeAndQuizSection />}

        {knowledgeProfile && (
          <section className="mas-card" style={{ marginTop: 22 }} aria-label="Connected knowledge graph and prerequisites">
            <div className="mas-card-head">
              <div>
                <span className="mas-kicker">Knowledge Graph · {knowledgeProfile.tier}</span>
                <h3>Prerequisites, Deep Dives &amp; Next Steps</h3>
              </div>
              <span className="mas-badge">{knowledgeProfile.edges.length} Linked Nodes</span>
            </div>
            <div className="mas-roster-grid">
              {knowledgeProfile.edges.map(edge => (
                <a
                  key={edge.targetId}
                  href={edge.href}
                  className="mas-agent-card"
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <div className="mas-agent-head">
                    <strong style={{ fontSize: 13 }}>{edge.label}</strong>
                    <span className="mas-pill" style={{ margin: 0, fontSize: 9 }}>
                      {edge.relation}
                    </span>
                  </div>
                  <p>{edge.reason}</p>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
